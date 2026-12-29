"""Step 0, for a new character. A rigged model -> the labelled model the other steps paint. python3 dress.py CHARACTER.json
Works out what each part is made of, which way the wool runs, where the shadows sit and which colours it's dyed.
It never moves a point. Hair keeps the exact strands it arrived with. If "triangles" asks for a lighter model, the strands are measured before and
after, and more than 3% change in any yarn stops it. Needs numpy, scipy, trimesh, embreex, pillow (and fast-simplification for "triangles")."""
import io, json, struct, sys
import numpy as np, trimesh
from PIL import Image
from scipy.spatial import cKDTree
from strand_width import read, acc, weld, normals, across, widths
C = json.load(open(sys.argv[1])); G, blob = read(C['source']); ROLE = ['skin', 'hair', 'hair2', 'knit', 'rib', 'cloth', 'shoe']; YARN = [1, 2, 3, 4]
C.setdefault('clothes', ['Skin felt', 'Hair yarn', 'Second hair yarn', 'Knit', 'Ribbing', 'Cloth felt', 'Shoe felt'])
fail = lambda m: sys.exit('dress: ' + m)
if not G.get('skins'): fail('the model has no skeleton. Rig it first, on the doll\'s bones (experiments/resident-rigs/rig.py)')
joints = G['skins'][0]['joints']; bone = {G['nodes'][j]['name']: k for k, j in enumerate(joints)}
if 'Head' not in bone: fail(f'no bone called Head. It has {list(bone)}')

# ---------- every piece, in the resting pose. A hair piece hung on a bone follows that bone whole
def local(n):
    M = np.eye(4)
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    x, y, z, w = n.get('rotation', [0, 0, 0, 1]); M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * n.get('scale', [1, 1, 1]); M[:3, 3] = n.get('translation', [0, 0, 0]); return M
parent = {c: i for i, n in enumerate(G['nodes']) for c in n.get('children', [])}
bindw = {j: np.linalg.inv(acc(G, blob, G['skins'][0]['inverseBindMatrices'])[k].reshape(4, 4).T.astype(float)) for k, j in enumerate(joints)}
def world(i): return bindw[i] if i in bindw else (world(parent[i]) @ local(G['nodes'][i]) if i in parent else local(G['nodes'][i]))
def owner(i):
    while i in parent:
        i = parent[i]
        if i in joints: return joints.index(i)
    return bone['Head']
def picture(t):
    im = G['images'][G['textures'][t].get('source', 0)]; v = G['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(blob[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')).astype(float) / 255
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
unit = {'u1': 255., 'i1': 127., '<u2': 65535., '<i2': 32767.}
P, Nn, Cc, Jj, Ww, Ff, Mm = [], [], [], [], [], [], []; at = 0
for i, n in enumerate(G['nodes']):
    if 'mesh' not in n or n.get('name') in C.get('leaveOut', []): continue
    for pr in G['meshes'][n['mesh']]['primitives']:
        a = pr['attributes']; v = acc(G, blob, a['POSITION']).astype(float); nr = acc(G, blob, a['NORMAL'])[:, :3]; nr = nr / unit.get(nr.dtype.str.replace('|', ''), 1.); k = len(v)
        if 'skin' in n: j = acc(G, blob, a['JOINTS_0']).astype(int); w = acc(G, blob, a['WEIGHTS_0']); w = w / unit.get(w.dtype.str.replace('|', ''), 1.)
        else: M = world(i); v = v @ M[:3, :3].T + M[:3, 3]; nr = nr @ np.linalg.inv(M[:3, :3]); j = np.zeros((k, 4), int); j[:, 0] = owner(i); w = np.tile([1., 0, 0, 0], (k, 1))
        mt = G['materials'][pr['material']] if 'material' in pr else {'name': ''}; pb = mt.get('pbrMetallicRoughness', {}); c = np.tile(np.array(pb.get('baseColorFactor', [1, 1, 1, 1]), float)[:3], (k, 1))
        if 'COLOR_0' in a: q = acc(G, blob, a['COLOR_0'])[:, :3]; c = c * (q / unit.get(q.dtype.str.replace('|', ''), 1.))
        if 'baseColorTexture' in pb and 'TEXCOORD_0' in a: im = picture(pb['baseColorTexture']['index']); uv = acc(G, blob, a['TEXCOORD_0']) % 1; c = c * lin(im[np.minimum((uv[:, 1] * im.shape[0]).astype(int), im.shape[0] - 1), np.minimum((uv[:, 0] * im.shape[1]).astype(int), im.shape[1] - 1)])
        f = acc(G, blob, pr['indices']).reshape(-1, 3).astype(int); P.append(v); Nn.append(nr / (np.linalg.norm(nr, axis=1)[:, None] + 1e-9)); Cc.append(srgb(c)); Jj.append(j); Ww.append(w); Ff.append(f + at); Mm += [mt.get('name', '')] * k; at += k
V, N, C0, J, W, F, M = *(np.concatenate(a) for a in (P, Nn, Cc, Jj, Ww, Ff)), np.array(Mm)
used, F = np.unique(F, return_inverse=True); F = F.reshape(-1, 3); V, N, C0, J, W, M = (a[used] for a in (V, N, C0, J, W, M))        # points no triangle uses have no normal, and stall the shadows
tall = np.ptp(V[:, 1])
if not 1.5 < tall < 2.4: fail(f'it stands {tall:.2f} tall. Every number here was tuned on a doll 1.90 tall, so export it near that and set its height in the game instead')

# ---------- what each part is made of: the character file's rules, in order, later ones winning
L = np.full(len(V), -1)
for q in C['wear']:
    s = np.ones(len(V), bool)
    if 'material' in q: s &= np.array([q['material'].lower() in m.lower() for m in M])
    if 'box' in q: lo, hi = np.array(q['box'], float); s &= ((V >= lo) & (V <= hi)).all(1)
    if 'nearColour' in q: s &= np.linalg.norm(C0 * 255 - q['nearColour'], axis=1) < q.get('within', 60)
    if not s.any(): fail(f'this rule found nothing: {q}')
    L[s] = ROLE.index(q['cloth'])
if (L < 0).any(): fail(f'{(L < 0).sum()} points have no cloth yet, in {sorted(set(M[L < 0]))}. Add a rule to "wear"')

# ---------- a lighter model, if asked, with the strands guarded
v, f, node = weld(V, F); lw = np.zeros(len(v), int); lw[node] = L
def strands(v_, f_, l_): return {k: np.nanpercentile(widths(v_, f_, np.random.default_rng(3).choice(np.flatnonzero(l_ == k), min(3000, (l_ == k).sum()), replace=False)), 30) for k in YARN if (l_ == k).sum() > 200}
if len(F) > C.get('triangles', 1e9):
    import fast_simplification
    before = strands(v, f, lw); v2, f2 = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=C['triangles']); v2 = v2.astype(float); src = cKDTree(V).query(v2)[1]; after = strands(v2, f2, L[src])
    for k in before:
        ch = after[k] / before[k] - 1; print(f"{C['clothes'][k]} strands: {before[k]:.4f} before, {after[k]:.4f} after, {ch:+.1%}")
        if abs(ch) > .03: fail('that changes the strands. Ask for more triangles')
    V, N, C0, J, W, F, L, M = v2, N[src], C0[src], J[src], W[src], f2.astype(int), L[src], M[src]

# ---------- which way the wool runs: along each strand, turned 16 to 24 degrees for the twist of spun yarn
v, f, node = weld(V, F); wn = normals(v, f); flat = np.linalg.norm(wn, axis=1) < .5; wn[flat] = [0, 1, 0]; wn *= np.where(np.einsum('ij,ij->i', wn[node], N).mean() < 0, -1, 1); ac, _ = across(v, f, wn, 7); flow = np.cross(wn, ac); lw = np.zeros(len(v), int); lw[node] = L
tw = np.radians(np.where(np.isin(lw, [1, 2]), 16, 24)); flow = flow * np.cos(tw)[:, None] + ac * np.sin(tw)[:, None]; flow[~np.isin(lw, YARN)] = 0; flow = flow[node]
flow -= N * np.einsum('ij,ij->i', flow, N)[:, None]; flow /= np.linalg.norm(flow, axis=1)[:, None] + 1e-9

# ---------- soft shadow: how much sky each point sees, and the dark line between one strand and the next
k_ = 72; g_ = (np.arange(k_) + .5) / k_; ph = np.pi * (1 + 5 ** .5) * np.arange(k_); dirs = np.c_[np.cos(ph) * np.sqrt(1 - g_), np.sqrt(g_), np.sin(ph) * np.sqrt(1 - g_)]; n_ = wn; ti = np.cross(n_, np.where(np.abs(n_[:, [1]]) < .9, [[0, 1, 0]], [[1, 0, 0]])); ti /= np.linalg.norm(ti, axis=1)[:, None]; bi = np.cross(n_, ti)
ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(v, f, process=False)); sky = np.zeros(len(v)); near = np.zeros(len(v))
for q in dirs:
    r = ti * q[0] + n_ * q[1] + bi * q[2]; _, hit, loc = ray.intersects_id(v + n_ * .004, r, return_locations=True, multiple_hits=False); far = np.linalg.norm(loc - v[hit], axis=1); o = np.ones(len(v)); o[hit] = np.clip(far / .55, 0, 1) ** .7; sky += o / k_; o = np.ones(len(v)); o[hit] = np.clip(far / .085, 0, 1); near += o / k_
ao = (np.clip(sky * 1.10, 0, 1) * np.where(np.isin(lw, YARN), np.clip((near - .22) / .50, .12, 1), np.clip((near - .15) / .6, .3, 1)))[node]

if C.get('grooves'):                                                                 # a sculpt with shallow stitches: points lying lower than the cloth around them get more of the dark line. {"knit": 0 to 1, ...}
    for name, k in C['grooves'].items():
        m = lw == ROLE.index(name); R = .030 if name in ('knit', 'rib') else .022; at_ = cKDTree(v[m]); d = np.array([(v[m][q].mean(0) - p) @ n for q, p, n in zip(at_.query_ball_point(v[m], R), v[m], wn[m])]) / R; lo, hi = np.percentile(d, (45, 93)); t = np.clip((d - lo) / (hi - lo), 0, 1); g = np.ones(len(v)); g[m] = 1 - k * t * t * (3 - 2 * t); ao = ao * g[node]

# ---------- colour: the sheet's flat dye for a cloth, or what the model already has, evened out
rng = np.random.default_rng(7); col = C0 * 255
for name, tone in C.get('tone', {}).items(): col[L == ROLE.index(name)] = tone
if C.get('melt'):                                                                    # where the second hair colour runs into the first along the same strands: {"far": how wide, "behind": only further back than this, "above": only higher than this}
    q = C['melt']; a = np.flatnonzero((L == 2) & (V[:, 2] < q.get('behind', 9)) & (V[:, 1] > q.get('above', -9))); far = cKDTree(V[L == 1]).query(V[a])[0]; t = np.clip(far / q['far'], 0, 1)[:, None]; col[a] = np.median(col[L == 1], 0) + (col[a] - np.median(col[L == 1], 0)) * (.35 + .65 * t * t * (3 - 2 * t))
patch = rng.normal(size=len(v)); e = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); w_ = np.exp(15 * np.minimum(0, np.einsum('ij,ij->i', wn[e[:, 1]] - wn[e[:, 0]], v[e[:, 1]] - v[e[:, 0]]) / (np.linalg.norm(v[e[:, 1]] - v[e[:, 0]], axis=1) + 1e-9) + .06)); sw = np.zeros(len(v)); [np.add.at(sw, e[:, a], w_) for a in (0, 1)]
for _ in range(10): q = np.zeros(len(v)); np.add.at(q, e[:, 0], patch[e[:, 1]] * w_); np.add.at(q, e[:, 1], patch[e[:, 0]] * w_); patch = q / (sw + 1e-9)
col *= 1 + (np.where(np.isin(L, YARN), .05, .02) * np.clip(patch[node] / patch.std(), -2, 2))[:, None]
for b in C.get('blush', []):                                                          # [x, y, how wide, how tall], on both sides if "both"
    x, y, rx, ry = b['at']
    for s in ((-1, 1) if b.get('both') else (1,)): g = np.exp(-(((V[:, 0] - s * x) / rx) ** 2 + ((V[:, 1] - y) / ry) ** 2)) * b.get('strength', .8) * ((L == 0) & (V[:, 2] > 0)); col += (np.array(b['colour'], float) - col) * g[:, None]

# ---------- the face, if it's to be made as pieces: eyes that blink, lashes, brows, a smile, glasses
extras = {'clothes': C['clothes']}; face = C.get('face')
if face:
    tm = trimesh.Trimesh(V, F, process=False)
    def fz(a, b):
        loc = tm.ray.intersects_location([[a, b, 3]], [[0, 0, -1]], multiple_hits=True)[0]
        if not len(loc): fail(f'the face point {a}, {b} misses the model')
        return float(loc[:, 2].max())
    put_ = lambda pts, up: [[float(a), float(b), fz(a, b) + up] for a, b in pts]; ex, ey = face['eye']; extras['face'] = {'ex': ex, 'ey': ey, 'gy': face.get('glasses', ey)}
    extras['eye'] = {'nx': 11, 'ny': 13, 'half': [.075, .105], 'p': [[ex + i * .075, ey + j * .105, fz(ex + i * .075, ey + j * .105)] for j in np.linspace(-1, 1, 13) for i in np.linspace(-1, 1, 11)]}
    if 'brow' in face: extras['brows'] = [put_(np.array(face['brow']) * [s, 1], .004) for s in (1, -1)]
    if 'smile' in face: y, half, deep = face['smile']; a = np.linspace(-1, 1, 15); extras['smile'] = put_(np.c_[a * half, y - deep * (1 - a ** 2)], .001)
    if 'glasses' in face: extras['bridge'] = fz(0, face['glasses'])

# ---------- write it: the same bones, resting turns and clips, one mesh
sg = np.ones((len(F), 3))                                                            # fibres have no front or back, so corners that disagree get their own copies
for c_ in (1, 2): sg[:, c_] = np.where(np.einsum('ij,ij->i', flow[F[:, 0]], flow[F[:, c_]]) < 0, -1, 1)
uq, inv = np.unique(np.c_[F.ravel(), sg.ravel()], axis=0, return_inverse=True); src = uq[:, 0].astype(int); FO = inv.reshape(-1, 3); fl = flow[src] * uq[:, 1:2]
out = bytearray(); views, accs = [], []
def put(a, typ, comp, norm=False, mm=False):
    while len(out) % 4: out.append(0)
    views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': a.nbytes}); out.extend(a.tobytes()); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': typ}; q.update({'normalized': True} if norm else {})
    if mm: q['min'] = np.atleast_1d(a.min(0)).astype(float).tolist(); q['max'] = np.atleast_1d(a.max(0)).astype(float).tolist()
    accs.append(q); return len(accs) - 1
i8 = lambda a: np.round(np.clip(a, -1, 1) * 127).astype('i1'); W /= W.sum(1)[:, None]; w8 = np.floor(W * 255 + .5).astype(int); w8[np.arange(len(w8)), w8.argmax(1)] += 255 - w8.sum(1); pad = lambda a, l=0: np.c_[a, np.broadcast_to(l, len(a))]
pr = {'attributes': {'POSITION': put(V[src].astype('<f4'), 'VEC3', 5126, mm=True), 'NORMAL': put(i8(pad(N[src])), 'VEC4', 5120, True), 'COLOR_0': put(np.c_[col, ao * 255].round().clip(0, 255).astype('u1')[src], 'VEC4', 5121, True), 'JOINTS_0': put(J[src].astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': put(w8[src].astype('u1'), 'VEC4', 5121, True), '_FLOW': put(np.c_[i8(fl), L[src].astype('i1')], 'VEC4', 5120)}, 'indices': put(FO.astype('<u4').ravel(), 'SCALAR', 5125), 'material': 0}
new = {j: k for k, j in enumerate(joints)}; nodes = []
for j in joints:
    n = {k: G['nodes'][j][k] for k in ('name', 'translation', 'rotation', 'scale') if k in G['nodes'][j]}; kids = [new[c] for c in G['nodes'][j].get('children', []) if c in new]; nodes.append({**n, **({'children': kids} if kids else {})})
roots = [k for k, j in enumerate(joints) if parent.get(j) not in new]
if roots != [0]: fail('the first bone must be the root of all the others')
nodes += [{'name': C['name'], 'mesh': 0, 'skin': 0}, {'name': 'rig', 'children': [0, len(nodes)]}]; anims = []
for a in G.get('animations', []):
    if C.get('clips') and a['name'] not in C['clips']: continue
    q = {'name': a['name'], 'channels': [], 'samplers': []}
    for ch in a['channels']:
        if ch['target'].get('node') not in new or ch['target']['path'] == 'weights': continue
        s = a['samplers'][ch['sampler']]; o = acc(G, blob, s['output']); o = (o / unit.get(o.dtype.str.replace('|', ''), 1.)).astype('<f4'); q['samplers'].append({'input': put(acc(G, blob, s['input']).astype('<f4').ravel(), 'SCALAR', 5126, mm=True), 'output': put(o, 'VEC4' if o.shape[1] == 4 else 'VEC3', 5126), 'interpolation': s.get('interpolation', 'LINEAR')}); q['channels'].append({'sampler': len(q['samplers']) - 1, 'target': {'node': new[ch['target']['node']], 'path': ch['target']['path']}})
    anims.append(q)
ibm = put(acc(G, blob, G['skins'][0]['inverseBindMatrices']).astype('<f4'), 'MAT4', 5126)
g = {'asset': {'version': '2.0', 'generator': 'felt-yarn-character/dress.py'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': [{'primitives': [pr]}], 'skins': [{'joints': list(range(len(joints))), 'inverseBindMatrices': ibm, 'skeleton': 0}], 'materials': [{'name': 'felt', 'pbrMetallicRoughness': {'roughnessFactor': 1, 'metallicFactor': 0}}], 'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}], 'extras': extras}
out += b'\0' * (-len(out) % 4); g['buffers'][0]['byteLength'] = len(out); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(C['labelled'], 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out)
print('triangles', len(F), '| ' + ', '.join(f"{C['clothes'][k]} {(L == k).sum()}" for k in range(7) if (L == k).any()), '|', len(anims), 'clips')
