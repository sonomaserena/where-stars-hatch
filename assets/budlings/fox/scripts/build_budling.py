# The Fox Budling (CH-34), built in Blender: the fox hatchling's own head, so its face cannot drift, on a
# grown body.
#
#   blender -b --factory-startup -P build_budling.py -- <hatchling-fox.glb> <meshy body.glb> <out dir> [--body=soft] [--tail=draft]
#
# The grown body is the Meshy draft (task 01a25a05, made from the four CH-34 views) cut away below the neck,
# with the wing buds it fused to the shoulders taken off: the game grows its own buds in each person's colour.
# The draft's tail is a round puff, so it goes too, and a fox's brush is laid in its place: the hatchling's
# brush, grown into CH-34's plume. --tail=draft keeps the puff; --body=soft builds the whole body from soft
# shapes instead (both are comparisons kept in the pilot record).
#
# Writes budling-fox.blend (the editable master: the head, the body, the fused felt and the rig),
# budling-fox.glb (the runtime model, in the hatchlings' own form: one skinned mesh, joints with no turn of
# their own, so the game moves them along plain axes) and budling-fox.json (sizes, joints, and the numbers
# the game's family table takes). Deterministic: the same inputs give the same file.
#
# Coordinates below are the game's (glTF): x to the fox's left, y up, z forward; the floor is y = 0, and the
# hatchling's head keeps its own size (its whole mesh is 1.9 units tall). Blender is z-up, so B() turns them.
import bpy, bmesh, sys, json, math, struct, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
opts = [a for a in argv if a.startswith('--')]; argv = [a for a in argv if not a.startswith('--')]
SRC, BODY_SRC, OUT = argv
SOFT = '--body=soft' in opts
BRUSH = not SOFT and '--tail=draft' not in opts
os.makedirs(OUT, exist_ok=True)
B = lambda x, y, z: Vector((x, -z, y))           # game -> Blender
G = lambda p: (p[0], p[2], -p[1])                # Blender -> game

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def components(bm):
    bm.verts.ensure_lookup_table(); seen, n = set(), 0
    for v in bm.verts:
        if v.index in seen: continue
        n += 1; st = [v]; seen.add(v.index)
        while st:
            x = st.pop()
            for e in x.link_edges:
                w = e.other_vert(x)
                if w.index not in seen: seen.add(w.index); st.append(w)
    return n

def sealed(bm, what):
    """Glue the mesh along its texture seams (glTF splits a vertex wherever its UVs do), then report it."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.verts.ensure_lookup_table()
    print('SEALED', what, 'verts', len(bm.verts), 'open edges', sum(1 for e in bm.edges if not e.is_manifold))

# ---------- the hatchling's head, ears grown a little ----------
bpy.ops.import_scene.gltf(filepath=SRC)
arm0 = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
src = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))   # (the importer also adds a little bone-shape sphere)
EARS = {'joint_12': 'joint_13', 'joint_13': 'joint_13', 'joint_14': 'joint_15', 'joint_15': 'joint_15'}   # ear bone -> its root
joint = {b.name: arm0.matrix_world @ b.head_local for b in arm0.data.bones}
gi = {g.index: g.name for g in src.vertex_groups}
weights = [{gi[g.group]: g.weight for g in v.groups} for v in src.data.vertices]
bm = bmesh.new(); bm.from_mesh(src.data); bm.transform(src.matrix_world); bm.verts.ensure_lookup_table()
EAR_GROW = 1.15
EAR_FELT = []   # (where, how much follows its left ear tip, its right): the hatchling's own ear weights
for v in bm.verts:
    w = weights[v.index]
    for n, root in EARS.items():   # each ear grows from its root, as much as the ear's felt follows that bone
        if w.get(n, 0) > 0: v.co = v.co + (v.co - joint[root]) * (EAR_GROW - 1) * w[n]
    EAR_FELT.append((G(v.co), w.get('joint_12', 0), w.get('joint_14', 0)))
sealed(bm, 'hatchling')
# The head, cut level across the hatchling's neck, where it is narrowest (just under the chin); the tip of
# its tail, which curls up behind that high, is let go.
NECK_Y = -0.30
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=B(0, NECK_Y, 0), plane_no=B(0, 1, 0), clear_inner=True)
bm.verts.ensure_lookup_table()
seen, pieces = set(), []
for v in bm.verts:
    if v.index in seen: continue
    st, comp = [v], []; seen.add(v.index)
    while st:
        x = st.pop(); comp.append(x)
        for e in x.link_edges:
            w = e.other_vert(x)
            if w.index not in seen: seen.add(w.index); st.append(w)
    pieces.append(comp)
pieces.sort(key=len, reverse=True)
bmesh.ops.delete(bm, geom=[v for c in pieces[1:] for v in c], context='VERTS')
ring = [v for v in bm.verts if any(e.is_boundary for e in v.link_edges) and abs(G(v.co)[1] - NECK_Y) < 1e-4]
ring_c = [sum(G(v.co)[k] for v in ring) / len(ring) for k in range(3)]
RING = [G(v.co) for v in ring]
bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
bmesh.ops.triangulate(bm, faces=bm.faces)
print('HEAD let go', len(pieces) - 1, 'pieces; open edges', sum(1 for e in bm.edges if not e.is_manifold), 'neck ring at', [round(x, 3) for x in ring_c])
head_lo = min(G(v.co)[1] for v in bm.verts if G(v.co)[2] > 0.2); head_hi = max(G(v.co)[1] for v in bm.verts)   # (the chin: the lowest point in front)

# The head keeps its size; the body grows. Its neck sits a little down inside the body's shoulders, centred.
S_HEAD, NECK_AT = 1.0, 0.82
NECK = (0.0, 0.16)                               # where the neck's middle is, across and front to back
# (only lifted and set back, never moved sideways: the face stays where the hatchling's was across, so the
# game finds it from the hatchling's own numbers, lifted by T)
T = (0.0, NECK_AT - NECK_Y * S_HEAD, NECK[1] - ring_c[2] * S_HEAD)
moved = lambda g: (g[0] * S_HEAD + T[0], g[1] * S_HEAD + T[1], g[2] * S_HEAD + T[2])
CHIN = moved((0, head_lo, 0))[1]
for v in bm.verts: v.co = B(*moved(G(v.co)))
RING = [moved(p) for p in RING]
ring_lo = [min(p[k] for p in RING) for k in range(3)]; ring_hi = [max(p[k] for p in RING) for k in range(3)]
print('RING moved', [round(x, 3) for x in ring_lo], [round(x, 3) for x in ring_hi], 'chin', round(CHIN, 3))
head_mesh = bpy.data.meshes.new('head'); bm.to_mesh(head_mesh); bm.free()
head = bpy.data.objects.new('Head (from the hatchling)', head_mesh); sc.collection.objects.link(head)
H = lambda name: moved(G(joint[name]))           # a hatchling joint, where it is now
ear_tip = {root: moved(G(joint[tip] + (joint[tip] - joint[root]) * (EAR_GROW - 1))) for root, tip in (('joint_13', 'joint_12'), ('joint_15', 'joint_14'))}
for o in [o for o in bpy.data.objects if o is not head]: bpy.data.objects.remove(o)

# ---------- the grown body ----------
SHAPES = []
if not SOFT:
    # The Meshy draft, scaled so its neck fits this head, floor at 0; everything above the neck goes, and so
    # do the two buds it grew at the shoulders (they stand out behind the cheeks, above the back).
    S_BODY, CUT = 1.08, 0.96
    SMOOTH = 48                                                   # passes of smoothing the body's weights
    DOME_FROM, DOME = 0.6, ((0, 0.6, 0.18), (0.6, 0.36, 0.68))   # from this height up, the body keeps inside this egg
    TAIL_Z = -0.44                                                # (behind this, the tail)
    TAIL_W = TAIL_Z                                               # (and behind this, the tail bones take the felt)
    TAIL_CUT = -0.47                                              # (and behind this, the draft's puff, when the brush replaces it)
    BUD, BUD_R = (0.48, 0.78, -0.08), (0.24, 0.2, 0.28)      # the draft's own buds, on its shoulder blades
    SHOULDER = ((0.2, 0.7, 0.02), (0.24, 0.2, 0.3))               # and the smooth shoulder laid back under each
    bpy.ops.import_scene.gltf(filepath=BODY_SRC)
    mo = max((o for o in bpy.data.objects if o.type == 'MESH' and o is not head), key=lambda o: len(o.data.vertices))
    bm = bmesh.new(); bm.from_mesh(mo.data); bm.transform(mo.matrix_world)
    sealed(bm, 'meshy body')
    z0 = min(v.co.z for v in bm.verts)
    for v in bm.verts: v.co = B(v.co.x * S_BODY, (v.co.z - z0) * S_BODY, -v.co.y * S_BODY)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    body_mesh = bpy.data.meshes.new('body'); bm.to_mesh(body_mesh); bm.free()
    body = bpy.data.objects.new('Body (from the Meshy draft)', body_mesh); sc.collection.objects.link(body)
    # cut cleanly (a boolean keeps the felt closed, which the fusing needs): a block above the neck, and a
    # soft egg round each shoulder bud
    BUDS = [((s * BUD[0], BUD[1], BUD[2]), BUD_R) for s in (1, -1)] if BUD else []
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
        pts = [G(target.matrix_world @ v.co) for v in target.data.vertices]
        print('CUT', target.name, len(pts), 'y', round(min(p[1] for p in pts), 3), round(max(p[1] for p in pts), 3))
    # Above the shoulders the draft is its own head, so the body's top is shaped anew: a dome rising into the
    # head's neck. Everything above DOME_FROM and outside the dome goes, except behind, where the tail curls up.
    lo, hi = DOME_FROM, 3.0
    block = shape((0, (lo + hi) / 2, (TAIL_Z + 2) / 2), (2, (hi - lo) / 2, (2 - TAIL_Z) / 2), False)
    cut(block, shape(*DOME, True))
    for c, r in BUDS: cut(block, shape(c, r, True), 'UNION')   # (one cut through the body: the draft takes it better)
    if BRUSH:   # and everything behind the rump, which is the puff
        cut(block, shape((0, 1.0, (TAIL_CUT - 3) / 2), (2, 2.5, (TAIL_CUT + 3) / 2), False), 'UNION')
    cut(body, block)
    for sd in (1, -1):
        o = shape((sd * SHOULDER[0][0], SHOULDER[0][1], SHOULDER[0][2]), SHOULDER[1], True); o.name = 'Shoulder'
    bm = bmesh.new(); bm.from_mesh(body.data)
    print('BODY closed: open edges', sum(1 for e in bm.edges if not e.is_manifold), 'pieces', components(bm)); bm.free()
    for o in [o for o in bpy.data.objects if o not in (head, body) and not o.name.startswith('Shoulder')]: bpy.data.objects.remove(o)
    SHAPES = {'body': 'meshy 01a25a05', 'scale': S_BODY, 'dome_from': DOME_FROM, 'dome': DOME, 'buds_removed': BUDS, 'shoulders': SHOULDER}
    TAIL = [(0, 0.22, -0.4), (0, 0.24, -0.76), (0, 0.5, -0.9), (0, 0.8, -0.7)]
    if BRUSH:
        # The brush: a plume that rests on the floor behind the rump, swells, and lifts to a point, as in CH-34's
        # side view. Soft balls along its line, then the felt's grain pressed into it, so it is the same cloth.
        # (a broad root, as wide as the haunches it leaves, so the cut never shows; then balls, tapering to a point)
        # (seen from behind it is narrower than it is tall, and stays below the shoulders, where the buds come up)
        BRUSH_BALLS = [((0, 0.39, -0.52), (0.42, 0.34, 0.22))] + [(c, (r * 0.76, r, r)) for c, r in (
                       ((0, 0.43, -0.76), 0.34), ((0, 0.49, -0.98), 0.35), ((0, 0.62, -1.16), 0.3), ((0, 0.77, -1.28), 0.22),
                       ((0, 0.9, -1.34), 0.14), ((0, 0.99, -1.36), 0.07))]
        tb = bpy.data.metaballs.new('brush'); tb.resolution = 0.008; tb.render_resolution = 0.008; tb.threshold = 0.6
        to = bpy.data.objects.new('Tail (brush)', tb); sc.collection.objects.link(to)
        for c, r in BRUSH_BALLS:
            if isinstance(r, tuple):
                e = tb.elements.new(type='ELLIPSOID'); e.radius = 1 / 0.575; e.size_x, e.size_y, e.size_z = r[0], r[2], r[1]
            else:
                e = tb.elements.new(type='BALL'); e.radius = r / 0.575
            e.co = B(*c); e.stiffness = 2.0
        for o in bpy.context.selected_objects: o.select_set(False)
        bpy.context.view_layer.objects.active = to; to.select_set(True)
        bpy.ops.object.convert(target='MESH'); to = bpy.context.view_layer.objects.active; to.name = 'Tail (brush)'
        tex = bpy.data.textures.new('felt grain', 'CLOUDS'); tex.noise_scale = 0.035; tex.noise_depth = 2
        dm = to.modifiers.new('grain', 'DISPLACE'); dm.texture = tex; dm.strength = 0.03; dm.mid_level = 0.5
        bpy.ops.object.modifier_apply(modifier='grain')
        SHAPES['brush'] = [{'at': list(c), 'r': r} for c, r in BRUSH_BALLS]
        # (it swings from behind its broad root, which stays with the rump as a fox's does)
        TAIL = [(0, 0.42, -0.66), (0, 0.52, -0.96), (0, 0.68, -1.18), (0, 0.98, -1.35)]
        TAIL_W = -0.6
    LEG_X, LEG_TOP, LEG_FOOT = 0.12, (0.6, 0.4), (0.04, 0.55)    # front legs: across; top (y, z); foot (y, z)
else:
    mb = bpy.data.metaballs.new('body'); mb.resolution = 0.016; mb.render_resolution = 0.016; mb.threshold = 0.6
    body = bpy.data.objects.new('Body (soft shapes)', mb); sc.collection.objects.link(body)
    K = 1 / 0.575   # an element of radius K reaches 1 unit at this threshold
    def part(kind, c, r):
        SHAPES.append({'kind': kind, 'at': list(c), 'size': list(r) if isinstance(r, (list, tuple)) else r})
        e = mb.elements.new(type='ELLIPSOID' if kind == 'ell' else 'BALL'); e.co = B(*c); e.stiffness = 2.0
        if kind == 'ell': e.radius = K; e.size_x, e.size_y, e.size_z = r[0], r[2], r[1]
        else: e.radius = r * K
    part('ell', (0, 0.62, -0.04), (0.44, 0.5, 0.4)); part('ell', (0, 0.34, -0.08), (0.52, 0.32, 0.46)); part('ell', (0, 0.98, 0.1), (0.3, 0.2, 0.28))
    for s in (1, -1):
        part('ell', (s * 0.38, 0.27, -0.14), (0.23, 0.26, 0.34)); part('ell', (s * 0.33, 0.065, 0.22), (0.12, 0.07, 0.18))
        part('ell', (s * 0.17, 0.43, 0.27), (0.105, 0.33, 0.11)); part('ell', (s * 0.17, 0.065, 0.34), (0.12, 0.07, 0.145)); part('ball', (s * 0.15, 0.84, 0.25), 0.15)
    for c, r in (((0, 0.9, 0.27), 0.18), ((0, 0.74, 0.31), 0.14), ((0, 0.62, 0.31), 0.09)): part('ball', c, r)
    for c, r in (((-0.05, 0.26, -0.44), 0.15), ((-0.13, 0.3, -0.64), 0.21), ((-0.22, 0.4, -0.84), 0.28), ((-0.29, 0.6, -0.96), 0.32), ((-0.31, 0.86, -0.96), 0.3), ((-0.27, 1.07, -0.86), 0.24), ((-0.21, 1.2, -0.74), 0.15)): part('ball', c, r)
    bpy.context.view_layer.objects.active = body; body.select_set(True)
    bpy.ops.object.convert(target='MESH'); body = bpy.context.view_layer.objects.active
    TAIL = [(-0.05, 0.26, -0.44), (-0.22, 0.4, -0.84), (-0.31, 0.86, -0.96), (-0.21, 1.2, -0.74)]
    LEG_X, LEG_TOP, LEG_FOOT = 0.17, (0.8, 0.26), (0.08, 0.33)
    TAIL_Z = TAIL_W = -0.3
    SMOOTH = 24

# ---------- one felt surface ----------
for o in bpy.context.selected_objects: o.select_set(False)
extra = [o for o in bpy.data.objects if o.name.startswith(('Shoulder', 'Tail'))]
for o in [body, head] + extra: o.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.duplicate()
bpy.ops.object.join(); fused = bpy.context.view_layer.objects.active; fused.name = 'Fox Budling felt'
for o in [body, head] + extra: o.hide_render = True; o.hide_set(True)
rm = fused.modifiers.new('fuse', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.009; rm.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier='fuse')
bm = bmesh.new(); bm.from_mesh(fused.data); bm.verts.ensure_lookup_table()
seen, pieces = set(), []
for v in bm.verts:
    if v.index in seen: continue
    st, comp = [v], []; seen.add(v.index)
    while st:
        x = st.pop(); comp.append(x)
        for e in x.link_edges:
            w = e.other_vert(x)
            if w.index not in seen: seen.add(w.index); st.append(w)
    pieces.append(comp)
pieces.sort(key=len, reverse=True)
print('FUSED pieces', len(pieces), 'stray verts let go', sum(len(c) for c in pieces[1:]))
bmesh.ops.delete(bm, geom=[v for c in pieces[1:] for v in c], context='VERTS'); bm.to_mesh(fused.data); bm.free()
# soften the seam where the head meets the neck, and nowhere else (the face keeps its stitches)
seam = fused.vertex_groups.new(name='seam')
for v in fused.data.vertices:
    y = G(fused.matrix_world @ v.co)[1]
    w = max(0.0, 1 - abs(y - (NECK_AT + 0.06)) / 0.1)
    if w > 0: seam.add([v.index], w, 'REPLACE')
sm = fused.modifiers.new('seam', 'SMOOTH'); sm.factor = 0.6; sm.iterations = 8; sm.vertex_group = 'seam'
bpy.ops.object.modifier_apply(modifier='seam')
tri = fused.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
dec = fused.modifiers.new('budget', 'DECIMATE'); dec.ratio = min(1.0, 16000 / max(1, len(fused.data.polygons)))   # the hatchlings' 16k
bpy.ops.object.modifier_apply(modifier='budget')
for p in fused.data.polygons: p.use_smooth = True
bm = bmesh.new(); bm.from_mesh(fused.data)
print('FELT pieces', components(bm), 'open edges', sum(1 for e in bm.edges if not e.is_manifold)); bm.free()

# ---------- the rig: the hatchlings' joints, plus front legs ----------
ad = bpy.data.armatures.new('Fox Budling rig'); rig = bpy.data.objects.new('Fox Budling rig', ad); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
for o in bpy.context.selected_objects: o.select_set(False)
rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, a, b, parent=None):
    e = ad.edit_bones.new(name); e.head = B(*a); e.tail = B(*b)
    if parent: e.parent = ad.edit_bones[parent]
    return e
HEAD_BASE = (NECK[0], CHIN + 0.08, NECK[1])
bone('root', (0, 0.2, -0.08), (0, 0.55, -0.04))
bone('chest', (0, 0.55, 0.0), HEAD_BASE, 'root')
bone('head', HEAD_BASE, (NECK[0], head_hi * S_HEAD + T[1] - 0.5, NECK[1] + 0.05), 'chest')
# each ear tilts from halfway up, where the hatchling's own ear tips turn (joint_12 on its left, +x; joint_14)
for n, root in (('ear.L', 'joint_13'), ('ear.R', 'joint_15')):
    a = ear_tip[root]; d = [a[k] - H(root)[k] for k in range(3)]; L = math.sqrt(sum(x * x for x in d))
    bone(n, a, [a[k] + d[k] / L * 0.3 for k in range(3)], 'head')
bone('tail1', TAIL[0], TAIL[1], 'root')
bone('tail2', TAIL[1], TAIL[2], 'tail1')
bone('tail3', TAIL[2], TAIL[3], 'tail2')
for s, n in ((1, 'leg.L'), (-1, 'leg.R')): bone(n, (s * LEG_X, *LEG_TOP), (s * LEG_X, *LEG_FOOT), 'chest')
bpy.ops.object.mode_set(mode='OBJECT')
for o in bpy.context.selected_objects: o.select_set(False)
fused.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_NAME')   # one empty group per bone; the weights are set below
fused.modifiers[-1].name = 'rig'
# Weights, in three parts. Above the neck the felt is the hatchling's own head: it follows the head, and its
# ear tips follow the ears as much as they followed the hatchling's ear tips (copied from the nearest of its
# old points). Below, each bit of the body follows the bones nearest it (by distance to each bone's length,
# falling off steeply), each bone kept to its own part by a soft edge, and then the weights are smoothed
# along the felt so no part ends sharply. Between, over the neck, the body hands over to the head.
# (Blender's heat weighting finds no solution on this felt.)
import numpy as np
from mathutils import kdtree
names = [b.name for b in ad.bones]; ix = {n: i for i, n in enumerate(names)}
segs = {b.name: (np.array(G(rig.matrix_world @ b.head_local)), np.array(G(rig.matrix_world @ b.tail_local))) for b in ad.bones}
Pv = np.array([G(fused.matrix_world @ v.co) for v in fused.data.vertices]); nv = len(Pv)
ss = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
X, Y, Z = Pv[:, 0], Pv[:, 1], Pv[:, 2]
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
for _ in range(SMOOTH):
    acc = np.zeros_like(Wb); np.add.at(acc, E[:, 0], Wb[E[:, 1]]); np.add.at(acc, E[:, 1], Wb[E[:, 0]])
    Wb = 0.5 * Wb + 0.5 * acc / np.maximum(deg, 1)
kd = kdtree.KDTree(len(EAR_FELT))
for i, (g, _, _) in enumerate(EAR_FELT): kd.insert(moved(g), i)
kd.balance()
Wh = np.zeros((nv, len(names)))
for i in range(nv):
    near = kd.find_n(Pv[i], 4); k = sum(1 / (d + 1e-4) for _, _, d in near)
    l = sum(EAR_FELT[j][1] / (d + 1e-4) for _, j, d in near) / k; r = sum(EAR_FELT[j][2] / (d + 1e-4) for _, j, d in near) / k
    Wh[i, ix['ear.L']] = l; Wh[i, ix['ear.R']] = r; Wh[i, ix['head']] = max(0.0, 1 - l - r)
# (the brush rises as high as the neck, far behind it: it stays the tail's)
over = (ss(NECK_AT - 0.04, NECK_AT + 0.14, Y) * ss(-0.62, -0.5, Z))[:, None]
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
          'head': {'from': 'hatchling-fox.glb', 'scale': S_HEAD, 'offset': [round(x, 4) for x in T], 'ears': EAR_GROW, 'hatchling_head_y': [head_lo, head_hi]},
          'body': SHAPES}
json.dump(report, open(os.path.join(OUT, 'budling-fox.json'), 'w'), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'budling-fox.blend'), compress=True)
print('BUDLING', json.dumps({k: report[k] for k in ('triangles', 'vertices', 'bounds', 'head')}))
