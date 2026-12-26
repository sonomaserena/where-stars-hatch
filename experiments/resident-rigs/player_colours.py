"""What each part of the player is made of, found from the sculpt's own creases (tools from angler_colours.py), with CH-10's ochre stitching laid on.
parts(P) takes rig.fit's pieces and gives them back split by material; paint(P, Q) gives every point the sheet's colour."""
import numpy as np, trimesh
from scipy.spatial import cKDTree
from angler_colours import spread, tidy, whole, straighten, crease
from gardener_colours import picker, sew, follow
# read off CH-10-identity-turnaround-r01, and the very light tone from CH-10-player-base-and-skin-tones
SHEET = {'skin': [252, 214, 175], 'yarn': [169, 103, 54], 'sweater': [198, 150, 166], 'trousers': [127, 71, 67], 'shoe': [160, 94, 52], 'stitch': [236, 172, 84], 'welt': [236, 172, 84]}
SETTLE = .024
DEEP = {'yarn': [112, 62, 28], 'sweater': [150, 102, 118]}
CURLS = [(-.415, 1.22), (-.435, 1.14), (-.40, 1.11), (-.36, 1.13), (-.41, 1.40), (-.54, 1.34), (-.51, 1.41), (-.55, 1.31), (.51, 1.40), (.55, 1.32), (.545, 1.35), (.44, 1.22), (.46, 1.18), (.42, 1.13), (.46, 1.095), (.435, 1.235)]          # the loose ones, by the ears
def head(v, f):
    x, y, z = v.T; ax = np.abs(x); pick = picker(v, f); s = {}; both = lambda q: [(k * a, b) for k in (1, -1) for a, b in q]
    s['yarn'] = (y > 1.775) | ((z < -.06) & (y > 1.16)) | ((ax > .50) & (y > 1.47)) | pick(0, CURLS, .012) | pick(0, both([(.03, 1.76), (.1, 1.765), (.15, 1.745), (.2, 1.72), (.25, 1.66), (.3, 1.6), (.35, 1.55), (.40, 1.52), (.28, 1.72)])) | pick(90, [(-.25, 1.53), (-.15, 1.43), (-.2, 1.45), (.0, 1.38), (.05, 1.35), (.05, 1.23), (.1, 1.2)]) | pick(270, [(.25, 1.53), (.15, 1.43), (.2, 1.45), (.0, 1.38), (-.05, 1.35), (-.05, 1.23), (-.1, 1.2)])
    s['skin'] = ((z > .2) & (ax < .26) & (y > 1.12) & (y < 1.52)) | ((z > .2) & (ax < .13) & (y < 1.69) & (y > 1.12)) | ((y < 1.095) & (np.hypot(x, z - .04) < .14)) | ((z > .1) & (ax < .24) & (y < 1.16)) | pick(0, [(.465, 1.31), (.47, 1.36), (-.465, 1.31), (-.47, 1.36), (.30, 1.46), (-.30, 1.46), (.33, 1.35), (-.33, 1.35)], .01)
    s['yarn'] &= ~s['skin']; return whole(f, spread(v, f, s), .004)
def body(v, f): ax = np.abs(v[:, 0]); return whole(f, spread(v, f, {'skin': ax > .672, 'sweater': ax < .645}), .02)
def legs(v, f): return whole(f, spread(v, f, {'shoe': v[:, 1] < .14, 'trousers': v[:, 1] > .20}), .02)
SORT = {'Head': head, 'Body': body, 'Legs': legs}
def rims(f):          # the open edges, walked round in order
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); have = {(a, b) for a, b in e.tolist()}; nxt = {a: b for a, b in have if (b, a) not in have}; out = []
    while nxt:
        a, b = nxt.popitem(); l = [a, b]
        while l[-1] in nxt: l.append(nxt.pop(l[-1]))
        out.append(np.array(l[:-1] if l[0] == l[-1] else l))
    return out
def plug(v, f, rows):          # closes each open edge with rings that go up inside and shrink: (how high, how wide)
    V, F, n = [v], [f], len(v)
    for l in rims(f):
        c = v[l].mean(0); last = l
        if len(l) < 12: V.append(c[None]); F.append(np.c_[np.roll(l, -1), l, np.full(len(l), n)]); n += 1; continue
        for up, wide in rows: q = c + (v[l] - c) * [wide, 0, wide] + [0, up, 0]; V.append(q); now = np.arange(n, n + len(l)); n += len(l); a, b, d, e = last, np.roll(last, -1), now, np.roll(now, -1); F += [np.c_[b, a, d], np.c_[b, d, e]]; last = now
        V.append((c + [0, rows[-1][0], 0])[None]); F.append(np.c_[np.roll(last, -1), last, np.full(len(l), n)]); n += 1
    return np.vstack(V), np.vstack(F)
def boots(out, ids):          # the shoe has its own top, hidden up the trouser leg, and the two don't share a stitch. Joined, they stretched into strings when the foot swung
    for kind, rows, bone in (('shoe', [(.03, .93), (.075, .84), (.115, .62)], 'Foot'), ('trousers', [(.012, .95), (.05, .93)], 'Shin')):
        v, f, j, w = out['Legs ' + kind]; n = len(v); v, f = plug(v, f, rows); left = v[:, 0] > 0; own = np.where(left, ids[bone + '.L'], ids[bone + '.R']); foot = [ids['Foot.L'], ids['Foot.R']]
        J = np.zeros((len(v), 4), j.dtype); X = np.zeros((len(v), 4), float); J[:n], X[:n] = j, w; J[n:, 0] = own[n:]; X[n:, 0] = 1
        if kind == 'shoe': J[:] = 0; X[:] = 0; J[:, 0] = own; X[:, 0] = 1
        else: swap = np.isin(J, foot) & (X > 0); J = np.where(swap, own[:, None], J)
        out['Legs ' + kind] = (v, f, J, X)
def parts(P, ids):
    out = {}
    for piece, sort in SORT.items():
        v, f, j, w = P[piece]; lab = sort(v, f); face = tidy(f, lab, len(v)); v = straighten(v, f, face)
        for k in np.unique(face): u, q = np.unique(f[face == k], return_inverse=True); out[f'{piece} {k}'] = (v[u], q.reshape(-1, 3), j[u], w[u])
    boots(out, ids)
    for k in out:          # the head sits down into the collar, as the sheet draws it. It's rigid, so nothing stretches
        if k.startswith('Head'): out[k] = (out[k][0] - [0, SETTLE, 0], *out[k][1:])
    v, f, j, w = P['Legs']; g = trimesh.Trimesh(v, f, process=False); spot = follow(v, f, j, w)
    def drop(o, d): loc, i, t = g.ray.intersects_location(o, d, multiple_hits=False); k = np.argsort(i); return loc[k], g.face_normals[t[k]]
    side, welt = [], []
    for s in (1, -1):
        h = np.linspace(.485, .20, 60); side.append(drop(np.c_[np.full(60, s * 1.), h, np.full(60, .03)], np.tile([-s, 0, 0.], (60, 1))))          # down the outside of each leg
        m = (v[:, 1] < .06) & (v[:, 0] * s > 0); c = (v[m].min(0) + v[m].max(0)) / 2; a = np.linspace(0, 2 * np.pi, 160); D = np.c_[np.sin(a) * .5, 0 * a, np.cos(a)]; D /= np.linalg.norm(D, axis=1)[:, None]; welt.append(drop(np.c_[c[0] + .165 * np.sin(a), np.full(160, .046), c[2] + .27 * np.cos(a)], -D))
    for name, q in (('stitch', sew(side, .046, .020, .0105)), ('welt', sew(welt, .040, .018, .0092))): a = np.array(q.vertices); out['Legs ' + name] = (a, np.array(q.faces), *spot(a))
    return out
def paint(P, Q):
    out = {}; deep = {k: (cKDTree(P[k][0]), crease(P[k][0], P[k][1], 40)) for k in ('Head', 'Body')}
    for name, q in Q.items():
        piece, kind = name.split(); v = q[0]; c = np.tile(np.array(SHEET[kind], float), (len(v), 1))
        if kind in DEEP: t, h = deep[piece]; h = h[t.query(v + [0, SETTLE * (piece == 'Head'), 0])[1]]; a, b = np.percentile(h, [5, 55]); m = 1 - np.clip((h - a) / (b - a), 0, 1); c += (np.array(DEEP[kind], float) - c) * (m * m * (3 - 2 * m) * .8)[:, None]
        out[name] = c
    return out
