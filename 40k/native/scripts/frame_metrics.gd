extends Node

var settings: ConfigFile
var limit := 90
var capturing := false
var seconds := 0.0
var samples: Array[float] = []
var last_report: Dictionary = {}
var previous_tick := 0

func _ready() -> void:
	set_limit(int(settings.get_value("performance", "fps_limit", 90)), false)
	if FileAccess.file_exists("user://performance-last.json"):
		var report: Variant = JSON.parse_string(FileAccess.get_file_as_string("user://performance-last.json"))
		if report is Dictionary:
			last_report = report

func set_limit(value: int, persist := true) -> void:
	limit = 120 if value == 120 else 90
	Engine.max_fps = limit
	request_display_mode()
	if persist:
		settings.set_value("performance", "fps_limit", limit)
		settings.save("user://settings.cfg")

func request_display_mode() -> void:
	if OS.get_name() != "Android" or not Engine.has_singleton("AndroidRuntime"):
		return
	var android := Engine.get_singleton("AndroidRuntime")
	var activity: Variant = android.getActivity()
	# Android's UI thread owns Window attributes. Keep the physical resolution;
	# never select a lower-resolution display mode in order to reach a refresh rate.
	var requested := limit
	var apply := func():
		var display: Variant = activity.getWindowManager().getDefaultDisplay()
		var current: Variant = display.getMode()
		var best_id := 0
		var best_rate := INF
		for mode: Variant in display.getSupportedModes():
			var rate := float(mode.getRefreshRate())
			if mode.getPhysicalWidth() == current.getPhysicalWidth() and mode.getPhysicalHeight() == current.getPhysicalHeight() and rate >= requested - 0.5 and rate < best_rate:
				best_id = int(mode.getModeId())
				best_rate = rate
		var window: Variant = activity.getWindow()
		var attributes: Variant = window.getAttributes()
		attributes.preferredRefreshRate = float(requested)
		if best_id > 0: attributes.preferredDisplayModeId = best_id
		window.setAttributes(attributes)
	activity.runOnUiThread(android.createRunnableFromGodotCallable(apply))

func start_capture() -> void:
	samples.clear()
	seconds = 0
	previous_tick = 0
	capturing = true

func _process(delta: float) -> void:
	if not capturing or delta <= 0:
		return
	var now := Time.get_ticks_usec()
	if previous_tick == 0:
		previous_tick = now
		return
	var elapsed_ms := (now - previous_tick) / 1000.0
	previous_tick = now
	seconds += elapsed_ms / 1000.0
	samples.append(elapsed_ms)
	if seconds >= 30:
		capturing = false
		var ordered := samples.duplicate()
		ordered.sort()
		var long_frames := samples.filter(func(ms): return ms > 33.333).size()
		last_report = {
			"device": OS.get_model_name(), "system": OS.get_name() + " " + OS.get_version(),
			"refresh_hz": DisplayServer.screen_get_refresh_rate(), "mode_fps": limit,
			"budget_ms": 1000.0 / limit,
			"frames_over_budget": samples.filter(func(ms): return ms > 1000.0 / limit).size(),
			"gpu": RenderingServer.get_video_adapter_name(),
			"seconds": seconds, "frames": samples.size(), "average_fps": samples.size() / seconds,
			"p95_frame_ms": ordered[int((ordered.size() - 1) * 0.95)],
			"p99_frame_ms": ordered[int((ordered.size() - 1) * 0.99)], "frames_over_33ms": long_frames,
			"viewport": str(get_viewport().get_visible_rect().size),
			"physical_render_pixels": str(get_viewport().get_texture().get_size()),
			"render_scale": ProjectSettings.get_setting("rendering/scaling_3d/scale", 1.0),
			"draw_calls": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
			"static_memory_mb": Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0,
			"simulated_timestep": "--fixed-fps" in OS.get_cmdline_args(),
		}
		var file := FileAccess.open("user://performance-last.json", FileAccess.WRITE)
		if file:
			file.store_string(JSON.stringify(last_report, "\t"))

func status() -> String:
	var current := "%d FPS 模式 · 实测 %d 帧" % [limit, Engine.get_frames_per_second()]
	if capturing:
		return current + "\n正在记录：%d / 30 秒" % int(seconds)
	if not last_report.is_empty():
		return current + "\n上次平均：%.1f 帧" % float(last_report.average_fps)
	var hz := DisplayServer.screen_get_refresh_rate()
	return current + ("\n屏幕刷新率：%.0f 赫兹" % hz if hz > 0 else "\n屏幕刷新率：未知")
