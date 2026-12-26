"""The Gardener's trowel, copper can and seed tray, thinned, shaded and dyed from CH-17's own drawings, in one small file for the game.
  python3 experiments/felt-gardener/props.py            writes experiments/felt-gardener/gardener-tools.glb
Their sizes come from gardener_garden.py (gardener-props.json). Dyes are as seen; the game's cloths (metal, painted wood, felt) go on top."""
import json, struct, sys; import numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree
SIZE = {'Trowel': .42, 'Can': .27, 'Tray': .34}; rng = np.random.default_rng(17); rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def load(p, part=None):
    s = trimesh.load(p, process=False); g = list(s.geometry.values()); g = [trimesh.util.concatenate(g)] if part is None else [g[part]]; m = trimesh.Trimesh(g[0].vertices, g[0].faces, process=False); m.merge_vertices(merge_tex=True, merge_norm=True); return m
def thin(m, n):
    if len(m.faces) <= n: return m
    v, f = fs.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), target_count=n, agg=3); return trimesh.Trimesh(v, f, process=True)
def finer(m, size, where=None):          # more points on the broad sides, so their freckles have somewhere to be
    for _ in range(6):
        e = np.linalg.norm(m.triangles - np.roll(m.triangles, 1, 1), axis=2).max(1) > size
        if where is not None: e &= where(m)
        if not e.any(): break
        v, f = trimesh.remesh.subdivide(m.vertices, m.faces, np.flatnonzero(e)); m = trimesh.Trimesh(v, f, process=True)
    return m
def hollow(m, whole, reach):          # how shut in each point is, 0 open to 1 deep in a corner
    n = m.vertex_normals; k = 40; d = rng.normal(size=(k, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; out = np.zeros(len(n)); from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
    sc = rs.EmbreeScene(); TriangleMesh(sc, whole.triangles.astype(np.float32)); tot = np.zeros(len(n))
    for q in d: w = np.clip((n * q).sum(1), 0, None); hit = sc.run((m.vertices + n * .004).astype(np.float32), np.tile(q, (len(n), 1)).astype(np.float32), query='DISTANCE'); out += w * np.clip(1 - hit / reach, 0, 1); tot += w
    return out / np.maximum(tot, 1e-6)
def cloudy(p, size, seed):          # soft patches
    r = np.random.default_rng(seed); q = r.uniform(p.min(0) - size, p.max(0) + size, (max(8, int(np.prod(np.ptp(p, 0) / size + 2))), 3)); a = r.normal(size=len(q)); d, i = cKDTree(q).query(p, 6); w = np.exp(-(d / size) ** 2 * 1.5) + 1e-9; return (a[i] * w).sum(1) / np.sqrt((w ** 2).sum(1))
def freckles(p, faces, n, r, seed): q = p[np.random.default_rng(seed).choice(len(p), n, replace=False)]; s = np.random.default_rng(seed + 1).uniform(.5, 1.3, n) * r; d, i = cKDTree(q).query(p, 3); return np.clip(1.5 - (d / s[i]).min(1) * 1.5, 0, 1)
def paint(m, whole, base, dark, light, *, reach=.25, patch=.14, spots=None, seed=1, edge=.35):
    p, n = m.vertices, m.vertex_normals; a = hollow(m, whole, reach)[:, None]; c = cloudy(p, patch, seed)[:, None]; b, d, l = map(rgb, (base, dark, light)); out = b + (l - b) * np.clip(c, 0, 1) * .55 + (d - b) * np.clip(-c, 0, 1) * .45
    curve = np.zeros(len(p)); e = m.edges_unique; k = ((n[e[:, 0]] - n[e[:, 1]]) * (p[e[:, 0]] - p[e[:, 1]])).sum(1) / (np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1) ** 2 + 1e-9); np.add.at(curve, e[:, 0], k); np.add.at(curve, e[:, 1], k); curve /= np.bincount(e.ravel(), minlength=len(p)).clip(1); rim = np.clip(curve / np.percentile(curve, 97), 0, 1)[:, None]          # worn and lighter where it turns a corner
    out = out + (l - out) * rim * edge; out = out * (1 - a * .80) + d * .55 * a * .80
    if spots: col, cnt, r = spots; f = freckles(p, m.faces, cnt, r, seed + 5)[:, None]; out = out + (rgb(col) - out) * f * .72
    return np.clip(out, 0, 1)
def pieces():
    blade, handle = load('assets/gardener/props/CH-17-trowel-r01.glb', 0), load('assets/gardener/props/CH-17-trowel-r01.glb', 1)
    if blade.vertices[:, 1].mean() < handle.vertices[:, 1].mean(): blade, handle = handle, blade
    whole = trimesh.util.concatenate([blade, handle]); blade, handle = thin(blade, 2000), thin(handle, 1800)
    yield 'Trowel blade', 'Trowel', blade, paint(blade, whole, '#A39A8C', '#6E655A', '#C6BFB2', patch=.10, seed=3, spots=('#8A6A48', 14, .022))
    yield 'Trowel handle', 'Trowel', handle, paint(handle, whole, '#B87339', '#7F4720', '#DA9A5C', patch=.09, seed=4)
    can = load('assets/gardener/meshy/01a2a3a0-7a9f/model.glb'); w = can; can = finer(thin(can, 5200), .11); yield 'Can', 'Can', can, paint(can, w, '#C4703F', '#83401F', '#E8A06C', reach=.30, patch=.17, seed=5, spots=('#6A5348', 46, .034))
    tray = load('assets/gardener/meshy/01a2a3ad-c104/model.glb'); w = tray; top = tray.vertices[:, 1].max(); inside = lambda m: (m.face_normals[:, 1] > .3) & (m.triangles_center[:, 1] < top - .045); tray = finer(thin(tray, 4500), .07, inside); p, n = tray.vertices, tray.vertex_normals; col = paint(tray, w, '#8C957A', '#4F5A45', '#B5BB9E', reach=.22, patch=.12, seed=6, spots=('#B98A5A', 22, .020))
    soil = np.zeros(len(p), bool); soil[tray.faces[inside(tray)]] = True; soil &= p[:, 1] < top - .045; earth = rgb('#6B4229') + (rgb('#93633E') - rgb('#6B4229')) * np.clip(rng.normal(size=len(p)) * .5 + .35, 0, 1)[:, None] - .10 * (rng.random(len(p)) < .25)[:, None]; col[soil] = earth[soil].clip(0, 1)
    print('soil', soil.mean().round(3)); yield 'Tray', 'Tray', tray, col
def write(out='experiments/felt-gardener/gardener-tools.glb'):
    G = {'asset': {'version': '2.0', 'generator': 'experiments/felt-gardener/props.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': [{}]}; blob = bytearray()
    def put(a, kind, comp, norm=False):
        while len(blob) % 4: blob.append(0)
        G['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes}); blob.extend(a.tobytes()); q = {'bufferView': len(G['bufferViews']) - 1, 'componentType': comp, 'count': len(a), 'type': kind}
        if norm: q['normalized'] = True
        if kind == 'VEC3' and comp == 5126: q |= {'min': a.min(0).tolist(), 'max': a.max(0).tolist()}
        G['accessors'].append(q); return len(G['accessors']) - 1
    for name, kind, m, col in pieces():
        s = SIZE[kind]; f = m.faces; fn = np.abs(m.face_normals); ax = fn.argmax(1); key = f * 3 + ax[:, None]; u, inv = np.unique(key, return_inverse=True); vi, a = u // 3, u % 3; p = m.vertices[vi] * s; n = m.vertex_normals[vi]; uv = np.where((a == 0)[:, None], p[:, [2, 1]], np.where((a == 1)[:, None], p[:, [0, 2]], p[:, [0, 1]]))          # its cloth is laid on from whichever side faces it
        i = inv.reshape(-1, 3).astype('<u2' if len(u) < 65536 else '<u4'); c = np.c_[np.round(col[vi] * 255), np.full(len(vi), 255)].astype(np.uint8)
        G['meshes'].append({'name': name, 'primitives': [{'attributes': {'POSITION': put(p.astype('<f4'), 'VEC3', 5126), 'NORMAL': put(n.astype('<f4'), 'VEC3', 5126), 'TEXCOORD_1': put(uv.astype('<f4'), 'VEC2', 5126), 'COLOR_0': put(c, 'VEC4', 5121, True)}, 'indices': put(i.reshape(-1), 'SCALAR', 5123 if i.dtype == '<u2' else 5125)}]}); G['nodes'].append({'name': name, 'mesh': len(G['meshes']) - 1}); G['scenes'][0]['nodes'].append(len(G['nodes']) - 1); print(name, len(f), 'triangles', len(vi), 'points', np.ptp(p, 0).round(3))
    while len(blob) % 4: blob.append(0)
    G['buffers'][0]['byteLength'] = len(blob); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(out, len(blob) // 1024, 'KB')
if __name__ == '__main__': write()
