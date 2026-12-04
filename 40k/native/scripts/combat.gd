extends Node3D

signal changed
var player: CharacterBody3D
var definition: Dictionary
var paused := true:
	set(value):
		paused = value
		for voice: AudioStreamPlayer3D in sounds.values(): voice.stream_paused = value
var held := false
var weapon := "rifle"
var magazine := 24
var ammo := 24
var cooldown := 0.0
var melee_cooldown := 0.0
var reload_remaining := 0.0
var melee_delay := -1.0
var burst: Array[float] = []
var shots: Array[Dictionary] = []
var effects: Array[Dictionary] = []
var sounds: Dictionary = {}
var target: StaticBody3D
var total_hits := 0
var original_projectile: PackedScene
var original_muzzle: PackedScene
var original_impact: Texture2D
var target_scene: PackedScene
var pools := {"projectile": [], "muzzle": [], "impact": []}
var ammunition := {"rifle": 24, "shotgun": 12, "melee": 0}
var melee_pose_remaining := 0.0
var step_distance := 0.0
var next_step := 0

func _ready() -> void:
	definition = JSON.parse_string(FileAccess.get_file_as_string("res://assets/combat.json"))
	original_projectile = load(definition.projectile)
	original_muzzle = load(definition.muzzle)
	original_impact = load(definition.impact)
	target_scene = load(definition.target)
	for i in 24:
		for kind: String in pools:
			var visual := create_visual(kind)
			visual.visible = false
			pools[kind].append(visual)
	for sound: String in definition.audio:
		var voice := AudioStreamPlayer3D.new()
		voice.stream = load(definition.audio[sound])
		voice.max_polyphony = 4
		add_child(voice)
		sounds[sound] = voice

func create_visual(kind: String) -> Node3D:
	var visual: Node3D
	if kind == "impact":
		var sprite := Sprite3D.new()
		sprite.texture = original_impact
		sprite.pixel_size = 0.002
		sprite.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		visual = sprite
	else:
		visual = (original_projectile if kind == "projectile" else original_muzzle).instantiate()
	add_child(visual)
	return visual

func acquire(kind: String) -> Node3D:
	var visual: Node3D = pools[kind].pop_back() if not pools[kind].is_empty() else create_visual(kind)
	visual.visible = true
	visual.reset_physics_interpolation()
	return visual

func recycle(kind: String, visual: Node3D) -> void:
	visual.visible = false
	pools[kind].append(visual)

func supported() -> bool:
	return player.avatar_index == 2

func _exit_tree() -> void:
	for voice: AudioStreamPlayer3D in sounds.values():
		voice.stop()
		voice.stream = null
	sounds.clear()

func audio(name: String, at: Vector3) -> void:
	var voice: AudioStreamPlayer3D = sounds.get(name)
	if voice:
		voice.global_position = at
		voice.volume_db = linear_to_db(float(get_parent().config.get_value("audio", "effects", 0.5)))
		voice.play()

func switch_weapon() -> void:
	if paused or not supported() or reload_remaining > 0: return
	ammunition[weapon] = ammo
	burst.clear()
	weapon = "shotgun" if weapon == "rifle" else "rifle"
	magazine = int(definition[weapon].magazine)
	ammo = ammunition[weapon]
	player.equipment_index = (2 if weapon == "shotgun" else 0) + player.equipment_index % 2
	player.apply_original_equipment()
	changed.emit()

func cycle_equipment() -> void:
	ammunition[weapon] = ammo
	player.cycle_original_equipment()
	var held_weapon: int = player.equipment_index / 2
	weapon = "melee" if held_weapon == 2 else ("shotgun" if held_weapon == 1 else "rifle")
	magazine = 0 if weapon == "melee" else int(definition[weapon].magazine)
	ammo = ammunition[weapon]
	burst.clear()
	reload_remaining = 0
	melee_pose_remaining = 0
	held = false
	player.mixers[2].remaining = 0
	changed.emit()

func reload() -> void:
	if paused or not supported() or weapon == "melee" or ammo == magazine or reload_remaining > 0: return
	reload_remaining = definition[weapon].reload
	burst.clear()
	player.action("Reload_Shotgun" if weapon == "shotgun" else "Reload_Bolter", reload_remaining)
	audio("ShotgunReload" if weapon == "shotgun" else "BolterRifleReload", player.position)
	changed.emit()

func attack() -> bool:
	if paused or not supported() or cooldown > 0 or reload_remaining > 0 or melee_pose_remaining > 0: return false
	if weapon == "melee": return melee()
	if ammo <= 0:
		reload()
		return false
	var data: Dictionary = definition[weapon]
	cooldown = data.interval
	player.face_view()
	player.action("Attack", 0.3333333333)
	if weapon == "rifle":
		var count := mini(3, ammo)
		ammo -= count
		for index in count: burst.append(float(index) * float(data.burst_interval))
	else:
		ammo -= 1
		for index in int(data.pellets):
			launch(deg_to_rad((index + 1 - float(data.pellets) / 2) * float(data.spread)))
		audio("ShotgunShot", player.position)
	changed.emit()
	return true

func melee() -> bool:
	if paused or not supported() or melee_cooldown > 0 or reload_remaining > 0: return false
	melee_cooldown = definition.melee.cooldown
	melee_delay = definition.melee.hit_time
	melee_pose_remaining = 1.15
	player.equipment_index = 4 + player.equipment_index % 2
	player.apply_original_equipment()
	player.face_view()
	player.action("Melee", 1.15)
	audio("ChainswordAttack", player.position)
	return true

func launch(angle := 0.0) -> void:
	var direction: Vector3 = Vector3(-sin(player.yaw), 0, -cos(player.yaw)).rotated(Vector3.UP, angle)
	var origin: Vector3 = player.position + Vector3.UP * 1.5 + direction
	var visual := acquire("projectile")
	visual.global_position = origin
	visual.look_at(origin + direction, Vector3.UP, true)
	shots.append({"visual": visual, "velocity": direction * float(definition[weapon].speed), "life": 0.5, "damage": definition[weapon].damage, "weapon": weapon})
	var muzzle := acquire("muzzle")
	muzzle.global_position = origin
	muzzle.look_at(origin + direction, Vector3.UP, true)
	effects.append({"visual": muzzle, "life": 0.08, "kind": "muzzle"})

func spawn_target(font: Font) -> void:
	if is_instance_valid(target): target.queue_free()
	var direction := Vector3(-sin(player.yaw), 0, -cos(player.yaw))
	target = load("res://scripts/training_target.gd").new()
	get_parent().add_child(target)
	target.position = player.position + direction * 8
	target.configure(target_scene, font)
	target.reset_physics_interpolation()

func _physics_process(delta: float) -> void:
	if paused: return
	if supported() and player.is_on_floor():
		step_distance += Vector2(player.velocity.x, player.velocity.z).length() * delta
		if step_distance > 1.6:
			step_distance = 0
			audio("PlayerStep%dLvl1" % (next_step % 2 + 1), player.position)
			next_step += 1
	if melee_pose_remaining > 0:
		melee_pose_remaining = maxf(0, melee_pose_remaining - delta)
		if melee_pose_remaining == 0:
			player.equipment_index = (4 if weapon == "melee" else (2 if weapon == "shotgun" else 0)) + player.equipment_index % 2
			player.apply_original_equipment()
	cooldown = maxf(0, cooldown - delta)
	melee_cooldown = maxf(0, melee_cooldown - delta)
	if reload_remaining > 0:
		reload_remaining = maxf(0, reload_remaining - delta)
		if reload_remaining == 0:
			ammo = magazine
			changed.emit()
	for i in range(burst.size() - 1, -1, -1):
		burst[i] -= delta
		if burst[i] <= 0:
			launch()
			audio("BolterRifleShot", player.position)
			burst.remove_at(i)
	if held: attack()
	if melee_delay >= 0:
		melee_delay -= delta
		if melee_delay < 0 and is_instance_valid(target) and player.position.distance_to(target.position) <= float(definition.melee.radius):
			var query := PhysicsRayQueryParameters3D.create(player.position + Vector3.UP, target.position + Vector3.UP)
			query.exclude = [player.get_rid()]
			var hit := get_world_3d().direct_space_state.intersect_ray(query)
			if not hit.is_empty() and hit.collider == target:
				target.take_damage(definition.melee.damage)
				total_hits += 1
				audio("ChainswordHit", target.position)
	for shot in shots.duplicate():
		var from: Vector3 = shot.visual.global_position
		var to: Vector3 = from + shot.velocity * delta
		var query := PhysicsRayQueryParameters3D.create(from, to)
		query.exclude = [player.get_rid()]
		var hit := get_world_3d().direct_space_state.intersect_ray(query)
		shot.life -= delta
		if not hit.is_empty():
			if hit.collider.has_method("take_damage"):
				hit.collider.take_damage(shot.damage)
				total_hits += 1
			audio("BolterRifleBulletImpact1" if shot.weapon == "rifle" else "ShotgunBulletImpact1", hit.position)
			var spark := acquire("impact")
			spark.global_position = hit.position
			effects.append({"visual": spark, "life": 0.12, "kind": "impact"})
			shot.life = 0
		shot.visual.global_position = to
		if shot.life <= 0:
			recycle("projectile", shot.visual)
			shots.erase(shot)
	for effect in effects.duplicate():
		effect.life -= delta
		if effect.life <= 0:
			recycle(effect.kind, effect.visual)
			effects.erase(effect)
