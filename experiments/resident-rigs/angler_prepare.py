"""The Angler's joined model, readied to bend: a proper seat where the torso met the trousers, and triangles small enough to fold.
Reads joined-r01, writes joined-r02. The head, hat and curls are copied across untouched. Needs manifold3d and fast-simplification.  python3 experiments/resident-rigs/angler_prepare.py"""
import trimesh, numpy as np, manifold3d as M, fast_simplification as fs
A = 'assets/angler/joined/CH-ANGLER-joined-'; S = trimesh.load(A + 'r01.glb', process=False); G = {k: g.copy() for k, g in S.geometry.items()}; UP = .952
for g in G.values(): g.merge_vertices(merge_norm=True, merge_tex=True)
man = lambda g: M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); hull = lambda P: M.Manifold.hull_points(np.asarray(P, np.float32))
B = G['Body']; b = man(B); LO, HI, FRONT = .425 - UP, .575 - UP, .10
def ring(y, n=72):          # the outer outline at a height, seen from the middle, smoothed
    p = np.vstack(B.section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).discrete)[:, [0, 2]]; c = np.array([0, .04])
    a = np.linspace(-np.pi, np.pi, n, endpoint=False); d = np.c_[np.sin(a), np.cos(a)]; r = ((p - c) @ d.T).max(0); q = np.array([np.linalg.solve(np.array([d[i], d[(i + 1) % n]]), [r[i], r[(i + 1) % n]]) for i in range(n)]) + c; return q
lo, hi = ring(LO), ring(HI); steps = np.linspace(0, 1, 9); lay = [(LO + (HI - LO) * t, lo + (hi - lo) * t) for t in steps]
seat = M.Manifold.batch_boolean([hull(np.vstack([np.c_[p[:, 0], np.full(len(p), y), p[:, 1]], np.c_[q[:, 0], np.full(len(q), y2 + .0005), q[:, 1]]])) for (y, p), (y2, q) in zip(lay, lay[1:])], M.OpType.Add)
zone = M.Manifold.cube([3, HI - LO - .002, 2]).translate([-1.5, LO + .001, FRONT - 2]); b = (b - zone) + (seat ^ zone.scale([1, 1.0, 1])); parts = b.decompose(); b = max(parts, key=lambda q: q.volume()); print('scraps dropped', len(parts) - 1)
out = trimesh.Scene()
for k, m in (('Head', None), ('Body', b), ('Cardigan', man(G['Cardigan']))):
    if m is None: g = G[k]
    else:          # flat cloth gives up what it doesn't need, then every long triangle is split so it can fold
        q = m.to_mesh(); v, f = fs.simplify(q.vert_properties[:, :3].astype(np.float32), q.tri_verts.astype(np.int32), target_count={'Body': 36000, 'Cardigan': 20000}[k]); q = M.Manifold(M.Mesh(v, f.astype(np.uint32))).refine_to_length(.035).to_mesh()
        g = trimesh.Trimesh(q.vert_properties[:, :3], q.tri_verts, process=False)
    print(k, len(g.faces), 'closed', g.is_watertight); out.add_geometry(g, node_name=k, geom_name=k)
out.export(A + 'r02.glb')
