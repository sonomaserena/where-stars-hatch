# Does a moving part pass through the rest of the felt? For each posed body (pose_check.py), counts the
# triangles of each part (the felt its bones carry: weight over 0.25) that cross a triangle of the felt that
# none of its bones moves (weight under 0.01); the soft band between is where the part bends from, and is
# left out. A crossing is an edge of one triangle passing through the other.
#   python3 part_clearance.py <model.glb> <bone,bone,...> <posed.glb> [<posed.glb> ...]
import sys, json, struct, numpy as np
def load(f):
    b = open(f, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jl]); bn = b[20 + jl + 8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
        dt = {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(bn[o:o + a['count'] * k * np.dtype(dt).itemsize], dtype=dt).reshape(a['count'], k)
    p = j['meshes'][0]['primitives'][0]; A = p['attributes']
    names = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']] if 'skins' in j else None
    return acc(A['POSITION']).astype(float), acc(p['indices']).reshape(-1, 3).astype(int), (acc(A['JOINTS_0']) if 'JOINTS_0' in A else None), (acc(A['WEIGHTS_0']) if 'WEIGHTS_0' in A else None), names
def crossings(T1, T2):
    # edges of T1 through triangles of T2 (Moller-Trumbore on segments), as a count per T1 triangle
    hit = np.zeros(len(T1), bool)
    A, B, C = T2[:, 0], T2[:, 1], T2[:, 2]; e1, e2 = B - A, C - A
    for a, b in ((0, 1), (1, 2), (2, 0)):
        O = T1[:, a]; D = T1[:, b] - O
        for s in range(0, len(T1), 64):
            o, d = O[s:s + 64, None], D[s:s + 64, None]
            h = np.cross(d, e2); det = (e1 * h).sum(-1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
            q0 = o - A; u = (q0 * h).sum(-1) * inv; q = np.cross(q0, e1); v = (d * q).sum(-1) * inv; t = (e2 * q).sum(-1) * inv
            hit[s:s + 64] |= (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0) & (t < 1)).any(1)
    return hit
model = load(sys.argv[1]); _, I, J, W, names = model
for bone in sys.argv[2].split(','):
    k = names.index(bone); w = (W * (J == k)).sum(1)
    part, still = w > 0.25, w < 0.01
    tp, ts = I[part[I].all(1)], I[still[I].all(1)]
    for f in sys.argv[3:]:
        P = load(f)[0]; T1, T2 = P[tp], P[ts]
        lo, hi = T1.reshape(-1, 3).min(0) - 0.05, T1.reshape(-1, 3).max(0) + 0.05
        near = ((P[ts] >= lo) & (P[ts] <= hi)).all(-1).any(1)
        h1 = crossings(T1, T2[near]); h2 = crossings(T2[near], T1)
        bad = np.r_[T1[h1].reshape(-1, 3), T2[near][h2].reshape(-1, 3)]
        print('%-14s %-7s crossing triangles: %d of %d' % (f.split('/')[-1], bone, h1.sum() + h2.sum(), len(tp)), (bad.mean(0).round(2).tolist() if len(bad) else ''))
