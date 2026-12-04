extends SceneTree

var retained: Dictionary = {}
var edges: Dictionary = {}

func visit(path: String) -> void:
	if retained.has(path): return
	assert(FileAccess.file_exists(path), "Missing dependency: " + path)
	retained[path] = FileAccess.get_file_as_bytes(path).size()
	var dependencies: Array[String] = []
	if ResourceLoader.exists(path):
		for dependency in ResourceLoader.get_dependencies(path):
			var resolved := str(dependency).get_slice("::", str(dependency).count("::"))
			if resolved.begins_with("uid://"):
				resolved = ResourceUID.get_id_path(ResourceUID.text_to_id(resolved))
			dependencies.append(resolved)
			visit(resolved)
	edges[path] = dependencies

func _initialize() -> void:
	var roots: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://build/runtime-roots.json"))
	for path: String in roots: visit(path)
	# Equal source bytes AND equal importer parameters may share a GPU texture.
	# Color-space/normal-map/compression differences always keep separate entries.
	var aliases: Dictionary = {}
	for path: String in retained:
		if path.get_extension().to_lower() not in ["png", "jpg", "jpeg"]: continue
		var importer := ConfigFile.new()
		if importer.load(path + ".import") != OK: continue
		var parameters: Dictionary = {}
		for key in importer.get_section_keys("params"):
			parameters[key] = importer.get_value("params", key)
		aliases[path] = FileAccess.get_sha256(path) + ":" + JSON.stringify(parameters, "", true).sha256_text()
	var cache_file := FileAccess.open("res://assets/texture-cache.json", FileAccess.WRITE)
	cache_file.store_string(JSON.stringify(aliases))
	cache_file.close()
	roots["res://assets/texture-cache.json"] = ["content and importer-parameter aware GPU texture cache"]
	visit("res://assets/texture-cache.json")
	var preset := ConfigFile.new()
	assert(preset.load("res://export_presets.cfg") == OK)
	var resources := PackedStringArray()
	var raw := PackedStringArray()
	for path: String in roots:
		if ResourceLoader.exists(path): resources.append(path)
		else: raw.append(path.trim_prefix("res://"))
	resources.sort()
	raw.sort()
	preset.set_value("preset.0", "export_filter", "resources")
	preset.set_value("preset.0", "export_files", resources)
	preset.set_value("preset.0", "include_filter", ",".join(raw))
	assert(preset.save("res://export_presets.cfg") == OK)
	var report := {"roots": roots, "dependencies": edges, "source_bytes": retained,
		"archive_policy": "All original archives preserved; retired inspection galleries are not runtime roots.",
		"engine": "Official 4.7.2 template. No unverified engine-module pruning claimed."}
	var file := FileAccess.open("res://build/dependency-report.json", FileAccess.WRITE)
	file.store_string(JSON.stringify(report, "\t"))
	print("DEPENDENCY_CLOSURE_OK roots=", roots.size(), " retained=", retained.size())
	quit()
