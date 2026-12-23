"""The Mothkeeper, put together: head, face and hair of 01a2a396-b501; bow, beads and twist ends of 01a2a388-73a3 below the ribbon; body and coat of 01a2a388-73a3.
From the repository root, with trimesh and manifold3d installed: python3 experiments/resident-sculpts/join_mothkeeper.py
Two closed pieces come out, `Head` and `Body`, so the head can turn without pulling the collar. The head carries a hidden neck that reaches down inside the sweater."""
import trimesh, numpy as np, manifold3d as M, hashlib, json, os
A = 'assets/mothkeeper/'; load = lambda i: trimesh.load(f'{A}meshy/{i}/model.glb', force='mesh', process=False)
def man(g): g.merge_vertices(merge_norm=True, merge_tex=True); m = M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); assert m.status() == M.Error.NoError; return m
def box(x0, x1, y0, y1, z0, z1): return M.Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])
def slab(y0=.392, k=.22, x=.28, z0=-.18, z1=.2, t=.003): return M.Manifold.hull_points(np.array([[X, y0 - k * Z + d, Z] for Z in (z0, z1) for X in (-x, x) for d in (-t / 2, t / 2)], np.float32))
big = lambda m: sorted(m.decompose(), key=lambda q: -q.volume())
# the new head, sized and placed on the old one by matching hair and face (median miss 0.0099 of a doll 1.9 tall)
h = load('01a2a396-b501'); s, r = .643395, -.0082915; c, n = np.cos(r), np.sin(r); h.vertices = h.vertices @ np.array([[1, 0, 0], [0, c, n], [0, -n, c]]) * s + [.00193, .360405, .007975]
P = (man(h) ^ box(-2, 2, .295, 2, -2, 2)) - slab(); P = P.decompose(); head = max(P, key=lambda q: q.bounding_box()[4])
beads = [q for q in P if .19 < abs(sum(q.bounding_box()[0::3]) / 2) < .29 and sum(q.bounding_box()[2::3]) / 2 > .16 and q.volume() < .001]          # earring beads sculpted loose
body, old = [q for q in big(man(load('01a2a388-73a3')) - slab())][:2]
if body.bounding_box()[1] > old.bounding_box()[1]: body, old = old, body
jaw = M.Manifold.hull_points(np.array([[X, Y, Z] for Z, t in ((-.02, .3845), (.26, .322)) for X in (-.24, .24) for Y in (t, .6)], np.float32)); body = max((body - jaw).decompose(), key=lambda q: q.volume())          # slivers of the old jaw on the collar
TOP = .402                                             # the ribbon's upper edge hides the join
head = head - box(-2, 2, -2, TOP, -2, -.05)
under = M.Manifold.hull_points(np.array([[X, Y, Z] for Z, t in ((-.18, .4316), (.42, .2996)) for X in (-.204, .204) for Y in (.1, t)], np.float32)); head = max((head - under).decompose(), key=lambda q: q.volume())          # its own collar goes
tails = old ^ box(-2, 2, -2, TOP + .008, -2, -.05)
for sx in (-1, 1): tails = tails - box(*sorted((sx * .247, sx * 1)), .262, 1, -1, -.05)          # the two small side bows, which the back view doesn't have
T = big(tails); tails = [q for q in T if q.volume() > 3e-6]
def widen(m):          # from the front the sheet shows the bow's loops either side of her: reach out, twists untouched
    e = lambda v, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1)); g = m.to_mesh(); v = np.array(g.vert_properties[:, :3]); a = np.abs(v[:, 0]); lim = (v[:, 1] > .285) & (v[:, 2] < -.05); d = np.where(lim, np.clip((a - .17) / .077, 0, 1), 0); f = 1 - .22 * d * d; cz = np.where(v[:, 2] < -.165, -.235, -.11); v[:, 1] = .352 + (v[:, 1] - .352) * f; v[:, 2] = np.where(lim, cz + (v[:, 2] - cz) * f, v[:, 2]); v[:, 0] *= 1 + .36 * e(np.abs(v[:, 0]), .05, .22) * e(v[:, 1], .285, .325) * e(-v[:, 2], .15, .20); return M.Manifold(M.Mesh(v.astype(np.float32), g.tri_verts))
tails = [widen(q) for q in tails]
neck = M.Manifold.cylinder(.15, .07, .075, 64).rotate([-90, 0, 0]).translate([0, .27, .07])
H = M.Manifold.batch_boolean([head, neck, *tails, *beads], M.OpType.Add).translate([0, -.02, 0]); print('left out', [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in T if q not in tails])
if __name__ == '__main__':
    out = A + 'joined/CH-19-mothkeeper-joined-r01.glb'; os.makedirs(A + 'joined', exist_ok=True); S = trimesh.Scene()
    for name, m in (('Head', H), ('Body', body)):
        ps = big(m); print(name, m.num_tri(), 'triangles; pieces', len(ps), [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in ps[:9]])
        g = m.to_mesh(); t = trimesh.Trimesh(g.vert_properties[:, :3], g.tri_verts, process=False); print('  closed', t.is_watertight); S.add_geometry(t, node_name=name, geom_name=name)
    S.export(out); print(out, hashlib.sha256(open(out, 'rb').read()).hexdigest())
