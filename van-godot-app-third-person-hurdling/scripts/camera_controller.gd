extends Node3D

@export var follow_speed = 5.0
@export var offset = Vector3(0, 2, 4)

var player: Node3D

func _ready():
	player = get_node_or_null("/root/Main/Player")

func _process(delta):
	if player:
		var target_position = player.global_position + offset
		global_position = global_position.lerp(target_position, follow_speed * delta)
