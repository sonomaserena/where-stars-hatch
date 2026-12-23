"""The Gardener, put together: curls, face and headscarf of 01a2a3a3-6f31; nape knot, body, apron, cuffs and boots of 01a2a391-6492; upper trousers of 01a2a392-afb5 (nobody has drawn those: a guess).
From the repository root, with trimesh and manifold3d installed: python3 experiments/resident-sculpts/join_gardener.py
Three closed pieces come out: `Head` (with a hidden neck), `Body` (sweater and an apron that is now hollow) and `Legs`."""
import trimesh, numpy as np, manifold3d as M, hashlib, os
A = 'assets/gardener/'; load = lambda i: trimesh.load(f'{A}meshy/{i}/model.glb', force='mesh', process=False)
def man(g): g.merge_vertices(merge_norm=True, merge_tex=True); m = M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); assert m.status() == M.Error.NoError, m.status(); return m
def box(x0, x1, y0, y1, z0, z1): return M.Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])
def slab(y0, k, x=.2, z0=-.2, z1=.2, t=.003): return M.Manifold.hull_points(np.array([[X, y0 - k * Z + d, Z] for Z in (z0, z1) for X in (-x, x) for d in (-t / 2, t / 2)], np.float32))
big = lambda m: sorted(m.decompose(), key=lambda q: -q.volume())
top = lambda m: max(big(m)[:2], key=lambda q: q.bounding_box()[4])
low = lambda m: min(big(m)[:2], key=lambda q: q.bounding_box()[1])
h = load('01a2a3a3-6f31'); s, r, w = .7604, .008, .0497; c, n, C, N = np.cos(r), np.sin(r), np.cos(w), np.sin(w)          # matched to the old head: median miss 0.0108
h.vertices = h.vertices @ np.array([[1, 0, 0], [0, c, n], [0, -n, c]]) @ np.array([[C, 0, -N], [0, 1, 0], [N, 0, C]]) * s + [-.0118, .2285, -.0046]
b = load('01a2a391-6492'); cut = man(b) - slab(.146, .1); trunk, old = low(cut), top(cut)
# head: its own small ribbon tails go, the body sculpt's knot and tails come across whole
head = top(man(h) - slab(.142, .1)); head = big(head - box(-.2, .2, -1, .19, -1, -.15) - box(-.21, .21, -1, .157, -.13, .2))[0]
keep = M.Manifold.sphere(1, 64).scale([.092, .082, .13]).translate([-.005, .24, -.29]) + M.Manifold.hull_points(np.array([[x, y, z] for z in (-1, -.17) for x, y in ((-.21, -.3), (.2, -.3), (-.18, .125), (.17, .125), (-.10, .205), (.095, .205))], np.float32)); knot = big(old ^ keep)[0]
neck = M.Manifold.cylinder(.16, .085, .085, 64).rotate([-90, 0, 0]).translate([0, .06, .03])
H = M.Manifold.batch_boolean([head, knot, neck], M.OpType.Add).translate([0, -.03, 0])          # the sheet sits the chin right down in the collar
# apron: follow its outline in from the outside, smoothly (so pockets, moons and bow don't dent the lining), leave a cloth's thickness
WALL, WAIST, HEM = .028, -.27, -.60; ang = np.linspace(-np.pi, np.pi, 96, endpoint=False); O = np.array([0, .04]); tm = trimesh.Trimesh(b.vertices, b.faces, process=False); rings = []
def outline(y):
    P = np.vstack([np.asarray(e) for e in tm.section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).discrete])[:, [0, 2]] - O; a, R = np.arctan2(P[:, 0], P[:, 1]), np.hypot(*P.T)
    near = [R[np.abs((a - q + np.pi) % (2 * np.pi) - np.pi) < .05] for q in ang]; r = np.array([v.max() if len(v) else np.nan for v in near]); F = np.stack([np.cos(k * ang) for k in range(7)] + [np.sin(k * ang) for k in range(1, 3)], 1); ok = np.isfinite(r)
    for _ in range(6): co = np.linalg.lstsq(F[ok], r[ok], rcond=None)[0]; d = r - F @ co; ok = np.isfinite(r) & (d < .006)
    return F @ co
for y in np.linspace(HEM, WAIST, 12): rings.append((y, outline(y) - WALL))
rings = [(-1.05, rings[0][1])] + rings
ring = lambda y, r: np.c_[O[0] + r * np.sin(ang), np.full(96, y), O[1] + r * np.cos(ang)]
cavity = M.Manifold.batch_boolean([M.Manifold.hull_points(np.vstack([ring(*p), ring(*q)]).astype(np.float32)) for p, q in zip(rings, rings[1:])], M.OpType.Add)
cavity = cavity + box(-1, 1, -2, -.66, -1, 1); B = trunk - cavity
# legs: her own boots and cuffs up to just behind the hem, the separate trousers above
t = load('01a2a392-afb5'); t.vertices = t.vertices * [.40, .42, .52] + [0, -.492, 0]; k = np.clip((t.vertices[:, 1] + .60) / .30, 0, 1); k = k * k * (3 - 2 * k)          # slimmer toward the hip, to clear the lining
t.vertices[:, 0] *= 1 - .2 * k; t.vertices[:, 2] = t.vertices[:, 2] * (1 - .24 * k) + .035 + .02 * k
SEAM = -.618; legs = (trunk ^ cavity ^ box(-1, 1, -2, SEAM, -1, 1)); legs = legs - (box(-1, 1, -.67, 0, -1, 1) - box(-.352, .352, -.67, 0, -.165, .24)); up = man(t) ^ box(-1, 1, SEAM - .012, 1, -1, 1); Lg = legs + up
if __name__ == '__main__':
    out = A + 'joined/CH-GARDENER-joined-r01.glb'; os.makedirs(A + 'joined', exist_ok=True); S = trimesh.Scene()
    for name, m in (('Head', H), ('Body', B), ('Legs', Lg)):
        ps = big(m); print(name, m.num_tri(), 'triangles; pieces', len(ps), [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in ps[:6]])
        m = M.Manifold.batch_boolean([q for q in ps if q.volume() > 1e-4], M.OpType.Add); g = m.to_mesh(); x = trimesh.Trimesh(g.vert_properties[:, :3], g.tri_verts, process=False); print('  closed', x.is_watertight); S.add_geometry(x, node_name=name, geom_name=name)
    print('trousers cut into apron by', round((B ^ Lg).volume(), 6)); S.export(out); print(out, hashlib.sha256(open(out, 'rb').read()).hexdigest())
