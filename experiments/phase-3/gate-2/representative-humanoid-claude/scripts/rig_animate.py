# Where Stars Hatch P3-03F-C - stage 2: original rig, weights, facial shape keys, Idle/Greeting/Walk.
# usage: blender -b odu_appearance.blend --python rig_animate.py -- <outdir>
import bpy, bmesh, math, json, os, sys
import numpy as np
from mathutils import Vector, Matrix

ARGV = sys.argv[sys.argv.index("--") + 1:]
OUT = os.path.abspath(ARGV[0]); HERE = os.path.dirname(os.path.abspath(__file__))
sc = bpy.context.scene
P = json.loads(sc["wsh_params"])
HC = Vector(P["head_center"])
FPS = 24; sc.render.fps = FPS
R = {"rig": {"fps": FPS, "transition_blend_frames": 6, "transition_blend_s": 0.25}}
body = bpy.data.objects["Odu_Body"]; pull = bpy.data.objects["Odu_Pullover"]; star = bpy.data.objects["Odu_FeltStar"]
col = bpy.data.collections["Character"]

# ---------------------------------------------------------------- armature
arm_d = bpy.data.armatures.new("Odu_Rig"); arm = bpy.data.objects.new("Odu_Rig", arm_d); col.objects.link(arm)
bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_d.edit_bones
FWD = Vector((0, -1, 0)); UP = Vector((0, 0, 1))
def bone(name, h, t, parent=None, zaxis=FWD, connect=False):
    b = eb.new(name); b.head = Vector(h); b.tail = Vector(t); b.align_roll(zaxis)
    if parent: b.parent = eb[parent]; b.use_connect = connect
    return b
bone("root", (0, 0, 0), (0, 0, 0.12))
bone("hips", (0, 0, 0.50), (0, 0, 0.60), "root")
bone("spine", (0, 0, 0.60), (0, 0, 0.72), "hips", connect=True)
bone("chest", (0, 0, 0.72), (0, 0, 0.86), "spine", connect=True)
bone("neck", (0, 0, 0.86), (0, 0, 0.94), "chest", connect=True)
bone("head", (0, 0, 0.94), (0, 0, 1.25), "neck", connect=True)
for side, s in (("L", 1), ("R", -1)):
    A = P["arm"][side]; Lg = P["leg"][side]
    S, E, W, d = (Vector(A[k]) for k in ("shoulder", "elbow", "wrist", "dir"))
    ec = Vector(P["eye_centers"][side])
    bone(f"eye.{side}", ec, ec + Vector((0, -0.04, 0)), "head", zaxis=UP)
    bone(f"shoulder.{side}", (s * 0.05, 0, 0.82), S, "chest")
    bone(f"upper_arm.{side}", S, E, f"shoulder.{side}", connect=True)
    bone(f"forearm.{side}", E, W, f"upper_arm.{side}", connect=True)
    bone(f"hand.{side}", W, W + d * 0.085, f"forearm.{side}", connect=True)
    hp, kn, an = (Vector(Lg[k]) for k in ("hip", "knee", "ankle"))
    bone(f"thigh.{side}", hp, kn, "hips")
    bone(f"shin.{side}", kn, an, f"thigh.{side}", connect=True)
    bone(f"foot.{side}", an, an + Vector((0, -0.11, -0.05)), f"shin.{side}", zaxis=UP)
REST = {b.name: (b.head.copy(), b.tail.copy()) for b in eb}
bpy.ops.object.mode_set(mode='OBJECT')
for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'

# ---------------------------------------------------------------- deterministic proximity skin weights (shared by body and garment)
RAD = {"hips": 0.17, "spine": 0.18, "chest": 0.17, "neck": 0.075, "head": 0.20}
for side in ("L", "R"):
    RAD.update({f"shoulder.{side}": 0.08, f"upper_arm.{side}": 0.056, f"forearm.{side}": 0.048, f"hand.{side}": 0.042,
                f"thigh.{side}": 0.075, f"shin.{side}": 0.058, f"foot.{side}": 0.05})
DEF = list(RAD.keys()); POWER = 6
R["weights"] = {"method": "normalised inverse distance to bone segments, distance divided by limb radius, power 6, top 4; head region rigid above neck blend",
                "bone_radius_m": RAD, "power": POWER}
def seg_dist(X, a, b):
    a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(((X - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(X - (a + t[:, None] * ab), axis=1)
def skin(obj, rigid_head=True):
    X = np.array([obj.matrix_world @ v.co for v in obj.data.vertices])
    Wt = np.zeros((len(X), len(DEF)))
    for j, n in enumerate(DEF):
        h, t = REST[n]; Wt[:, j] = (np.maximum(seg_dist(X, h, t), 1e-4) / RAD[n]) ** -POWER
    # keep limbs from leaking across the body midline / between legs
    for j, n in enumerate(DEF):
        if n.endswith(".L"): Wt[X[:, 0] < -0.02, j] = 0
        if n.endswith(".R"): Wt[X[:, 0] > 0.02, j] = 0
        if n.startswith(("thigh", "shin", "foot")): Wt[X[:, 2] > 0.62, j] = 0
        if n.startswith(("upper_arm", "forearm", "hand", "shoulder")): Wt[X[:, 2] < 0.40, j] = 0
    if rigid_head:
        rel = X - np.array(HC); hz = X[:, 2]
        t = np.clip((hz - 0.905) / 0.05, 0, 1); t = t * t * (3 - 2 * t)
        near = np.linalg.norm(rel, axis=1) < 0.30
        hj = DEF.index("head"); nj = DEF.index("neck")
        for i in np.where(near & (t > 0))[0]:
            Wt[i] = Wt[i] / Wt[i].sum() * (1 - t[i]); Wt[i, hj] += t[i]
    Wt /= Wt.sum(1, keepdims=True)
    top = np.argsort(-Wt, axis=1)[:, :4]
    groups = {n: obj.vertex_groups.new(name=n) for n in DEF}
    for i in range(len(X)):
        ws = Wt[i, top[i]]; ws = ws / ws.sum()
        for j, w in zip(top[i], ws):
            if w > 0.002: groups[DEF[j]].add([i], float(w), 'REPLACE')
    m = obj.modifiers.new("Odu_Rig", 'ARMATURE'); m.object = arm
    obj.parent = arm
for o in (body, pull, star): skin(o)

def bone_parent(o, bname):
    mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bname
    bpy.context.view_layer.update(); o.matrix_world = mw
for o in col.objects:
    if o.name.startswith("Odu_Eye_"): bone_parent(o, "eye." + o.name[-1])
    if o.name.startswith(("Odu_Lashes_", "Odu_Hair")): bone_parent(o, "head")

# ---------------------------------------------------------------- facial shape keys (relaxed basis, smile, brow raise)
def g2(dx, dz, sx, sz): return math.exp(-(dx / sx) ** 2 - (dz / sz) ** 2)
body.shape_key_add(name="Basis", from_mix=False)
smile = body.shape_key_add(name="Smile", from_mix=False); brow = body.shape_key_add(name="BrowRaise", from_mix=False)
for i, v in enumerate(body.data.vertices):
    q = v.co - HC
    if q.length > 0.26 or q.y > -0.02: continue
    fr = min(1.0, max(0.0, (-q.y - 0.03) / 0.08))
    dv = Vector()
    for s in (-1, 1):
        dv += Vector((s * 0.0035, -0.001, 0.0065)) * g2(q.x - s * 0.037, q.z + 0.073, 0.016, 0.012)   # corners up/out
        dv += Vector((s * 0.0015, -0.0035, 0.0055)) * g2(q.x - s * 0.098, q.z + 0.050, 0.040, 0.032)  # cheeks lift
        dv += Vector((0, -0.0008, 0.0035)) * g2(q.x - s * 0.078, q.z + 0.043, 0.030, 0.009)            # lower lids rise
    dv += Vector((0, 0.0012, -0.0022)) * g2(q.x, q.z + 0.092, 0.022, 0.010)                            # lower lip eases
    smile.data[i].co = v.co + dv * fr
    db = Vector()
    for s in (-1, 1):
        db += Vector((0, -0.0008, 0.0075)) * g2(q.x - s * 0.082, q.z - 0.063, 0.040, 0.022)
    brow.data[i].co = v.co + db * fr
R["shape_keys"] = ["Basis", "Smile", "BrowRaise"]

# ---------------------------------------------------------------- actions
D = math.radians
def new_action(name):
    a = bpy.data.actions.new(name); a.use_fake_user = True; return a
def key(act, bname, path, idx, frames_vals):
    dp = f'pose.bones["{bname}"].{path}'
    fc = act.fcurves.find(dp, index=idx) or act.fcurves.new(dp, index=idx, action_group=bname)
    for f, val in frames_vals:
        k = fc.keyframe_points.insert(f, val); k.interpolation = 'BEZIER'
def rot(act, b, axis, fv, deg=True): key(act, b, "rotation_euler", "XYZ".index(axis), [(f, D(v) if deg else v) for f, v in fv])
def loc(act, b, axis, fv): key(act, b, "location", "XYZ".index(axis), fv)
ARM_SIGN = {"L": 1, "R": -1}   # +Z on the left arm abducts; mirrored on the right

idle = new_action("Idle")
for b in ("chest",): rot(idle, b, "X", [(1, 0), (19, -2.2), (37, 0), (55, -2.2), (73, 0)])
loc(idle, "hips", "X", [(1, 0), (19, 0.006), (37, 0), (55, -0.006), (73, 0)])
loc(idle, "hips", "Z", [(1, 0), (19, -0.003), (37, 0), (55, -0.003), (73, 0)])
for sd in ("L", "R"):
    rot(idle, f"thigh.{sd}", "Z", [(1, 0), (19, -0.006 / 0.39), (37, 0), (55, 0.006 / 0.39), (73, 0)], deg=False)
    rot(idle, f"upper_arm.{sd}", "Z", [(1, 0), (19, 2 * ARM_SIGN[sd]), (37, 0), (55, 2 * ARM_SIGN[sd]), (73, 0)])
    rot(idle, f"forearm.{sd}", "X", [(1, 8), (37, 10), (73, 8)])
rot(idle, "spine", "Y", [(1, 0), (19, -1.5), (37, 0), (55, 1.5), (73, 0)])
rot(idle, "head", "Z", [(1, 0), (25, 2.5), (49, -1.5), (73, 0)])
rot(idle, "head", "Y", [(1, 0), (31, 3), (61, -2), (73, 0)])

greet = new_action("Greeting")   # anticipation, raised open hand, lateral wave, settle (character's right arm)
G = "R"; sg = ARM_SIGN[G]
rot(greet, "hips", "X", [(1, 0), (8, 0), (18, 0), (61, 0)])
loc(greet, "hips", "Z", [(1, 0), (8, -0.012), (17, 0.004), (24, 0), (61, 0)])
rot(greet, "chest", "X", [(1, 0), (8, 3), (18, -4), (46, -2), (61, 0)])
rot(greet, "chest", "Y", [(1, 0), (8, 3), (18, -4), (46, -3), (61, 0)])
rot(greet, "head", "Z", [(1, 0), (8, -3), (18, 7), (46, 6), (61, 0)])        # tilts toward the raised hand
rot(greet, "head", "X", [(1, 0), (8, 4), (18, -5), (46, -3), (61, 0)])       # chin lifts toward the player camera
rot(greet, "head", "Y", [(1, 0), (6, 6), (12, -2), (18, -3), (61, 0)])       # attention turns to the player first
for sd in ("L", "R"):
    rot(greet, f"eye.{sd}", "X", [(1, 0), (10, 6), (46, 6), (61, 0)])
    rot(greet, f"eye.{sd}", "Z", [(1, 0), (6, -6), (12, 0), (61, 0)])
rot(greet, f"shoulder.{G}", "Z", [(1, 0), (8, 0), (18, 10 * sg), (46, 10 * sg), (58, 0), (61, 0)])
GT = float(os.environ.get("ODU_GREET_TWIST", "-80"))      # forearm twist so the palm faces the player
rot(greet, f"upper_arm.{G}", "Z", [(1, 0), (8, -6 * sg), (18, 72 * sg), (46, 72 * sg), (56, 8 * sg), (61, 0)])
rot(greet, f"upper_arm.{G}", "X", [(1, 0), (8, -4), (18, 12), (46, 12), (61, 0)])
rot(greet, f"forearm.{G}", "X", [(1, 8), (8, 18), (18, 6), (46, 6), (56, 10), (61, 8)])
rot(greet, f"forearm.{G}", "Y", [(1, 0), (8, 0), (18, GT * sg), (46, GT * sg), (56, 0), (61, 0)])
rot(greet, f"forearm.{G}", "Z", [(1, 0), (8, -10 * sg), (18, 46 * sg), (22, 58 * sg), (28, 30 * sg), (34, 58 * sg), (40, 30 * sg), (46, 46 * sg), (56, 6 * sg), (61, 0)])
rot(greet, f"hand.{G}", "Z", [(1, 0), (18, 0), (22, 12 * sg), (28, -12 * sg), (34, 12 * sg), (40, -12 * sg), (46, 0), (61, 0)])
rot(greet, f"hand.{G}", "X", [(1, 0), (18, -8), (46, -8), (61, 0)])
rot(greet, "upper_arm.L", "Z", [(1, 0), (18, -3), (61, 0)]); rot(greet, "forearm.L", "X", [(1, 8), (18, 14), (61, 8)])
gface = bpy.data.actions.new("Greeting_Face"); gface.use_fake_user = True
def skey(act, name, fv):
    fc = act.fcurves.new(f'key_blocks["{name}"].value')
    for f, val in fv: fc.keyframe_points.insert(f, val)
skey(gface, "Smile", [(1, 0), (8, 0.35), (18, 1.0), (46, 1.0), (61, 0.0)])
skey(gface, "BrowRaise", [(1, 0), (12, 0.9), (24, 0.6), (46, 0.5), (61, 0.0)])

walk = new_action("Walk")   # in place, contact L f1, passing f9, contact R f17, passing f25, loop f33
def cyc(fv, shift):
    out = []
    for f, v in fv:
        g = (f - 1 + shift) % 32 + 1; out.append((g, v))
    out.sort(); d = dict(out); d[33] = d[1] if 1 in d else out[0][1]
    if 1 not in d: d[1] = d[33]
    return sorted(d.items())
THIGH = [(1, 24), (9, 2), (17, -20), (21, -12), (25, 12), (29, 22)]
SHIN = [(1, -4), (5, -12), (9, -8), (17, -18), (21, -46), (25, -42), (29, -16)]
FOOT = [(1, 16), (5, 0), (13, -4), (17, -18), (21, -6), (25, 6), (29, 12)]
UARM = [(1, -16), (17, 16)]
for sd, sh in (("L", 0), ("R", 16)):
    rot(walk, f"thigh.{sd}", "X", cyc(THIGH, sh)); rot(walk, f"shin.{sd}", "X", cyc(SHIN, sh)); rot(walk, f"foot.{sd}", "X", cyc(FOOT, sh))
    rot(walk, f"upper_arm.{sd}", "X", cyc(UARM, sh)); rot(walk, f"forearm.{sd}", "X", [(1, 18), (33, 18)])
    rot(walk, f"upper_arm.{sd}", "Z", [(1, -6 * ARM_SIGN[sd]), (33, -6 * ARM_SIGN[sd])])
loc(walk, "hips", "Z", [(1, -0.012), (9, 0.004), (17, -0.012), (25, 0.004), (33, -0.012)])
rot(walk, "hips", "Y", [(1, 4), (17, -4), (33, 4)]); rot(walk, "hips", "Z", [(1, 0), (9, 2.5), (17, 0), (25, -2.5), (33, 0)])
rot(walk, "chest", "Y", [(1, -4), (17, 4), (33, -4)]); rot(walk, "spine", "X", [(1, 3), (33, 3)])
rot(walk, "head", "Y", [(1, 2), (17, -2), (33, 2)]); rot(walk, "head", "X", [(1, -2), (9, 0), (17, -2), (25, 0), (33, -2)])
for a in (idle, walk):
    for fc in a.fcurves: fc.modifiers.new('CYCLES')
R["actions"] = {"Idle": [1, 73], "Greeting": [1, 61], "Walk": [1, 33]}
R["markers"] = {"Greeting": {"anticipation": 8, "peak_lift": 18, "wave_extreme_out": [22, 34], "wave_extreme_in": [28, 40], "settle_start": 46, "rest": 61},
                "Walk": {"contact_L": 1, "passing_R_swing": 9, "contact_R": 17, "passing_L_swing": 25, "loop": 33}}

# ---------------------------------------------------------------- NLA tracks for export (one glTF animation per track name)
arm.animation_data_create(); body.data.shape_keys.animation_data_create()
for a in (idle, greet, walk):
    tr = arm.animation_data.nla_tracks.new(); tr.name = a.name
    st = tr.strips.new(a.name, 1, a); st.extrapolation = 'NOTHING'; tr.mute = True
for a, nm in ((gface, "Greeting"),):
    tr = body.data.shape_keys.animation_data.nla_tracks.new(); tr.name = nm; tr.strips.new(a.name, 1, a).extrapolation = 'NOTHING'; tr.mute = True
arm.animation_data.action = None
sc.frame_start, sc.frame_end = 1, 73

for f in ("build_appearance.py", "rig_animate.py", "render_views.py"):
    p = os.path.join(HERE, f)
    if os.path.exists(p): t = bpy.data.texts.load(p); t.name = f
P["rig"] = R; sc["wsh_params"] = json.dumps(P)
json.dump(R, open(os.path.join(OUT, "rig_params.json"), "w"), indent=1)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "odu_master.blend"), compress=True)
print("DONE rig", len(arm_d.bones), "bones")
