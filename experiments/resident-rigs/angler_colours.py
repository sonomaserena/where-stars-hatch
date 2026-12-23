"""What each part of the Angler is made of, found from the sculpt's own creases, with new buttons and gold stitches laid over the sculpt's soft ones.
parts(P) takes rig.fit's pieces and gives them back split by material: {name: (vertices, faces, joints, weights)} and the sheet's colour for each."""
import numpy as np, trimesh
from scipy import sparse; from scipy.sparse.csgraph import dijkstra; from scipy.spatial import cKDTree
SHEET = {'skin': [196, 123, 72], 'curls': [106, 56, 25], 'straw': [236, 196, 136], 'ribbon': [66, 100, 90], 'sweater': [200, 180, 123], 'coat': [107, 88, 42], 'trousers': [107, 64, 37], 'shoe': [204, 126, 42], 'button': [228, 136, 44], 'holes': [96, 52, 18], 'stitch': [222, 164, 60]}          # read off the turnaround's front view; its swatches are a shade darker

def spread(v, f, seeds, sharp=60., skip=.04):
    """Each named patch grows over the surface; crossing into a crease costs a lot, so patches meet in the creases."""
    n = np.array(trimesh.Trimesh(v, f, process=False).vertex_normals); e = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); d = v[e[:, 1]] - v[e[:, 0]]; l = np.linalg.norm(d, axis=1) + 1e-9
    dent = np.maximum(0, -np.einsum('ij,ij->i', n[e[:, 1]] - n[e[:, 0]], d) / l - skip); g = sparse.coo_matrix((l * (1 + sharp * dent), (e[:, 0], e[:, 1])), (len(v), len(v))).tocsr()
    names = list(seeds); s = np.concatenate([np.flatnonzero(seeds[k]) for k in names]); who = np.concatenate([np.full(int(seeds[k].sum()), i) for i, k in enumerate(names)])
    for k in names: assert seeds[k].any(), f'no seeds for {k}'
    _, _, src = dijkstra(g, directed=False, indices=s, min_only=True, return_predecessors=True); lab = np.full(len(v), -1); lab[s] = who; ok = src >= 0; lab[ok] = lab[src[ok]]; return np.array(names)[lab]

def tidy(f, lab, n):          # a face goes with most of its corners, then with most of its neighbours
    names, q = np.unique(lab, return_inverse=True); t = q[f]; face = np.where(t[:, 1] == t[:, 2], t[:, 1], t[:, 0]); return names[face]

def whole(f, lab, least=.12):          # each point goes with most of its neighbours, then a scrap cut off from the rest of its kind joins whatever surrounds it
    names, q = np.unique(lab, return_inverse=True); e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); near = sparse.coo_matrix((np.ones(len(e)), e.T), (len(q), len(q))).tocsr(); near = near + near.T + sparse.eye(len(q)) * 1.5
    for _ in range(5): q = np.asarray(near @ np.eye(len(names))[q]).argmax(1)
    lab = names[q]
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); lab = lab.astype('U10')
    for _ in range(3):
        same = e[lab[e[:, 0]] == lab[e[:, 1]]]; c = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(same)), same.T), (len(lab), len(lab))))[1]; size = np.bincount(c); big = {k: size[np.unique(c[lab == k])].max() for k in np.unique(lab)}; edge = e[lab[e[:, 0]] != lab[e[:, 1]]]; edge = np.vstack([edge, edge[:, ::-1]]); o = np.argsort(c[edge[:, 0]]); edge = edge[o]; ids, st = np.unique(c[edge[:, 0]], return_index=True)
        for i, q in zip(ids, np.split(edge, st[1:])):
            if size[i] < least * big[lab[q[0, 0]]]: k, m = np.unique(lab[q[:, 1]], return_counts=True); lab[c == i] = k[m.argmax()]
    return lab

def straighten(v, f, face, rounds=25, most=.011):
    """Seams between two materials follow the triangles' corners, so they come out toothed. This slides the points along the seam into a smooth line, on the surface they were on."""
    e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); who = np.unique(face, return_inverse=True)[1]; who = np.tile(who, 3); key = e[:, 0].astype(np.int64) * len(v) + e[:, 1]; o = np.argsort(key, kind='stable'); same = key[o][1:] == key[o][:-1]; seam = same & (who[o][1:] != who[o][:-1]); s = e[o][1:][seam]
    line = sparse.coo_matrix((np.ones(2 * len(s)), (np.r_[s[:, 0], s[:, 1]], np.r_[s[:, 1], s[:, 0]])), (len(v),) * 2).tocsr(); deg = np.asarray(line.sum(1)).ravel(); on = np.flatnonzero(deg == 2); q = v.copy()
    for _ in range(rounds): q[on] += .5 * ((line @ q)[on] / 2 - q[on])
    d = q - v; far = np.linalg.norm(d, axis=1); d *= np.minimum(1, most / np.maximum(far, 1e-9))[:, None]
    ring = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr(); ring.data[:] = 1; n = np.asarray(ring.sum(1)).ravel(); fixed = deg > 0; d0 = d.copy()
    for _ in range(4): d = (ring @ d) / n[:, None]; d[fixed] = d0[fixed]          # the points around them give a little too
    go = np.flatnonzero(np.linalg.norm(d, axis=1) > 1e-5); out = v.copy(); out[go] = trimesh.proximity.closest_point(trimesh.Trimesh(v, f, process=False), v[go] + d[go])[0]; return out

def crease(v, f, rounds=60):          # 0 on top of a strand, 1 down between two of them
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr(); A.data[:] = 1; D = sparse.diags(1 / np.asarray(A.sum(1)).ravel()); A = D @ A; q = v.copy()
    for _ in range(rounds): q = .5 * q + .5 * (A @ q)
    n = np.array(trimesh.Trimesh(q, f, process=False).vertex_normals); h = np.einsum('ij,ij->i', v - q, n); h = .5 * h + .5 * (A @ h); return h
def rough(v, f, fine=25, wide=40):          # each point's relief, and how strong the relief is round about it
    h = crease(v, f, fine); e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr(); A.data[:] = 1; A = sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A; q = h * h
    for _ in range(wide): q = A @ q
    return h, np.sqrt(q)
DEEP = {'straw': [138, 86, 36], 'curls': [44, 20, 8], 'sweater': [128, 108, 62]}          # what each yarn darkens to between its strands
def paint(P, Q):
    """The colour of every point: the sheet's, going darker down in the braid, the cables and between the curls."""
    out = {}; hs = {k: (cKDTree(P[k][0]), crease(P[k][0], P[k][1]), rough(P[k][0], P[k][1], 14)) for k in ('Head', 'Body')}
    for name, q in Q.items():
        kind = name.split()[1]; c = np.tile(np.array(SHEET[kind], float), (len(q[0]), 1))
        if kind in DEEP: t, h, (g, much) = hs[name.split()[0]]; i = t.query(q[0])[1]; h = g[i] / much[i] if kind == 'straw' else h[i]; a, b = np.percentile(h, [5, 50 if kind == 'straw' else 55]); m = 1 - np.clip((h - a) / (b - a), 0, 1); c += (np.array(DEEP[kind], float) - c) * (m * m * (3 - 2 * m) * .85)[:, None]
        out[name] = c
    return out

def head(v, f):
    x, y, z = v.T; N = np.array([0, .8796, -.4757]); p = v - [0, 1.41, -.005]; a = p @ N; Z = p @ np.cross([1., 0, 0], N); r = np.hypot(x, Z); back = np.abs(np.degrees(np.arctan2(x, -Z))); brim = np.interp(r, [.30, .48], [.125, .0])
    low = np.abs(x) < .21; s = {}
    s['ribbon'] = ((a > .16) & (a < .20) & (r > .28) & (r < .42) & (back > 24)) | (low & (z < -.40) & (y < 1.07)) | (low & (Z < -.2) & (a > brim + .035) & (a < .20) & (r > .335))
    s['straw'] = (a > .26) | ((r > .44) & ~(low & (Z < 0)) & (a > -.05)) | (low & (Z < 0) & (r > .44) & (r < .47) & (a < .01) & (a > -.045)) | ((back < 80) & (r > .345) & (r < .47) & (np.abs(a - brim - .0004 * back) < .013))
    ear = (np.abs(np.abs(x) - .37) < .05) & (np.abs(z - .073) < .022) & (np.abs(y - 1.31) < .03)
    s['ribbon'] &= ~s['straw']; side = np.degrees(np.arctan2(np.abs(x), Z))
    s['skin'] = ((z > .24) & (np.abs(x) < .23) & (y > 1.18) & (y < 1.50)) | ear | ((y < 1.10) & (np.hypot(x, z - .05) < .1)) | ((z > .07) & (y < 1.26)) | ((z > .0) & (y < 1.13)) | ((z > .2) & (np.abs(x) < .27) & (y > 1.2) & (y < 1.613 - 1.7 * x * x))
    s['curls'] = (r < .43) & (a < .02) & (a > -.24) & (np.degrees(np.arctan2(np.abs(x), Z)) > 78) & ~ear & ((z < -.02) | (y > 1.36)) & ~(low & (r > .40)) & ~s['skin']
    s['curls'] |= ((side <= 45) & (a > .045) & (a < .070) & (r > .375) & (r < .412)) | ((side > 30) & (side <= 80) & (a > .0) & (a < .055) & (r > .385) & (r < .418)) | ((side > 14) & (side <= 52) & (a > .02) & (a < .068) & (r > .372) & (r < .418)); s['curls'] &= ~s['skin']
    for at in ((.322, 1.432, .222), (.340, 1.388, .208), (.349, 1.242, .040), (.312, 1.218, .040)):          # single curls at the temple and below the ear, each its own lump
        q = np.linalg.norm(np.c_[np.abs(x), y, z] - at, axis=1); s['curls'] |= q < .016; s['skin'] &= q >= .022
    lab = spread(v, f, s); az = np.degrees(np.arctan2(x, -Z)); wall = (a > .16) & (a < .19) & (r > .28) & (r < .42) & (back > 24); at = np.arange(-180, 181, 6); W = np.array([np.median(r[wall & (np.abs(az - t) < 5)]) if (wall & (np.abs(az - t) < 5)).any() else np.nan for t in at]); ok = ~np.isnan(W); W = np.interp(az, at[ok], W[ok])
    band = (back > 26) & (a > .117) & (a < .20) & (np.abs(r - W) < .016); lab[band] = 'ribbon'; lab[(back > 26) & (lab == 'ribbon') & (a > 0) & (a < .16) & (r > W + .016)] = 'straw'          # the ribbon stands up like a wall and the brim runs out from its foot
    lab[(back < 34) & (lab == 'ribbon') & (a < .098) & (rough(v, f)[1] < .0043)] = 'straw'          # its tails are smooth, the straw they lie on isn't
    return whole(f, lab)

def body(v, f):
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; rr = np.hypot(y - .967, z - .092); s = {}
    s['skin'] = (x > .73) | ((x > .684) & (rr < .074)); s['coat'] = ((x > .24) & (y > .62) & (x < .64)) | ((x > .650) & (x < .672) & (rr > .078)) | ((z < -.05) & (y > .62) & (x < .5))
    s['sweater'] = (x < .07) & (z > .15) & (y > .66); s['shoe'] = y < .075; s['trousers'] = (y > .20) & (y < .54); lab = spread(v, f, s); lab[(x > .681) & (rr < .1)] = 'skin'
    lab[(lab == 'sweater') & (x > .055) & (y < 1.075) & (rough(v, f)[1] > np.where((x > .078) & (y < .985), .0050, .0062))] = 'coat'; return whole(f, lab)          # the coat's turned-back edges are smooth where the knit isn't

def capsule(a, b, up, r=.0068, flat=.75, n=6):          # one stitch: a short thread, flattened, its ends diving into the cloth
    a, b = np.asarray(a, float), np.asarray(b, float); t = (b - a) / np.linalg.norm(b - a); side = np.cross(up, t); side /= np.linalg.norm(side); up = np.cross(t, side); V = []; k = 7
    for i in range(k):
        u = i / (k - 1); h = np.sqrt(max(0, 1 - (2 * u - 1) ** 6)) * r + 1e-5; c = a + (b - a) * u + up * (.35 * r - 1.1 * r * (2 * u - 1) ** 4)
        V += [c + side * h * np.cos(q) + up * h * flat * np.sin(q) for q in np.arange(n) * 2 * np.pi / n]
    F = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + j] for i in range(k - 1) for j in range(n)] + [[i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(k - 1) for j in range(n)] + [[0, j + 1, j] for j in range(1, n - 1)] + [[(k - 1) * n, (k - 1) * n + j, (k - 1) * n + j + 1] for j in range(1, n - 1)]
    g = trimesh.Trimesh(np.array(V), np.array(F), process=False); g.fix_normals(); return g

def disc(at, out, R=.0465, thick=.016):          # a round button: raised rim, dished middle, four holes
    prof = [(0, -.012), (R * .96, -.012), (R, 0), (R, thick * .7), (R * .93, thick), (R * .82, thick), (R * .72, thick * .62), (0, thick * .62)]; n = 40; ang = np.arange(n) * 2 * np.pi / n; V = [[0, 0, prof[0][1]]]; rings = prof[1:-1]
    for r_, h in rings: V += [[r_ * np.cos(q), r_ * np.sin(q), h] for q in ang]
    V.append([0, 0, prof[-1][1]]); F = [[0, 1 + (j + 1) % n, 1 + j] for j in range(n)]
    for i in range(len(rings) - 1): F += [[1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + j] for j in range(n)] + [[1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j] for j in range(n)]
    e = 1 + (len(rings) - 1) * n; F += [[e + j, e + (j + 1) % n, len(V) - 1] for j in range(n)]; b = trimesh.Trimesh(V, F, process=False); b.fix_normals()
    dots = []
    for sx in (-1, 1):
        for sy in (-1, 1): q = trimesh.creation.icosphere(1, .0062); q.apply_scale([1, 1, .35]); q.apply_translation([sx * .0115, sy * .0115, thick * .62]); dots.append(q)
    d = trimesh.util.concatenate(dots); z = np.asarray(out, float) / np.linalg.norm(out); u = np.cross([0, 1, 0], z); u /= np.linalg.norm(u); M = np.eye(4); M[:3, :3] = np.c_[u, np.cross(z, u), z]; M[:3, 3] = at; b.apply_transform(M); d.apply_transform(M); return b, d

def lines(v, f):
    """Where the sheet sews: along the hem, up both front edges, round the pockets, round the cuffs. Each is a row of points on the cloth, and which way is out."""
    g = trimesh.Trimesh(v, f, process=False); n = np.array(g.vertex_normals); ray = g.ray
    def drop(o, d): loc, _, t = ray.intersects_location(np.asarray(o, float), np.asarray(d, float), multiple_hits=False); k = np.argsort(_); return loc[k], g.face_normals[t[k]]
    L = []; th = np.radians(np.arange(28, 332.1, 1.)); o = np.c_[1.2 * np.sin(th), np.full(len(th), .519), 1.2 * np.cos(th)]; L.append(('hem', *drop(o, -np.c_[np.sin(th), 0 * th, np.cos(th)])))
    yy = np.linspace(.535, .90, 90)
    for s in (1, -1):
        ed = np.array([v[(np.abs(v[:, 1] - y) < .012) & (v[:, 0] * s > 0) & (v[:, 2] > .12)][:, 0].__mul__(s).min() for y in yy]); ed = np.convolve(np.pad(ed, 6, 'edge'), np.ones(13) / 13, 'valid'); x = s * (ed + .044); keep = (yy < .60) | (yy > .74) if s < 0 else np.ones(90, bool); L.append(('front', *drop(np.c_[x, yy, np.full(90, 1.)][keep], np.tile([0, 0, -1.], (keep.sum(), 1)))))
    for s in (1, -1):          # round shoulders on the pocket's pouch, then straight across under its flap
        cx, top, half, deep = PO; q = np.linspace(-1, 1, 80); u = np.r_[[(-1, t) for t in np.linspace(0, .45, 14)], [(np.cos(a), .45 + .55 * np.sin(a)) for a in np.linspace(np.pi, 0, 46)], [(1, t) for t in np.linspace(.45, 0, 14)]]; o = np.c_[s * (cx + half * u[:, 0]), top - deep * u[:, 1], np.full(len(u), 1.)]; L.append(('pocket', *drop(o, np.tile([0, 0, -1.], (len(o), 1)))))
    for s in (1, -1):
        a = np.radians(np.arange(0, 360, 6)); o = np.c_[np.full(60, s * .632), .967 + .5 * np.cos(a), .09 + .5 * np.sin(a)]; L.append(('cuff', *drop(o, -np.c_[0 * a, np.cos(a), np.sin(a)])))
    return L
PO = (.257, .672, .073, .107)          # the pocket's stitch line: middle, top, half its width, depth

def sew(v, f):
    out = []
    for name, p, n in lines(v, f):
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; stop = np.flatnonzero(np.diff(run) > .06); parts = np.split(np.arange(len(p)), stop + 1); size, gap = (.034, .021) if name != 'pocket' else (.022, .014)
        for q in parts:
            if len(q) < 3: continue
            s = run[q] - run[q[0]]; k = max(1, int(round((s[-1] + gap) / (size + gap)))); st = (s[-1] + gap) / k
            for i in range(k):
                a, b = i * st, i * st + st - gap; at = lambda u: np.array([np.interp(u, s, p[q, c]) for c in range(3)]); m = n[q][np.abs(s - (a + b) / 2).argmin()]; out.append(capsule(at(a), at(b), m))
    return trimesh.util.concatenate(out), len(out)

def cuffs(P, v, j, w, much):
    """The rolled cuff is its own ring on the body, just past the end of the sleeve. Both follow the forearm here, or the sleeve parts from its cuff when the wrist bends."""
    a, _, b, c = P['Cardigan']; full = np.zeros((len(v), max(j.max(), b.max()) + 1)); [np.add.at(full, (np.arange(len(v)), j[:, k]), w[:, k]) for k in range(4)]
    for s in (1, -1):
        m = (s * a[:, 0] > .56) & (s * a[:, 0] < .60); arm = np.bincount(b[m].ravel(), c[m].ravel()).argmax(); k = (np.clip((s * v[:, 0] - .57) / .04, 0, 1) * much)[:, None]; one = np.zeros(full.shape[1]); one[arm] = 1; full = full * (1 - k) + one * k
    q = np.argsort(-full, 1)[:, :4]; x = np.take_along_axis(full, q, 1); return q, x / x.sum(1, keepdims=True)

def parts(P):
    out = {}; P = dict(P); v, f, j, w = P['Cardigan']; bare = P; P['Cardigan'] = (v, f, *cuffs(bare, v, j, w, 1))
    for piece, sort in (('Head', head), ('Body', body)):
        v, f, j, w = P[piece]; lab = tidy(f, sort(v, f), len(v)); v = straighten(v, f, lab)
        if piece == 'Body':          # fading to nothing where the lining meets the hand, so the two never tear apart
            hand = np.unique(f[lab == 'skin']); hand = hand[np.abs(v[hand, 0]) > .6]; k = np.clip(cKDTree(v[hand]).query(v)[0] / .022, 0, 1); k[hand] = 0; j, w = cuffs(bare, v, j, w, k)
        for k in np.unique(lab): u, q = np.unique(f[lab == k], return_inverse=True); out[f'{piece} {k}'] = (v[u], q.reshape(-1, 3), j[u], w[u])
    v, f, j, w = P['Cardigan']; out['Cardigan coat'] = P['Cardigan']; cloth = trimesh.Trimesh(v, f, process=False)
    def spot(p):          # how the cloth moves at any point on it, not just at its corners
        near, _, t = trimesh.proximity.closest_point(cloth, p); b = np.clip(trimesh.triangles.points_to_barycentric(cloth.triangles[t], near), 0, 1); W = np.zeros((len(p), j.max() + 1)); [np.add.at(W, (np.arange(len(p))[:, None], j[f[t, c]]), w[f[t, c]] * b[:, c:c + 1]) for c in range(3)]
        k = np.argsort(-W, 1)[:, :4]; x = np.take_along_axis(W, k, 1); return k, x / x.sum(1, keepdims=True)
    on = lambda g: (np.array(g.vertices), np.array(g.faces), *spot(np.array(g.vertices)))
    s, k = sew(v, f); out['Cardigan stitch'] = on(s); B, D = [], []; g = trimesh.Trimesh(v, f, process=False)
    for x, y in BUTTONS:
        near = np.flatnonzero((np.hypot(v[:, 0] - x, v[:, 1] - y) < .030) & (v[:, 2] > .1)); ring = np.flatnonzero((np.abs(np.hypot(v[:, 0] - x, v[:, 1] - y) - .062) < .008) & (v[:, 2] > .1)); n = np.linalg.svd(v[ring] - v[ring].mean(0))[2][2]; n = n * np.sign(n[2]); thick_ = .016; h = ((v[near] - v[ring].mean(0)) @ n).max(); b, d = disc(np.array([x, y, v[ring, 2].mean()]) + n * (h - thick_ * .62 + .0055), n); B.append(b); D.append(d)
        for q, name in ((b, 'button'), (d, 'holes')):          # a button is hard: the whole of it follows one spot of cloth
            a, c_ = spot(np.array([[x, y, v[ring, 2].mean()]])); e = (np.array(q.vertices), np.array(q.faces), np.tile(a, (len(q.vertices), 1)), np.tile(c_, (len(q.vertices), 1))); a = out.get('Cardigan ' + name); out['Cardigan ' + name] = e if a is None else tuple(np.vstack([a[c], e[c] + (len(a[0]) if c == 1 else 0)]) for c in range(4))
    full = np.zeros((len(v), j.max() + 1)); [np.add.at(full, (np.arange(len(v)), j[:, c]), w[:, c]) for c in range(4)]
    for x, y in BUTTONS:          # and the cloth under it is held flat by the thread, so nothing pushes up through it
        d = np.hypot(v[:, 0] - x, v[:, 1] - y); m = np.where(v[:, 2] > .1, 1 - np.clip((d - .054) / .03, 0, 1), 0)[:, None]; a, c_ = spot(np.array([[x, y, v[(d < .03) & (v[:, 2] > .1), 2].mean()]])); one = np.zeros(full.shape[1]); np.add.at(one, a[0], c_[0]); full = full * (1 - m) + one * m
    q = np.argsort(-full, 1)[:, :4]; x_ = np.take_along_axis(full, q, 1); out['Cardigan coat'] = (v, f, q, x_ / x_.sum(1, keepdims=True))
    print(k, 'stitches,', len(BUTTONS), 'buttons'); return out
BUTTONS = [(.119, .867), (.150, .708)]
