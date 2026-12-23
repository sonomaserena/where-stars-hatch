"""Juniper, 01a2a388-885d: the nose drawn in to half its length (it stood out .057; the sheet's side view gives about .026) and one stray 55-vertex crumb dropped.
From the repository root, with trimesh installed: python3 experiments/resident-sculpts/fix_juniper.py"""
import trimesh, numpy as np, hashlib, os
A = 'assets/juniper/'; g = trimesh.load(A + 'meshy/01a2a388-885d/model.glb', force='mesh', process=False); g.merge_vertices(merge_norm=True, merge_tex=True)
g = max(g.split(only_watertight=False), key=lambda q: len(q.vertices)); v = np.array(g.vertices); BASE = .371
k = (np.hypot(v[:, 0], v[:, 1] - .365) < .05) & (v[:, 2] > BASE); v[k, 2] = BASE + (v[k, 2] - BASE) * .48; g = trimesh.Trimesh(v, g.faces, process=False)
out = A + 'joined/CH-20-juniper-joined-r01.glb'; os.makedirs(A + 'joined', exist_ok=True); S = trimesh.Scene(); S.add_geometry(g, node_name='Juniper', geom_name='Juniper'); S.export(out)
print(int(k.sum()), 'nose vertices; tip now', round(float(v[k, 2].max()), 3), 'closed', g.is_watertight, 'pieces', g.body_count, out, hashlib.sha256(open(out, 'rb').read()).hexdigest())
