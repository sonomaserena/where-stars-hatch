"""Step 1. A labelled model (dress.py's) -> ordinary glTF materials with colour, normal and occlusion maps, loose wool, a face and a blink.
  python3 bake_maps.py CHARACTER.json WORK_FOLDER   (from the repository root; make.py runs it for you)
Needs numpy, scipy, opencv, xatlas, numba. It never moves a point of the model: it only paints, and lays separate loose fibres on top."""
import json, struct, io, os, sys
import numpy as np, cv2, xatlas, numba
from scipy.ndimage import map_coordinates, distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Rot
CFG = json.load(open(sys.argv[1])); WORK = sys.argv[2]; SRC = CFG['labelled']; OUT = f"{WORK}/{CFG['file']}.glb"; S = 2048; AUTO = CFG.get('strands', 'auto') != 'locked'
NAMES = CFG.get('clothes', ['Skin felt', 'Hair yarn', 'Second hair yarn', 'Knit', 'Ribbing', 'Cloth felt', 'Shoe felt'] if AUTO else ['Skin felt', 'Honey yarn', 'Silver yarn', 'Knit', 'Ribbing', 'Sage felt', 'Boot felt']); SKIN, HONEY, SILVER, KNIT, RIB, SAGE, BOOT = range(7); rng = np.random.default_rng(11)
# dye: what each cloth's colour is multiplied by, so that after the game's filmic tone curve it lands on the sheet's colour.
# Skin, trousers and boots are dye_fit.py's numbers. Hair, knit and ribbing were finished by eye, because the dark gaps between strands skew an average
DYE = np.array([[1.415, .87, .88], [.93, .845, .93], [.97, .885, .855], [.90, .95, .98], [1.0, .93, .98], [.798, .87, 1.298], [.442, .631, .872]])
for k_, d_ in CFG.get('dye', {}).items(): DYE[int(k_)] = d_                                      # fit.py finds these for a new character
raw = open(SRC, 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; D = json.loads(raw[20:20 + nj]); X = D['extras']; B = 28 + nj
def acc(i):
    a = D['accessors'][i]; v = D['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    return np.frombuffer(raw, {5126: '<f4', 5125: '<u4', 5121: 'u1', 5120: 'i1'}[a['componentType']], a['count'] * k, B + v['byteOffset']).reshape(-1, k)
pr = D['meshes'][0]['primitives'][0]; A = {k: acc(i) for k, i in pr['attributes'].items()}; F = acc(pr['indices']).reshape(-1, 3).astype(int)
V = A['POSITION'].astype(float); N = A['NORMAL'][:, :3] / 127.; C = A['COLOR_0'] / 255.; J, W = A['JOINTS_0'], A['WEIGHTS_0']; fl = A['_FLOW'][:, :3] / 127.; L = A['_FLOW'][:, 3].astype(int)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
tl = np.sort(L[F], 1)[:, 1]; high = (V[F][:, :, 1].mean(1) > CFG.get('headAbove', 1.12)) & (tl <= SILVER)

# ---------- how thick each strand is, so the twist fits it. 1 is Mrs. Birdsong's own strand, which every number below was tuned on
HERS = {HONEY: .1187, SILVER: .1142, KNIT: .0983, RIB: .1137}; SCALE = np.ones(len(V))
if AUTO:
    from strand_width import field, weld
    v_, f_w, nd_ = weld(V, F)
    for k_, w0 in HERS.items():
        if not (L == k_).any(): continue
        mk_ = np.zeros(len(v_), bool); mk_[nd_[L == k_]] = True; w_f, seen_ = field(v_, f_w, mk_)
        if len(seen_) < 20: print(NAMES[k_], 'has no strands to measure, so it keeps the tuned size'); continue
        r_ = w_f[nd_[L == k_]] / w0; SCALE[L == k_] = np.where(r_ > 2.6, 1, np.clip(r_, .15, 2));                      # far wider than any strand is smooth cloth, with nothing to fit
        print(NAMES[k_], 'strands are', *np.percentile(w_f[nd_[L == k_]], (10, 50, 90)).round(4), 'thick, so the twist is', *np.percentile(SCALE[L == k_], (10, 50, 90)).round(2), 'times the tuned size')
# pale fibres turn dark cloth ashy, so they fade out as the cloth gets darker. 1 for everything of hers
TONE = np.array([lin(C[L == k_, :3]).mean(0) if (L == k_).any() else [1, 1, 1] for k_ in range(7)]); PALE = np.clip((TONE @ [.2126, .7152, .0722]) / .14, .25, 1)
json.dump({NAMES[k_]: np.median(lin(C[L == k_, :3]), 0).tolist() for k_ in range(7) if (L == k_).any()}, open(f'{WORK}/tone.json', 'w'))                     # each cloth's own plain colour, without the blush, for fiber_pass.py
# ---------- a second set of texture coordinates that runs along each strand, so a twist can wind round it and fibres can follow it.
# v follows the ply (the strand's own direction, turned a further 15 degrees), u goes across it, one tile is TILE wide
TILE = .09
def wind():
    from scipy import sparse; from scipy.sparse.linalg import spsolve; from scipy.sparse.csgraph import breadth_first_order, minimum_spanning_tree, connected_components
    q, first, node = np.unique(np.round(V * 1e5), axis=0, return_index=True, return_inverse=True); node = node.ravel(); k = len(q); p, n, f = V[first], N[first], fl[first].copy(); fn = node[F]
    yarn = np.linalg.norm(f, axis=1) > .3; c, s_ = np.cos(np.radians(15)), np.sin(np.radians(15)); f = f - n * np.einsum('ij,ij->i', f, n)[:, None]; f /= np.linalg.norm(f, axis=1)[:, None] + 1e-9; f = f * c + np.cross(n, f) * s_
    e = np.unique(np.sort(np.vstack([fn[:, [0, 1]], fn[:, [1, 2]], fn[:, [2, 0]]]), 1), axis=0); e = e[yarn[e].all(1)]; d = p[e[:, 1]] - p[e[:, 0]]; el = np.linalg.norm(d, axis=1) + 1e-9
    ns = n.copy()                                                                                  # creases are judged on a slightly smoothed surface, so lumps inside a strand don't count
    for _ in range(3): a_ = ns.copy(); np.add.at(a_, e[:, 0], ns[e[:, 1]]); np.add.at(a_, e[:, 1], ns[e[:, 0]]); ns = a_ / (np.linalg.norm(a_, axis=1)[:, None] + 1e-9)
    agree = np.einsum('ij,ij->i', f[e[:, 0]], f[e[:, 1]]); crease = np.exp(14 * np.minimum(0, np.einsum('ij,ij->i', ns[e[:, 1]] - ns[e[:, 0]], d) / el + .05)); w = crease * np.abs(agree) ** 4 + 1e-4
    # point every strand's fibres the same way along it: walk out over the most trustworthy edges, flipping as needed
    cost = sparse.coo_matrix((1.0001 - w / w.max() + 1e-6, (e[:, 0], e[:, 1])), (k, k)).tocsr(); tree = minimum_spanning_tree(cost); tree = tree + tree.T; sign = np.zeros(k); nc, comp = connected_components(tree, directed=False)
    for r0 in np.unique(comp[yarn], return_index=True)[1]:
        root = np.flatnonzero(yarn)[r0]; order, pre = breadth_first_order(tree, root, directed=False); sign[root] = 1
        for i in order[1:]: j = pre[i]; sign[i] = sign[j] * (1 if f[i] @ f[j] >= 0 else -1)
    f = f * np.where(sign == 0, 1, sign)[:, None]
    for _ in range(70):                                                                            # comb each strand smooth, or every wobble turns into wood grain
        g_ = f * .25; s2 = np.where(np.einsum('ij,ij->i', f[e[:, 0]], f[e[:, 1]]) < 0, -1, 1) * crease; np.add.at(g_, e[:, 0], f[e[:, 1]] * s2[:, None]); np.add.at(g_, e[:, 1], f[e[:, 0]] * s2[:, None]); g_ -= n * np.einsum('ij,ij->i', g_, n)[:, None]; f = g_ / (np.linalg.norm(g_, axis=1)[:, None] + 1e-9)
    w = crease * np.abs(np.einsum('ij,ij->i', f[e[:, 0]], f[e[:, 1]])) ** 6 + 1e-4; flip = np.where(np.einsum('ij,ij->i', f[e[:, 0]], f[e[:, 1]]) < 0, -1, 1)[:, None]; fm = f[e[:, 0]] + f[e[:, 1]] * flip; fm /= np.linalg.norm(fm, axis=1)[:, None] + 1e-9; nm = n[e[:, 0]] + n[e[:, 1]]; am = np.cross(nm, fm); am /= np.linalg.norm(am, axis=1)[:, None] + 1e-9
    G = sparse.coo_matrix((np.r_[-np.ones(len(e)), np.ones(len(e))], (np.r_[np.arange(len(e)), np.arange(len(e))], np.r_[e[:, 0], e[:, 1]])), (len(e), k)).tocsr(); W_ = sparse.diags(w); M = (G.T @ W_ @ G + sparse.identity(k) * 1e-7).tocsc()
    out = np.stack([spsolve(M, G.T @ (w * np.einsum('ij,ij->i', a, d) / TILE)) for a in (am, fm)], 1); good = w > .5; err = np.abs(G @ out[:, 0] - np.einsum('ij,ij->i', am, d) / TILE)[good]; print('strand coordinates: typical slip', round(float(np.median(err) * TILE), 5), 'of an edge', round(float(np.median(el)), 4)); return out[node], yarn[node], f[node]
UV1, WOUND, ALONG = wind()

# ---------- wool, as numbers: loose fluff to comb along a strand, and a repeating sheet of matted fibres
fluff = rng.random((64, 64, 64), dtype=np.float32)
def comb(p, f, freq, step):
    s = 0
    for i in range(-4, 5): s = s + map_coordinates(fluff, (((p + f * (i * step)) * freq * 64) % 64).T, order=1, mode='grid-wrap')
    return (s / 9 - .5) * 3
@numba.njit(parallel=True, cache=True)
def spin(p, f, cell, reach, noise, taps):
    '''Wool drawn out along f: loose noise, averaged over a short straight run of fibre. It needs no unwrapping, so nothing can stretch or fold.'''
    out = np.empty(len(p), np.float32); m = noise.shape[0]
    for i in numba.prange(len(p)):
        tot = 0.; ws = 0.
        for k in range(taps):
            h = (k + .5) / taps * 2 - 1; w = .5 + .5 * np.cos(np.pi * h); x = (p[i, 0] + f[i, 0] * h * reach) / cell; y = (p[i, 1] + f[i, 1] * h * reach) / cell; z = (p[i, 2] + f[i, 2] * h * reach) / cell
            x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z); a, b, c = x - x0, y - y0, z - z0; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); xi, yi, zi = int(x0) % m, int(y0) % m, int(z0) % m; xj, yj, zj = (xi + 1) % m, (yi + 1) % m, (zi + 1) % m
            v = ((noise[xi, yi, zi] * (1 - a) + noise[xj, yi, zi] * a) * (1 - b) + (noise[xi, yj, zi] * (1 - a) + noise[xj, yj, zi] * a) * b) * (1 - c) + ((noise[xi, yi, zj] * (1 - a) + noise[xj, yi, zj] * a) * (1 - b) + (noise[xi, yj, zj] * (1 - a) + noise[xj, yj, zj] * a) * b) * c
            tot += v * w; ws += w
        out[i] = tot / ws
    return out
def drawn(p, f, cell, reach, taps, s):
    '''spin(), at each strand's own size. The noise is made at a few fixed sizes and blended between the two nearest: stretching it smoothly would smear it.'''
    if not AUTO: return spin(p, f, cell, reach, fluff, taps)
    lv = np.log2(s) * 2; lo = np.floor(lv); out = np.zeros(len(p), np.float32)
    for k in np.unique(np.r_[lo, lo + 1]):
        w = np.clip(1 - np.abs(lv - k), 0, 1); on_ = w > 0
        if on_.any(): z = 2 ** (k / 2); a = spin(p[on_], f[on_], cell * z, reach * z, fluff, taps); out[on_] += (a - a.mean()) / a.std() * w[on_]
    return out
mat = np.full((1024, 1024), .5, np.float32)
for i in range(9000):
    q = rng.random(2) * 1024; a = rng.random() * 6.283; k = (rng.random() - .5) * .75; pts = [q]; st = (24 + rng.random() * 70) / 6
    for _ in range(6): a += k + (rng.random() - .5) * .5; pts.append(pts[-1] + st * np.array([np.cos(a), np.sin(a)]))
    light = rng.random() < .34 + .3 * i / 9000; val = .8 + rng.random() * .2 if light else .16 + rng.random() * .22; al = (.24 if light else .16) + rng.random() * .25; w = int(1 + rng.random() * 1.7)
    for ox in (-1024, 0, 1024):
        for oy in (-1024, 0, 1024):
            P_ = np.array(pts) + [ox, oy]
            if P_.max(0).min() < -4 or P_.min(0).max() > 1028: continue
            lo = np.maximum(P_.min(0).astype(int) - 3, 0); hi = np.minimum(P_.max(0).astype(int) + 4, 1024)
            if (hi <= lo).any(): continue
            m = np.zeros((hi[1] - lo[1], hi[0] - lo[0]), np.uint8); cv2.polylines(m, [np.int32((P_ - lo) * 16)], False, 255, w, cv2.LINE_AA, 4); m = m / 255. * al; r = mat[lo[1]:hi[1], lo[0]:hi[0]]; r += (val - r) * m
def matted(p, n, sc):
    b = np.abs(n) ** 4; b /= b.sum(1)[:, None]; g = lambda u, v, o: map_coordinates(mat, np.stack([((v + o) * 1024) % 1024, ((u + o) * 1024) % 1024]), order=1, mode='grid-wrap') - .5
    r = 0
    for k, a_ in ((1, 1.), (2.6, .55)): q = p * sc * k; r = r + a_ * (g(q[:, 2], q[:, 1], 0) * b[:, 0] + g(q[:, 0], q[:, 2], .37) * b[:, 1] + g(q[:, 0], q[:, 1], .71) * b[:, 2])
    return r

@numba.njit(cache=True)
def raster(uv, S, tri, bary):
    for t in range(len(uv)):
        a, b, c = uv[t]; x0 = max(int(min(a[0], b[0], c[0])) - 1, 0); x1 = min(int(max(a[0], b[0], c[0])) + 2, S); y0 = max(int(min(a[1], b[1], c[1])) - 1, 0); y1 = min(int(max(a[1], b[1], c[1])) + 2, S)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12: continue
        for y in range(y0, y1):
            for x in range(x0, x1):
                px, py = x + .5, y + .5; v = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; w = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d; u = 1 - v - w
                if min(u, v, w) >= -1e-4: tri[y, x] = t; bary[y, x, 0] = u; bary[y, x, 1] = v; bary[y, x, 2] = w

def bake(faces, name):
    cl = tl[faces]; key = np.c_[np.round(V[F[faces]].reshape(-1, 3) * 1e5), np.repeat(cl, 3)]; uq, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1, 3); vs = F[faces].ravel()[first]
    at = xatlas.Atlas(); at.add_mesh(V[vs].astype('f4'), inv.astype('u4'), N[vs].astype('f4')); co = xatlas.ChartOptions(); co.max_iterations = 1; co.normal_deviation_weight = 1.0; co.max_cost = 6; po = xatlas.PackOptions(); po.resolution = S; po.padding = 3; po.bilinear = True; po.bruteForce = False
    at.generate(co, po); vm, idx, uv = at[0]
    if at.width != S or at.height != S: uv = uv * [at.width / max(at.width, at.height), at.height / max(at.width, at.height)]
    print(name, 'charts', at.chart_count, 'atlas', at.width, at.height, 'use', round(float(at.utilization), 2), 'pages', at.atlas_count)
    T3 = F[faces]; idx = idx.astype(int); tuv = uv[idx].astype(float) * S; tri = np.full((S, S), -1, np.int32); ba = np.zeros((S, S, 3), np.float32); raster(tuv, S, tri, ba); on = tri >= 0; t = tri[on]; b = ba[on].astype(float)
    mix = lambda a_: np.einsum('ij,ijk->ik', b, a_[T3[t]]); p, n = mix(V), mix(N); n /= np.linalg.norm(n, axis=1)[:, None]; c = mix(C); lb = cl[t]
    f0 = fl[T3[t]]; f = np.einsum('ij,ijk->ik', b, f0); f -= n * np.einsum('ij,ij->i', f, n)[:, None]; ln = np.linalg.norm(f, axis=1); yarn = np.isin(lb, [HONEY, SILVER, KNIT, RIB]) & (ln > .2); f /= np.maximum(ln, 1e-6)[:, None]
    rgb, ao = c[:, :3].copy(), c[:, 3]; hgt = np.zeros(len(p)); y = yarn
    size_ = np.clip(mix(SCALE[:, None])[:, 0], .15, 2.5); sf = np.clip(np.sqrt(size_), .8, 1.3); pl_ = PALE[lb]
    a1, b1 = comb(p[y], f[y], 5.2, .0036), comb(p[y] + .31, f[y], 2.7, .0066); hair = (lb[y] <= SILVER)[:, None]; ss = lambda e0, e1, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - e0) / (e1 - e0), 0, 1))[:, None]
    q = rgb[y]; q = q * (1 - ss(-.05, -.95, a1 * .75 + b1 * .45) * .50 * (1 - np.where(hair, [.72, .56, .42], [.70, .52, .60]))); pale = ss(.28, .85, a1) * .60 * pl_[y][:, None]; q = q + (q + (np.array([1, .965, .93]) - q) * .62 - q) * pale; rgb[y] = q * (1 + .07 * b1)[:, None]; hgt[y] = a1 * .0011 + b1 * .0018; hgt[y] *= sf[y]
    for k, sc, dk, lt, am, hh in ((SKIN, 1.45, (.90, .74, .64), (1, .90, .80), .62, .0016), (SAGE, 1., (.60, .60, .46), (.80, .78, .58), 1., .0052), (BOOT, 1.15, (.52, .42, .36), (.80, .60, .44), 1., .0050)):
        s = (lb == k); lt = srgb(TONE[k]) + (1 - srgb(TONE[k])) * .6 if AUTO else lt
        if not s.any(): continue
        g = matted(p[s], n[s], sc); q = rgb[s]; d_ = (np.clip(-g * 3.4, 0, 1) * am)[:, None]; l_ = (np.clip(g * 2.9, 0, 1) * am * .85)[:, None]; q = q * (1 - d_ * (1 - np.array(dk))); rgb[s] = q + (np.array(lt) - q) * .62 * l_ * (g > 0)[:, None] * PALE[k]; hgt[s] = g * hh
    # for fiber_pass.py: how high the fibres and the plies stand at every point, following the twist
    g0 = ALONG[T3[t]].copy(); g0[:, 1] *= np.where(np.einsum('ij,ij->i', g0[:, 0], g0[:, 1]) < 0, -1, 1)[:, None]; g0[:, 2] *= np.where(np.einsum('ij,ij->i', g0[:, 0], g0[:, 2]) < 0, -1, 1)[:, None]
    g1 = np.einsum('ij,ijk->ik', b, g0); g1 -= n * np.einsum('ij,ij->i', g1, n)[:, None]; g1 /= np.linalg.norm(g1, axis=1)[:, None] + 1e-9; st = lambda a_: np.clip(.5 + (a_ - a_.mean()) / a_.std() * .17, 0, 1)
    fib = np.full(len(p), .5, np.float32); ply = np.full(len(p), .8, np.float32); py, gy_ = p[y], g1[y]
    s1, s2 = sf[y], size_[y]; fib[y] = st(st(drawn(py, gy_, .0026, .026, 15, s1)) * .62 + st(drawn(py + .37, gy_, .0050, .036, 13, s1)) * .38); c_ = st(drawn(py + .71, gy_, .0125, .052, 13, s2)); ply[y] = np.sqrt(np.clip(np.abs(c_ - .5) / .20, 0, 1))        # plies meet where the drawn-out wool crosses its middle, so each meeting is one thin line
    if AUTO:                                                        # a ply too fine for the map to hold would come out as dots, so it fades away first
        e_1, e_2 = V[T3[:, 1]] - V[T3[:, 0]], V[T3[:, 2]] - V[T3[:, 0]]; w_1, w_2 = tuv[:, 1] - tuv[:, 0], tuv[:, 2] - tuv[:, 0]; texel = np.sqrt(np.linalg.norm(np.cross(e_1, e_2), axis=1).sum() / np.abs(w_1[:, 0] * w_2[:, 1] - w_1[:, 1] * w_2[:, 0]).sum()); hold = np.clip((.0125 * s2 / texel - 1.2) / 1.2, 0, 1)
        if y.any(): ply[y] = .8 + (ply[y] - .8) * hold; print(name, 'one texel is', round(texel, 5), 'and the map holds the twist on', round(float((hold > .5).mean()) * 100), '% of the yarn')
    strand = (fib, ply, np.isin(lb, [HONEY, SILVER, KNIT, RIB]).astype(np.float32)) + ((np.where(y, size_, 1).astype(np.float32), pl_.astype(np.float32)) if AUTO else ())
    deep = .17 + .42 * rgb; k_ = np.clip((ao - .04) / .76, 0, 1); k_ = (k_ * k_ * (3 - 2 * k_))[:, None]; soft = np.isin(lb, [HONEY, SILVER, KNIT, RIB])[:, None]; warm = np.where(np.isin(lb, [HONEY, SILVER])[:, None], [.72, .62, .52], [.68, .58, .62])      # between strands of yarn it goes warm brown or plum, never grey
    rgb = rgb * np.where(soft, 1 - .60 * (1 - k_) * (1 - warm), 1 - .46 * (1 - k_) * (1 - deep))                 # the dark line between strands, as the sheet draws it
    # normals: the slope of the fibres' height, in each triangle's own directions, with up the way glTF means it (toward the top of the picture)
    near = distance_transform_edt(~on, return_distances=False, return_indices=True); fill = lambda a_: (lambda im: im[near[0], near[1]])((lambda im: (im.__setitem__(on, a_), im)[1])(np.zeros((S, S) + a_.shape[1:], np.float32)))
    e1, e2 = V[T3[:, 1]] - V[T3[:, 0]], V[T3[:, 2]] - V[T3[:, 0]]; u1, u2 = tuv[:, 1] - tuv[:, 0], tuv[:, 2] - tuv[:, 0]; dt = u1[:, 0] * u2[:, 1] - u2[:, 0] * u1[:, 1]; dt = np.where(np.abs(dt) < 1e-9, 1e-9, dt); du = np.linalg.norm((e1 * u2[:, [1]] - e2 * u1[:, [1]]) / dt[:, None], axis=1); dv = np.linalg.norm((e2 * u1[:, [0]] - e1 * u2[:, [0]]) / dt[:, None], axis=1)
    H = fill(hgt); gx, gy = cv2.Sobel(H, cv2.CV_32F, 1, 0, scale=1 / 8)[on], cv2.Sobel(H, cv2.CV_32F, 0, 1, scale=1 / 8)[on]; nt = np.c_[-gx / np.maximum(du[t], 1e-5), gy / np.maximum(dv[t], 1e-5)]; nt = np.clip(nt, -1.1, 1.1); nt = np.c_[nt, np.ones(len(nt))]; nt /= np.linalg.norm(nt, axis=1)[:, None]
    out = []; ratio = np.zeros_like(rgb); rl = lin(np.clip(rgb, 0, 1)); tones = {}
    for k in np.unique(cl): s = lb == k; tones[k] = np.percentile(rl[s], 99.7, axis=0); ratio[s] = rl[s] / tones[k]
    img = lambda a_: np.round(np.clip(fill(a_.astype(np.float32)), 0, 1) * 255).astype(np.uint8)
    col = img(srgb(np.clip(ratio, 0, 1))); nor = img(nt * .5 + .5); occ = img(np.repeat(.26 + .74 * ao[:, None], 3, 1)); occ = cv2.resize(occ, (S // 2, S // 2), interpolation=cv2.INTER_AREA)
    jpg = lambda a_, q_: cv2.imencode('.jpg', a_[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, q_])[1].tobytes()
    np.save(f'{WORK}/strand-{name}.npy', np.flipud(np.dstack([fill(a_) for a_ in strand])).astype(np.float16))
    # vertices: xatlas may split one of ours, so go back through its map
    back = vs[vm]; prims = {k: idx[cl == k] for k in np.unique(cl)}
    ta, tb, tc = V[back][idx[:, 0]], V[back][idx[:, 1]], V[back][idx[:, 2]]; world = np.linalg.norm(np.cross(tb - ta, tc - ta), axis=1).sum(); ua, ub = uv[idx[:, 1]] - uv[idx[:, 0]], uv[idx[:, 2]] - uv[idx[:, 0]]; flat = np.abs(ua[:, 0] * ub[:, 1] - ua[:, 1] * ub[:, 0]).sum(); size = np.sqrt(world / flat); print(name, 'one texel is', round(size / S, 5), 'wide')
    uv1 = np.where(WOUND[back][:, None], UV1[back], uv * size / (2 * TILE))                   # felt has no direction, so it just repeats the first set, finer
    return {'v': back, 'uv': uv, 'uv1': uv1, 'prims': prims, 'tones': tones, 'maps': [jpg(col, 91), jpg(nor, 92), jpg(occ, 88)]}
groups = [bake(np.flatnonzero(high), 'head'), bake(np.flatnonzero(~high), 'body')]

# ---------- the file
blob = bytearray(); views, accs, meshes, mats_, images, textures = [], [], [], [], [], []
def view(b, target=None):
    while len(blob) % 4: blob.append(0)
    v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b)}; v.update({'target': target} if target else {}); views.append(v); blob.extend(b); return len(views) - 1
def put(a, typ, comp, target=None, norm=False, mm=False):
    q = {'bufferView': view(a.tobytes(), target), 'componentType': comp, 'count': len(a), 'type': typ}; q.update({'normalized': True} if norm else {})
    if mm: q['min'] = np.atleast_1d(a.min(0)).astype(float).tolist(); q['max'] = np.atleast_1d(a.max(0)).astype(float).tolist()
    accs.append(q); return len(accs) - 1
def skinned(v, n, uv=None, col=None, j=None, w=None, uv1=None):
    a = {'POSITION': put(v.astype('<f4'), 'VEC3', 5126, 34962, mm=True), 'NORMAL': accs.append({'bufferView': view(np.c_[np.round(np.clip(n, -1, 1) * 127), np.zeros(len(n))].astype('i1').tobytes(), 34962), 'componentType': 5120, 'count': len(n), 'type': 'VEC3', 'normalized': True}) or len(accs) - 1}; views[-1]['byteStride'] = 4
    if uv is not None: a['TEXCOORD_0'] = put(uv.astype('<f4'), 'VEC2', 5126, 34962)
    if uv1 is not None: a['TEXCOORD_1'] = put(uv1.astype('<f4'), 'VEC2', 5126, 34962)
    if col is not None: a['COLOR_0'] = put(np.round(np.c_[np.clip(col, 0, 1), np.ones(len(col))] * 255).astype('u1'), 'VEC4', 5121, 34962, True)
    if j is not None: a['JOINTS_0'] = put(j.astype('u1'), 'VEC4', 5121, 34962); a['WEIGHTS_0'] = put(w.astype('u1'), 'VEC4', 5121, 34962, True)
    return a
def material(name, factor, maps=None, rough=1., metal=0., **more):
    m = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': [*map(float, np.clip(factor, 0, 1)), 1.], 'metallicFactor': metal, 'roughnessFactor': rough}, **more}
    if maps: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': maps[0]}; m['normalTexture'] = {'index': maps[1]}; m['occlusionTexture'] = {'index': maps[2]}
    mats_.append(m); return len(mats_) - 1
ind = lambda f: put(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963)
for g, nm in zip(groups, ('Head', 'Body')):
    tx = []
    for b, k in zip(g['maps'], ('colour', 'normal', 'occlusion')): images.append({'name': f'{nm} {k}', 'mimeType': 'image/jpeg', 'bufferView': view(b)}); textures.append({'source': len(images) - 1, 'sampler': 0}); tx.append(len(textures) - 1)
    v = g['v']; at_ = skinned(V[v], N[v], g['uv'], None, J[v], W[v], g['uv1'])
    meshes.append({'name': nm, 'primitives': [{'attributes': at_, 'indices': ind(f), 'material': material(NAMES[k], g['tones'][k] * DYE[k], tx)} for k, f in g['prims'].items()]})

# loose wool: thin ribbons lying along each strand, with a few flyaways, lit like everything else
grow = {SKIN: (0, .030, .02, 0), HONEY: (.8, .055, .04, .09), SILVER: (.9, .055, .04, .09), KNIT: (1., .034, .10, .12), RIB: (1.4, .030, .13, .14), SAGE: (1.2, .038, .08, .07), BOOT: (1.3, .034, .08, .07)}
pale = np.array([[255, 226, 200], [246, 212, 160], [250, 240, 232], [216, 172, 200], [248, 226, 240], [190, 184, 134], [190, 138, 98]]) / 255.; pale = srgb(TONE) + (1 - srgb(TONE)) * .45 if AUTO else pale; K = 6500; TV = V[F]; area = np.linalg.norm(np.cross(TV[:, 1] - TV[:, 0], TV[:, 2] - TV[:, 0]), axis=1); aot = C[F][:, :, 3].mean(1); pw = area * np.array([grow[k][0] for k in range(7)])[tl] * np.clip(aot / .8, .02, 1) ** 2
f_ = rng.choice(len(F), K, p=pw / pw.sum()); u = rng.random((K, 2)); u = np.where(u.sum(1)[:, None] > 1, 1 - u, u); b = np.c_[1 - u.sum(1), u]; mix = lambda a: np.einsum('ij,ijk->ik', b, a[F[f_]])
p, n, c = mix(V), mix(N), mix(C)[:, :3]; n /= np.linalg.norm(n, axis=1)[:, None]; kl = tl[f_]; G = np.array([grow[k] for k in range(7)])[kl]; stray = rng.random(K) < G[:, 3]; fdir = mix(fl); yl = np.linalg.norm(fdir, axis=1); any_ = rng.normal(size=(K, 3)); any_ /= np.linalg.norm(any_, axis=1)[:, None]
d = np.where((yl > .2)[:, None], fdir / np.maximum(yl, 1e-6)[:, None] * rng.choice([-1, 1], K)[:, None] + any_ * np.where(stray, .8, .18)[:, None], any_); d -= n * np.einsum('ij,ij->i', d, n)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]; s_ = np.cross(n, d)
ln = G[:, 1] * rng.uniform(.6, 1.45, K); lift = np.where(stray, rng.uniform(.35, .9, K), G[:, 2] * rng.uniform(.3, 1.6, K)); bend = rng.uniform(-1, 1, K) * np.where(stray, 2.2, .9); roll = rng.uniform(-1.2, 1.2, K); wd = rng.uniform(.0008, .0016, K); eye = X.get('face', {'ex': 9, 'ey': 9}); keep = ~((kl == SKIN) & (p[:, 2] > .2) & (np.hypot((np.abs(p[:, 0]) - eye['ex']) / .05, (p[:, 1] - eye['ey']) / .085) < 1))
tint = np.where(rng.random(K) < .55, rng.uniform(.15, .75, K), 0)[:, None]; tint = tint * PALE[kl][:, None]; ln, wd = ln * np.clip(SCALE[F[f_, 0]], .45, 1.3), wd * np.clip(SCALE[F[f_, 0]], .6, 1.2); cc = DYE[kl] * lin((c * (1 - tint) + pale[kl] * tint) * np.where(rng.random(K) < .12, .9, 1)[:, None]); seg = 4; P_, N_, C_, I_ = [], [], [], []; side = s_ * np.cos(roll)[:, None] + n * np.sin(roll)[:, None]; big = F[f_, b.argmax(1)]
for i in range(seg + 1):
    q = i / seg; x = p + d * (ln * q)[:, None] + s_ * (bend * ln * q * q * .5 + ln * .05 * np.sin(q * 4 + roll * 3))[:, None] + n * (lift * ln * np.sin(q * 2.3) + .0012)[:, None]; w_ = (wd * (1 - .75 * q) * .5)[:, None]
    for sg in (-1, 1): P_.append(x + side * w_ * sg); N_.append(n); C_.append(cc)
brow = []; BROW = CFG.get('face', {}).get('browThick', 1); EYE = CFG.get('face', {}).get('eyeSize', [1, 1]); LASHES = CFG.get('face', {}).get('lashes', True)          # 1, [1, 1] and True are Mrs. Birdsong's
for q in X.get('brows', []):
    q = np.array(q); M_ = 420; u_ = rng.uniform(.03, .90, M_); s0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; at0 = lambda v_: np.stack([np.interp(v_ * s0[-1], s0, q[:, k]) for k in range(3)], 1); t0 = at0(u_ + .05) - at0(u_); t0 /= np.linalg.norm(t0, axis=1)[:, None]; a_ = rng.uniform(-1.5, 1.5, M_); up_ = np.array([0, 0, 1.]) - t0 * t0[:, [2]]; up_ /= np.linalg.norm(up_, axis=1)[:, None]; sd_ = np.cross(t0, up_); no = up_ * np.cos(a_)[:, None] + sd_ * np.sin(a_)[:, None]; rad = .0128 * BROW * np.sin(np.pi * u_) ** .5; brow.append((at0(u_) + no * rad[:, None], no, t0 * rng.choice([-1, 1], M_)[:, None] + rng.normal(size=(M_, 3)) * .28))
if brow:
    bp, bn, bd = (np.concatenate([q[i] for q in brow]) for i in range(3)); bd /= np.linalg.norm(bd, axis=1)[:, None]; bs_ = np.cross(bn, bd); Bk = len(bp); bl = rng.uniform(.014, .034, Bk) * BROW; bc = lin(np.array(CFG.get('browColour', [196, 182, 176])) / 255. * rng.uniform(.80, 1.12, Bk)[:, None]).clip(0, 1); bw = rng.uniform(.0010, .0017, Bk)
    for i in range(seg + 1):
        q = i / seg; x = bp + bd * (bl * q)[:, None] + bn * (bl * .16 * np.sin(q * 2.6) + .0006)[:, None]; w_ = (bw * (1 - .7 * q) * .5)[:, None]
        for k_, sg in enumerate((-1, 1)): j_ = 2 * i + k_; P_[j_] = np.r_[P_[j_], x + bs_ * w_ * sg]; N_[j_] = np.r_[N_[j_], bn]; C_[j_] = np.r_[C_[j_], bc]
    big = np.r_[big, cKDTree(V).query(bp)[1]]; keep = np.r_[keep, np.ones(Bk, bool)]; K += Bk
# her hairline: short white hairs laid along the seam where hair meets forehead, or the seam shows as a row of teeth
r3 = np.random.default_rng(23); pid = np.unique(np.round(V * 1e5), axis=0, return_inverse=True)[1].ravel()[F]; eg = np.sort(np.vstack([pid[:, [0, 1]], pid[:, [1, 2]], pid[:, [2, 0]]]), 1); ev = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); el_ = np.tile(tl, 3); sk = el_ == SKIN; hr = np.isin(el_, [HONEY, SILVER]); code = eg[:, 0].astype(np.int64) * (pid.max() + 1) + eg[:, 1]; seam = np.flatnonzero(sk & np.isin(code, code[hr])); e0, e1_ = V[ev[seam, 0]], V[ev[seam, 1]]; md = (e0 + e1_) / 2; ok = md[:, 1] > 1.2; e0, e1_, seam, md = e0[ok], e1_[ok], seam[ok], md[ok]
if len(seam):
    Hk = 1300; el3 = np.linalg.norm(e1_ - e0, axis=1); hi = r3.choice(len(e0), Hk, p=el3 / el3.sum()); hp = e0[hi] + (e1_ - e0)[hi] * r3.random((Hk, 1)); hv = ev[seam[hi], 0]; hn = N[hv]; near_ = cKDTree(md).query(hp, 9)[1]; run = md[near_] - md[near_].mean(1)[:, None]; run = np.linalg.svd(run)[2][:, 0]; run *= r3.choice([-1, 1], Hk)[:, None]; hd = run + r3.normal(size=(Hk, 3)) * .22; hd -= hn * np.einsum('ij,ij->i', hd, hn)[:, None]; hd /= np.linalg.norm(hd, axis=1)[:, None]; hs = np.cross(hn, hd); hl = r3.uniform(.030, .062, Hk); hw = r3.uniform(.0016, .0030, Hk); hp = hp - hd * (hl * .5)[:, None] + hs * r3.normal(0, .0045, Hk)[:, None]
    shade_ = np.clip(C[hv, 3] / .8, .35, 1)[:, None]; HR = SILVER if (L == SILVER).any() else HONEY; hc = (DYE[HR] * lin((srgb(TONE[HR]) if AUTO else np.array([222, 206, 196]) / 255.) * r3.uniform(.82, 1.04, Hk)[:, None]) * (shade_ * .75 + .25) * np.where(shade_ < .7, [1, .92, .86], 1)).clip(0, 1); hb = r3.uniform(-.5, .5, Hk); surf = cKDTree(V)
    for i in range(seg + 1):
        q = i / seg; x = hp + hd * (hl * q)[:, None] + hs * (hb * hl * q * q * .5)[:, None]; nn_ = surf.query(x)[1]; x = x - N[nn_] * np.einsum('ij,ij->i', x - V[nn_], N[nn_])[:, None] + N[nn_] * (.0022 + .0040 * np.sin(np.pi * q)); w_ = (hw * (.35 + .65 * np.sin(np.pi * min(max(q, .06), .94))) * .5)[:, None]
        for k_, sg in enumerate((-1, 1)): j_ = 2 * i + k_; P_[j_] = np.r_[P_[j_], x + hs * w_ * sg]; N_[j_] = np.r_[N_[j_], hn]; C_[j_] = np.r_[C_[j_], hc]
    big = np.r_[big, hv]; keep = np.r_[keep, np.ones(Hk, bool)]; K += Hk
P_, N_, C_ = (np.stack(a, 1).reshape(-1, 3) for a in (P_, N_, C_)); m = 2 * (seg + 1); base = np.arange(K)[keep][:, None] * m; I_ = np.concatenate([base + np.array([2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2]) for i in range(seg)], 1)
meshes.append({'name': 'Loose wool', 'primitives': [{'attributes': skinned(P_, N_, None, C_, np.repeat(J[big], m, 0), np.repeat(W[big], m, 0)), 'indices': ind(I_), 'material': material('Loose wool', [1, 1, 1], doubleSided=True)}]})

# thread: seams, eyebrows, smile
tree = cKDTree(V)
def tube(pts, r, rgb, ply, shape=None, seg=10, Q=7, sk=True):
    pts = np.array(pts, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; u = np.linspace(0, 1, seg + 1); c = np.stack([np.interp(u * s[-1], s, pts[:, k]) for k in range(3)], 1)
    for _ in range(2): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; up = N[tree.query(c)[1]]; up = up - tg * np.einsum('ij,ij->i', up, tg)[:, None]; up /= np.linalg.norm(up, axis=1)[:, None]; sd = np.cross(tg, up); e = np.clip(np.minimum(u, 1 - u) * 5, 0, 1) ** .5 * .8 + .2 if shape is None else shape(u); a = np.linspace(0, 2 * np.pi, Q + 1); nn = up[:, None] * np.cos(a)[None, :, None] + sd[:, None] * np.sin(a)[None, :, None]
    v = c[:, None] + nn * (r * e)[:, None, None]; tw = .5 + .5 * np.sin((u[:, None] * ply + a[None] / np.pi) * 2 * np.pi); col = lin(np.array(rgb) / 255.)[None, None] * (.84 + .24 * tw)[:, :, None]; f = [[i * (Q + 1) + j + o for o in (0, 1, Q + 1, 1, Q + 2, Q + 1)] for i in range(seg) for j in range(Q)]; near = tree.query(c[seg // 2])[1]; k = (seg + 1) * (Q + 1)
    return v.reshape(-1, 3), nn.reshape(-1, 3), col.reshape(-1, 3), np.array(f).reshape(-1, 3), np.repeat(J[[near]], k, 0), np.repeat(W[[near]], k, 0)
def join(parts): o = np.cumsum([0] + [len(q[0]) for q in parts[:-1]]); return [np.concatenate([q[i] for q in parts]) if i != 3 else np.concatenate([q[3][:, ::-1] + k for q, k in zip(parts, o)]) for i in range(6)]
arch = lambda e: (lambda u: .02 + .98 * np.sin(np.pi * u).clip(0) ** e); th = ([tube(t['p'], .0058 if t['k'] == 'welt' else .0072, (250, 208, 136), 3) for t in X.get('threads', [])] + [tube(q, .013 * BROW, [c_ * .965 for c_ in CFG['browColour']] if 'browColour' in CFG else (190, 175, 168), 7, arch(.5), 24) for q in X.get('brows', [])] + ([tube(X['smile'], .0040, (112, 56, 44), 12, arch(.5), 30)] if 'smile' in X else []))
if th: th = join(th); meshes.append({'name': 'Thread', 'primitives': [{'attributes': skinned(th[0], th[1], None, th[2], th[4], th[5]), 'indices': ind(th[3]), 'material': material('Thread', [1, 1, 1], doubleSided=True)}]})

# eyes and glasses ride her head as their own pieces, so she can blink and the glasses can slide
JN = D['skins'][0]['joints']; bones = D['nodes'][:len(JN)]; names = [n['name'] for n in bones]; HEAD = names.index('Head'); toHead = acc(D['skins'][0]['inverseBindMatrices'])[HEAD].reshape(4, 4).T.astype(float); inH = lambda v: v @ toHead[:3, :3].T + toHead[:3, 3]; rot = lambda v: v @ toHead[:3, :3].T; nodes = [dict(n) for n in bones]; ride = []
if 'eye' in X:
    E_ = X['eye']; Zg = np.array(E_['p']).reshape(E_['ny'], E_['nx'], 3)
    def disc(cx, cy, rx, ry, up, dome, sx, rings=9, k=36):
        v, f = [[cx, cy, 0]], []; 
        for r in range(1, rings + 1):
            for a in np.linspace(0, 2 * np.pi, k, False): v.append([cx + rx * r / rings * np.cos(a), cy + ry * r / rings * np.sin(a), 0])
        f += [[0, 1 + i, 1 + (i + 1) % k] for i in range(k)]
        for r in range(rings - 1):
            for i in range(k): a, b_ = 1 + r * k + i, 1 + r * k + (i + 1) % k; f += [[a, a + k, b_], [b_, a + k, b_ + k]]
        v = np.array(v); q = [(v[:, 1] - Zg[0, 0, 1]) / (Zg[-1, 0, 1] - Zg[0, 0, 1]) * (E_['ny'] - 1), (v[:, 0] - Zg[0, 0, 0]) / (Zg[0, -1, 0] - Zg[0, 0, 0]) * (E_['nx'] - 1)]; rr = ((v[:, 0] - cx) / rx) ** 2 + ((v[:, 1] - cy) / ry) ** 2; v[:, 2] = map_coordinates(Zg[:, :, 2], q, order=1, mode='nearest') + up + dome * np.sqrt(np.clip(1 - rr, 0, 1)) - .004 * (rr > .98)
        v[:, 0] *= sx; f = np.array(f); f = f if sx > 0 else f[:, ::-1]; n = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(n, f[:, i], fn) for i in range(3)]; return v, n / np.linalg.norm(n, axis=1)[:, None], f
    def piece(name, v, n, f, m, origin, col=None, shut=None):
        o = np.array(origin, float); meshes.append({'name': name, 'primitives': [{'attributes': skinned(rot(v - o), rot(n), None, col), 'indices': ind(f), 'material': m}]}); 
        if shut is not None: meshes[-1]['primitives'][0]['targets'] = [{'POSITION': put(rot(shut - v).astype('<f4'), 'VEC3', 5126, 34962, mm=True)}]; meshes[-1].update({'weights': [0.], 'extras': {'targetNames': ['blink']}})
        nodes.append({'name': name, 'mesh': len(meshes) - 1, 'translation': inH(o[None])[0].tolist()}); ride.append(len(nodes) - 1)
    eyeM = material('Eye felt', lin(np.array([.095, .082, .090]))); litM = material('Eye light', lin(np.array([1, .975, .94])), emissiveFactor=[.55, .52, .48]); ex, ey = eye['ex'], eye['ey']
    for sx, k in ((1, 'L'), (-1, 'R')):
        o = [sx * ex, ey, float(Zg[6, 5, 2])]; v, n, f = disc(ex, ey, .0365 * EYE[0], .068 * EYE[1], .003, .010, sx); v2, n2, f2 = disc(ex - sx * .008 * EYE[0], ey + .034 * EYE[1], .0095 * EYE[0], .0132 * EYE[1], .0125, .002, sx, 4, 20)
        mid = np.array([sx * ex, ey, 0]); face_ = lambda q: map_coordinates(Zg[:, :, 2], [(q[:, 1] - Zg[0, 0, 1]) / (Zg[-1, 0, 1] - Zg[0, 0, 1]) * (E_['ny'] - 1), (np.abs(q[:, 0]) - Zg[0, 0, 0]) / (Zg[0, -1, 0] - Zg[0, 0, 0]) * (E_['nx'] - 1)], order=1, mode='nearest')
        def lid(q, back=0):                                            # shut along the curve of her face, standing a little proud so the middle of the blink never dips into it
            z = (q - mid) * [1.15, .10, 1] + mid; z[:, 2] += face_(z) - face_(q) + .008 - back; return z
        piece('Eye.' + k, v, n, f, eyeM, o, shut=lid(v)); piece('Glint.' + k, v2, n2, f2, litM, o, shut=lid(v2, .03))               # the glint tucks in behind the lid
    def wire(path, r, closed=False, seg=48, Q=10):
        c = np.array([path(u) for u in np.linspace(0, 1, seg, not closed)]); tg = np.roll(c, -1, 0) - np.roll(c, 1, 0)
        if not closed: tg[0] = c[1] - c[0]; tg[-1] = c[-1] - c[-2]
        tg /= np.linalg.norm(tg, axis=1)[:, None]; up = np.cross(tg, [0, .05, 1.]); up /= np.linalg.norm(up, axis=1)[:, None]; sd = np.cross(tg, up); a = np.linspace(0, 2 * np.pi, Q, False); nn = up[:, None] * np.cos(a)[None, :, None] + sd[:, None] * np.sin(a)[None, :, None]; m_ = seg if closed else seg - 1
        f = [[i * Q + j, (i + 1) % seg * Q + j, i * Q + (j + 1) % Q, i * Q + (j + 1) % Q, (i + 1) % seg * Q + j, (i + 1) % seg * Q + (j + 1) % Q] for i in range(m_) for j in range(Q)]; return (c[:, None] + nn * r).reshape(-1, 3), nn.reshape(-1, 3), np.array(f).reshape(-1, 3)
    # three small stitches at each outer corner, each drawn twice: standing up, and swept down along the closed lid
    zz = lambda q, up: float(map_coordinates(Zg[:, :, 2], [[(ey + q[1] - Zg[0, 0, 1]) / (Zg[-1, 0, 1] - Zg[0, 0, 1]) * (E_['ny'] - 1)], [(ex + q[0] - Zg[0, 0, 0]) / (Zg[0, -1, 0] - Zg[0, 0, 0]) * (E_['nx'] - 1)]], order=1, mode='nearest')[0]) + up
    stitch = lambda sx, a, b_, up: wire(lambda u: [sx * (ex + a[0] + (b_[0] - a[0]) * u), ey + a[1] + (b_[1] - a[1]) * u, zz(a, up) + (zz(b_, up) - zz(a, up)) * u], .0024, seg=4, Q=6); lashM = material('Lash thread', lin(np.array([.25, .16, .13])), doubleSided=True)
    for sx, k in ((1, 'L'), (-1, 'R')):
        up_ = [stitch(sx, a, b_, .004) for a, b_ in (((.022, .056), (.034, .082)), ((.030, .046), (.050, .066)), ((.012, .064), (.016, .088)))]; dn_ = [stitch(sx, a, b_, .013) for a, b_ in (((.028, -.003), (.040, -.027)), ((.039, .000), (.058, -.016)), ((.014, -.005), (.019, -.032)))]
        if not LASHES: up_, dn_ = ([(q[0] * 1e-3 + [sx * ex, ey, zz((0, 0), -.05)], *q[1:]) for q in s] for s in (up_, dn_))          # still there for the blink to find, but tucked away behind the eye
        o = np.cumsum([0] + [len(q[0]) for q in up_[:-1]]); piece('Lashes.' + k, *[np.concatenate([q[i] for q in up_]) for i in (0, 1)], np.concatenate([q[2] + b_ for q, b_ in zip(up_, o)]), lashM, [sx * ex, ey, 0.], shut=np.concatenate([q[0] for q in dn_]))
    if 'bridge' in X:
        Z = X['bridge'] - .006; gy = eye['gy']; w = []
        for s in (-1, 1):
            w.append(wire(lambda u: [s * .172 + .105 * np.cos(u * 2 * np.pi), gy + .099 * np.sin(u * 2 * np.pi), Z - .026 * max(0, np.cos(u * 2 * np.pi) * s)], .0066, True)); q = np.array([[s * .274, gy, Z - .026], [s * .325, gy + .003, Z - .075], [s * .385, gy + .004, .17], [s * .425, gy + .002, .05]]); w.append(wire(lambda u: [np.interp(u * 3, range(4), q[:, i]) for i in range(3)], .0056, seg=12))
        w.append(wire(lambda u: [(u * 2 - 1) * .068, gy + .014 + .022 * (1 - (u * 2 - 1) ** 2), Z + .004 + .014 * (1 - (u * 2 - 1) ** 2)], .0066, seg=14)); o = np.cumsum([0] + [len(q[0]) for q in w[:-1]]); v, n, f = np.concatenate([q[0] for q in w]), np.concatenate([q[1] for q in w]), np.concatenate([q[2] + k for q, k in zip(w, o)]); piece('Glasses', v, n, f, material('Brass', lin(np.array([.72, .56, .32])), None, .42, .30, doubleSided=True), [0, gy, 0.])

ibm = put(acc(D['skins'][0]['inverseBindMatrices']).astype('<f4'), 'MAT4', 5126); nodes[HEAD]['children'] = nodes[HEAD].get('children', []) + ride; own = []
for i, m in [(i, m) for i, m in enumerate(meshes) if 'JOINTS_0' in m['primitives'][0]['attributes']]: nodes.append({'name': m['name'], 'mesh': i, 'skin': 0}); own.append(len(nodes) - 1)
nodes.append({'name': CFG['name'], 'children': [0] + own}); anims = []
for a in D['animations']:
    q = {'name': a['name'], 'channels': a['channels'], 'samplers': [{'input': put(acc(s['input']).astype('<f4').ravel(), 'SCALAR', 5126, mm=True), 'output': put(acc(s['output']).astype('<f4'), 'VEC3' if acc(s['output']).shape[1] == 3 else 'VEC4', 5126), 'interpolation': s.get('interpolation', 'LINEAR')} for s in a['samplers']]}; anims.append(q)
g = {'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'asset': {'version': '2.0', 'generator': 'felt-mrs-birdsong/playcanvas/bake_maps.py' if not AUTO else 'felt-yarn-character'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes, 'skins': [{'joints': JN, 'inverseBindMatrices': ibm, 'skeleton': 0}], 'materials': mats_, 'images': images, 'textures': textures, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
while len(blob) % 4: blob.append(0)
g['buffers'][0]['byteLength'] = len(blob); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print('materials', [m['name'] for m in mats_], 'MB', round(len(blob) / 1e6, 1), 'maps KB', [len(b) // 1024 for q in groups for b in q['maps']])
