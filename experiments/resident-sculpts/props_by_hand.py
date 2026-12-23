"""Props made or finished by hand, from the pictures in assets/<name>/reference/.
From the repository root, with trimesh, manifold3d and pymeshfix installed: python3 experiments/resident-sculpts/props_by_hand.py [name ...]
Each prop is a GLB of closed pieces named by colour or by how they move. The Angler's rod is in the Angler's own units; the rest are sized to a hand later."""
import trimesh, numpy as np, manifold3d as M, hashlib, os, sys
V = lambda *a: np.array(a, float); rng = np.random.default_rng(19)
def man(g): g.merge_vertices(merge_norm=True, merge_tex=True); m = M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); assert m.status() == M.Error.NoError, m.status(); return m
union = lambda L: M.Manifold.batch_boolean(list(L), M.OpType.Add); hull = lambda P: M.Manifold.hull_points(np.asarray(P, np.float32))
load = lambda n, i: trimesh.load(f'assets/{n}/meshy/{i}/model.glb', force='mesh', process=False)
def tube(P, r, n=8):          # one closed tube through points P, r a number or one per point
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], V(.3, .5, .8)); u /= np.linalg.norm(u); R = []
    for p, t, q in zip(P, T, r): u = u - t * (u @ t); u /= np.linalg.norm(u); w = np.cross(t, u); a = np.linspace(0, 2 * np.pi, n, endpoint=False); R.append(p + q * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
    v = np.vstack(R + [P[:1] - T[:1] * r[0] * .6, P[-1:] + T[-1:] * r[-1] * .6]); m = len(P); f = []
    for i in range(m - 1):
        for j in range(n): a, b, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + j, (i + 1) * n + (j + 1) % n; f += [[a, b, d], [a, d, c]]
    f += [[m * n, (j + 1) % n, j] for j in range(n)] + [[m * n + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n] for j in range(n)]
    return man(trimesh.Trimesh(v, f, process=False))
def lathe(prof, n=64, shape=None):          # turn (radius, height) round the y axis; both ends sit on the axis
    prof = np.asarray(prof, float); a = np.linspace(0, 2 * np.pi, n, endpoint=False); v = [V(0, prof[0][1], 0)]; f = []
    for r, y in prof[1:-1]: v += [V(r * np.sin(q), y, r * np.cos(q)) for q in a]
    v.append(V(0, prof[-1][1], 0)); v = np.array(v); v = shape(v) if shape else v; k = len(prof) - 2
    for j in range(n):
        J = (j + 1) % n; f += [[0, 1 + J, 1 + j], [len(v) - 1, 1 + (k - 1) * n + j, 1 + (k - 1) * n + J]]
        for i in range(k - 1): a0, b0, c0, d0 = 1 + i * n + j, 1 + i * n + J, 1 + (i + 1) * n + j, 1 + (i + 1) * n + J; f += [[a0, b0, d0], [a0, d0, c0]]
    return man(trimesh.Trimesh(v, f, process=False))
def smooth(P, n): P = np.asarray(P, float); from scipy.interpolate import PchipInterpolator as I; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; q = np.linspace(0, t[-1], n); return np.stack([I(t, P[:, k])(q) for k in range(P.shape[1])], 1)
def save(who, name, pieces):
    S = trimesh.Scene(); out = f'assets/{who}/props/{name}-r01.glb'; os.makedirs(os.path.dirname(out), exist_ok=True); t = 0; ok = True
    for k, m in pieces.items(): g = m.to_mesh(); x = trimesh.Trimesh(g.vert_properties[:, :3], g.tri_verts, process=False); ok &= bool(x.is_watertight) and x.volume > 0; t += len(x.faces); S.add_geometry(x, node_name=k, geom_name=k)
    S.export(out); print(f'{out} | {", ".join(pieces)} | {t} triangles | all closed {ok} |', hashlib.sha256(open(out, 'rb').read()).hexdigest())

def apple():
    prof = smooth([(0, .055), (.09, .035), (.20, 0), (.33, .012), (.45, .085), (.54, .225), (.595, .43), (.60, .60), (.565, .76), (.47, .875), (.32, .925), (.17, .90), (.07, .83), (0, .80)], 46)
    def lobes(v): a = np.arctan2(v[:, 0], v[:, 2]); low = np.clip(1 - v[:, 1] / .45, 0, 1); v = v.copy(); v[:, 1] += .015 * low * (1 - np.cos(5 * a)) * np.clip(np.hypot(v[:, 0], v[:, 2]) / .25, 0, 1); k = 1 + .018 * np.cos(5 * a); v[:, 0] *= k; v[:, 2] *= k; return v
    stem = tube(smooth([(0, .72, 0), (0, .92, 0), (-.015, 1.06, .01), (-.04, 1.17, .01)], 14), np.r_[np.full(10, .034), .038, .043, .047, .045], 14)
    s = np.linspace(0, 1, 25); w = .004 + .125 * np.sin(np.pi * s ** .8) ** 1.15; top, bot = [], []; c = np.linspace(-1, 1, 13); G = np.zeros((2, 25, 13, 3))
    for i, q in enumerate(s):
        for j, e in enumerate(c): y = .10 * q - .10 * q * q + .045 * abs(e) * w[i] / .12 - .012 * np.exp(-(e / .12) ** 2) + .0035 * np.sin(9 * np.pi * (q - .25 * abs(e))) * abs(e) * (1 - e * e) * 2.6; G[0, i, j] = (q * .56, y + .012 * (1 - e * e) + .003, e * w[i] + 1e-3 * e); G[1, i, j] = (q * .56, y - .012 * (1 - e * e) - .003, e * w[i] + 1e-3 * e)
    ix = lambda k, i, j: k * 325 + i * 13 + j; f = []
    for i in range(24):
        for j in range(12): f += [[ix(0, i, j), ix(0, i, j + 1), ix(0, i + 1, j + 1)], [ix(0, i, j), ix(0, i + 1, j + 1), ix(0, i + 1, j)], [ix(1, i, j), ix(1, i + 1, j + 1), ix(1, i, j + 1)], [ix(1, i, j), ix(1, i + 1, j), ix(1, i + 1, j + 1)]]
        for j, r in ((0, 0), (12, 1)): a, b, p, q = ix(0, i, j), ix(0, i + 1, j), ix(1, i, j), ix(1, i + 1, j); f += [[a, b, q], [a, q, p]] if r == 0 else [[a, q, b], [a, p, q]]
    for i, r in ((0, 1), (24, 0)):
        for j in range(12): a, b, p, q = ix(0, i, j), ix(0, i, j + 1), ix(1, i, j), ix(1, i, j + 1); f += [[a, b, q], [a, q, p]] if r == 0 else [[a, q, b], [a, p, q]]
    leaf = man(trimesh.Trimesh(G.reshape(-1, 3), f, process=False)); leaf = leaf.rotate([20, -14, 26]).translate([.0, 1.03, .01])
    save('juniper', 'CH-20-apple', {'Apple': lathe(prof, 80, lobes), 'Stem': stem, 'Leaf': leaf})

def pencil():
    def hexa(r, y0, y1): a = np.radians(np.arange(6) * 60); P = V(*[(r * np.cos(q + d), r * np.sin(q + d)) for q in a for d in (-.09, .09)]); return M.CrossSection([P]).extrude(y1 - y0).rotate([-90, 0, 0]).translate([0, y0, 0])
    body = hexa(.058, 0, 1.30); cone = lathe([(0, -.2), (.088, -.2), (.0125, 1.482), (0, 1.482)][0:1] + [(.075, 1.10), (.0125, 1.48), (0, 1.48)], 48); lead = lathe([(0, 1.445), (.0185, 1.445), (.0105, 1.485), (.005, 1.505), (0, 1.508)], 32)
    core = M.Manifold.cylinder(.012, .018, .018, 32).rotate([-90, 0, 0]).translate([0, -.004, 0]); outer = lathe([(0, -1), (.35, -1), (.0125, 1.48), (0, 1.48)], 48)          # sharpening leaves the scalloped edge on the paint
    sharp = lathe([(0, 1.10), (.078, 1.10), (.0125, 1.44), (0, 1.44)], 64); paint = (body ^ (union([M.Manifold.cube([1, 1.14, 1], True).translate([0, .55, 0]), lathe([(0, 1.0), (.094, 1.0), (.0125, 1.44), (0, 1.44)], 64)]))); wood = lathe([(0, 1.02), (.0465, 1.02), (.0465, 1.24), (.0165, 1.45), (0, 1.45)], 64)
    save('juniper', 'CH-20-pencil', {'Paint': paint - core, 'Wood': wood, 'Lead': lead + core})

def rolling_pin():
    b = lathe([(0, -.62), (.150, -.62), (.172, -.612), (.182, -.592), (.182, -.3), (.182, 0), (.182, .3), (.182, .592), (.172, .612), (.150, .62), (0, .62)], 64)
    H = smooth([(0, .58), (.052, .58), (.052, .64), (.047, .67), (.060, .72), (.083, .80), (.090, .87), (.080, .935), (.048, .975), (0, .985)], 40); hd = lathe(H, 48)
    save('mallow', 'CH-22-rolling-pin', {'Barrel': b.rotate([0, 0, -90]), 'Handles': (hd + hd.rotate([180, 0, 0])).rotate([0, 0, -90])})

def rod():
    H = 1.86; knots = np.cumsum(np.r_[.10, rng.uniform(.15, .22, 12)]); knots = knots[knots < H - .10]; ys = np.unique(np.r_[np.arange(.03, H, .03), (knots[:, None] + V(-.016, -.011, -.007, -.002, .002, .007, .011, .016)).ravel()]); r0 = lambda y: .032 - .0185 * (y / H) ** 1.1; r = []
    for y in ys: d = np.abs(knots - y).min(); r.append(r0(y) * (1 + .10 * np.exp(-(d / .03) ** 2)) + (.0035 if .004 < d < .0095 else 0))
    P = [(0, 0), (.029, 0), (.032, .006), *zip(r, ys), (.011, H), (0, H + .004)]; stick = lathe([p for i, p in enumerate(P) if i < 1 or p[1] > P[i - 1][1] - 1e-9], 20)
    ring = [tube([(.0165 * np.cos(q), y, .0165 * np.sin(q)) for q in np.linspace(0, 2 * np.pi * .985, 24)], .0032, 6) for y in (H - .030, H - .024, H - .018)]
    line = smooth([(-.014, H - .022, 0), (-.05, H - .035, 0), (-.085, H - .10, 0), (-.095, H - .3, 0), (-.095, H - 1.06, 0)], 60)
    cork = man(load('angler', '01a2a3a0-bd1b')).scale([.15, .15, .15]).translate([-.095, H - 1.06 - .135, 0])
    save('angler', 'CH-01-rod-and-line', {'Rod': union([stick, *ring]), 'Line': tube(line, .0042, 6), 'Cork': cork})

def lantern():          # the cleaner half of the front pane, read off the sculpt onto an even grid, mirrored, and carried round eight times
    g = load('mothkeeper', '01a2a3a0-95ef'); full = man(g); LO, HI = -.695, .19; ys = np.linspace(LO, HI, 131); c = np.unique(np.r_[np.linspace(0, 1.6, 5), np.linspace(1.6, 16.6, 12), np.linspace(16.6, 20.6, 7), np.linspace(20.6, 22.5, 3)])
    t = -np.radians(c * 21.5 / 22.5); a, y = np.meshgrid(t, ys); d = np.c_[np.sin(a.ravel()), 0 * a.ravel(), np.cos(a.ravel())]          # her ribs sit at 21.5 degrees; eight panes want 22.5
    hit, k, _ = g.ray.intersects_location(np.c_[d[:, 0] * 3, y.ravel(), d[:, 2] * 3], -d, multiple_hits=False); R = np.full(a.size, np.nan); R[k] = np.hypot(hit[:, 0], hit[:, 2]); R = R.reshape(a.shape); assert np.isfinite(R).all()
    pane = np.hstack([R[:, :0:-1], R[:, :-1]]); C = np.r_[-c[:0:-1], c[:-1]]; R = np.tile(pane, 8); C = np.radians(np.concatenate([C + 45 * i for i in range(8)])); n = len(C); m = len(ys)
    v = np.vstack([np.stack([R * np.sin(C), np.repeat(ys[:, None], n, 1), R * np.cos(C)], -1).reshape(-1, 3), [[0, LO, 0], [0, HI, 0]]]); J = np.arange(n); K = (J + 1) % n; f = [np.c_[m * n + 0 * J, K, J], np.c_[m * n + 1 + 0 * J, (m - 1) * n + J, (m - 1) * n + K]]
    for i in range(m - 1):          # split each square along the lead line, not across it
        A, B, D, E = i * n + J, i * n + K, (i + 1) * n + J, (i + 1) * n + K; q = (np.abs(R[i, J] - R[i + 1, K]) <= np.abs(R[i, K] - R[i + 1, J]))[:, None]; f += [np.where(q, np.c_[A, B, E], np.c_[A, B, D]), np.where(q, np.c_[A, E, D], np.c_[B, E, D])]
    cut = lambda a0, b0: full ^ M.Manifold.cube([4, b0 - a0, 4]).translate([-2, a0, -2]); save('mothkeeper', 'CH-19-lantern', {'Globe': man(trimesh.Trimesh(v, np.vstack(f), process=False)), 'Lid': cut(HI - .004, 2), 'Base': cut(-2, LO + .004)})

# --- cloth-covered books. x across (spine at the left), y through the pages, z down the page
def slab(x0, x1, z0, z1, y0, y1, r=.05, soft=.012): c = [[X, Z] for X in (x0 + r, x1 - r) for Z in (z0 + r, z1 - r)]; s = np.linspace(0, 2 * np.pi, 28, endpoint=False); return hull([[X + (r - d) * np.cos(q), Y, Z + (r - d) * np.sin(q)] for X, Z in c for q in s for Y, d in ((y0, soft), (y0 + soft, 0), (y1 - soft, 0), (y1, soft))])
def stitch(path, y, n, r=.0065, gap=.42): P = smooth(path, 400); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L = d[-1] / n; at = lambda s: V(*[np.interp(s, d, P[:, k]) for k in (0, 1)]); return [tube([(*at(L * i),)[:1] + (y - .004,) + (*at(L * i),)[1:], (at(L * (i + .12))[0], y + .004, at(L * (i + .12))[1]), (at(L * (i + 1 - gap - .12))[0], y + .004, at(L * (i + 1 - gap - .12))[1]), (at(L * (i + 1 - gap))[0], y - .004, at(L * (i + 1 - gap))[1])], r, 6) for i in range(n)]
def thread(P, y, r=.007, n=12): P = smooth(P, n); h = np.sin(np.linspace(0, np.pi, n)) ** .4; return tube(np.c_[P[:, 0], y - .006 + .011 * h, P[:, 1]], r, 6)
def satin(base, tip, width, y, k=5, r=.0070):          # a petal or leaf laid down in strands
    b, t = V(*base), V(*tip); s = V(*(t - b)[::-1]) * (-1, 1); s /= np.linalg.norm(s); return [thread([b + s * width * e * .15, b * .5 + t * .5 + s * width * e, t - (t - b) * .10 * e * e + s * width * e * .18], y, r) for e in np.linspace(-1, 1, k + 1)]
def notebook():
    W, Z, T = .34, .5, .075; pages = lambda y0, y1: slab(-W - .004, W - .035, -Z + .035, Z - .035, y0, y1, .025, .004)
    front, back = slab(-W, W, -Z, Z, T, T + .034), slab(-W, W, -Z, Z, -T - .034, -T); a = np.linspace(-np.pi / 2, np.pi / 2, 15); spine = [hull([[-W + .035 - (R * np.cos(q)) * .62, R * np.sin(q), z] for q in p for R in (T + .002, T + .034) for z in (-Z + .012, Z - .012)]) for p in zip(a, a[1:])]
    e = .045; ring = [(-W + .10, -Z + e), (W - e - .03, -Z + e), (W - e, -Z + e + .03), (W - e, Z - e - .03), (W - e - .03, Z - e), (-W + .10, Z - e)]; y = T + .034; st = stitch(ring, y, 40) + stitch([(-W + .07, -Z + .04), (-W + .07, Z - .04)], y, 20)
    c = V(.0, -.02); w = []          # the moth: a looped body, two wings, a fan of four
    for s in (-1, 1): w += satin(c + (s * .015, 0), c + (s * .135, -.045), .026, y, 6) + satin(c + (s * .012, .02), c + (s * .10, .02), .014, y, 3)
    w += [thread([c + (d * .25, .01), c + (d * .6, .07), c + (d, .125)], y, .0085) for d in (-.075, -.027, .027, .075)] + [thread([c + (-.010, .02), c + (-.022, -.045), c + (0, -.075), c + (.022, -.045), c + (.010, .02)], y, .0075, 18)]
    fr = [q.mirror([0, 1, 0]) for q in stitch(ring, y, 40)]
    save('mothkeeper', 'CH-19-notebook', stand({'Cover-front': front, 'Cover-back': back, 'Spine': union(spine), 'Pages-front': pages(.0015, T - .001), 'Pages-back': pages(-T + .001, -.0015), 'Thread-front': union(st + w), 'Thread-back': union(fr)}))
stand = lambda B: {k: m.rotate([90, 0, 0]) for k, m in B.items()}          # cover toward you, head up
def close(g):          # shut the holes in a sculpt, part by part, without touching the parts that are whole
    import pymeshfix; g.merge_vertices(merge_norm=True, merge_tex=True); out = []; notes = []
    for q in g.split(only_watertight=False):
        if q.is_watertight and q.is_winding_consistent: out.append(q); continue
        if len(q.faces) < 60: notes.append(('dropped scrap', len(q.faces))); continue
        f = pymeshfix.MeshFix(np.asarray(q.vertices, float), np.asarray(q.faces, np.int32)); f.repair(joincomp=False, remove_smallest_components=True); P = getattr(f, 'points', None); P = f.v if P is None else P; F = getattr(f, 'faces', None); F = f.f if F is None else F
        x = trimesh.Trimesh(P, F, process=False); d = np.abs(trimesh.proximity.closest_point(x, q.vertices[rng.choice(len(q.vertices), min(400, len(q.vertices)), False)])[1]).max(); notes.append((len(q.faces), '->', len(x.faces), 'furthest shift', round(float(d), 4))); out.append(x)
    return out, notes
def recipe_book():
    parts, notes = close(load('mallow', '01a2a3ae-0130')); print('  closing', notes); B = {}
    parts = [q for q in parts if q.bounds[0][2] < .2]          # its stub of a ribbon goes
    for i, q in enumerate(sorted(parts, key=lambda q: -abs(q.volume))):
        if q.volume < 0: q.invert()
        print('  book part', len(q.faces), q.bounds.round(2).tolist()); B[f'Book-{i + 1}'] = man(q)
    ray = trimesh.util.concatenate(parts).ray; y = float(np.median([h[1] for h in ray.intersects_location([[x, 1, z] for x in (-.1, 0, .1, .2) for z in (-.3, 0, .3)], [[0, -1, 0]] * 12, multiple_hits=False)[0]])); print('  cover height', round(y, 4))
    c = V(.0525, -.095); P = lambda x, z: c + (x, z); pink, green, cream = [], [], []
    green += [thread([P(0, .30), P(.012, .12), P(-.005, -.06)], y, .009, 20), thread([P(.008, .10), P(-.06, .03), P(-.115, -.02)], y, .0075), thread([P(.008, .08), P(.07, .02), P(.115, -.03)], y, .0075)]
    for a, b, w in ((P(.006, .24), P(-.15, .16), .030), (P(.006, .26), P(.16, .17), .030), (P(.004, .29), P(-.12, .285), .024), (P(.004, .30), P(.13, .295), .024)): green += satin(a, b, w, y, 6)
    for t, w in (((0, -.235), .030), ((-.075, -.20), .026), ((.075, -.20), .026), ((-.105, -.125), .022), ((.105, -.125), .022)): pink += satin(P(0, -.07), P(*t), w, y, 6)
    for s, x, z in ((-1, -.13, -.035), (1, .13, -.045)):
        for dx, dz in ((s * .065, -.03), (s * .05, .03), (0, -.065), (-s * .04, -.02)): pink += satin(P(x, z), P(x + dx, z + dz), .016, y, 4)
    for x, z in ((-.16, -.26), (.17, -.275)):
        for q in np.radians((90, 162, 234, 306, 18)): cream += satin(P(x, z), P(x + .042 * np.cos(q), z - .042 * np.sin(q)), .009, y, 3)
    ring = [(-.165, -.425), (.255, -.425), (.275, -.405), (.275, .225), (.255, .245), (-.165, .245), (-.165, -.425)]; cream += stitch(ring, y, 38)
    path = smooth([(-.17, -.030, .24), (-.17, -.030, .335), (-.171, -.036, .37), (-.174, -.062, .415), (-.177, -.092, .47), (-.186, -.112, .54)], 26); rib = union([hull([p + V(x, d, 0) for p in (a, b) for x in (-.032, .032) for d in (-.006, .006)]) for a, b in zip(path, path[1:])])          # a ribbon that lies down past the edge
    from scipy.interpolate import RegularGridInterpolator as G; X, Zs = np.linspace(-.34, .34, 60), np.linspace(-.49, .49, 80); q = np.array([(a, b) for a in X for b in Zs]); h = np.full(len(q), np.nan)
    hit, k, _ = ray.intersects_location(np.c_[q[:, 0], np.ones(len(q)), q[:, 1]], np.tile([0., -1, 0], (len(q), 1)), multiple_hits=False); h[k] = hit[:, 1]; h = np.where(np.isfinite(h), h, y).reshape(60, 80); lay = G((X, Zs), h, bounds_error=False, fill_value=y)
    def drape(L): m = union(L).to_mesh(); v = np.array(m.vert_properties[:, :3]); v[:, 1] += lay(v[:, [0, 2]]) - y; return M.Manifold(M.Mesh(v.astype(np.float32), m.tri_verts))
    save('mallow', 'CH-22-recipe-book', stand({**B, 'Ribbon': rib, 'Thread-pink': drape(pink), 'Thread-green': drape(green), 'Thread-cream': drape(cream)}))
def closed(who, i, name):
    parts, notes = close(load(who, i)); print('  closing', name, notes); B = {}
    for k, q in enumerate(sorted(parts, key=lambda q: -abs(q.volume))):
        if q.volume < 0: q.invert()
        B[f'Part-{k + 1}'] = man(q)
    save(who, name, B)
def tool_roll():          # wound canvas made here; the buckled strap is the sculpt's own, which came out whole
    on = lambda x, q, R: np.stack([x, R * np.sin(q), R * np.cos(q)], -1); turns = 3.6; q = np.linspace(0, 2 * np.pi * turns, 220); T = .0110; u = np.clip((q - (q[-1] - 2 * np.pi)) / .55, 0, 1); R = np.where(q < q[-1] - 2 * np.pi, .036 + (.124 - .036) * q / (q[-1] - 2 * np.pi), .124 + .025 * u * u * (3 - 2 * u)); n = 41; xs = np.linspace(-1, 1, n); end = -.95          # the loose edge lies low at the front
    def edge(t, side): return .455 + side * .006 + .012 * np.sin(1.3 * t + side) + .010 * np.sin(.37 * t + 2 * side) - .010 * (t / q[-1])          # layers don't end quite level
    v = []; f = []; m = len(q)
    for k, d in enumerate((T, -T)):
        for i, (t, rr) in enumerate(zip(q, R)):
            lo, hi = -edge(t, -1), edge(t, 1); x = lo + (hi - lo) * (xs + 1) / 2; soft = d * np.where(np.abs(xs) > .999, .45, 1); w = 1 + .008 * np.sin(5 * x * 3 + 2 * t); v.append(on(x, np.full(n, end - q[-1] + t), (rr + soft) * np.where(i > m - 60, w, 1)))
    v = np.vstack(v); I = lambda k, i, j: (k * m + i) * n + j
    for i in range(m - 1):
        for j in range(n - 1): f += [[I(0, i, j), I(0, i, j + 1), I(0, i + 1, j + 1)], [I(0, i, j), I(0, i + 1, j + 1), I(0, i + 1, j)], [I(1, i, j), I(1, i + 1, j + 1), I(1, i, j + 1)], [I(1, i, j), I(1, i + 1, j), I(1, i + 1, j + 1)]]
        for j, z in ((0, 0), (n - 1, 1)): a, b, c, d = I(0, i, j), I(0, i + 1, j), I(1, i, j), I(1, i + 1, j); f += [[a, b, d], [a, d, c]] if z == 0 else [[a, d, b], [a, c, d]]
    for i, z in ((0, 1), (m - 1, 0)):
        for j in range(n - 1): a, b, c, d = I(0, i, j), I(0, i, j + 1), I(1, i, j), I(1, i, j + 1); f += [[a, b, d], [a, d, c]] if z == 0 else [[a, d, b], [a, c, d]]
    g = trimesh.Trimesh(v, f, process=False)
    if g.volume < 0: g.invert()
    canvas = man(g); core = lathe([(0, -.425), (.034, -.425), (.040, -.41), (.040, .41), (.034, .425), (0, .425)], 20).rotate([0, 0, -90]); OUT = .149 + T
    def band(x0, tilt, w=.024, t=.006): Q = np.linspace(0, 2 * np.pi, 61); return union([hull([on(np.array(x0 + tilt * np.sin(p) + dx), np.array(p), np.array(OUT - .004 + dr)) for p in (a, b) for dx, dr in ((-w, 0), (w, 0), (-w * .8, t * 1.6), (w * .8, t * 1.6))]) for a, b in zip(Q, Q[1:])])
    cord = lambda P, r=.0062: tube((lambda S: on(S[:, 0], S[:, 1], OUT + S[:, 2]))(smooth(P, 40)), r, 8); cords = [cord([(-.265, .55 + d, .008), (-.235, .22 + d, .010), (-.14, .06 + .5 * d, .008), (-.05, .02 + .4 * d, .016), (.06, .03 + .4 * d, .012), (.17, .10 + .5 * d, .008), (.25, .30 + d, .010), (.36, .62 + .5 * d, .004)]) for d in (-.09, 0, .09)] + [cord([(-.24, -.62, .010), (-.17, -.22, .008), (-.05, -.03, .012), (.06, -.05, .012), (.17, -.25, .008), (.33, -.60, .004)])]
    st = lambda x0: [tube([on(np.array(x0), np.array(p + d), np.array(OUT + h)) for d, h in ((0, -.004), (.02, .004), (.09, .004), (.11, -.004))], .0055, 6) for p in np.arange(end + .62, end + 2 * np.pi - .12, .2)]
    g = load('bramble', '01a2a3ac-8fb2'); g.merge_vertices(merge_norm=True, merge_tex=True); W = [q for q in g.split(only_watertight=False) if q.is_watertight and len(q.faces) >= 56 and len(q.faces) != 1584]; ring = [q for q in g.split(only_watertight=False) if len(q.faces) == 1584]
    save('bramble', 'CH-21-tool-roll', {'Canvas': canvas + core, 'Strap': man(ring[0]).scale([1, 1.03, 1.03]), 'Buckle': union([man(q) for q in W]).scale([1, 1.03, 1.03]), 'Ties': union([band(-.262, .012), band(.232, -.012)]), 'Cords': union(cords), 'Thread': union(st(-.42) + st(.42) + [tube([on(np.array(x + d), np.array(end - .10), np.array(OUT + h)) for d, h in ((0, -.004), (.004, .004), (.018, .004), (.022, -.004))], .0055, 6) for x in np.arange(-.40, .39, .036) if min(abs(x + .25), abs(x), abs(x - .24)) > .045])})
def knife():          # the sheath is the sculpt's; its handle had a horn on the back, so this one is carved fresh
    parts, notes = close(load('bramble', '01a2a3ad-e7e2')); print('  closing knife', notes); keep = [q for q in parts if q.bounds[1][1] < .45]; [q.invert() for q in keep if q.volume < 0]; a = np.linspace(0, np.pi, 24)
    def grip(d, z): return [[(.098 - d) * np.cos(q), .398 + (.098 - d) * np.sin(q), z] for q in a] + [[x * (.084 - d), .02, z] for x in (-1, 1)]
    wood = hull(grip(.016, -.052) + grip(0, -.036) + grip(0, .036) + grip(.016, .052)); face = hull(grip(.026, .040) + grip(.026, .055) + grip(.032, .060)); pin = lambda y, r: lathe([(0, 0), (r, 0), (r, .066), (r * .6, .071), (0, .072)], 24).rotate([90, 0, 0]).translate([0, y, 0])
    save('bramble', 'CH-21-knife', {'Handle': wood + face, 'Pins': pin(.405, .013) + pin(.335, .018).scale([1, 1, 1]), 'Sheath': man(max(keep, key=lambda q: len(q.faces))), 'Stud': man(min(keep, key=lambda q: len(q.faces)))})
def tackle_box(): closed('angler', '01a2a3ac-800e', 'CH-01-tackle-box')
def trowel(): closed('gardener', '01a2a3ad-b356', 'CH-17-trowel')
if __name__ == '__main__':
    for n in sys.argv[1:] or ('apple', 'pencil', 'rolling_pin', 'rod', 'lantern', 'notebook', 'recipe_book', 'tool_roll', 'knife', 'tackle_box', 'trowel'):
        try: globals()[n]()
        except Exception as e: import traceback; print('FAILED', n, repr(e)); traceback.print_exc(limit=-2)
