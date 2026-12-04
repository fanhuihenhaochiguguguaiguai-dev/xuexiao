extends Control

var nodes: Dictionary = {}
var owner_game: Node

func build(game: Node) -> void:
	owner_game = game
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	size = Vector2(1280, 720)
	var document: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud-layout.json"))
	var indexed: Dictionary = {}
	for entry: Dictionary in document.nodes:
		indexed[entry.id] = entry
	for entry: Dictionary in document.nodes:
		mount(entry, indexed)
	for key in nodes:
		var control: Control = nodes[key]
		if "Cooldown" in key or key in ["Recarga", "Proteccion", "VelocidadAtaque", "Ralentizado", "Sangrado", "Quemado", "Aturdido", "Silenciado"]:
			control.visible = false
	for pair in [["Habilidad1", "近战", game.combat.melee], ["Habilidad2Activable", "近战", game.combat.melee], ["Habilidad3Activable", "切换人物", game.switch_avatar], ["HabilidadesArmasBoton", "人物与原版动作", func(): game.show_page("characters")]]:
		if nodes.has(pair[0]):
			var parent: Control = nodes[pair[0]]
			var button := Button.new()
			button.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
			button.tooltip_text = pair[1]
			button.flat = true
			game.clear_button_styles(button)
			button.pressed.connect(pair[2])
			parent.add_child(button)

	if nodes.has("BotonDisparo"):
		var fire := Button.new()
		fire.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		fire.tooltip_text = "按住射击"
		game.clear_button_styles(fire)
		fire.button_down.connect(func(): game.combat.held = true)
		fire.button_up.connect(func(): game.combat.held = false)
		nodes["BotonDisparo"].add_child(fire)
	for binding in [["BotonRecarga", game.combat.reload], ["BotonCambioArmas", game.combat.switch_weapon]]:
		if nodes.has(binding[0]):
			var button := Button.new()
			button.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
			game.clear_button_styles(button)
			button.pressed.connect(binding[1])
			nodes[binding[0]].add_child(button)
	game.combat.changed.connect(sync_combat)
	sync_combat()

func sync_combat() -> void:
	for key in ["BalasRestantes", "BalasMax"]:
		if nodes.has(key):
			for label in nodes[key].get_children():
				if label is Label: label.text = str(owner_game.combat.ammo if key == "BalasRestantes" else owner_game.combat.magazine)
	if nodes.has("Arma1"): nodes.Arma1.visible = owner_game.combat.weapon == "rifle"
	if nodes.has("Arma2"): nodes.Arma2.visible = owner_game.combat.weapon == "shotgun"

func mount(entry: Dictionary, indexed: Dictionary) -> Control:
	if nodes.has(entry.name):
		return nodes[entry.name]
	var parent: Control = self
	if indexed.has(entry.parent):
		parent = mount(indexed[entry.parent], indexed)
	var node := Control.new()
	parent.add_child(node)
	node.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var anchor: Dictionary = entry.anchor
	node.anchor_left = anchor.AnchorMin.x
	node.anchor_right = anchor.AnchorMax.x
	node.anchor_top = 1.0 - float(anchor.AnchorMax.y)
	node.anchor_bottom = 1.0 - float(anchor.AnchorMin.y)
	node.offset_left = float(anchor.OffsetMin.x) * 2.0 / 3.0
	node.offset_right = float(anchor.OffsetMax.x) * 2.0 / 3.0
	node.offset_top = -float(anchor.OffsetMax.y) * 2.0 / 3.0
	node.offset_bottom = -float(anchor.OffsetMin.y) * 2.0 / 3.0
	node.z_index = int(entry.layer)
	if entry.has("texture"):
		var picture := TextureRect.new()
		picture.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		picture.texture = load("res://assets/" + str(entry.texture))
		picture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		picture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		picture.mouse_filter = Control.MOUSE_FILTER_IGNORE
		node.add_child(picture)
	if entry.has("text"):
		var label := Label.new()
		label.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		label.text = str(entry.text)
		label.add_theme_font_size_override("font_size", maxi(12, int(float(entry.font_size) * 2.0 / 3.0)))
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		node.add_child(label)
	nodes[entry.name] = node
	return node
