"""Ready the Starpost mailbox (PRP-023) for the room, from Meshy's three sculpts. Its shapes are kept. The walls are stretched to the
sheet's front view, the box is hollowed behind its door, the pieces that move are separate and turn about their own hinges, and the
light Meshy painted on is flattened so the room's own cloths and lamps can do that work.
    python3 experiments/lookdev-room/mailbox.py paint && blender -b --python experiments/lookdev-room/mailbox.py"""
import sys, os, math, json
SC = {'box': '01a2adcf-b337', 'door': '01a2adcf-6a19', 'flag': '01a2adca-b743'}; M = 'assets/starpost/meshy/'; TMP = os.environ.get('TMP_DIR', '/tmp/starpost'); os.makedirs(TMP, exist_ok=True)

if 'paint' in sys.argv:      # ---- the pictures: indigo is one indigo, wood is one wood, and only the grain and the worn edges stay
    import io, struct, numpy as np, cv2
    from PIL import Image
    lin = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
    for k, d in SC.items():
        b = open(M + d + '/model.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); v = J['bufferViews'][J['images'][J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; o = 28 + n + v.get('byteOffset', 0)
        a = np.asarray(Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGB').resize((2048, 2048), Image.LANCZOS)).astype(float); lum = a @ [.3, .59, .11]; warm = np.clip((a[..., 0] - a[..., 2] - 8) / 34, 0, 1)
        red = np.clip((a[..., 0] - 2.1 * a[..., 1]) / 30, 0, 1) if k == 'flag' else np.zeros_like(lum); blue = np.clip(1 - warm, 0, 1)
        def even(w, s):      # brightness against its own neighbours of the same kind
            w = w + 1e-4; return np.clip(lum / np.maximum(cv2.GaussianBlur(lum * w, (0, 0), s) / cv2.GaussianBlur(w, (0, 0), s), 1), 0.55, 1.6)
        indigo = lin('#43566d') * (even(blue, 26)[..., None] ** 0.75); edge = lin('#b98952') * (even(warm, 20)[..., None] ** 0.6); wood = lin('#c98a45') * (even(warm, 40)[..., None] ** 0.95); gold = lin('#c99a45') * (even(warm, 40)[..., None] ** 1.1); cloth = lin('#c4513c') * (even(red, 40)[..., None] ** 0.5); pale = lin('#f0dcae') * (even(warm, 40)[..., None] ** 0.5)
        W = warm[..., None]
        if k == 'box': save = {'blue': indigo * (1 - W) + edge * W, 'wood': wood * W + lin('#4a3c36') * (even(blue, 30)[..., None]) * (1 - W)}
        elif k == 'door': save = {'blue': indigo * (1 - W) + edge * W, 'gold': gold}
        else: save = {'gold': gold, 'cloth': cloth * red[..., None] + pale * (1 - red[..., None])}
        for n, p in save.items(): Image.fromarray(p.clip(0, 255).astype('u1')).save(f'{TMP}/{k}-{n}.png')
    sys.exit()

import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; K = 0.4175; FLOOR = -0.90
def sculpt(k):
    bpy.ops.import_scene.gltf(filepath=M + SC[k] + '/model.glb'); o = bpy.context.selected_objects[0]; o = o if o.type == 'MESH' else [q for q in bpy.context.selected_objects if q.type == 'MESH'][0]; o.data.transform(o.matrix_world); o.matrix_world = Matrix(); o.parent = None; o.name = k; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(o.data); o.data.materials.clear(); return o
def cloth(name, pic=None, dye=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); out = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], out.inputs[0])
    if pic: i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TMP}/{pic}.png'); t.links.new(i.outputs[0], e.inputs[0])
    else: e.inputs[0].default_value = (*dye, 1)
    return m
def look(o, mats, choose):
    for m in mats: o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = choose(p)
def each(o, f):
    for v in o.data.vertices: v.co = f(v.co)
    o.data.update()
def slim(o, faces):
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, faces / len(o.data.polygons)); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d')
def copy(o, name): q = o.copy(); q.data = o.data.copy(); q.name = name; sc.collection.objects.link(q); return q
def part(o, name, keep):      # a copy with only some of its faces
    q = copy(o, name); bm = bmesh.new(); bm.from_mesh(q.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES'); bm.to_mesh(q.data); bm.free(); return q
fronted = lambda c: Vector((c.y, -c.x, c.z))      # the box's door faced +x. Now it faces the same way as the others, -y

# ---- the box: walls stretched so its front is as tall as the sheet's, then hollowed
box = sculpt('box'); up = lambda z: z if z < -0.10 else -0.10 + (z + 0.10) * 1.30 if z < 0.52 else z + 0.186
blue, wood, dark = cloth('blue', 'box-blue'), cloth('wood', 'box-wood'), cloth('inside', dye=(0.30, 0.155, 0.055)); look(box, [blue, wood], lambda p: 1 if p.center.z < -0.112 else 0); each(box, lambda c: fronted(Vector((c.x, c.y, up(c.z)))))
HW, LOW, SPRING, RISE = 0.348, 0.004, 0.700, 0.300; A = [(HW, LOW), (HW, SPRING)] + [(math.cos(t) * HW, SPRING + math.sin(t) * RISE) for t in np.linspace(0, math.pi, 19)[1:-1]] + [(-HW, SPRING), (-HW, LOW)]; n = len(A)
me = bpy.data.meshes.new('cut'); me.from_pydata([(x, y, z) for y in (-0.70, 0.42) for x, z in A], [], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]); cut = bpy.data.objects.new('cut', me); sc.collection.objects.link(cut); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); me.uv_layers.new(name=box.data.uv_layers[0].name); me.materials.append(dark)
high = {'box': copy(box, 'box high')}; bpy.context.view_layer.objects.active = box; slim(box, 4200); b = box.modifiers.new('b', 'BOOLEAN'); b.object = cut; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; bpy.ops.object.modifier_apply(modifier='b')
lined = [m.name for m in box.data.materials].index('inside'); high['liner'] = part(box, 'liner high', lambda f: f.material_index == lined); cut.hide_render = True

# ---- the door: thinned to a door's thickness. Its hinge is the edge on the viewer's right, as on the sheet
door = sculpt('door'); FACE = -0.045; proud = lambda c: c.y < FACE - 0.006 and ((abs(c.x + 0.008) < 0.335 and -0.45 < c.z < 0.25) or (abs(c.x) < 0.14 and -0.87 < c.z < -0.40)); look(door, [cloth('door', 'door-blue'), cloth('star', 'door-gold')], lambda p: 1 if proud(p.center) else 0)
fx, fz = (HW - 0.008) * 2 / 1.264, (SPRING + RISE - LOW - 0.016) / 1.904; mid = LOW + 0.008 + 0.952 * fz
each(door, lambda c: Vector((c.x * fx, (c.y - FACE) * (0.22 if c.y > FACE else 0.62) - 0.512, mid + c.z * fz))); high['door'] = copy(door, 'door high'); slim(door, 4600)

# ---- the flag: the plate stays on the box, the pole and its pennant turn on it
flag = sculpt('flag'); FK = 0.394 / K; look(flag, [cloth('pole', 'flag-gold'), cloth('pennant', 'flag-cloth')], lambda p: 1 if p.center.x > -0.133 and p.center.z > 0.14 or (0.172 < p.center.z < 0.432 and p.center.x > -0.21) else 0)
PX, PZ = -0.166, -0.372
# its back lies on the box's right wall, the pennant streams toward the back and stands a little out from the wall
WALL, AT, HIGH = 0.408, -0.215, 0.560
def hang(c):
    x, y, z = c.x - PX, c.y - 0.061, c.z - PZ; t = math.radians(16) if x > 0.035 else 0; s = x - 0.035 if t else 0; return Vector((WALL + (-y) * FK + s * math.sin(t) * FK, AT + ((0.035 + s * math.cos(t)) if t else x) * FK, HIGH + z * FK))
each(flag, hang); high['flag'] = copy(flag, 'flag high'); slim(flag, 2300)

# ---- all three share one picture
low = [box, door, flag]
for o in low:
    o.data.uv_layers.new(name='all'); o.data.uv_layers['all'].active = True
bpy.ops.object.select_all(action='DESELECT')
for o in low: o.select_set(True)
bpy.context.view_layer.objects.active = box; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=0.004); bpy.ops.object.mode_set(mode='OBJECT')
pic = bpy.data.images.new('starpost', 1024, 1024); sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.cycles.device = 'CPU'; sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = 0.02; sc.render.bake.max_ray_distance = 0.05; sc.render.bake.margin = 6
real = {o: [m for m in o.data.materials] for o in low}
for i, (o, src) in enumerate([(box, ['box', 'liner']), (door, ['door']), (flag, ['flag'])]):
    for j, m in enumerate(o.data.materials): q = m.copy(); t = q.node_tree; im = t.nodes.new('ShaderNodeTexImage'); im.image = pic; t.nodes.active = im; o.data.materials[j] = q
    for h in high.values(): h.hide_render = True
    bpy.ops.object.select_all(action='DESELECT')
    for h in src: high[h].hide_render = False; high[h].select_set(True)
    o.select_set(True); bpy.context.view_layer.objects.active = o; sc.render.bake.use_clear = i == 0; bpy.ops.object.bake(type='EMIT', use_clear=i == 0)
    for j, m in enumerate(real[o]): o.data.materials[j] = m
pic.filepath_raw = f'{TMP}/starpost.png'; pic.file_format = 'PNG'; pic.save(); pic.filepath_raw = 'assets/starpost/PRP-023-starpost-r01.jpg'; pic.file_format = 'JPEG'; sc.render.image_settings.quality = 90; pic.save()

# ---- the pieces, at their true size, each measured from the thing it turns on
for o in low: o.name += ' whole'; o.data.name = o.name
HINGE = Vector((HW - 0.004, -0.541, 0)); TURN = Vector((WALL + 0.02, AT, HIGH)); ends = []
names = {'box': (box, lambda f: True, Vector()), 'plate': (flag, None, Vector()), 'door': (door, lambda f: f.material_index == 0, HINGE), 'star': (door, lambda f: f.material_index == 1, HINGE), 'pole': (flag, None, TURN), 'pennant': (flag, lambda f: f.material_index == 1, TURN)}
bm = bmesh.new(); bm.from_mesh(flag.data); bm.faces.ensure_lookup_table(); near = lambda c: c.x < WALL + 0.040 * FK and c.z < HIGH + 0.10 and c.z > HIGH - 0.13 * FK * 1.05; plate = {f.index for f in bm.faces if near(f.calc_center_median())}; bm.free()
for k, (o, keep, zero) in names.items():
    keep = keep or ((lambda f: f.index in plate) if k == 'plate' else (lambda f: f.index not in plate and f.material_index == 0)); bpy.context.view_layer.update()
    q = part(o, k, keep); q.data.name = k; q.data.transform(Matrix.Translation(-zero)); q.data.transform(Matrix.Scale(K, 4)); base = Vector((0, 0, -FLOOR * K)) if not zero.length else Vector(zero) * K + Vector((0, 0, -FLOOR * K)); q.data.transform(Matrix.Translation(Vector((0, 0, -FLOOR * K)))) if not zero.length else None; q.location = base + Vector((0.006 if k in ('pole', 'pennant') else 0, 0, 0)) if zero.length else (0, 0, 0)      # the flag stands a hair off its plate, to clear the eave
    bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges); bm.to_mesh(q.data); bm.free()
    for l in [l.name for l in q.data.uv_layers if l.name != 'all']: q.data.uv_layers.remove(q.data.uv_layers[l])
    q.data.uv_layers.new(name='cloth'); uv = q.data.uv_layers['cloth'].data
    for p in q.data.polygons:      # cloth laid on from the nearest side, grain running with the length of a thing
        ax = max(range(3), key=lambda i: abs(p.normal[i]))
        for li in p.loop_indices: c = q.data.vertices[q.data.loops[li].vertex_index].co; post = k == 'box' and p.center.z < 0.325; uv[li].uv = ((c.z, c.y if ax == 0 else c.x) if ax != 2 and post else (c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.y, c.x))
    q.data.materials.clear(); q.data.materials.append(bpy.data.materials.new(k)); bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bpy.context.view_layer.objects.active = q; bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38)); 
    for m in [m for m in q.modifiers]: bpy.ops.object.modifier_apply(modifier=m.name)
    ends.append(q); P = np.array([q.matrix_world @ v.co for v in q.data.vertices]); print('PIECE', k, len(q.data.polygons), 'at', [round(v, 3) for v in q.location], P.min(0).round(3).tolist(), P.max(0).round(3).tolist())
by = {q.name: q for q in ends}; bpy.ops.object.select_all(action='DESELECT'); by['plate'].select_set(True); by['box'].select_set(True); bpy.context.view_layer.objects.active = by['box']; bpy.ops.object.join(); by['box'].data.polygons.foreach_set('material_index', [0] * len(by['box'].data.polygons)); by['box'].data.materials.pop(index=1); ends = [by[k] for k in by if k != 'plate']      # the flag's plate never moves, so it's part of the box
bpy.ops.object.select_all(action='DESELECT')
for q in ends: q.select_set(True)
bpy.ops.export_scene.gltf(filepath='assets/starpost/PRP-023-starpost-r01.glb', use_selection=True, export_format='GLB', export_materials='PLACEHOLDER', export_yup=True)
