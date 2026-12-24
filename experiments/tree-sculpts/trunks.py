"""Fit the Meshy trunks to the trees in experiments/lookdev-room/trees.js.   python3 experiments/tree-sculpts/trunks.py [T05 ...]
Finds the line up the middle of each sculpt, eases the sawn-off bough stubs back into the trunk, tucks the cut top in so the
coded trunk can take over from it, paints the bark (dark in the folds, moss low down) and writes assets/trees/<sheet>-trunk.bin.
The file: a line of JSON with the middle line and the counts, then positions, normals, colours, two texture coordinates and triangles."""
import numpy as np, trimesh, json, sys, fast_simplification as fs
from shapely.ops import polylabel; from scipy.spatial import cKDTree; from scipy import sparse
# sheet: task folder, which way it faces, its size in a tree one unit tall, where its foot stands, how mossy
T = dict(T01=('01a2a8a0-7644', 0, .38, .02, .12), T02=('01a2a8a0-88b0', 180, .37, -.10, .15), T03=('01a2a89e-550f', 0, .40, 0, .06), T04=('01a2a8a0-97dc', 180, .27, 0, .04), T05=('01a2a89e-45af', 0, .62, -.13, .13), T06=('01a2a8a0-a7fb', 180, .295, 0, .04), T07=('01a2a903-f3d0', 0, .303, 0, 0))
KEEP = 15000; ease = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); lin = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def noise(p, seed=0):
    i = np.floor(p).astype(int); u = p - i; u = u * u * (3 - 2 * u); h = lambda *d: np.modf(np.abs(np.sin((i + d) @ [127.1, 311.7, 74.7] + seed) * 43758.5453))[0]; m = lambda a, b, t: a + (b - a) * t
    return m(m(m(h(0, 0, 0), h(1, 0, 0), u[:, 0]), m(h(0, 1, 0), h(1, 1, 0), u[:, 0]), u[:, 1]), m(m(h(0, 0, 1), h(1, 0, 1), u[:, 0]), m(h(0, 1, 1), h(1, 1, 1), u[:, 0]), u[:, 1]), u[:, 2])
def heart(m, at, n):      # the middle of the thickest part of a slice, and how thick it is there. A stub can't pull it aside
    s = m.section(plane_origin=at, plane_normal=n)
    if s is None: return None
    p, M = s.to_2D(); ps = [q for q in p.polygons_full if q.area > 1e-5]
    if not ps: return None
    near = (np.linalg.inv(M) @ [*at, 1])[:2]; q = max(ps, key=lambda q: q.area); c = polylabel(q, .002); r = q.exterior.distance(c); return (M @ [c.x, c.y, 0, 1])[:3], r
def fit(code):
    task, turn, size, foot, mossy = T[code]; m = trimesh.load(f'assets/trees/meshy/{task}/model.glb', force='mesh'); m.merge_vertices(merge_norm=True, merge_tex=True)
    a = np.radians(turn); P = m.vertices @ np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]) * size; P[:, 1] -= P[:, 1].min()
    if code == 'T07': k = ease(.045, .148, P[:, 1]); P[:, [0, 2]] *= (1 - .10 * k)[:, None]; P[:, 1] += .115 * k      # only its foot shows on the sheet: draw it up so it ends out of sight among the pads
    m.vertices = P; top = P[:, 1].max()
    # the middle line: flat slices first, then slices square to the line they made
    ys = np.linspace(.18 * top, (.80 if code == 'T05' else .93) * top, 13); L = [heart(m, [0, y, 0], [0, 1, 0]) for y in ys]; C = np.array([c for c, r in L]); R = np.array([r for c, r in L])
    for _ in range(2):
        C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4; D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]
        for i in range(2, len(C)):
            q = heart(m, C[i], D[i])
            if q and np.linalg.norm(q[0] - C[i]) < .6 * R[i]: C[i], R[i] = q
    R[1:-1] = (R[:-2] + R[1:-1] + R[2:]) / 3; C[0] = 2 * C[1] - C[2] + [0, 0, 0] if code == 'T05' else C[0]
    if code == 'T05': step = C[-1] - C[-3]; C = np.vstack([C, C[-1] + step * .9]); R = np.r_[R, R[-1] * .92]      # its top is sawn at a slant, so the last stretch is carried on by eye
    base = C[0].copy(); move = np.array([foot - base[0], 0, -base[2]]); P = P + move; C = C + move
    line = np.vstack([[C[0, 0], -.03, C[0, 2]], C]); rad = np.r_[R[0] * 1.25, R]; seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]; S = np.linspace(0, seg[-1], 240); F = np.stack([np.interp(S, seg, line[:, k]) for k in range(3)], 1); FR = np.interp(S, seg, rad)
    k = cKDTree(F).query(P)[1]; c = F[k]; t = S[k] / S[-1]; v = P - c; d = np.linalg.norm(v, axis=1) + 1e-9
    trunk = ease(*((.86, 1) if code == 'T07' else (.24, .42)), P[:, 1] / top); lim = FR[k] * 1.18; over = np.maximum(0, d - lim); d2 = d - trunk * (over - .22 * lim * np.tanh(over / lim)); tuck = 0 * t if code == 'T07' else ease(.72, .99, t); d2 = np.where(tuck > 0, d2 * (1 - tuck) + np.minimum(d2, FR[k] * .72) * tuck, d2)
    # past the end of the line: flatten the sawn top
    P = c + v * (d2 / d)[:, None]; m.vertices = P; W = sparse.csr_matrix((np.ones(len(m.edges_unique) * 2), np.r_[m.edges_unique.T, m.edges_unique.T[::-1]].astype(int).reshape(2, 2, -1).transpose(1, 0, 2).reshape(2, -1)), shape=(len(P),) * 2); W = sparse.diags(1 / np.asarray(W.sum(1)).ravel()) @ W
    def soft(x, n):
        for _ in range(n): x = .5 * x + .5 * (W @ x)
        return x
    P = np.where((trunk * (over > 0))[:, None] > .02, soft(P, 14), P); m.vertices = P; N = np.asarray(m.vertex_normals); wide, small = soft(P, 60), soft(P, 8); h = ((P - wide) * N).sum(1); h /= np.percentile(np.abs(h[P[:, 1] > .1 * top]), 88); f = ((P - small) * N).sum(1); f /= np.percentile(np.abs(f), 90)
    ang = np.arctan2(v[:, 2], v[:, 0]); along = S[k]; streak = noise(np.stack([np.cos(ang) * 6, along * 14, np.sin(ang) * 6], 1)) * .6 + noise(np.stack([np.cos(ang) * 19, along * 30, np.sin(ang) * 19], 1), 5) * .4
    # bark, then moss on what faces up low down, then the little apron of ground between the roots
    pale = code == 'T06'; K = [lin(x) for x in (['#5a4536', '#97795c', '#c7a684'] if pale else ['#4b3021', '#8f6442', '#c4925f'])]; q = np.clip(.47 + .34 * np.clip(h, -1.6, 1.3) + .13 * np.clip(f, -1.5, 1.5) + .42 * (streak - .5), 0, 1)[:, None]; col = np.where(q < .5, K[0] + (K[1] - K[0]) * q * 2, K[1] + (K[2] - K[1]) * (q * 2 - 1)); col = col * (np.array([.62, .46, .36]) + np.array([.38, .54, .64]) * np.clip(q * 1.7, 0, 1))
    low = 1 - ease(.22, .48, P[:, 1]); patch = noise(P * 13, 2) * .6 + noise(P * 46, 3) * .4; g = ease(.55, .70, patch * .75 + .20 * N[:, 1] + mossy * .75 * low + .10 * (h < 0) - .06) * low * (mossy > .05); green = lin('#747c34') * (.55 + .7 * streak)[:, None]; col = col + (green - col) * (.8 * g)[:, None]
    flat = ease(.80, .97, N[:, 1]) * (1 - ease(.006, .020, P[:, 1])); col = col + (lin('#6f7434') * (.6 + .6 * patch)[:, None] - col) * flat[:, None]; P[:, 1] -= .016 * flat + .010
    if code == 'T05':       # the sheet's grass and the lump where its stone goes
        lowly = np.nonzero(P[:, 1] < .15)[0]; dist, by = cKDTree(P).query(P[lowly], 60); thin = ((N[by] * N[lowly][:, None]).sum(2) < -.2) & (dist < .011); blade = np.zeros(len(P)); blade[lowly] = thin.any(1); blade = np.clip(soft(blade, 3) * 1.6, 0, 1)      # a blade of grass is the only thing down there with a back right behind its front
        print('grass', round(float((blade > .5).mean()), 3)); col = col + (lin('#8c9440') * (.7 + .5 * streak)[:, None] - col) * blade[:, None]
    keep = ~((P[m.faces][:, :, 1].max(1) < .001) & (m.face_normals[:, 1] < -.5)); m.update_faces(keep)
    v2, f2 = fs.simplify(P.astype(np.float32), m.faces.astype(np.int32), 1 - KEEP / len(m.faces)); near = cKDTree(P).query(v2)[1]; n2, c2 = N[near], np.clip(col[near], 0, 1)
    # grain: up the trunk, and outward along a root. Each side is seen square-on, from the nearest of eight directions
    tri = v2[f2]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12; mid = tri.mean(1); out = mid[:, [0, 2]] - [foot, 0]; far = np.linalg.norm(out, axis=1); root = (far > rad[1] * 1.5) & (mid[:, 1] < .22 * top)
    way = np.where(root, np.arctan2(out[:, 1], out[:, 0]), np.arctan2(fn[:, 2], fn[:, 0])); way = np.round(way / (np.pi / 4)).astype(int) % 8; upface = np.abs(fn[:, 1]) > .7; mode = np.where(root, np.where(upface, 0, 1), 2); key = (way * 3 + mode)[:, None] * len(v2) + f2; u, first, idx = np.unique(key.ravel(), return_index=True, return_inverse=True); src = f2.ravel()[first]; cw = np.repeat(way, 3)[first] * np.pi / 4; cm = np.repeat(mode, 3)[first]; p = v2[src]; r_ = p[:, 0] * np.cos(cw) + p[:, 2] * np.sin(cw); s_ = -p[:, 0] * np.sin(cw) + p[:, 2] * np.cos(cw)
    uv = np.stack([np.where(cm == 2, p[:, 1], r_), np.where(cm == 1, p[:, 1], s_)], 1); idx = idx.reshape(-1); n = len(src)
    line = np.c_[line, rad]; head = dict(sheet=code, points=n, triangles=len(idx) // 3, line=np.round(line, 4).tolist()); j = json.dumps(head).encode(); j += b' ' * (-(len(j) + 1) % 4) + b'\n'
    with open(f'assets/trees/{code}-trunk.bin', 'wb') as o: o.write(j); o.write((p * 16000).round().astype('<i2').tobytes()); o.write((uv * 16000).round().astype('<i2').tobytes()); o.write((n2[src] * 127).round().astype('i1').tobytes()); o.write((np.clip(c2[src], 0, 1) ** (1 / 2.2) * 255).round().astype('u1').tobytes()); o.write(idx.astype('<u2' if n < 65536 else '<u4').tobytes())
    print(code, 'points', n, 'triangles', len(idx) // 3, 'cut at', line[-1].round(3), 'foot', line[1].round(3), 'reach', np.abs(p).max(0).round(2))
for c in sys.argv[1:] or T: fit(c)
