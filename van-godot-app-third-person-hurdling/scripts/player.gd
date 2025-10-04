extends CharacterBody3D

const SPEED = 15.0
const LANE_WIDTH = 4.0
const LANE_SWITCH_SPEED = 10.0

var current_lane = 1  # 0=left, 1=center, 2=right
var target_x = 0.0
var can_switch_lane = true

@onready var answer_detector = $AnswerDetector

func _ready():
	answer_detector.area_entered.connect(_on_answer_area_entered)

func _physics_process(delta):
	# Constant forward movement
	velocity.z = -SPEED

	# Lane switching input
	if can_switch_lane:
		if Input.is_action_just_pressed("move_left") and current_lane > 0:
			current_lane -= 1
			can_switch_lane = false
			get_tree().create_timer(0.3).timeout.connect(func(): can_switch_lane = true)
		elif Input.is_action_just_pressed("move_right") and current_lane < 2:
			current_lane += 1
			can_switch_lane = false
			get_tree().create_timer(0.3).timeout.connect(func(): can_switch_lane = true)

	# Calculate target X position based on lane
	target_x = (current_lane - 1) * LANE_WIDTH

	# Smooth lane switching
	position.x = lerp(position.x, target_x, LANE_SWITCH_SPEED * delta)

	move_and_slide()

func _on_answer_area_entered(area):
	if area.is_in_group("answer_zone"):
		var game_manager = get_node("/root/Main/GameManager")
		if game_manager:
			game_manager.check_answer(area)
