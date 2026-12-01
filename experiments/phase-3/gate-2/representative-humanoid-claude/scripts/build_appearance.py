# Where Stars Hatch P3-03F-C - original Celestial Folkcraft resident ("Odu")
# Stage 1: body, face, skin, hair, eyes, pullover, felt star, textile bake sources.
# Author: Claude Code for the WSH owner, December 2026. Original work; no imported meshes.
# Run: blender -b --factory-startup --python build_appearance.py -- <outdir>
import bpy, bmesh, math, random, json, os, sys
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(ARGV[0] if ARGV else ".")
TEX = os.path.join(OUT, "textures")
os.makedirs(TEX, exist_ok=True)

P = {
    "seed": 3141,
    "units": "metres, Blender Z up, character faces -Y (glTF +Z)",
    "head_center": [0.0, 0.0, 1.07],
    "head_radii": [0.200, 0.188, 0.205],
    "metaball": {"stiffness": 2.0, "threshold": 0.6, "resolution": 0.009, "surface_ratio": 0.575},
    "voxel_size": 0.0058,
    "arm_drop_deg": 42.0,
    "shoulder": [0.185, 0.0, 0.79],
    "upper_arm_len": 0.140, "forearm_len": 0.118,
    "hip": [0.092, 0.0, 0.47], "knee": [0.098, -0.004, 0.265], "ankle": [0.10, 0.0, 0.085],
    "skin_srgb": {"base": "#5E3524", "warm_cheek": "#8C4636", "lip": "#4A2427", "lip_plum": "#5C2E3D",
                   "nose_glow": "#7D4B30", "socket": "#4A2B20", "brow": "#1E1410", "palm": "#A97A5E",
                   "scalp": "#2A1C16"},
    "hair_srgb": "#2A1C16", "hair_tip_srgb": "#46301F",
    "sweater_srgb": "#C98A2B", "rib_srgb": "#EADBC0", "felt_star_srgb": "#2E3A78",
    "trouser_srgb": "#2F4A46", "shoe_srgb": "#8A4B33",
    "eye_srgb": {"sclera": "#EEE6D8", "iris": "#5E3A1E", "limbal": "#2A170D", "pupil": "#0B0706"},
    "knit": {"tile_m": [0.032, 0.030], "stitches_per_tile": [4, 5], "tile_px": 512, "rib_pitch_m": 0.009,
             "rib_amp_m": 0.0019, "ease_m": 0.013},
    "hair": {"shell_coils": 1700, "edge_coils": 520, "puffs": 260, "clusters": 1700, "coil_sides": 4, "segs_per_turn": 6},
}
random.seed(P["seed"]); np.random.seed(P["seed"])

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]

def smoothstep(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
col_char = bpy.data.collections.new("Character"); scene.collection.children.link(col_char)

def link(o, c=None): (c or col_char).objects.link(o); return o

# ---------------------------------------------------------------- body metaballs
MB = P["metaball"]; K = 1.0 / MB["surface_ratio"]
HC = Vector(P["head_center"])
def mb_family(name):
    mb = bpy.data.metaballs.new(name); mb.threshold = MB["threshold"]; mb.resolution = MB["resolution"]
    mb.render_resolution = MB["resolution"]; return mb

def ell(mb, co, radii, rot=None, stiff=None):
    e = mb.elements.new(type='ELLIPSOID'); r = max(radii)
    e.co = co; e.radius = r * K; e.size_x, e.size_y, e.size_z = [x / r for x in radii]
    e.stiffness = stiff or MB["stiffness"]
    if rot: e.rotation = rot
    return e

def capsule(mb, a, b, r, stiff=None):
    a, b = Vector(a), Vector(b); d = b - a; e = mb.elements.new(type='CAPSULE')
    e.co = (a + b) / 2; e.radius = r * K; e.size_x = d.length / 2
    e.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized()); e.stiffness = stiff or MB["stiffness"]
    return e

def taper(mb, a, b, r0, r1, n=4):
    a, b = Vector(a), Vector(b)
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        capsule(mb, a.lerp(b, t0), a.lerp(b, t1), r0 + (r1 - r0) * (t0 + t1) / 2)

mb = mb_family("OduMeta")
hr = P["head_radii"]
ell(mb, HC, hr)
ell(mb, HC + Vector((0, -0.045, -0.078)), (0.138, 0.122, 0.100))            # full lower face / jaw
for s in (-1, 1):
    ell(mb, HC + Vector((s * 0.092, -0.100, -0.036)), (0.060, 0.05, 0.050))  # cheek masses (apples)
    ell(mb, HC + Vector((s * 0.196, 0.012, -0.012)), (0.018, 0.030, 0.042))  # ears
capsule(mb, (0, 0.004, 0.84), (0, 0.004, 0.93), 0.062)                       # neck
ell(mb, (0, 0.0, 0.745), (0.200, 0.148, 0.135))                              # chest
ell(mb, (0, -0.012, 0.615), (0.205, 0.160, 0.130))                           # soft belly
ell(mb, (0, 0.006, 0.505), (0.178, 0.135, 0.090))                            # pelvis
drop = math.radians(P["arm_drop_deg"])
ARM = {}
for s in (-1, 1):
    S = Vector(P["shoulder"]); S.x *= s
    d = Vector((s * math.cos(drop), 0.0, -math.sin(drop)))
    E = S + d * P["upper_arm_len"]; W = E + d * P["forearm_len"]
    ARM[s] = (S, E, W, d)
    ell(mb, S + Vector((-s * 0.02, 0, 0.01)), (0.072, 0.068, 0.062))        # shoulder cap
    taper(mb, S, E, 0.060, 0.053, 2); taper(mb, E, W, 0.052, 0.044, 2)
    inward = Vector((-s * math.sin(drop), 0, -math.cos(drop)))              # palm normal (towards thigh)
    side = d.cross(inward).normalized()
    palm_c = W + d * 0.050
    rot = Matrix((d, inward, side)).transposed().to_quaternion()
    # corrective retry (hands only): broad rounded mitten paddle and a forward-set thumb
    ell(mb, palm_c, (0.050, 0.025, 0.050), rot)                             # mitten palm
    ell(mb, W + d * 0.088 + inward * 0.006, (0.040, 0.021, 0.047), rot)     # rounded finger paddle
    tb = W + d * 0.034 + Vector((0, -0.030, 0))
    capsule(mb, tb, tb + d * 0.024 + inward * 0.010 + Vector((0, -0.020, 0)), 0.0165)          # thumb
H = {}
for s in (-1, 1):
    hp = Vector(P["hip"]); hp.x *= s; kn = Vector(P["knee"]); kn.x *= s; an = Vector(P["ankle"]); an.x *= s
    H[s] = (hp, kn, an)
    taper(mb, hp + Vector((0, 0, 0.02)), kn, 0.078, 0.063, 3); taper(mb, kn, an, 0.060, 0.050, 3)
    ell(mb, an + Vector((0, -0.032, -0.035)), (0.058, 0.092, 0.048))        # rounded boot
meta = link(bpy.data.objects.new("OduMeta", mb))
dg = bpy.context.evaluated_depsgraph_get()
me = bpy.data.meshes.new_from_object(meta.evaluated_get(dg))
body = link(bpy.data.objects.new("Odu_Body", me))
bpy.data.objects.remove(meta); bpy.data.metaballs.remove(mb)
bpy.context.view_layer.objects.active = body
rm = body.modifiers.new("Voxel", 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = P["voxel_size"]; rm.adaptivity = 0
sm = body.modifiers.new("Soften", 'SMOOTH'); sm.factor = 0.5; sm.iterations = 3
for m in list(body.modifiers):
    bpy.ops.object.modifier_apply(modifier=m.name)

# ---------------------------------------------------------------- face refinement and sculpt
bm = bmesh.new(); bm.from_mesh(body.data)
def in_face(p):
    q = p - HC
    return q.y < -0.04 and -0.17 < q.z < 0.12 and abs(q.x) < 0.17
faces = [f for f in bm.faces if in_face(f.calc_center_median())]
edges = list({e for f in faces for e in f.edges})
bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)
bm.normal_update()

def g2(dx, dz, sx, sz): return math.exp(-(dx / sx) ** 2 - (dz / sz) ** 2)
FEAT = [  # (x, z, amp, sx, sz) in head frame, displacement along normal on the front of the face
    (0.0, -0.042, 0.018, 0.018, 0.016),    # button nose
    (0.0, 0.000, 0.005, 0.010, 0.030),     # soft bridge
    (0.0, -0.132, 0.007, 0.030, 0.020),    # chin
]
for s in (-1, 1):
    FEAT += [
        (s * 0.078, -0.008, -0.018, 0.033, 0.026),   # eye socket
        (s * 0.078, 0.020, 0.009, 0.038, 0.010),    # upper lid
        (s * 0.078, -0.043, 0.004, 0.032, 0.008),   # lower lid
        (s * 0.080, 0.058, 0.005, 0.034, 0.010),    # brow ridge
        (s * 0.102, -0.050, 0.014, 0.040, 0.034),   # cheeks
        (s * 0.013, -0.052, -0.003, 0.005, 0.004),  # nostrils
        (s * 0.039, -0.077, -0.0025, 0.006, 0.006), # smile dimples
    ]
def mouth_z(x, curve=9.0): return -0.083 + curve * x * x
def face_disp(q, smile=0.0):
    d = 0.0
    for (fx, fz, a, sx, sz) in FEAT:
        d += a * g2(q.x - fx, q.z - fz, sx, sz)
    win = math.exp(-(q.x / 0.032) ** 4)
    d += 0.0042 * win * g2(0, q.z - (-0.074), 1, 0.0070)          # upper lip
    d += 0.0050 * win * g2(0, q.z - (-0.092), 1, 0.0080)          # lower lip
    d += -0.0060 * math.exp(-(q.x / 0.036) ** 4) * g2(0, q.z - mouth_z(q.x), 1, 0.0034)  # mouth line
    return d
for v in bm.verts:
    q = v.co - HC
    if q.y < -0.03 and -0.2 < q.z < 0.14:
        w = smoothstep(-0.03, -0.11, q.y)
        v.co += v.normal * face_disp(q) * w
bm.normal_update()

# ---------------------------------------------------------------- materials on the body
def principled(name, color, rough, sheen=0.0, vcol=None, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    if sheen: b.inputs["Sheen Weight"].default_value = sheen
    if vcol:
        a = m.node_tree.nodes.new("ShaderNodeVertexColor"); a.layer_name = vcol; a.location = (-300, 200)
        m.node_tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m
m_skin = principled("Odu_Skin", srgb(P["skin_srgb"]["base"]), 0.56, vcol="SkinTone", spec=0.45)
m_trou = principled("Odu_Trousers_Felt", srgb(P["trouser_srgb"]), 0.88, sheen=0.3)
m_shoe = principled("Odu_Boots_Felt", srgb(P["shoe_srgb"]), 0.8, sheen=0.25)
for m in (m_skin, m_trou, m_shoe): body.data.materials.append(m)
bm.to_mesh(body.data); bm.free()

bm = bmesh.new(); bm.from_mesh(body.data); bm.normal_update()
for f in bm.faces:
    c = f.calc_center_median()
    if abs(c.x) < 0.27 and c.z < 0.565:
        f.material_index = 2 if c.z < 0.115 else 1
    else:
        f.material_index = 0
    f.smooth = True

# hairline (head frame azimuth 0 = front)
HL = [(0.0, 0.60), (0.35, 0.56), (0.62, 0.36), (0.95, 0.34), (1.35, 0.20), (1.62, 0.05), (1.95, -0.20), (2.5, -0.45), (math.pi, -0.52)]
def hairline(az):
    a = abs(az)
    for (a0, e0), (a1, e1) in zip(HL, HL[1:]):
        if a <= a1:
            t = (a - a0) / (a1 - a0); t = t * t * (3 - 2 * t); base = e0 + (e1 - e0) * t; break
    else: base = HL[-1][1]
    return base + 0.022 * math.sin(7 * az + 0.8) + 0.012 * math.sin(13 * az + 2.1)
def sph(p):
    q = p - HC; r = q.length
    return math.atan2(q.x, -q.y), math.asin(max(-1, min(1, q.z / r))), q

# vertex colours: skin with recorded undertone fields
cl = bm.loops.layers.float_color.new("SkinTone")   # linear float colour
S = {k: Vector(srgb(v)) for k, v in P["skin_srgb"].items()}
rng = np.random.default_rng(P["seed"])
noise_cells = {}
def vnoise(p, scale):
    k = (int(math.floor(p.x / scale)), int(math.floor(p.y / scale)), int(math.floor(p.z / scale)))
    if k not in noise_cells: noise_cells[k] = rng.uniform(-1, 1)
    return noise_cells[k]
vcol = {}
for v in bm.verts:
    p = v.co; az, el, q = sph(p); c = S["base"].copy()
    if q.length < 0.3:
        fr = smoothstep(-0.03, -0.12, q.y)
        c = c.lerp(S["warm_cheek"], 0.75 * fr * sum(g2(q.x - s * 0.104, q.z + 0.05, 0.05, 0.045) for s in (-1, 1)))
        c = c.lerp(S["nose_glow"], 0.6 * fr * g2(q.x, q.z + 0.035, 0.02, 0.03))
        c = c.lerp(S["nose_glow"], 0.35 * fr * g2(q.x, q.z - 0.10, 0.07, 0.03))
        lipw = fr * math.exp(-(q.x / 0.031) ** 4) * (g2(0, q.z + 0.074, 1, 0.008) + g2(0, q.z + 0.092, 1, 0.0095))
        c = c.lerp(S["lip"].lerp(S["lip_plum"], 0.5), min(1, 0.95 * lipw))
        c = c.lerp(S["lip"] * 0.55, fr * min(1, 1.3 * math.exp(-(q.x / 0.035) ** 4) * g2(0, q.z - mouth_z(q.x), 1, 0.0028)))
        for s in (-1, 1):
            rr = math.sqrt(((q.x - s * 0.078) / 0.040) ** 2 + ((q.z + 0.010) / 0.032) ** 2)
            c = c.lerp(S["socket"], fr * 0.7 * math.exp(-((rr - 0.86) / 0.22) ** 2))
            bx = q.x - s * 0.082; bz = q.z - (0.063 + 0.010 * (1 - (bx / 0.032) ** 2) - s * 0.10 * bx)
            brow = fr * math.exp(-(bx / 0.030) ** 6) * math.exp(-(bz / 0.0085) ** 2)
            c = c.lerp(S["brow"], min(1, 1.6 * brow))
        hl = hairline(az)
        c = c.lerp(S["scalp"], 0.85 * smoothstep(hl - 0.035, hl + 0.03, el))
    for s in (-1, 1):  # lighter palms
        Sx, Ex, Wx, d = ARM[s]
        t = (p - Wx).dot(d)
        if t > -0.005 and (p - (Wx + d * t)).length < 0.08:
            inward = Vector((-s * math.sin(drop), 0, -math.cos(drop)))
            c = c.lerp(S["palm"], 0.85 * smoothstep(0.0, 0.6, v.normal.dot(inward)) * smoothstep(-0.005, 0.02, t))
    c = c * (1.0 + 0.05 * vnoise(p, 0.012) + 0.03 * vnoise(p, 0.031))
    vcol[v.index] = c
for f in bm.faces:
    for l in f.loops:
        c = vcol[l.vert.index]; l[cl] = (c.x, c.y, c.z, 1.0)
bm.to_mesh(body.data); bm.free()
body.data.color_attributes.active_color = body.data.color_attributes["SkinTone"]
body_full = body.data.copy(); body_full.name = "Odu_Body_FullReference"   # kept for sweater fitting

# ---------------------------------------------------------------- eyes and lash lines
bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
m_scl = principled("Odu_Eye_Sclera", srgb(P["eye_srgb"]["sclera"]), 0.12)
m_iri = principled("Odu_Eye_Iris", srgb(P["eye_srgb"]["iris"]), 0.08)
m_pup = principled("Odu_Eye_Pupil", srgb(P["eye_srgb"]["pupil"]), 0.06)
m_lim = principled("Odu_Eye_Limbal", srgb(P["eye_srgb"]["limbal"]), 0.08)
m_lash = principled("Odu_Lashes", srgb("#120C0A"), 0.6)
EYES = {}; LASHES = {}
def inside_head(p):
    loc, nrm, idx, dist = bvh.find_nearest(p)
    return loc is not None and (p - loc).dot(nrm) < 0
for s in (-1, 1):
    ex, ez = s * 0.078, HC.z - 0.008
    hit = bvh.ray_cast(Vector((ex, -1.0, ez)), Vector((0, 1, 0)))[0]
    R = 0.040
    cen = Vector((ex, hit.y + R * 0.70, ez))
    me = bpy.data.meshes.new(f"Odu_Eye_{'L' if s > 0 else 'R'}")
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=24, radius=R)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 4, 'X'))  # pole -> -Y
    fwd = Vector((s * math.sin(math.radians(7)), -math.cos(math.radians(7)), 0))
    for f in bm.faces:
        ang = f.calc_center_median().normalized().angle(Vector((0, -1, 0)))
        f.material_index = 2 if ang < 0.36 else (1 if ang < 0.74 else (3 if ang < 0.84 else 0)); f.smooth = True
    rot = Vector((0, -1, 0)).rotation_difference(fwd).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=rot, verts=bm.verts)
    bm.to_mesh(me); bm.free()
    for m in (m_scl, m_iri, m_pup, m_lim): me.materials.append(m)
    o = link(bpy.data.objects.new(me.name, me)); o.location = cen
    EYES[s] = o
    # lash line: march down each meridian of the upper eyeball until it enters the head surface (lid edge)
    up = Vector((0, 0, 1)); side = fwd.cross(up).normalized()
    lb = bmesh.new(); rings = []
    NA = 22
    for i in range(NA + 1):
        phi = math.radians(8 + 164 * i / NA)          # 8..172 deg across the upper lid
        u = side * math.cos(phi) + up * math.sin(phi)
        alpha = 0.2
        while alpha < 1.5:
            p = cen + (fwd * math.cos(alpha) + u * math.sin(alpha)) * R
            if inside_head(p): break
            alpha += 0.01
        edge = cen + (fwd * math.cos(alpha) + u * math.sin(alpha)) * (R + 0.0008)
        t = i / NA
        flick = smoothstep(0.65, 1.0, t if (side.x * s) < 0 else 1 - t)   # outer corner flick
        n_out = (edge - cen).normalized()
        w = 0.0018 + 0.0016 * math.sin(math.pi * t) + 0.0022 * flick
        a0 = edge + n_out * 0.0004; a1 = edge + n_out * (w + 0.0008) + u * 0.0008 + fwd * 0.0006 + up * 0.0012 * flick
        th = fwd * 0.0011
        rings.append([lb.verts.new(a0 - th), lb.verts.new(a1 - th * 0.4), lb.verts.new(a1 + th * 0.4), lb.verts.new(a0 + th)])
    for i in range(NA):
        for k in range(4):
            lb.faces.new((rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k])).smooth = True
    lb.faces.new(rings[0][::-1]); lb.faces.new(rings[-1])
    lme = bpy.data.meshes.new(f"Odu_Lashes_{'L' if s > 0 else 'R'}"); lb.to_mesh(lme); lb.free()
    lme.materials.append(m_lash); LASHES[s] = link(bpy.data.objects.new(lme.name, lme))

# ---------------------------------------------------------------- hair: fitted shell, clustered puffs and coils
bvh_scalp = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
m_hair = principled("Odu_Hair_Coils", srgb(P["hair_srgb"]), 0.72, sheen=0.25, vcol="HairTone", spec=0.25)
m_hair_base = principled("Odu_Hair_Base", srgb("#140D0A"), 0.95, spec=0.1)
bm = bmesh.new(); bm.from_mesh(body.data); bm.normal_update()
keep = set()
for f in bm.faces:
    az, el, q = sph(f.calc_center_median())
    if q.length < 0.32 and q.z > -0.20 and el > hairline(az) + 0.005:
        keep.add(f)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in keep], context='FACES')
for _ in range(6):   # relax the voxel staircase along the hairline boundary
    bnd = [v for v in bm.verts if v.is_boundary]
    newp = {}
    for v in bnd:
        nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
        if len(nb) == 2: newp[v] = v.co * 0.4 + (nb[0].co + nb[1].co) * 0.3
    for v, c in newp.items():
        hit = bvh_scalp.find_nearest(c)[0]; v.co = hit if hit else c
    bm.normal_update()
def tmax(az, el):
    a = abs(az)
    return 0.044 - 0.008 * smoothstep(0.8, 2.2, a) * smoothstep(0.6, -0.1, el) - 0.016 * smoothstep(2.3, 3.0, a) * smoothstep(0.0, -0.4, el)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True); bm.normal_update()
HPm = P["hair"]
pdir = np.random.normal(size=(HPm["puffs"], 3)); pdir /= np.linalg.norm(pdir, axis=1)[:, None]
prad = np.random.uniform(0.07, 0.14, HPm["puffs"]); pamp = np.random.uniform(0.002, 0.006, HPm["puffs"])
cdir = np.random.normal(size=(HPm["clusters"], 3)); cdir /= np.linalg.norm(cdir, axis=1)[:, None]
crad = np.random.uniform(0.022, 0.042, HPm["clusters"]); camp = np.random.uniform(0.0040, 0.0085, HPm["clusters"])
V = np.array([(v.co - HC)[:] for v in bm.verts]); D = V / np.linalg.norm(V, axis=1)[:, None]
lump = np.zeros(len(V)); clus = np.zeros(len(V))
for c0 in range(0, len(V), 4000):
    dd = D[c0:c0 + 4000]
    ang = np.arccos(np.clip(dd @ pdir.T, -1, 1)); lump[c0:c0 + 4000] = (pamp * np.exp(-(ang / prad) ** 2)).sum(1)
    ang = np.arccos(np.clip(dd @ cdir.T, -1, 1)); dome = camp * np.clip(1 - (ang / crad) ** 2, 0, 1) ** 1.5
    clus[c0:c0 + 4000] = dome.max(1)
for i, v in enumerate(bm.verts):
    az, el, q = sph(v.co); hl = hairline(az)
    w = smoothstep(hl - 0.005, hl + 0.20, el); w2 = smoothstep(hl - 0.01, hl + 0.05, el)
    v.co += v.normal * (0.0015 + w * (tmax(az, el) + lump[i] - 0.006) + w2 * clus[i])
for f in bm.faces: f.smooth = True; f.material_index = 0
hair_me = bpy.data.meshes.new("Odu_Hair"); bm.to_mesh(hair_me)
hair_bvh = BVHTree.FromBMesh(bm); bm.normal_update()
looptris = bm.calc_loop_triangles()
tri = [(t[0].vert.co.copy(), t[1].vert.co.copy(), t[2].vert.co.copy(), t[0].face.normal.copy()) for t in looptris]
areas = np.array([((b - a).cross(c - a)).length / 2 for a, b, c, n in tri]); cum = np.cumsum(areas) / areas.sum()
bm.free()

hb = bmesh.new(); hb.from_mesh(hair_me)
hcl = hb.loops.layers.float_color.new("HairTone")
for f in hb.faces:
    for l in f.loops:
        c = Vector(srgb(P["hair_srgb"])) * (0.45 + 0.1 * random.random()); l[hcl] = (*c, 1)
HP = P["hair"]
def coil(base, n, rc, rt, turns, pitch, hand, tipcol):
    n = n.normalized(); e1 = n.orthogonal().normalized(); e2 = n.cross(e1)
    segs = max(6, int(turns * HP["segs_per_turn"])); ph0 = random.uniform(0, 2 * math.pi)
    rings = []
    for i in range(segs + 1):
        t = i / segs; ph = ph0 + hand * 2 * math.pi * turns * t
        radial = e1 * math.cos(ph) + e2 * math.sin(ph)
        cpt = base + n * (pitch * turns * t) + radial * rc * (0.75 + 0.25 * t)
        dph = hand * 2 * math.pi * turns
        tang = (n * pitch * turns + (-e1 * math.sin(ph) + e2 * math.cos(ph)) * rc * dph).normalized()
        b2 = tang.cross(radial).normalized(); r1 = b2.cross(tang).normalized()
        rad = rt * (1.0 if t < 0.85 else 1 - (t - 0.85) / 0.15 * 0.6)
        ring = []
        for k in range(HP["coil_sides"]):
            a = 2 * math.pi * k / HP["coil_sides"]
            ring.append(hb.verts.new(cpt + (r1 * math.cos(a) + b2 * math.sin(a)) * rad))
        rings.append(ring)
    sides = HP["coil_sides"]
    for i in range(segs):
        for k in range(sides):
            f = hb.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
            f.smooth = True; f.material_index = 1
            tcol = Vector(srgb(P["hair_srgb"])).lerp(Vector(srgb(P["hair_tip_srgb"])), (i / segs) * tipcol)
            for l in f.loops: l[hcl] = (*tcol, 1)
    fe = hb.faces.new([r for r in reversed(rings[-1])]); fe.smooth = True; fe.material_index = 1
def sample_tri():
    i = int(np.searchsorted(cum, random.random())); a, b, c, n = tri[i]
    u, v = random.random(), random.random()
    if u + v > 1: u, v = 1 - u, 1 - v
    return a + (b - a) * u + (c - a) * v, n
placed = 0
for i in range(HP["shell_coils"]):
    p, n = sample_tri(); az, el, q = sph(p)
    down = Vector((0, 0, -1)); outward = Vector((q.x, q.y, 0)).normalized() if q.xy.length > 1e-4 else Vector((0, 0, 1))
    tilt = n.lerp(outward, random.uniform(0.1, 0.45)) + Vector(np.random.normal(size=3)) * 0.18
    coil(p - n * 0.003, tilt, random.uniform(0.0028, 0.0046), random.uniform(0.0024, 0.0033),
         random.uniform(2.0, 3.4), random.uniform(0.0050, 0.0068), random.choice((-1, 1)), random.uniform(0.2, 0.8))
    placed += 1
# edge coils: small curls seated on the skin along the hairline to break up its edge
skin_bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
edge = 0; tries = 0
while edge < HP["edge_coils"] and tries < 20000:
    tries += 1
    az = random.uniform(-math.pi, math.pi); hl = hairline(az); el = hl + random.uniform(-0.025, 0.06)
    dirv = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    hit, nrm, idx, dist = skin_bvh.ray_cast(HC + dirv * 0.4, -dirv)
    if hit is None: continue
    if abs(az) > 1.25 and abs(az) < 1.75 and el < 0.16: continue   # keep the ears clear
    sz = 0.6 + 0.6 * smoothstep(hl - 0.01, hl + 0.07, el)
    coil(hit - nrm * 0.002, nrm.lerp(Vector((math.sin(az), -math.cos(az), -0.4)).normalized(), 0.35),
         0.0032 * sz, 0.0016 * sz + 0.0004, random.uniform(1.0, 2.0), 0.0045 * sz, random.choice((-1, 1)), 0.3)
    edge += 1
hb.to_mesh(hair_me); hb.free()
hair_me.materials.append(m_hair_base); hair_me.materials.append(m_hair)
hair = link(bpy.data.objects.new("Odu_Hair", hair_me))
hair_me.color_attributes.active_color = hair_me.color_attributes["HairTone"]

# ---------------------------------------------------------------- knit tile bake source (original stitch field)
KN = P["knit"]; N = KN["tile_px"]; cols, rows = KN["stitches_per_tile"]
yy, xx = np.mgrid[0:N, 0:N] / N
u = (xx * cols) % 1.0; v = (yy * rows) % 1.0
def leg(u, v, cx, ang):
    ca, sa = math.cos(ang), math.sin(ang); x = u - cx; y = v - 0.5
    xr = ca * x + sa * y; yr = -sa * x + ca * y
    r = (xr / 0.20) ** 2 + (yr / 0.62) ** 2
    return np.clip(1 - r, 0, 1) ** 0.6
h = np.zeros((N, N))
for dv in (-1.0, 0.0, 1.0):   # include neighbours so loops interlock across row boundaries
    vv = v + dv * 1.0 + 0.0
    h = np.maximum(h, leg(u, vv * 0.92 + 0.04, 0.30, -0.42))
    h = np.maximum(h, leg(u, vv * 0.92 + 0.04, 0.70, 0.42))
fib = np.zeros((N, N)); rr = np.random.default_rng(P["seed"] + 7)
for octave, amp in ((8, 0.08), (32, 0.05), (128, 0.03)):
    g = rr.uniform(-1, 1, (octave, octave)); fib += amp * np.kron(g, np.ones((N // octave, N // octave)))
height = np.clip(h * 0.9 + fib, 0, 1)
# smooth a touch and make tileable via periodic blur
from numpy.fft import fft2, ifft2
fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
height = np.real(ifft2(fft2(height) * np.exp(-(fx ** 2 + fy ** 2) * (N / 2.2) ** 2 * 0.0006)))
height = (height - height.min()) / (height.max() - height.min())
strength = 5.0
gx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * N / (2 * cols * 8)
gy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * N / (2 * rows * 8)
nx, ny, nz = -gx * strength, gy * strength, np.ones_like(gx)   # OpenGL +Y: image rows run downward
ln = np.sqrt(nx * nx + ny * ny + nz * nz); nmap = np.stack([nx / ln, ny / ln, nz / ln], -1) * 0.5 + 0.5
rough = 0.70 + 0.22 * (1 - height)
def save_img(name, arr, data):
    img = bpy.data.images.new(name, N, N, alpha=False, float_buffer=False)
    if data: img.colorspace_settings.name = 'Non-Color'
    rgba = np.ones((N, N, 4), np.float32); rgba[..., :3] = arr if arr.ndim == 3 else arr[..., None]
    img.pixels.foreach_set(rgba[::-1].ravel())   # Blender rows start at bottom
    img.filepath_raw = os.path.join(TEX, name + ".png"); img.file_format = 'PNG'; img.save(); img.pack()
    return img
def yarn_color(hexc):
    base = np.array(srgb(hexc)); shade = (0.62 + 0.38 * height)[..., None] * (1 + 0.06 * fib[..., None])
    lin = np.clip(base * shade, 0, 1)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)
img_h = save_img("knit_height", height, True)
img_n = save_img("knit_normal_gl", nmap, True)
img_r = save_img("knit_roughness", rough, True)
img_cs = save_img("knit_basecolor_marigold", yarn_color(P["sweater_srgb"]), False)
img_cr = save_img("knit_basecolor_cream", yarn_color(P["rib_srgb"]), False)
def knit_mat(name, img_c):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexImage"); tc.image = img_c; tc.location = (-500, 300)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = img_r; tr.location = (-500, 0)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = img_n; tn.location = (-500, -300)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.location = (-200, -300); nm.inputs["Strength"].default_value = 1.0
    nt.links.new(tc.outputs["Color"], b.inputs["Base Color"]); nt.links.new(tr.outputs["Color"], b.inputs["Roughness"])
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Sheen Weight"].default_value = 0.35; b.inputs["Specular IOR Level"].default_value = 0.35
    return m
m_knit = knit_mat("Odu_Pullover_Knit", img_cs); m_rib = knit_mat("Odu_Pullover_Rib", img_cr)

# ---------------------------------------------------------------- pullover from the body form
NECK_P = Vector((0, 0.0, 0.875)); NECK_N = Vector((0, -0.42, 1)).normalized()
HEM_Z = 0.465; CUFF_T = 0.228
sw = bmesh.new(); sw.from_mesh(body_full)
def cut(co, no):
    geom = sw.verts[:] + sw.edges[:] + sw.faces[:]
    bmesh.ops.bisect_plane(sw, geom=geom, plane_co=co, plane_no=no, clear_outer=True)
cut(NECK_P, NECK_N); cut(Vector((0, 0, HEM_Z)), Vector((0, 0, -1)))
for s in (-1, 1):
    Sx, Ex, Wx, d = ARM[s]; cut(Sx + d * CUFF_T, d)
# keep only the largest island (torso + sleeves)
sw.verts.ensure_lookup_table()
seen = set(); islands = []
for v in sw.verts:
    if v in seen: continue
    stack = [v]; isl = []; seen.add(v)
    while stack:
        x = stack.pop(); isl.append(x)
        for e in x.link_edges:
            o = e.other_vert(x)
            if o not in seen: seen.add(o); stack.append(o)
    islands.append(isl)
islands.sort(key=len)
for isl in islands[:-1]: bmesh.ops.delete(sw, geom=isl, context='VERTS')
sw.normal_update()
for v in sw.verts:
    p = v.co; ease = KN["ease_m"] + 0.006 * smoothstep(0.72, 0.56, p.z) * smoothstep(0.24, 0.10, abs(p.x))
    v.co += v.normal * ease
for _ in range(4):
    bmesh.ops.smooth_vert(sw, verts=[v for v in sw.verts if not v.is_boundary], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
sw.normal_update()
# a soft garter ridge above the hem and across the yoke (modeled macro relief)
for v in sw.verts:
    p = v.co
    if abs(p.x) < 0.24:
        v.co += v.normal * 0.0022 * (math.exp(-((p.z - 0.80) / 0.006) ** 2) + math.exp(-((p.z - 0.783) / 0.006) ** 2))
sw.normal_update()

# rib bands
def boundary_loops(bmx):
    bverts = [v for v in bmx.verts if v.is_boundary]; seen = set(); loops = []
    for v in bverts:
        if v in seen: continue
        loop = [v]; seen.add(v); cur = v
        while True:
            nxt = [e.other_vert(cur) for e in cur.link_edges if e.is_boundary and e.other_vert(cur) not in seen]
            if not nxt: break
            cur = nxt[0]; seen.add(cur); loop.append(cur)
        loops.append([x.co.copy() for x in loop])
    return loops
def rib_band(bmx, pts, axis, length, taper_end, start_in, nribs_pitch, amp, T, mat):
    c = sum(pts, Vector()) / len(pts); a = axis.normalized()
    e1 = a.orthogonal().normalized(); e2 = a.cross(e1)
    angs = [];
    for p in pts:
        q = p - c; angs.append((math.atan2(q.dot(e2), q.dot(e1)), Vector((q.dot(e1), q.dot(e2))).length, q.dot(a)))
    angs.sort()
    circ = sum(((pts[i] - pts[i - 1]).length for i in range(len(pts))))
    nr = max(12, int(round(circ / nribs_pitch))); Kp = nr * 6
    A = np.array([x[0] for x in angs]); Rr = np.array([x[1] for x in angs]); Hh = np.array([x[2] for x in angs])
    A2 = np.concatenate([A - 2 * math.pi, A, A + 2 * math.pi]); R2 = np.tile(Rr, 3); H2 = np.tile(Hh, 3)
    th = np.linspace(-math.pi, math.pi, Kp, endpoint=False)
    r0 = np.interp(th, A2, R2); h0 = np.interp(th, A2, H2)
    rows = []
    prof = []   # (s along axis, radial scale, inner?)
    J = 10
    for j in range(J + 1): prof.append((-start_in + (length + start_in) * j / J, 1.0 - taper_end * smoothstep(0, length, -start_in + (length + start_in) * j / J), 0.0))
    for j in range(1, 6):   # rounded lip
        ang = math.pi * j / 6; prof.append((length + math.sin(ang) * T * 0.5, prof[-1][1] if j == 1 else prof[J][1], (1 - math.cos(ang)) / 2))
    for j in range(J, -1, -1): prof.append((prof[j][0], prof[j][1], 1.0))
    uvs = []
    for (sa, sc, inner) in prof:
        ring = []
        for k in range(Kp):
            rib = amp * math.cos(nr * th[k]) * (1 - inner)
            rad = r0[k] * sc + rib - inner * T + 0.004
            ring.append(bmx.verts.new(c + a * (h0[k] + sa) + (e1 * math.cos(th[k]) + e2 * math.sin(th[k])) * rad))
        rows.append((ring, sa))
    uvl = bmx.loops.layers.uv.active
    for i in range(len(rows) - 1):
        for k in range(Kp):
            r1, s1 = rows[i]; r2, s2 = rows[i + 1]
            f = bmx.faces.new((r1[k], r1[(k + 1) % Kp], r2[(k + 1) % Kp], r2[k])); f.smooth = True; f.material_index = mat
            for l, (kk, ii) in zip(f.loops, ((k, i), (k + 1, i), (k + 1, i + 1), (k, i + 1))):
                l[uvl].uv = (kk / Kp * circ / KN["tile_m"][0], (rows[ii][1] + (0.03 if ii > J + 5 else 0)) / KN["tile_m"][1])
    return nr
loops = boundary_loops(sw)
uvl = sw.loops.layers.uv.new("UVMap")
# cylindrical metric UVs for the shell, per region
for f in sw.faces:
    f.smooth = True; f.material_index = 0
    cc = f.calc_center_median()
    side = 1 if cc.x > 0 else -1; Sx, Ex, Wx, d = ARM[side]
    tcen = (cc - Sx).dot(d); is_sleeve = tcen > 0.035 and (cc - (Sx + d * tcen)).length < 0.088
    for l in f.loops:
        p = l.vert.co
        if is_sleeve:
            ax = Sx + d * (p - Sx).dot(d); q = p - ax; ref = Vector((0, -1, 0))
            ang = math.atan2(q.dot(d.cross(ref)), q.dot(ref))
            qc = cc - (Sx + d * tcen); angc = math.atan2(qc.dot(d.cross(ref)), qc.dot(ref))
            ang = angc + (ang - angc + math.pi) % (2 * math.pi) - math.pi
            l[uvl].uv = (ang * 0.055 / KN["tile_m"][0], (p - Sx).dot(d) / KN["tile_m"][1])
        else:
            ang = math.atan2(p.x, -p.y); angc = math.atan2(cc.x, -cc.y)
            ang = angc + (ang - angc + math.pi) % (2 * math.pi) - math.pi
            l[uvl].uv = (ang * 0.17 / KN["tile_m"][0], p.z / KN["tile_m"][1])
RIB = {}
for pts in loops:
    c = sum(pts, Vector()) / len(pts)
    if c.z < HEM_Z + 0.02: RIB["hem"] = rib_band(sw, pts, Vector((0, 0, -1)), 0.052, 0.045, 0.012, KN["rib_pitch_m"], KN["rib_amp_m"], 0.007, 1)
    elif c.z > 0.83: RIB["collar"] = rib_band(sw, pts, NECK_N, 0.026, 0.05, 0.010, KN["rib_pitch_m"], KN["rib_amp_m"], 0.007, 1)
    else:
        s = 1 if c.x > 0 else -1
        RIB["cuff_" + ("L" if s > 0 else "R")] = rib_band(sw, pts, ARM[s][3], 0.040, 0.16, 0.012, KN["rib_pitch_m"], KN["rib_amp_m"], 0.006, 1)
sw_me = bpy.data.meshes.new("Odu_Pullover"); sw.to_mesh(sw_me); sw.free()
sw_me.materials.append(m_knit); sw_me.materials.append(m_rib)
pull = link(bpy.data.objects.new("Odu_Pullover", sw_me))

# ---------------------------------------------------------------- felt star appliqué (celestial motif)
pbvh = BVHTree.FromObject(pull, bpy.context.evaluated_depsgraph_get())
st = bmesh.new(); ro, ri = 0.034, 0.015; npt = 5; ctr = Vector((0.072, -1, 0.715))
hit, nrm, _, _ = pbvh.ray_cast(ctr, Vector((0, 1, 0)))
t1 = nrm.orthogonal().normalized(); up = Vector((0, 0, 1)); t1 = (up - nrm * up.dot(nrm)).normalized(); t2 = t1.cross(nrm)
outer = []
for i in range(npt * 2):
    a = math.pi / 2 + math.pi * i / npt + 0.12; r = ro if i % 2 == 0 else ri
    outer.append(Vector((math.cos(a) * r, math.sin(a) * r)))
def place(xy, lift):
    p = hit + t2 * (-xy.x) + t1 * xy.y
    h2 = pbvh.ray_cast(p - nrm * 0.1 + nrm * 0.2, -nrm)[0]
    return (h2 if h2 else p) + nrm * lift
top = [st.verts.new(place(p, 0.0042)) for p in outer]; bot = [st.verts.new(place(p, -0.001)) for p in outer]
cen_t = st.verts.new(place(Vector((0, 0)), 0.0048))
for i in range(len(outer)):
    j = (i + 1) % len(outer)
    st.faces.new((cen_t, top[i], top[j])); st.faces.new((top[i], bot[i], bot[j], top[j]))
st_me = bpy.data.meshes.new("Odu_FeltStar"); st.to_mesh(st_me); st.free()
st_me.materials.append(principled("Odu_FeltStar", srgb(P["felt_star_srgb"]), 0.92, sheen=0.5))
star = link(bpy.data.objects.new("Odu_FeltStar", st_me))
for poly in st_me.polygons: poly.use_smooth = False

# ---------------------------------------------------------------- hide body under the pullover
bm = bmesh.new(); bm.from_mesh(body.data)
def covered(p):
    if 0.495 < p.z < 0.835 and abs(p.x) < 0.21: return True
    for s in (-1, 1):
        Sx, Ex, Wx, d = ARM[s]; t = (p - Sx).dot(d)
        if 0.03 < t < CUFF_T - 0.028 and (p - (Sx + d * t)).length < 0.09: return True
    return False
bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(covered(v.co) for v in f.verts)], context='FACES')
bm.to_mesh(body.data); bm.free()

P["rib_counts"] = RIB
P["eye_centers"] = {k: list(o.location) for k, o in (("L", EYES[1]), ("R", EYES[-1]))}
P["arm"] = {("L" if s > 0 else "R"): {"shoulder": list(v[0]), "elbow": list(v[1]), "wrist": list(v[2]), "dir": list(v[3])} for s, v in ARM.items()}
P["leg"] = {("L" if s > 0 else "R"): {"hip": list(v[0]), "knee": list(v[1]), "ankle": list(v[2])} for s, v in H.items()}
P["cuff_t"] = CUFF_T; P["hem_z"] = HEM_Z; P["neck_plane"] = [list(NECK_P), list(NECK_N)]
bpy.data.meshes.remove(body_full)
# export preparation: triangulate only faces with more than four corners (MikkTSpace needs tris/quads)
NGONS = {}
for o in (body, pull, hair, star):
    bmx = bmesh.new(); bmx.from_mesh(o.data)
    ng = [f for f in bmx.faces if len(f.verts) > 4]; NGONS[o.name] = len(ng)
    if ng: bmesh.ops.triangulate(bmx, faces=ng)
    bmx.to_mesh(o.data); bmx.free()
body.data.name = "Odu_Body"
P["ngons_triangulated"] = NGONS
json.dump(P, open(os.path.join(OUT, "appearance_params.json"), "w"), indent=1)
scene["wsh_params"] = json.dumps(P)
for o in col_char.objects:
    print("OBJ", o.name, len(o.data.vertices), len(o.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "odu_appearance.blend"), compress=True)
print("DONE appearance")
