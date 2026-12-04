extends Node

var settings: ConfigFile
var limit := 60
var capturing := false
var seconds := 0.0
var samples: Array[float] = []
var last_report: Dictionary = {}

func _ready() -> void:
	set_limit(int(settings.get_value("performance", "fps_limit", 60)), false)
	if FileAccess.file_exists("user://performance-last.json"):
		var report: Variant = JSON.parse_string(FileAccess.get_file_as_string("user://performance-last.json"))
		if report is Dictionary:
			last_report = report

func set_limit(value: int, persist := true) -> void:
	limit = 90 if value == 90 else 60
	Engine.max_fps = limit
	if persist:
		settings.set_value("performance", "fps_limit", limit)
		settings.save("user://settings.cfg")

func start_capture() -> void:
	samples.clear()
	seconds = 0
	capturing = true

func _process(delta: float) -> void:
	if not capturing or delta <= 0:
		return
	seconds += delta
	samples.append(delta * 1000)
	if seconds >= 30:
		capturing = false
		var ordered := samples.duplicate()
		ordered.sort()
		var long_frames := samples.filter(func(ms): return ms > 33.333).size()
		last_report = {
			"device": OS.get_model_name(), "system": OS.get_name() + " " + OS.get_version(),
			"refresh_hz": DisplayServer.screen_get_refresh_rate(), "target_fps": limit,
			"seconds": seconds, "frames": samples.size(), "average_fps": samples.size() / seconds,
			"p95_frame_ms": ordered[int((ordered.size() - 1) * 0.95)],
			"p99_frame_ms": ordered[int((ordered.size() - 1) * 0.99)], "frames_over_33ms": long_frames,
			"viewport": str(get_viewport().get_visible_rect().size),
			"draw_calls": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
			"static_memory_mb": Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0,
			"simulated_timestep": "--fixed-fps" in OS.get_cmdline_args(),
		}
		var file := FileAccess.open("user://performance-last.json", FileAccess.WRITE)
		if file:
			file.store_string(JSON.stringify(last_report, "\t"))

func status() -> String:
	var current := "实际 %d 帧 / 上限 %d 帧" % [Engine.get_frames_per_second(), limit]
	if capturing:
		return current + "\n正在记录：%d / 30 秒" % int(seconds)
	if not last_report.is_empty():
		return current + "\n上次平均：%.1f 帧" % float(last_report.average_fps)
	var hz := DisplayServer.screen_get_refresh_rate()
	return current + ("\n屏幕刷新率：%.0f 赫兹" % hz if hz > 0 else "\n屏幕刷新率：未知")
