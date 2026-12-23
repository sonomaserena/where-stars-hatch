"""Quick clay sheet of a sculpt, and what is joined to what.
blender -b --factory-startup -P experiments/resident-sculpts/clay.py -- model.glb out.jpg [head | bust | prop]
Prints the piece count, open edges and size. Views: front, three-quarter, side, back, and from below (gaps under hems and arms).
With head: the head alone, from the angles the turnaround sheets use, so hair and hats can be compared with the art (bust: a sculpt that is only a head; prop: three views, a little from above)."""
import bpy, sys, math, json, os, numpy as np
from mathutils import Vector
src, out, *head = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
M = [x for x in bpy.data.objects if x.type == 'MESH']; o = M[0]
if len(M) > 1:
    with bpy.context.temp_override(active_object=o, object=o, selected_objects=M, selected_editable_objects=M): bpy.ops.object.join()
me = o.data
co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
e = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
_, same = np.unique(np.round(co, 5), axis=0, return_inverse=True); e = same.ravel()[e]; root = np.arange(same.max() + 1)
while True:                                             # smallest label wins, along every edge
    r = root.copy(); lo_ = np.minimum(root[e[:, 0]], root[e[:, 1]]); np.minimum.at(r, e[:, 0], lo_); np.minimum.at(r, e[:, 1], lo_); r = r[r]
    if (r == root).all(): break
    root = r
P = np.array([o.matrix_world @ Vector(v) for v in co[:: max(1, len(co) // 60000)]]); lo, hi = P.min(0), P.max(0)
print('REPORT', json.dumps({'triangles': len(me.polygons), 'pieces': sorted(np.unique(root, return_counts=True)[1].tolist(), reverse=True)[:8], 'size': (hi - lo).round(3).tolist()}))
me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
m = bpy.data.materials.new('clay'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.62, .48, .4, 1); b.inputs['Roughness'].default_value = .9
me.materials.clear(); me.materials.append(m)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 10; s.cycles.use_denoising = True; s.cycles.max_bounces = 2; s.render.use_persistent_data = True
s.render.resolution_x = 560; s.render.resolution_y = 700; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.9, .85, .78, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
c = Vector((lo + hi) / 2); H = max(hi[2] - lo[2], (hi[0] - lo[0]) * 1.25); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = H * 1.05
sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); s.collection.objects.link(sun); sun.data.energy = 3; sun.data.angle = .2
if head == ['head']: c.z = hi[2] - (hi[2] - lo[2]) * .24; cam.data.ortho_scale = (hi[2] - lo[2]) * .56
row = []
for az, el in ((0, 12), (40, 30), (180, 12)) if head == ['prop'] else ((0, 0), (-35, 0), (-90, 0), (180, 0)) if head else ((0, 0), (40, 5), (90, 0), (180, 0), (20, -50)):
    az, el = math.radians(az), math.radians(el); d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    cam.location = c + d * 6; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); l = Vector((math.sin(az - .8), -math.cos(az - .8), .9 if el >= 0 else -.6)); sun.rotation_euler = (-l).to_track_quat('-Z', 'Y').to_euler()
    f = f'{out}.{len(row)}.png'; s.render.filepath = f; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(f); q = np.empty(560 * 700 * 4, np.float32); i.pixels.foreach_get(q); row.append(q.reshape(700, 560, 4)); os.remove(f)
A = np.hstack(row); i = bpy.data.images.new('sheet', A.shape[1], 700); i.pixels.foreach_set(A.ravel()); i.filepath_raw = out; i.file_format = 'JPEG'; i.save()
