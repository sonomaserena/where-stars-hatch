"""Mrs. Birdsong in felt and yarn. Turns her Meshy draft into the model main.js draws. From the repository root:
  python3 experiments/felt-mrs-birdsong/build_model.py
glTF coordinates: y up, she faces +z, her left is +x, soles at 0. Every measurement is in those units; she is 1.90 tall."""
import json, struct, sys
import numpy as np, cv2, trimesh, fast_simplification
from scipy import sparse
import scipy.sparse.csgraph
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Rot
A = 'assets/mrs-birdsong/'; OUT = 'experiments/felt-mrs-birdsong/felt-mrs-birdsong.glb'; TRIS = 120000
PX, FLOOR, MID = 379.8, 748., 383.                       # the 768 px single views, measured against the draft
P = lambda px, py: np.array([(px - MID) / PX, (FLOOR - py) / PX])
SKIN, HONEY, SILVER, KNIT, RIB, SAGE, BOOT = range(7)
rng = np.random.default_rng(7)

# ---------- the draft, lighter
m = trimesh.load(A + 'meshy/01a29e55/model.glb', force='mesh', process=False); m.merge_vertices(merge_tex=True, merge_norm=True)
v0 = np.array(m.vertices); v0[:, 1] -= v0[:, 1].min(); f0 = np.array(m.faces)
def carve(v, f, n_big, n_small, gain):
    '''Deepen the yarn: push each strand out and each groove in, measured against the same surface with its strands ironed flat.'''
    e = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); k = len(v)
    a_ = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (k, k)).tocsr(); dg = np.asarray(a_.sum(1)).ravel()
    flat = v.copy()
    for i_ in range(n_big): flat = a_ @ flat / dg[:, None]
    n_ = np.array(trimesh.Trimesh(flat, f, process=False).vertex_normals); up = np.einsum('ij,ij->i', v - flat, n_); base = up.copy()
    for _ in range(n_small): base = a_ @ base / dg
    up -= base; sq = up ** 2
    for _ in range(n_small): sq = a_ @ sq / dg
    return v + n_ * (np.clip(up, -.03, .03) * gain)[:, None], up / (np.sqrt(sq) + .0012)
hh = v0[:, 1]; ramp = lambda a_, b_: np.clip((hh - a_) / (b_ - a_), 0, 1); n0 = np.array(trimesh.Trimesh(v0, f0, process=False).vertex_normals); knit_ = ramp(.47, .50) * (1 - ramp(1.15, 1.18)) * ~((hh > 1.115) & (n0[:, 1] < -.15)); hands = np.abs(v0[:, 0]) > .62
cv_ = cv2.cvtColor(cv2.resize(cv2.imread(A + 'reference/CH-02-open-front.png'), (768, 768)), cv2.COLOR_BGR2LAB).astype(float)
v1, groove0 = carve(v0, f0, 45, 45, np.where(hands, 0, knit_) * np.where(hh > 1.03, .8, 1.35) + ramp(1.16, 1.2) * .55); facey = (v0[:, 2] > .05) & (((v0[:, 0] / .40) ** 2 + ((hh - 1.42) / .36) ** 2) < 1); v0 = np.where(facey[:, None], v0, v1)
V, F = fast_simplification.simplify(v0.astype(np.float32), f0.astype(np.int32), target_count=TRIS); V = V.astype(float)
def topology():
    global nv, E, Adj, deg
    nv = len(V); E = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    Adj = sparse.coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (nv, nv)).tocsr(); deg = np.asarray(Adj.sum(1)).ravel()
topology()
mean = lambda a: (Adj @ a) / (deg[:, None] if a.ndim > 1 else deg)
normals = lambda: np.array(trimesh.Trimesh(V, F, process=False).vertex_normals)
N = normals(); x, h, z = V.T.copy(); ax = np.abs(x)

groove = groove0[cKDTree(v0).query(V)[1]]
# ---------- what each part is made of. Votes spread along a strand and stop at the creases between strands
ref = {k: cv2.cvtColor(cv2.resize(cv2.imread(A + f'reference/CH-02-open-{k}.png'), (768, 768), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(float) for k in ('front', 'side', 'back')}
lab = lambda c: cv2.cvtColor(np.float32(np.atleast_2d(c) / 255.)[None], cv2.COLOR_RGB2LAB)[0]
take = lambda im, u, v: np.stack([map_coordinates(im[..., i], [v, u], order=1, mode='nearest') for i in range(3)], 1)
py = FLOOR - h * PX; depth = 577 - (z.max() - z) * (407 / np.ptp(z))
view = np.where(np.abs(N[:, 0]) > np.maximum(np.abs(N[:, 2]) * 1.2, .5), 1, np.where(N[:, 2] >= 0, 0, 2)); low_ = h < 1.17; view[low_] = np.where(N[low_, 2] >= 0, 0, 2)
def sample(blur):
    im = {k: cv2.GaussianBlur(r_, (0, 0), blur) for k, r_ in ref.items()}
    c, s_, b = take(im['front'], MID + x * PX, py), take(im['side'], depth, py), take(im['back'], MID - x * PX, py)
    return np.where((view == 1)[:, None], s_, np.where((view == 2)[:, None], b, c))
ev = V[E[:, 1]] - V[E[:, 0]]; el = np.linalg.norm(ev, axis=1) + 1e-9; bend = np.einsum('ij,ij->i', N[E[:, 1]] - N[E[:, 0]], ev) / el
we = np.exp(15 * np.minimum(0, bend + .06)); Wc = sparse.coo_matrix((np.r_[we, we], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (nv, nv)).tocsr(); Wd = np.asarray(Wc.sum(1)).ravel() + 1e-9
def strands(q, n):
    for _ in range(n): q = .15 * q + .85 * (Wc @ q) / (Wd[:, None] if q.ndim > 1 else Wd)
    return q
head = h > 1.165; warm = lab(sample(3)); chroma = np.hypot(warm[:, 1], warm[:, 2])
grey = strands((chroma < 29).astype(float), 160); L = np.full(nv, KNIT); L[head] = np.where(grey > .5, SILVER, HONEY)[head]
cav = np.einsum('ij,ij->i', V - mean(V), N); ridge = np.abs(cav)
for _ in range(4): ridge = mean(ridge)
hairline = np.float32([(383, 82), (345, 90), (316, 108), (290, 138), (262, 150), (236, 170), (228, 205), (216, 235), (226, 262), (250, 288), (300, 312), (383, 322)])
room = np.zeros((768, 768), np.uint8); cv2.fillPoly(room, [np.vstack([hairline, np.float32([[2 * MID - a_, b_] for a_, b_ in hairline[::-1]])]).astype(np.int32)], 1)
inside = room[np.clip(py.astype(int), 0, 767), np.clip((MID + x * PX).astype(int), 0, 767)] > 0
seed = np.argmin(np.hypot(x, h - 1.62) - z); reach_ = we > .62; ok = head & inside & (z > -.10)
eo = E[reach_ & ok[E[:, 0]] & ok[E[:, 1]]]; comp = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(eo)), (eo[:, 0], eo[:, 1])), (nv, nv)), directed=False)[1]
face = comp == comp[seed]; grow = face.astype(float)
for _ in range(5): grow = np.where(head, mean(grow), 0)
face = (grow > .5) & head & ((x / .392) ** 2 + ((h - 1.42) / .40) ** 2 < 1)
ear = head & (ax > .34) & (ax < .435) & (np.abs(h - 1.305) < .062) & (z > -.10) & (z < .13); L[face] = SKIN; L[ear & (L != SKIN)] = SKIN
L[head & (ax > .425) & (h < 1.33) & (z > -.2)] = SILVER                                                    # the curls
L[head & (h < 1.27) & (z > -.02) & (ax < .33) & ((N[:, 1] < -.1) | (z > .2)) & (L != SKIN)] = SKIN                                       # under her chin
by = (L == SKIN).astype(float)
for _ in range(9): by = mean(by)
L[head & (by > .004) & (L == HONEY) & (z > -.05)] = SILVER
L[h < .195] = BOOT; L[(h >= .195) & (h < .50)] = SAGE; torso = (h >= .47) & ~head & (ax < .42); L[torso & (h < .60)] = RIB; L[torso & (h < .487)] = SAGE
L[(h > 1.025 + .7 * x ** 2) & ~head & (ax < .25)] = RIB; L[(h > 1.075) & ~head & (ax < .30)] = RIB
wrist = P(150, 445) * [-1, 1]; elbow = P(212, 412) * [-1, 1]; shoulder = P(285, 378) * [-1, 1]; hand = P(118, 458) * [-1, 1]
d = (hand - elbow) / np.linalg.norm(hand - elbow); t = (np.c_[ax, h] - elbow) @ d; arm = (ax > .42) & (h > .5) & ~head
edge_ = .213 + np.clip((np.median(z[arm & (t > .10) & (t < .2)]) - z) * .62, -.012, .075)          # her cuffs sit lower at the back of the wrist
L[arm] = np.where(t[arm] > edge_[arm], SKIN, np.where(t[arm] > .098, RIB, KNIT))
tuft = head & (L == SKIN) & (h > 1.375) & (h < 1.60) & (ax > .345); L[tuft] = SILVER          # the lock in front of each ear is hair
lone = strands(np.eye(7)[L], 30); L = np.where(head & (h > 1.24) & (lone.max(1) > .5), lone.argmax(1), L)
one = strands(np.eye(7)[L], 80); one[head] = 0; keep = head | (one.max(1) < .4); L = np.where(keep, L, one.argmax(1))
L[(h < .53) & ~head & (ax < .45) & (L == KNIT)] = SAGE
L[head & (L == SKIN) & (z < -.05)] = SILVER; chin = (h > 1.118) & (h < 1.21) & (N[:, 1] < -.3) & (ax < .33) & ((h > 1.145) | (np.hypot(x, z) < .2)); L[chin] = np.where(z > -.04, SKIN, SILVER)[chin]

# ---------- shape: take the draft's carved dashes off the trousers and boots, and its carved eyebrows off her forehead
soft = np.isin(L, [SAGE, BOOT]) & (h > .012); brow_ = (L == SKIN) & (z > 0) & (np.abs(ax - .19) < .13) & (np.abs(h - 1.59) < .10); smile_ = (L == SKIN) & (z > 0) & (ax < .11) & (np.abs(h - 1.30) < .055)
edge = mean((~soft).astype(float)) > 0
for i_ in range(2 * 18):                                            # smooth in, then out again, so nothing shrinks
    k_ = np.where(L == SAGE, 1., .45)[:, None] * (.55 if i_ % 2 == 0 else -.57); V = np.where((soft & ~edge)[:, None], V + k_ * (mean(V) - V), V)
for _ in range(70): V = np.where((brow_ | smile_)[:, None], mean(V), V)
N = normals(); x, h, z = V.T.copy(); ax = np.abs(x)
hi = cKDTree(v0).query(V)[1]; hn = np.array(trimesh.Trimesh(v0, f0, process=False).vertex_normals)[hi]; fine = ~(soft | brow_ | smile_); N[fine] = hn[fine]

# ---------- which way the fibres run: along the ridge of each strand, with the twist of spun yarn
Tn = np.zeros((nv, 9)); dn = N[E[:, 1]] - N[E[:, 0]]; ten = (dn[:, :, None] * dn[:, None, :]).reshape(-1, 9) / el[:, None] ** 2
for a_ in (0, 1): np.add.at(Tn, E[:, a_], ten)
for _ in range(7): Tn = .3 * Tn + .7 * (Wc @ Tn) / Wd[:, None]
w_, vec = np.linalg.eigh(Tn.reshape(-1, 3, 3)); across = vec[:, :, 2]; across -= N * np.einsum('ij,ij->i', across, N)[:, None]; across /= np.linalg.norm(across, axis=1)[:, None] + 1e-9
flow = np.cross(N, across); yarnish = np.isin(L, [HONEY, SILVER, KNIT, RIB]); tw = np.radians(np.where(np.isin(L, [HONEY, SILVER]), 16, 24)); flow = flow * np.cos(tw)[:, None] + across * np.sin(tw)[:, None]
lay = np.where((ax > .43)[:, None], np.c_[np.sign(x) * d[0], np.full(nv, d[1]), np.zeros(nv)], [[0., 1., 0.]]); lay -= N * np.einsum('ij,ij->i', lay, N)[:, None]; ln = np.linalg.norm(lay, axis=1)
rib = (L == RIB) & (ln > .25); flow[rib] = lay[rib] / ln[rib][:, None]              # ribbing runs straight up and down, whatever the roll of the hem does
flow[~yarnish] = 0

# ---------- soft shadow: how much sky each point sees
k_ = 72; g_ = (np.arange(k_) + .5) / k_; ph = np.pi * (1 + 5 ** .5) * np.arange(k_); dirs = np.c_[np.cos(ph) * np.sqrt(1 - g_), np.sqrt(g_), np.sin(ph) * np.sqrt(1 - g_)]     # cosine-weighted
ti = np.cross(N, np.where(np.abs(N[:, [1]]) < .9, [[0, 1, 0]], [[1, 0, 0]])); ti /= np.linalg.norm(ti, axis=1)[:, None]; bi = np.cross(N, ti)
ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(V, F, process=False)); ao = np.zeros(nv); near_ = np.zeros(nv)
for q in dirs:
    r_ = ti * q[0] + N * q[1] + bi * q[2]; _, hit, loc = ray.intersects_id(V + N * .004, r_, return_locations=True, multiple_hits=False); far = np.linalg.norm(loc - V[hit], axis=1); o = np.ones(nv); o[hit] = np.clip(far / .55, 0, 1) ** .7; ao += o / k_; o = np.ones(nv); o[hit] = np.clip(far / .085, 0, 1); near_ += o / k_
ao = np.clip(ao * 1.10, 0, 1) * np.where(yarnish, np.clip((near_ - .22) / .50, .12, 1) * np.where(L == RIB, np.clip((groove + 1.25) / 1.35, .10, 1), np.clip((groove + 1.55) / 1.45, .12, 1)), np.clip((near_ - .15) / .6, .3, 1))   # the dark line between one strand and the next

# ---------- colour, read off the sheet
tone = {SKIN: (243, 186, 143), HONEY: (222, 172, 114), SILVER: (227, 209, 195), KNIT: (176, 125, 154), RIB: (224, 189, 206), SAGE: (137, 131, 82), BOOT: (154, 99, 63)}
C = np.array([tone[k] for k in range(7)], float)[L]
patch = rng.normal(size=nv)
for _ in range(10): patch = (Wc @ patch) / Wd                      # each strand a slightly different dye
patch /= patch.std(); C *= 1 + (np.where(L == RIB, .02, np.where(yarnish, .05, .02)) * np.clip(patch, -2, 2))[:, None]
fr = (L == SKIN) & (z > 0) & head
for s in (-1, 1):
    g = np.exp(-(((x - s * .262) / .088) ** 2 + ((h - 1.345) / .066) ** 2)); C[fr] += ((np.array([233, 118, 92]) - C) * (.80 * g)[:, None])[fr]
tipz = z[fr & (ax < .05) & (np.abs(h - 1.39) < .06)].max(); ny_ = h[fr & (z > tipz - .004)].mean()
nose = np.exp(-np.maximum(0, np.hypot(x, h - ny_) - .036) ** 2 / .00012) * fr * (z > tipz - .075); C += (np.array([232, 132, 95]) - C) * nose[:, None]
C = np.clip(C, 0, 255)

# ---------- threads: seams, eyebrows, smile, lashes, eyes, glasses
tm = trimesh.Trimesh(V, F, process=False); tree = cKDTree(V)
def onto(o_, d_):
    loc, ri, ti_ = tm.ray.intersects_location([o_], [d_], multiple_hits=True); return loc[np.argmin(np.linalg.norm(loc - o_, axis=1))] if len(loc) else None
threads = []
def runs(path, kind, dash=.046, gap=.034, lift=.004):
    q = np.array([p_ for p_ in path if p_ is not None]); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; at = lambda u: np.array([np.interp(u, s_, q[:, i]) for i in range(3)]); u = gap * .5
    while u + dash * .7 < s_[-1]:
        l_ = dash * rng.uniform(.88, 1.1); pts = []
        for j in np.linspace(0, 1, 6):
            p_ = at(min(u + l_ * j, s_[-1])); n_ = N[tree.query(p_)[1]]; pts.append((p_ + n_ * (lift * np.sin(np.pi * j) + .0005)).tolist())
        threads.append({'k': kind, 'p': pts}); u += l_ + gap * rng.uniform(.85, 1.15)
for s in (-1, 1):
    runs([onto([s * 1.2, y_, .10], [-s, 0, 0]) for y_ in np.linspace(.485, .225, 16)], 'seam')
    c_ = np.array([s * .175, .238, .0]); runs([onto([c_[0], c_[1], c_[2]], [np.sin(a_), 0, np.cos(a_)]) for a_ in np.linspace(-1.25, 1.25, 40)], 'seam', .034, .040)
    runs([onto([c_[0], c_[1], c_[2]], [np.sin(a_), 0, np.cos(a_)]) for a_ in np.linspace(np.pi - 1.25, np.pi + 1.25, 40)], 'seam', .034, .040)
    runs([onto([s * 1.2, y_, .03], [-s, 0, 0]) for y_ in np.linspace(.165, .052, 8)], 'seam', .034, .022)
    for a0, a1 in ((-.62, -.30), (.30, .62)): runs([onto([c_[0], .155 - .06 * abs(abs(a_) - .30), .0], [np.sin(a_), 0, np.cos(a_)]) for a_ in np.linspace(a0, a1, 6)], 'seam', .055, .012)
    runs([onto([c_[0], .036, .03], [np.sin(a_), 0, np.cos(a_)]) for a_ in np.linspace(0, 2 * np.pi, 60)], 'welt', .022, .075)
fz = lambda a_, b_: float(onto([a_, b_, 3], [0, 0, -1])[2])
at_ = lambda pts, up=.0: [[float(a_), float(b_), fz(a_, b_) + up] for a_, b_ in pts]
curve = np.array([(.126, 1.604), (.150, 1.606), (.175, 1.594), (.198, 1.576), (.216, 1.552)])
a = np.linspace(-1, 1, 15); smy = P(383, 247)[1]; face_ = {'ey': float(P(383, 201)[1]), 'ex': .157, 'gy': float(P(383, 209)[1])}
extras = {'threads': threads, 'brows': [at_(curve * [s, 1], .004) for s in (1, -1)], 'smile': at_(np.c_[a * .066, smy - .031 * (1 - a ** 2)], .001), 'face': face_}
ey = face_['ey']; grid = []                                          # soft patches the eyes are drawn on
for j in np.linspace(-1, 1, 13):
    for i in np.linspace(-1, 1, 11): u_, v_ = .157 + i * .075, ey + j * .105; grid.append([u_, v_, fz(u_, v_)])
extras['eye'] = {'nx': 11, 'ny': 13, 'p': np.round(grid, 4).tolist(), 'half': [.075, .105]}
extras['bridge'] = fz(0, P(383, 214)[1]); extras['temple'] = [float(z[(L == SKIN) & (ax > .36) & (np.abs(h - 1.42) < .04)].mean()) if ((L == SKIN) & (ax > .36) & (np.abs(h - 1.42) < .04)).any() else .1]

# ---------- the doll's skeleton, at her joints
raw = open('experiments/resident-rigs/motion.glb', 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; D = json.loads(raw[20:20 + nj]); buf = raw[28 + nj:]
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


# ---------- fibres have no front or back, so triangles whose corners disagree get their own copies
sg = np.ones((len(F), 3)); 
for c_ in (1, 2): sg[:, c_] = np.where(np.einsum('ij,ij->i', flow[F[:, 0]], flow[F[:, c_]]) < 0, -1, 1)
key = np.c_[F.ravel(), sg.ravel()]; uq, inv = np.unique(key, axis=0, return_inverse=True); src = uq[:, 0].astype(int); FO = inv.reshape(-1, 3); fl = flow[src] * uq[:, 1:2]

# ---------- write the GLB
blob = bytearray(); views, accs = [], []
def put(a_, typ, comp, target=None, norm=False, mm=False):
    while len(blob) % 4: blob.append(0)
    v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': a_.nbytes}
    if target: v['target'] = target
    views.append(v); blob.extend(a_.tobytes()); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a_), 'type': typ}
    if norm: q['normalized'] = True
    if mm: q['min'] = np.atleast_1d(a_.min(0)).astype(float).tolist(); q['max'] = np.atleast_1d(a_.max(0)).astype(float).tolist()
    accs.append(q); return len(accs) - 1
w8 = np.floor(w4 * 255 + .5).astype(int); w8[:, 0] += 255 - w8.sum(1); four = lambda a_, last=0: np.c_[a_, np.broadcast_to(last, len(a_))]
col = np.c_[C, ao * 255].round().clip(0, 255).astype('u1'); i8 = lambda a_: np.round(np.clip(a_, -1, 1) * 127).astype('i1')
prim = {'attributes': {'POSITION': put(V[src].astype('<f4'), 'VEC3', 5126, 34962, mm=True), 'NORMAL': put(i8(four(N[src])), 'VEC4', 5120, 34962, True), 'COLOR_0': put(col[src], 'VEC4', 5121, 34962, True),
        'JOINTS_0': put(W4[src].astype('u1'), 'VEC4', 5121, 34962), 'WEIGHTS_0': put(w8[src].astype('u1'), 'VEC4', 5121, 34962, True), '_FLOW': put(i8(four(fl)) + np.c_[np.zeros((len(src), 3), 'i1'), L[src].astype('i1')], 'VEC4', 5120, 34962)},
        'indices': put(FO.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': 0}
ibm = []
for n in names: M = np.eye(4); M[:3, :3] = bind[n].as_matrix(); M[:3, 3] = J[n]; ibm.append(np.linalg.inv(M).T)
gn = [{'name': n, 'translation': T[n].tolist(), 'rotation': restq[n].as_quat().tolist()} for n in names]
for i, n in enumerate(names):
    kids = [names.index(c) for c in names if parent.get(c) == n]
    if kids: gn[i]['children'] = kids
ib = put(np.array(ibm).astype('<f4'), 'MAT4', 5126); gn += [{'name': 'Mrs. Birdsong', 'mesh': 0, 'skin': 0}, {'name': 'rig', 'children': [0, 16]}]; anims = []
for name, ch in clips.items():
    a_ = {'name': name, 'channels': [], 'samplers': []}
    for (n, path), (tt, v, ip) in ch.items():
        a_['samplers'].append({'input': put(tt.astype('<f4'), 'SCALAR', 5126, mm=True), 'output': put(v.astype('<f4'), 'VEC3' if path == 'translation' else 'VEC4', 5126), 'interpolation': ip})
        a_['channels'].append({'sampler': len(a_['samplers']) - 1, 'target': {'node': names.index(n), 'path': path}})
    anims.append(a_)
g = {'asset': {'version': '2.0', 'generator': 'felt-mrs-birdsong/build_model.py'}, 'scene': 0, 'scenes': [{'nodes': [17]}], 'nodes': gn, 'meshes': [{'primitives': [prim]}], 'skins': [{'joints': list(range(16)), 'inverseBindMatrices': ib, 'skeleton': 0}],
     'materials': [{'name': 'felt', 'pbrMetallicRoughness': {'roughnessFactor': 1, 'metallicFactor': 0}}], 'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}], 'extras': extras}
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); blob += b'\0' * (-len(blob) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
print('triangles', len(F), 'vertices', len(src), 'parts', np.bincount(L), 'threads', len(threads), 'bytes', len(blob) + len(js))
