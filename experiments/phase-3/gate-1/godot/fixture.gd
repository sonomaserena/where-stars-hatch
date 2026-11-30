extends Node3D

const HEMISPHERE = preload("res://hemisphere.gdshader")

@onready var camera: Camera3D = $Camera
@onready var egg: MeshInstance3D = $Egg
@onready var ground: MeshInstance3D = $Ground

var spec: Dictionary
var egg_positions: PackedVector3Array
var egg_indices: PackedInt32Array
var count := 0
var egg_color: String


func _ready() -> void:
	spec = JSON.parse_string(FileAccess.get_file_as_string("res://scene.json"))
	egg_color = spec.egg.amber
	RenderingServer.set_default_clear_color(Color.html(spec.background))
	camera.position = reflect_z(spec.camera.position)
	camera.look_at(reflect_z(spec.camera.target))
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	camera.size = spec.camera.verticalSpan

	egg.mesh = make_surface(spec.egg, true)
	ground.mesh = make_surface(spec.ground, false)
	egg.material_override = make_material(egg_color)
	ground.material_override = make_material(spec.ground.color)

	get_viewport().size_changed.connect(publish_state.call_deferred)
	publish_state()


func reflect_z(components: Array) -> Vector3:
	return Vector3(components[0], components[1], -components[2])


func make_surface(shape: Dictionary, is_egg: bool) -> ArrayMesh:
	var rings := int(shape.rings)
	var segments := int(shape.segments)
	var end_angle := PI if is_egg else float(shape.polarAngle)
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var indices := PackedInt32Array()

	for ring in range(rings + 1):
		var angle := end_angle * ring / rings
		var c := cos(angle)
		var s := sin(angle)
		var radius: float
		var y: float
		var dr: float
		var dy: float
		if is_egg:
			var half_width: float = shape.axes[0] / 2.0
			var half_height: float = shape.axes[1] / 2.0
			radius = half_width * s * (1.0 - 0.18 * c)
			y = half_height * (c + 1.0)
			dr = half_width * (c * (1.0 - 0.18 * c) + 0.18 * s * s)
			dy = -half_height * s
		else:
			radius = shape.radius * s
			y = shape.radius * (c - 1.0)
			dr = shape.radius * c
			dy = -shape.radius * s

		for segment in range(segments + 1):
			var azimuth := TAU * (segment % segments) / segments
			var x := cos(azimuth)
			var z := -sin(azimuth)
			if ring == 0:
				positions.append(Vector3(0.0, y, 0.0))
				normals.append(Vector3.UP)
			elif is_egg and ring == rings:
				positions.append(Vector3(0.0, y, 0.0))
				normals.append(Vector3.DOWN)
			else:
				positions.append(Vector3(radius * x, y, radius * z))
				normals.append(Vector3(-dy * x, dr, -dy * z).normalized())

	for ring in range(rings):
		for segment in range(segments):
			var a := ring * (segments + 1) + segment
			var b := a + segments + 1
			# Godot considers clockwise triangles front-facing.
			indices.append_array(PackedInt32Array([a, a + 1, b, a + 1, b + 1, b]))

	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	if is_egg:
		egg_positions = positions
		egg_indices = indices
	return mesh


func make_material(color: String) -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = HEMISPHERE
	material.set_shader_parameter("light_direction", reflect_z(spec.lighting.hemisphereDirection).normalized())
	material.set_shader_parameter("intensity", spec.lighting.intensity)
	set_material_color(material, color)
	return material


func set_material_color(material: ShaderMaterial, hex: String) -> void:
	var color := Color.html(hex)
	material.set_shader_parameter("base_rgb", Vector3(color.r, color.g, color.b))


func _unhandled_input(event: InputEvent) -> void:
	if count == 1:
		return
	if event is InputEventScreenTouch and not event.pressed and not event.canceled:
		try_egg_tap(event.position)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and not event.pressed:
		try_egg_tap(event.position)


func try_egg_tap(position: Vector2) -> void:
	var origin := camera.project_ray_origin(position)
	var direction := camera.project_ray_normal(position)
	for i in range(0, egg_indices.size(), 3):
		if Geometry3D.ray_intersects_triangle(
			origin, direction,
			egg_positions[egg_indices[i]],
			egg_positions[egg_indices[i + 1]],
			egg_positions[egg_indices[i + 2]]
		) != null:
			count = 1
			egg_color = spec.egg.blue
			set_material_color(egg.material_override, egg_color)
			publish_state()
			return


func publish_state() -> void:
	if not OS.has_feature("web"):
		return
	var viewport_size := get_viewport().get_visible_rect().size
	JavaScriptBridge.get_interface("window").gate1Update(JSON.stringify({
		"count": count,
		"color": egg_color,
		"engine": Engine.get_version_info().string,
		"renderer": RenderingServer.get_current_rendering_method(),
		"engineViewport": [int(viewport_size.x), int(viewport_size.y)],
		"meshes": [describe_mesh(egg), describe_mesh(ground)],
	}))


func describe_mesh(node: MeshInstance3D) -> Dictionary:
	return {
		"name": String(node.name).to_lower(),
		"vertices": node.mesh.surface_get_array_len(0),
		"indices": node.mesh.surface_get_array_index_len(0),
	}
