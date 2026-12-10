# The Fox Budling (CH-34), built in Blender from the Meshy draft made from CH-34's four views, head and all.
#
#   blender -b --factory-startup -P build_budling.py -- <meshy draft.glb> <out dir> [--keep=L|R] [--face=raw]
#
# The draft (task 01a25a05) carries CH-34's head: cheek tufts flaring past the jaw, large cupped ears and a
# cream ruff from chin to belly. It came out lopsided, so one half is kept and mirrored (--keep: the fox's
# left, +x, or its right). Its eyes and mouth are carved into the felt; the game pins on its own face, so
# those carvings are smoothed away (--face=raw keeps them, to find them). The wing buds it fused to its
# shoulders come off, because the game grows its own in each person's colour, and so does its round puff of
# a tail: the brush laid in its place is the hatchling's brush grown into CH-34's plume, unchanged from the
# first Fox Budling (D-036).
#
# Writes budling-fox.blend (the editable master), budling-fox.glb (the runtime model, in the hatchlings' own
# form: one skinned mesh, joints with no turn of their own, so the game moves them along plain axes) and
# budling-fox.json (sizes, joints, and the numbers the game's family table takes). Deterministic: the same
# inputs give the same file.
#
# Coordinates below are the game's (glTF): x to the fox's left, y up, z forward; the floor is y = 0. Blender
# is z-up, so B() turns them.
import bpy, bmesh, sys, json, math, struct, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
opts = dict((a[2:].split('=') + [''])[:2] for a in argv if a.startswith('--')); argv = [a for a in argv if not a.startswith('--')]
BODY_SRC, OUT = argv
KEEP = opts.get('keep', 'L')
RAW_FACE = opts.get('face') == 'raw'
os.makedirs(OUT, exist_ok=True)
B = lambda x, y, z: Vector((x, -z, y))           # game -> Blender
G = lambda p: (p[0], p[2], -p[1])                # Blender -> game

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def pieces_of(bm):
    bm.verts.ensure_lookup_table(); seen, out = set(), []
    for v in bm.verts:
        if v.index in seen: continue
        st, comp = [v], []; seen.add(v.index)
        while st:
            x = st.pop(); comp.append(x)
            for e in x.link_edges:
                w = e.other_vert(x)
                if w.index not in seen: seen.add(w.index); st.append(w)
        out.append(comp)
    return sorted(out, key=len, reverse=True)

# ---------- the draft, whole ----------
S_BODY = 1.08                                                 # (as the first Fox Budling: the same body, the same brush)
SMOOTH = 48                                                   # passes of smoothing the body's weights
TAIL_Z = -0.44                                                # (behind this, the tail)
TAIL_CUT = -0.47                                              # (and behind this, the draft's puff, which the brush replaces)
BUD, BUD_R = (0.48, 0.78, -0.08), (0.24, 0.2, 0.28)           # the draft's own buds, on its shoulder blades
BUD_TIP, BUD_TIP_R = (0.5, 0.88, -0.45), (0.22, 0.16, 0.2)     # and their trailing tips, which reach back behind the cheeks
SHOULDER = ((0.2, 0.7, 0.02), (0.24, 0.2, 0.3))               # and the smooth shoulder laid back under each
bpy.ops.import_scene.gltf(filepath=BODY_SRC)
mo = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
bm = bmesh.new(); bm.from_mesh(mo.data); bm.transform(mo.matrix_world)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)       # glue it along its texture seams (glTF splits vertices there)
z0 = min(v.co.z for v in bm.verts)
for v in bm.verts: v.co = B(v.co.x * S_BODY, (v.co.z - z0) * S_BODY, -v.co.y * S_BODY)
# one half, mirrored: cut at the middle, drop the other half, mirror back and weld along the middle
keep_sign = 1 if KEEP == 'L' else -1
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=B(0, 0, 0), plane_no=B(keep_sign, 0, 0), clear_inner=True)
bmesh.ops.symmetrize(bm, input=bm.verts[:] + bm.edges[:] + bm.faces[:], direction='X' if keep_sign > 0 else '-X', dist=1e-4)
bmesh.ops.triangulate(bm, faces=bm.faces)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
body_mesh = bpy.data.meshes.new('body'); bm.to_mesh(body_mesh); bm.free()
body = bpy.data.objects.new('Draft (CH-34), mirrored', body_mesh); sc.collection.objects.link(body)

def shape(loc, size, sphere):
    if sphere: bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1, location=B(*loc))
    else: bpy.ops.mesh.primitive_cube_add(size=2, location=B(*loc))
    c = bpy.context.active_object; c.scale = (size[0], size[2], size[1]); bpy.ops.object.transform_apply(scale=True)
    return c
def cut(target, tool, op='DIFFERENCE'):
    m = target.modifiers.new('cut', 'BOOLEAN'); m.operation = op; m.object = tool; m.solver = 'EXACT'
    m.use_self = True; m.use_hole_tolerant = True   # the draft's felt overlaps itself where its leaves and tufts lie on it
    bpy.context.view_layer.objects.active = target; bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(tool)
# the buds and the puff, gathered into one cutter (the draft takes a single cut better than several)
cutter = shape((0, 1.0, (TAIL_CUT - 3) / 2), (2, 2.5, (TAIL_CUT + 3) / 2), False)
BUDS = [((s * c[0], c[1], c[2]), r) for s in (1, -1) for c, r in ((BUD, BUD_R), (BUD_TIP, BUD_TIP_R))]
for c, r in BUDS: cut(cutter, shape(c, r, True), 'UNION')
cut(body, cutter)
for sd in (1, -1):
    o = shape((sd * SHOULDER[0][0], SHOULDER[0][1], SHOULDER[0][2]), SHOULDER[1], True); o.name = 'Shoulder'
SHAPES = {'body': 'meshy 01a25a05, head and all', 'scale': S_BODY, 'kept_half': KEEP, 'buds_removed': BUDS, 'shoulders': SHOULDER}

# ---------- the brush (unchanged from the first Fox Budling) ----------
# A plume that rests on the floor behind the rump, swells, and lifts to a point, as in CH-34's side view: soft
# balls along its line, then the felt's grain pressed into it, so it is the same cloth.
BRUSH_BALLS = [((0, 0.39, -0.52), (0.42, 0.34, 0.22))] + [(c, (r * 0.76, r, r)) for c, r in (
               ((0, 0.43, -0.76), 0.34), ((0, 0.49, -0.98), 0.35), ((0, 0.62, -1.16), 0.3), ((0, 0.77, -1.28), 0.22),
               ((0, 0.9, -1.34), 0.14), ((0, 0.99, -1.36), 0.07))]
tb = bpy.data.metaballs.new('brush'); tb.resolution = 0.008; tb.render_resolution = 0.008; tb.threshold = 0.6
to = bpy.data.objects.new('Tail (brush)', tb); sc.collection.objects.link(to)
for c, r in BRUSH_BALLS:
    e = tb.elements.new(type='ELLIPSOID'); e.radius = 1 / 0.575; e.size_x, e.size_y, e.size_z = r[0], r[2], r[1]
    e.co = B(*c); e.stiffness = 2.0
for o in bpy.context.selected_objects: o.select_set(False)
bpy.context.view_layer.objects.active = to; to.select_set(True)
bpy.ops.object.convert(target='MESH'); to = bpy.context.view_layer.objects.active; to.name = 'Tail (brush)'
tex = bpy.data.textures.new('felt grain', 'CLOUDS'); tex.noise_scale = 0.035; tex.noise_depth = 2
dm = to.modifiers.new('grain', 'DISPLACE'); dm.texture = tex; dm.strength = 0.03; dm.mid_level = 0.5
bpy.ops.object.modifier_apply(modifier='grain')
SHAPES['brush'] = [{'at': list(c), 'r': r} for c, r in BRUSH_BALLS]
TAIL = [(0, 0.42, -0.66), (0, 0.52, -0.96), (0, 0.68, -1.18), (0, 0.98, -1.35)]
TAIL_W = -0.6                                                  # (behind this, the tail bones take the felt)
LEG_X, LEG_TOP, LEG_FOOT = 0.12, (0.6, 0.4), (0.04, 0.55)      # front legs: across; top (y, z); foot (y, z)

# ---------- one felt surface ----------
for o in bpy.context.selected_objects: o.select_set(False)
parts = [body] + [o for o in bpy.data.objects if o.name.startswith(('Shoulder', 'Tail'))]
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.duplicate()
bpy.ops.object.join(); fused = bpy.context.view_layer.objects.active; fused.name = 'Fox Budling felt'
for o in parts: o.hide_render = True; o.hide_set(True)
rm = fused.modifiers.new('fuse', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.009; rm.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier='fuse')
bm = bmesh.new(); bm.from_mesh(fused.data); pcs = pieces_of(bm)
print('FUSED pieces', len(pcs), 'stray verts let go', sum(len(c) for c in pcs[1:]))
bmesh.ops.delete(bm, geom=[v for c in pcs[1:] for v in c], context='VERTS'); bm.to_mesh(fused.data); bm.free()

import numpy as np
ss = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
def ell(P, c, r): return np.sqrt((((P - np.array(c)) / np.array(r)) ** 2).sum(1))
# the carved face: the game pins its own eyes, blush and mouth on, so the draft's carvings are smoothed out
# of the felt, and only there (the nose, the tufts and the ruff keep their shape)
FACE_SMOOTH = ((0.0, 1.28, 0.85), (0.42, 0.24, 0.3))           # the front of the face, eyes and mouth
NOSE = ((0.0, 1.285, 1.0), (0.09, 0.06, 0.1))                    # (kept: the felt paints it)
if not RAW_FACE:
    Pv = np.array([G(fused.matrix_world @ v.co) for v in fused.data.vertices])
    w = ss(1.0, 0.6, ell(Pv, *FACE_SMOOTH)) * ss(0.8, 1.3, ell(Pv, *NOSE)) * ss(0.55, 0.42, np.abs(Pv[:, 0]))
    fg = fused.vertex_groups.new(name='face')
    for i in np.nonzero(w > 0)[0]: fg.add([int(i)], float(w[i]), 'REPLACE')
    sm = fused.modifiers.new('face', 'LAPLACIANSMOOTH'); sm.lambda_factor = 1.2; sm.iterations = 30; sm.vertex_group = 'face'
    sm.use_volume_preserve = True
    bpy.context.view_layer.objects.active = fused; bpy.ops.object.modifier_apply(modifier='face')
    fused.vertex_groups.remove(fused.vertex_groups['face'])
    SHAPES['face_smoothed'] = {'face': FACE_SMOOTH, 'nose_kept': NOSE}
tri = fused.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
dec = fused.modifiers.new('budget', 'DECIMATE'); dec.ratio = min(1.0, 16000 / max(1, len(fused.data.polygons)))   # the hatchlings' 16k
bpy.ops.object.modifier_apply(modifier='budget')
for p in fused.data.polygons: p.use_smooth = True
bm = bmesh.new(); bm.from_mesh(fused.data)
print('FELT pieces', len(pieces_of(bm)), 'open edges', sum(1 for e in bm.edges if not e.is_manifold)); bm.free()

# ---------- where the head and ears are ----------
Pv = np.array([G(fused.matrix_world @ v.co) for v in fused.data.vertices]); nv = len(Pv)
X, Y, Z = Pv[:, 0], Pv[:, 1], Pv[:, 2]
mid = np.abs(X) < 0.06
CROWN = float(Y[mid & (Z > -0.4)].max())                       # the top of the head between the ears
CHIN = float(Y[mid & (Z > 0.55) & (Y > 0.8) & (Y < 1.2)].min())   # the lowest point of the face in front
EAR = {}
for s, n in ((1, 'ear.L'), (-1, 'ear.R')):
    side = s * X > 0.1
    tip = Pv[side][np.argmax(Y[side])]
    base_pts = Pv[side & (np.abs(Y - CROWN) < 0.03) & (s * X > 0.25)]
    base = base_pts.mean(0) if len(base_pts) else np.array([s * 0.45, CROWN, tip[2]])
    EAR[n] = (base, tip)
print('HEAD crown', round(CROWN, 3), 'chin', round(CHIN, 3), 'ears', {n: [b.round(3).tolist(), t.round(3).tolist()] for n, (b, t) in EAR.items()})

# ---------- the rig: the hatchlings' joints, plus front legs ----------
ad = bpy.data.armatures.new('Fox Budling rig'); rig = bpy.data.objects.new('Fox Budling rig', ad); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
for o in bpy.context.selected_objects: o.select_set(False)
rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, a, b, parent=None):
    e = ad.edit_bones.new(name); e.head = B(*a); e.tail = B(*b)
    if parent: e.parent = ad.edit_bones[parent]
    return e
NECK_AT = 0.86                                                 # where the body hands the felt over to the head
HEAD_BASE = (0.0, NECK_AT + 0.08, 0.16)
bone('root', (0, 0.2, -0.08), (0, 0.55, -0.04))
bone('chest', (0, 0.55, 0.0), HEAD_BASE, 'root')
bone('head', HEAD_BASE, (0, CROWN, 0.21), 'chest')
EAR_TILT = 0.45                                                # each ear tilts from this far up, root to tip
for n, (b, t) in EAR.items():
    a = b + (t - b) * EAR_TILT
    bone(n, tuple(a), tuple(t), 'head')
bone('tail1', TAIL[0], TAIL[1], 'root')
bone('tail2', TAIL[1], TAIL[2], 'tail1')
bone('tail3', TAIL[2], TAIL[3], 'tail2')
for s, n in ((1, 'leg.L'), (-1, 'leg.R')): bone(n, (s * LEG_X, *LEG_TOP), (s * LEG_X, *LEG_FOOT), 'chest')
bpy.ops.object.mode_set(mode='OBJECT')
for o in bpy.context.selected_objects: o.select_set(False)
fused.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_NAME')   # one empty group per bone; the weights are set below
fused.modifiers[-1].name = 'rig'
# Weights. Below the neck each bit of the body follows the bones nearest it (by distance to each bone's
# length, falling off steeply), each bone kept to its own part by a soft edge, then smoothed along the felt
# so no part ends sharply. Above, the felt follows the head, and each ear's upper half follows its ear bone,
# rising softly from where the ear tilts. Over the neck the body hands over to the head. (Blender's heat
# weighting finds no solution on this felt.)
names = [b.name for b in ad.bones]; ix = {n: i for i, n in enumerate(names)}
segs = {b.name: (np.array(G(rig.matrix_world @ b.head_local)), np.array(G(rig.matrix_world @ b.tail_local))) for b in ad.bones}
def seg_dist(a, b):
    ab = b - a; t = np.clip(((Pv - a) @ ab) / max(1e-9, ab @ ab), 0, 1)
    return np.linalg.norm(Pv - (a + t[:, None] * ab), axis=1)
leg = lambda s: ss(LEG_TOP[0] + 0.06, LEG_TOP[0] - 0.08, Y) * ss(LEG_TOP[1] - 0.2, LEG_TOP[1] - 0.08, Z) * ss(LEG_X + 0.2, LEG_X + 0.1, np.abs(X)) * ss(-0.02, 0.04, s * X)
tail = ss(TAIL_W + 0.08, TAIL_W - 0.1, Z)
mask = {'root': 1 - tail * 0.7, 'chest': 1 - tail, 'leg.L': leg(1), 'leg.R': leg(-1), 'tail1': tail, 'tail2': tail, 'tail3': tail}
Wb = np.zeros((nv, len(names)))
for n, m in mask.items(): Wb[:, ix[n]] = m / (seg_dist(*segs[n]) + 0.05) ** 4
Wb /= Wb.sum(1, keepdims=True)
E = np.array([e.vertices[:] for e in fused.data.edges]); deg = np.bincount(E.ravel(), minlength=nv)[:, None]
def smooth(W, n):
    for _ in range(n):
        acc = np.zeros_like(W); np.add.at(acc, E[:, 0], W[E[:, 1]]); np.add.at(acc, E[:, 1], W[E[:, 0]])
        W = 0.5 * W + 0.5 * acc / np.maximum(deg, 1)
    return W
Wb = smooth(Wb, SMOOTH)
Wh = np.zeros((nv, len(names)))
for s, n in ((1, 'ear.L'), (-1, 'ear.R')):
    b, t = EAR[n]; ax = t - b; L2 = ax @ ax
    along = ((Pv - b) @ ax) / L2
    Wh[:, ix[n]] = ss(EAR_TILT - 0.25, EAR_TILT + 0.1, along) * ss(0.05, 0.2, s * X) * ss(CROWN - 0.15, CROWN - 0.02, Y)
Wh[:, ix['head']] = 1 - Wh[:, ix['ear.L']] - Wh[:, ix['ear.R']]
Wh = smooth(Wh, 6)
# (the brush rises as high as the neck, far behind it: it stays the tail's)
over = (ss(NECK_AT - 0.06, NECK_AT + 0.12, Y) * ss(-0.62, -0.5, Z))[:, None]
Wt = (1 - over) * Wb + over * Wh
vg = {n: fused.vertex_groups[n] for n in names}
for i in range(nv):
    top = sorted(((Wt[i, j], j) for j in range(len(names))), reverse=True)[:4]
    t = sum(w for w, _ in top)
    for w, j in top:
        if w / t > 0.01: vg[names[j]].add([i], float(w / t), 'REPLACE')

# ---------- the runtime model, written as the hatchlings are ----------
counts = {n: sum(1 for v in fused.data.vertices for g in v.groups if fused.vertex_groups[g.group].name == n and g.weight > 0.05) for n in names}
print('WEIGHTED', counts)
pos_of = {b.name: G(rig.matrix_world @ b.head_local) for b in ad.bones}
parent_of = {b.name: (b.parent.name if b.parent else None) for b in ad.bones}
me = fused.data; me.calc_loop_triangles()
gidx = {g.index: g.name for g in fused.vertex_groups}
P, N, J, W = [], [], [], []
for v in me.vertices:
    p = G(fused.matrix_world @ v.co); n = G((fused.matrix_world.to_3x3() @ v.normal).normalized())
    ws = sorted(((g.weight, names.index(gidx[g.group])) for g in v.groups if gidx[g.group] in names and g.weight > 0), reverse=True)[:4]
    if not ws: ws = [(1.0, names.index('root'))]
    t = sum(w for w, _ in ws); ws = [(w / t, j) for w, j in ws] + [(0.0, 0)] * (4 - len(ws))
    P.append(p); N.append(n); J.append([j for _, j in ws]); W.append([w for w, _ in ws])
I = [i for t in me.loop_triangles for i in t.vertices]
def pad(b, k=4, fill=b'\0'): return b + fill * ((k - len(b) % k) % k)
blobs, views, accs = [], [], []
def add(data, fmt, count, kind, ctype, target=None, mm=False):
    raw = pad(struct.pack('<' + fmt * count, *data)) if count else b''
    off = sum(len(b) for b in blobs); blobs.append(raw)
    view = {'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)}
    if target: view['target'] = target
    views.append(view)
    acc = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': count // {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[kind], 'type': kind}
    if mm:
        k = 3; cols = [data[i::k] for i in range(k)]; acc['min'] = [min(c) for c in cols]; acc['max'] = [max(c) for c in cols]
    accs.append(acc); return len(accs) - 1
flat = lambda L: [x for row in L for x in row]
a_pos = add(flat(P), 'f', len(P) * 3, 'VEC3', 5126, 34962, True)
a_nrm = add(flat(N), 'f', len(N) * 3, 'VEC3', 5126, 34962)
a_jnt = add(flat(J), 'H', len(J) * 4, 'VEC4', 5123, 34962)
a_wgt = add(flat(W), 'f', len(W) * 4, 'VEC4', 5126, 34962)
a_idx = add(I, 'I' if len(P) > 65535 else 'H', len(I), 'SCALAR', 5125 if len(P) > 65535 else 5123, 34963)
ibm = []
for n in names:
    x, y, z = pos_of[n]; ibm += [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1]
a_ibm = add(ibm, 'f', len(ibm), 'MAT4', 5126)
nodes = [{'name': 'budling_armature', 'children': []}]
for n in names:
    p = pos_of[n]; q = pos_of[parent_of[n]] if parent_of[n] else (0, 0, 0)
    nodes.append({'name': n, 'translation': [round(p[k] - q[k], 6) for k in range(3)]})
for i, n in enumerate(names):
    if parent_of[n]: nodes[names.index(parent_of[n]) + 1].setdefault('children', []).append(i + 1)
    else: nodes[0]['children'].append(i + 1)
nodes.append({'name': 'Fox Budling', 'mesh': 0, 'skin': 0})
binary = b''.join(blobs)
doc = {'asset': {'version': '2.0', 'generator': 'Where Stars Hatch build_budling.py'}, 'scene': 0, 'scenes': [{'nodes': [0, len(nodes) - 1]}], 'nodes': nodes,
       'meshes': [{'name': 'Fox Budling', 'primitives': [{'attributes': {'POSITION': a_pos, 'NORMAL': a_nrm, 'JOINTS_0': a_jnt, 'WEIGHTS_0': a_wgt}, 'indices': a_idx}]}],
       'skins': [{'joints': list(range(1, len(names) + 1)), 'inverseBindMatrices': a_ibm, 'skeleton': 0}],
       'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(binary)}]}
js = pad(json.dumps(doc, separators=(',', ':')).encode(), 4, b' ')
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binary)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(binary), 0x004E4942) + binary
open(os.path.join(OUT, 'budling-fox.glb'), 'wb').write(glb)

# ---------- what the game needs to know ----------
lo = [min(p[k] for p in P) for k in range(3)]; hi = [max(p[k] for p in P) for k in range(3)]
report = {'triangles': len(I) // 3, 'vertices': len(P), 'bounds': {'min': lo, 'max': hi}, 'weighted': counts,
          'joints': {n: {'at': [round(x, 4) for x in pos_of[n]], 'parent': parent_of[n]} for n in names},
          'head': {'from': 'meshy 01a25a05 (CH-34), mirrored', 'crown': round(CROWN, 4), 'chin': round(CHIN, 4),
                   'ears': {n: {'base': [round(float(x), 4) for x in b], 'tip': [round(float(x), 4) for x in t]} for n, (b, t) in EAR.items()}},
          'body': SHAPES}
json.dump(report, open(os.path.join(OUT, 'budling-fox.json'), 'w'), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'budling-fox.blend'), compress=True)
print('BUDLING', json.dumps({k: report[k] for k in ('triangles', 'vertices', 'bounds', 'head')}))
