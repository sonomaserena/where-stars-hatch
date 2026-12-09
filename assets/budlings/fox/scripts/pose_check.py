# Poses a hatchling-form GLB the way the game does (each joint turns x, then y, then z, after its rest turn;
# a node's scale grows its part of the rig) and writes one still GLB per pose, for turntable.py to render.
#
#   python3 pose_check.py <model.glb> <out dir> <poses.json>
#
# poses.json: [{"name": ..., "turns": {bone: [x, y, z]}, "scale": {bone: k}}]. Prints each pose's height,
# so the pictures can be drawn at one scale.
import json, struct, sys, math, os
src, out, poses = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
os.makedirs(out, exist_ok=True)
b = open(src, 'rb').read()
jl = struct.unpack_from('<I', b, 12)[0]; doc = json.loads(b[20:20 + jl]); bin_ = b[28 + jl:]
def acc(i):
    a = doc['accessors'][i]; v = doc['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    f = {5126: 'f', 5125: 'I', 5123: 'H'}[a['componentType']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    d = struct.unpack_from('<' + f * (a['count'] * n), bin_, off); return [d[i * n:(i + 1) * n] for i in range(a['count'])]
prim = doc['meshes'][0]['primitives'][0]; A = prim['attributes']
P, N, J, W, I = acc(A['POSITION']), acc(A['NORMAL']), acc(A['JOINTS_0']), acc(A['WEIGHTS_0']), [i[0] for i in acc(prim['indices'])]
skin = doc['skins'][0]; IBM = acc(skin['inverseBindMatrices'])
def mm(a, b): return [sum(a[r + 4 * k] * b[k + 4 * c] for k in range(4)) for c in range(4) for r in range(4)]   # column-major
def rot(axis, t):
    c, s = math.cos(t), math.sin(t)
    if axis == 0: return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
    if axis == 1: return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
parent = {}
for i, n in enumerate(doc['nodes']):
    for c in n.get('children', []): parent[c] = i
def world(i, pose, cache):
    if i in cache: return cache[i]
    n = doc['nodes'][i]; t = n.get('translation', [0, 0, 0]); name = n.get('name')
    m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]
    x, y, z = pose.get('turns', {}).get(name, [0, 0, 0])
    m = mm(mm(mm(m, rot(0, x)), rot(1, y)), rot(2, z))
    k = pose.get('scale', {}).get(name, 1); m = mm(m, [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1])
    if i in parent: m = mm(world(parent[i], pose, cache), m)
    cache[i] = m; return m
rest_h = None
for pose in poses:
    cache = {}; S = [mm(world(j, pose, cache), IBM[k]) for k, j in enumerate(skin['joints'])]
    Q, M = [], []
    for p, n, j, w in zip(P, N, J, W):
        q = [0, 0, 0]; r = [0, 0, 0]
        for jj, ww in zip(j, w):
            if ww <= 0: continue
            s = S[jj]
            for k in range(3):
                q[k] += ww * (s[k] * p[0] + s[4 + k] * p[1] + s[8 + k] * p[2] + s[12 + k]); r[k] += ww * (s[k] * n[0] + s[4 + k] * n[1] + s[8 + k] * n[2])
        L = math.sqrt(sum(x * x for x in r)) or 1; Q.append(q); M.append([x / L for x in r])
    h = max(q[1] for q in Q) - min(q[1] for q in Q); rest_h = rest_h or h
    pb = struct.pack('<' + 'f' * len(Q) * 3, *[x for q in Q for x in q]); nb = struct.pack('<' + 'f' * len(M) * 3, *[x for q in M for x in q])
    ib = struct.pack('<' + 'I' * len(I), *I)
    d = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}],
         'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1}, 'indices': 2}]}],
         'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': len(Q), 'type': 'VEC3', 'min': [min(q[k] for q in Q) for k in range(3)], 'max': [max(q[k] for q in Q) for k in range(3)]},
                       {'bufferView': 1, 'componentType': 5126, 'count': len(M), 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5125, 'count': len(I), 'type': 'SCALAR'}],
         'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': len(pb)}, {'buffer': 0, 'byteOffset': len(pb), 'byteLength': len(nb)}, {'buffer': 0, 'byteOffset': len(pb) + len(nb), 'byteLength': len(ib)}],
         'buffers': [{'byteLength': len(pb) + len(nb) + len(ib)}]}
    js = json.dumps(d).encode(); js += b' ' * ((4 - len(js) % 4) % 4); body = pb + nb + ib
    open(os.path.join(out, pose['name'] + '.glb'), 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body)
    print('POSE', pose['name'], round(h / rest_h, 4))
