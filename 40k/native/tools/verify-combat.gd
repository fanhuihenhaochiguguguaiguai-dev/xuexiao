extends SceneTree

func _initialize() -> void:
	call_deferred("run")

func run() -> void:
	var game: Node = load("res://main.tscn").instantiate()
	root.add_child(game)
	game.show_page("game")
	var combat: Node3D = game.combat
	game.player.select(1)
	assert(not combat.attack())
	game.player.select(2)
	game.player.yaw = 0
	combat.spawn_target(game.font)
	var wall := StaticBody3D.new()
	var shape := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(6,5,0.4)
	shape.shape = box
	wall.add_child(shape)
	game.add_child(wall)
	wall.position = game.player.position + Vector3(0,1.5,-4)
	await physics_frame
	assert(combat.attack())
	await create_timer(0.9).timeout
	assert(combat.target.health == combat.target.max_health, "Projectiles must stop at walls")
	wall.queue_free()
	await physics_frame
	combat.target.position = game.player.position + Vector3(0,0,-3)
	await physics_frame
	assert(combat.melee())
	await create_timer(1.2).timeout
	assert(combat.target.health == combat.target.max_health - 65)
	combat.cooldown = 0
	combat.switch_weapon()
	assert(combat.attack())
	combat.switch_weapon()
	assert(combat.ammo == 21, "Weapon switches must preserve the other magazine")
	combat.switch_weapon()
	assert(combat.ammo == 11)
	combat.cycle_equipment()
	assert(combat.weapon == "shotgun")
	combat.cycle_equipment()
	assert(combat.weapon == "melee" and combat.magazine == 0)
	combat.cooldown = 0
	combat.melee_cooldown = 0
	assert(combat.attack())
	assert(combat.pools.projectile.size() > 0)
	print("NATIVE_COMBAT_WALL_MELEE_AMMO_OK")
	game.queue_free()
	await create_timer(0.15).timeout
	quit()
