extends CanvasLayer

@onready var score_label = $HUD/ScoreLabel
@onready var lives_label = $HUD/LivesLabel
@onready var question_label = $HUD/QuestionLabel
@onready var game_over_panel = $GameOverPanel
@onready var final_score_label = $GameOverPanel/VBox/FinalScoreLabel
@onready var restart_button = $GameOverPanel/VBox/RestartButton
@onready var start_panel = $StartPanel
@onready var start_button = $StartPanel/VBox/StartButton

var game_manager: Node

func _ready():
	game_manager = get_node_or_null("/root/Main/GameManager")
	if game_manager:
		game_manager.score_changed.connect(_on_score_changed)
		game_manager.lives_changed.connect(_on_lives_changed)
		game_manager.game_over.connect(_on_game_over)
		game_manager.get_node("QuestionManager").new_question.connect(_on_new_question)

	if restart_button:
		restart_button.pressed.connect(_on_restart_pressed)

	if start_button:
		start_button.pressed.connect(_on_start_pressed)

	# Show start screen on load
	show_start_screen()

func _on_score_changed(new_score):
	score_label.text = "Score: " + str(new_score)

func _on_lives_changed(new_lives):
	lives_label.text = "Lives: " + str(new_lives)

func _on_new_question(question_data):
	question_label.text = question_data.question

func _on_game_over():
	game_over_panel.visible = true
	final_score_label.text = "Final Score: " + str(game_manager.score)

func _on_restart_pressed():
	game_over_panel.visible = false
	get_tree().paused = false
	get_tree().reload_current_scene()

func _on_start_pressed():
	hide_start_screen()
	if game_manager:
		game_manager.start_game()

func show_start_screen():
	if start_panel:
		start_panel.visible = true
		get_tree().paused = true

func hide_start_screen():
	if start_panel:
		start_panel.visible = false
		get_tree().paused = false
