"""Juniper's joined sculpt, readied to bend: head and body parted at the neck, the head settled into the collar, the sculpted eyes laid flat for the sewn ones,
and the smooth sweater given real stitches and ribs so the wool has something to follow. Hair is lightened only as far as the strand check allows and never reshaped.
Reads joined-r01 and writes joined-r02, with what each point is made of beside it.  python3 experiments/resident-rigs/juniper_prepare.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, manifold3d as M, fast_simplification as fs, juniper_colours as K
from rig import adjacency, S; from scipy.spatial import cKDTree
A = 'assets/juniper/joined/CH-20-juniper-joined-'; UP, BACK, SETTLE, NECK = .952, -.10, .030, 1.105
solid = lambda v, f: M.Manifold(M.Mesh(np.asarray(v, np.float32), np.asarray(f, np.uint32))); arrays = lambda m: (lambda q: (np.array(q.vert_properties[:, :3], float), np.array(q.tri_verts, int)))(m.to_mesh())
g = trimesh.load(A + 'r01.glb', process=False).geometry['Juniper']; g.merge_vertices(merge_norm=True, merge_tex=True); v = np.array(g.vertices) + [0, UP, BACK]; whole = solid(v, g.faces); assert whole.status() == M.Error.NoError, whole.status()
top, low = whole.split_by_plane([0, 1, 0], NECK); bits = sorted(low.decompose(), key=lambda q: -q.volume()); body = bits[0]; print('below the neck line:', [round(q.volume(), 5) for q in bits])
head = top
for q in bits[1:]: head = head + q          # the tips of the long curls hang past the neck line and stay with the hair
nv, _ = arrays(body); rim = nv[np.abs(nv[:, 1] - NECK) < 1e-4]; mid = (rim.min(0) + rim.max(0)) / 2; wide = np.ptp(rim, axis=0) / 2; print('neck at', mid.round(3), 'half width', wide.round(3))
plug = M.Manifold.sphere(1., 48).scale([wide[0] * .93, .13, wide[2] * .93]).translate([mid[0], NECK + .02, mid[2]]); head = head + plug; well = M.Manifold.sphere(1., 48).scale([wide[0] * .97, .10, wide[2] * .97]).translate([mid[0], NECK + .005, mid[2]]); body = body - well
out = trimesh.Scene(); tags = {}
def thin(v, f, n): v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=n); return np.asarray(v, float), np.asarray(f, int)
def split_long(v, f, lab, most, on, name=None, rounds=6):          # only where the stitches go: halve every edge that's too long, sharing the new point, so nothing opens
    for _ in range(rounds):
        e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); key = np.sort(e, 1); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); L = np.linalg.norm(v[u[:, 0]] - v[u[:, 1]], axis=1); cut = (L > most) & on(lab, u)
        if not cut.any(): break
        new = np.full(len(u), -1); new[cut] = len(v) + np.arange(cut.sum()); v = np.vstack([v, v[u[cut]].mean(1)]); fresh = v[len(lab):]; lab = np.r_[lab, name(fresh) if name else lab[u[cut][:, 0]]]; m = new[inv].reshape(3, -1).T; F = []
        for t, n in zip(f, m):
            k = n >= 0; c = k.sum()
            if c == 0: F.append(t); continue
            if c == 3: a, b, d = n; F += [[t[0], a, d], [a, t[1], b], [d, b, t[2]], [a, b, d]]; continue
            i = int(np.argmax(k)) if c == 1 else int((np.flatnonzero(~k)[0] + 1) % 3); t = np.roll(t, -i); n = np.roll(n, -i)
            if c == 1: F += [[t[0], n[0], t[2]], [n[0], t[1], t[2]]]
            else: F += [[n[0], t[1], n[1]], [t[0], n[0], n[1]], [t[0], n[1], t[2]]]
        f = np.array(F)
    return v, f, lab
seams = lambda l, u: l[u[:, 0]] != l[u[:, 1]]          # edges that run from one material into another, so the line between them can be fine
# ---- the head
v, f = arrays(head); lab = K.head(v, f); tree = cKDTree(v); v, f = thin(v, f, 108000); raw = lab; lab = raw[tree.query(v)[1]]; v, f, lab = split_long(v, f, lab, .010, lambda l, u: seams(l, u) & np.isin(l, ['paint', 'wood', 'lead', 'leaf'])[u].any(1), name=lambda p: raw[tree.query(p)[1]]); near = adjacency(f, len(v)); x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
flat = (z > .15) & (((x - .108) / .043) ** 2 + ((y - 1.362) / .062) ** 2 < 1)
for _ in range(1500): v[flat] = (near @ v)[flat]
v[:, 1] -= SETTLE; tags['Head'] = (v, lab); out.add_geometry(trimesh.Trimesh(v - [0, UP, 0], f, process=False), node_name='Head', geom_name='Head'); print('Head', len(f), dict(zip(*np.unique(lab, return_counts=True))))
# ---- the hands: the sculpt came with five webbed fingers and a thumb. The sheet has four and a thumb, so the palm and thumb stay and four parted fingers replace the five
FINGERS = [('Index', .054, .776, .0215, 5), ('Middle', .0085, .790, .0220, 1), ('Ring', -.0365, .780, .0212, -3), ('Pinky', -.0795, .752, .0195, -7)]          # where each sits across the palm, how far it reaches, how thick, how far it fans
for s in (1, -1):
    body = body - M.Manifold.cube([.3, .2, .4], True).translate([s * (.666 + .15), 1.080, 0])
    for _, z0, tip, rad, fan in FINGERS:
        L = tip - .652; a = np.radians(fan); at = lambda t: [s * (.652 + L * t), 1.019 - .008 * t * t, z0 + np.sin(a) * L * t]; bead = lambda q, r_: M.Manifold.sphere(r_, 28).scale([1, 1.22, 1]).translate(at(q)); r_ = rad
        body = body + M.Manifold.batch_hull([bead(0, r_ * 1.02), bead(.5, r_)]) + M.Manifold.batch_hull([bead(.5, r_), bead(1 - rad / L, r_ * .95)])
v, f = arrays(body); v, f, _ = split_long(v, f, np.abs(v[:, 0]) > .62, .0065, lambda l, u: l[u].all(1), name=lambda p: np.abs(p[:, 0]) > .62); near = adjacency(f, len(v)); ax = np.abs(v[:, 0]); soft = (S(ax, .610, .650) * (1 - S(ax, .680, .705)) * (v[:, 1] > .965))[:, None]
for _ in range(30): v += (near @ v - v) * soft * .8
body = solid(v, f); print('hands', body.status(), 'pieces', len(body.decompose()))
# ---- the body
v, f = arrays(body); lab = K.body(v, f); tree = cKDTree(v); v2, f2 = thin(v, f, 40000); q = solid(v2, f2)
if q.status() != M.Error.NoError: v2, f2 = v, f; q = solid(v, f); print('the body kept its own triangles')
v, f = arrays(q.refine_to_length(.030)); raw = lab; lab = raw[tree.query(v)[1]]
wool = lambda l: np.isin(l, ['sweater', 'cuff', 'collar']); v, f, lab = split_long(v, f, lab, .010, seams, name=lambda p: raw[tree.query(p)[1]]); v, f, lab = split_long(v, f, lab, .0095, lambda l, u: np.isin(l, ['cuff', 'collar'])[u].any(1)); v, f, lab = split_long(v, f, lab, .024, lambda l, u: (l == 'sweater')[u].any(1)); near = adjacency(f, len(v)); smooth = v.copy(); on = wool(lab)
for _ in range(6): smooth[on] = (near @ smooth)[on]
n = np.array(trimesh.Trimesh(smooth, f, process=False).vertex_normals); edge = on.astype(float)
for _ in range(3): edge = np.minimum(edge, near @ edge)
v = v + n * (K.knit(v, lab) * S(edge, .3, 1.))[:, None]; tags['Body'] = (v, lab); b = trimesh.Trimesh(v - [0, UP, 0], f, process=False); out.add_geometry(b, node_name='Body', geom_name='Body'); print('Body', len(f), 'closed', b.is_watertight, dict(zip(*np.unique(lab, return_counts=True))))
out.export(A + 'r02.glb'); np.savez_compressed(K.TAGS, **{k + c: a for k, (p, l) in tags.items() for c, a in ((' at', p.astype('f4')), (' is', l.astype('U10')))})
