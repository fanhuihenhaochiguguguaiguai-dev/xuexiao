extends SceneTree

func _initialize() -> void:
	call_deferred("run")

func touch(index: int, point: Vector2, pressed: bool) -> void:
	var event := InputEventScreenTouch.new()
	event.index = index
	event.position = point
	event.pressed = pressed
	root.push_input(event, true)

func drag(index: int, point: Vector2, relative: Vector2) -> void:
	var event := InputEventScreenDrag.new()
	event.index = index
	event.position = point
	event.relative = relative
	root.push_input(event, true)

func run() -> void:
	root.mode = Window.MODE_WINDOWED
	var game: Node = load("res://main.tscn").instantiate()
	root.add_child(game)
	game.show_page("game")
	for physical in [Vector2i(1280,720), Vector2i(2340,1080), Vector2i(2400,1080)]:
		root.size = physical
		for i in 3: await process_frame
		var viewport := root.get_visible_rect().size
		assert(is_equal_approx(viewport.x / viewport.y, float(physical.x) / physical.y))
		assert(is_equal_approx(game.source_hud.size.x * game.hud.scale.x, viewport.x))
		var fire: Button
		for node in game.hud.get_children():
			if node is Button and node.tooltip_text == "射击": fire = node
		var rect := fire.get_global_rect()
		assert(rect.position.x >= 0 and rect.end.x <= viewport.x)
		var fire_point := rect.get_center()
		for node in game.hud.get_children():
			if node is Label and node.text == "射击":
				fire_point = node.get_global_rect().get_center()
				assert(rect.encloses(node.get_global_rect()), "The Chinese label must remain inside the touch target")
		touch(0, Vector2(100,600), true)
		drag(0, Vector2(180,600), Vector2(80,0))
		touch(1, fire_point, true)
		for i in 2: await process_frame
		assert(game.combat.held)
		assert(game.joystick.output.x > 0.5)
		var look := Vector2(viewport.x * 0.65, 410)
		var yaw: float = game.player.yaw
		touch(2, look, true)
		drag(2, look + Vector2(20,-8), Vector2(20,-8))
		for i in 2: await process_frame
		assert(game.player.yaw != yaw)
		touch(1, fire_point, false)
		touch(0, Vector2(180,600), false)
		touch(2, look, false)
		for i in 2: await process_frame
		assert(not game.combat.held)
		assert(game.joystick.output == Vector2.ZERO)
		print("MULTITOUCH_FULL_WIDTH_OK ", physical)
	game.show_page("pause")
	assert(not game.combat.held and game.combat.paused)
	print("NATIVE_TOUCH_OK")
	game.queue_free()
	await create_timer(0.15).timeout
	quit()
