# Disposable test asset: skinned capsule "arm" with material, texture, shape key, armature, action.
import bpy, bmesh, sys, json, math
out = sys.argv[sys.argv.index("--")+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.unit_settings.system = 'METRIC'
# Mesh via bmesh: subdivided cylinder along Z
me = bpy.data.meshes.new("TestArm"); bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=True, segments=16, radius1=0.1, radius2=0.1, depth=1.0)
bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)>0.5], cuts=7, use_grid_fill=True)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0,0,0.5))
bm.to_mesh(me); bm.free()
me.uv_layers.new(name="UVMap")
[p.__setattr__('use_smooth', True) for p in me.polygons]
ob = bpy.data.objects.new("TestArm", me); sc.collection.objects.link(ob)
# Material with packed generated texture
import os
gen = bpy.data.images.new("gen", 64, 64); gen.generated_type = 'COLOR_GRID'
png = os.path.join(os.path.dirname(out), "checker_src.png"); gen.filepath_raw = png; gen.file_format='PNG'; gen.save()
bpy.data.images.remove(gen); img = bpy.data.images.load(png); img.name = "TestChecker"; img.pack()
mat = bpy.data.materials.new("TestMat"); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.6
me.materials.append(mat)
# Shape key
ob.shape_key_add(name="Basis"); sk = ob.shape_key_add(name="Bulge")
for i,v in enumerate(me.vertices):
    if 0.3 < v.co.z < 0.7: sk.data[i].co = (v.co.x*1.3, v.co.y*1.3, v.co.z)
# Armature: two bones
arm = bpy.data.armatures.new("TestRig"); rig = bpy.data.objects.new("TestRig", arm)
sc.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
b1 = arm.edit_bones.new("upper"); b1.head=(0,0,0); b1.tail=(0,0,0.5)
b2 = arm.edit_bones.new("lower"); b2.head=(0,0,0.5); b2.tail=(0,0,1.0); b2.parent=b1; b2.use_connect=True
bpy.ops.object.mode_set(mode='OBJECT')
# Weights: linear blend around elbow
g1 = ob.vertex_groups.new(name="upper"); g2 = ob.vertex_groups.new(name="lower")
for v in me.vertices:
    w = min(1,max(0,(v.co.z-0.4)/0.2))
    if w<1: g1.add([v.index],1-w,'REPLACE')
    if w>0: g2.add([v.index],w,'REPLACE')
ob.parent = rig; mod = ob.modifiers.new("Armature",'ARMATURE'); mod.object = rig
# Action: bend elbow 0 -> 90 -> 0 over 24 frames, shape key 0->1
rig.animation_data_create(); act = bpy.data.actions.new("Bend"); rig.animation_data.action = act
pb = rig.pose.bones["lower"]; pb.rotation_mode='XYZ'
for f,a in ((1,0),(12,90),(24,0)):
    pb.rotation_euler=(math.radians(a),0,0); pb.keyframe_insert("rotation_euler", frame=f)
sk.value=0; sk.keyframe_insert("value", frame=1); sk.value=1; sk.keyframe_insert("value", frame=12)
sc.frame_start, sc.frame_end = 1, 24
# Camera + light for render tests
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); sc.collection.objects.link(cam)
cam.location=(2.2,-2.2,1.2); cam.rotation_euler=(math.radians(72),0,math.radians(45)); sc.camera=cam
li = bpy.data.objects.new("Key", bpy.data.lights.new("Key",'SUN')); sc.collection.objects.link(li)
li.rotation_euler=(math.radians(40),math.radians(20),0); li.data.energy=3
sc.world = bpy.data.worlds.new("W"); sc.world.color=(0.05,0.05,0.07)
bpy.ops.wm.save_as_mainfile(filepath=out, compress=False)
print("BUILD "+json.dumps({"verts":len(me.vertices),"faces":len(me.polygons),"bones":len(arm.bones),"actions":len(bpy.data.actions),"shape_keys":len(me.shape_keys.key_blocks)}))
