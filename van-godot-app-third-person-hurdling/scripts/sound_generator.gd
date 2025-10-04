extends Node

# Simple procedural sound generator for correct/wrong answers

static func create_correct_sound() -> AudioStreamGenerator:
	var stream = AudioStreamGenerator.new()
	stream.mix_rate = 44100
	stream.buffer_length = 0.1
	return stream

static func create_wrong_sound() -> AudioStreamGenerator:
	var stream = AudioStreamGenerator.new()
	stream.mix_rate = 44100
	stream.buffer_length = 0.1
	return stream

static func play_correct_tone(player: AudioStreamPlayer):
	# Play a pleasant ascending tone
	var playback = player.get_stream_playback() as AudioStreamGeneratorPlayback
	if playback:
		var increment = 880.0 / 44100.0  # A5 note
		var phase = 0.0
		for i in range(4410):  # 0.1 seconds
			var sample = sin(phase * TAU) * 0.3
			playback.push_frame(Vector2(sample, sample))
			phase = fmod(phase + increment + (i * 0.00001), 1.0)

static func play_wrong_tone(player: AudioStreamPlayer):
	# Play a dissonant descending tone
	var playback = player.get_stream_playback() as AudioStreamGeneratorPlayback
	if playback:
		var increment = 220.0 / 44100.0  # A3 note
		var phase = 0.0
		for i in range(4410):  # 0.1 seconds
			var sample = sin(phase * TAU) * 0.4
			playback.push_frame(Vector2(sample, sample))
			phase = fmod(phase + increment - (i * 0.00001), 1.0)
