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
	for file in ["marine-playable.glb", "warrior.glb"]:
		var avatar := (load("res://assets/models/" + file) as PackedScene).instantiate() as Node3D
		add_child(avatar)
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
	select(0)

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
		preview_names.append(state_name)
	animators[1].add_animation_library("locomotion", library)

func preview_next() -> String:
	preview_index = (preview_index + 1) % preview_names.size()
	var clip := "locomotion/" + preview_names[preview_index]
	preview_remaining = animators[1].get_animation(clip).length
	animators[1].play(clip, 0.15)
	return clip

func select(index: int) -> void:
	preview_remaining = 0
	avatar_index = index % avatars.size()
	for i in avatars.size():
		avatars[i].visible = i == avatar_index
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

func look(delta: Vector2) -> void:
	yaw -= delta.x * 0.004
	pitch = clampf(pitch - delta.y * 0.004, -0.8, 0.6)

func _physics_process(delta: float) -> void:
	pivot.rotation = Vector3(pitch, yaw, 0)
	if not enabled:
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
		preview_remaining = maxf(0, preview_remaining - delta)
		if preview_remaining > 0:
			return
	if direction.length_squared() > 0.001:
		avatars[avatar_index].rotation.y = lerp_angle(avatars[avatar_index].rotation.y, atan2(direction.x, direction.z), 12 * delta)
	var state := "Idle"
	if not is_on_floor():
		state = "Jump"
	elif axis.length() > 0.1:
		state = "Run" if sprint else "Walk"
	var animator := animators[avatar_index]
	for name in animator.get_animation_list():
		if name.get_slice("/", name.count("/")) == state:
			if animator.current_animation != name:
				animator.play(name, 0.15)
			break
	if position.y < -20:
		position = Vector3(0, 1, 16)
