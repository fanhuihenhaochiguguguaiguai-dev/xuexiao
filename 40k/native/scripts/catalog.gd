extends RefCounted

var game: Node

func _init(owner: Node) -> void:
	game = owner

func frame(title: String) -> void:
	game.picture(game.panel, "New_HUD/Dialog.png", Rect2(90, 45, 1100, 630))
	game.text(game.panel, title, Rect2(150, 55, 980, 60), 28)
	game.art_button(game.panel, "返回探索", Rect2(970, 600, 190, 58), func(): game.show_page("game"), "New_HUD/NotificationNewZone.png")

func show_hub() -> void:
	frame("资源与功能")
	var entries := [["区域地图", "regions"], ["人物与连续动作", "characters"], ["操作说明", "controls"]]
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
	var description := "当前人物：%s\n源动作：%d\n连续移动与上身动作混合；原版极限战士具备攻击、换弹。\n其他角色保留原貌，未提供对应武器动作时不启用攻击。" % [game.player.avatar_names[game.player.avatar_index], game.player.preview_names.size()]
	game.text(game.panel, description, Rect2(200, 265, 880, 150), 26)
	game.art_button(game.panel, "切换原版头盔、背包与持械外观", Rect2(240, 530, 750, 65), func():
		game.combat.cycle_equipment()
		game.refresh_avatar_label()
		game.show_page("characters"), "New_HUD/NotificationNewZone.png")
