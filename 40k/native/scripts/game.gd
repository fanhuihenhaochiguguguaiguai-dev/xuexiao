extends Node3D

const Player = preload("res://scripts/player.gd")
const LobbyMotion = preload("res://scripts/lobby_motion.gd")
var player: CharacterBody3D
var ui: Control
var panel: Control
var hud: Control
var page := "menu"
var left_id := -1
var right_id := -1
var left_origin := Vector2.ZERO
var stick_position := Vector2.ZERO
var last_tap := 0
var zone_label: Label
var avatar_button: Button
var music: AudioStreamPlayer
var sections: Array[Dictionary] = []
var load_queue: Array[String] = []
var loading_path := ""
var font: Font
var paused_from := "menu"
var elapsed := 0.0
var config := ConfigFile.new()
var selector := 0
var stick: Control
var pending_destination := -1
var props: Array = []
var prop_index := -1
var exhibit: Node3D
var exhibit_title: Label
var sound: AudioStreamPlayer
var lobby_motion: Node
var menu_paper: TextureRect
var menu_title: TextureRect
var menu_selection: TextureRect
var menu_buttons: Array[Button] = []
var menu_index := 0
var menu_busy := false
var menu_exiting := false
var pending_menu_slot := -1
var menu_deselection: TextureRect
var travel_request := 0
var notification: Control
var notification_label: Label
var notification_time := 0.0
var current_zone := ""

func _ready() -> void:
	font = load("res://assets/Chinese.otf")
	config.load("user://settings.cfg")
	create_environment()
	create_ground()
	player = Player.new()
	player.name = "Explorer"
	add_child(player)
	player.position = Vector3(0, 0.02, 16)
	var cathedral := (load("res://assets/models/cathedral.glb") as PackedScene).instantiate() as Node3D
	add_child(cathedral)
	add_collisions(cathedral)
	var world: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/world.json"))
	for entry: Dictionary in world:
		entry["instance"] = null
		sections.append(entry)
	create_waypoints()
	props = JSON.parse_string(FileAccess.get_file_as_string("res://assets/props.json"))
	create_colonnade()
	music = AudioStreamPlayer.new()
	add_child(music)
	sound = AudioStreamPlayer.new()
	sound.stream = load("res://assets/audio/MenuPressButton.wav")
	sound.volume_db = linear_to_db(float(config.get_value("audio", "effects", config.get_value("audio", "volume", 0.5))))
	add_child(sound)
	music.volume_db = linear_to_db(float(config.get_value("audio", "music", config.get_value("audio", "volume", 0.5))))
	create_ui()
	lobby_motion = LobbyMotion.new()
	add_child(lobby_motion)
	lobby_motion.track_finished.connect(func(target):
		if is_instance_valid(menu_deselection) and target == menu_deselection:
			menu_deselection.visible = false)
	show_page("menu")
	if "--smoke" in OS.get_cmdline_user_args():
		call_deferred("smoke")

func create_environment() -> void:
	var world := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_material := PanoramaSkyMaterial.new()
	sky_material.panorama = load("res://assets/environment/courtyard-sky.hdr")
	sky.sky_material = sky_material
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	environment.ambient_light_energy = 0.45
	environment.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	environment.tonemap_white = 4.0
	environment.fog_enabled = true
	environment.fog_light_color = Color(0.33, 0.39, 0.43)
	environment.fog_density = 0.0013
	world.environment = environment
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -28, 0)
	sun.light_color = Color(1, 0.88, 0.7)
	sun.light_energy = 1.25
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 100
	add_child(sun)

func create_ground() -> void:
	var ground := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(1900, 600)
	ground.mesh = plane
	ground.position = Vector3(680, -0.03, 0)
	var material := StandardMaterial3D.new()
	material.albedo_texture = load("res://assets/environment/paving-diff.jpg")
	material.normal_enabled = true
	material.normal_texture = load("res://assets/environment/paving-nor_gl.jpg")
	material.roughness_texture = load("res://assets/environment/paving-rough.jpg")
	material.uv1_scale = Vector3(350, 150, 1)
	material.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	ground.material_override = material
	add_child(ground)
	ground.create_trimesh_collision()

func create_waypoints() -> void:
	var stops: Array[Dictionary] = [{"name": "圣堂", "x": 0}]
	stops.append_array(sections)
	for entry in stops:
		var sign := Label3D.new()
		sign.text = str(entry.name) + "\n沿道路探索 · 区域按钮快速抵达"
		sign.font = font
		sign.font_size = 44
		sign.pixel_size = 0.015
		sign.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		sign.position = Vector3(float(entry.x) - 24, 4, 24)
		sign.no_depth_test = false
		add_child(sign)

func add_collisions(root: Node) -> void:
	for child in root.find_children("*", "MeshInstance3D", true, false):
		if child.mesh and not str(child.name).to_lower().contains("glass"):
			child.create_trimesh_collision()

func create_colonnade() -> void:
	for entry: Dictionary in props:
		if not str(entry.path).ends_with("/p_columna_v1/Columna_v1.gltf"):
			continue
		var column := (load(entry.path) as PackedScene).instantiate()
		var meshes := column.find_children("*", "MeshInstance3D", true, false)
		for source: MeshInstance3D in meshes:
			var instances := MultiMesh.new()
			instances.transform_format = MultiMesh.TRANSFORM_3D
			instances.mesh = source.mesh
			instances.instance_count = 12
			for index in 12:
				var origin := Vector3(-12 if index < 6 else 12, 0, (index % 6) * 6 + 2)
				instances.set_instance_transform(index, Transform3D(Basis.IDENTITY, origin) * source.transform)
				var body := StaticBody3D.new()
				var shape := CollisionShape3D.new()
				var box := BoxShape3D.new()
				var bounds: AABB = source.transform * source.get_aabb()
				box.size = bounds.size
				shape.shape = box
				shape.position = bounds.get_center()
				body.position = origin
				body.add_child(shape)
				add_child(body)
			var renderer := MultiMeshInstance3D.new()
			renderer.multimesh = instances
			add_child(renderer)
		column.free()
		break

func create_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	ui = Control.new()
	ui.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(ui)
	ui.theme = Theme.new()
	ui.theme.default_font = font
	ui.theme.default_font_size = 28
	panel = Control.new()
	ui.add_child(panel)
	hud = Control.new()
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui.add_child(hud)
	stick = Control.new()
	stick.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stick.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	ui.add_child(stick)
	stick.draw.connect(draw_stick)
	avatar_button = art_button(hud, "星际战士", Rect2(20, 16, 300, 72), switch_avatar, "New_HUD/Barra.png")
	art_button(hud, "暂停", Rect2(1110, 16, 150, 72), func(): show_page("pause"))
	art_button(hud, "跳跃", Rect2(1090, 560, 170, 90), func(): player.jump_requested = true)
	art_button(hud, "前往下一区域", Rect2(1020, 115, 240, 65), travel, "New_HUD/NotificationNewZone.png")
	art_button(hud, "查看原模展品", Rect2(1020, 195, 240, 65), next_exhibit, "New_HUD/NotificationNewZone.png")
	art_button(hud, "演示下一动作", Rect2(1020, 275, 240, 65), preview_motion, "New_HUD/NotificationNewZone.png")
	exhibit_title = text(hud, "", Rect2(340, 585, 600, 58), 24)
	zone_label = text(hud, "外庭", Rect2(470, 16, 340, 64), 30)
	notification = Control.new()
	notification.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(notification)
	picture(notification, "New_HUD/NotificationNewZone.png", Rect2(410, 90, 460, 120))
	notification_label = text(notification, "", Rect2(430, 110, 420, 80), 30)
	notification.visible = false
	var jump_tip := text(hud, "左侧移动 · 右侧转向 · 轻触状态栏切换人物", Rect2(330, 666, 620, 40), 19)
	jump_tip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	get_viewport().size_changed.connect(resize_ui)
	resize_ui()

func resize_ui() -> void:
	var viewport := get_viewport().get_visible_rect().size
	var scale_factor := minf(viewport.x / 1280, viewport.y / 720)
	for node in [panel, hud]:
		node.scale = Vector2.ONE * scale_factor
		node.position = (viewport - Vector2(1280, 720) * scale_factor) * 0.5

func picture(parent: Control, file: String, rect: Rect2) -> TextureRect:
	var result := TextureRect.new()
	result.texture = load("res://assets/ui/" + file)
	result.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	result.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	result.position = rect.position
	result.size = rect.size
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(result)
	return result

func text(parent: Control, value: String, rect: Rect2, font_size := 30) -> Label:
	var label := Label.new()
	label.text = value
	label.position = rect.position
	label.size = rect.size
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label.add_theme_font_size_override("font_size", font_size)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(label)
	return label

func art_button(parent: Control, title: String, rect: Rect2, action: Callable, art := "New_HUD/Weapon_Box.png") -> Button:
	picture(parent, art, rect)
	var button := Button.new()
	button.text = title
	button.flat = true
	clear_button_styles(button)
	button.position = rect.position
	button.size = rect.size
	button.pressed.connect(action)
	button.pressed.connect(func(): sound.play())
	parent.add_child(button)
	return button

func clear_button_styles(button: Button) -> void:
	for style in ["normal", "hover", "pressed", "focus", "disabled", "hover_pressed"]:
		button.add_theme_stylebox_override(style, StyleBoxEmpty.new())

func source_hit_area(parent: Control, title: String, rect: Rect2, action: Callable) -> Button:
	var button := Button.new()
	button.flat = true
	clear_button_styles(button)
	button.tooltip_text = title
	button.position = rect.position
	button.size = rect.size
	button.pressed.connect(action)
	parent.add_child(button)
	return button

func source_slider(rect: Rect2, key: String, action: Callable) -> HSlider:
	var slider := HSlider.new()
	slider.position = rect.position
	slider.size = rect.size
	slider.max_value = 100
	slider.value = float(config.get_value("audio", key, config.get_value("audio", "volume", 0.5))) * 100
	slider.add_theme_stylebox_override("slider", StyleBoxEmpty.new())
	slider.add_theme_stylebox_override("grabber_area", StyleBoxEmpty.new())
	slider.add_theme_stylebox_override("grabber_area_highlight", StyleBoxEmpty.new())
	slider.add_theme_icon_override("grabber", load("res://assets/ui/Settings default/Thumb_Settings.png"))
	slider.add_theme_icon_override("grabber_highlight", load("res://assets/ui/Settings default/Thumb_Selected_Settings.png"))
	slider.value_changed.connect(func(value):
		action.call(value / 100.0)
		config.set_value("audio", key, value / 100.0)
		config.save("user://settings.cfg"))
	panel.add_child(slider)
	return slider

func toggle_fullscreen(icon: TextureRect) -> void:
	var enabled := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
	DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if enabled else DisplayServer.WINDOW_MODE_FULLSCREEN)
	icon.texture = load("res://assets/ui/Settings default/Fullscreen_False.png" if enabled else "res://assets/ui/Settings default/Fullscreen_True.png")

func show_page(next: String) -> void:
	lobby_motion.cancel()
	menu_busy = false
	menu_exiting = false
	pending_menu_slot = -1
	menu_buttons.clear()
	page = next
	player.enabled = page == "game" and pending_destination < 0
	player.move_touch = Vector2.ZERO
	player.velocity = Vector3.ZERO
	left_id = -1
	right_id = -1
	stick.queue_redraw()
	hud.visible = page == "game"
	for child in panel.get_children():
		panel.remove_child(child)
		child.queue_free()
	panel.visible = page != "game"
	if page == "game":
		refresh_avatar_label()
		notification_time = 2.0
		set_music("ExploringMusic")
		return
	set_music("mainMenu_music")
	if page == "menu":
		menu_paper = picture(panel, "cells/Base.png", Rect2(136, 0, 386, 720))
		menu_title = picture(panel, "cells/Logo.png", Rect2(-65, -44, 769, 339))
		menu_selection = picture(panel, "Default/Boton_seleccionado2.png", Rect2(134, 187, 386, 245))
		menu_deselection = picture(panel, "Default/Boton_seleccionado2.png", Rect2(134, 187, 386, 245))
		menu_selection.visible = false
		menu_deselection.visible = false
		var menu_items := ["新游戏", "继续探索", "设置", "制作与署名", "退出"]
		for i in menu_items.size():
			var slot := i
			var button := Button.new()
			button.tooltip_text = menu_items[i]
			button.flat = true
			clear_button_styles(button)
			button.position = Vector2(182, 278 + i * 68)
			button.size = Vector2(270, 58)
			button.add_theme_color_override("font_color", Color(0.45, 0.08, 0.03))
			button.pressed.connect(func(): menu_action(slot))
			button.disabled = i == 1 and not config.has_section_key("save", "position")
			button.visible = false
			button.mouse_entered.connect(func(): focus_menu(slot))
			button.focus_entered.connect(func(): focus_menu(slot))
			panel.add_child(button)
			menu_buttons.append(button)
		menu_busy = true
		lobby_motion.play(menu_paper, "parchment_enter")
		lobby_motion.play(menu_title, "upstream_title_enter_reference")
	elif page == "pause":
		picture(panel, "Pause/Pause_Scene.png", Rect2(-4, -7, 315, 733))
		for i in 4:
			var slot := i
			var title: String = ["继续", "操作说明", "设置", "返回大厅"][i]
			var marker := picture(panel, "Default/Boton_seleccionado2.png", Rect2(-4, 226 + 72 * i, 386, 245))
			marker.visible = false
			var button := source_hit_area(panel, title, Rect2(34, 301 + 72 * i, 244, 61), func(): pause_action(slot))
			button.mouse_entered.connect(func():
				marker.visible = true
				lobby_motion.play(marker, "button_select", 0))
			button.mouse_exited.connect(func(): marker.visible = false)
	elif page == "settings":
		picture(panel, "Settings default/Screen_Settings (1).png", Rect2(405, 130, 468, 549.33))
		source_slider(Rect2(506, 301, 272, 30), "music", func(value): music.volume_db = linear_to_db(value))
		source_slider(Rect2(506, 433, 272, 30), "effects", func(value):
			sound.volume_db = linear_to_db(value)
			sound.play())
		var icon := picture(panel, "Settings default/Fullscreen_False.png", Rect2(751, 512, 49.33, 45.33))
		source_hit_area(panel, "全屏", Rect2(735, 501, 82, 66), func(): toggle_fullscreen(icon))
		source_hit_area(panel, "返回", Rect2(437, 596, 150, 74), func(): show_page(paused_from))
	elif page == "controls":
		picture(panel, "New_HUD/Dialog.png", Rect2(160, 160, 960, 430))
		text(panel, "左摇杆移动，推满疾跑\n右侧拖动转向，双击或点击跳跃\n电脑使用方向键 W A S D、空格和鼠标拖动\n轻触左上角状态栏切换人物\n建筑内外自由通行，路标可前往其他区域", Rect2(210, 190, 860, 310), 26)
		art_button(panel, "返回", Rect2(490, 535, 300, 65), func(): show_page("pause"))
	elif page == "credits":
		text(panel, "原版界面和世界素材：燃烧游戏工作室\n人物与圣堂：雅诺维奇 / 阿斯塔特\n人类战士：霍洛卡特 · 动作：夸特尼厄斯\n环境材质：开放素材库\n完整素材署名与许可随安装包保留", Rect2(190, 150, 900, 360), 28)
		art_button(panel, "返回", Rect2(490, 530, 300, 65), func(): show_page("menu"))

func menu_action(slot: int) -> void:
	if menu_busy:
		return
	sound.play()
	if slot != 2:
		menu_busy = true
		menu_exiting = true
		pending_menu_slot = slot
		for button in menu_buttons:
			button.visible = false
		menu_selection.visible = false
		lobby_motion.play(menu_paper, "parchment_exit", 0)
		lobby_motion.play(menu_title, "upstream_title_exit_reference", 0)
	else:
		apply_menu_action(slot)

func focus_menu(index: int) -> void:
	if page != "menu" or menu_busy or menu_buttons[index].disabled:
		return
	if index != menu_index and menu_selection.visible:
		menu_deselection.position = menu_selection.position
		menu_deselection.visible = true
		lobby_motion.play(menu_deselection, "button_deselect", 0)
	menu_index = index
	menu_selection.position.y = menu_buttons[index].position.y - 92
	menu_selection.visible = true
	lobby_motion.play(menu_selection, "button_select", 0)

func apply_menu_action(slot: int) -> void:
	match slot:
		0:
			player.position = Vector3(0, 0.05, 16)
			show_page("game")
		1:
			player.position = config.get_value("save", "position", Vector3(0, 1, 16))
			player.select(int(config.get_value("save", "avatar", 0)))
			show_page("game")
		2:
			paused_from = "menu"
			show_page("settings")
		3: show_page("credits")
		4: get_tree().quit()

func pause_action(slot: int) -> void:
	match slot:
		0: show_page("game")
		1: show_page("controls")
		2:
			paused_from = "pause"
			show_page("settings")
		3:
			save_progress()
			show_page("menu")

func switch_avatar() -> void:
	player.select(player.avatar_index + 1)
	refresh_avatar_label()

func refresh_avatar_label() -> void:
	avatar_button.text = "星际战士" if player.avatar_index == 0 else "人类战士"

func preview_motion() -> void:
	player.select(1)
	refresh_avatar_label()
	player.preview_next()
	exhibit_title.text = "动作演示 %d / %d" % [player.preview_index + 1, player.preview_names.size()]

func next_exhibit() -> void:
	if props.is_empty():
		return
	prop_index = (prop_index + 1) % props.size()
	var entry: Dictionary = props[prop_index]
	if is_instance_valid(exhibit):
		exhibit.queue_free()
	exhibit = (load(entry.path) as PackedScene).instantiate() as Node3D
	add_child(exhibit)
	exhibit.position = player.position + Basis(Vector3.UP, player.yaw) * Vector3(0, 0, -4)
	exhibit_title.text = "原模展品 %d / %d" % [prop_index + 1, props.size()]

func set_music(track: String) -> void:
	if music.has_meta("track") and music.get_meta("track") == track:
		return
	music.set_meta("track", track)
	music.stop()
	var stream := load("res://assets/audio/" + track + ".ogg") as AudioStreamOggVorbis
	stream.loop = true
	music.stream = stream
	if DisplayServer.get_name() != "headless":
		music.play()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if page == "menu":
			if event.keycode == KEY_ENTER and not menu_busy:
				menu_action(menu_index)
			elif event.keycode in [KEY_UP, KEY_DOWN] and not menu_busy:
				var step := -1 if event.keycode == KEY_UP else 1
				var target := (menu_index + step + menu_buttons.size()) % menu_buttons.size()
				if menu_buttons[target].disabled:
					target = (target + step + menu_buttons.size()) % menu_buttons.size()
				menu_buttons[target].grab_focus()
			return
		if event.keycode == KEY_ESCAPE:
			match page:
				"game": show_page("pause")
				"pause": show_page("game")
				"settings": show_page(paused_from)
				"controls": show_page("pause")
				"credits": show_page("menu")
			return
		if event.keycode == KEY_E and page == "game":
			travel()
	if page != "game":
		return
	var half := get_viewport().get_visible_rect().size.x * 0.5
	if event is InputEventScreenTouch:
		if event.pressed:
			if event.position.x < half and left_id == -1:
				left_id = event.index
				left_origin = event.position
				stick_position = left_origin
			elif event.position.x >= half and right_id == -1:
				right_id = event.index
				var now := Time.get_ticks_msec()
				if now - last_tap < 300:
					player.jump_requested = true
				last_tap = now
		else:
			if event.index == left_id:
				left_id = -1
				player.move_touch = Vector2.ZERO
			if event.index == right_id:
				right_id = -1
		stick.queue_redraw()
	if event is InputEventScreenDrag:
		if event.index == left_id:
			var delta: Vector2 = (event.position - left_origin).limit_length(80)
			player.move_touch = delta / 80
			stick_position = left_origin + delta
			stick.queue_redraw()
		elif event.index == right_id:
			player.look(event.relative)
	if event is InputEventMouseMotion and Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		player.look(event.relative)

func draw_stick() -> void:
	if left_id >= 0:
		stick.draw_circle(left_origin, 80, Color(0.9, 0.8, 0.6, 0.25))
		stick.draw_circle(stick_position, 27, Color(0.9, 0.8, 0.6, 0.8))

func _process(delta: float) -> void:
	if page == "menu" and menu_busy and not lobby_motion.active(menu_paper) and not lobby_motion.active(menu_title):
		if menu_exiting:
			apply_menu_action(pending_menu_slot)
		else:
			menu_busy = false
			for button in menu_buttons:
				button.visible = true
			focus_menu(0)
	if not is_instance_valid(player):
		return
	for entry in sections:
		var near := absf(player.position.x - float(entry.x)) < 210
		if near and entry.instance == null and not load_queue.has(entry.path) and loading_path != entry.path:
			load_queue.append(entry.path)
		if not near and entry.instance != null:
			entry.instance.queue_free()
			entry.instance = null
	if loading_path.is_empty() and not load_queue.is_empty():
		loading_path = load_queue.pop_front()
		ResourceLoader.load_threaded_request(loading_path)
	if not loading_path.is_empty():
		var status := ResourceLoader.load_threaded_get_status(loading_path)
		if status == ResourceLoader.THREAD_LOAD_LOADED:
			var scene := ResourceLoader.load_threaded_get(loading_path) as PackedScene
			for entry in sections:
				if entry.path == loading_path:
					mount_section(entry, scene)
			loading_path = ""
		elif status == ResourceLoader.THREAD_LOAD_FAILED:
			push_error("World asset failed: " + loading_path)
			loading_path = ""
	var zone := "圣堂外庭"
	for entry in sections:
		if absf(player.position.x - float(entry.x)) < 180:
			zone = entry.name
	if current_zone != zone:
		current_zone = zone
		zone_label.text = zone
		notification_label.text = zone
		notification_time = 2.0
	notification_time = maxf(0, notification_time - delta)
	notification.visible = notification_time > 0 and page == "game"
	notification.modulate.a = minf(1, notification_time * 3)
	elapsed += delta
	if elapsed > 10 and page == "game":
		save_progress()
		elapsed = 0

func mount_section(entry: Dictionary, scene: PackedScene) -> void:
	var instance := scene.instantiate() as Node3D
	add_child(instance)
	var bounds := AABB()
	var first := true
	for mesh in instance.find_children("*", "MeshInstance3D", true, false):
		var box: AABB = mesh.transform * mesh.get_aabb()
		bounds = box if first else bounds.merge(box)
		first = false
	instance.position = Vector3(float(entry.x) - bounds.get_center().x, -bounds.position.y, -bounds.get_center().z)
	add_collisions(instance)
	entry.instance = instance
	if pending_destination >= 0 and sections[pending_destination] == entry:
		finish_travel(entry)

func finish_travel(entry: Dictionary) -> void:
	var request := travel_request
	await get_tree().physics_frame
	if request != travel_request:
		return
	var ray := PhysicsRayQueryParameters3D.create(Vector3(float(entry.x), 180, 0), Vector3(float(entry.x), -15, 0))
	ray.exclude = [player.get_rid()]
	var hit := get_world_3d().direct_space_state.intersect_ray(ray)
	player.position = Vector3(float(entry.x), 2, 0) if hit.is_empty() else hit.position + Vector3.UP * 1.0
	player.velocity = Vector3.ZERO
	player.enabled = page == "game"
	pending_destination = -1

func travel() -> void:
	travel_request += 1
	selector = (selector + 1) % (sections.size() + 1)
	if selector == 0:
		pending_destination = -1
		player.position = Vector3(0, 2, 16)
		player.enabled = page == "game"
	else:
		pending_destination = selector - 1
		var entry := sections[pending_destination]
		player.position = Vector3(float(entry.x), 2, 0)
		player.enabled = false
		if entry.instance != null:
			finish_travel(entry)

func save_progress() -> void:
	config.set_value("save", "position", player.position)
	config.set_value("save", "avatar", player.avatar_index)
	config.save("user://settings.cfg")

func smoke() -> void:
	assert(menu_busy)
	while menu_busy:
		await get_tree().process_frame
	assert(menu_buttons[0].visible)
	menu_action(0)
	assert(menu_exiting)
	while page != "game":
		await get_tree().process_frame
	print("LOBBY_MOTION_OK enter/select/exit")
	show_page("game")
	player.select(0)
	assert(player.avatars[0].scale.is_equal_approx(Vector3.ONE))
	var marine_height: float = player.collider.shape.height
	player.select(1)
	assert(player.avatars[1].scale.is_equal_approx(Vector3.ONE))
	assert(marine_height > player.collider.shape.height)
	var source_clips: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/motions.json")).clips
	for clip: Dictionary in source_clips:
		var aliases := {"Idle_Loop": "Idle", "Walk_Loop": "Walk", "Jog_Fwd_Loop": "Run", "Jump_Start": "Jump"}
		var animation: Animation = player.animators[1].get_animation("locomotion/" + str(aliases.get(clip.name, clip.name)))
		assert(is_equal_approx(animation.length, float(clip.duration)))
		assert(animation.get_track_count() == clip.tracks.size())
		for track_index in clip.tracks.size():
			var track: Dictionary = clip.tracks[track_index]
			assert(animation.track_get_key_count(track_index) == track.times.size())
			for key in track.times.size():
				assert(is_equal_approx(animation.track_get_key_time(track_index, key), float(track.times[key])))
				var offset: int = key * (4 if str(track.name).ends_with(".quaternion") else 3)
				var value: Variant = animation.track_get_key_value(track_index, key)
				if str(track.name).ends_with(".quaternion"):
					assert(value.is_equal_approx(Quaternion(track.values[offset], track.values[offset + 1], track.values[offset + 2], track.values[offset + 3])))
				else:
					assert(value.is_equal_approx(Vector3(track.values[offset], track.values[offset + 1], track.values[offset + 2])))
	print("CHARACTER_SOURCE_OK original_scale/full_motion_channels")
	player.move_touch = Vector2(0, -1)
	await get_tree().create_timer(1).timeout
	assert(player.position.z < 16)
	assert(player.animators[1].get_animation_list().size() >= 4)
	for name in player.preview_names:
		assert(player.animators[1].has_animation("locomotion/" + name))
	print("MOTION_LIBRARY_OK count=", player.preview_names.size())
	player.jump_requested = true
	var start_y: float = player.position.y
	await get_tree().create_timer(0.15).timeout
	assert(player.position.y > start_y)
	show_page("pause")
	assert(not player.enabled)
	show_page("game")
	var left := InputEventScreenTouch.new()
	left.index = 0
	left.position = Vector2(100, 500)
	left.pressed = true
	_unhandled_input(left)
	var right := InputEventScreenTouch.new()
	right.index = 1
	right.position = Vector2(1000, 500)
	right.pressed = true
	_unhandled_input(right)
	var drag := InputEventScreenDrag.new()
	drag.index = 0
	drag.position = Vector2(100, 430)
	_unhandled_input(drag)
	assert(player.move_touch.y < -0.8)
	drag.index = 1
	drag.relative = Vector2(50, 0)
	var previous_yaw: float = player.yaw
	_unhandled_input(drag)
	assert(player.yaw < previous_yaw)
	for i in props.size():
		next_exhibit()
		assert(exhibit.find_children("*", "MeshInstance3D", true, false).size() > 0)
	print("ORIGINAL_PROPS_OK count=", props.size())
	for i in range(sections.size()):
		travel()
		while pending_destination >= 0:
			await get_tree().process_frame
		assert(sections[i].instance != null)
		print("WORLD_STREAM_OK ", sections[i].name)
	print("NATIVE_SMOKE_OK position=", player.position, " animations=", player.animators[1].get_animation_list())
	set_process(false)
	music.stop()
	sound.stop()
	await get_tree().create_timer(0.1).timeout
	for child in get_children():
		child.queue_free()
	await get_tree().process_frame
	await get_tree().process_frame
	get_tree().quit()
