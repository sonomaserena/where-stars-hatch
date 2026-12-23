"""What each part of Mrs. Birdsong is made of, found from the sculpt's own creases (the Angler's way), with gold stitches laid over the sculpt's soft ones.
parts(P) takes rig.fit's pieces and gives them back split by material; paint(P, Q) gives every point the sheet's colour, darker down between the strands."""
import numpy as np, trimesh
from scipy import sparse; import scipy.sparse.linalg; from scipy.spatial import cKDTree; from angler_colours import spread, whole, tidy, straighten, crease, capsule
SHEET = {'skin': [250, 187, 139], 'honey': [199, 143, 90], 'silver': [214, 190, 170], 'knit': [168, 113, 131], 'ribbing': [215, 171, 178], 'sage': [132, 114, 69], 'boots': [154, 99, 63], 'stitch': [222, 164, 60]}          # the swatches on her sheet; the silver as it reads on the drawn hair
DEEP = {'honey': [120, 70, 28], 'silver': [140, 112, 96], 'knit': [98, 56, 76], 'ribbing': [150, 104, 122]}

def bare(v):
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; return ((z > .30) & (x < .20) & (y > 1.16) & (y < 1.52) & (np.hypot(x, y - 1.395) > .06)) | ((z > .24) & (x < .27) & (y > 1.18) & (y < 1.46)) | ((z > .12) & (y < 1.22) & (y > 1.15) & (x < .30)) | ((z > .25) & (y > 1.45) & (y < 1.70) & (x < np.interp(y, [1.5, 1.55, 1.6, 1.7], [.25, .235, .185, .105])))
def roundness(v, sure, grad=False):
    """How far each point stands off the smooth round of her head, taken from the parts of the face that are certainly bare."""
    q = v / .4 - [0, 3.4, 0]; x, y, z = q.T; x = np.abs(x); M = np.c_[x * x, y * y, z * z, y * z, y, z, x * x * y, x * x * z, y * y * z, z * z * y, z ** 3, y ** 3, np.ones(len(q))]; k = sure.copy()
    for _ in range(4): c = np.linalg.lstsq(np.c_[M[k][:, 1:], ], -M[k][:, 0], rcond=None)[0]; e = M[:, 0] + M[:, 1:] @ c; k = sure & (np.abs(e) < 3 * np.abs(e[sure]).mean() + 1e-6)
    g = np.zeros_like(q); h = 1e-4
    def F(q): x, y, z = q.T; x = np.abs(x); return x * x + np.c_[y * y, z * z, y * z, y, z, x * x * y, x * x * z, y * y * z, z * z * y, z ** 3, y ** 3, np.ones(len(q))] @ c
    for i in range(3): d = np.zeros(3); d[i] = h; g[:, i] = (F(q + d) - F(q - d)) / (2 * h)
    n = np.linalg.norm(g, axis=1); off = .4 * F(q) / np.maximum(n, .3); return (off, g / n[:, None]) if grad else off
def head(v, f):
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; s = {}
    sure = bare(v); off = roundness(v, sure)
    ear = (x > .30) & (z > .045) & (z < .108) & (y > 1.255) & (y < 1.325) & (x < .43) | ((x > .30) & (x < .47) & (z > .05) & (z < .138) & (y > 1.235) & (y < 1.305)); low = (y < 1.125) & (np.hypot(x, z) < .2)
    s['skin'] = sure | ear | low | ((np.hypot(x, y - 1.395) < .05) & (z > .4)) | ((np.abs(off) < .005) & (z > .10) & (y > 1.14) & (y < 1.56) & (np.array(trimesh.Trimesh(v, f, process=False).vertex_normals) @ [0, 0, 1.] > -.2))
    curl = (x > .33) & (y < 1.27) & (y > 1.14) & (z > -.10) & (off > .025) & ~ear | ((z > .135) & (z < .30) & (x > .28) & (y > 1.14) & (y < 1.42) & (off > .010)); lock1, lock2 = np.interp(-z, [-.40, -.36, -.28, -.15, .02], [1.80, 1.72, 1.62, 1.57, 1.585]), np.interp(-z, [-.24, -.1, .02], [1.485, 1.43, 1.385])
    s['silver'] = ((np.abs(y - lock1) < .022) & (z > .04) & (z < .40) & (x > .16) & (off > .02)) | ((z > .30) & (x > .04) & (x < .15) & (y > 1.735) & (y < 1.79)) | ((np.abs(y - lock2) < .025) & (z > -.02) & (z < .20) & (x > .30) & (off > .02)) | ((y < 1.21) & (z < -.14) & (y > 1.14)) | ((y < 1.27) & (z < -.25)) | curl | ((z > .03) & (off > .014) & (y > np.maximum(lock2 - .04, 1.36)) & (y < lock1 + .025) & (x > .10))
    s['honey'] = ((x > .36) & (y > 1.52) & (z < -.12)) | ((y > 1.44) & (z < -.30)) | ((y > 1.72) & (z < .15)) | ((y > 1.52) & (y < 1.70) & (z < -.05) & (x > .28)) | ((y > 1.66) & (z < .10) & (x > .25))
    s['silver'] &= ~s['skin']; s['honey'] &= ~s['silver'] & ~s['skin']; return whole(f, spread(v, f, s, sharp=260.))
def body(v, f):
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; r = np.hypot(x, z); s = {}
    s['skin'] = x > .765; s['boots'] = y < .155; s['sage'] = (y > .215) & (y < .472); s['ribbing'] = ((np.abs(y - .545) < .03) & (x < .5) & (r > .25)) | ((x > .635) & (x < .69) & (np.hypot(y - .925, z + .012) > .085)) | ((y > 1.045) & (x < .28) & (r > .15)); s['knit'] = ((y > .63) & (y < .97) & (x < .45)) | ((x > .285) & (x < .585) & (y > .6)); lab = whole(f, spread(v, f, s))
    # the collar and cuffs end where the sculpt folds under them, all the way round
    wool = np.isin(lab, ['knit', 'ribbing']); r, a = np.hypot(x, z), np.arctan2(x, z); neck = wool & (x < .36) & (y > .93); lab[neck] = np.where(((y > 1.004 + .040 * np.sin(a) ** 2) & (r < .268)) | (y > 1.106), 'ribbing', 'knit')[neck]
    a = np.degrees(np.arctan2(y - .925, z + .012)); arm = wool & (x > .50) & (y > .6); lab[arm] = np.where(x > np.interp(a, [-180, -135, -90, -45, 0, 45, 90, 135, 180], [.604, .600, .605, .605, .615, .652, .660, .645, .604]), 'ribbing', 'knit')[arm]; return lab
def calm(v, f, lab):
    """Where the painted brows and smile were laid flat, the skin folded under itself in a few spots. Held at their edges, those spots relax until they lie open."""
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; skin = np.zeros(len(v), bool); skin[np.unique(f[lab == 'skin'])] = True; other = np.zeros(len(v), bool); other[np.unique(f[lab != 'skin'])] = True
    go = np.flatnonzero(skin & ~other & (z > .2) & (((x < .29) & (y > 1.50) & (y < 1.70)) | ((x < .15) & (y > 1.255) & (y < 1.345)) | ((x < .11) & (y > 1.33) & (y < 1.52) & (np.hypot(x, y - 1.392) > .046)))); e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr(); A.data[:] = 1; L = (sparse.eye(len(v)) - sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A).tocsr()[go].tocsc()
    keep = bare(v) & ~np.isin(np.arange(len(v)), go); rest = np.setdiff1d(np.arange(len(v)), go); solve = sparse.linalg.splu(L[:, go].tocsc()).solve; q = v.copy(); q[go] = solve(-(L[:, rest] @ v[rest])); want = solve(-(L[:, rest] @ roundness(v, keep)[rest]))          # spread evenly first, then lifted onto the round of her face
    for _ in range(4): off, n = roundness(q, keep, True); q[go] += n[go] * (want - off[go])[:, None]
    return q
def folds(v, f, box=(.27, 1.25, 1.66)):          # how many of the face's triangles look the wrong way
    c = v[f].mean(1); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); m = (np.abs(c[:, 0]) < box[0]) & (c[:, 1] > box[1]) & (c[:, 1] < box[2]) & (c[:, 2] > .3); return m & (n[:, 2] < 0)

def lines(g):
    """Where the sheet sews: two rows down the outside of each trouser leg, round its cuff, down the side of each boot and round above the sole."""
    def drop(o, d): loc, i, t = g.ray.intersects_location(np.asarray(o, float), np.asarray(d, float), multiple_hits=False); k = np.argsort(i); return loc[k], g.face_normals[t[k]]
    L = []
    for s in (1, -1):
        for z0, z1 in ((.140, .115), (-.085, -.070)): y = np.linspace(.462, .232, 60); L.append((*drop(np.c_[np.full(60, s * .8), y, np.linspace(z0, z1, 60)], np.tile([-s, 0, 0.], (60, 1))), .032, .020))
        for z in (.046, -.040): y = np.linspace(.160, .070, 30); L.append((*drop(np.c_[np.full(30, s * .8), y, np.full(30, z)], np.tile([-s, 0, 0.], (30, 1))), .022, .014))
        a = np.radians(np.arange(0, 361, 4.)); d = -np.c_[np.sin(a), 0 * a, np.cos(a)]
        for y, cz, size, gap in ((.212, -.02, .030, .019), (.056, .02, .024, .016)): o = np.c_[np.full(len(a), s * .215), np.full(len(a), y), np.full(len(a), cz)] - d * .30; o[:, 0] = np.where(s * o[:, 0] < .012, s * .012, o[:, 0]); p, n = drop(o, d); near = np.abs(p[:, 0] - s * .215) < .21; L.append((p[near], n[near], size, gap))
    return L
def sew(g):
    out = []
    for p, n, size, gap in lines(g):
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        for q in np.split(np.arange(len(p)), np.flatnonzero(np.diff(run) > .05) + 1):
            if len(q) < 3: continue
            s = run[q] - run[q[0]]; k = max(1, int(round((s[-1] + gap) / (size + gap)))); st = (s[-1] + gap) / k; at = lambda u: np.array([np.interp(u, s, p[q, c]) for c in range(3)])
            for i in range(k): out.append(capsule(at(i * st), at(i * st + st - gap), n[q][np.abs(s - (i + .5) * st).argmin()], r=.0068, n=5, k=4))
    return trimesh.util.concatenate(out), len(out)
def parts(P):
    out = {}
    for piece, sort in (('Head', head), ('Body', body)):
        v, f, j, w = P[piece]; lab = tidy(f, sort(v, f), len(v)); a = v
        if piece == 'Head': v = calm(v, f, lab)
        v = straighten(v, f, lab)
        for k in np.unique(lab): u, q = np.unique(f[lab == k], return_inverse=True); out[f'{piece} {k}'] = (v[u], q.reshape(-1, 3), j[u], w[u])
        if piece == 'Body':
            g = trimesh.Trimesh(v, f, process=False); s, n = sew(g); p = np.array(s.vertices); near, _, t = trimesh.proximity.closest_point(g, p); b = np.clip(trimesh.triangles.points_to_barycentric(g.triangles[t], near), 0, 1); W = np.zeros((len(p), j.max() + 1)); [np.add.at(W, (np.arange(len(p))[:, None], j[f[t, c]]), w[f[t, c]] * b[:, c:c + 1]) for c in range(3)]
            k = np.argsort(-W, 1)[:, :4]; x = np.take_along_axis(W, k, 1); out['Body stitch'] = (p, np.array(s.faces), k, x / x.sum(1, keepdims=True)); print(n, 'stitches')
    return out
def paint(P, Q):
    out = {}; hs = {k: (cKDTree(P[k][0]), crease(P[k][0], P[k][1])) for k in ('Head', 'Body')}
    for name, q in Q.items():
        kind = name.split()[1]; c = np.tile(np.array(SHEET[kind], float), (len(q[0]), 1))
        if kind in DEEP: t, h = hs[name.split()[0]]; h = h[t.query(q[0])[1]]; a, b = np.percentile(h, [5, 55]); m = 1 - np.clip((h - a) / (b - a), 0, 1); c += (np.array(DEEP[kind], float) - c) * (m * m * (3 - 2 * m) * .85)[:, None]
        out[name] = c
    return out
