extends StaticBody3D

var health := 150.0
var max_health := 150.0
var animator: AnimationPlayer
var dead := false

func configure(scene: PackedScene, font: Font) -> void:
	var model := scene.instantiate() as Node3D
	add_child(model)
	var animations := model.find_children("*", "AnimationPlayer", true, false)
	if not animations.is_empty():
		animator = animations[0]
		if animator.has_animation("Idle"):
			animator.get_animation("Idle").loop_mode = Animation.LOOP_LINEAR
			animator.play("Idle")
	var bounds := AABB()
	var first := true
	for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		var box: AABB = model.global_transform.affine_inverse() * mesh.global_transform * mesh.get_aabb()
		bounds = box if first else bounds.merge(box)
		first = false
	var collider := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.height = maxf(1.0, bounds.size.y)
	capsule.radius = clampf(capsule.height * 0.22, 0.3, 0.65)
	collider.shape = capsule
	collider.position.y = capsule.height / 2
	add_child(collider)
	var label := Label3D.new()
	label.name = "Health"
	label.font = font
	label.text = "自选训练目标 · 150"
	label.position.y = capsule.height + 0.3
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	add_child(label)
	set_meta("damageable", true)

func take_damage(amount: float) -> void:
	if dead: return
	health = maxf(0, health - amount)
	get_node("Health").text = "训练目标 · %d / %d" % [health, max_health]
	if health <= 0:
		dead = true
		collision_layer = 0
		if animator and animator.has_animation("Die"): animator.play("Die", 0.12)
	elif animator and animator.has_animation("Hit"):
		animator.play("Hit", 0.08)
		animator.queue("Idle")
