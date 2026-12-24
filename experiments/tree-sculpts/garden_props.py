"""The lantern, stone and mushrooms again, for the garden: far fewer triangles, and their colours painted on the points, so they
need no picture of their own.   python3 experiments/tree-sculpts/garden_props.py
The file is laid out like a trunk's (trunks.py) without the texture coordinates: a line of JSON, positions, normals, colours, triangles."""
import trimesh, numpy as np, json, fast_simplification as fs
from scipy.spatial import cKDTree
for name, src, keep in (('lantern', 'lantern/PRP-008-lantern-r01', 1800), ('stone', 'stone/NAT-001-stone-r01', 900), ('mushrooms', 'mushrooms/BOT-025-mushrooms-r01', 1500)):
    s = trimesh.load(f'assets/{src}.glb'); parts = []; out = []; blob = b''; total = sum(len(g.faces) for g in s.geometry.values())
    for part, g in s.geometry.items():
        pic = np.asarray(g.visual.material.baseColorTexture.convert('RGB')); h, w = pic.shape[:2]; uv = np.asarray(g.visual.uv); mid = uv[g.faces].mean(1); at = g.triangles_center
        px = pic[np.clip(((1 - mid[:, 1] % 1) * h).astype(int), 0, h - 1), np.clip((mid[:, 0] % 1 * w).astype(int), 0, w - 1)].astype(float)
        m = trimesh.Trimesh(g.vertices, g.faces, process=False); m.merge_vertices(merge_tex=True, merge_norm=True); want = max(60, int(keep * len(g.faces) / total)); v, f = fs.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), max(0, 1 - want / len(m.faces)))
        q = trimesh.Trimesh(v, f, process=False); d, i = cKDTree(at).query(v, 24); c = np.median(px[i], axis=1); n = q.vertex_normals
        parts.append(dict(part=part, points=len(v), triangles=len(f))); blob += (v * 16000).round().astype('<i2').tobytes() + (n * 127).round().astype('i1').tobytes() + c.round().astype('u1').tobytes(); blob += b'\0' * (len(blob) % 2) + f.astype('<u2').tobytes()
    j = json.dumps(dict(prop=name, parts=parts)).encode(); j += b' ' * (-(len(j) + 1) % 4) + b'\n'; open(f'assets/trees/garden/{name}.bin', 'wb').write(j + blob); print(name, parts, len(j + blob), np.abs(s.bounds).max())
