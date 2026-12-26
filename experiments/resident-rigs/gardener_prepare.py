"""The Gardener's joined model, readied to bend: lighter plain cloth, triangles small enough to fold, and where the dots on her wrap go.
Reads joined-r01 (her shape, which Serena accepted on December 26, 2026) and writes joined-r02.  python3 experiments/resident-rigs/gardener_prepare.py"""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, manifold3d as M, fast_simplification as fs, gardener_colours as K
from rig import adjacency, S
A = 'assets/gardener/joined/CH-GARDENER-joined-'; UP = .952; out = trimesh.Scene()
for name, count, fold in (('Head', 100000, None), ('Body', 62000, .035), ('Legs', 17000, .035)):
    g = trimesh.load(A + 'r01.glb', process=False).geometry[name]; g.merge_vertices(merge_norm=True, merge_tex=True); v0 = np.array(g.vertices); v, f = fs.simplify(v0.astype(np.float32), np.asarray(g.faces, np.int32), target_count=count)
    if fold: q = M.Manifold(M.Mesh(v, f.astype(np.uint32))).refine_to_length(fold).to_mesh(); v, f = q.vert_properties[:, :3], q.tri_verts
    v = np.asarray(v, float) + [0, UP, 0]; f = np.asarray(f, int); far = trimesh.proximity.closest_point(g, v[::40] - [0, UP, 0])[1].max()
    if name == 'Legs':          # the sculpt has a step in the trousers just under the apron's hem, where two parts met. Nobody sees it until they walk, so only that band is eased
        near = adjacency(f, len(v)); y = v[:, 1]; band = (S(y, .24, .30) * (1 - S(y, .38, .50)))[:, None]; tab = (np.abs(v[:, 0]) > .30) & (y < .27)
        band[tab] = 0
        for _ in range(140): v = v + band * .9 * (near @ v - v)
    if name == 'Head':          # the sculpted eyes, brows and smile lie flat, because the sewn ones go on in the same places and have to move. Nose, ears and cheeks stay
        near = adjacency(f, len(v)); x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; line = np.interp(v[:, 0], [-.075, 0, .075], [1.216, 1.190, 1.216]); flat = (z > .15) & ((((x - .130) / .050) ** 2 + ((y - 1.325) / .072) ** 2 < 1) | ((np.abs(x - .145) < .050) & (np.abs(y - 1.435) < .036)) | ((x < .085) & (np.abs(y - line) < .020)))
        for _ in range(1500): v[flat] = (near @ v)[flat]
    if name == 'Head': json.dump(K.scatter(v, f, K.head(v, f)).round(4).tolist(), open(K.PRINT, 'w'))
    g = trimesh.Trimesh(v - [0, UP, 0], f, process=False); print(name, len(g.faces), 'triangles, was', len(trimesh.load(A + 'r01.glb', process=False).geometry[name].faces), '| closed', g.is_watertight, '| furthest from the sculpt', round(far, 5)); out.add_geometry(g, node_name=name, geom_name=name)
out.export(A + 'r02.glb')
