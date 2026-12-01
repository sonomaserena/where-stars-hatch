extends RefCounted
## Inspect native resources and calculate bounds with native poses, bind matrices and weights.

static func xyz(vector: Vector3) -> Array:
	return [vector.x, vector.y, vector.z]

static func texture(texture_resource: Texture2D) -> Variant:
	if texture_resource == null:
		return null
	var image := texture_resource.get_image()
	return {
		"class": texture_resource.get_class(),
		"path": texture_resource.resource_path,
		"dimensions": [texture_resource.get_width(), texture_resource.get_height()],
		"imageFormat": image.get_format() if image else null,
		"mipmaps": image.has_mipmaps() if image else null,
	}

static func material(material_resource: StandardMaterial3D) -> Dictionary:
	return {
		"class": material_resource.get_class(),
		"name": material_resource.resource_name,
		"albedo": material_resource.albedo_color.to_html(),
		"cullMode": material_resource.cull_mode,
		"metallic": material_resource.metallic,
		"metallicChannel": material_resource.metallic_texture_channel,
		"metallicMap": texture(material_resource.metallic_texture),
		"roughness": material_resource.roughness,
		"roughnessChannel": material_resource.roughness_texture_channel,
		"roughnessMap": texture(material_resource.roughness_texture),
		"normalEnabled": material_resource.normal_enabled,
		"normalScale": material_resource.normal_scale,
		"normalMap": texture(material_resource.normal_texture),
		"albedoMap": texture(material_resource.albedo_texture),
		"aoEnabled": material_resource.ao_enabled,
		"aoMap": texture(material_resource.ao_texture),
		"filter": material_resource.texture_filter,
		"repeat": material_resource.texture_repeat,
		"uv1Scale": xyz(material_resource.uv1_scale),
	}

static func inventory(root: Node3D) -> Dictionary:
	var resources := {}
	var meshes := []
	for instance: MeshInstance3D in root.find_children("*", "MeshInstance3D"):
		var surfaces := []
		var mesh := instance.mesh
		for index in mesh.get_surface_count():
			var arrays := mesh.surface_get_arrays(index)
			var binding: StandardMaterial3D = mesh.surface_get_material(index)
			resources[binding.resource_name] = material(binding)
			var attributes := {}
			for slot in Mesh.ARRAY_MAX:
				if arrays[slot] != null:
					attributes[slot] = arrays[slot].size()
			surfaces.append({
				"arrayLengthsBySlot": attributes,
				"vertices": arrays[Mesh.ARRAY_VERTEX].size(),
				"triangles": mesh.surface_get_array_index_len(index) / 3,
				"material": binding.resource_name,
				"formatFlags": mesh.surface_get_format(index),
			})
		var record := {
			"path": String(root.get_path_to(instance)),
			"visibleByDefaultInExperiment": instance.is_visible_in_tree(),
			"surfaces": surfaces,
			"binds": instance.skin.get_bind_count() if instance.skin else 0,
			"position": xyz(instance.position),
		}
		var parent := instance.get_parent() as BoneAttachment3D
		if parent:
			record.rigidBone = parent.bone_name
		meshes.append(record)
	return {"meshes": meshes, "materials": resources, "descendants": root.find_children("*").size()}

static func bones(skeleton: Skeleton3D) -> Array:
	var result := []
	for index in skeleton.get_bone_count():
		result.append({
			"name": skeleton.get_bone_name(index),
			"parent": skeleton.get_bone_parent(index),
			"restOrigin": xyz(skeleton.get_bone_rest(index).origin),
		})
	return result

static func clips(player: AnimationPlayer) -> Array:
	var result := []
	for name in player.get_animation_list():
		var animation := player.get_animation(name)
		var tracks := []
		for index in animation.get_track_count():
			tracks.append({
				"path": String(animation.track_get_path(index)),
				"type": animation.track_get_type(index),
				"keys": animation.track_get_key_count(index),
			})
		result.append({
			"name": name,
			"seconds": animation.length,
			"tracks": tracks.size(),
			"keys": tracks.reduce(func(total, track): return total + track.keys, 0),
			"firstTrack": tracks[0] if not tracks.is_empty() else null,
			"nativeLoop": animation.loop_mode,
		})
	return result

static func pose(knight: Node3D, skeleton: Skeleton3D, seconds := 0.0) -> Dictionary:
	skeleton.force_update_all_bone_transforms()
	var joints := {}
	for bone in ["root", "hips", "hand_l", "hand_r", "foot_l", "foot_r",
		"hand.l", "hand.r", "foot.l", "foot.r", "chest"]:
		var index := skeleton.find_bone(bone)
		if index >= 0:
			joints[bone.replace("_", ".")] = xyz(skeleton.to_global(skeleton.get_bone_global_pose(index).origin))
	var low := Vector3(INF, INF, INF)
	var high := Vector3(-INF, -INF, -INF)
	var cape := {}
	for instance: MeshInstance3D in knight.find_children("*", "MeshInstance3D"):
		var skin := instance.skin
		if skin == null:
			if "cape" in instance.name.to_lower():
				var parent := instance.get_parent() as BoneAttachment3D
				cape = {
					"node": String(knight.get_path_to(instance)),
					"localPosition": xyz(instance.position),
					"attachmentOrigin": xyz(parent.global_position) if parent else null,
					"bone": parent.bone_name if parent else null,
				}
			continue
		var bind_transforms: Array[Transform3D] = []
		for bind in skin.get_bind_count():
			var bind_name := skin.get_bind_name(bind)
			var index := skeleton.find_bone(bind_name) if not bind_name.is_empty() else skin.get_bind_bone(bind)
			bind_transforms.append(skeleton.global_transform * skeleton.get_bone_global_pose(index) * skin.get_bind_pose(bind))
		for surface in instance.mesh.get_surface_count():
			var arrays := instance.mesh.surface_get_arrays(surface)
			var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
			var indices: PackedInt32Array = arrays[Mesh.ARRAY_BONES]
			var weights: PackedFloat32Array = arrays[Mesh.ARRAY_WEIGHTS]
			var influences := indices.size() / vertices.size()
			for vertex in vertices.size():
				var position := Vector3.ZERO
				for influence in influences:
					var offset := vertex * influences + influence
					if weights[offset] > 0:
						position += (bind_transforms[indices[offset]] * vertices[vertex]) * weights[offset]
				low = low.min(position)
				high = high.max(position)
	return {"joints": joints, "min": xyz(low), "max": xyz(high), "seconds": seconds, "cape": cape}
