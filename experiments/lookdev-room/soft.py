"""Ready the armchair (FUR-004) and the growth bed (FUR-002) for the room, from Meshy's two sculpts. Their shapes are kept and thinned from
millions of triangles to a few thousand. Meshy's painted picture is only read to tell rose from cream from wood, then left behind: the room's own
felt and wood dress them. The bed's willow is woven in cottage-things.js on the sculpt's outline, because wicker thinned this far goes to thorns. The chair's piping, which frayed at the top of the wings, is sewn on again along the same lines, and round the
back as COL-014 paints it. Writes cottage-soft.js.
    pip install fast-simplification trimesh embreex scipy opencv-python-headless; python3 experiments/lookdev-room/soft.py"""
import sys, os, json, struct, io, lzma, base64, numpy as np, cv2, trimesh
from PIL import Image
from fast_simplification import simplify
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.ndimage import gaussian_filter1d
R = os.path.dirname(os.path.abspath(__file__)); M = R + '/../../assets/cottage-soft/meshy/'; DYES = ['wool', 'cream', 'honey']
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

def sculpt(k):      # its points, triangles and colours, welded
    b = lzma.open(M + k + '/model.glb.xz').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); base = 28 + n
    def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; W = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(b, {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']], a['count'] * W, base + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, W)
    q = J['meshes'][0]['primitives'][0]; P = acc(q['attributes']['POSITION']).astype('f8'); U = acc(q['attributes']['TEXCOORD_0']); F = acc(q['indices']).reshape(-1, 3).astype('i8')
    v = J['bufferViews'][J['images'][J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; o = base + v.get('byteOffset', 0); pic = np.asarray(Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGB').resize((2048, 2048), Image.BOX)); C = pic[(U[:, 1] % 1 * 2048).astype(int), (U[:, 0] % 1 * 2048).astype(int)]
    _, first, inv = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); C = np.stack([np.bincount(inv, C[:, i]) for i in range(3)], 1) / np.bincount(inv)[:, None]; F = inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    h, s, _ = cv2.cvtColor((C[None] / 255).astype('f4'), cv2.COLOR_RGB2HSV)[0].T; h = np.where(h > 180, h - 360, h); return P[first], F, np.where((h < 12) & (s > .25), 0, np.where(s > .62, 2, 1))      # 0 rose, 1 cream, 2 wood
def thin(P, F, n): p, f = simplify(P.astype('f4'), F.astype('i4'), target_count=n) if n < len(F) else (P, F); return np.asarray(p, 'f8'), np.asarray(f, 'i8')
def normals(P, F): n = np.zeros_like(P); f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); [np.add.at(n, F[:, i], f) for i in range(3)]; return unit(n)
def only(P, F, keep): F = F[keep]; u, i = np.unique(F, return_inverse=True); return P[u], i.reshape(-1, 3)
def pieces(F, m, n): E = np.vstack([F[:, [0, 1]], F[:, [1, 2]]]); E = E[m[E].all(1)]; return np.where(m, connected_components(coo_matrix((np.ones(len(E)), E.T), shape=(n, n)), directed=False)[1], -1)
def dirs(n): i = np.arange(n) + .5; z = 1 - 2 * i / n; a = i * 2.399963; r = np.sqrt(1 - z * z); return np.stack([r * np.cos(a), z, r * np.sin(a)], 1)
class Light:      # what sees the open air: for hiding what nobody can see, and for the soft shade in the folds
    def __init__(s, P, F, floor): q = np.array([[-9, floor, -9], [9, floor, -9], [9, floor, 9], [-9, floor, 9]], 'f8'); n = len(P); s.ray = trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(np.vstack([P, q]), np.vstack([F, [[n, n + 2, n + 1], [n, n + 3, n + 2]]]), process=False))
    def at(s, P, N, n=96):
        t = np.zeros(len(P)); w = np.zeros(len(P))
        for d in dirs(n): c = N @ d; on = c > .05; t[on] += c[on] * ~s.ray.intersects_any(P[on] + N[on] * .008, np.tile(d, (on.sum(), 1))); w += np.maximum(c, 0) * on
        return t / np.maximum(w, 1e-9)
def tube(L, r, sides=6):      # piping: a round cord along L
    L = np.asarray(L); T = unit(np.gradient(L, axis=0)); s = unit(np.cross(T[0], [.3, .2, 1.])); S = []
    for t in T: s = unit(s - t * (s @ t)); S.append(s)
    S = np.array(S); U = np.cross(T, S); a = np.arange(sides) / sides * 2 * np.pi; N = (S[:, None] * np.cos(a)[None, :, None] + U[:, None] * np.sin(a)[None, :, None]).reshape(-1, 3); P = np.repeat(L, sides, 0) + N * r; F = []
    for j in range(len(L) - 1):
        for i in range(sides): p, q = j * sides + i, j * sides + (i + 1) % sides; F += [[p, q, p + sides], [q, q + sides, p + sides]]
    for e, w in ((0, 1), (len(L) - 1, -1)):
        for i in range(1, sides - 1): F.append([e * sides, e * sides + i + 1, e * sides + i][::w])
    return P, np.array(F), N
def even(L, step): d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; t = np.linspace(0, d[-1], max(3, round(d[-1] / step))); return np.stack([np.interp(t, d, L[:, i]) for i in range(3)], 1)
def middle(P, F, start, n):      # the line down the middle of a strip, walked from one end
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); w = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); d = dijkstra(coo_matrix((w, E.T), shape=(len(P),) * 2).tocsr(), directed=False, indices=start); ok = np.isfinite(d); k = np.minimum((d[ok] / d[ok].max() * n).astype(int), n - 1); L = np.array([P[ok][k == i].mean(0) for i in range(n) if (k == i).any()]); return gaussian_filter1d(L, 1.2, axis=0, mode='nearest')

OUT = {}
def sew(name, size, parts, lit, floor):      # parts: cloth, dye, points, triangles, normals
    lots = {}
    for cloth, dye, P, F, N in parts:
        ao = lit.at(P, N) ** .75; Q = P * size; Q[:, 1] -= floor * size[1]; n = unit(N / size); f = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); ax = np.abs(f).argmax(1); L = lots.setdefault(cloth, dict(pos=[], uv=[], nor=[], shade=[], dye=[], idx=[])); seen = {}
        for t, a in zip(F, ax):      # the cloth is laid on from the side each patch faces most
            for i in t:
                if (i, a) not in seen: seen[i, a] = len(L['pos']); L['pos'].append(Q[i]); L['uv'].append(Q[i][[[2, 1], [0, 2], [0, 1]][a]]); L['nor'].append(n[i]); L['shade'].append(ao[i]); L['dye'].append(DYES.index(dye))
                L['idx'].append(seen[i, a])
    OUT[name] = {c: dict(n=len(L['pos']), t=len(L['idx']) // 3, d=base64.b64encode(np.round(np.array(L['pos']) * 1e4).astype('<i2').tobytes() + np.round(np.array(L['uv']) * 1e4).astype('<i2').tobytes() + np.array(L['idx']).astype('<u2').tobytes() + np.round(np.array(L['nor']) * 127).astype('i1').tobytes() + np.round(np.clip(L['shade'], 0, 1) * 255).astype('u1').tobytes() + np.array(L['dye']).astype('u1').tobytes()).decode()) for c, L in lots.items()}
    print(name, {c: L['t'] for c, L in OUT[name].items()}, 'triangles')

# ---------- the armchair ----------
P, F, K = sculpt('armchair-01a2ae44-13d2'); high = P, F; mP, mF = thin(P, F, 160000); mN = normals(mP, mF); near = cKDTree(P); mK = K[near.query(mP, workers=-1)[1]]; floor = P[:, 1].min(); lit = Light(mP, mF, floor); tree = cKDTree(mP)
soft = mN.copy()
for _ in range(4): a = np.zeros_like(soft); [np.add.at(a, mF[:, i], soft[mF[:, (i + 1) % 3]] + soft[mF[:, (i + 2) % 3]]) for i in range(3)]; soft = unit(a)      # Meshy also carved the nap. The felt has its own
def lay(P): return unit(soft[tree.query(P, k=4)[1]].sum(1))
L = pieces(mF, mK == 1, len(mP)); big = [i for i in np.argsort(np.bincount(L[L >= 0]))[::-1][:4]]; cush, front, w1, w2 = big; open_ = lit.at(mP, soft, 64) > 0; parts = []
seen = open_[mF].any(1); c3 = L[mF]; isC = (c3 == cush).any(1); wood = (mK[mF] == 2).sum(1) >= 2
ridge = np.isin(L, [front, w1, w2]); E = np.vstack([mF[:, [0, 1]], mF[:, [1, 2]], mF[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]]); G = coo_matrix((np.ones(len(E)), E.T), shape=(len(mP),) * 2).tocsr(); deg = np.asarray(G.sum(1)); flat = mP.copy()
for _ in range(2): ridge = ridge | (G @ ridge.astype(float) > 0)
for k in range(60): q = (G @ flat) / deg; flat = np.where(ridge[:, None] | (k < 4), q, flat)      # the old piping ironed flat, so the cloth lies smooth under the new
def calm(P, F, n):
    s = normals(P, F)
    for _ in range(n): a = np.zeros_like(s); [np.add.at(a, F[:, i], s[F[:, (i + 1) % 3]] + s[F[:, (i + 2) % 3]]) for i in range(3)]; s = unit(a)
    return s
tufts = soft; first = tree; soft = calm(flat, mF, 6); lit = Light(flat, mF, floor); tree = cKDTree(flat); mP = flat
w = (mK == 2) & (mP[:, 1] < -.6)
for sx in (-1, 1):
    for sz in (-1, 1):      # each foot turned again on its own outline
        v = mP[w & (mP[:, 0] * sx > 0) & (mP[:, 2] * sz > (.15 if sz > 0 else -.15) * 1)]; c = (v[:, [0, 2]].min(0) + v[:, [0, 2]].max(0)) / 2; e = np.hypot(*(v[:, [0, 2]] - c).T); ys = np.linspace(floor, -.60, 11); rr = np.array([np.quantile(e[np.abs(v[:, 1] - y) < .016], .6) if (np.abs(v[:, 1] - y) < .016).sum() > 5 else 0 for y in ys]); rr[rr == 0] = np.interp(ys[rr == 0], ys[rr > 0], rr[rr > 0]); m = 9; a = np.arange(m) / m * 2 * np.pi
        p = np.vstack([np.stack([c[0] + np.sin(a) * q, np.full(m, y), c[1] + np.cos(a) * q], 1) for q, y in zip(rr, ys)]); f = np.array([x for j in range(10) for i in range(m) for x in ([j * m + i, j * m + (i + 1) % m, (j + 1) * m + i], [j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i])]); parts.append(('wood', 'honey', p, f, normals(p, f)))
p, f = thin(*only(flat, mF, ~isC & ~wood & seen), 2100); parts.append(('wool', 'wool', p, f, lay(p)))
def strip(i): return only(mP, mF, (c3 == i).all(1))
q, g = strip(front); A = middle(q, g, np.argmin(q[:, 0] * .3 + q[:, 1]), 90); lines = [A]
rear = flat[(flat[:, 2] < -.35) & (flat[:, 1] > -.60) & ((flat[:, 1] > .25) | (np.abs(flat[:, 0]) < .66))]; ang = np.arctan2(rear[:, 1] - .05, rear[:, 0]); B = []
for a in np.linspace(-.27, 1.27, 110) * np.pi: v = rear[np.abs((ang - a + np.pi) % (2 * np.pi) - np.pi) < .035]; B.append(v[np.argmax(v[:, 0] * np.cos(a) + v[:, 1] * np.sin(a) - 1.1 * v[:, 2])])      # the edge where the back turns the corner, all the way round
B = gaussian_filter1d(np.array(B), 2.0, axis=0, mode='nearest'); lines.append(B)
for w in (w1, w2):
    q, g = strip(w); W = middle(q, g, np.argmin(q[:, 1] - q[:, 2] * .2), 46); W = W[:np.argmax(W[:, 1]) + 1]; j = np.argmin(np.linalg.norm(B - W[-1] - [0, 0, 0], axis=1)); e = np.linspace(0, 1, 6)[1:, None]; lines.append(gaussian_filter1d(np.vstack([W, W[-1] * (1 - e) + B[j] * e]), 1.0, axis=0, mode='nearest'))
for L_ in lines:      # the cord lies on the cloth
    L_ = even(L_, .065); _, i = tree.query(L_); n = soft[i]; h, tri, _ = lit.ray.intersects_location(L_ + n * .25, -n, multiple_hits=False); Z = L_.copy(); Z[tri] = h; Z = np.where(np.linalg.norm(Z - L_, axis=1)[:, None] < .09, Z, L_); Z = gaussian_filter1d(Z, .8, axis=0, mode='nearest') + n * .006; p, f, n = tube(Z, .024); parts.append(('wool', 'cream', p, f, n))
if 'debug' in sys.argv: np.savez('/tmp/soft.npz', lines=np.array(lines, dtype=object), P=mP)
sew('armchair', np.array([.435, .470, .425]), parts, lit, floor)

# ---------- the growth bed ----------
P, F, K = sculpt('growth-bed-01a2ae44-19e2'); mP, mF = thin(P, F, 260000); mN = normals(mP, mF); near = cKDTree(P); mK = K[near.query(mP, workers=-1)[1]]; floor = P[:, 1].min(); lit = Light(mP, mF, floor); tree = cKDTree(mP); soft = mN.copy()
for _ in range(3): a = np.zeros_like(soft); [np.add.at(a, mF[:, i], soft[mF[:, (i + 1) % 3]] + soft[mF[:, (i + 2) % 3]]) for i in range(3)]; soft = unit(a)
seen = (lit.at(mP, soft, 64) > .015)[mF].any(1); r = np.hypot(mP[:, 0], mP[:, 2])[mF].mean(1); y = mP[mF][:, :, 1].mean(1); rose = (mK[mF] == 0).sum(1) >= 2; cream = (mK[mF] == 1).sum(1) >= 2; bed = cream & (r < .69) & (y > .01); parts = []
p, f = thin(*only(mP, mF, rose & seen & ~bed), 1800); parts.append(('wool', 'wool', p, f, lay(p)))
n, m = 5, 28; a = np.arange(m) / m * 2 * np.pi; rr = np.linspace(0, .70, n + 1)[1:]; p = np.vstack([[[0, .062, 0]], *[np.stack([np.sin(a) * q, np.full(m, .030 + .032 * (1 - (q / .70) ** 3)), np.cos(a) * q], 1) for q in rr]]); f = [[0, 1 + i, 1 + (i + 1) % m] for i in range(m)] + [t for j in range(n - 1) for i in range(m) for t in ([1 + j * m + i, 1 + (j + 1) * m + i, 1 + (j + 1) * m + (i + 1) % m], [1 + j * m + i, 1 + (j + 1) * m + (i + 1) % m, 1 + j * m + (i + 1) % m])]; f = np.array(f); parts.append(('wool', 'cream', p, f, normals(p, f)))
sew('growthBed', np.array([.631] * 3), parts, lit, floor)

js = '// Made by soft.py from Meshy\'s sculpts of the armchair (FUR-004) and the growth bed (FUR-002). Do not edit by hand.\n// For each cloth: how many points and triangles, then points, cloth directions, triangles, normals, shade and dye, packed.\nexport const DYES = ' + json.dumps(DYES) + ';\nexport const SOFT = ' + json.dumps(OUT, separators=(',', ':')) + ';\n'
open(R + '/cottage-soft.js', 'w').write(js); print(len(js) // 1024, 'KB')
