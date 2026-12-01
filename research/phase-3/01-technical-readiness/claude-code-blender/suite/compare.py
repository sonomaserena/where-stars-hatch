# Evaluate deformed vertices at sample frames in master vs reimported GLB; compare structure + positions.
import bpy, sys, json, numpy as np
blend, glb = sys.argv[sys.argv.index("--")+1:][:2]
def sample(frames, meshname=None):
    sc = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); res = {}
    ob = [o for o in sc.objects if o.type=='MESH' and o.name.startswith('TestArm')][0]
    for f in frames:
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg)
        m = e.to_mesh(); co = np.array([(e.matrix_world @ v.co)[:] for v in m.vertices]); e.to_mesh_clear()
        res[f] = co
    return ob, res
frames = [1,6,12,18,24]
bpy.ops.wm.open_mainfile(filepath=blend)
ob, A = sample(frames); info = {"master_verts":len(ob.data.vertices)}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
arms = [o for o in sc.objects if o.type=='ARMATURE']; meshes = [o for o in sc.objects if o.type=='MESH']
info.update({"glb_meshes":len(meshes),"glb_bones":[b.name for b in arms[0].data.bones] if arms else [],
  "glb_actions":[a.name for a in bpy.data.actions],"glb_shape_keys":[k.name for k in meshes[0].data.shape_keys.key_blocks] if meshes[0].data.shape_keys else [],
  "glb_materials":[m.name for m in bpy.data.materials],"glb_images":[i.name for i in bpy.data.images],"glb_verts":len(meshes[0].data.vertices)})
# Frame range after import starts at 0 per glTF time 0 => master frame 1
ob2, B = sample(frames)
info['glb_mesh_names']=[m.name for m in meshes]
# glTF splits verts at UV seams/normals: match by nearest neighbor
dev = {}
for f in frames:
    a = A[f]; b = B[f]
    D = np.sqrt(((b[:,None,:]-a[None,:,:])**2).sum(-1))
    dev[f] = float(max(D.min(1).max(), D.min(0).max()))  # symmetric Hausdorff on vertex sets
info["hausdorff_m"] = dev
print("COMPARE "+json.dumps(info))
