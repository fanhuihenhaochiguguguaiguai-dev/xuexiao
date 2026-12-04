extends CharacterBody3D

var move_touch := Vector2.ZERO
var yaw := 0.0
var pitch := -0.2
var jump_requested := false
var enabled := false
var avatar_index := 0
var avatars: Array[Node3D] = []
var animators: Array[AnimationPlayer] = []
var pivot: Node3D
var spring: SpringArm3D
var camera: Camera3D
var preview_names: Array[String] = []
var preview_index := -1
var preview_remaining := 0.0
var collider: CollisionShape3D
var avatar_names := ["阿斯塔特星际战士", "人类战士", "原版极限战士"]
var equipment_index := 0
var mixers: Array[RefCounted] = []
var current_action := ""
var resource_cache: RefCounted

func _ready() -> void:
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.43
	capsule.height = 1.95
	collider = CollisionShape3D.new()
	collider.shape = capsule
	collider.position.y = 1.0
	add_child(collider)
	pivot = Node3D.new()
	add_child(pivot)
	pivot.position.y = 1.6
	spring = SpringArm3D.new()
	spring.spring_length = 5.2
	spring.margin = 0.2
	spring.add_excluded_object(get_rid())
	pivot.add_child(spring)
	camera = Camera3D.new()
	camera.fov = 60
	camera.far = 300
	spring.add_child(camera)
	camera.current = true
	for file in ["marine-playable.glb", "warrior.glb", "last-marine/player_ultramarine.gltf"]:
		var avatar := (load("res://assets/models/" + file) as PackedScene).instantiate() as Node3D
		add_child(avatar)
		if resource_cache: resource_cache.share(avatar)
		avatars.append(avatar)
		var players := avatar.find_children("*", "AnimationPlayer", true, false)
		var animator: AnimationPlayer
		if not players.is_empty():
			animator = players[0]
		else:
			animator = AnimationPlayer.new()
			avatar.add_child(animator)
		animators.append(animator)
	retarget_warrior()
	for animation_name in animators[2].get_animation_list():
		if str(animation_name).get_slice("/", str(animation_name).count("/")) in ["Idle", "Walk", "Run", "RunB", "RunL", "RunR", "MainMenu"]:
			animators[2].get_animation(animation_name).loop_mode = Animation.LOOP_LINEAR
	for mesh: MeshInstance3D in avatars[2].find_children("*", "MeshInstance3D", true, false):
		if str(mesh.name) in ["Casco_lvl_2", "Jetpack_lv2", "Shotgun_upper", "Bolter_Lower", "ChainSword_Upper"]:
			mesh.visible = false
	for i in avatars.size():
		mixers.append(load("res://scripts/character_animation.gd").new(avatars[i], animators[i], "locomotion/" if i == 1 else ""))
	select(2)
	apply_original_equipment()
	animators[2].play("MainMenu")

func apply_original_equipment() -> void:
	var high_tier := equipment_index % 2 == 1
	var weapon := equipment_index / 2
	for mesh: MeshInstance3D in avatars[2].find_children("*", "MeshInstance3D", true, false):
		match str(mesh.name):
			"Casco_lv1", "Jetpack_lv1": mesh.visible = not high_tier
			"Casco_lvl_2", "Jetpack_lv2": mesh.visible = high_tier
			"Bolter_upper": mesh.visible = weapon == 0
			"Bolter_Lower": mesh.visible = weapon != 0
			"Shotgun_upper": mesh.visible = weapon == 1
			"Shotgun_lower": mesh.visible = weapon != 1
			"ChainSword_Upper": mesh.visible = weapon == 2
			"ChainSword_Lower": mesh.visible = weapon != 2

func cycle_original_equipment() -> void:
	select(2)
	equipment_index = (equipment_index + 1) % 6
	apply_original_equipment()

func retarget_warrior() -> void:
	var bones := avatars[1].find_children("*", "Skeleton3D", true, false)
	if bones.is_empty():
		return
	var skeleton := bones[0] as Skeleton3D
	var clips: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/motions.json")).clips
	var library := AnimationLibrary.new()
	var wanted := {"Idle_Loop": "Idle", "Walk_Loop": "Walk", "Jog_Fwd_Loop": "Run", "Jump_Start": "Jump"}
	for clip: Dictionary in clips:
		var animation := Animation.new()
		animation.length = clip.duration
		animation.loop_mode = Animation.LOOP_LINEAR if str(clip.name).ends_with("_Loop") else Animation.LOOP_NONE
		for track: Dictionary in clip.tracks:
			var parts := str(track.name).split(".")
			if parts.size() != 2 or skeleton.find_bone(parts[0]) == -1:
				continue
			var kind := Animation.TYPE_ROTATION_3D
			match parts[1]:
				"quaternion": kind = Animation.TYPE_ROTATION_3D
				"position": kind = Animation.TYPE_POSITION_3D
				"scale": kind = Animation.TYPE_SCALE_3D
				_: continue
			var index := animation.add_track(kind)
			animation.track_set_path(index, NodePath(str(avatars[1].get_path_to(skeleton)) + ":" + parts[0]))
			for key in track.times.size():
				var stride := 4 if kind == Animation.TYPE_ROTATION_3D else 3
				var offset: int = key * stride
				var values: Array = track.values
				match kind:
					Animation.TYPE_ROTATION_3D:
						animation.rotation_track_insert_key(index, track.times[key], Quaternion(values[offset], values[offset + 1], values[offset + 2], values[offset + 3]))
					Animation.TYPE_POSITION_3D:
						animation.position_track_insert_key(index, track.times[key], Vector3(values[offset], values[offset + 1], values[offset + 2]))
					Animation.TYPE_SCALE_3D:
						animation.scale_track_insert_key(index, track.times[key], Vector3(values[offset], values[offset + 1], values[offset + 2]))
		var state_name: String = wanted.get(clip.name, clip.name)
		library.add_animation(state_name, animation)
	animators[1].add_animation_library("locomotion", library)

func preview_next() -> String:
	preview_index = (preview_index + 1) % preview_names.size()
	var clip := preview_names[preview_index]
	preview_remaining = animators[avatar_index].get_animation(clip).length
	animators[avatar_index].play(clip, 0.15)
	return clip

func select(index: int) -> void:
	preview_remaining = 0
	avatar_index = index % avatars.size()
	preview_index = -1
	preview_names.clear()
	for animation_name in animators[avatar_index].get_animation_list():
		if animation_name not in ["RESET", "RigNeutral", "KinemIQ_Mannequin"]:
			preview_names.append(animation_name)
	for i in avatars.size():
		mixers[i].tree.active = false
		avatars[i].visible = i == avatar_index
		if i != avatar_index:
			animators[i].stop()
	var bounds := AABB()
	var first := true
	for mesh: MeshInstance3D in avatars[avatar_index].find_children("*", "MeshInstance3D", true, false):
		var box: AABB = avatars[avatar_index].global_transform.affine_inverse() * mesh.global_transform * mesh.get_aabb()
		bounds = box if first else bounds.merge(box)
		first = false
	var height := maxf(1.0, bounds.size.y)
	var capsule := collider.shape as CapsuleShape3D
	capsule.radius = clampf(height * 0.2, 0.28, 0.55)
	capsule.height = height
	collider.position.y = height * 0.5
	pivot.position.y = height * 0.78
	spring.spring_length = height * 2.6
	reset_physics_interpolation()

func look(delta: Vector2) -> void:
	yaw -= delta.x * 0.004
	pitch = clampf(pitch - delta.y * 0.004, -0.8, 0.6)

func face_view() -> void:
	avatars[avatar_index].rotation.y = yaw + PI

func action(clip: String, duration: float) -> void:
	if avatar_index != 2 or not animators[2].has_animation(clip): return
	current_action = clip
	mixers[2].play_action(clip, duration)

func _physics_process(delta: float) -> void:
	pivot.rotation = Vector3(pitch, yaw, 0)
	if not enabled:
		mixers[avatar_index].tree.active = false
		velocity = Vector3.ZERO
		return
	var axis := move_touch
	axis += Vector2(float(Input.is_physical_key_pressed(KEY_D)) - float(Input.is_physical_key_pressed(KEY_A)),
		float(Input.is_physical_key_pressed(KEY_S)) - float(Input.is_physical_key_pressed(KEY_W)))
	axis = axis.limit_length()
	var direction := Basis(Vector3.UP, yaw) * Vector3(axis.x, 0, axis.y)
	var sprint := Input.is_physical_key_pressed(KEY_SHIFT) or move_touch.length() > 0.94
	var speed := 7.0 if sprint else 4.0
	velocity.x = move_toward(velocity.x, direction.x * speed, 30 * delta)
	velocity.z = move_toward(velocity.z, direction.z * speed, 30 * delta)
	if not is_on_floor():
		velocity.y -= 20 * delta
	elif jump_requested or Input.is_physical_key_pressed(KEY_SPACE):
		velocity.y = 7.2
	jump_requested = false
	move_and_slide()
	if preview_remaining > 0:
		mixers[avatar_index].tree.active = false
		preview_remaining = maxf(0, preview_remaining - delta)
		if preview_remaining > 0:
			return
	if direction.length_squared() > 0.001:
		avatars[avatar_index].rotation.y = lerp_angle(avatars[avatar_index].rotation.y, atan2(direction.x, direction.z), 12 * delta)
	var mixer: RefCounted = mixers[avatar_index]
	mixer.update(delta, Vector2(velocity.x, velocity.z).length(), true, not is_on_floor())
	if mixer.remaining > 0: face_view()
	if position.y < -20:
		position = Vector3(0, 1, 16)
		reset_physics_interpolation()
