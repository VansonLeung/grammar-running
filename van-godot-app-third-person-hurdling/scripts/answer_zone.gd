extends Area3D

var answer_text = ""
var is_correct = false
var aura_color = Color.GREEN

func setup(text: String, correct: bool, color: Color):
	answer_text = text
	is_correct = correct
	aura_color = color

func _ready():
	area_entered.connect(_on_area_entered)

	# Apply setup after nodes are ready
	var label = get_node("Label3D")
	if label:
		label.text = answer_text

	var aura_mesh = get_node("AuraMesh") as MeshInstance3D
	if aura_mesh:
		var material = StandardMaterial3D.new()
		material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		material.albedo_color = Color(aura_color.r, aura_color.g, aura_color.b, 0.3)
		material.emission_enabled = true
		material.emission = aura_color
		material.emission_energy_multiplier = 2.0
		aura_mesh.set_surface_override_material(0, material)

func _on_area_entered(_area):
	# Will be handled by game manager
	pass
