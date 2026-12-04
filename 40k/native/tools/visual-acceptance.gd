extends SceneTree

# Run this same script against both revisions and the same imported assets:
# godot --path PROJECT --rendering-method gl_compatibility --audio-driver Dummy
#   --script tools/visual-acceptance.gd -- LABEL OUTPUT_DIRECTORY [benchmark]
# Image-only runs may use --fixed-fps 8. Wall-clock benchmarks must not.
func _initialize() -> void:
	call_deferred("run")

func run() -> void:
	var args := OS.get_cmdline_user_args()
	var label := args[0] if args.size() > 0 else "current"
	var output := args[1] if args.size() > 1 else "res://build/validation"
	var benchmark := args.size() > 2 and args[2] == "benchmark"
	assert(not benchmark or "--fixed-fps" not in OS.get_cmdline_args())
	DirAccess.make_dir_recursive_absolute(output)
	root.mode = Window.MODE_WINDOWED
	root.size = Vector2i(1280,720)
	var start := Time.get_ticks_usec()
	var game: Node = load("res://main.tscn").instantiate()
	root.add_child(game)
	game.show_page("game")
	var ready_ms := (Time.get_ticks_usec() - start) / 1000.0
	game.player.select(2)
	game.player.enabled = false
	game.player.animators[2].play("Idle")
	game.player.animators[2].seek(0.3,true)
	game.player.animators[2].pause()
	game.player.position = Vector3(0,0.02,16)
	game.player.reset_physics_interpolation()
	game.ui.visible = false
	game.joystick.visible = false
	game.player.camera.set_as_top_level(true)
	game.player.camera.global_position = Vector3(2,3,24)
	game.player.camera.look_at(Vector3(0,1.5,16))
	Engine.max_fps = 90
	for i in 8: await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(output.path_join(label + ".png"))
	if benchmark:
		var samples: Array[float] = []
		# Allow the screenshot readback to finish before taking timing samples.
		await process_frame
		var previous := Time.get_ticks_usec()
		for i in 30:
			await process_frame
			var now := Time.get_ticks_usec()
			samples.append((now - previous) / 1000.0)
			previous = now
		var ordered := samples.duplicate()
		ordered.sort()
		var total := 0.0
		for ms in samples: total += ms
		var pixels := root.get_texture().get_size()
		var report := {"renderer": RenderingServer.get_video_adapter_name(),
			"api": RenderingServer.get_current_rendering_method(),
			"physical_pixels": [pixels.x,pixels.y], "wall_clock_frame_ms": samples,
			"average_fps": 30000.0 / total, "p95_ms": ordered[28], "p99_ms": ordered[29],
			"scene_load_ready_ms": ready_ms, "static_memory_bytes": OS.get_static_memory_usage(),
			"static_memory_peak_bytes": OS.get_static_memory_peak_usage(),
			"phone_benchmark": false, "simulated_timestep": false}
		FileAccess.open(output.path_join(label + ".json"), FileAccess.WRITE).store_string(JSON.stringify(report,"\t"))
	game.queue_free()
	await create_timer(0.15).timeout
	print("VISUAL_ACCEPTANCE_CAPTURE_OK ", label)
	quit()
