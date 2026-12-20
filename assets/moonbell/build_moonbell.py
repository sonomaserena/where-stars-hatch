"""Moonbell (BOT-020) pilot master, built from nothing by script so every stage can be rebuilt.

    blender -b --factory-startup --python-exit-code 1 --python assets/moonbell/build_moonbell.py -- OUT_DIR

Writes three checkpoints into OUT_DIR, each a superset of the last:
    moonbell-01-geometry.blend    parts, armature and weights; closed rest pose; flat colours
    moonbell-02-animation.blend   + the cups' opening morphs and the Opening, Closing and Sway clips
    moonbell-03-materials.blend   + felt nap painted into vertex colour, the game's felt sheen, the pearl's light

Design source: concept-art/environment/BOT-020-species-study-r01.png (SHA-256 0d6d261c...cd4ec5) and its plan.
Two upward lavender crescent cups at different heights, each holding one ivory felt pearl; shallow forked
stems from one soil-level crown; broad scalloped sage leaves with embroidered veins.

How a cup opens. Each cup is two felt halves meeting along a stitched seam. Open, together they make a
round bowl whose rim is low at the front and back, where the pearl shows, and rises at either side into a
horn that curls back inward: the crescent seen from the front, a notched ball from the side (OPEN, SIDE and
THREE-QUARTER panels). Closed, the same felt runs on up and folds to a point over the pearl (CLOSED panel).
No rigid hinge maps one onto the other, so the halves are one parametric surface sampled at five openings
(0, 1/4, 1/2, 3/4, 1). The closed sample is the mesh; the others are morph targets blended two at a time,
which keeps every in-between on the designed path. Bones carry the stems, the heads' lift and the sepals.
Light off changes only the pearl material's emission at runtime, so the open shape is the same by construction.

Measurements are design choices; the sheet makes no dimension claim. Blender is Z up and the plant faces -Y;
the glTF exporter turns that into Y up, facing +Z.
"""
import math, sys
from pathlib import Path
import bpy, bmesh
from mathutils import Vector, Matrix, Quaternion, noise

OUT = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else Path(".")
OUT.mkdir(parents=True, exist_ok=True)

U = 1.30            # design units to metres: about 0.5 m to the closed tip of the taller cup
FPS = 24
SEED = 20261220     # noise offset for the felt nap; fixed so rebuilds are identical
BASE_LEVEL = 0.5                      # the cup mesh itself is the half-open sample ...
LEVELS = (0.0, 0.25, 0.75, 1.0, 1.05)  # ... and these openings are its morph targets; 1.05 holds the overshoot (peak 1.045)
# Two limits of the D-063 packer shape this. It stores morph weights unsigned and clamps them to 0..1, and it stores
# morph normal deltas as signed bytes clamped to -1..1. Measured from a closed base, the open cup's normal deltas
# reach 1.8, so the packed cup shaded wrongly when open. From a half-open base every target stays inside the range.

def P(x, y, z):
    return Vector((x * U, y * U, z * U))

def hexlin(h):
    h = h.lstrip("#")
    f = lambda x: x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))

# palette: the plan's six swatches, plus hues read off the sheet (inner cup, stems, embroidered veins, pebbles)
COL = {
    "petal": "#B596BD", "petal_inner": "#CDB8D4", "stitch": "#F7E6C9", "pearl": "#F7EAD2",
    "stem": "#74865A", "leaf": "#8DA673", "sepal": "#7F9663", "vein": "#D9B24E",
    "soil": "#776044", "pebble": "#A39A8E", "receptacle": "#74865A",
}

# ---------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
scene.unit_settings.system = "METRIC"
coll = scene.collection

# ---------------------------------------------------------------- mesh helpers
def make_object(name, verts, faces, uvs=None, part=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    if mesh.validate(verbose=False):
        raise RuntimeError("invalid mesh " + name)
    bm = bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh); bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    if uvs is not None:
        layer = mesh.uv_layers.new(name="UVMap")
        for loop in mesh.loops:
            layer.data[loop.index].uv = uvs[loop.vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    coll.objects.link(obj)
    obj["part"] = part or name
    return obj

def sheet(outer, inner, uv=None):
    """Closed slab between two matching grids (rows x cols); four boundary strips close it."""
    nI, nJ = len(outer), len(outer[0])
    verts = [v for row in outer for v in row] + [v for row in inner for v in row]
    o = lambda i, j: i * nJ + j
    n = lambda i, j: nI * nJ + i * nJ + j
    faces = []
    for i in range(nI - 1):
        for j in range(nJ - 1):
            faces.append((o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1)))
            faces.append((n(i, j), n(i, j + 1), n(i + 1, j + 1), n(i + 1, j)))
    for i in range(nI - 1):
        faces.append((o(i, 0), n(i, 0), n(i + 1, 0), o(i + 1, 0)))
        faces.append((o(i, nJ - 1), o(i + 1, nJ - 1), n(i + 1, nJ - 1), n(i, nJ - 1)))
    for j in range(nJ - 1):
        faces.append((o(0, j), o(0, j + 1), n(0, j + 1), n(0, j)))
        faces.append((o(nI - 1, j), n(nI - 1, j), n(nI - 1, j + 1), o(nI - 1, j + 1)))
    uvs = None
    if uv:
        g = [(j / (nJ - 1), i / (nI - 1)) for i in range(nI) for j in range(nJ)]
        uvs = g + g
    return verts, faces, uvs

def frames_along(points):
    """Parallel-transport frames (tangent, normal, binormal) along a polyline."""
    tans = []
    for k in range(len(points)):
        a, b = points[max(k - 1, 0)], points[min(k + 1, len(points) - 1)]
        tans.append((b - a).normalized())
    ref = Vector((0, 0, 1)) if abs(tans[0].z) < 0.9 else Vector((1, 0, 0))
    nrm = tans[0].cross(ref).normalized()
    out = []
    for t in tans:
        nrm = (nrm - t * nrm.dot(t)).normalized()
        out.append((t, nrm, t.cross(nrm)))
    return out

def tube(points, radii, sides=8):
    verts, faces, uvs = [], [], []
    fr = frames_along(points)
    for k, (p, r) in enumerate(zip(points, radii)):
        t, nrm, bin_ = fr[k]
        for s in range(sides):
            a = 2 * math.pi * s / sides
            verts.append(p + (nrm * math.cos(a) + bin_ * math.sin(a)) * r)
            uvs.append((s / sides, k / (len(points) - 1)))
    for k in range(len(points) - 1):
        for s in range(sides):
            a, b = k * sides + s, k * sides + (s + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    for end, k in (("start", 0), ("end", len(points) - 1)):
        c = len(verts); verts.append(points[k].copy()); uvs.append((0.5, k / (len(points) - 1)))
        for s in range(sides):
            a, b = k * sides + s, k * sides + (s + 1) % sides
            faces.append((a, b, c) if end == "start" else (b, a, c))
    return verts, faces, uvs

def ellipsoid(center, axes, rings=6, segs=10):
    """axes: 3x3 Matrix whose columns are the semi-axes."""
    verts, faces, uvs = [], [], []
    for i in range(1, rings):
        th = math.pi * i / rings
        for j in range(segs):
            ph = 2 * math.pi * j / segs
            verts.append(center + axes @ Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))))
            uvs.append((j / segs, 1 - i / rings))
    top, bot = len(verts), len(verts) + 1
    verts += [center + axes @ Vector((0, 0, 1)), center + axes @ Vector((0, 0, -1))]
    uvs += [(0.5, 1), (0.5, 0)]
    for i in range(rings - 2):
        for j in range(segs):
            a, b = i * segs + j, i * segs + (j + 1) % segs
            faces.append((a, b, b + segs, a + segs))
    for j in range(segs):
        faces.append((top, (j + 1) % segs, j))
        last = (rings - 2) * segs
        faces.append((bot, last + j, last + (j + 1) % segs))
    return verts, faces, uvs

def lathe(profile, frame, segs=16):
    """profile: [(radius, height)] from bottom pole to top pole; frame: 4x4 local-to-armature Matrix."""
    verts, faces, uvs = [], [], []
    rings = profile[1:-1]
    for i, (r, h) in enumerate(rings):
        for j in range(segs):
            a = 2 * math.pi * j / segs
            verts.append(frame @ Vector((r * math.cos(a), r * math.sin(a), h)))
            uvs.append((j / segs, (i + 1) / (len(profile) - 1)))
    bot, top = len(verts), len(verts) + 1
    verts += [frame @ Vector((0, 0, profile[0][1])), frame @ Vector((0, 0, profile[-1][1]))]
    uvs += [(0.5, 0), (0.5, 1)]
    for i in range(len(rings) - 1):
        for j in range(segs):
            a, b = i * segs + j, i * segs + (j + 1) % segs
            faces.append((a, b, b + segs, a + segs))
    last = (len(rings) - 1) * segs
    for j in range(segs):
        faces.append((bot, (j + 1) % segs, j))
        faces.append((top, last + j, last + (j + 1) % segs))
    return verts, faces, uvs

def catmull(ctrl, n):
    pts = [ctrl[0] * 2 - ctrl[1]] + ctrl + [ctrl[-1] * 2 - ctrl[-2]]
    out = []
    segs = len(ctrl) - 1
    for k in range(n):
        u = k / (n - 1) * segs
        i = min(int(u), segs - 1); t = u - i
        p0, p1, p2, p3 = pts[i], pts[i + 1], pts[i + 2], pts[i + 3]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out

def head_frame(base, axis, scale):
    z = axis.normalized()
    y = (Vector((0, 1, 0)) - z * z.y).normalized()
    x = y.cross(z)
    m = Matrix((x, y, z)).transposed().to_4x4() @ Matrix.Diagonal((scale * U, scale * U, scale * U, 1))
    m.translation = base
    return m

def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)

# ---------------------------------------------------------------- layout (design units, before U)
HEADS = {
    # bottom of the cup (head origin), cup axis, size; A is the taller cup on the viewer's left
    "A": dict(base=P(-0.042, 0.004, 0.252), axis=Vector((-0.17, 0.0, 1)), s=1.55),
    "B": dict(base=P(0.074, -0.016, 0.176), axis=Vector((0.40, -0.08, 1)), s=1.30),
}
FORK = P(0.002, 0.0, 0.098)
STEMS = {
    "A": [P(0.0, 0.0, 0.084), P(-0.006, 0.002, 0.140), P(-0.024, 0.004, 0.196), P(-0.035, 0.004, 0.226)],
    "B": [P(0.002, 0.0, 0.084), P(0.022, -0.005, 0.120), P(0.048, -0.012, 0.149), P(0.060, -0.014, 0.164)],
}

# ---------------------------------------------------------------- the cup surface (head units, origin at the cup's bottom pole)
RBC, RBO, TH = 0.038, 0.046, 0.0060   # bowl radius low down; the open wall's radius near the rim; felt thickness
A_LO = 28.0                      # where the felt leaves the receptacle (polar angle from the bottom, degrees)
ZCC = RBC                        # bowl centre; the lower bowl is the same curve closed and open
A_FRONT, A_SIDE = 57.0, 132.0    # open rim: low at front and back, a horn curling past the equator at each side
A_TIP = 178.5                    # closed: each half runs up to the bud's point
GAP = 0.0008                     # half the seam's gap
NS, NPHI = 15, 15                # rows from base to rim, columns from front seam to back seam
def a_open(phi):
    return A_FRONT + (A_SIDE - A_FRONT) * abs(math.cos(math.radians(phi))) ** 2.0
def meridian(s, phi, k):
    """(rho, z) of the outer felt, s 0..1 from base ring to rim, at openness k. Closed and open are blended in
    polar form (angle, radius, centre), so every point travels on an arc, as felt folding back would."""
    ac = A_LO + (A_TIP - A_LO) * s
    ao = A_LO + (a_open(phi) - A_LO) * s
    rc = RBC * (1 + 0.30 * smooth((ac - 90) / 90))            # closed: runs on up into the bud's point
    ro = RBC + (RBO - RBC) * smooth((ao - 40) / 55)            # open: the wall widens toward the rim and horns
    taper_c = 1 - 0.32 * smooth((ac - 112) / 66)
    a = math.radians(ac + (ao - ac) * k)
    r = rc + (ro - rc) * k
    taper = taper_c + (1 - taper_c) * k
    return r * math.sin(a) * taper, ZCC - r * math.cos(a)
def cup_point(side, s, phi, k, depth=0.0):
    """Point on one half: s 0..1 base to rim, phi -90 (front seam) .. 90 (back seam), depth 0 outer .. 1 inner."""
    rho, z = meridian(s, phi, k)
    e = 0.002
    r0, z0 = meridian(max(s - e, 0), phi, k); r1, z1 = meridian(min(s + e, 1), phi, k)
    tr, tz = r1 - r0, z1 - z0
    ln = math.hypot(tr, tz) or 1.0
    nr, nz = tz / ln, -tr / ln                      # outward normal in the meridian plane
    t = TH * depth
    rho_i = max(rho - t * nr, 0.2 * rho)
    z_i = z - t * nz
    ph = math.radians(phi if side > 0 else 180 - phi)
    return Vector((rho_i * math.cos(ph) + side * GAP, rho_i * math.sin(ph), z_i)), Vector((nr * math.cos(ph), nr * math.sin(ph), nz))

def cup_shape(key, k):
    """Every vertex of one cup (both halves and their stitches) at openness k, in armature space, in fixed order."""
    f = HEADS[key]["frame"]
    verts = []
    for side in (-1, 1):
        outer, inner = [], []
        for i in range(NS):
            s = i / (NS - 1)
            orow, irow = [], []
            for j in range(NPHI):
                phi = -90 + 180 * j / (NPHI - 1)
                orow.append(f @ cup_point(side, s, phi, k)[0]); irow.append(f @ cup_point(side, s, phi, k, 1.0)[0])
            outer.append(orow); inner.append(irow)
        verts += [v for row in outer for v in row] + [v for row in inner for v in row]
    # running stitch parallel to the rim, a little below it: horn to horn under the pearl when open
    for side in (-1, 1):
        for q in range(STITCHES):
            phi = -78 + 156 * (q + 0.5) / STITCHES
            c, nrm = cup_point(side, 0.80, phi, k)
            ahead, _ = cup_point(side, 0.80, phi + 2.0, k)
            tang = (ahead - c).normalized()
            nrm = (nrm - tang * nrm.dot(tang)).normalized()
            centre = c + nrm * 0.0004
            side_ax = tang.cross(nrm).normalized()
            axes = Matrix((side_ax * 0.0011, nrm * 0.0010, tang * 0.0030)).transposed()
            gv, _, _ = ellipsoid(centre, axes, rings=4, segs=6)
            verts += [f @ p for p in gv]
    return verts

STITCHES = 7
def cup_topology():
    faces, uvs, kinds = [], [], []
    off = 0
    for side in (-1, 1):
        dummy = [[Vector() for _ in range(NPHI)] for _ in range(NS)]
        _, fc, uv = sheet(dummy, dummy, uv=True)
        faces += [tuple(i + off for i in face) for face in fc]; uvs += uv
        n = NS * NPHI
        kinds += ["petal"] * n + ["petal_inner"] * n
        off += 2 * n
    for side in (-1, 1):
        for q in range(STITCHES):
            gv, gf, gu = ellipsoid(Vector(), Matrix.Identity(3), rings=4, segs=6)
            faces += [tuple(i + off for i in face) for face in gf]; uvs += gu
            kinds += ["stitch"] * len(gv)
            off += len(gv)
    return faces, uvs, kinds

# receptacle (a felt cushion the cup's felt springs from), pearl resting in it, sepals hugging the bowl
RECEPTACLE = [(0.0, -0.016), (0.0060, -0.014), (0.0110, -0.006), (0.0165, 0.0005), (0.0186, 0.0030),
              (0.0160, 0.0057), (0.0120, 0.0073), (0.0060, 0.0081), (0.0, 0.0082)]
PEARL_R = 0.0165
PEARL_Z = 0.0082 + PEARL_R - 0.0006     # 0.6 mm into the cushion: nestled, never floating
SEPAL_AZ = (90, 210, 330)

# ---------------------------------------------------------------- parts
parts = {}   # name -> (object, weights {bone: w} or callable(index, co), colour key or callable(index, co))

def cups(key):
    faces, uvs, kinds = cup_topology()
    obj = make_object(f"Cup{key}", cup_shape(key, 0.0), faces, uvs, part="cup")
    parts[obj.name] = (obj, {f"Head{key}": 1.0}, lambda idx, co, kinds=kinds: kinds[idx])

def receptacle_and_pearl(key):
    f = HEADS[key]["frame"]
    v, fc, uv = lathe(RECEPTACLE, f, segs=16)
    o = make_object(f"Receptacle{key}", v, fc, uv, part="receptacle")
    parts[o.name] = (o, {f"Head{key}": 1.0}, "receptacle")
    v, fc, uv = ellipsoid(Vector((0, 0, PEARL_Z)), Matrix.Diagonal((PEARL_R, PEARL_R, PEARL_R * 0.97)), rings=10, segs=16)
    o = make_object(f"Pearl{key}", [f @ p for p in v], fc, uv, part="pearl")
    parts[o.name] = (o, {f"Head{key}": 1.0}, "pearl")

def sepal_point(az, t, s, depth):
    a = math.radians(az)
    radial, tang = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
    al = math.radians(14 + 42 * t)
    rr = RBC + 0.0030 + 0.007 * t * t
    w = 0.0085 * math.sin(math.pi * min(1, t * 0.9 + 0.1)) ** 0.8 + 0.0012
    centre = radial * (rr * math.sin(al)) + Vector((0, 0, ZCC - rr * math.cos(al)))
    nrm = radial * math.sin(al) - Vector((0, 0, math.cos(al)))
    p = centre + tang * (s * w) + nrm * (0.0016 * s * s)
    return p + nrm * (0.0009 * (1 - 2 * depth))

def sepals(key):
    f = HEADS[key]["frame"]
    for k, az in enumerate(SEPAL_AZ):
        outer = [[f @ sepal_point(az, i / 9, -1 + 2 * j / 4, 0) for j in range(5)] for i in range(10)]
        inner = [[f @ sepal_point(az, i / 9, -1 + 2 * j / 4, 1) for j in range(5)] for i in range(10)]
        v, fc, uv = sheet(outer, inner, uv=True)
        o = make_object(f"Sepal{key}_{k}", v, fc, uv, part="sepal")
        parts[o.name] = (o, {f"Sepal{key}_{k}": 1.0}, "sepal")

def stem(key):
    ctrl = STEMS[key][:]
    hd = HEADS[key]
    ax = hd["axis"].normalized()
    tip = hd["base"] + ax * (-0.006 * hd["s"] * U)
    pre = tip - ax * 0.016 * U
    pts = catmull(ctrl + [pre, tip], 26)
    radii = [(0.0094 - 0.0018 * k / (len(pts) - 1)) * U for k in range(len(pts))]
    v, fc, uv = tube(pts, radii, sides=8)
    o = make_object(f"Stem{key}", v, fc, uv, part="stem")
    ring = 8
    def weights(idx, co, n=len(pts)):
        k = min(idx // ring, n - 1) if idx < n * ring else (0 if idx == n * ring else n - 1)
        t = k / (n - 1)
        root = 1 - smooth(t / 0.22)
        s2 = smooth((t - 0.38) / 0.48)
        return {"Root": root, f"Stem{key}1": max(0.0, 1 - root - s2), f"Stem{key}2": s2}
    parts[o.name] = (o, weights, "stem")
    return pts

def trunk():
    pts = catmull([P(0, 0, -0.008), P(0.0, 0.0, 0.05), FORK], 10)
    v, fc, uv = tube(pts, [0.0108 * U] * len(pts), sides=10)
    o = make_object("Trunk", v, fc, uv, part="stem")
    parts[o.name] = (o, {"Root": 1.0}, "stem")

LEAVES = [  # azimuth (deg, from +X; -Y is the front), length, width, lift
    (184, 0.150, 0.112, 1.00), (356, 0.146, 0.108, 0.95), (296, 0.112, 0.090, 0.80),
    (124, 0.124, 0.096, 0.90), (60, 0.118, 0.090, 0.85),
]
def leaf_surface(L, W, lift, t, s):
    w = max(W * 0.5 * math.sin(math.pi * min(1.0, t ** 0.62)) ** 0.55, 0.0034 if t < 0.16 else 0.0012)
    if t > 0.18:
        w *= 0.86 + 0.14 * abs(math.cos(4.5 * math.pi * t))     # the scalloped edge
    x = 0.010 + L * t
    y = s * w
    # rises from the crown, arches, and lets the broad tip droop back toward the soil; edges turn up a little
    z = 0.008 + lift * (0.072 * math.sin(math.pi * t ** 0.8) * (1 - 0.30 * t)) + 0.07 * s * s * w
    return Vector((x, y, z))

def leaf(k, az, L, W, lift):
    rot = Matrix.Rotation(math.radians(az), 4, "Z") @ Matrix.Diagonal((U, U, U, 1))
    def at(t, s, off):
        p = leaf_surface(L, W, lift, t, s)
        pt = leaf_surface(L, W, lift, min(t + 0.01, 1), s) - leaf_surface(L, W, lift, max(t - 0.01, 0), s)
        ps = leaf_surface(L, W, lift, t, min(s + 0.05, 1)) - leaf_surface(L, W, lift, t, max(s - 0.05, -1))
        nrm = pt.cross(ps).normalized()
        if nrm.z < 0: nrm = -nrm
        return rot @ (p + nrm * off)
    n, m = 22, 6
    th = lambda t: 0.0013 if t > 0.15 else 0.0022
    outer = [[at(i / (n - 1), -1 + 2 * j / (m - 1), th(i / (n - 1))) for j in range(m)] for i in range(n)]
    inner = [[at(i / (n - 1), -1 + 2 * j / (m - 1), -th(i / (n - 1))) for j in range(m)] for i in range(n)]
    v, fc, uv = sheet(outer, inner, uv=True)
    o = make_object(f"Leaf{k}", v, fc, uv, part="leaf")
    parts[o.name] = (o, {"Root": 1.0}, "leaf")
    # embroidered veins: a midrib and four pairs of branches, couched on the upper face
    verts, faces, uvs = [], [], []
    paths = [[(0.06 + 0.84 * q / 8, 0.0) for q in range(9)]]
    for t0, reach in ((0.28, 0.70), (0.44, 0.74), (0.60, 0.70), (0.75, 0.58)):
        for sgn in (-1, 1):
            paths.append([(t0 + 0.13 * q / 3, sgn * reach * (q / 3) ** 0.9) for q in range(4)])
    for path in paths:
        pts = [at(t, s, 0.0022) for t, s in path]
        rad = [0.0015 * U * (1 - 0.35 * q / (len(pts) - 1)) for q in range(len(pts))]
        gv, gf, gu = tube(pts, rad, sides=3)
        off = len(verts)
        verts += gv; uvs += gu; faces += [tuple(i + off for i in face) for face in gf]
    o = make_object(f"Veins{k}", verts, faces, uvs, part="vein")
    parts[o.name] = (o, {"Root": 1.0}, "vein")

def ground():
    prof = [(0.0, -0.012), (0.074, -0.012), (0.074, -0.004), (0.060, 0.004), (0.036, 0.0105), (0.012, 0.0135), (0.0, 0.014)]
    v, fc, uv = lathe(prof, Matrix.Diagonal((U, U * 0.92, U, 1)), segs=20)
    v = [p + Vector((0, 0, 0.0025 * U * noise.noise(p * 40 + Vector((SEED % 97, 3, 5))))) if p.z > -0.01 * U else p for p in v]
    o = make_object("Soil", v, fc, uv, part="soil")
    parts[o.name] = (o, {"Root": 1.0}, "soil")
    verts, faces, uvs = [], [], []
    for (x, y, rx, ry, rz) in ((-0.050, -0.040, 0.012, 0.009, 0.006), (0.030, -0.052, 0.010, 0.008, 0.005),
                               (0.058, 0.022, 0.011, 0.009, 0.006), (-0.034, 0.046, 0.009, 0.008, 0.005)):
        gv, gf, gu = ellipsoid(P(x, y, 0.003), Matrix.Diagonal((rx * U, ry * U, rz * U)), rings=5, segs=10)
        off = len(verts); verts += gv; uvs += gu; faces += [tuple(i + off for i in face) for face in gf]
    o = make_object("Pebbles", verts, faces, uvs, part="pebble")
    parts[o.name] = (o, {"Root": 1.0}, "pebble")

# ---------------------------------------------------------------- build geometry
for key, hd in HEADS.items():
    hd["frame"] = head_frame(hd["base"], hd["axis"], hd["s"])
trunk()
stem_pts = {k: stem(k) for k in HEADS}
for key in HEADS:
    receptacle_and_pearl(key)
    sepals(key)
    cups(key)
for k, (az, L, W, lift) in enumerate(LEAVES):
    leaf(k, az, L, W, lift)
ground()

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("MoonbellRig")
rig = bpy.data.objects.new("MoonbellRig", arm_data)
coll.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
def bone(name, head, tail, parent=None, roll_ref=None):
    b = eb.new(name); b.head, b.tail = head, tail
    if roll_ref is not None:
        b.align_roll(roll_ref)
    if parent: b.parent = eb[parent]; b.use_connect = False
    return b
bone("Root", P(0, 0, 0), P(0, 0, 0.06))
for key, hd in HEADS.items():
    pts = stem_pts[key]
    mid = pts[len(pts) // 2]
    bone(f"Stem{key}1", pts[0], mid, "Root")
    bone(f"Stem{key}2", mid, hd["base"], f"Stem{key}1")
    f = hd["frame"]
    ax = hd["axis"].normalized()
    yax = (f.to_3x3() @ Vector((0, 1, 0))).normalized()
    bone(f"Head{key}", hd["base"], hd["base"] + ax * 0.03 * U * hd["s"], f"Stem{key}2", roll_ref=yax)
    for k, az in enumerate(SEPAL_AZ):
        bone(f"Sepal{key}_{k}", f @ sepal_point(az, 0, 0, 0.5), f @ sepal_point(az, 1, 0, 0.5), f"Head{key}")
bpy.ops.object.mode_set(mode="OBJECT")

for name, (obj, w, _) in parts.items():
    obj.parent = rig
    mod = obj.modifiers.new("Rig", "ARMATURE"); mod.object = rig
    groups = {}
    for v in obj.data.vertices:
        ws = w(v.index, v.co) if callable(w) else w
        for bname, val in ws.items():
            if val <= 0: continue
            if bname not in groups:
                groups[bname] = obj.vertex_groups.new(name=bname)
            groups[bname].add([v.index], val, "REPLACE")

NAP = {"petal": 0.09, "petal_inner": 0.07, "leaf": 0.13, "sepal": 0.12, "stem": 0.10, "soil": 0.16,
       "pebble": 0.12, "vein": 0.05, "stitch": 0.04, "pearl": 0.035, "receptacle": 0.10}
def paint(nap):
    for name, (obj, _, ck) in parts.items():
        me = obj.data
        attr = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        me.color_attributes.active_color = attr
        for v in me.vertices:
            key = ck(v.index, v.co) if callable(ck) else ck
            c = hexlin(COL[key])
            if nap:
                p = v.co / U
                fine = noise.noise(p * 260 + Vector((SEED % 101, 7, 11)))      # the nap of the fibres
                broad = noise.noise(p * 38 + Vector((13, SEED % 89, 2)))        # tonal mottling of the wool
                k = 1 + NAP[key] * (0.55 * fine + 0.45 * broad)
                c = tuple(min(1.0, x * k) for x in c)
            attr.data[v.index].color = (*c, 1.0)

def base_material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    ca = nt.nodes.new("ShaderNodeVertexColor"); ca.layer_name = "Col"
    nt.links.new(ca.outputs["Color"], bs.inputs["Base Color"])
    # The exporter also writes the unlinked default as baseColorFactor, which would darken every colour by 20 %.
    bs.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bs.inputs["Roughness"].default_value = 0.9
    bs.inputs["Metallic"].default_value = 0.0
    bs.inputs["Specular IOR Level"].default_value = 0.3
    return m

felt, pearl = base_material("Moonbell_Felt"), base_material("Moonbell_Pearl")
for name, (obj, _, _) in parts.items():
    obj.data.materials.append(pearl if name.startswith("Pearl") else felt)
paint(nap=False)

def save(fname):
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / fname), compress=False)
    print("saved", OUT / fname)
scene.frame_start, scene.frame_end = 0, 102
save("moonbell-01-geometry.blend")

# ---------------------------------------------------------------- morphs: the sampled openings
for key in HEADS:
    obj = bpy.data.objects[f"Cup{key}"]
    base = cup_shape(key, BASE_LEVEL)
    for v, p in zip(obj.data.vertices, base):
        v.co = p
    obj.shape_key_add(name="Basis", from_mix=False)
    for lv in LEVELS:
        kb = obj.shape_key_add(name=f"Open{int(round(lv * 100)):03d}", from_mix=False)
        for i, p in enumerate(cup_shape(key, lv)):
            kb.data[i].co = p

def morph_weights(k):
    """Piecewise-linear blend of the two sampled openings around k (the base counts as one). Weights stay in 0..1."""
    grid = sorted(LEVELS + (BASE_LEVEL,))
    k = min(max(k, grid[0]), grid[-1])
    w = {l: 0.0 for l in LEVELS}
    i = max(j for j in range(len(grid) - 1) if grid[j] <= k)
    f = (k - grid[i]) / (grid[i + 1] - grid[i])
    if grid[i] in w: w[grid[i]] += 1 - f
    if grid[i + 1] in w: w[grid[i + 1]] += f
    return w

# ---------------------------------------------------------------- clips, as functions of time, baked per frame
def pchip(keys):
    """Monotone cubic through (t, v) keys (Fritsch-Carlson): smooth, and no wobble between keys."""
    ts, vs = [k[0] for k in keys], [k[1] for k in keys]
    n = len(keys)
    d = [(vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]) for i in range(n - 1)]
    m = [d[0]] + [0.0 if d[i - 1] * d[i] <= 0 else 2 / (1 / d[i - 1] + 1 / d[i]) for i in range(1, n - 1)] + [d[-1]]
    def f(t):
        if t <= ts[0]: return vs[0]
        if t >= ts[-1]: return vs[-1]
        i = max(j for j in range(n - 1) if ts[j] <= t)
        h = ts[i + 1] - ts[i]; x = (t - ts[i]) / h
        h00, h10, h01, h11 = 2*x**3 - 3*x**2 + 1, x**3 - 2*x**2 + x, -2*x**3 + 3*x**2, x**3 - x**2
        return h00 * vs[i] + h10 * h * m[i] + h01 * vs[i + 1] + h11 * h * m[i + 1]
    return f

# Opening, 4.25 s: the bud swells and lifts, the tip parts, the horns rise and curl, a touch past and back.
# B starts a quarter second after A, so the pair reads as two flowers, not one mechanism.
op_k = pchip([(0, 0), (0.45, 0.015), (1.1, 0.12), (2.2, 0.62), (2.95, 1.045), (3.45, 0.99), (3.9, 1.0), (4.25, 1.0)])
op_lift = pchip([(0, 0), (0.6, 2.5), (2.0, 3.0), (3.2, 1.6), (4.25, 1.5)])
# Closing, 5 s: slower, no overshoot; the horns fold back up and meet over the pearl
cl_k = pchip([(0, 1), (0.6, 0.97), (2.6, 0.5), (4.3, 0.06), (5.0, 0)])
cl_lift = pchip([(0, 1.5), (5.0, 0)])
CLIPS = {
    "Opening": (4.25, lambda t, d: dict(k=op_k(t - d), lift=op_lift(t - d), sepal=13 * min(1, op_k(t - d - 0.15)), sway=0)),
    "Closing": (5.0, lambda t, d: dict(k=cl_k(t - d), lift=cl_lift(t - d), sepal=13 * min(1, cl_k(t - d + 0.15)), sway=0)),
    "Sway":    (6.0, lambda t, d: dict(k=1.0, lift=1.5, sepal=13, sway=t / 6.0)),
}
DELAY = {"A": 0.0, "B": 0.25}

rig.animation_data_create()
pb = rig.pose.bones
for b in pb:
    b.rotation_mode = "QUATERNION"
def q_about(bname, axis_arm, deg):
    """Rotation about an armature-space axis, in the bone's rest frame (pose rotations are bone-local)."""
    m = rig.data.bones[bname].matrix_local.to_3x3()
    return Quaternion((m.inverted() @ axis_arm).normalized(), math.radians(deg))
def set_pose(key, st, ph):
    f3 = HEADS[key]["frame"].to_3x3().normalized()
    hy = f3 @ Vector((0, 1, 0))
    sgn = -1 if key == "A" else 1
    pb[f"Head{key}"].rotation_quaternion = q_about(f"Head{key}", hy, -sgn * st["lift"])
    for k, az in enumerate(SEPAL_AZ):
        a = math.radians(az)
        tang = f3 @ Vector((-math.sin(a), math.cos(a), 0))
        # positive relaxes the sepal outward, away from the cup (probe-checked: the tip moves off the axis)
        pb[f"Sepal{key}_{k}"].rotation_quaternion = q_about(f"Sepal{key}_{k}", tang, st["sepal"])
    a, b, c = (math.sin(2 * math.pi * ph), math.sin(2 * math.pi * ph + 1.3), math.cos(2 * math.pi * ph))
    amp = 1.0 if key == "A" else -0.9
    pb[f"Stem{key}1"].rotation_quaternion = q_about(f"Stem{key}1", Vector((0, 1, 0)), amp * (a if key == "A" else b)) @ \
                                            q_about(f"Stem{key}1", Vector((1, 0, 0)), 0.6 * c * abs(amp))
    pb[f"Stem{key}2"].rotation_quaternion = q_about(f"Stem{key}2", Vector((0, 1, 0)), 0.9 * amp * (b if key == "A" else a))
    keys = bpy.data.objects[f"Cup{key}"].data.shape_keys.key_blocks
    for lv, w in morph_weights(st["k"]).items():
        keys[f"Open{int(round(lv * 100)):03d}"].value = w

cup_keys = {key: bpy.data.objects[f"Cup{key}"].data.shape_keys for key in HEADS}
for key in HEADS:
    cup_keys[key].animation_data_create()
for kb_set in cup_keys.values():
    for kb in kb_set.key_blocks[1:]:
        kb.slider_min, kb.slider_max = -1.0, 2.0
for clip, (dur, fn) in CLIPS.items():
    arm_act = bpy.data.actions.new(clip); arm_act.use_fake_user = True
    rig.animation_data.action = arm_act
    key_acts = {}
    for key in HEADS:
        ka = bpy.data.actions.new(f"{clip}_Cup{key}"); ka.use_fake_user = True
        cup_keys[key].animation_data.action = ka; key_acts[key] = ka
    frames = int(round(dur * FPS))
    for fr in range(frames + 1):
        t = fr / FPS
        for key in HEADS:
            set_pose(key, fn(t, DELAY[key] if clip != "Sway" else 0.0), fn(t, 0)["sway"])
        for b in pb:
            b.keyframe_insert("rotation_quaternion", frame=fr)
        for key in HEADS:
            for kb in cup_keys[key].key_blocks[1:]:
                kb.keyframe_insert("value", frame=fr)
    for act in [arm_act] + list(key_acts.values()):
        for fc in act.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
    # NLA tracks named for the clip, so the exporter merges bones and morphs into one glTF animation
    tr = rig.animation_data.nla_tracks.new(); tr.name = clip
    tr.strips.new(clip, 0, arm_act)
    rig.animation_data.action = None
    for key in HEADS:
        tr = cup_keys[key].animation_data.nla_tracks.new(); tr.name = clip
        tr.strips.new(clip, 0, key_acts[key])
        cup_keys[key].animation_data.action = None

# leave the file showing the closed rest pose
for b in pb:
    b.rotation_quaternion = (1, 0, 0, 0)
for key in HEADS:
    for kb in cup_keys[key].key_blocks[1:]:
        kb.value = 0.0
save("moonbell-02-animation.blend")

# ---------------------------------------------------------------- materials
paint(nap=True)
for m in (felt, pearl):
    bs = m.node_tree.nodes["Principled BSDF"]
    # the game's felt sheen (render/playcanvas.js: sheen 0.32/0.30/0.28 in gamma space, sheenGloss 0.35)
    bs.inputs["Sheen Weight"].default_value = 1.0
    bs.inputs["Sheen Tint"].default_value = (0.082, 0.071, 0.061, 1.0)
    bs.inputs["Sheen Roughness"].default_value = 0.65
bs = pearl.node_tree.nodes["Principled BSDF"]
bs.inputs["Emission Color"].default_value = (*hexlin("#FFE2A8"), 1.0)
bs.inputs["Emission Strength"].default_value = 0.55
save("moonbell-03-materials.blend")
print("MOONBELL_BUILD_OK", len(parts), "parts")
