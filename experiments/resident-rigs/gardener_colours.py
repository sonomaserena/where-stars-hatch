"""What each part of the Gardener is made of, found from the sculpt's own creases (tools from angler_colours.py), with four-hole buttons and stitching laid over the sculpt's soft ones.
The dots on the wrap, the moons and the shoe soles are printed on afterwards, straight into the finished cloth's picture (experiments/felt-gardener/print.py), so their edges stay clean up close.
parts(P) takes rig.fit's pieces and gives them back split by material; paint(P, Q) gives every point the sheet's colour."""
import json, numpy as np, trimesh
from scipy.spatial import cKDTree
from angler_colours import spread, tidy, whole, straighten, crease, capsule, disc
# read off CH-17-identity-turnaround-r01, front view and close-ups
SHEET = {'skin': [150, 88, 48], 'curls': [74, 66, 60], 'silver': [160, 152, 143], 'wrap': [62, 88, 124], 'dot': [231, 214, 184], 'sweater': [146, 66, 36], 'cuff': [221, 203, 176], 'apron': [214, 150, 46], 'moon': [62, 88, 124], 'trousers': [108, 72, 54], 'shoe': [116, 117, 86], 'sole': [84, 66, 52], 'button': [204, 142, 44], 'holes': [96, 58, 20], 'stitch': [232, 176, 84], 'welt': [222, 166, 72], 'seam': [112, 62, 34]}
DEEP = {'curls': [30, 25, 23], 'silver': [92, 84, 78], 'sweater': [84, 32, 17], 'cuff': [158, 136, 108]}
PRINT = 'experiments/resident-rigs/gardener-print.json'
back = lambda p: (p[:, 1] - 1.45) * .67 - (p[:, 2] + .08) * .74          # how far behind the wrap's own plane: 0 along its middle

def picker(v, f):          # points round a spot picked off a straight-on picture: yaw 0 is the front, 90 their left
    ray = trimesh.Trimesh(v, f, process=False).ray; t = cKDTree(v)
    def pick(yaw, spots, r=.014):
        a = np.radians(yaw); d = np.array([np.sin(a), 0, np.cos(a)]); s = np.array([np.cos(a), 0, -np.sin(a)]); o = np.array([s * u + [0, y, 0] + d * 5 for u, y in spots]); loc, _, _ = ray.intersects_location(o, np.tile(-d, (len(o), 1)), multiple_hits=False); m = np.zeros(len(v), bool)
        for q in loc: m[t.query_ball_point(q, r)] = 1; m[t.query(q)[1]] = 1
        return m
    return pick

SILVER = [(.02, 1.575), (.045, 1.545), (.075, 1.535), (.09, 1.525), (.12, 1.56), (.15, 1.555), (.185, 1.545), (.19, 1.505), (.215, 1.505), (-.06, 1.60), (-.10, 1.565), (.25, 1.455)]
CURLS = [(-.12, 1.55), (-.17, 1.525), (-.235, 1.488), (-.27, 1.43), (-.29, 1.38), (-.31, 1.335), (-.32, 1.285), (-.345, 1.33), (-.335, 1.375), (.25, 1.51), (.30, 1.46), (.285, 1.39), (.33, 1.40), (.295, 1.34), (.345, 1.34), (.30, 1.50), (.35, 1.49), (.335, 1.44), (-.30, 1.17), (-.24, 1.13), (.30, 1.17), (.25, 1.15)]
def head(v, f):
    x, y, z = v.T; b = back(v); pick = picker(v, f); s = {}; ax = np.abs(x)
    ear = (np.abs(ax - .365) < .045) & (np.abs(y - 1.25) < .06) & (np.abs(z - .06) < .06); s['wrap'] = ((np.abs(b) < .07) & (ax > .22)) | (y > 1.785) | ((y > 1.66) & (z > .23) & (ax < .16)) | ((z < -.29) & (ax < .05) & (y < 1.185) & (y > 1.12)) | ((y < 1.085) & (z < -.13)) | pick(180, [(0, 1.235), (.12, 1.225), (-.12, 1.225), (.2, 1.28), (-.2, 1.28), (.12, 1.17), (-.12, 1.17), (.2, 1.2), (-.2, 1.2)]) | pick(270, [(.15, 1.47), (.22, 1.55), (.07, 1.38), (.0, 1.29), (-.04, 1.24), (.10, 1.42), (.25, 1.60)]) | pick(90, [(.0, 1.33), (.02, 1.28), (-.05, 1.40), (-.10, 1.50), (-.2, 1.57)])
    s['silver'] = pick(0, SILVER, .012); s['curls'] = ((b > .22) & (y < 1.74)) | pick(0, CURLS) | pick(90, [(.02, 1.18), (.06, 1.14), (.1, 1.15), (.135, 1.17), (-.02, 1.20), (.09, 1.11), (-.17, 1.45), (-.12, 1.34), (-.15, 1.40), (-.17, 1.34)]) | pick(270, [(-.02, 1.17), (-.06, 1.14), (-.1, 1.12), (-.12, 1.17), (.02, 1.2), (.17, 1.45), (.13, 1.36), (.17, 1.34), (.2, 1.42)]) | pick(180, [(.25, 1.13), (-.25, 1.13), (.3, 1.16), (-.3, 1.16)]) | pick(90, [(.0, 1.74), (-.05, 1.74), (.15, 1.69), (.2, 1.55), (.3, 1.45), (.35, 1.36), (.34, 1.31), (.1, 1.66), (.12, 1.72), (.28, 1.42), (.25, 1.5)]) | pick(270, [(0, 1.735), (-.05, 1.74), (-.15, 1.55), (-.1, 1.65), (-.25, 1.43), (-.3, 1.38), (-.36, 1.31), (-.18, 1.61), (-.03, 1.69), (-.17, 1.52), (-.33, 1.33)]) | pick(180, [(-.1, 1.32), (.02, 1.31), (.15, 1.31), (-.1, 1.36), (.15, 1.38), (.27, 1.43), (-.24, 1.43), (.3, 1.55), (-.28, 1.54), (-.08, 1.29), (.13, 1.29), (0, 1.285)]) | pick(0, [(-.265, 1.165)])
    s['skin'] = ((z > .24) & (ax < .19) & (y > 1.14) & (y < 1.47)) | ((y < 1.075) & (np.hypot(x, z - .03) < .125)) | ((z > .05) & (y < 1.18)) | (((np.abs(ax - .365) < .03) & (np.abs(y - 1.25) < .035) & (np.abs(z - .06) < .035))) | pick(0, [(-.02, 1.545), (-.05, 1.545), (0, 1.51), (-.262, 1.29), (-.245, 1.35), (.262, 1.29), (.245, 1.35), (-.215, 1.42), (.2, 1.44)], .008) | pick(90, [(-.17, 1.29), (-.21, 1.34), (-.12, 1.27)], .008) | pick(270, [(.2, 1.29), (.16, 1.25), (.235, 1.35)], .008)
    s['wrap'] &= ~ear; s['curls'] &= ~ear
    for k in ('silver', 'curls'): s[k] &= ~s['skin'] & ~s['wrap']
    s['curls'] &= ~s['silver']; return whole(f, spread(v, f, s), .02)

def body(v, f):
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; pick = picker(v, f); s = {}
    s['apron'] = (y < .76) | pick(0, [(u, .88) for u in (-.14, -.07, 0, .07, .14)] + [(k * a, b) for k in (1, -1) for a, b in ((.165, 1.03), (.155, .985), (.18, 1.06), (.17, .85), (.2, .8), (.155, .93), (.1, .945))] + [(0, .945)]) | pick(180, [(k * a, b) for k in (1, -1) for a, b in ((.16, 1.05), (.12, 1.01), (.08, .965), (.05, .93), (.02, .90), (.04, .87), (.08, .83), (.11, .81))] + [(0, .92)])
    s['sweater'] = ((x > .30) & (x < .49)) | pick(0, [(0, 1.0), (.06, 1.0), (-.06, 1.0), (0, 1.05), (.1, 1.0), (-.1, 1.0), (.23, .87), (-.23, .87), (.23, 1.0), (-.23, 1.0)]) | pick(180, [(0, 1.0), (0, 1.045), (.05, 1.02), (-.05, 1.02), (.16, .88), (-.16, .88), (.2, .95), (-.2, .95), (0, 1.08), (.2, .83), (-.2, .83), (.1, .9), (-.1, .9)]) | pick(90, [(0, .86), (.1, .86), (-.12, .86), (.12, .95), (0, .815), (.08, .815), (-.06, .815)]) | pick(270, [(0, .86), (-.1, .86), (.12, .86), (-.12, .95), (0, .815), (-.08, .815), (.06, .815)]) | ((y > 1.07) & (x < .1))
    s['cuff'] = (x > .535) & (x < .59); s['skin'] = x > .635; s['sweater'] &= ~s['apron']; lab = spread(v, f, s); far = (x > .28) & (y > .80); lab[far & (lab == 'apron')] = 'sweater'; return whole(f, lab, .02)
def legs(v, f): lab = spread(v, f, {'shoe': v[:, 1] < .08, 'trousers': v[:, 1] > .135}); return whole(f, lab, .02)
SORT = {'Head': head, 'Body': body, 'Legs': legs}

# ---- what's printed: less than 0 inside a mark, 0 on its edge
def moons(v):
    x, y, z = v.T; d = np.hypot(x, y - .405) - .046
    for s in (1, -1):
        for cx in (.122, .212, .298): u = x * s - cx; d = np.minimum(d, np.maximum(np.hypot(u, y - .408) - .036, .036 - np.hypot(u - .021, y - .412)))
    return np.where(y < .5, d, 1)
def dots(v, marks): t = cKDTree(marks[:, :3]); n = t.query(v, 6); return (n[0] - marks[n[1], 3]).min(1)
def scatter(v, f, lab, seed=5):          # dots of mixed sizes, none touching
    rng = np.random.default_rng(seed); g = trimesh.Trimesh(v, f[(lab[f] == 'wrap').all(1)], process=False); p = trimesh.sample.sample_surface(g, 9000, seed=seed)[0]; keep = []
    for q in p:
        r = rng.choice([.013, .019, .026, .031], p=[.22, .30, .30, .18])
        if all(np.linalg.norm(q - k[:3]) > r + k[3] + .036 for k in keep): keep.append([*q, r])
    return np.array(keep)
SPOTS = [(.153, .930), (-.153, .930)]          # the bib's two buttons
def sewing(v, f):
    """Where the sheet sews: apron hem, waist, pockets and bib in pale ochre, the shoes' welt, and a seam round each mitten's thumb."""
    g = trimesh.Trimesh(v, f, process=False); L = []
    def drop(o, d): loc, i, t = g.ray.intersects_location(np.asarray(o, float), np.asarray(d, float), multiple_hits=False); k = np.argsort(i); return loc[k], g.face_normals[t[k]]
    def ring(name, y, c=(0, .04), n=240, far=1.2): a = np.linspace(0, 2 * np.pi, n); D = np.c_[np.sin(a), 0 * a, np.cos(a)]; Y = np.array([y(q) if callable(y) else y for q in a]); L.append((name, *drop(np.c_[c[0] + far * D[:, 0], Y, c[1] + far * D[:, 2]], -D)))
    return L, drop, ring
def sew(L, size=.026, gap=.015, r=.0052):
    out = []
    for p, n in L:
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; stop = np.flatnonzero(np.diff(run) > .05)
        for q in np.split(np.arange(len(p)), stop + 1):
            if len(q) < 3: continue
            s = run[q] - run[q[0]]; k = max(1, int(round((s[-1] + gap) / (size + gap)))); st = (s[-1] + gap) / k; at = lambda u: np.array([np.interp(u, s, p[q, c]) for c in range(3)])
            for i in range(k): out.append(capsule(at(i * st), at(i * st + st - gap), n[q][np.abs(s - (i + .5) * st).argmin()], r, n=5, k=5))
    return trimesh.util.concatenate(out)

def follow(v, f, j, w):          # how the cloth moves at any point on it
    cloth = trimesh.Trimesh(v, f, process=False)
    def spot(p):
        near, _, t = trimesh.proximity.closest_point(cloth, p); b = np.clip(trimesh.triangles.points_to_barycentric(cloth.triangles[t], near), 0, 1); W = np.zeros((len(p), j.max() + 1)); [np.add.at(W, (np.arange(len(p))[:, None], j[f[t, c]]), w[f[t, c]] * b[:, c:c + 1]) for c in range(3)]; k = np.argsort(-W, 1)[:, :4]; x = np.take_along_axis(W, k, 1); return k, x / x.sum(1, keepdims=True)
    return spot
def parts(P):
    out = {}
    for piece, sort in SORT.items():
        v, f, j, w = P[piece]; lab = sort(v, f); face = tidy(f, lab, len(v)); face[(face == 'shoe') & (lab[f] != 'shoe').any(1)] = 'trousers'; v = straighten(v, f, face)
        for k in np.unique(face): u, q = np.unique(f[face == k], return_inverse=True); out[f'{piece} {k}'] = (v[u], q.reshape(-1, 3), j[u], w[u])
    def on(piece, name, g): spot = follow(*P[piece]); a = np.array(g.vertices); out[f'{piece} {name}'] = (a, np.array(g.faces), *spot(a))
    v, f, j, w = P['Body']; L, drop, ring = sewing(v, f); ring('hem', lambda a: .353 + .012 * abs(np.sin(a))); front = lambda q: drop(np.c_[q, np.full(len(q), 2.)], np.tile([0, 0, -1.], (len(q), 1)))
    a = np.radians(np.linspace(-78, 78, 120)); D = np.c_[np.sin(a), 0 * a, np.cos(a)]; L.append(('waist', *drop(np.c_[1.2 * D[:, 0], np.full(120, .747), .04 + 1.2 * D[:, 2]], -D))); L.append(('bib', *front(np.c_[np.linspace(-.108, .108, 40), np.full(40, .938)])))
    for s in (1, -1):
        a = np.linspace(0, np.pi / 2, 9); c = .04; path = np.vstack([[(.134, .652), (.134, .60)], np.c_[.150 + c - c * np.cos(a), .515 + c - c * np.sin(a)], np.c_[.295 - c + c * np.sin(a), .515 + c - c * np.cos(a)], [(.293, .60), (.293, .652)]]); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; t = np.linspace(0, k[-1], 80); path = np.c_[np.interp(t, k, path[:, 0]), np.interp(t, k, path[:, 1])]; L += [('pocket', *front(path * [s, 1])), ('pocket', *front(np.c_[s * np.linspace(.142, .285, 30), np.full(30, .652)]))]
    on('Body', 'stitch', sew([q[1:] for q in L])); M = []
    for s in (1, -1): t = np.linspace(0, 1, 40); M.append(front(np.c_[s * (.628 + .062 * t), .985 - .052 * t ** 1.6]))
    on('Body', 'seam', sew(M, .013, .010, .0030)); spot = follow(v, f, j, w); B, H = [], []
    for x, y in SPOTS:
        r_ = np.hypot(v[:, 0] - x, v[:, 1] - y); rim = np.flatnonzero((np.abs(r_ - .043) < .007) & (v[:, 2] > .1)); n = np.linalg.svd(v[rim] - v[rim].mean(0))[2][2]; n *= np.sign(n[2]); near = np.flatnonzero((r_ < .032) & (v[:, 2] > .1)); c = v[near].mean(0); h = ((v[near] - c) @ n).max(); c = c + n * (h - .010); b, d = disc(c, n, .040, .016); a = spot(c[None])
        for q, l in ((b, B), (d, H)): l.append((np.array(q.vertices), np.array(q.faces), np.tile(a[0], (len(q.vertices), 1)), np.tile(a[1], (len(q.vertices), 1))))
    for name, l in (('button', B), ('holes', H)): o = np.cumsum([0] + [len(q[0]) for q in l]); out['Body ' + name] = tuple(np.vstack([q[c] + (o[i] if c == 1 else 0) for i, q in enumerate(l)]) for c in range(4))
    v, f, j, w = P['Legs']; L, drop, ring = sewing(v, f); W = []
    for s in (1, -1):
        m = (v[:, 1] < .06) & (v[:, 0] * s > 0); c = (v[m].min(0) + v[m].max(0)) / 2; a = np.linspace(0, 2 * np.pi, 160); D = np.c_[np.sin(a), 0 * a, np.cos(a)]; o = np.c_[c[0] + .125 * np.sin(a) * 1.02, np.full(160, .031), c[2] + .24 * np.cos(a)]; loc = []; W.append(drop(o, -D * [.55, 1, 1] / np.linalg.norm(D * [.55, 1, 1], axis=1)[:, None]))
    on('Legs', 'welt', sew(W, .024, .013, .0052)); return out
def paint(P, Q):
    out = {}; deep = {k: (cKDTree(P[k][0]), crease(P[k][0], P[k][1], 40)) for k in ('Head', 'Body')}
    for name, q in Q.items():
        piece, kind = name.split(); v = q[0]; c = np.tile(np.array(SHEET[kind], float), (len(v), 1))
        if kind in DEEP: t, h = deep[piece]; h = h[t.query(v)[1]]; a, b = np.percentile(h, [5, 55]); m = 1 - np.clip((h - a) / (b - a), 0, 1); c += (np.array(DEEP[kind], float) - c) * (m * m * (3 - 2 * m) * .8)[:, None]
        out[name] = c.astype(float)
    return out

def printed(v, kind, marks):          # for experiments/felt-gardener/print.py: how far each point is inside a printed mark (minus is inside), and the mark's colour
    return {'wrap': lambda: (dots(v, marks), 'dot'), 'apron': lambda: (moons(v), 'moon'), 'shoe': lambda: (v[:, 1] - .020, 'sole')}[kind]()
