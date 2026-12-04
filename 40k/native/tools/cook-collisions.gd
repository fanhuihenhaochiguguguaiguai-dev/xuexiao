extends SceneTree

func _initialize() -> void:
	call_deferred("cook")

func cook() -> void:
	var regions: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/world.json"))
	var authored: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/source-collisions.json"))
	DirAccess.make_dir_recursive_absolute("res://assets/collision")
	for i in regions.size():
		var body := StaticBody3D.new()
		var key := str(i + 1)
		if i < 3:
			for box: Dictionary in authored[key]:
				var m: Array = box.matrix
				var basis := Basis(Vector3(m[0],m[1],m[2]), Vector3(m[4],m[5],m[6]), Vector3(m[8],m[9],m[10]))
				var collider := CollisionShape3D.new()
				var shape := BoxShape3D.new()
				var half: Array = box.half
				var size := Vector3(half[0],half[1],half[2]).abs() * 2 * basis.get_scale().abs()
				shape.size = Vector3(maxf(size.x,0.01),maxf(size.y,0.01),maxf(size.z,0.01))
				collider.shape = shape
				collider.transform = Transform3D(basis.orthonormalized(),Vector3(m[12],m[13],m[14]))
				body.add_child(collider)
				collider.owner = body
		else:
			var model := (load(regions[i].path) as PackedScene).instantiate() as Node3D
			root.add_child(model)
			for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
				var collider := CollisionShape3D.new()
				collider.shape = mesh.mesh.create_trimesh_shape()
				collider.transform = model.global_transform.affine_inverse() * mesh.global_transform
				body.add_child(collider)
				collider.owner = body
			model.free()
		var packed := PackedScene.new()
		assert(packed.pack(body) == OK)
		assert(ResourceSaver.save(packed, "res://assets/collision/region-%d.scn" % i) == OK)
		print("COLLISION_COOK_OK region=", i, " shapes=", body.get_child_count())
		body.free()
	quit()
