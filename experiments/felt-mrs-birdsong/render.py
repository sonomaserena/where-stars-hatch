"""blender -b --factory-startup -P render.py -- model.glb outdir "clip:time:azimuth[:scale:height]" ...   clip '-' is the bind pose."""
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; src, out, shots = a[0], a[1], a[2:]
import os; RES = [int(v) for v in os.environ.get('RES', '480x600').split('x')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
s = bpy.context.scene; rig = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; s.render.fps = 24
for m in bpy.data.materials:
    if not m.use_nodes: continue
    b = m.node_tree.nodes.get('Principled BSDF')
    if b and not any(n.type in ('VERTEX_COLOR', 'ATTRIBUTE') for n in m.node_tree.nodes):
        n = m.node_tree.nodes.new('ShaderNodeVertexColor'); m.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])
    if b and m.name.startswith('Felt'): b.inputs['Sheen Weight'].default_value = .25; b.inputs['Specular IOR Level'].default_value = .1
s.render.engine = 'CYCLES'; s.cycles.samples = 20; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = RES; s.view_settings.view_transform = 'Standard'
s.render.use_persistent_data = True
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.95, .9, .84, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
bpy.ops.mesh.primitive_plane_add(size=40); fl = bpy.context.object; fm = bpy.data.materials.new('f'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.93, .8, .66, 1); fm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; fl.data.materials.append(fm)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.lens = 85
sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); s.collection.objects.link(sun); sun.data.energy = 1.9; sun.data.angle = .35; sun.data.color = (1, .95, .89); sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
for i, q in enumerate(shots):
    p = q.split(':'); clip, t, az = p[0], float(p[1]), math.radians(float(p[2])); sc = float(p[3]) if len(p) > 3 else 2.15; hh = float(p[4]) if len(p) > 4 else .93
    if rig.animation_data:
        for tr in rig.animation_data.nla_tracks: tr.mute = True
        rig.animation_data.action = None if clip == '-' else [x for x in bpy.data.actions if x.name.startswith(clip)][0]
    if clip == '-':
        for b in rig.pose.bones: b.matrix_basis.identity()
    f = t * 24; s.frame_set(int(f), subframe=f - int(f))
    dist = sc * 85 / 36 * (1 if RES[0] >= RES[1] else 1); d = Vector((math.sin(az), -math.cos(az), .1)).normalized()
    cam.location = Vector((0, 0, hh)) + d * dist; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = f'{out}/{i:03d}.png'; bpy.ops.render.render(write_still=True)
