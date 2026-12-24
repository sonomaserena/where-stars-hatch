# The Little Universe mock-ups (D-122): builds the far-off planet and its neighbours and draws them on a clear background.
# blender -b -P scene.py -- PARTS OUT.png morning|night [percent] [samples]
import bpy, sys, json, math, struct
import numpy as np
from mathutils import Matrix, Vector, noise
A = sys.argv[sys.argv.index('--') + 1:]
PARTS, OUT, WHEN = A[:3]; PCT = int(A[3]) if len(A) > 3 else 100; SPP = int(A[4]) if len(A) > 4 else 96
NIGHT = WHEN == 'night'; SEASON = 'winter' if NIGHT else 'spring'
R = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
W, H, D = 750, 1094, 30
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
def px(x, y, depth=0): k = (D + depth) / D; return Vector(((x - W / 2) / 100 * k, depth, (H / 2 - y) / 100 * k))

# ---------- materials ----------
MATS = {}
def felt(name, col=None, rough=.95, sheen=.6, bump=.35, scale=9, glow=None, vcol=False, blush=None, metal=0, mottle=.16):
    if name in MATS: return MATS[name]
    col = col or '#ffd68a'
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .5
    co = N.new('ShaderNodeTexCoord')
    if vcol: src = N.new('ShaderNodeVertexColor'); src.layer_name = 'Col'; c = src.outputs[0]
    else: src = N.new('ShaderNodeRGB'); src.outputs[0].default_value = (*lin(col), 1); c = src.outputs[0]
    if blush:   # cheeks, dusted on
        for q, rad in blush:
            d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = q; L.new(co.outputs['Object'], d.inputs[0])
            r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0; r.inputs[2].default_value = rad; r.inputs[3].default_value = .75; r.inputs[4].default_value = 0; r.interpolation_type = 'SMOOTHSTEP'; L.new(d.outputs['Value'], r.inputs[0])
            x = N.new('ShaderNodeMixRGB'); L.new(r.outputs[0], x.inputs[0]); L.new(c, x.inputs[1]); x.inputs[2].default_value = (*lin('#ee8f98'), 1); c = x.outputs[0]
    t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .7; L.new(co.outputs['Object'], t.inputs['Vector'])
    if mottle:
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - mottle; r.inputs[4].default_value = 1 + mottle; L.new(t.outputs[0], r.inputs[0])
        x = N.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L.new(c, x.inputs[0]); L.new(r.outputs[0], x.inputs['Scale']); c = x.outputs[0]
    L.new(c, b.inputs['Base Color']); b.inputs['Sheen Tint'].default_value = (1, .95, .9, 1)
    if bump:
        u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .03; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    if glow: b.inputs['Emission Color'].default_value = (*lin(glow[0]), 1); b.inputs['Emission Strength'].default_value = glow[1]
    MATS[name] = m; return m
yarn = lambda c, **k: felt('yarn' + c, c, sheen=.45, bump=.15, scale=40, mottle=.1, **k)

# ---------- shapes ----------
ROOT = None
def mesh(name, P, F, mat, col=None, smooth=True, M=None, parent=None):
    me = bpy.data.meshes.new(name); P = np.asarray(P, float); F = np.asarray(F)
    me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel()); n = F.shape[1]
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, n, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    if col is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.asarray(col, np.float32).ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(mat)
    if M is not None: o.matrix_world = M
    if parent: o.parent = parent
    return o
def tube(P, r, seg=8, closed=False):
    P = np.asarray(P, float); n = len(P)
    T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    A = np.zeros_like(P); a = np.cross(T[0], [0, 0, 1]); a = a if np.linalg.norm(a) > .1 else np.cross(T[0], [1, 0, 0])
    for i in range(n): a = a - T[i] * a.dot(T[i]); a /= np.linalg.norm(a) + 1e-12; A[i] = a
    B = np.cross(T, A); r = np.broadcast_to(r, n); t = np.arange(seg) / seg * 2 * np.pi
    V = P[:, None] + r[:, None, None] * (A[:, None] * np.cos(t)[None, :, None] + B[:, None] * np.sin(t)[None, :, None])
    i = np.arange(n if closed else n - 1); s = np.arange(seg); I, Q = np.meshgrid(i, s, indexing='ij'); J = (I + 1) % n; K = (Q + 1) % seg
    return V.reshape(-1, 3), np.stack([I * seg + Q, I * seg + K, J * seg + K, J * seg + Q], -1).reshape(-1, 4), A, B
def join(L):
    V, F, k = [], [], 0
    for v, f in L: V.append(v); F.append(f + k); k += len(v)
    return np.concatenate(V), np.concatenate(F)
def ply(P, r, closed=False, twist=None, plies=3, seg=6):   # real spun yarn: plies turning round one another
    P = np.asarray(P, float); _, _, A, B = tube(P, r, 3, closed); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); w = 2 * np.pi / (twist or r * 7)
    if closed: tot = s[-1] + np.linalg.norm(P[0] - P[-1]); w = 2 * np.pi * round(w * tot / 2 / np.pi) / tot
    return [tube(P + r * .5 * (A * np.cos(s * w + k * 2 * np.pi / plies)[:, None] + B * np.sin(s * w + k * 2 * np.pi / plies)[:, None]), r * .56, seg, closed)[:2] for k in range(plies)]
def curve(pts, n=40):
    pts = np.asarray(pts, float); P = np.vstack([2 * pts[0] - pts[1], pts, 2 * pts[-1] - pts[-2]]); out = []
    for t in np.linspace(0, len(pts) - 1 - 1e-6, n):
        i = int(t); f = t - i; a, b, c, d = P[i:i + 4]; out.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(out)
def ball(name, r, mat, M=None, scale=(1, 1, 1), lump=.012, parent=None, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; o.name = name; me = o.data; P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)
    if lump: P *= (1 + lump * np.array([noise.noise(Vector(p * 2.1) + Vector((len(name), 3, 1))) + .4 * noise.noise(Vector(p * 6)) for p in P]))[:, None]
    me.vertices.foreach_set('co', (P * np.array(scale) * r).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); me.materials.append(mat)
    if parent: o.parent = parent
    o.matrix_local = M or Matrix(); return o
def lathe(prof, seg=32):
    prof = np.array(prof, float); t = np.arange(seg) / seg * 2 * np.pi; V = np.stack([prof[:, :1] * np.cos(t), prof[:, :1] * np.sin(t), np.repeat(prof[:, 1:], seg, 1)], -1).reshape(-1, 3)
    I, Q = np.meshgrid(np.arange(len(prof) - 1), np.arange(seg), indexing='ij'); K = (Q + 1) % seg; return V, np.stack([I * seg + Q, I * seg + K, (I + 1) * seg + K, (I + 1) * seg + Q], -1).reshape(-1, 4)
def fuzz(o, count, px_, width=.35, curl=1., mat=None):      # loose fibres, px_ long on her phone
    mod = o.modifiers.new('fuzz', 'PARTICLE_SYSTEM'); s = mod.particle_system.settings; s.type = 'HAIR'; s.count = count; L = px_ / 100; s.hair_length = L; s.hair_step = 3
    s.use_advanced_hair = True; s.factor_random = L * .12 * curl; s.brownian_factor = L * .10 * curl; s.root_radius = 1; s.tip_radius = .3; s.radius_scale = width / 100
    if mat: o.data.materials.append(mat)
    s.material = len(o.data.materials)
def empty(name, M): o = bpy.data.objects.new(name, None); S.collection.objects.link(o); o.matrix_world = M; return o

# ---------- a sewn face, on a ball of radius r looking down -y, tipped the way it looks ----------
DARK = '#4a3038'
def on(r, x, z): y = -math.sqrt(max(1e-6, 1 - x * x - z * z)); return Vector((x, y, z)) * r
def face(parent, r, eyes=('shut', 'shut'), k=1., look=(0, 0), M=Matrix(), col=DARK, up=1.03, smile=1.):
    g = []
    for side, how in zip((-1, 1), eyes):
        cx, cz = side * .34 * k, .06 * k
        if how == 'shut':
            g += ply([on(r * up, cx + math.cos(a) * .135 * k, cz + (math.sin(a) * .10 + .03) * k) for a in np.linspace(math.pi * 1.06, math.pi * 1.94, 22)], .021 * k * r)
            for a in (1.18, 1.5, 1.82): g += [tube([on(r * up, cx + math.cos(a * math.pi) * q * k, cz + (math.sin(a * math.pi) * q * .74 + .03) * k) for q in (.135, .195)], .011 * k * r)[:2]]
        else:
            e = ball('eye', .10 * k * r, felt('bead', '#2b1d26', rough=.12, sheen=0, bump=0, mottle=0), M @ Matrix.Translation(on(r * up * .985, cx, cz + .01 * k)), (1, .55, 1.14), 0, parent, 4)
            ball('spark', .032 * k * r, felt('spark', '#ffffff', glow=('#ffffff', 1.2), sheen=0, bump=0), M @ Matrix.Translation(on(r * up * 1.05, cx + (.03 + look[0] * .04) * k, cz + (.045 + look[1] * .05) * k)), (1, .5, 1), 0, parent, 3)
            g += ply([on(r * up * 1.02, cx + math.cos(a) * .125 * k, cz + (math.sin(a) * .135 + .015) * k) for a in np.linspace(math.pi * .12, math.pi * .88, 18)], .016 * k * r)
    g += ply([on(r * up, math.cos(a) * .10 * k, (-.17 + math.sin(a) * .075 * smile) * k) for a in np.linspace(math.pi * 1.05, math.pi * 1.95, 18)], .017 * k * r)
    V, F = join(g); mesh('face', V, F, yarn(col), parent=parent).matrix_local = M
def cheeks(r, k=1., M=Matrix()): return [(tuple(M @ on(r, s * .52 * k, -.13 * k)), .24 * k * r) for s in (-1, 1)]

# ---------- the far-off planet, from the garden's own shapes ----------
def part(name):
    b = open(f'{PARTS}/{name}.bin', 'rb').read(); n, t = struct.unpack('<II', b[:8]); P = np.frombuffer(b, '<f4', n * 3, 8).reshape(-1, 3); C = np.frombuffer(b, '<f4', n * 4, 8 + n * 12).reshape(-1, 4); I = np.frombuffer(b, '<u4', t * 3, 8 + n * 28).reshape(-1, 3)
    return np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).astype(float), C.copy(), I
def ll(lat, lon): a, b = math.radians(lat), math.radians(lon); return Vector((math.cos(a) * math.sin(b), -math.cos(a) * math.cos(b), math.sin(a)))
def stand(lat, lon, high=1., turn=0., sink=.05): n = ll(lat, lon); q = n.to_track_quat('Z', 'Y'); return Matrix.Translation(n * (7 - sink)) @ q.to_matrix().to_4x4() @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Scale(high, 4)
def world():
    g = empty('world', Matrix.Translation(px(375, 760)) @ Matrix.Rotation(math.radians(27), 4, 'X') @ Matrix.Rotation(math.radians(-4), 4, 'Y') @ Matrix.Scale(1.92 / 7, 4))
    P, C, I = part('planet'); n = P / 7; path = 1 - C[:, 3:4]; grass, frost = np.array(lin('#8fb05f')), np.array(lin('#e9e9fb'))
    low = np.array([noise.noise(Vector(p * 2.4)) for p in n])[:, None]; spot = np.array([noise.noise(Vector(p * 5) + Vector((9, 2, 4))) for p in n])[:, None]
    base = grass * (1 + .28 * low) + np.array(lin('#b7c779')) * np.clip(spot, 0, 1) * .5
    if NIGHT: base = frost * (1 + .06 * low) * (1 - np.clip(spot - .28, 0, 1) * .9) + grass * .5 * np.clip(spot - .28, 0, 1)
    way = np.array(lin('#d9cbb8' if NIGHT else '#ecd3a0')); C[:, :3] = base * (1 - path) + way * path; C[:, 3] = 1
    P = P * (1 + .010 * low + .006 * spot - .008 * path)
    o = mesh('ground', P, I, felt('ground', vcol=True, scale=1.6, bump=.5, mottle=.12), C, parent=g); fuzz(o, 60000 if PCT > 60 else 25000, 2.6 if NIGHT else 4.2, .45, 1, felt('blade', '#efeefc' if NIGHT else '#9dbb62', bump=0))
    st = []      # it's a pincushion, so it has seams
    for lon in (-58, 47):
        for lat in np.arange(-70, 62, 5.2): st += ply([ll(lat + q * 3, lon) * (7.1 + .07 * math.sin(math.pi * q)) for q in np.linspace(0, 1, 7)], .055)
    mesh('seams', *join(st), yarn('#fff3df'), parent=g)
    V = felt('things', vcol=True, scale=3, bump=.25, mottle=.1); lamp = felt('lamp', '#ffd68a', glow=('#ffb757', 9 if NIGHT else 4), bump=0, sheen=0, mottle=0)
    big = Matrix.Translation((0, 0, 7)) @ Matrix.Rotation(math.radians(-27), 4, 'Z') @ Matrix.Scale(1.36, 4) @ Matrix.Translation((0, 0, -7.0))
    P, C, I = part('home-' + SEASON); r = np.hypot(P[:, 0], P[:, 1]); roof = (P[:, 2] > 9.25) & (np.hypot(P[:, 0] - .75, P[:, 1] - .55) > .34); C[roof, :3] = lin('#c96f86')
    mesh('home', P, I, V, C, M=big, parent=g); P, C, I = part('homeglow-' + SEASON); mesh('windows', P, I, lamp, M=big, parent=g)
    prof = np.array([[2.13, 9.30], [1.87, 9.74], [1.47, 10.32], [1.02, 10.97], [.57, 11.62], [.24, 12.17], [.03, 12.46]]); sh = []; sc = []; rows = 15
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))])
    for j in range(rows):      # felt shingles, over the roof she knows
        s = d[-1] * (j / rows) ** 1.02; rr, zz = np.interp(s, d, prof[:, 0]), np.interp(s, d, prof[:, 1]); r2, z2 = np.interp(s + .2, d, prof[:, 0]), np.interp(s + .2, d, prof[:, 1]); m = max(5, round(2 * math.pi * rr / .36))
        for i in range(m):
            a = (i + .5 * (j % 2)) / m * 2 * math.pi; up = Vector(((r2 - rr) * math.cos(a), (r2 - rr) * math.sin(a), z2 - zz)).normalized(); side = Vector((-math.sin(a), math.cos(a), 0)); out = side.cross(up)
            M = Matrix((side * .2, up * .27, out * .055)).transposed().to_4x4(); M.translation = Vector(((rr + .03) * math.cos(a), (rr + .03) * math.sin(a), zz + .12)) + out * .03
            u, v = np.meshgrid(np.linspace(0, math.pi, 7), np.arange(12) / 12 * 2 * math.pi, indexing='ij'); q = np.stack([np.sin(u) * np.cos(v), np.sin(u) * np.sin(v), np.cos(u)], -1).reshape(-1, 3); q = q @ np.array(M.to_3x3()).T + np.array(M.translation)
            A_, B_ = np.meshgrid(np.arange(6), np.arange(12), indexing='ij'); f = np.stack([A_ * 12 + B_, A_ * 12 + (B_ + 1) % 12, (A_ + 1) * 12 + (B_ + 1) % 12, (A_ + 1) * 12 + B_], -1).reshape(-1, 4)
            c = np.array(lin(['#d98c9c', '#cf7c90', '#e29fab', '#d58496'][R.integers(4)])); snow = NIGHT and (j > 7 + 2.2 * noise.noise(Vector((math.cos(a) * 1.6, math.sin(a) * 1.6, 3))) * 2 or R.random() < .12)
            sh.append((q, f)); sc.append(np.tile([*(np.array(lin('#f3f1ff')) if snow else c), 1], (len(q), 1)))
    P, F = join(sh); mesh('shingles', P, F, V, np.concatenate(sc), M=big, parent=g)
    if NIGHT: P, C, I = part('cozy-winter'); mesh('strand', P, I, felt('strand', '#ffdf9e', glow=('#ffc46b', 5), bump=0, sheen=0), M=big, parent=g)
    for i, (x, z, s) in enumerate([(1.15, 14.1, .32), (1.5, 14.8, .44), (1.35, 15.7, .56), (1.9, 16.6, .5)]): o = ball(f'smoke{i}', s, felt('smoke', '#efe6f2', bump=.5, scale=4), Matrix.Translation((x, -.2, z)), (1.15, 1, .9), .12, g, 4); fuzz(o, 1500, 4, .4, 1.6)
    dock = Matrix.Scale(1.009, 4)
    for n_, m in (('dock-', V), ('dockglow-', lamp)): P, C, I = part(n_ + SEASON); mesh(n_, P, I, m, C, M=dock, parent=g)
    P, C, I = part('water-' + SEASON); mesh('water', P * 1.004, I, felt('water', '#6cbcc0' if not NIGHT else '#4d8bb4', rough=.25, sheen=0, bump=.08, scale=1.2), C, parent=g)
    # the Angler, small, with the hat that gives them away
    A_ = stand(18.6, -11, 1.1, 0, -.15); ball('angler', .42, felt('coat', '#4f8a86'), A_ @ Matrix.Translation((0, 0, .62)), (1, .85, 1.25), .03, g, 4); ball('head', .27, felt('skin', '#8d5a3c'), A_ @ Matrix.Translation((0, 0, 1.32)), (1, 1, 1), .02, g, 4)
    P, C, I = part('hat'); mesh('hat', P * 1.25, I, felt('straw', '#f2c14e', scale=5), C, parent=g).matrix_local = A_ @ Matrix.Translation((0, 0, 1.46)) @ Matrix.Rotation(.12, 4, 'X')
    mesh('rod', *join([tube(curve([(.35, 0, .7), (1.2, -.1, 1.6), (2.1, -.2, 2.0)], 14), .04)[:2], tube([(2.1, -.2, 2.0), (2.3, -.6, .1)], .018)[:2]]), yarn('#7a5638'), parent=g).matrix_local = A_
    # fewer trees, and smaller, so the house and the pond keep the outline
    trees = [('nightcap', 47, -52, 3.5, .5), ('cloudblossom', 33, 72, 2.3, 0), ('whispering', 5, 83, 2.4, 1), ('woodland', 14, -80, 2.6, 2), ('cloudblossom', 22, -47, 2.2, 1.4), ('cloudblossom', -16, -72, 2.3, 3), ('apple', -27, -34, 2.0, .3), ('mitten', -29, 38, 2.0, 0), ('woodland', -20, 72, 2.3, 2), ('moonleaf', -48, 2, 2.0, 1)]
    bush = [('garden', 53, -14, .9, 0), ('berry', 34, -28, .85, 1), ('moonshrub', 2, -30, .9, 2), ('garden', 27, 42, .85, 1), ('berry', -8, 45, .9, 0), ('moonshrub', -12, -14, .9, 0), ('garden', -6, -50, .85, 0)]
    leaf = felt('leaf', vcol=True, scale=4, bump=.2, sheen=.35, mottle=.1)
    for k, lat, lon, h, t in trees + bush: P, C, I = part(f'{k}-{SEASON}'); C[:, 3] = 1; mesh(k, P, I, leaf, C, parent=g).matrix_local = stand(lat, lon, h * 1.0, t, .12)
    if not NIGHT:      # French knots in the grass
        for i, c in enumerate(['#fff3df', '#f3a9bd', '#c3a9ee', '#ffd76e']):
            L = []
            while len(L) < 34:
                la, lo = R.uniform(-45, 62), R.uniform(-80, 80); p = ll(la, lo) * 7.1
                if abs(lo) < 7 or (p - Vector((1.83, -6.6, 1.4))).length < 3 or (la > 50 and abs(lo) < 60): continue
                u, v = np.meshgrid(np.linspace(0, math.pi, 6), np.arange(8) / 8 * 2 * math.pi, indexing='ij'); a, b = np.meshgrid(np.arange(5), np.arange(8), indexing='ij'); L.append((np.stack([np.sin(u) * np.cos(v), np.sin(u) * np.sin(v), np.cos(u)], -1).reshape(-1, 3) * R.uniform(.07, .12) + np.array(p), np.stack([a * 8 + b, a * 8 + (b + 1) % 8, (a + 1) * 8 + (b + 1) % 8, (a + 1) * 8 + b], -1).reshape(-1, 4)))
            mesh('knots', *join(L), yarn(c), parent=g)
    # the telescope, fat and brass, nearly as tall as the house, and pointed at you
    T = stand(47, 56, 1.3); brass = felt('brass', '#d9a441', rough=.28, metal=.85, sheen=0, bump=.05, mottle=.05); wood = felt('leg', '#8a5f42', bump=.2)
    legs = [tube([(0, 0, 2.5), (math.cos(a) * 1.0, math.sin(a) * 1.0, -.1)], [.13, .1])[:2] for a in (.4, 2.5, 4.6)]; mesh('legs', *join(legs), wood, parent=g).matrix_local = T
    aim = (g.matrix_world @ T).inverted() @ Vector((26, -D, 17)); q = aim.normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(); TT = T @ Matrix.Translation((0, 0, 2.9)) @ q
    mesh('scope', *lathe([(0.001, -1.7), (.3, -1.7), (.3, -1.1), (.44, -1.05), (.44, .1), (.5, .12), (.5, .25), (.6, .3), (.66, 1.5), (.8, 1.52), (.8, 1.78), (.66, 1.78), (.64, 1.55)]), brass, parent=g).matrix_local = TT
    mesh('lens', *lathe([(0.001, 1.66), (.4, 1.64), (.67, 1.58)]), felt('lens', '#cfe6ff', rough=.05, glow=('#ffe2a0', .35), sheen=0, bump=0, mottle=0), parent=g).matrix_local = TT
    ball('knob', .2, felt('ribbon', '#a99bc9'), T @ Matrix.Translation((0, 0, 2.5)), parent=g, sub=3)

# ---------- the neighbours ----------
def tip(x, z, roll=0): return Matrix.Rotation(roll, 4, 'Y') @ Matrix.Rotation(math.radians(x), 4, 'Z') @ Matrix.Rotation(math.radians(z), 4, 'X')      # turned right, nodding down
def jupiter(x, y, r, eyes, turn=(0, 0), roll=.16):
    g = empty('jupiter', Matrix.Translation(px(x, y, 3)) @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(r / 100 * 1.1, 4)); ball('core', .95, yarn('#8a5a4a'), parent=g)
    bands = ['#c98a63', '#efd9b4', '#d9a06c', '#f6e8cf', '#b96f55', '#eec99a', '#f6e8cf', '#c98a63', '#e8bd77', '#a96a58', '#efd9b4', '#c99a78']; bag = {}; n = 66; t = np.linspace(0, 2 * np.pi, 260, endpoint=False)
    for i in range(n):
        s = (i + .5) / n * 2 - 1; la = math.asin(s) if abs(s) < 1 else 0; la = (i + .5) / n * math.pi - math.pi / 2
        a, b = R.normal(0, .035), R.uniform(0, 6.28); q = la + a * np.sin(t + b) + .012 * np.sin(3 * t + i); rr = 1 + .012 * np.sin(2 * t + b)
        c = bands[int((i / n) * len(bands) + R.normal(0, .12)) % len(bands)]; bag.setdefault(c, []).extend(ply(np.stack([np.cos(q) * np.cos(t), np.cos(q) * np.sin(t), np.sin(q)], 1) * rr[:, None], .029, True, seg=5))
    for c, L in bag.items(): mesh('wind', *join(L), yarn(c), parent=g)
    M = tip(*turn); q = []      # the red spot is a little coil
    c0 = M @ on(1.05, -.40, -.62); nrm = c0.normalized(); a = nrm.cross(Vector((0, 0, 1))).normalized(); b = nrm.cross(a)
    mesh('spot', *join(ply([c0 + (a * math.cos(w) * 1.35 + b * math.sin(w)) * (.012 + w * .0072) for w in np.linspace(0, 19, 150)], .024)), yarn('#c4554d'), parent=g)
    end = curve([on(1.02, .72, -.55), (.95, -.75, -.86), (1.22, -.6, -1.02), (1.42, -.5, -.86), (1.34, -.5, -.68), (1.18, -.5, -.80), (1.32, -.5, -1.10), (1.72, -.5, -1.12)], 150); mesh('end', *join(ply(end, .028)), yarn('#e8bd77'), parent=g)
    for s in (-1, 1): p = M @ on(1.045, s * .5, -.13); o = ball('cheek', .115, felt('blush', '#eb8d92'), Matrix.Translation(p) @ p.to_track_quat('Z', 'Y').to_matrix().to_4x4(), (1.2, .9, .12), 0, g, 4); fuzz(o, 900, 2, .3)
    face(g, 1, eyes, 1.0, (-.6, -.8), M, up=1.055)
def soft(name, x, y, r, col, eyes, turn, roll=0, k=1., bands=None, depth=3, hair=9000, look=(0, 0), glow=None):
    g = empty(name, Matrix.Translation(px(x, y, depth)) @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(r / 100 * (D + depth) / D, 4)); M = tip(*turn); m = felt(name, col, scale=5, bump=.4, blush=cheeks(1, k, M), glow=glow); o = ball(name + 'ball', 1, m, parent=g); fuzz(o, hair, max(1.6, r * .045), .32)
    for la, c in bands or []: t = np.linspace(0, 2 * np.pi, 200, endpoint=False); mesh('band', *join(ply(np.stack([math.cos(la) * np.cos(t), math.cos(la) * np.sin(t), np.full(200, math.sin(la))], 1) * 1.015, .03, True)), yarn(c), parent=g)
    face(g, 1, eyes, k, look, M); return g
def saturn(x, y, r, eyes, turn):
    g = soft('saturn', x, y, r, '#eccb8f', eyes, turn, .34, .92, [(-.62, '#d9a06c'), (-.78, '#fff3df'), (.62, '#d9a06c'), (.80, '#fff3df')], hair=16000)
    L = []; t = np.linspace(0, 2 * np.pi, 420, endpoint=False); T = Matrix.Rotation(math.radians(17), 4, 'X')      # a crocheted doily for a ring
    ring = lambda q, w, wob=0, n=0, z=0: L.extend(ply(np.stack([(q + wob * np.abs(np.sin(n * t / 2))) * np.cos(t), (q + wob * np.abs(np.sin(n * t / 2))) * np.sin(t), z + 0 * t], 1), w, True, seg=5))
    ring(1.30, .024); ring(1.36, .018); ring(1.58, .02); ring(1.64, .016); ring(1.84, .018); ring(1.88, .024, .15, 40); ring(1.98, .016, .10, 40)
    for a in np.arange(80) / 80 * 2 * np.pi:
        for s in (-1, 1): L.append(tube([(q * math.cos(a + s * w), q * math.sin(a + s * w), 0) for q, w in ((1.36, .0), (1.47, .028), (1.58, .039))], .014, 5)[:2])
        L.append(tube([(q * math.cos(a), q * math.sin(a), 0) for q in (1.64, 1.84)], .015, 5)[:2])
    mesh('doily', *join(L), yarn('#fff3df'), parent=g).matrix_local = T
def moon(x, y, r, side=1):
    turn = (12 * side, 10); g = soft('moon', x, y, r, '#f1ead9', ('open', 'open'), turn, -.1 * side, .95, hair=9000, look=(side * .3, -.8), glow=('#fff0cf', .42 if NIGHT else .16)); M = tip(*turn)
    for u, w, q in ((-.62, .5, .17), (.05, .68, .12), (.6, .38, .14), (.72, -.3, .1), (-.35, -.62, .13), (.28, -.66, .17)):
        p = M @ on(1.012, u, w); T = Matrix.Translation(p) @ p.to_track_quat('Z', 'Y').to_matrix().to_4x4(); ball('crater', q, felt('crater', '#d6cbbd', scale=8), T, (1, 1, .12), .02, g, 4)
        mesh('stitch', *join([tube([(math.cos(a) * q * e, math.sin(a) * q * e, .028) for e in (.84, 1.16)], .012, 5)[:2] for a in np.arange(12) / 12 * 6.283]), yarn('#b3a3a8'), parent=g).matrix_local = T
    # the station, on top, and the washing
    B = Matrix.Rotation(.22 * side, 4, 'Y') @ Matrix.Translation((0, -.15, .97)); tin = felt('tin', '#8fb6b8', rough=.4, metal=.3, sheen=.1, bump=.1)
    mesh('tin', *lathe([(.001, 0), (.34, 0), (.38, .08), (.36, .34), (.26, .47), (.12, .52), (.001, .53)]), tin, parent=g).matrix_local = B; mesh('band', *lathe([(.385, .06), (.40, .09), (.385, .13)]), felt('ribbon', '#a99bc9'), parent=g).matrix_local = B
    for a in (-.75, 0, .75): ball('port', .072, felt('lampS', '#ffd68a', glow=('#ffb757', 6), bump=0, sheen=0), B @ Matrix.Translation((math.sin(a) * .36, -math.cos(a) * .36, .24)), sub=3, parent=g, lump=0)
    mesh('mast', *join([tube([(0, 0, .5), (0, 0, .85)], .018)[:2], tube([(side * .98, -.12, -.40), (side * 1.02, -.12, .60)], .022)[:2]]), felt('leg', '#8a5f42'), parent=g).matrix_local = B; ball('tipstar', .06, felt('lampS', ''), B @ Matrix.Translation((0, 0, .9)), sub=3, parent=g, lump=0)
    line = curve([(side * .24, -.12, .50), (side * .64, -.14, .44), (side * 1.02, -.12, .58)], 30); mesh('line', *tube(line, .010, 5)[:2], yarn('#fff3df'), parent=g).matrix_local = B
    for i, c in ((5, '#e98a7a'), (11, '#fff3df'), (17, '#98c48c'), (23, '#ad94ea')):
        p = Vector(line[i]); w, h = (.062, .16) if i != 11 else (.095, .14); f = ball('wash', 1, felt('wash' + c, c), B @ Matrix.Translation(p - Vector((0, 0, h * .9))) @ Matrix.Rotation(R.uniform(-.2, .2), 4, 'Y'), (w, .03, h), .05, g, 3)
        if i != 11: ball('toe', 1, felt('wash' + c, c), B @ Matrix.Translation(p + Vector((side * .035, 0, -h * 1.75))), (.075, .024, .042), 0, g, 3)
    return g, g.matrix_basis @ B @ Vector((side * .3, -.35, .2))
def astronaut(x, y, r, frm, roll=.35, side=1):
    g = empty('astronaut', Matrix.Translation(px(x, y, -1)) @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Rotation(-.35 * side, 4, 'Z') @ Matrix.Scale(r / 100, 4)); suit = felt('suit', '#f7f0e4', scale=7); trim = felt('trim', '#e07f6d', scale=7)
    B = lambda n, p, s, m=suit, rot=0: ball(n, 1, m, Matrix.Translation(p) @ Matrix.Rotation(rot, 4, 'Y'), s, .02, g, 4)
    B('body', (0, 0, -.12), (.40, .32, .46)); B('head', (0, -.03, .52), (.42, .38, .39)); B('visor', (0, -.20, .52), (.30, .25, .24), felt('visor', '#2e2b57', rough=.06, sheen=0, bump=0, mottle=0)); B('glint', (-.12, -.425, .62), (.055, .02, .035), felt('spark', ''), .5)
    B('armL', (-.46, 0, .14), (.13, .13, .30), suit, -.75); B('handL', (-.68, 0, .36), (.13, .12, .13), trim); B('armR', (.46, 0, -.02), (.13, .13, .28), suit, -.9 + 1.57 * 1.0); B('handR', (.66, 0, -.18), (.13, .12, .13), trim)
    B('legL', (-.2, 0, -.66), (.155, .15, .30), suit, .15); B('bootL', (-.25, -.04, -.95), (.17, .2, .12), trim); B('legR', (.24, 0, -.62), (.155, .15, .30), suit, -.4); B('bootR', (.38, -.04, -.88), (.17, .2, .12), trim, -.4)
    B('pack', (0, .32, .02), (.34, .18, .40), felt('ribbon', '#a99bc9')); B('star', (0, -.31, -.06), (.09, .03, .09), felt('gold', '#e8bd77'))
    a = Vector(frm); b = g.matrix_basis @ Vector((-.2 * side, .1, -.25)); m = (a + b) / 2; d = b - a; s = Vector((-d.z, 0, d.x)) * .45; SW = side * 1.0
    mesh('tether', *join(ply(curve([a, a + d * .2 + s * SW, a + d * .55 + s * SW * 1.1, a + d * .75 + s * SW * .2, a + d * .92 - s * SW * .3, b], 160), .022)), yarn('#e98a7a'))
def star(name, x, y, r, col, roll, eyes, turn, look):
    g = empty(name, Matrix.Translation(px(x, y, -2)) @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Scale(r / 100, 4)); n, m = 160, 26; t = np.linspace(0, 2 * np.pi, n, endpoint=False); rim = .80 + .19 * np.cos(5 * (t - np.pi / 2)) + .012 * np.cos(10 * (t - np.pi / 2)); P = []; 
    for s in (-1, 1):
        for q in np.linspace(0, 1, m): P.append(np.stack([rim * q * np.cos(t), s * .34 * np.sqrt(np.clip(1 - q ** 2.6, 0, 1)) * (.78 + .22 * (rim if True else 1)), rim * q * np.sin(t)], 1))
    I, Q = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); K = (Q + 1) % n; F = np.stack([I * n + Q, I * n + K, (I + 1) * n + K, (I + 1) * n + Q], -1).reshape(-1, 4); F = np.concatenate([F, F[:, ::-1] + m * n])
    zf = lambda u, w: Vector((u, -.335, w)); o = mesh(name, np.concatenate(P), F, felt(name, col, scale=6, glow=(col, .35), blush=[((s * .36, -.33, -.10), .17) for s in (-1, 1)]), parent=g); fuzz(o, 9000, 2.6, .35)
    st = [ply([Vector((q * rim[i] * math.cos(t[i]), y_, q * rim[i] * math.sin(t[i]))) for q, y_ in ((.86, -.225), (.96, -.13), (1.015, 0))], .017) for i in range(0, n, 5)]; mesh('edge', *join(sum(st, [])), yarn('#fff3df'), parent=g); L = []
    for s, how in zip((-1, 1), eyes):
        if how == 'shut': L += ply([zf(s * .2 + math.cos(a) * .085, .06 + math.sin(a) * .06) for a in np.linspace(math.pi * 1.05, math.pi * 1.95, 18)], .017)
        else: ball('eye', .078, felt('bead', ''), Matrix.Translation(zf(s * .2 + look[0] * .02, .05)), (1, .5, 1.15), 0, g, 4); ball('spark', .026, felt('spark', ''), Matrix.Translation(zf(s * .2 + .02 + look[0] * .035, .085) + Vector((0, -.045, 0))), (1, .5, 1), 0, g, 3)
    L += ply([zf(math.cos(a) * .065, -.09 + math.sin(a) * .05) for a in np.linspace(math.pi * 1.05, math.pi * 1.95, 14)], .014); mesh('starface', *join(L), yarn(DARK), parent=g)
def ship(x, y, r, side=1):
    g = empty('ship', Matrix.Translation(px(x, y, -1)) @ Matrix.Rotation(1.12 * side, 4, 'Y') @ Matrix.Scale(r / 100, 4)); V, F = lathe([(.001, -.8), (.28, -.78), (.42, -.4), (.45, .1), (.36, .55), (.18, .88), (.001, 1.0)]); mesh('hull', V, F, felt('hull', '#fff3df', scale=6), parent=g)
    mesh('nose', *lathe([(.37, .54), (.20, .89), (.001, 1.03)]), felt('nose', '#d98c9c'), parent=g); mesh('belt', *lathe([(.445, -.42), (.47, -.34), (.46, -.26)]), felt('ribbon', ''), parent=g)
    for a in (0, 2.09, 4.19): ball('fin', 1, felt('nose', ''), Matrix.Rotation(a + .5, 4, 'Z') @ Matrix.Translation((.46, 0, -.66)) @ Matrix.Rotation(-.45, 4, 'Y'), (.2, .05, .32), 0, g, 3)
    ball('port', .17, felt('lampS', ''), Matrix.Translation((0, -.40, .22)), (1, .5, 1), 0, g, 4); ball('seal', .1, felt('trim', '#e07f6d'), Matrix.Translation((0, -.42, -.12)), (1, .5, 1), 0, g, 3)
def cloud(name, spots, col, depth):
    for i, (x, y, r) in enumerate(spots): o = ball(f'{name}{i}', r / 100, felt('wool' + col, col, scale=3, bump=.6, mottle=.05), Matrix.Translation(px(x, y, depth + R.uniform(-.4, .4))), (1.15, .8, .92), .22, None, 5); fuzz(o, int(90 * r), 7, .4, 2)

world()
if NIGHT:
    jupiter(545, 212, 128, ('shut', 'open'), (-16, 14)); m, hook = moon(150, 268, 66, 1); astronaut(232, 420, 40, hook, .42)
    soft('uranus', 78, 470, 27, '#a9d6d6', ('shut', 'shut'), (8, 6), 1.5, 1.05, [(-.75, '#e8f6f2'), (.75, '#e8f6f2')], hair=4000); soft('mars', 690, 468, 22, '#cf7a5c', ('shut', 'shut'), (-14, 6), -.15, 1.1, hair=3500)
    star('starA', 88, 742, 52, '#ffb09a', -.12, ('open', 'open'), 26, (1, 0)); star('starB', 664, 700, 52, '#a8d69c', .12, ('open', 'open'), -26, (-1, 0)); ship(640, 912, 30, -1)
    cloud('c', [(-10, 1075, 92), (92, 1092, 70), (175, 1106, 52), (760, 1070, 96), (655, 1096, 72), (560, 1110, 50)], '#cfc6f2', -3)
else:
    saturn(236, 236, 92, ('open', 'shut'), (14, -10)); m, hook = moon(612, 190, 56, -1); astronaut(520, 336, 37, hook, -.35, -1)
    soft('venus', 664, 436, 29, '#e9b3c4', ('shut', 'shut'), (-12, 6), -.12, 1.1, hair=4000); soft('mercury', 72, 432, 17, '#b9a9d8', ('shut', 'shut'), (10, 6), .2, 1.15, hair=2500)
    star('starA', 86, 640, 47, '#ffdb82', .20, ('shut', 'shut'), 14, (1, 0)); star('starB', 152, 604, 47, '#c0aaf2', -.24, ('open', 'open'), -14, (-1, -.2)); ship(660, 622, 30, 1)
    cloud('c', [(-10, 1078, 92), (92, 1096, 70), (175, 1110, 52), (760, 1072, 96), (655, 1098, 72), (560, 1112, 50)], '#ffe6e2', -3)

# ---------- light and camera ----------
def lamp(kind, loc, energy, col, size=6):
    l = bpy.data.lights.new('l', kind); l.energy = energy; l.color = lin(col); o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'SUN': l.angle = .18
lamp('SUN', (-6, -9, 9), 3.1 if NIGHT else 4.3, '#dcdcff' if NIGHT else '#ffe9cc'); lamp('SUN', (9, 3, 2), 2.0 if NIGHT else 1.6, '#b79cff' if NIGHT else '#ff9fc0')
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*lin('#6f68c8' if NIGHT else '#b7a4e0'), 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55 if NIGHT else .75
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = (0, -D, 0); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_fit = 'VERTICAL'; c.angle = 2 * math.atan(H / 200 / D)
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.use_adaptive_sampling = True; S.cycles.max_bounces = 5; S.cycles.device = 'CPU'; S.render.film_transparent = True; S.cycles_curves.shape = 'RIBBONS'
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = W * 2, H * 2, PCT; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = OUT
bpy.ops.render.render(write_still=True)
