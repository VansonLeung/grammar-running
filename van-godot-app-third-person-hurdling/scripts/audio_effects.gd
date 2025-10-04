extends Node

# Create simple sine wave beep sounds procedurally

static func create_correct_beep() -> AudioStreamWAV:
	var stream = AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = 22050
	stream.stereo = false

	var duration = 0.2
	var frequency = 800.0  # Pleasant high tone
	var sample_count = int(duration * stream.mix_rate)
	var data = PackedByteArray()

	for i in range(sample_count):
		var t = float(i) / stream.mix_rate
		var value = sin(t * frequency * TAU)
		# Add envelope for smooth fade
		var envelope = 1.0 - (t / duration)
		value *= envelope * 0.5
		var sample = int(value * 32767)
		data.append(sample & 0xFF)
		data.append((sample >> 8) & 0xFF)

	stream.data = data
	return stream

static func create_wrong_beep() -> AudioStreamWAV:
	var stream = AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = 22050
	stream.stereo = false

	var duration = 0.3
	var frequency = 200.0  # Low buzzer tone
	var sample_count = int(duration * stream.mix_rate)
	var data = PackedByteArray()

	for i in range(sample_count):
		var t = float(i) / stream.mix_rate
		# Mix two frequencies for dissonant sound
		var value = sin(t * frequency * TAU) * 0.5 + sin(t * (frequency * 1.5) * TAU) * 0.5
		var envelope = 1.0 - (t / duration) * 0.5
		value *= envelope * 0.6
		var sample = int(value * 32767)
		data.append(sample & 0xFF)
		data.append((sample >> 8) & 0xFF)

	stream.data = data
	return stream
