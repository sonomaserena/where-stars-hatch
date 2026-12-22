"""Clay views of the draft, and what is joined to what. blender -b --factory-startup -P this -- model.glb out_dir"""
import bpy, bmesh, sys, math, json
from mathutils import Vector
src, out = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
seen, parts = set(), []
for v in bm.verts:
    if v in seen: continue
    st, n = [v], 0; seen.add(v)
    while st:
        a = st.pop(); n += 1
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    parts.append(n)
P = [o.matrix_world @ v.co for v in bm.verts]
lo = [min(p[i] for p in P) for i in range(3)]; hi = [max(p[i] for p in P) for i in range(3)]
rep = {'triangles': len(bm.faces), 'vertices': len(bm.verts), 'pieces': sorted(parts, reverse=True)[:10],
       'open_edges': sum(e.is_boundary for e in bm.edges), 'nonmanifold': sum(not e.is_manifold for e in bm.edges), 'min': lo, 'max': hi}
print('REPORT', json.dumps(rep))
for p in o.data.polygons: p.use_smooth = True
m = bpy.data.materials.new('clay'); m.use_nodes = True
b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.62, .48, .4, 1); b.inputs['Roughness'].default_value = .9
o.data.materials.clear(); o.data.materials.append(m)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.cycles.use_denoising = True
s.render.resolution_x = 700; s.render.resolution_y = 800; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.9, .85, .78, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
c = Vector([(a + b) / 2 for a, b in zip(lo, hi)]); H = hi[2] - lo[2]
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = H * 1.08
sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); s.collection.objects.link(sun); sun.data.energy = 3; sun.data.angle = .2
def shot(name, az, el=0, at=c, scale=H * 1.08):
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    cam.location = at + d * 6; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cam.data.ortho_scale = scale
    l = Vector((math.sin(az - .8), -math.cos(az - .8), .9)); sun.rotation_euler = (-l).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
for n, a in (('front', 0), ('q', math.radians(40)), ('side', math.radians(90)), ('back', math.pi)): shot(n, a)
shot('face', 0, 0, Vector((c.x, c.y, lo[2] + H * .74)), H * .56)
shot('hand', math.radians(-20), 0, Vector((lo[0] + .2, c.y, lo[2] + H * .42)), H * .3)
shot('under', 0, math.radians(-35), Vector((c.x, c.y, lo[2] + H * .3)), H * .8)
shot('top', 0, math.radians(60), Vector((c.x, c.y, lo[2] + H * .8)), H * .7)
