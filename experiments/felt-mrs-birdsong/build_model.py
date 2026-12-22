"""Mrs. Birdsong, round 1: her Meshy draft, coloured from her sheet and hung on the doll's 16 bones,
so the doll's own clips can be tried on a different body. Run from the repository root.
  python3 experiments/felt-mrs-birdsong/build_model.py
Coordinates are glTF's: y up, she faces +z, her left is +x. Heights are measured from the soles."""
import json, struct, sys
import numpy as np, cv2, trimesh
from scipy import sparse
import scipy.sparse.csgraph
from scipy.ndimage import map_coordinates
from scipy.spatial.transform import Rotation as Rot
A = 'assets/mrs-birdsong/'; OUT = 'experiments/felt-mrs-birdsong/mrs-birdsong-r01.glb'
PX, FLOOR, MID = 379.8, 748., 383.                       # the 768 px single views, measured against the draft
P = lambda px, py: np.array([(px - MID) / PX, (FLOOR - py) / PX])

# ---------- the draft
m = trimesh.load(A + 'meshy/01a29e55/model.glb', force='mesh', process=False); m.merge_vertices(merge_tex=True, merge_norm=True)
V = np.array(m.vertices); F = np.array(m.faces); V[:, 1] -= V[:, 1].min(); N = np.array(m.vertex_normals); nv = len(V)
x, h, z = V.T
E = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
Adj = sparse.coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (nv, nv)).tocsr()
deg = np.asarray(Adj.sum(1)).ravel(); mean = lambda a: (Adj @ a) / (deg[:, None] if a.ndim > 1 else deg)

# ---------- colour, read off the reference
SKIN, HONEY, SILVER, KNIT, RIB, SAGE, BOOT = range(7)
ref = {k: cv2.cvtColor(cv2.resize(cv2.imread(A + f'reference/CH-02-open-{k}.png'), (768, 768), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(float) for k in ('front', 'side', 'back')}
lab = lambda c: cv2.cvtColor(np.float32(np.atleast_2d(c) / 255.)[None], cv2.COLOR_RGB2LAB)[0]
def take(k, u, v, blur):
    im = cv2.GaussianBlur(ref[k], (0, 0), blur) if blur else ref[k]
    return np.stack([map_coordinates(im[..., i], [v, u], order=1, mode='nearest') for i in range(3)], 1)
py = FLOOR - h * PX; depth = 577 - (z.max() - z) * (407 / np.ptp(z))
view = np.where(np.abs(N[:, 0]) > np.maximum(np.abs(N[:, 2]) * 1.2, .5), 1, np.where(N[:, 2] >= 0, 0, 2))
view[h < 1.17] = np.where(N[h < 1.17, 2] >= 0, 0, 2)       # below the chin the side view is hidden by her arm
def sample(blur):
    c = take('front', MID + x * PX, py, blur); s = take('side', depth, py, blur); b = take('back', MID - x * PX, py, blur)
    return np.where((view == 1)[:, None], s, np.where((view == 2)[:, None], b, c))
soft, sharp = sample(4), sample(.6)
key = {SKIN: (240, 178, 128), HONEY: (196, 145, 86), SILVER: (205, 182, 165), KNIT: (150, 98, 130), RIB: (206, 164, 186), SAGE: (120, 112, 66), BOOT: (120, 70, 40)}
def nearest(ks): 
    d = np.stack([np.linalg.norm((lab(soft) - lab(key[k])) * [.6, 1, 1], axis=1) for k in ks], 1); return np.array(ks)[d.argmin(1)]
L = np.full(nv, KNIT); ax = np.abs(x)
head = h > 1.165; warm = lab(sample(5)); chroma = np.hypot(warm[:, 1], warm[:, 2])
for _ in range(30): chroma = mean(chroma)
L[head] = np.where(chroma > 31, HONEY, SILVER)[head]
# the face is the smooth, unbroken felt inside the hairline: grow it from the forehead and stop at the yarn's ridges
cav = np.einsum('ij,ij->i', V - mean(V), N); ridge = np.abs(cav)
for _ in range(5): ridge = mean(ridge)
hairline = np.float32([(383, 82), (345, 90), (316, 108), (290, 138), (262, 150), (236, 170), (228, 205), (216, 235), (226, 262), (250, 288), (300, 312), (383, 322)])
full = np.vstack([hairline, np.float32([[2 * MID - a_, b_] for a_, b_ in hairline[::-1]])]).astype(np.int32); room = np.zeros((768, 768), np.uint8); cv2.fillPoly(room, [full], 1)
inside = room[np.clip(py.astype(int), 0, 767), np.clip((MID + x * PX).astype(int), 0, 767)] > 0
ok = head & inside & (z > -.12) & ((ridge < .0011) | ((ax < .30) & (h < 1.70) & (z > .2)))
comp, lab_ = sparse.csgraph.connected_components(Adj[ok][:, ok], directed=False); ids = np.flatnonzero(ok)
seed = ids[np.argmin(np.hypot(x[ids], h[ids] - 1.62) - z[ids])]; faceskin = np.zeros(nv, bool); faceskin[ids[lab_ == lab_[ids == seed][0]]] = True
grow = faceskin.astype(float)
for _ in range(4): grow = np.where(head, mean(grow), 0)
L[grow > .4] = SKIN; L[head & (ax > .435) & (h < 1.31)] = SILVER
L[h < .195] = BOOT; L[(h >= .195) & (h < .50)] = SAGE
torso = (h >= .47) & ~head & (ax < .42)
L[torso & (h < .60)] = RIB; L[torso & (h < .487)] = SAGE
r = np.hypot(x, z - np.median(z[(h > 1.09) & (h < 1.15)]))
L[(h > 1.025 + .7 * x ** 2) & ~head & (ax < .25)] = RIB; L[(h > 1.075) & ~head & (ax < .30)] = RIB; L[(h > .46) & (h < .55) & (N[:, 1] < -.6) & ~head & (ax < .45)] = RIB
arm = (ax > .42) & (h > .5) & ~head
wrist = P(150, 445) * [-1, 1]; elbow = P(212, 412) * [-1, 1]; shoulder = P(285, 378) * [-1, 1]; hand = P(118, 458) * [-1, 1]
d = (hand - elbow) / np.linalg.norm(hand - elbow); t = (np.c_[ax, h] - elbow) @ d
L[arm] = np.where(t[arm] > .205, SKIN, np.where(t[arm] > .098, RIB, KNIT))
for _ in range(14):                                        # tidy the edges: each point takes its neighbours' vote
    vote = np.stack([mean((L == k).astype(float)) for k in range(7)], 1); L = np.where(vote.max(1) > .5, vote.argmax(1), L)
tone = {SKIN: (244, 184, 137), HONEY: (198, 153, 104), SILVER: (206, 190, 180), KNIT: (160, 104, 140), RIB: (214, 173, 199), SAGE: (128, 121, 74), BOOT: (132, 80, 48)}
C = np.array([tone[k] for k in range(7)], float)[L]
wide = cav.copy()
for _ in range(6): wide = mean(wide)
shade = np.clip(1 + 170 * cav + 330 * wide, .62, 1.16); shade[L == SKIN] = np.clip(shade[L == SKIN], .93, 1.04)
# yarn and felt keep a little of the drawing's own light and dark, where the drawing agrees about what they are
lum = sharp.mean(1) / np.maximum(soft.mean(1), 1); lum = np.where(L == SKIN, 1, np.clip(1 + .7 * (lum - 1), .8, 1.2))
C = C * (shade * lum)[:, None]
face = (L == SKIN) & head & (z > 0)
for s in (-1, 1):
    g = np.exp(-(((x - s * .245) / .085) ** 2 + ((h - 1.335) / .062) ** 2)); C[face] += ((np.array([236, 118, 92]) - C) * (.62 * g)[:, None])[face]
tipz = z[face & (ax < .05) & (np.abs(h - 1.39) < .06)].max(); ny = h[face & (z > tipz - .004)].mean()
nose = face & (np.hypot(x, h - ny) < .046) & (z > tipz - .062); C[nose] = (232, 128, 88)
line = np.array([(.128, 1.602), (.155, 1.599), (.182, 1.586), (.215, 1.557)])      # her brows, measured on the draft's front view
gap = np.min([np.linalg.norm(np.c_[ax, h] - (line[i] + u_ * (line[i + 1] - line[i])), axis=1) for i in range(3) for u_ in np.linspace(0, 1, 9)], 0)
brow = (L == SKIN) & (z > 0) & (gap < .0165); C[brow] = (160, 143, 136)
C = np.clip(C, 0, 255)

# ---------- pieces of her own: eyes, highlights, smile, glasses
front = trimesh.ray.ray_triangle.RayMeshIntersector(trimesh.Trimesh(V, F[(V[F][:, :, 2].min(1) > 0) & (V[F][:, :, 1].min(1) > 1.2)], process=False))
def skin_z(px, py_):
    q = front.intersects_location([[px, py_, 3]], [[0, 0, -1]])[0]; return q[:, 2].max()
extra = []
def add(mesh, rgb): extra.append((np.array(mesh.vertices), np.array(mesh.faces), np.array(mesh.vertex_normals), rgb))
def tube(pts, rad, closed=False, n=8):
    pts = np.array(pts, float); k = len(pts); tan = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    if not closed: tan[0] = pts[1] - pts[0]; tan[-1] = pts[-1] - pts[-2]
    tan /= np.linalg.norm(tan, axis=1)[:, None]; up = np.cross(tan, [0, .02, 1.]); up /= np.linalg.norm(up, axis=1)[:, None]; sd = np.cross(tan, up)
    a = np.linspace(0, 2 * np.pi, n, False); ring = pts[:, None] + rad * (np.cos(a)[None, :, None] * up[:, None] + np.sin(a)[None, :, None] * sd[:, None])
    f = []; 
    for i in range(k if closed else k - 1):
        for j in range(n):
            a0, a1 = i * n + j, i * n + (j + 1) % n; b0, b1 = (i + 1) % k * n + j, (i + 1) % k * n + (j + 1) % n; f += [[a0, b0, a1], [a1, b0, b1]]
    q = trimesh.Trimesh(ring.reshape(-1, 3), f, process=False); q.fix_normals(); return q
ey = P(383, 201)[1]
for s in (-1, 1):
    ex = s * .157; ez = skin_z(ex, ey); slope = (skin_z(ex + s * .03, ey) - skin_z(ex - s * .03, ey)) / .06
    e = trimesh.creation.icosphere(3); e.apply_scale([.036, .068, .014]); e.apply_transform(trimesh.transformations.rotation_matrix(-np.arctan(slope) * s, [0, 1, 0])); e.apply_translation([ex, ey, ez + .003]); add(e, (38, 32, 34))
    w = trimesh.creation.icosphere(2); w.apply_scale([.0095, .0125, .005]); w.apply_translation([ex - .008, ey + .034, ez + .0145]); add(w, (255, 250, 244))
a = np.linspace(-1, 1, 25); sx = a * .068; sy = P(383, 247)[1] - .034 * (1 - a ** 2)
add(tube([[p, q, skin_z(p, q) + .001] for p, q in zip(sx, sy)], .0042), (110, 56, 44))
gy = P(383, 209)[1]; gz = skin_z(0, P(383, 214)[1]) - .012; brass = (176, 126, 62); a = np.linspace(0, 2 * np.pi, 48, False)
for s in (-1, 1):
    add(tube(np.c_[s * .173 + .106 * np.cos(a), gy + .1 * np.sin(a), np.full(48, gz) - .02 * np.cos(a) * s * 1.2], .0068, True), brass)
    add(tube([[s * .278, gy, gz - .024], [s * .33, gy + .004, gz - .07], [s * .40, gy + .004, .16], [s * .425, gy + .002, .04]], .0052), brass)
b = np.linspace(-1, 1, 13); add(tube(np.c_[b * .068, gy + .016 + .02 * (1 - b ** 2), gz + .004 + .012 * (1 - b ** 2)], .0068), brass)

# ---------- the doll's skeleton, at her joints
raw = open('assets/doll/h-doll-jog-light.glb', 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; D = json.loads(raw[20:20 + nj]); buf = raw[28 + nj:]
def acc(i):
    a = D['accessors'][i]; v = D['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(buf, '<f4', a['count'] * n, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n)
nodes = D['nodes']; names = ['Root', 'Pelvis', 'Spine', 'Head', 'UpperArm.L', 'Forearm.L', 'Hand.L', 'UpperArm.R', 'Forearm.R', 'Hand.R', 'Thigh.L', 'Shin.L', 'Foot.L', 'Thigh.R', 'Shin.R', 'Foot.R']
idx = {n['name']: i for i, n in enumerate(nodes) if n.get('name') in names}; parent = {nodes[c]['name']: nodes[i]['name'] for i in idx.values() for c in nodes[i].get('children', []) if nodes[c]['name'] in idx}
armz = lambda lo, hi: float(np.median(z[(ax > lo) & (ax < hi) & (h > .6) & (h < 1.1)]))
J = {'Root': (0, 0, 0), 'Pelvis': (0, .50, 0), 'Spine': (0, .66, 0), 'Head': (0, 1.165, float(np.median(z[(h > 1.12) & (h < 1.17)])))}
for s, k in ((1, 'L'), (-1, 'R')):
    J['UpperArm.' + k] = (s * shoulder[0], shoulder[1], armz(.28, .36)); J['Forearm.' + k] = (s * elbow[0], elbow[1], armz(.42, .48)); J['Hand.' + k] = (s * wrist[0], wrist[1], armz(.58, .64))
    J['Thigh.' + k] = (s * .175, .47, 0); J['Shin.' + k] = (s * .175, .29, 0); J['Foot.' + k] = (s * .175, .14, 0)
J = {k: np.array(v, float) for k, v in J.items()}
restq = {n: Rot.from_quat(nodes[idx[n]].get('rotation', [0, 0, 0, 1])) for n in names}
G, bind, T, glob = {}, {}, {}, {}
for n in names: G[n] = G[parent[n]] * restq[n] if n in parent else restq[n]
tip = {'UpperArm': 'Forearm', 'Forearm': 'Hand', 'Thigh': 'Shin', 'Shin': 'Foot'}
for n in names:                                            # turn each limb bone from the doll's resting line to hers
    bind[n] = G[n]; b_, _, k = n.partition('.')
    if b_ in tip:
        want = J[tip[b_] + '.' + k] - J[n]; want /= np.linalg.norm(want); have = G[n].apply([0, 1, 0]); c = np.cross(have, want); s_ = np.linalg.norm(c)
        if s_ > 1e-6: bind[n] = Rot.from_rotvec(c / s_ * np.arctan2(s_, have @ want)) * G[n]
    elif b_ == 'Hand': bind[n] = bind['Forearm.' + k] * restq[n]
for n in names:                                            # resting offsets, in the doll's own frames
    if n not in parent: T[n] = np.zeros(3); continue
    p = parent[n]; off = J[n] - J[p]
    T[n] = np.array([0, np.linalg.norm(off), 0]) if p.split('.')[0] in tip else G[p].inv().apply(off)

# ---------- who follows which bone
S = lambda v, a_, b_: np.clip((v - a_) / (b_ - a_), 0, 1) ** 2 * (3 - 2 * np.clip((v - a_) / (b_ - a_), 0, 1))
W = np.zeros((nv, 16)); I = {n: i for i, n in enumerate(names)}
top = S(h, 1.13, 1.2); top[(L == SILVER) | (L == HONEY)] = 1
reach = (np.c_[ax, h] - shoulder) @ ((elbow - shoulder) / np.linalg.norm(elbow - shoulder))
inarm = S(reach, -.045, .115) * S(h, .60, .72) * (1 - S(h, 1.12, 1.17)); 
under = (shoulder[1] - h) - (ax - shoulder[0]) * (shoulder[1] - elbow[1]) / (elbow[0] - shoulder[0]); inarm *= 1 - S(under, .055, .15)   # below the sleeve is sweater
inarm[(ax > .43) & (h > .6) & ~head] = 1
fore, palm = S(t, -.07, .07), S(t, .15, .24); left = x > 0
low = np.clip((1 - S(h, .43, .50)), 0, 1); low[(L == KNIT) | (L == RIB)] *= .0
shin, foot = 1 - S(h, .23, .35), 1 - S(h, .15, .21); hip = 1 - S(h, .50, .74)
rest = 1 - top; arm_ = rest * inarm; body = rest * (1 - inarm); leg = body * low; core = body * (1 - low)
W[:, I['Head']] = top; W[:, I['Pelvis']] = core * hip; W[:, I['Spine']] = core * (1 - hip)
for k, on in (('L', left), ('R', ~left)):
    W[:, I['UpperArm.' + k]] = arm_ * (1 - fore) * on; W[:, I['Forearm.' + k]] = arm_ * fore * (1 - palm) * on; W[:, I['Hand.' + k]] = arm_ * palm * on
    W[:, I['Thigh.' + k]] = leg * (1 - shin) * on; W[:, I['Shin.' + k]] = leg * shin * (1 - foot) * on; W[:, I['Foot.' + k]] = leg * foot * on
for _ in range(16): W = np.where((top > .999)[:, None], W, .5 * W + .5 * mean(W))
W4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, W4, 1); w4 /= w4.sum(1)[:, None]

# ---------- clips: the doll's turns, untouched, with its travel scaled to her legs and her sleeves given room
legs = J['Thigh.L'][1] / .545; SPREAD = float(sys.argv[1]) if len(sys.argv) > 1 else 0
clips = {}
for a_ in D['animations']:
    if a_['name'] not in ('Idle', 'Walk', 'Greeting', 'Sit', 'Jog'): continue
    ch = {}
    for c in a_['channels']:
        n = nodes[c['target']['node']].get('name'); path = c['target']['path']; q = a_['samplers'][c['sampler']]
        if n in idx and (path == 'rotation' or (n == 'Root' and path == 'translation')):
            v = acc(q['output']).copy()
            if path == 'translation': v = v * legs
            if n.startswith('UpperArm') and SPREAD: v = (Rot.from_rotvec([0, 0, np.radians(SPREAD) * (1 if n[-1] == 'L' else -1)]) * Rot.from_quat(v)).as_quat()
            ch[(n, path)] = (acc(q['input']).ravel().copy(), v, q.get('interpolation', 'LINEAR'))
    clips[a_['name']] = ch

# ---------- write the GLB
blob = bytearray(); views, accs = [], []
def put(a_, typ, comp, target=None, mm=False):
    while len(blob) % 4: blob.append(0)
    v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': a_.nbytes}; 
    if target: v['target'] = target
    views.append(v); blob.extend(a_.tobytes()); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a_), 'type': typ}
    if mm: q['min'] = np.atleast_1d(a_.min(0)).astype(float).tolist(); q['max'] = np.atleast_1d(a_.max(0)).astype(float).tolist()
    accs.append(q); return len(accs) - 1
lin = lambda c: np.where(c / 255 <= .04045, c / 255 / 12.92, ((c / 255 + .055) / 1.055) ** 2.4)
def prim(v, f, n, c, j, w, mat):
    c = np.c_[lin(np.broadcast_to(np.asarray(c, float), v.shape)), np.ones(len(v))]
    return {'attributes': {'POSITION': put(v.astype('<f4'), 'VEC3', 5126, 34962, True), 'NORMAL': put(n.astype('<f4'), 'VEC3', 5126, 34962), 'COLOR_0': put(c.astype('<f4'), 'VEC4', 5126, 34962),
            'JOINTS_0': put(j.astype('<u2'), 'VEC4', 5123, 34962), 'WEIGHTS_0': put(w.astype('<f4'), 'VEC4', 5126, 34962)}, 'indices': put(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': mat}
prims = [prim(V, F, N, C, W4, w4, 0)]
onhead = lambda k: (np.tile([I['Head'], 0, 0, 0], (k, 1)), np.tile([1., 0, 0, 0], (k, 1)))
groups = {1: [e for e in extra if e[3] != brass], 2: [e for e in extra if e[3] == brass]}; meshes = [{'name': 'Mrs. Birdsong', 'primitives': prims}]
for mat, name in ((1, 'Face'), (2, 'Glasses')):
    o = 0; v, f, n, c = [], [], [], []
    for a_ in groups[mat]: v.append(a_[0]); f.append(a_[1] + o); n.append(a_[2]); c.append(np.tile(a_[3], (len(a_[0]), 1))); o += len(a_[0])
    v = np.vstack(v); meshes.append({'name': name, 'primitives': [prim(v, np.vstack(f), np.vstack(n), np.vstack(c), *onhead(len(v)), mat)]})
ibm = []
for n in names: M = np.eye(4); M[:3, :3] = bind[n].as_matrix(); M[:3, 3] = J[n]; ibm.append(np.linalg.inv(M).T)
gn = [{'name': n, 'translation': T[n].tolist(), 'rotation': restq[n].as_quat().tolist()} for n in names]
for i, n in enumerate(names):
    kids = [names.index(c) for c in names if parent.get(c) == n]
    if kids: gn[i]['children'] = kids
ib = put(np.array(ibm).astype('<f4'), 'MAT4', 5126)
for i, q in enumerate(meshes): gn.append({'name': q['name'], 'mesh': i, 'skin': 0})
gn.append({'name': 'Mrs. Birdsong | rig', 'children': [0, 16, 17, 18]}); anims = []
for name, ch in clips.items():
    a_ = {'name': name, 'channels': [], 'samplers': []}
    for (n, path), (tt, v, ip) in ch.items():
        a_['samplers'].append({'input': put(tt.astype('<f4'), 'SCALAR', 5126, None, True), 'output': put(v.astype('<f4'), 'VEC3' if path == 'translation' else 'VEC4', 5126), 'interpolation': ip})
        a_['channels'].append({'sampler': len(a_['samplers']) - 1, 'target': {'node': names.index(n), 'path': path}})
    anims.append(a_)
mat = lambda n, r_, me=0: {'name': n, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'roughnessFactor': r_, 'metallicFactor': me}}
g = {'asset': {'version': '2.0', 'generator': 'felt-mrs-birdsong/build_model.py'}, 'scene': 0, 'scenes': [{'nodes': [19]}], 'nodes': gn, 'meshes': meshes, 'skins': [{'joints': list(range(16)), 'inverseBindMatrices': ib, 'skeleton': 0}],
     'materials': [mat('Felt and yarn', .95), mat('Stitched face', .6), mat('Brass', .35, .6)], 'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); blob += b'\0' * (-len(blob) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
print('labels', np.bincount(L), 'doll arm line', G['UpperArm.L'].apply([0, 1, 0]).round(2), 'hers', ((J['Forearm.L'] - J['UpperArm.L']) / np.linalg.norm(J['Forearm.L'] - J['UpperArm.L'])).round(2), 'legs', round(legs, 2), 'bytes', len(blob))
