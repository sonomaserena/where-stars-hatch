"""The pieces with blend shapes leave slim.mjs with every triangle holding its own three points, because Draco would drop the shapes.
This shares the points again, so the file is a phone's size. Nothing moves. python3 weld.py IN.glb OUT.glb"""
import json, struct, sys
import numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
r = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', r[12:16])[0]; G = json.loads(r[20:20 + n]); B = r[28 + n:]; A, V = G['accessors'], G['bufferViews']; fresh = {}; extra = []
def raw(i):
    a, v = A[i], V[A[i]['bufferView']]; T = np.dtype(CT[a['componentType']]); k = NC[a['type']]; st = v.get('byteStride', 0) or k * T.itemsize; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.ndarray((a['count'], k), T, B, o, (st, T.itemsize)).copy()
def out(i, q):
    pad = -q.shape[1] * q.itemsize % 4 // q.itemsize; w = np.pad(q, ((0, 0), (0, pad))); extra.append(w.tobytes()); V.append({'buffer': 0, 'byteLength': len(extra[-1]), 'target': 34962, **({'byteStride': w.shape[1] * w.itemsize} if pad else {})}); A[i].update(bufferView=len(V) - 1, count=len(q)); A[i].pop('byteOffset', None); fresh[len(V) - 1] = extra[-1]
for m in G['meshes']:
    for p in m['primitives']:
        if 'indices' in p or 'targets' not in p: continue
        ids = list(p['attributes'].values()) + [i for t in p['targets'] for i in t.values()]; rows = [raw(i) for i in ids]; key = np.concatenate([q.view(np.uint8).reshape(len(q), -1) for q in (np.ascontiguousarray(q) for q in rows)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); order = np.argsort(first); rank = np.empty_like(order); rank[order] = np.arange(len(order))
        for i, q in zip(ids, rows): out(i, q[first[order]])
        ix = rank[inv.ravel()].astype('<u2' if len(first) < 65535 else '<u4'); d = ix.tobytes() + b'\0' * (-ix.nbytes % 4); V.append({'buffer': 0, 'byteLength': ix.nbytes, 'target': 34963}); fresh[len(V) - 1] = d; A.append({'bufferView': len(V) - 1, 'componentType': 5123 if ix.itemsize == 2 else 5125, 'count': len(ix), 'type': 'SCALAR'}); p['indices'] = len(A) - 1
used = {a['bufferView'] for a in A if 'bufferView' in a} | {i['bufferView'] for i in G.get('images', [])} | {p['extensions']['KHR_draco_mesh_compression']['bufferView'] for m in G['meshes'] for p in m['primitives'] if 'KHR_draco_mesh_compression' in p.get('extensions', {})}
blob, keep = bytearray(), {}
for i, v in enumerate(V):
    if i not in used: continue
    d = fresh.get(i) or B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; blob += b'\0' * (-len(blob) % 4); keep[i] = len(keep); v['byteOffset'] = len(blob); blob += d
G['bufferViews'] = [V[i] for i in keep]
for a in A:
    if 'bufferView' in a: a['bufferView'] = keep[a['bufferView']]
for i in G.get('images', []): i['bufferView'] = keep[i['bufferView']]
for m in G['meshes']:
    for p in m['primitives']:
        e = p.get('extensions', {}).get('KHR_draco_mesh_compression')
        if e: e['bufferView'] = keep[e['bufferView']]
blob += b'\0' * (-len(blob) % 4); G['buffers'] = [{'byteLength': len(blob)}]; js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print('WROTE', sys.argv[2], round((28 + len(js) + len(blob)) / 1e6, 2), 'MB')
