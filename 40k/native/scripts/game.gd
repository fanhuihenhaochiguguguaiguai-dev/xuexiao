extends Node3D

const Player = preload("res://scripts/player.gd")
const LobbyMotion = preload("res://scripts/lobby_motion.gd")
var player: CharacterBody3D
var ui: Control
var panel: Control
var hud: Control
var page := "menu"
var right_id := -1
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
var joystick: Control
var language := "zh"
var localized_labels: Array[Label] = []
var catalog: RefCounted
var loading_gif: TextureRect
var loading_caption: Label
var loading_seconds := 0.0
var metrics: Node
var architecture: Node3D
var fps_caption: Label
var performance_caption: Label

func _ready() -> void:
	font = load("res://assets/Chinese.otf")
	config.load("user://settings.cfg")
	language = str(config.get_value("interface", "language", "zh"))
	metrics = load("res://scripts/frame_metrics.gd").new()
	metrics.settings = config
	add_child(metrics)
	create_environment()
	create_ground()
	player = Player.new()
	player.name = "Explorer"
	add_child(player)
	player.position = Vector3(0, 0.02, 16)
	player.reset_physics_interpolation()
	var cathedral := (load("res://assets/models/cathedral.glb") as PackedScene).instantiate() as Node3D
	add_child(cathedral)
	for mesh: MeshInstance3D in cathedral.find_children("*", "MeshInstance3D", true, false):
		if str(mesh.name) == "floor":
			mesh.scale = Vector3(11.2, 1, 30.8)
			mesh.position = Vector3(0, 0, -15.4)
	add_collisions(cathedral)
	var world: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/world.json"))
	for entry: Dictionary in world:
		entry["instance"] = null
		sections.append(entry)
	create_waypoints()
	props = JSON.parse_string(FileAccess.get_file_as_string("res://assets/props.json"))
	architecture = load("res://scripts/source_architecture.gd").new()
	add_child(architecture)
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
	lobby_motion.use_language(language)
	catalog = load("res://scripts/catalog.gd").new(self)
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
	environment.fog_sky_affect = 0.0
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
	var maps: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/world.json"))
	var east := 1600.0
	for entry: Dictionary in maps:
		var size_x: float = float(entry.geometry_bounds.max[0]) - float(entry.geometry_bounds.min[0])
		east = maxf(east, float(entry.x) + size_x / 2 + 250)
	plane.size = Vector2(east + 100, 600)
	ground.mesh = plane
	ground.position = Vector3((east - 100) / 2, -0.03, 0)
	var material := StandardMaterial3D.new()
	material.albedo_texture = load("res://assets/environment/paving-diff.jpg")
	material.normal_enabled = true
	material.normal_texture = load("res://assets/environment/paving-nor_gl.jpg")
	material.roughness_texture = load("res://assets/environment/paving-rough.jpg")
	material.uv1_scale = Vector3(plane.size.x * 350 / 1900, 150, 1)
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
	var original_hud: Control = load("res://scripts/source_hud.gd").new()
	hud.add_child(original_hud)
	original_hud.build(self)
	joystick = load("res://addons/virtual_joystick/virtual_joystick_scene.tscn").instantiate()
	ui.add_child(joystick)
	joystick.set_anchors_and_offsets_preset(Control.PRESET_TOP_LEFT)
	joystick.position = Vector2(0, 360)
	joystick.size = Vector2(520, 360)
	joystick.joystick_mode = 1
	joystick.visibility_mode = 0
	joystick.use_input_actions = false
	joystick.set_process_input(false)
	joystick.visible = false
	joystick.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for child in joystick.find_children("*", "Control", true, false):
		child.mouse_filter = Control.MOUSE_FILTER_IGNORE
	avatar_button = source_hit_area(hud, "切换人物", Rect2(20, 16, 350, 72), switch_avatar)
	avatar_button.add_theme_color_override("font_color", Color.WHITE)
	fps_caption = text(hud, "", Rect2(24, 85, 345, 30), 17)
	picture(hud, "New_HUD/Buttons/New/Button_B.png", Rect2(1150, 16, 80, 80))
	source_hit_area(hud, "", Rect2(1130, 10, 130, 105), func(): show_page("pause")).tooltip_text = "暂停"
	text(hud, "暂停", Rect2(1130, 92, 130, 32), 20)
	picture(hud, "New_HUD/Buttons/New/Button_A.png", Rect2(1140, 560, 90, 90))
	source_hit_area(hud, "", Rect2(1090, 545, 170, 135), func(): player.jump_requested = true).tooltip_text = "跳跃"
	text(hud, "跳跃", Rect2(1110, 645, 140, 40), 24)
	art_button(hud, "区域地图", Rect2(1020, 115, 240, 65), func(): show_page("regions"), "New_HUD/NotificationNewZone.png")
	art_button(hud, "查看原模展品", Rect2(1020, 195, 240, 65), next_exhibit, "New_HUD/NotificationNewZone.png")
	art_button(hud, "演示下一动作", Rect2(1020, 275, 240, 65), preview_motion, "New_HUD/NotificationNewZone.png")
	art_button(hud, "资源与功能", Rect2(1020, 355, 240, 65), func(): show_page("resources"), "New_HUD/NotificationNewZone.png")
	exhibit_title = text(hud, "", Rect2(340, 585, 600, 58), 24)
	zone_label = text(hud, "外庭", Rect2(470, 132, 340, 55), 24)
	notification = Control.new()
	notification.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(notification)
	picture(notification, "New_HUD/NotificationNewZone.png", Rect2(410, 465, 460, 120))
	notification_label = text(notification, "", Rect2(430, 485, 420, 80), 30)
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
	var original := "res://assets/ui/" + file
	var translated := "res://assets/localized/zh/ui/" + file
	result.texture = load(translated if language == "zh" and ResourceLoader.exists(translated) else original)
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
	if language == "zh":
		button.text = title
		button.add_theme_color_override("font_color", Color(0.48, 0.09, 0.04))
		button.add_theme_color_override("font_hover_color", Color(0.65, 0.1, 0.04))
		button.add_theme_color_override("font_pressed_color", Color(0.48, 0.09, 0.04))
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
	localized_labels.clear()
	performance_caption = null
	page = next
	player.enabled = page == "game" and pending_destination < 0
	player.move_touch = Vector2.ZERO
	player.velocity = Vector3.ZERO
	joystick._reset()
	joystick.set_process_input(page == "game")
	joystick.visible = page == "game"
	right_id = -1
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
			if language == "zh":
				button.text = menu_items[i]
			button.flat = true
			clear_button_styles(button)
			button.position = Vector2(182, 278 + i * 68)
			button.size = Vector2(270, 58)
			button.add_theme_color_override("font_color", Color(0.45, 0.08, 0.03))
			button.add_theme_color_override("font_hover_color", Color(0.58, 0.1, 0.04))
			button.add_theme_color_override("font_pressed_color", Color(0.45, 0.08, 0.03))
			button.pressed.connect(func(): menu_action(slot))
			button.disabled = i == 1 and not config.has_section_key("save", "position")
			button.visible = false
			button.mouse_entered.connect(func(): focus_menu(slot))
			button.focus_entered.connect(func(): focus_menu(slot))
			panel.add_child(button)
			menu_buttons.append(button)
		if language == "zh":
			for entry in [["背信者尚存，\n便无宽恕可言。", Rect2(203, 235, 245, 38)], ["异变者仍在喘息，便无安宁可言。\n亵渎者仍在呼吸，便无休憩可言。", Rect2(185, 625, 285, 75)]]:
				var label := text(panel, entry[0], entry[1], 13)
				label.add_theme_color_override("font_color", Color(0.45, 0.08, 0.03))
				label.visible = false
				localized_labels.append(label)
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
		source_hit_area(panel, "", Rect2(735, 501, 82, 66), func(): toggle_fullscreen(icon))
		source_hit_area(panel, "", Rect2(437, 596, 245, 74), func(): show_page(paused_from))
		if language == "zh":
			for entry in [["音乐", Rect2(448, 238, 280, 55)], ["音效", Rect2(448, 370, 280, 55)], ["全屏", Rect2(448, 506, 285, 55)]]:
				var label := text(panel, entry[0], entry[1], 38)
				label.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
				label.add_theme_color_override("font_color", Color(0.48, 0.09, 0.04))
			var return_label := text(panel, "返回", Rect2(550, 598, 130, 55), 30)
			return_label.add_theme_color_override("font_color", Color(0.48, 0.09, 0.04))
		art_button(panel, "简体中文 / English", Rect2(910, 480, 330, 70), toggle_language, "New_HUD/NotificationNewZone.png")
		art_button(panel, "资源与功能", Rect2(910, 570, 330, 70), func(): show_page("resources"), "New_HUD/NotificationNewZone.png")
		art_button(panel, "目标60帧（默认）", Rect2(910, 110, 330, 70), func(): metrics.set_limit(60), "New_HUD/NotificationNewZone.png")
		art_button(panel, "目标90帧（高刷新屏）", Rect2(910, 200, 330, 70), func(): metrics.set_limit(90), "New_HUD/NotificationNewZone.png")
		performance_caption = text(panel, metrics.status(), Rect2(900, 285, 350, 90), 20)
		art_button(panel, "记录30秒", Rect2(900, 390, 175, 70), func():
			metrics.start_capture()
			show_page("game"), "New_HUD/NotificationNewZone.png")
		var report_button := art_button(panel, "复制报告", Rect2(1080, 390, 175, 70), func():
			DisplayServer.clipboard_set(JSON.stringify(metrics.last_report, "\t")), "New_HUD/NotificationNewZone.png")
		report_button.disabled = metrics.last_report.is_empty()
	elif page == "controls":
		picture(panel, "New_HUD/Dialog.png", Rect2(160, 160, 960, 430))
		text(panel, "左摇杆移动，推满疾跑\n右侧拖动转向，双击或点击跳跃\n电脑使用方向键 W A S D、空格和鼠标拖动\n轻触左上角状态栏切换人物\n建筑内外自由通行，路标可前往其他区域", Rect2(210, 190, 860, 310), 26)
		art_button(panel, "返回", Rect2(490, 535, 300, 65), func(): show_page("pause"))
	elif page == "credits":
		text(panel, "原版界面和世界素材：燃烧游戏工作室\n人物与圣堂：雅诺维奇 / 阿斯塔特\n人类战士：霍洛卡特 · 动作：夸特尼厄斯\n环境材质：开放素材库\n完整素材署名与许可随安装包保留", Rect2(190, 150, 900, 360), 28)
		art_button(panel, "返回", Rect2(490, 530, 300, 65), func(): show_page("menu"))
	elif page == "resources": catalog.show_hub()
	elif page == "regions": catalog.show_regions()
	elif page == "characters": catalog.show_characters()
	elif page == "ui-gallery": catalog.show_ui()
	elif page == "sources": catalog.show_sources()
	elif page == "loading":
		loading_seconds = 0
		picture(panel, "Loading/loadingScreen.png", Rect2(0, 0, 1280, 720))
		loading_caption = text(panel, "正在进入地图…", Rect2(350, 540, 580, 70), 28)
		loading_gif = picture(panel, "Loading/spritesheetloadingpuntos.png", Rect2(1070, 620, 160, 48))
		art_button(panel, "返回区域地图", Rect2(40, 615, 300, 65), func():
			travel_request += 1
			pending_destination = -1
			show_page("regions"), "New_HUD/NotificationNewZone.png")

func toggle_language() -> void:
	language = "en" if language == "zh" else "zh"
	config.set_value("interface", "language", language)
	config.save("user://settings.cfg")
	lobby_motion.use_language(language)
	show_page("settings")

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
			player.select(2)
			player.reset_physics_interpolation()
			show_page("game")
			player.reset_physics_interpolation()
		1:
			player.position = config.get_value("save", "position", Vector3(0, 1, 16))
			player.select(int(config.get_value("save", "avatar", 0)))
			show_page("game")
			if int(config.get_value("save", "version", 0)) < 4:
				var previous: Vector3 = player.position
				player.position = Vector3(0, 0.2, 16)
				for i in sections.size():
					if i < 3 and absf(previous.x - float((i + 1) * 340)) < 180:
						selector = i
						travel()
						break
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
	player.select((player.avatar_index + 1) % 3)
	refresh_avatar_label()

func refresh_avatar_label() -> void:
	avatar_button.text = player.avatar_names[player.avatar_index]

func preview_motion() -> void:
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
			if event.position.x >= half and right_id == -1:
				right_id = event.index
				var now := Time.get_ticks_msec()
				if now - last_tap < 300:
					player.jump_requested = true
				last_tap = now
		else:
			if event.index == right_id:
				right_id = -1
	if event is InputEventScreenDrag:
		if event.index == right_id:
			player.look(event.relative)
	if event is InputEventMouseMotion and Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		player.look(event.relative)

func _process(delta: float) -> void:
	if page == "menu" and menu_busy and not lobby_motion.active(menu_paper) and not lobby_motion.active(menu_title):
		if menu_exiting:
			apply_menu_action(pending_menu_slot)
		else:
			menu_busy = false
			for button in menu_buttons:
				button.visible = true
			for label in localized_labels:
				label.visible = true
			focus_menu(0)
	if not is_instance_valid(player):
		return
	if fps_caption:
		fps_caption.text = "实际 %d 帧 · 上限 %d 帧" % [Engine.get_frames_per_second(), metrics.limit]
	if is_instance_valid(performance_caption):
		performance_caption.text = metrics.status()
	if page == "game":
		player.move_touch = joystick.output
	if page == "loading":
		loading_seconds += delta
		var frame := int(loading_seconds * 24) % 24
		var dots := AtlasTexture.new()
		dots.atlas = load("res://assets/ui/Loading/spritesheetloadingpuntos.png")
		dots.region = Rect2(frame % 4 * 50, frame / 4 * 15, 50, 15)
		loading_gif.texture = dots
	for entry in sections:
		var original: Dictionary = entry.geometry_bounds
		var low := Vector3(original.min[0], original.min[1], original.min[2])
		var high := Vector3(original.max[0], original.max[1], original.max[2])
		var source: Array = entry.spawn
		var area := AABB(low, high - low).expand(Vector3(source[0], source[1], source[2]))
		var offset := Vector3(float(entry.x) - (low.x + high.x) / 2, 0, -(low.z + high.z) / 2)
		area.position += offset
		entry.active_area = area
		var near := player.position.x > area.position.x - 100 and player.position.x < area.end.x + 100 and player.position.z > area.position.z - 100 and player.position.z < area.end.z + 100
		if near and entry.instance == null and not load_queue.has(entry.path) and loading_path != entry.path:
			load_queue.append(entry.path)
		if not near and entry.instance != null:
			entry.instance.queue_free()
			entry.instance = null
	if loading_path.is_empty() and not load_queue.is_empty():
		loading_path = load_queue.pop_front()
		ResourceLoader.load_threaded_request(loading_path)
	if not loading_path.is_empty():
		var progress: Array = []
		var status := ResourceLoader.load_threaded_get_status(loading_path, progress)
		if page == "loading" and not progress.is_empty():
			loading_caption.text = "正在进入地图… %d%%" % int(float(progress[0]) * 100)
		if status == ResourceLoader.THREAD_LOAD_LOADED:
			var scene := ResourceLoader.load_threaded_get(loading_path) as PackedScene
			for entry in sections:
				if entry.path == loading_path:
					mount_section(entry, scene)
			loading_path = ""
		elif status == ResourceLoader.THREAD_LOAD_FAILED:
			push_error("World asset failed: " + loading_path)
			if page == "loading":
				loading_caption.text = "地图加载失败，请返回区域地图重新选择。"
			pending_destination = -1
			loading_path = ""
	var zone := "圣堂外庭"
	for entry in sections:
		if (entry.active_area as AABB).grow(5).has_point(player.position):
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
	for attachment: String in entry.get("attachments", []):
		instance.add_child((load(attachment) as PackedScene).instantiate())
	var bounds := AABB()
	var first := true
	for mesh in instance.find_children("*", "MeshInstance3D", true, false):
		var box: AABB = instance.global_transform.affine_inverse() * mesh.global_transform * mesh.get_aabb()
		bounds = box if first else bounds.merge(box)
		first = false
	# Source levels author their walkable floor at Y=0; their basements and
	# foundations can extend below it. Do not raise the entire level by its AABB.
	instance.position = Vector3(float(entry.x) - bounds.get_center().x, 0, -bounds.get_center().z)
	add_collisions(instance)
	if entry.has("floor"):
		var definition: Dictionary = entry.floor
		var floor_body := StaticBody3D.new()
		var floor_shape := CollisionShape3D.new()
		var floor_box := BoxShape3D.new()
		var half: Dictionary = definition.Size
		floor_box.size = Vector3(half.x * 2, maxf(0.01, half.y * 2), half.z * 2)
		floor_shape.shape = floor_box
		var offset: Dictionary = definition.Offset
		floor_shape.position = Vector3(offset.x, offset.y, offset.z)
		floor_body.add_child(floor_shape)
		var transform_data: Dictionary = definition.transform
		floor_body.position = Vector3(transform_data.Position.x, transform_data.Position.y, transform_data.Position.z)
		floor_body.rotation_degrees = Vector3(transform_data.Rotation.x, transform_data.Rotation.y, transform_data.Rotation.z)
		floor_body.scale = Vector3(transform_data.Scale.x, transform_data.Scale.y, transform_data.Scale.z)
		instance.add_child(floor_body)
	entry.instance = instance
	entry.bounds = bounds
	instance.reset_physics_interpolation()
	if pending_destination >= 0 and sections[pending_destination] == entry:
		finish_travel(entry)

func finish_travel(entry: Dictionary) -> void:
	var request := travel_request
	await get_tree().physics_frame
	if request != travel_request:
		return
	var source_spawn: Array = entry.spawn
	var spawn: Vector3 = entry.instance.global_transform * Vector3(source_spawn[0], source_spawn[1], source_spawn[2])
	var ray := PhysicsRayQueryParameters3D.create(spawn + Vector3.UP * 1.5, spawn - Vector3.UP * 3)
	ray.exclude = [player.get_rid()]
	var hit := get_world_3d().direct_space_state.intersect_ray(ray)
	player.position = spawn + Vector3.UP * 0.2 if hit.is_empty() else hit.position + Vector3.UP * 0.15
	player.reset_physics_interpolation()
	player.velocity = Vector3.ZERO
	pending_destination = -1
	if page == "loading":
		show_page("game")
	player.enabled = page == "game"

func travel() -> void:
	travel_request += 1
	selector = (selector + 1) % (sections.size() + 1)
	if selector == 0:
		pending_destination = -1
		player.position = Vector3(0, 2, 16)
		player.reset_physics_interpolation()
		show_page("game")
		player.enabled = page == "game"
	else:
		pending_destination = selector - 1
		var entry := sections[pending_destination]
		player.position = Vector3(float(entry.x), 2, 0)
		player.reset_physics_interpolation()
		player.enabled = false
		show_page("loading")
		if entry.instance != null:
			finish_travel(entry)

func save_progress() -> void:
	config.set_value("save", "version", 4)
	config.set_value("save", "position", player.position)
	config.set_value("save", "avatar", player.avatar_index)
	config.save("user://settings.cfg")

func smoke() -> void:
	metrics.set_limit(90)
	assert(Engine.max_fps == 90)
	metrics.set_limit(60)
	assert(Engine.max_fps == 60)
	var recorded: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/architecture.json"))
	var source_instances: int = recorded.entities.filter(func(entry): return entry.has("render")).size()
	assert(architecture.instance_count == source_instances)
	assert(architecture.batch_count < source_instances)
	print("SOURCE_GPU_BATCH_OK instances=", source_instances, " batches=", architecture.batch_count, " frame_caps=60/90")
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
	var move_start := InputEventScreenTouch.new()
	move_start.index = 4
	move_start.position = Vector2(100, 500)
	move_start.pressed = true
	joystick._input(move_start)
	var move_drag := InputEventScreenDrag.new()
	move_drag.index = 4
	move_drag.position = Vector2(100, 430)
	joystick._input(move_drag)
	await get_tree().create_timer(1).timeout
	assert(player.position.z < 16)
	move_start.pressed = false
	joystick._input(move_start)
	assert(player.animators[1].get_animation_list().size() >= 4)
	for name in player.preview_names:
		assert(player.animators[1].has_animation(name))
	print("MOTION_LIBRARY_OK count=", player.preview_names.size())
	player.select(2)
	assert(player.preview_names.size() == 32)
	assert(player.avatars[2].find_children("*", "Skeleton3D", true, false).size() == 1)
	assert(player.avatars[2].scale.is_equal_approx(Vector3.ONE))
	print("ORIGINAL_CHARACTER_OK motions=32 original_skeleton")
	player.select(3)
	assert(player.preview_names.size() == 35)
	assert(not player.avatars[3].find_children("*", "Skeleton3D", true, false).is_empty())
	for animation_name in player.preview_names:
		player.animators[3].play(animation_name)
		player.animators[3].advance(0.02)
	print("ADDITIONAL_MOTIONS_OK count=35 original_mannequin")
	player.select(1)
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
	joystick._input(left)
	var right := InputEventScreenTouch.new()
	right.index = 1
	right.position = Vector2(1000, 500)
	right.pressed = true
	_unhandled_input(right)
	var drag := InputEventScreenDrag.new()
	drag.index = 0
	drag.position = Vector2(100, 430)
	joystick._input(drag)
	player.move_touch = joystick.output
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
	for entry: Dictionary in catalog.ui_entries:
		for tile: Dictionary in entry.pages:
			var texture := load(tile.path) as Texture2D
			assert(texture != null and texture.get_width() <= 4096 and texture.get_height() <= 4096)
	for route in ["resources", "regions", "characters", "ui-gallery", "sources", "settings", "pause"]:
		show_page(route)
		assert(panel.get_child_count() > 0)
	show_page("game")
	print("ORIGINAL_UI_OK images=", catalog.ui_entries.size(), " linked_pages=7")
	for i in range(sections.size()):
		travel()
		while pending_destination >= 0:
			await get_tree().process_frame
		assert(sections[i].instance != null)
		assert(page == "game" and player.enabled)
		var source_spawn: Array = sections[i].spawn
		var authored_spawn: Vector3 = sections[i].instance.global_transform * Vector3(source_spawn[0], source_spawn[1], source_spawn[2])
		assert(player.position.y < authored_spawn.y + 2)
		await get_tree().create_timer(0.35).timeout
		assert(sections[i].instance != null and is_instance_valid(sections[i].instance))
		assert(player.is_on_floor())
		print("WORLD_STREAM_OK ", sections[i].name, " authored_spawn=", authored_spawn, " landing=", player.position)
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
