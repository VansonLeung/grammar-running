extends Node

signal score_changed(new_score)
signal lives_changed(new_lives)
signal game_over

const ANSWER_ZONE = preload("res://scenes/answer_zone.tscn")
const CORRECT_EFFECT = preload("res://scenes/correct_effect.tscn")
const WRONG_EFFECT = preload("res://scenes/wrong_effect.tscn")
const LANE_WIDTH = 4.0
const ANSWER_SPAWN_DISTANCE = 30.0

var score = 0
var lives = 3
var current_question = null
var answer_zones = []
var is_paused = true
var colors = [Color.GREEN, Color.YELLOW, Color(0.4, 0.7, 1.0)]  # Green, Yellow, Sky Blue

@onready var question_manager = $QuestionManager
@onready var player = get_node_or_null("/root/Main/Player")
@onready var correct_sound = $CorrectSound
@onready var wrong_sound = $WrongSound

func _ready():
	if question_manager:
		question_manager.new_question.connect(_on_new_question)

	# Setup audio streams
	if correct_sound:
		correct_sound.stream = load("res://scripts/audio_effects.gd").create_correct_beep()
		correct_sound.volume_db = -5.0
	if wrong_sound:
		wrong_sound.stream = load("res://scripts/audio_effects.gd").create_wrong_beep()
		wrong_sound.volume_db = -5.0

func _on_new_question(question_data):
	current_question = question_data
	spawn_answer_zones(question_data)

func spawn_answer_zones(question_data):
	# Clear previous answer zones
	for zone in answer_zones:
		if is_instance_valid(zone):
			zone.queue_free()
	answer_zones.clear()

	if not player:
		player = get_node_or_null("/root/Main/Player")
		if not player:
			return

	# Spawn new answer zones
	var answers = question_data.answers
	var correct_index = question_data.correct

	for i in range(3):
		var zone = ANSWER_ZONE.instantiate()
		var lane_x = (i - 1) * LANE_WIDTH
		var spawn_z = player.global_position.z - ANSWER_SPAWN_DISTANCE

		zone.position = Vector3(lane_x, 0, spawn_z)

		var is_correct = (i == correct_index)
		zone.setup(answers[i], is_correct, colors[i])

		get_tree().root.get_node("Main").add_child(zone)
		answer_zones.append(zone)

func check_answer(answer_zone):
	var effect_position = answer_zone.global_position

	if not answer_zone.is_correct:
		lose_life()
		spawn_wrong_effect(effect_position)
		if wrong_sound:
			wrong_sound.play()
	else:
		add_score(10)
		spawn_correct_effect(effect_position)
		if correct_sound:
			correct_sound.play()

	# Remove the answer zone after checking
	if answer_zone in answer_zones:
		answer_zones.erase(answer_zone)
	answer_zone.queue_free()

	# Clear remaining zones
	for zone in answer_zones:
		if is_instance_valid(zone):
			zone.queue_free()
	answer_zones.clear()

func spawn_correct_effect(position: Vector3):
	var effect = CORRECT_EFFECT.instantiate()
	effect.position = position + Vector3(0, 1, 0)
	get_tree().root.get_node("Main").add_child(effect)

	# Trigger particles and animation
	var particles = effect.get_node("Particles")
	if particles:
		particles.emitting = true

	# Auto-cleanup after 2 seconds
	get_tree().create_timer(2.0).timeout.connect(func():
		if is_instance_valid(effect):
			effect.queue_free()
	)

func spawn_wrong_effect(position: Vector3):
	var effect = WRONG_EFFECT.instantiate()
	effect.position = position + Vector3(0, 1, 0)
	get_tree().root.get_node("Main").add_child(effect)

	# Trigger particles and animation
	var particles = effect.get_node("Particles")
	if particles:
		particles.emitting = true

	# Auto-cleanup after 2 seconds
	get_tree().create_timer(2.0).timeout.connect(func():
		if is_instance_valid(effect):
			effect.queue_free()
	)

func add_score(points: int):
	score += points
	score_changed.emit(score)

func lose_life():
	lives -= 1
	lives_changed.emit(lives)
	if lives <= 0:
		trigger_game_over()

func trigger_game_over():
	is_paused = true
	game_over.emit()
	get_tree().paused = true

func start_game():
	is_paused = false
	get_tree().paused = false

func reset_game():
	score = 0
	lives = 3
	is_paused = true
	score_changed.emit(score)
	lives_changed.emit(lives)
	get_tree().paused = false
