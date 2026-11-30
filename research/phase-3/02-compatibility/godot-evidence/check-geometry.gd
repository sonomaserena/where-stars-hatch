extends SceneTree


func _initialize() -> void:
	call_deferred("check_geometry")


func check_geometry() -> void:
	var scene: Node3D = load("res://fixture.tscn").instantiate()
	root.add_child(scene)
	var evidence: Array[Dictionary] = []
	var passed := true
	for surface_name in ["Egg", "Ground"]:
		var is_egg: bool = surface_name == "Egg"
		var mesh: ArrayMesh = scene.get_node(surface_name).mesh
		var arrays := mesh.surface_get_arrays(0)
		var positions: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var normals: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
		var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
		var row_length := 49 if is_egg else 97
		var top_error := 0.0
		var bottom_error := 0.0
		var minimum_outward_dot := 1.0
		var minimum_winding_dot := 1.0
		var degenerate := 0
		for vertex in positions.size():
			var normal := normals[vertex]
			if vertex < row_length:
				top_error = maxf(top_error, normal.distance_to(Vector3.UP))
			elif is_egg and vertex >= positions.size() - row_length:
				bottom_error = maxf(bottom_error, normal.distance_to(Vector3.DOWN))
			var center := Vector3(0.0, 0.7 if is_egg else -4.0, 0.0)
			var outward := (positions[vertex] - center).normalized()
			minimum_outward_dot = minf(minimum_outward_dot, normal.dot(outward))

		for index in range(0, indices.size(), 3):
			var a := indices[index]
			var b := indices[index + 1]
			var c := indices[index + 2]
			var face := (positions[c] - positions[a]).cross(positions[b] - positions[a])
			if face.is_zero_approx():
				degenerate += 1
				continue
			var average := (normals[a] + normals[b] + normals[c]).normalized()
			minimum_winding_dot = minf(minimum_winding_dot, face.normalized().dot(average))

		var valid := (
			positions.size() == (1617 if is_egg else 2425)
			and indices.size() == (9216 if is_egg else 13824)
			and top_error < 0.001 and bottom_error < 0.001
			and minimum_outward_dot > 0.0 and minimum_winding_dot > 0.0
			and degenerate == 96
		)
		passed = passed and valid
		evidence.append({
			"surface": surface_name, "vertices": positions.size(), "indices": indices.size(),
			"topPoleNormalError": top_error, "bottomPoleNormalError": bottom_error if is_egg else null,
			"minimumOutwardDot": minimum_outward_dot, "minimumWindingDot": minimum_winding_dot,
			"degeneratePoleTriangles": degenerate, "pass": valid,
		})
	print(JSON.stringify(evidence, "  "))
	quit(0 if passed else 1)
