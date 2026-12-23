"""Proves rig.py on a copy of Mrs. Birdsong's original sculpt, against the model Serena accepted. Reads her files, never writes them.
  python3 experiments/resident-rigs/prove.py OUT.jpg"""
import json, struct, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig; from scipy.spatial.transform import Rotation as Rot; from scipy.spatial import cKDTree
raw = open('experiments/felt-mrs-birdsong/felt-mrs-birdsong.glb', 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; D = json.loads(raw[20:20 + n]); buf = raw[28 + n:]; N = D['nodes']
def acc(i): a = D['accessors'][i]; v = D['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; t = {5126: '<f4', 5121: 'u1', 5120: 'i1', 5125: '<u4'}[a['componentType']]; return np.frombuffer(buf, t, a['count'] * k, v.get('byteOffset', 0)).reshape(a['count'], k)
js = D['skins'][0]['joints']; names = [N[j]['name'] for j in js]; IB = acc(D['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float); J = {k: np.linalg.inv(m)[:3, 3] for k, m in zip(names, IB)}
# her joints to two decimals, as anyone would read them off a sculpt
C = {'source': 'assets/mrs-birdsong/meshy/01a29e55/model.glb', 'raise': None, 'joints': {k: [round(float(x), 2) for x in J[k if k in J else k + '.L']] for k in ('Pelvis', 'Spine', 'Head', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Shin', 'Foot')}, 'bends': {'neck': [1.13, 1.20], 'shoulder': [-.045, .115], 'armThick': [.10, .17], 'hip': [.43, .50], 'waist': [.50, .74], 'ankle': [.15, .21]}}
g = trimesh.load(C['source'], force='mesh', process=False); C['raise'] = -float(g.vertices[:, 1].min()); r, P = rig.fit(C); v, f, j, w = P['Body' if 'Body' in P else list(P)[0]]
assert names == r.names; off = {k: np.linalg.norm(r.J[k] - J[k]) for k in names}; print('same 16 bones, same order; furthest joint', max(off, key=off.get), round(max(off.values()), 4))
W0 = r.pose(); rest = [Rot.from_quat(N[i].get('rotation', [0, 0, 0, 1])) for i in js]; print('resting angles differ by at most', round(max(np.degrees((r.rest[k].inv() * q).magnitude()) for k, q in zip(names, rest)), 4), 'degrees')
at = D['meshes'][0]['primitives'][0]; V = acc(at['attributes']['POSITION']).astype(float); F = acc(at['indices']).reshape(-1, 3).astype(int); JJ = acc(at['attributes']['JOINTS_0']).astype(int); WW = acc(at['attributes']['WEIGHTS_0']) / 255.
T = {}; par = {c: i for i, q in enumerate(N) for c in q.get('children', [])}
clips = {}
for a in D['animations']: clips[a['name']] = {(N[c['target']['node']]['name'], c['target']['path']): (acc(a['samplers'][c['sampler']]['input']).ravel(), acc(a['samplers'][c['sampler']]['output']).astype(float)) for c in a['channels']}
h = rig.Rig.__new__(rig.Rig); h.names = names; h.parent = r.parent; h.rest = dict(zip(names, rest)); h.T = {k: np.array(N[i].get('translation', [0, 0, 0]), float) for k, i in zip(names, js)}; h.IB = IB; h.clips = clips
near = cKDTree(V).query(v)[1]; moments = [('Idle', 0), ('Walk', 0), ('Walk', .5), ('Greeting', .5), ('Sit', 1), ('Jog', .25)]; hers, ours = [], []
for c, t in moments:
    e = max(k[-1] for k, _ in clips[c].values()) * t; a = h.move(V, JJ, WW, h.pose(*h.at(c, e))); b = r.move(v, j, w, r.pose(*r.at(c, e))); gap = np.linalg.norm(a[near] - b, axis=1) - np.linalg.norm(V[near] - v, axis=1); print(f'{c} {t}: half her points land within {np.median(gap):.4f}, 95% within {np.percentile(gap, 95):.4f}, worst {gap.max():.3f}'); hers.append(a); ours.append(b)
np.savez(sys.argv[1], F=F, f=f, **{f'a{i}': q for i, q in enumerate(hers)}, **{f'b{i}': q for i, q in enumerate(ours)})
