extends Node3D

const KNIGHT = preload("res://Knight.glb")
const CONTROLS = preload("res://controls.glb")
const Evidence = preload("res://evidence.gd")

@onready var camera: Camera3D = $Camera
@onready var key: DirectionalLight3D = $Key

var manifest: Dictionary
var knight: Node3D
var controls: Node3D
var textile: Node3D
var miniature: Node3D
var skeleton: Skeleton3D
var player: AnimationPlayer
var materials: Array[StandardMaterial3D] = []
var material_defaults: Array[Dictionary] = []
var environment := Environment.new()
var view := {"fixture": "knight", "distance": "gameplay", "lighting": "neutral"}
var window: JavaScriptObject
var callback: JavaScriptObject
var inspect := false
var startup: Dictionary

func _ready() -> void:
	manifest = JSON.parse_string(FileAccess.get_file_as_string("res://fixture-manifest.json"))
	knight = KNIGHT.instantiate()
	controls = CONTROLS.instantiate()
	add_child(knight)
	add_child(controls)
	textile = controls.find_child("TextileSwatch")
	miniature = controls.find_child("MiniatureEnvironment")
	skeleton = knight.find_children("*", "Skeleton3D")[0]
	player = knight.find_children("*", "AnimationPlayer")[0]
	for name_to_hide in manifest.assets["kaykit-knight"].hide_mesh_nodes:
		knight.find_child(name_to_hide).hide()
	for mesh in controls.find_children("*", "MeshInstance3D"):
		var material: StandardMaterial3D = mesh.mesh.surface_get_material(0)
		if material.normal_enabled and material not in materials:
			materials.append(material)
			material_defaults.append({
				"normal_enabled": material.normal_enabled,
				"normal_texture": material.normal_texture,
				"roughness": material.roughness,
				"roughness_texture": material.roughness_texture,
				"ao_enabled": material.ao_enabled,
				"ao_texture": material.ao_texture,
			})

	environment.background_mode = Environment.BG_COLOR
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_sky_contribution = 0.0
	environment.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	environment.tonemap_exposure = 1.0
	$WorldEnvironment.environment = environment
	player.animation_finished.connect(_on_clip_finished)
	apply_view(view)
	startup = {"initMs": Time.get_ticks_msec()}
	if OS.has_feature("web"):
		window = JavaScriptBridge.get_interface("window")
		inspect = window.location.search == "?inspect=1"
		callback = JavaScriptBridge.create_callback(_on_command)
		window.nativeCommand = callback
	if inspect or OS.get_cmdline_user_args().has("--inventory"):
		startup.inventory = {
			"knight": Evidence.inventory(knight),
			"controls": Evidence.inventory(controls),
			"bones": Evidence.bones(skeleton),
			"clips": Evidence.clips(player),
			"rest": Evidence.pose(knight, skeleton),
		}
	if OS.get_cmdline_user_args().has("--inventory"):
		print(JSON.stringify(startup))
		get_tree().quit()
		return
	if not inspect:
		play_clip("Idle")
	if window:
		window.godotSceneReady()
		await RenderingServer.frame_post_draw
		publish("ready", startup)

func xyz(values: Array) -> Vector3:
	return Vector3(values[0], values[1], values[2])

func light_color(values: Array) -> Color:
	return Color(values[0], values[1], values[2]).linear_to_srgb()

func apply_view(settings: Dictionary) -> void:
	view.merge(settings, true)
	knight.visible = view.fixture == "knight"
	textile.visible = view.fixture == "textile"
	miniature.visible = view.fixture == "environment"
	var frame: Dictionary = manifest.camera_views[view.fixture + "_" + view.distance]
	camera.position = xyz(frame.eye_m)
	camera.look_at(xyz(frame.target_m), Vector3.UP)
	camera.size = frame.orthographic_vertical_span_m
	var preset: Dictionary = manifest.lighting[view.lighting]
	key.look_at_from_position(xyz(preset.key_direction).normalized(), Vector3.ZERO, Vector3.UP)
	key.light_color = light_color(preset.key_rgb)
	key.light_energy = preset.key_intensity
	environment.ambient_light_color = light_color(preset.ambient_rgb)
	environment.ambient_light_energy = preset.ambient_intensity
	environment.background_color = Color(preset.background_srgb_hex)

func play_clip(clip: String, looping := true) -> void:
	var animation := player.get_animation(clip)
	animation.loop_mode = Animation.LOOP_LINEAR if looping and clip != "Interact" else Animation.LOOP_NONE
	player.play(clip, 0.0, 1.0)
	player.advance(0.0)

func _on_clip_finished(clip: StringName) -> void:
	if clip == &"Interact":
		play_clip("Idle")
		publish("finished")

func sample(clip: String, seconds: float) -> void:
	play_clip(clip, false)
	player.pause()
	var seek_time := minf(seconds, player.get_animation(clip).length)
	player.seek(seek_time, true, true)

func diagnostic(mode: String) -> void:
	for index in materials.size():
		var material := materials[index]
		var baseline := material_defaults[index]
		material.normal_enabled = baseline.normal_enabled
		material.normal_texture = baseline.normal_texture
		material.roughness = baseline.roughness
		material.roughness_texture = baseline.roughness_texture
		material.ao_enabled = baseline.ao_enabled
		material.ao_texture = baseline.ao_texture
		if mode == "normal-off":
			material.normal_enabled = false
			material.normal_texture = null
		elif mode == "roughness-075":
			material.roughness_texture = null
			material.roughness = 0.75
			material.ao_enabled = false
			material.ao_texture = null

func _on_command(args: Array) -> void:
	var request: Dictionary = JSON.parse_string(args[0])
	var action: String = request.action
	var data: Dictionary = request.data
	var result := {}
	match action:
		"view":
			apply_view(data)
		"play":
			play_clip(data.clip)
		"sample":
			if inspect:
				sample(data.clip, data.seconds)
		"diagnostic":
			if inspect:
				diagnostic(data.mode)
		"state":
			pass
	await RenderingServer.frame_post_draw
	if action == "sample" and inspect:
		result = Evidence.pose(knight, skeleton, player.current_animation_position)
	publish(request.id, result)

func publish(id: Variant, result := {}) -> void:
	if window:
		window.godotDrawn(JSON.stringify({
			"id": id,
			"view": view,
			"clip": player.assigned_animation,
			"seconds": player.current_animation_position if not player.assigned_animation.is_empty() else 0.0,
			"playing": player.is_playing(),
			"directionalEnergy": key.light_energy,
			"ambientEnergy": environment.ambient_light_energy,
			"result": result,
		}))
