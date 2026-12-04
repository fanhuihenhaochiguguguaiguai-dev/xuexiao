extends RefCounted

var tree: AnimationTree
var locomotion: AnimationNodeBlendSpace1D
var action: AnimationNodeAnimation
var remaining := 0.0
var weight := 0.0
var air_clip: AnimationNodeAnimation
var air_names: Dictionary = {}
var air_lengths: Dictionary = {}
var air_time := 0.0
var air_weight := 0.0
var was_airborne := false

func _init(avatar: Node3D, animator: AnimationPlayer, prefix: String) -> void:
	tree = AnimationTree.new()
	avatar.add_child(tree)
	tree.anim_player = tree.get_path_to(animator)
	tree.root_node = animator.root_node
	var graph := AnimationNodeBlendTree.new()
	locomotion = AnimationNodeBlendSpace1D.new()
	locomotion.min_space = 0
	locomotion.max_space = 7
	locomotion.sync = true
	for item in [["Idle", 0.0], ["Walk", 4.0], ["Run", 7.0]]:
		var clip := AnimationNodeAnimation.new()
		clip.animation = prefix + str(item[0])
		locomotion.add_blend_point(clip, item[1], -1, item[0])
	graph.add_node("Locomotion", locomotion)
	action = AnimationNodeAnimation.new()
	action.animation = prefix + "Idle"
	graph.add_node("Action", action)
	graph.add_node("Seek", AnimationNodeTimeSeek.new())
	var layer := AnimationNodeBlend2.new()
	layer.filter_enabled = true
	# Use exact imported track paths. Upper-body channels follow the source Chest
	# subtree; the lower-body locomotion and its authored hip movement keep running.
	var skeletons := avatar.find_children("*", "Skeleton3D", true, false)
	if not skeletons.is_empty():
		var skeleton := skeletons[0] as Skeleton3D
		var chest := skeleton.find_bone("Chest")
		if chest < 0: chest = skeleton.find_bone("Spine1")
		if chest < 0: chest = skeleton.find_bone("chest")
		for name in animator.get_animation_list():
			var animation := animator.get_animation(name)
			for track in animation.get_track_count():
				var path := animation.track_get_path(track)
				if path.get_subname_count() == 0: continue
				var bone := skeleton.find_bone(path.get_subname(0))
				while bone >= 0:
					if bone == chest:
						layer.set_filter_path(path, true)
						break
					bone = skeleton.get_bone_parent(bone)
	graph.add_node("Upper", layer)
	graph.connect_node("Seek", 0, "Action")
	graph.connect_node("Upper", 0, "Locomotion")
	graph.connect_node("Upper", 1, "Seek")
	air_clip = AnimationNodeAnimation.new()
	air_clip.animation = prefix + "Idle"
	for pair in [["start", "Jump"], ["loop", "Jump_Loop"], ["land", "Jump_Land"]]:
		var name: String = prefix + pair[1]
		if animator.has_animation(name):
			air_names[pair[0]] = name
			air_lengths[pair[0]] = animator.get_animation(name).length
	graph.add_node("AirClip", air_clip)
	graph.add_node("AirSeek", AnimationNodeTimeSeek.new())
	graph.add_node("Air", AnimationNodeBlend2.new())
	graph.connect_node("AirSeek", 0, "AirClip")
	graph.connect_node("Air", 0, "Upper")
	graph.connect_node("Air", 1, "AirSeek")
	graph.connect_node("output", 0, "Air")
	tree.tree_root = graph
	tree.active = false

func play_action(clip: String, duration: float) -> void:
	action.animation = clip
	tree.set("parameters/Seek/seek_request", 0.0)
	remaining = duration

func update(delta: float, speed: float, active: bool, airborne := false) -> void:
	tree.active = active
	if not active: return
	tree.set("parameters/Locomotion/blend_position", speed)
	remaining = maxf(0, remaining - delta)
	weight = move_toward(weight, 1.0 if remaining > 0 else 0.0, delta / (0.07 if remaining > 0 else 0.15))
	tree.set("parameters/Upper/blend_amount", weight)
	if not air_names.has("start"): return
	if airborne != was_airborne:
		was_airborne = airborne
		var phase := "start" if airborne else "land"
		if air_names.has(phase):
			air_clip.animation = air_names[phase]
			air_time = air_lengths[phase]
			tree.set("parameters/AirSeek/seek_request", 0.0)
		else:
			air_time = 0
	air_time = maxf(0, air_time - delta)
	if airborne and air_time == 0 and air_names.has("loop"):
		air_clip.animation = air_names.loop
	air_weight = move_toward(air_weight, 1.0 if airborne or air_time > 0 else 0.0, delta / 0.12)
	tree.set("parameters/Air/blend_amount", air_weight)
