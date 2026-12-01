# Reopen saved master (separate process), change elbow peak key and material roughness, save as new file.
import bpy, sys, json, math
src, dst = sys.argv[sys.argv.index("--")+1:][:2]
bpy.ops.wm.open_mainfile(filepath=src)
rig = bpy.data.objects["TestRig"]; fc = [c for c in rig.animation_data.action.fcurves if c.data_path.endswith("rotation_euler") and c.array_index==0][0]
before = math.degrees(fc.keyframe_points[1].co[1]); fc.keyframe_points[1].co[1] = math.radians(60); fc.update()
bsdf = bpy.data.materials["TestMat"].node_tree.nodes["Principled BSDF"]; bsdf.inputs["Roughness"].default_value = 0.3
bpy.ops.wm.save_as_mainfile(filepath=dst, compress=False)
bpy.ops.wm.open_mainfile(filepath=dst)
fc = [c for c in bpy.data.objects["TestRig"].animation_data.action.fcurves if c.data_path.endswith("rotation_euler") and c.array_index==0][0]
print("MODIFY "+json.dumps({"peak_before_deg":round(before,3),"peak_after_reopen_deg":round(math.degrees(fc.keyframe_points[1].co[1]),3),
  "roughness_after_reopen":round(bpy.data.materials["TestMat"].node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value,3),
  "image_packed":bpy.data.images["TestChecker"].packed_file is not None}))
