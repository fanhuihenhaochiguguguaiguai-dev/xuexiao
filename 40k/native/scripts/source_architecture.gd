extends Node3D

var instance_count := 0
var batch_count := 0

func _ready() -> void:
	var document: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/architecture.json"))
	var materials: Array[StandardMaterial3D] = []
	for entry: Dictionary in document.materials:
		var material := StandardMaterial3D.new()
		material.resource_name = entry.name
		var color: Array = entry.diffuse.values
		material.albedo_color = Color(color[0], color[1], color[2])
		material.metallic = entry.metalness
		material.roughness = 1.0 - float(entry.gloss)
		if entry.has("diffuseMap"):
			material.albedo_texture = load("res://assets/environment/" + str(entry.diffuseMap))
			material.normal_enabled = true
			material.normal_texture = load("res://assets/environment/" + str(entry.normalMap))
			material.normal_scale = entry.bumpiness
			material.roughness = 1.0
			material.roughness_texture = load("res://assets/environment/" + str(entry.glossMap))
			var tiles: Array = entry.diffuseMapTiling.values
			material.uv1_scale = Vector3(tiles[0], tiles[1], 1)
			material.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		if entry.has("emissive"):
			var glow: Array = entry.emissive.values
			material.emission_enabled = true
			material.emission = Color(glow[0], glow[1], glow[2])
			material.emission_energy_multiplier = entry.emissiveIntensity
		materials.append(material)
	var meshes: Dictionary = {}
	var batches: Dictionary = {}
	for entry: Dictionary in document.entities:
		var position_data: Array = entry.position
		var origin := Vector3(position_data[0], position_data[1], position_data[2])
		var sizes: Array = entry.scale
		var dimensions := Vector3(sizes[0], sizes[1], sizes[2])
		if entry.has("render"):
			var kind: String = entry.render.type
			if not meshes.has(kind):
				if kind == "box":
					var box := BoxMesh.new()
					box.size = Vector3.ONE
					meshes[kind] = box
				else:
					var cylinder := CylinderMesh.new()
					cylinder.height = 1
					cylinder.top_radius = 0 if kind == "cone" else 0.5
					cylinder.bottom_radius = 0.5
					cylinder.radial_segments = 40
					meshes[kind] = cylinder
			var rotation_data: Array = entry.rotation
			var rotation := Vector3(deg_to_rad(rotation_data[0]), deg_to_rad(rotation_data[1]), deg_to_rad(rotation_data[2]))
			var transform := Transform3D(Basis.from_euler(rotation) * Basis.from_scale(dimensions), origin)
			var key := "%s:%d:%d:%d" % [kind, int(entry.render.material), floori(origin.x / 30), floori(origin.z / 30)]
			if not batches.has(key):
				batches[key] = {"mesh": meshes[kind], "material": materials[int(entry.render.material)], "transforms": []}
			batches[key].transforms.append(transform)
			instance_count += 1
		if entry.has("collision"):
			var body := StaticBody3D.new()
			var collider := CollisionShape3D.new()
			var box := BoxShape3D.new()
			var half: Array = entry.collision.halfExtents.values
			box.size = Vector3(half[0], half[1], half[2]) * 2
			collider.shape = box
			body.add_child(collider)
			body.position = origin
			add_child(body)
		if entry.has("light") and entry.light.type == "omni":
			var light := OmniLight3D.new()
			var color: Array = entry.light.color.values
			light.position = origin
			light.light_color = Color(color[0], color[1], color[2])
			light.light_energy = entry.light.intensity
			light.omni_range = entry.light.range
			light.shadow_enabled = entry.light.castShadows
			add_child(light)
	for key in batches:
		var batch: Dictionary = batches[key]
		var multimesh := MultiMesh.new()
		multimesh.transform_format = MultiMesh.TRANSFORM_3D
		multimesh.mesh = batch.mesh
		multimesh.instance_count = batch.transforms.size()
		for index in batch.transforms.size():
			multimesh.set_instance_transform(index, batch.transforms[index])
		var renderer := MultiMeshInstance3D.new()
		renderer.multimesh = multimesh
		renderer.material_override = batch.material
		add_child(renderer)
		batch_count += 1
