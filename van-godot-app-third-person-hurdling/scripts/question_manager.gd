extends Node

signal new_question(question_data)

const QUESTION_INTERVAL = 3.0

var questions = []
var current_question_index = 0
var question_timer = 0.0

func _ready():
	load_questions()

func load_questions():
	var file = FileAccess.open("res://data/questions.json", FileAccess.READ)
	if file:
		var json_string = file.get_as_text()
		file.close()
		var json = JSON.new()
		var error = json.parse(json_string)
		if error == OK:
			var data = json.data
			questions = data.questions
			questions.shuffle()
		else:
			push_error("Failed to parse questions.json")
	else:
		push_error("Failed to open questions.json")

func _process(delta):
	question_timer += delta
	if question_timer >= QUESTION_INTERVAL:
		question_timer = 0.0
		emit_next_question()

func emit_next_question():
	if questions.is_empty():
		return

	var question = questions[current_question_index]
	new_question.emit(question)

	current_question_index = (current_question_index + 1) % questions.size()

	# Reshuffle when we loop back
	if current_question_index == 0:
		questions.shuffle()

func get_current_question():
	if questions.is_empty():
		return null
	return questions[current_question_index]
