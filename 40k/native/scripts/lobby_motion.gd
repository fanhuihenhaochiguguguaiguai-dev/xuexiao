extends Node

signal track_finished(target: TextureRect)

var clips: Dictionary
var tracks: Array[Dictionary] = []

func _ready() -> void:
	clips = JSON.parse_string(FileAccess.get_file_as_string("res://assets/lobby-animation.json"))

func use_language(language: String) -> void:
	cancel()
	var file := "lobby-animation.zh.json" if language == "zh" else "lobby-animation.json"
	clips = JSON.parse_string(FileAccess.get_file_as_string("res://assets/" + file))

func play(target: TextureRect, name: String, delay := -1.0) -> void:
	tracks = tracks.filter(func(track): return track.target != target)
	var clip: Dictionary = clips[name]
	tracks.append({"target": target, "clip": clip, "time": -(float(clip.delay) if delay < 0 else delay), "frame": -1, "atlas": AtlasTexture.new(), "page": ""})
	target.texture = null

func cancel() -> void:
	tracks.clear()

func _process(delta: float) -> void:
	for track in tracks.duplicate():
		var target := track.target as TextureRect
		if not is_instance_valid(target):
			tracks.erase(track)
			continue
		track.time += delta
		if track.time < 0:
			continue
		var clip: Dictionary = track.clip
		var frame := mini(int(float(track.time) * float(clip.fps)), clip.indices.size() - 1)
		if frame != track.frame:
			track.frame = frame
			var index: int = clip.indices[frame]
			var texture: AtlasTexture = track.atlas
			var page: String = clip.pages[index / int(clip.capacity)]
			if page != track.page:
				texture.atlas = load(page)
				track.page = page
			texture.region = Rect2((index % int(clip.capacity) % int(clip.columns)) * clip.frame[0],
				(index % int(clip.capacity) / int(clip.columns)) * clip.frame[1], clip.frame[0], clip.frame[1])
			target.texture = texture
		if float(track.time) >= float(clip.indices.size()) / float(clip.fps):
			tracks.erase(track)
			track_finished.emit(target)

func active(target: TextureRect) -> bool:
	return tracks.any(func(track): return track.target == target)
