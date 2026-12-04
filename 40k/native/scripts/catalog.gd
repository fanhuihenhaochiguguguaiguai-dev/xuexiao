extends RefCounted

var game: Node
var ui_index := 0
var tile_index := 0
var ui_entries: Array

func _init(owner: Node) -> void:
	game = owner
	ui_entries = JSON.parse_string(FileAccess.get_file_as_string("res://assets/ui-catalog.json"))

func frame(title: String) -> void:
	game.picture(game.panel, "New_HUD/Dialog.png", Rect2(90, 45, 1100, 630))
	game.text(game.panel, title, Rect2(150, 55, 980, 60), 28)
	game.art_button(game.panel, "返回探索", Rect2(970, 600, 190, 58), func(): game.show_page("game"), "New_HUD/NotificationNewZone.png")

func show_hub() -> void:
	frame("资源与功能")
	var entries := [["区域地图", "regions"], ["人物与原版动作", "characters"], ["原版界面预览", "ui-gallery"], ["原始文件与接入状态", "sources"]]
	for i in entries.size():
		var next: String = entries[i][1]
		game.art_button(game.panel, entries[i][0], Rect2(380, 160 + i * 92, 520, 74), func(): game.show_page(next), "New_HUD/NotificationNewZone.png")

func show_regions() -> void:
	frame("区域地图 · 原场景自由往返")
	for i in game.sections.size():
		var index: int = i
		game.art_button(game.panel, game.sections[i].name, Rect2(190 + i % 2 * 470, 145 + i / 2 * 135, 420, 90), func():
			game.show_page("game")
			game.selector = index
			game.travel(), "New_HUD/NotificationNewZone.png")
	game.art_button(game.panel, "圣堂与外庭", Rect2(660, 415, 420, 90), func():
		game.show_page("game")
		game.selector = game.sections.size()
		game.travel(), "New_HUD/NotificationNewZone.png")

func show_characters() -> void:
	frame("人物与原版动作")
	for i in game.player.avatars.size():
		var index: int = i
		game.art_button(game.panel, game.player.avatar_names[i], Rect2(140 + i * 250, 160, 245, 75), func():
			game.player.select(index)
			game.refresh_avatar_label()
			game.show_page("characters"), "New_HUD/NotificationNewZone.png")
	var description := "当前人物：%s\n可播放动作：%d\n动作使用各角色自身骨骼，逐段保留源动画。" % [game.player.avatar_names[game.player.avatar_index], game.player.preview_names.size()]
	game.text(game.panel, description, Rect2(200, 265, 880, 150), 26)
	game.art_button(game.panel, "播放下一段原版动作", Rect2(380, 440, 520, 80), func():
		game.show_page("game")
		game.preview_motion(), "New_HUD/NotificationNewZone.png")
	game.art_button(game.panel, "切换原版头盔、背包与持械外观", Rect2(240, 530, 750, 65), func():
		game.player.cycle_original_equipment()
		game.refresh_avatar_label()
		game.show_page("characters"), "New_HUD/NotificationNewZone.png")

func show_ui() -> void:
	frame("原版界面预览 · 保留原图")
	var entry: Dictionary = ui_entries[ui_index]
	var pages: Array = entry.pages
	tile_index = posmod(tile_index, pages.size())
	var texture := TextureRect.new()
	texture.texture = load(pages[tile_index].path)
	texture.position = Vector2(200, 135)
	texture.size = Vector2(880, 375)
	texture.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	texture.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	texture.mouse_filter = Control.MOUSE_FILTER_IGNORE
	game.panel.add_child(texture)
	game.text(game.panel, "原图 %d / %d · 分页 %d / %d\n%s" % [ui_index + 1, ui_entries.size(), tile_index + 1, pages.size(), entry.name], Rect2(170, 510, 940, 70), 18)
	game.art_button(game.panel, "上一张", Rect2(170, 600, 180, 58), func():
		ui_index = posmod(ui_index - 1, ui_entries.size())
		tile_index = 0
		game.show_page("ui-gallery"), "New_HUD/NotificationNewZone.png")
	game.art_button(game.panel, "下一张", Rect2(360, 600, 180, 58), func():
		ui_index = (ui_index + 1) % ui_entries.size()
		tile_index = 0
		game.show_page("ui-gallery"), "New_HUD/NotificationNewZone.png")
	game.art_button(game.panel, "下一分页", Rect2(550, 600, 220, 58), func():
		tile_index += 1
		game.show_page("ui-gallery"), "New_HUD/NotificationNewZone.png")

func show_sources() -> void:
	frame("原始文件与接入状态 · 点击来源查看原件")
	var content := RichTextLabel.new()
	content.position = Vector2(160, 140)
	content.size = Vector2(960, 430)
	content.bbcode_enabled = true
	content.add_theme_font_size_override("normal_font_size", 23)
	var entries: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/integration-sources.json"))
	for entry: Dictionary in entries:
		content.append_text("[url=%s]%s[/url]\n%s\n\n" % [entry.url, entry.name, entry.status])
	content.meta_clicked.connect(func(url): OS.shell_open(str(url)))
	game.panel.add_child(content)
