extends RefCounted

var aliases: Dictionary = {}
var textures: Dictionary = {}
var shared_bindings := 0

func _init() -> void:
	if FileAccess.file_exists("res://assets/texture-cache.json"):
		aliases = JSON.parse_string(FileAccess.get_file_as_string("res://assets/texture-cache.json"))

func share(root: Node) -> void:
	for mesh: MeshInstance3D in root.find_children("*", "MeshInstance3D", true, false):
		if not mesh.mesh: continue
		for surface in mesh.mesh.get_surface_count():
			var material := mesh.get_active_material(surface)
			if not material is BaseMaterial3D: continue
			for property: Dictionary in material.get_property_list():
				if property.type != TYPE_OBJECT: continue
				var texture: Variant = material.get(property.name)
				if not texture is Texture2D or not aliases.has(texture.resource_path): continue
				var key: String = aliases[texture.resource_path]
				var reference: WeakRef = textures.get(key)
				var cached: Texture2D = reference.get_ref() if reference else null
				if cached:
					if cached != texture:
						material.set(property.name, cached)
						shared_bindings += 1
				else:
					textures[key] = weakref(texture)
