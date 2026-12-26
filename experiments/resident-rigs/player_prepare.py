"""The player's joined model, readied to bend and light enough to be on screen all the time: joined-r01 to joined-r02.
Hair keeps its shape to within the distance printed. The sculpted eyes, brows and smile are laid flat later, with the face.  python3 experiments/resident-rigs/player_prepare.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, manifold3d as M, fast_simplification as fs
from rig import adjacency
UP = .952; A = 'assets/player/joined/CH-10-player-joined-'; out = trimesh.Scene(); src = trimesh.load(A + 'r01.glb', process=False)
for name, count, fold in (('Head', 66000, None), ('Body', 34000, .04), ('Legs', 7000, .04)):
    g = src.geometry[name]; g.merge_vertices(merge_norm=True, merge_tex=True); v, f = fs.simplify(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.int32), target_count=count)
    if fold: q = M.Manifold(M.Mesh(v, f.astype(np.uint32))).refine_to_length(fold).to_mesh(); v, f = q.vert_properties[:, :3], q.tri_verts
    if name == 'Head':          # the sculpted eyes, brows, smile and the pinch over the nose lie flat, because the sewn ones go on in the same places and have to move
        v = np.asarray(v, float); near = adjacency(f, len(v)); x, y, z = np.abs(v[:, 0]), v[:, 1] + UP, v[:, 2]; flat = (z > .15) & ((((x - .17) / .062) ** 2 + ((y - 1.385) / .105) ** 2 < 1) | ((np.abs(x - .19) < .085) & (np.abs(y - 1.54) < .05)) | ((x < .09) & (np.abs(y - 1.25) < .034)) | ((x < .035) & (y > 1.385) & (y < 1.47)))
        for _ in range(1500): v[flat] = (near @ v)[flat]
    if name == 'Body':          # the sculptor gave each hand a second thumb, behind: ease it back into the mitten
        v = np.asarray(v, float); near = adjacency(f, len(v)); x, y, z = np.abs(v[:, 0]), v[:, 1] + UP, v[:, 2]; bump = (x > .655) & (x < .765) & (z < .015) & (y < .925); keep = v.copy()
        for _ in range(900): v[bump] = (near @ v)[bump]
        print('  second thumbs eased:', int(bump.sum()), 'points, up to', round(float(np.linalg.norm(v - keep, axis=1).max()), 3))
    if name != 'Head':          # where the pieces were cut apart: thin scraps round the collar's top and under the hem melt into the cloth
        v = np.asarray(v, float); near = adjacency(f, len(v)); y = v[:, 1] + UP; band = (y > 1.083) if name == 'Body' else (y > .497) & (y < .60)
        for _ in range(40): v[band] = (near @ v)[band]
    far = trimesh.proximity.closest_point(trimesh.Trimesh(v, f, process=False), np.asarray(g.vertices)[::60])[1]; o = trimesh.Trimesh(v, f, process=False); print(name, len(f), 'triangles, was', len(g.faces), '| open edges', int((np.unique(np.sort(o.edges, 1), axis=0, return_counts=True)[1] == 1).sum()), '| off the sculpt: median', round(float(np.median(far)), 5), 'most', round(float(far.max()), 5)); out.add_geometry(o, node_name=name, geom_name=name)
out.export(A + 'r02.glb')
