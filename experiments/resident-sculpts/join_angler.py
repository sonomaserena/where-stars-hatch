"""The Angler taken apart: 01a2a386's own solid cardigan becomes a real one, with a sweatered body and arms inside it.
The separate cardigan sculpt (01a2a392-9fca) isn't used: this one already hangs the way the sheet draws it, with the arms out.
From the repository root, with trimesh and manifold3d installed: python3 experiments/resident-sculpts/join_angler.py
Three closed pieces come out: `Head` (hat, hair, hidden neck), `Body` (sweater, arms, hands, trousers, shoes) and `Cardigan`."""
import trimesh, numpy as np, manifold3d as M, hashlib, os
A = 'assets/angler/'; g = trimesh.load(A + 'meshy/01a2a386/model.glb', force='mesh', process=False); g.merge_vertices(merge_norm=True, merge_tex=True)
S0 = M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); assert S0.status() == M.Error.NoError
def box(x0, x1, y0, y1, z0, z1): return M.Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])
big = lambda m: sorted(m.decompose(), key=lambda q: -q.volume())
hull = lambda P: M.Manifold.hull_points(np.asarray(P, np.float32)); union = lambda L: M.Manifold.batch_boolean(L, M.OpType.Add)
ang = np.linspace(-np.pi, np.pi, 96, endpoint=False)
def outline(axis, at, centre, far, skip=None, H=5):          # smooth outer edge of one slice, ignoring pockets, buttons and whatever `skip` or `far` leaves out
    o = [0, 0, 0]; o[axis] = at; n = [0, 0, 0]; n[axis] = 1; keep = [i for i in range(3) if i != axis]
    P = np.vstack([np.asarray(e) for e in g.section(plane_origin=o, plane_normal=n).discrete])[:, keep]
    if skip is not None: P = P[~skip(P)]
    P = P - centre; a, R = np.arctan2(P[:, 0], P[:, 1]), np.hypot(*P.T); ok = R < far; a, R = a[ok], R[ok]
    near = [R[np.abs((a - q + np.pi) % (2 * np.pi) - np.pi) < .05] for q in ang]; r = np.array([v.max() if len(v) else np.nan for v in near])
    F = np.stack([np.cos(k * ang) for k in range(H)] + [np.sin(k * ang) for k in range(1, 3)], 1); ok = np.isfinite(r)
    for _ in range(6): co = np.linalg.lstsq(F[ok], r[ok], rcond=None)[0]; ok = np.isfinite(r) & (r - F @ co < .008)
    return F @ co
def loft(rings): return union([hull(np.vstack([p, q])) for p, q in zip(rings, rings[1:])])
# torso, front opening left out of the fit so the lining runs straight across behind it
C = np.array([0, .05]); ys = np.r_[np.linspace(-.455, .10, 14), .125, .15]
T = [(y, outline(1, y, C, .43, lambda P: ((np.abs(P[:, 0]) < .135) & (P[:, 1] > .1)) | ((np.abs(P[:, 0]) > .215 + max(0, -y) * .2) & (y > -.115)))) for y in ys]; Y = np.array([y for y, _ in T]); Q = np.array([q for _, q in T]); k = Y <= .101; Q[k] = np.stack([np.ones(k.sum()), Y[k], Y[k] ** 2, Y[k] ** 3], 1) @ np.linalg.lstsq(np.stack([np.ones(k.sum()), Y[k], Y[k] ** 2, Y[k] ** 3], 1), Q[k], rcond=None)[0]          # one even sweep from chest to hem, or the lining steps at the pockets
T = [(-.53, Q[0])] + list(zip(Y, Q))
torso = lambda w: loft([np.c_[C[0] + (r - w) * np.sin(ang), np.full(96, y), C[1] + (r - w) * np.cos(ang)] for y, r in T])
# sleeves
CUFF = .655; xs = np.r_[np.linspace(.27, .60, 9)]
def sleeve(sx, w, end):
    R = []
    for x in xs: P = np.vstack([np.asarray(e) for e in g.section(plane_origin=[sx * x, 0, 0], plane_normal=[1, 0, 0]).discrete]); P = P[(P[:, 1] < .15) & (P[:, 1] > -.12) & (P[:, 2] > -.1)]; c = (P[:, 1:].min(0) + P[:, 1:].max(0)) / 2; R.append((x, c, outline(0, sx * x, c, .16, H=4)))
    R = [(.17, R[0][1], R[0][2])] + R + [(end, R[-1][1], R[-1][2])]; return loft([np.c_[np.full(96, sx * x), c[0] + (r - w) * np.sin(ang), c[1] + (r - w) * np.cos(ang)] for x, c, r in R])
CLOTH, SKIN = .030, .040          # cardigan thickness, then a hair of air before the sweater
lining = union([torso(CLOTH), sleeve(1, .024, .80), sleeve(-1, .024, .80)]); inner = union([torso(SKIN), sleeve(1, .034, CUFF + .01), sleeve(-1, .034, CUFF + .01)])
# the open front, following the two knitted edges
E = [(.30, -.17, .17), (.14, -.135, .135), (.05, -.098, .098), (-.05, -.098, .080), (-.15, -.064, .064), (-.25, -.080, .083), (-.32, -.084, .084), (-.38, -.100, .096), (-.45, -.108, .112), (-.60, -.125, .13)]
gap = union([hull([[x, y, z] for y, a, b in (p, q) for x in (a, b) for z in (.06, .6)]) for p, q in zip(E, E[1:])])
slab = hull([[X, .172 - .05 * Z + d, Z] for Z in (-.2, .2) for X in (-.24, .24) for d in (-.0015, .0015)]); P = big(S0 - slab)[:2]; head, trunk = sorted(P, key=lambda q: -q.bounding_box()[4])
throat = lambda r: M.Manifold.cylinder(.4, r, r, 64).rotate([-90, 0, 0]).translate([0, .10, .05])          # or a lid of wool closes the neck
hem = box(-1, 1, -.487, 1, -1, 1); hands = [trunk ^ box(*sorted((sx * CUFF, sx * 2)), -1, 1, -1, 1) for sx in (1, -1)]
coat = big((trunk ^ hem ^ box(-CUFF, CUFF, -1, 1, -1, 1)) - lining - gap - throat(.10)); print('cardigan bits', [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in coat[:6]]); coat = coat[0]
spot = M.Manifold.cylinder(1, .054, .054, 48).translate([-.133, -.25, .1]); flat = torso(.012); coat = big((coat - (spot - flat)) + ((flat ^ box(-1, 1, -.47, -.12, -1, 1)) - lining - gap))[0]          # the sheet has two buttons, both on the other side; the thin shell fills the hollows the sculpt left behind its pockets
body = union([trunk ^ box(-1, 1, -2, -.487, -1, 1), trunk ^ inner, trunk ^ gap ^ hem, trunk ^ throat(.092), *hands])
neck = M.Manifold.cylinder(.16, .08, .08, 64).rotate([-90, 0, 0]).translate([0, .07, .05]); H = head + neck
thin = trimesh.Trimesh(*(lambda k: (k.vert_properties[:, :3], k.tri_verts))(coat.to_mesh()), process=False)
if __name__ == '__main__':
    out = A + 'joined/CH-ANGLER-joined-r01.glb'; os.makedirs(A + 'joined', exist_ok=True); S = trimesh.Scene()
    for name, m in (('Head', H), ('Body', body), ('Cardigan', coat)):
        ps = big(m); print(name, m.num_tri(), 'triangles; pieces', len(ps), [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in ps[:6]])
        k = union([q for q in ps if q.volume() > 1e-4]).to_mesh(); x = trimesh.Trimesh(k.vert_properties[:, :3], k.tri_verts, process=False); print('  closed', x.is_watertight); S.add_geometry(x, node_name=name, geom_name=name)
    I = np.random.default_rng(0).choice(len(thin.faces), 4000, False); n = thin.face_normals[I]; o = thin.triangles_center[I] - n * 1e-4; hit, ray, _ = thin.ray.intersects_location(o, -n, multiple_hits=False); w = np.linalg.norm(hit - o[ray], axis=1)
    print('cardigan thickness: 1st, 5th, 50th percentile', np.percentile(w, [1, 5, 50]).round(4).tolist()); print('cardigan and body overlap', round((coat ^ body).volume(), 6)); S.export(out); print(out, hashlib.sha256(open(out, 'rb').read()).hexdigest())
