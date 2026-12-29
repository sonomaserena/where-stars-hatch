"""Fits the doll's sixteen bones to any resident's sculpt. From the repository root:
  python3 experiments/resident-rigs/rig.py experiments/resident-rigs/PERSON.json
The person's file lists where the joints sit in the sculpt, on their left side; the right is mirrored. glTF coordinates: y up, facing +z, their left is +x, soles at 0.
Limbs are bound along the sculpt's own lines but keep the doll's resting turns, so a sculpt with its arms straight out still plays the doll's clips unchanged.
Bones past the sixteen (fingers, thumbs, coat panels, ribbons) come from "extra" in the file and are numbered after them, so the shared clips still fit."""
import json, struct, sys, os
import numpy as np, trimesh
from scipy import sparse
from scipy.spatial.transform import Rotation as Rot
CORE = ['Root', 'Pelvis', 'Spine', 'Head', 'UpperArm.L', 'Forearm.L', 'Hand.L', 'UpperArm.R', 'Forearm.R', 'Hand.R', 'Thigh.L', 'Shin.L', 'Foot.L', 'Thigh.R', 'Shin.R', 'Foot.R']
TIP = {'UpperArm': 'Forearm', 'Forearm': 'Hand', 'Thigh': 'Shin', 'Shin': 'Foot'}; DOLL = 'experiments/resident-rigs/motion.glb'
S = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def between(a, b):          # the smallest turn that takes direction a to b
    a, b = unit(a), unit(b); c = np.cross(a, b); s = np.linalg.norm(c); return Rot.identity() if s < 1e-9 else Rot.from_rotvec(c / s * np.arctan2(s, a @ b))

class Doll:          # the shared skeleton: names, parents, resting turns, clips
    def __init__(d, path=DOLL):
        raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; D = json.loads(raw[20:20 + n]); buf = raw[28 + n:]
        def acc(i): a = D['accessors'][i]; v = D['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; return np.frombuffer(buf, '<f4', a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], k)
        N = D['nodes']; idx = {q['name']: i for i, q in enumerate(N) if q.get('name') in CORE}; d.parent = {N[c]['name']: k for k, i in idx.items() for c in N[i].get('children', []) if N[c].get('name') in idx}
        d.rest = {k: Rot.from_quat(N[idx[k]].get('rotation', [0, 0, 0, 1])) for k in CORE}; d.at = {k: np.array(N[idx[k]].get('translation', [0, 0, 0]), float) for k in CORE}; d.clips = {}
        for a in D['animations']:
            if a['name'] not in ('Idle', 'Walk', 'Greeting', 'Sit', 'Jog'): continue
            ch = {}
            for c in a['channels']:
                k, path_ = N[c['target']['node']].get('name'), c['target']['path']; q = a['samplers'][c['sampler']]
                if k in idx and (path_ == 'rotation' or (k == 'Root' and path_ == 'translation')): ch[(k, path_)] = (acc(q['input']).ravel().copy(), acc(q['output']).astype(float).copy())
            d.clips[a['name']] = ch

class Rig:
    """names, parent, J (joint positions in the sculpt), bind (bone turns in the sculpt), rest and T (resting turns and offsets, in the parent's frame)."""
    def __init__(r, C):
        r.doll = d = Doll(); r.names = list(CORE); r.parent = dict(d.parent); r.J = {'Root': np.zeros(3)}
        for k, p in C['joints'].items():
            if k in ('Pelvis', 'Spine', 'Head'): r.J[k] = np.array(p, float)
            else: r.J[k + '.L'] = np.array(p, float); r.J[k + '.R'] = np.array(p, float) * [-1, 1, 1]
        r.rest = dict(d.rest); r.G = {}; r.bind = {}; r.T = {}
        for n in CORE: r.G[n] = r.G[r.parent[n]] * r.rest[n] if n in r.parent else r.rest[n]
        for n in CORE:
            b, _, k = n.partition('.'); r.bind[n] = r.G[n]
            if b in TIP: r.bind[n] = between(r.G[n].apply([0, 1, 0]), r.J[TIP[b] + '.' + k] - r.J[n]) * r.G[n]
            elif b == 'Hand': r.bind[n] = r.bind['Forearm.' + k] * r.rest[n] if C.get('handsFollow', True) else r.G[n]
        for n in CORE:
            if n not in r.parent: r.T[n] = np.zeros(3); continue
            p = r.parent[n]; off = r.J[n] - r.J[p]; r.T[n] = np.array([0, np.linalg.norm(off), 0]) if p.split('.')[0] in TIP else r.G[p].inv().apply(off)
        for e in C.get('extra', []):          # they rest exactly as they sit in the sculpt
            for s, k in (((1, '.L'), (-1, '.R')) if e.get('both') else ((1, ''),)):
                n = e['name'] + k; p = e['on'] if e['on'] in r.names else e['on'] + k; r.names.append(n); r.parent[n] = p; r.J[n] = np.array(e['at'], float) * [s, 1, 1]; r.bind[n] = r.bind[p]; r.rest[n] = Rot.identity(); r.G[n] = r.G[p]; r.T[n] = r.bind[p].inv().apply(r.J[n] - r.J[p])
        r.id = {n: i for i, n in enumerate(r.names)}; r.IB = np.array([np.linalg.inv(r.mat(r.bind[n], r.J[n])) for n in r.names])
    @staticmethod
    def mat(R, t): M = np.eye(4); M[:3, :3] = R.as_matrix(); M[:3, 3] = t; return M
    def pose(r, turns=None, root=(0, 0, 0)):          # turns: {bone: Rotation in its parent's frame}; anything missing rests. Returns world matrices
        W = {}
        for n in r.names: L = r.mat((turns or {}).get(n, r.rest[n]), r.T[n] + (np.asarray(root) if n == 'Root' else 0)); W[n] = W[r.parent[n]] @ L if n in r.parent else L
        return W
    def move(r, v, J, w, W): M = np.array([W[n] for n in r.names]) @ r.IB; Q = np.einsum('ij,ijkl->ikl', w, M[J][:, :, :3]); return np.einsum('ikl,il->ik', Q, np.c_[v, np.ones(len(v))])
    def at(r, clip, t):          # a clip's turns at a moment
        T, root = {}, np.zeros(3)
        for (n, p), (k, q) in r.clips[clip].items():
            i = np.clip(np.searchsorted(k, t) - 1, 0, max(len(k) - 2, 0)); u = 0 if len(k) < 2 else np.clip((t - k[i]) / (k[i + 1] - k[i]), 0, 1); a, b = q[i], q[min(i + 1, len(q) - 1)]
            if p == 'translation': root = a + (b - a) * u
            else: b = b * np.sign(a @ b or 1); T[n] = Rot.from_quat(a + (b - a) * u)
        return T, root

def adjacency(f, n): e = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); A = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); return sparse.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A

def limbs(r, v, P):
    """Who follows which bone, before smoothing. P sets how wide each bend is; every number is a distance in the sculpt."""
    n = len(v); W = np.zeros((n, len(r.names))); x, h, z = v.T; I = r.id; top = S(h, *P['neck']); arms = np.zeros(n)
    for s, k in ((1, '.L'), (-1, '.R')):
        A, B, D = (r.J[b + k] for b in ('UpperArm', 'Forearm', 'Hand')); u1, u2 = unit(B - A), unit(D - B); t = (v - A) @ u1; q = np.linalg.norm(v - A - np.outer(t, u1), axis=1); far = S(np.abs(x), abs(B[0]) - .02, abs(B[0]) + .02) * (1 - S(np.abs(h - B[1]), .25, .3))
        a = S(t, *P['shoulder']) * np.maximum(1 - S(q, *P['armThick']), far) * (x * s > 0) * (1 - top); fore = S((v - B) @ unit(u1 + u2), -P['elbow'], P['elbow']); palm = S((v - D) @ u2, *P['wrist'])
        W[:, I['UpperArm' + k]] = a * (1 - fore); W[:, I['Forearm' + k]] = a * fore * (1 - palm); W[:, I['Hand' + k]] = a * fore * palm; arms += a
    rest = (1 - top) * (1 - arms); leg = rest * (1 - S(h, *P['hip'])) * P.get('legs', 1); core = rest - leg; up = S(h, *P['waist']); W[:, I['Head']] += top * (1 - arms); W[:, I['Spine']] += core * up; W[:, I['Pelvis']] += core * (1 - up)
    left = S(x, -P['crotch'], P['crotch']); shin, foot = 1 - S(h, *P['knee']), 1 - S(h, *P['ankle'])
    for k, on in (('.L', left), ('.R', 1 - left)): W[:, I['Thigh' + k]] = leg * on * (1 - shin); W[:, I['Shin' + k]] = leg * on * shin * (1 - foot); W[:, I['Foot' + k]] = leg * on * shin * foot
    return W

def four(W): j = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, j, 1); return j, w / w.sum(1)[:, None]

def write(r, pieces, path, extras=None, colours=None):
    """pieces: {name: (vertices, faces, joints, weights)}. Clips are whatever is in r.clips."""
    out = bytearray(); views, accs = [], []
    def put(a, typ, comp, target=None, norm=False, mm=False):
        while len(out) % 4: out.append(0)
        views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': a.nbytes, **({'target': target} if target else {})}); out.extend(a.tobytes()); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {})}
        if mm: q['min'] = np.atleast_1d(a.min(0)).astype(float).tolist(); q['max'] = np.atleast_1d(a.max(0)).astype(float).tolist()
        accs.append(q); return len(accs) - 1
    nodes = [{'name': n, 'translation': r.T[n].tolist(), 'rotation': r.rest[n].as_quat().tolist()} for n in r.names]
    for i, n in enumerate(r.names):
        kids = [r.id[c] for c in r.names if r.parent.get(c) == n]
        if kids: nodes[i]['children'] = kids
    meshes = []; mats = []; own = []
    for name, (v, f, j, w) in pieces.items():
        nr = np.array(trimesh.Trimesh(v, f, process=False).vertex_normals); w8 = np.floor(w * 255 + .5).astype(int); w8[np.arange(len(w8)), w8.argmax(1)] += 255 - w8.sum(1)
        at = {'POSITION': put(v.astype('<f4'), 'VEC3', 5126, 34962, mm=True), 'NORMAL': put(nr.astype('<f4'), 'VEC3', 5126, 34962), 'JOINTS_0': put(j.astype('u1'), 'VEC4', 5121, 34962), 'WEIGHTS_0': put(w8.astype('u1'), 'VEC4', 5121, 34962, True)}
        if colours and name in colours: c = np.asarray(colours[name], float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); at['COLOR_0'] = put((np.c_[c, np.ones(len(v))] * 65535).round().astype('<u2'), 'VEC4', 5123, 34962, True)          # given as on screen, stored as light
        mats.append({'name': name, 'pbrMetallicRoughness': {'roughnessFactor': 1, 'metallicFactor': 0}}); meshes.append({'name': name, 'primitives': [{'attributes': at, 'indices': put(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': len(mats) - 1}]}); nodes.append({'name': name, 'mesh': len(meshes) - 1, 'skin': 0}); own.append(len(nodes) - 1)
    ib = put(np.array([m.T for m in r.IB]).astype('<f4'), 'MAT4', 5126); nodes.append({'name': 'rig', 'children': [0] + own}); an = []
    for name, ch in r.clips.items():
        a = {'name': name, 'channels': [], 'samplers': []}
        for (n, p), (t, q) in ch.items(): a['samplers'].append({'input': put(np.asarray(t, '<f4'), 'SCALAR', 5126, mm=True), 'output': put(np.asarray(q).astype('<f4'), 'VEC3' if p == 'translation' else 'VEC4', 5126), 'interpolation': 'LINEAR'}); a['channels'].append({'sampler': len(a['samplers']) - 1, 'target': {'node': r.id[n], 'path': p}})
        an.append(a)
    out += b'\0' * (-len(out) % 4); g = {'asset': {'version': '2.0', 'generator': 'resident-rigs/rig.py'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes, 'materials': mats, 'skins': [{'joints': list(range(len(r.names))), 'inverseBindMatrices': ib, 'skeleton': 0}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(out)}], 'extras': extras or {}}
    if an: g['animations'] = an
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out)

def fit(C, log=print):
    r = Rig(C); P0 = {'neck': [1.1, 1.16], 'shoulder': [-.05, .10], 'armThick': [.13, .19], 'elbow': .07, 'wrist': [-.03, .03], 'hip': [.42, .52], 'waist': [.50, .74], 'crotch': .02, 'knee': [.23, .35], 'ankle': [.13, .19], 'smooth': 16, **C.get('bends', {})}
    legs = r.J['Thigh.L'][1] / .545; r.clips = {}
    for name, ch in r.doll.clips.items(): r.clips[name] = {k: (t, q * legs if k[1] == 'translation' else q) for k, (t, q) in ch.items()}
    src = trimesh.load(C['source'], process=False); geo = src.geometry if hasattr(src, 'geometry') else {'Body': src}; out = {}
    for name, g in geo.items():
        g = g.copy(); g.merge_vertices(merge_norm=True, merge_tex=True); v = np.array(g.vertices, float) * C.get('scale', 1) + [0, C.get('raise', 0), 0]; f = np.array(g.faces); q = C.get('pieces', {}).get(name, {}); W = np.zeros((len(v), len(r.names)))
        if 'bone' in q: W[:, r.id[q['bone']]] = 1
        else: W = limbs(r, v, {**P0, **q.get('bends', {})})
        n_ = q.get('bends', {}).get('smooth', P0['smooth']); A = adjacency(f, len(v)); W0 = W.copy()
        if 'bone' not in q:
            for _ in range(n_): W = .5 * W + .5 * (A @ W)
        for e in C.get('extra', []):          # a share of what the parent had, inside a box or along a line, handed to the new bone
            if name not in e['pieces']: continue
            for s, k in (((1, '.L'), (-1, '.R')) if e.get('both') else ((1, ''),)):
                m = np.ones(len(v)); u = v * [s, 1, 1]
                for ax, a, b in e.get('ramps', []): m *= S(u @ np.asarray(ax, float), a, b) if a < b else 1 - S(u @ np.asarray(ax, float), b, a)
                if 'near' in e: a, b, r0, r1 = e['near']; a, b = np.array(a, float), np.array(b, float); t = np.clip((u - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); m *= 1 - S(np.linalg.norm(u - a - np.outer(t, b - a), axis=1), r0, r1)
                for _ in range(e.get('smooth', 4)): m = .5 * m + .5 * (A @ m)
                give = W * (m * e.get('share', 1))[:, None] if e.get('fromAll') else np.zeros_like(W)
                if not e.get('fromAll'): p = r.id[r.parent[e['name'] + k]]; give[:, p] = W[:, p] * m * e.get('share', 1)
                W = W - give; W[:, r.id[e['name'] + k]] += give.sum(1)
        out[name] = (v, f, *four(W)); log(name, len(f), 'triangles |', ', '.join(f'{n} {x:.0%}' for n, x in zip(r.names, W.mean(0)) if x > .005))
    return r, out

if __name__ == '__main__':
    C = json.load(open(sys.argv[1])); r, pieces = fit(C); write(r, pieces, C['out']); print('wrote', C['out'], len(r.names), 'bones', list(r.clips))
