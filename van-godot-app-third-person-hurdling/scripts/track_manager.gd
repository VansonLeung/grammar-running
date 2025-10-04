extends Node3D

const TRACK_SEGMENT = preload("res://scenes/track_segment.tscn")
const SEGMENT_LENGTH = 20.0
const SEGMENTS_AHEAD = 5
const SEGMENTS_BEHIND = 2

var active_segments = []
var next_segment_position = 0.0

func _ready():
	# Initialize track segments
	for i in range(SEGMENTS_AHEAD + SEGMENTS_BEHIND):
		spawn_segment()

func spawn_segment():
	var segment = TRACK_SEGMENT.instantiate()
	segment.position = Vector3(0, 0, -next_segment_position)
	add_child(segment)
	active_segments.append(segment)
	next_segment_position += SEGMENT_LENGTH

func update_track(player_z_position: float):
	# Remove segments that are too far behind
	while active_segments.size() > 0:
		var first_segment = active_segments[0]
		if abs(first_segment.position.z - player_z_position) > SEGMENT_LENGTH * SEGMENTS_BEHIND:
			active_segments.remove_at(0)
			first_segment.queue_free()
		else:
			break

	# Add segments ahead if needed
	while active_segments.size() < SEGMENTS_AHEAD + SEGMENTS_BEHIND:
		spawn_segment()

func _process(_delta):
	# Get player position if exists
	var player = get_node_or_null("/root/Main/Player")
	if player:
		update_track(player.global_position.z)
