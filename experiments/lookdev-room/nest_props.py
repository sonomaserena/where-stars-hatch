"""Ready the Nest's four sculpts for the room. Meshy's shapes are kept. Its skins had a weave printed over everything, so the
colour is taken from them, smoothed, and the room's own cloths go on top. What's added here: a plank the sculpt left half out of
the chair, real yarn stitches where the printed ones were, and loose wool on the shoes. The files come out at their true size,
standing on zero and facing +z, each with its colour at every point and two sets of coordinates (0 for a painted picture, 1 for cloth).
    pip install trimesh networkx scipy rtree pillow && python3 experiments/lookdev-room/nest_props.py"""
import json, struct, glob, io
import numpy as np, trimesh
from PIL import Image, ImageFilter
from scipy import sparse
R = np.random.default_rng(7); lin = lambda c: (np.asarray(c, float) / 255) ** 2.2; unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
SCULPT = {json.load(open(t))['prop']: t.replace('task.json', 'model.glb') for t in glob.glob('assets/nest/meshy/*/task.json')}

def load(name, blur=0):
    m = trimesh.load(SCULPT[name], force='mesh', process=False); pic = m.visual.material.baseColorTexture.convert('RGB'); return m.vertices.copy(), m.faces.copy(), m.visual.uv.copy(), pic.filter(ImageFilter.GaussianBlur(blur)) if blur else pic
def welded(v):      # the same point can appear several times, once for every scrap of Meshy's layout
    _, first, back = np.unique(np.round(v * 1e5).astype(int), axis=0, return_index=True, return_inverse=True); return first, back.ravel()
def pick(pic, uv): a = np.asarray(pic); h, w = a.shape[:2]; return lin(a[np.clip(((1 - uv[:, 1] % 1) * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)])
def smooth(val, ok, f, n, times):      # let colour spread along the surface, never across a gap. ok: which points to believe
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A = ((A + A.T) > 0).astype(float) + sparse.identity(n); w = ok.astype(float); c = val * w[:, None]
    for _ in range(times): c, w = A @ c, A @ w; s = np.maximum(w, 1e-9).max(); c, w = c / s, w / s
    return c / np.maximum(w, 1e-12)[:, None]
def crease(v, f, sharp=0.55):      # soft over round felt, crisp at a plank's edge
    first, back = welded(v); g = back[f]; n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); d = unit(n); near = [[] for _ in first]
    for i, t in enumerate(g):
        for k in t: near[k].append(i)
    out = np.zeros((len(f), 3, 3))
    for i, t in enumerate(g):
        for k in range(3): a = np.array(near[t[k]]); out[i, k] = n[a[d[a] @ d[i] > sharp]].sum(0)
    return unit(out)
def boxed(v, f, nor, along=None):      # cloth laid on from the nearest side. along: the way each triangle's grain runs
    p = v[f]; m = np.abs(nor.sum(1)); ax = np.argmax(m, 1); uv = np.zeros((len(f), 3, 2))
    for i in range(len(f)):
        a = np.eye(3)[along[i]] if along is not None and along[i] != ax[i] else np.eye(3)[1 if ax[i] != 1 else 2]; n = np.eye(3)[ax[i]]; uv[i] = np.stack([p[i] @ a, p[i] @ np.cross(a, n)], -1)
    return uv
def pack(f, v, nor, uv0, uv1, col):      # one point for each different corner
    a = np.concatenate([v[f], nor, uv0, uv1, col], -1).reshape(-1, 13).astype('f4'); u, idx = np.unique(np.round(a, 4), axis=0, return_inverse=True); return u, idx.ravel().astype('u4')

def tubes(paths, wide, colour, sides=6):      # yarn: a row of points becomes a round strand, tapered at both ends
    P, F, N, C = [], [], [], []; n0 = 0
    for pts, out, c in zip(paths, wide[1], colour):
        k = len(pts); d = unit(np.gradient(pts, axis=0)); s = unit(np.cross(d, out)); u = np.cross(s, d); t = np.linspace(-1, 1, k); r = wide[0] * np.sqrt(np.maximum(1 - np.abs(t) ** 4, 0.02))
        for i in range(sides): a = i / sides * 2 * np.pi; o = s * np.cos(a) + u * np.sin(a); P.append(pts + o * r[:, None]); N.append(o); C.append(np.tile(c, (k, 1)))
        for i in range(sides):
            for j in range(k - 1): a, b = n0 + i * k + j, n0 + (i + 1) % sides * k + j; F += [[a, a + 1, b], [b, a + 1, b + 1]]
        n0 += k * sides
    P, F, N, C = np.vstack(P), np.array(F), np.vstack(N), np.vstack(C); flip = (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * N[F[:, 0]]).sum(1) < 0; F[flip] = F[flip][:, ::-1]; return P, F, N[F], C
def save(name, parts, pics={}):
    J = {'asset': {'version': '2.0', 'generator': 'nest_props.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'buffers': []}; blob = bytearray()
    def view(b, target=None): 
        while len(blob) % 4: blob.append(0)
        J['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), **({'target': target} if target else {})}); blob.extend(b); return len(J['bufferViews']) - 1
    def acc(a, kind, comp, target, **k): J['accessors'].append({'bufferView': view(a.tobytes(), target), 'componentType': comp, 'count': len(a), 'type': kind, **k}); return len(J['accessors']) - 1
    tris = 0
    for part, (u, idx) in parts.items():
        at = {'POSITION': acc(u[:, :3], 'VEC3', 5126, 34962, min=u[:, :3].min(0).tolist(), max=u[:, :3].max(0).tolist()), 'NORMAL': acc(u[:, 3:6], 'VEC3', 5126, 34962), 'TEXCOORD_0': acc(u[:, 6:8], 'VEC2', 5126, 34962), 'TEXCOORD_1': acc(u[:, 8:10], 'VEC2', 5126, 34962)}
        c = np.concatenate([np.clip(u[:, 10:13], 0, 1), np.ones((len(u), 1))], 1); at['COLOR_0'] = acc((c * 65535).astype('u2'), 'VEC4', 5123, 34962, normalized=True)
        i = acc(idx.astype('u2'), 'SCALAR', 5123, 34963) if len(u) < 65535 else acc(idx, 'SCALAR', 5125, 34963); mat = {'name': part, 'pbrMetallicRoughness': {'metallicFactor': 0}}
        if part in pics: J.setdefault('images', []).append({'bufferView': view(pics[part]), 'mimeType': 'image/jpeg'}); J.setdefault('textures', []).append({'source': len(J['images']) - 1}); mat['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(J['textures']) - 1}
        J['materials'].append(mat); J['meshes'].append({'name': part, 'primitives': [{'attributes': at, 'indices': i, 'material': len(J['materials']) - 1}]}); J['nodes'].append({'name': part, 'mesh': len(J['meshes']) - 1}); J['scenes'][0]['nodes'].append(len(J['nodes']) - 1); tris += len(idx) // 3
    while len(blob) % 4: blob.append(0)
    J['buffers'] = [{'byteLength': len(blob)}]; j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    b = struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob); open(f'assets/nest/{name}.glb', 'wb').write(b); allp = np.vstack([u[:, :3] for u, _ in parts.values()]); print(name, tris, 'triangles,', round(len(b) / 1e6, 2), 'MB', allp.min(0).round(2), allp.max(0).round(2))

def shoe(name, turn, size, cloth, out, hairs, stitch):
    v, f, uv, pic = load(name); first, back = welded(v); g = back[f]; n = len(first)
    # where the printed stitches are: cream spots, gathered into one place each
    pts, tri = trimesh.sample.sample_surface(trimesh.Trimesh(v, f, process=False), 60000, seed=3); b = trimesh.triangles.points_to_barycentric(v[f[tri]], pts); c = pick(pic, (uv[f[tri]] * b[:, :, None]).sum(1)); light = c @ [.2, .7, .1]
    place = lambda p: (p @ np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]).T if turn else p) * size
    cream = light > stitch[0]; where = place(pts[cream]); foot = place(v)[:, 1].min(); where = where[where[:, 1] - foot < stitch[1]]
    # colour: what's left when the stitches are taken away, smoothed until the weave is gone but the dark inside stays
    vc = pick(pic.filter(ImageFilter.GaussianBlur(14)), uv); raw = np.zeros((n, 3)); np.add.at(raw, back, vc); raw /= np.bincount(back, minlength=n)[:, None]; col = smooth(raw, raw @ [.2, .7, .1] < stitch[0] * 0.75, g, n, 7); lum = col @ [.2, .7, .1]; k = np.clip(lum / np.percentile(lum, 70), 0.30, 1.12)[:, None]; col = lin(cloth) * k
    v = place(v); v[:, 1] -= foot; v[:, [0, 2]] -= (v[:, [0, 2]].min(0) + v[:, [0, 2]].max(0)) / 2; mv = place(trimesh.load(SCULPT[name], force='mesh', process=False).vertices); shift = v[0] - mv[0]; where = where + shift
    nor = crease(v, f, 0.2); uv1 = boxed(v, f, nor); parts = {'Felt': pack(f, v, nor, uv1, uv1, col[g])}
    surf = trimesh.Trimesh(v[first], g, process=False); line = max(surf.section([0, 1, 0], [0, np.median(where[:, 1]), 0]).discrete, key=lambda q: np.linalg.norm(np.diff(q, axis=0), axis=1).sum()); far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    count = round(far[-1] / stitch[2]); spot = lambda at: np.stack([np.interp(at % far[-1], far, line[:, k]) for k in range(3)], -1); paths, outs = [], []
    for i in range(count):      # evenly along the line the painted ones follow, each a little uneven like hand sewing
        s = np.linspace(-1, 1, 7); at = (i + 0.10 * (R.random() - 0.5)) * far[-1] / count; q = spot(at + s * stitch[3]); q = q[0] + (q[-1] - q[0]) * ((s + 1) / 2)[:, None] * 0.6 + (q - q[0]) * 0.4; d = unit(q[-1] - q[0]); o = np.array([d[2], 0, -d[0]]); o = o if o @ q[3] > 0 else -o
        q[:, 1] += s * 0.10 * stitch[3] * (R.random() - 0.5) * 2; paths.append(q + o * (stitch[4] * (0.75 - 1.1 * np.abs(s) ** 3))[:, None]); outs.append(o)
    P, F, N, C = tubes(paths, (stitch[4], outs), [lin([242, 222, 184]) * (0.94 + 0.12 * R.random()) for _ in paths]); u = boxed(P, F, N); parts['Stitches'] = pack(F, P, N, u, u, C[F])
    # loose wool, thickest along the rims. Each hair is a thin bent ribbon
    p, t = trimesh.sample.sample_surface(surf, hairs, seed=11); keep = (p[:, 1] > 0.03 * v[:, 1].max()); p, t = p[keep], t[keep]; o = surf.face_normals[t]; side = unit(np.cross(o, R.normal(size=o.shape))); L = out * (0.5 + 1.0 * R.random((len(p), 1)) ** 2); w = out * 0.045; q = [p - o * 0.002, p + (side * 0.45 + o * 0.35) * L, p + (side * 1.0 + o * 0.42 + [0, -0.12, 0]) * L]; e = np.cross(side, o) * w
    H = np.stack([q[0] - e, q[0] + e, q[1] - e, q[1] + e, q[2]], 1).reshape(-1, 3); b0 = np.arange(len(p))[:, None] * 5; F = np.concatenate([b0 + [0, 1, 2], b0 + [2, 1, 3], b0 + [2, 3, 4]]); tone = (lin(cloth) * k[g[t]].mean(1) * R.choice([0.75, 1.25, 1.9], (len(p), 1), p=[.3, .4, .3])).clip(0, 1); N = np.repeat(o, 5, 0); C = np.repeat(tone, 5, 0); u = H[:, [0, 2]]; parts['Wool'] = pack(F, H, N[F], u[F], u[F], C[F])
    print(name, count, 'stitches'); save(name, parts)

def chair(high=1.02):
    v, f, uv, pic = load('chair', 10); first, back = welded(v); lab = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(f) * 2), (np.r_[back[f[:, 0]], back[f[:, 1]]], np.r_[back[f[:, 1]], back[f[:, 2]]])), (len(first),) * 2), directed=False)[1][back]
    box = lambda i: np.r_[v[lab == i].min(0), v[lab == i].max(0)]; near = lambda want: min(range(lab.max() + 1), key=lambda i: np.abs(box(i) - want).sum()); short, whole = near([-.032, -.192, .002, .146, -.126, .27]), near([.138, -.208, -.442, .28, -.124, .271])
    keep = lab[f[:, 0]] != short; plank = f[lab[f[:, 0]] == whole]; nv = v.copy(); mid = (box(whole)[0] + box(whole)[3]) / 2; nv[:, 0] = (2 * mid - nv[:, 0]) - 0.141; nv[:, 2] = nv[:, 2] * 0.985; f = np.vstack([f[keep], (plank + len(v))[:, ::-1]]); v, uv, lab = np.vstack([v, nv]), np.vstack([uv, uv]), np.r_[lab, lab + lab.max() + 1]
    first, back = welded(v); g = back[f]; n = len(first); raw = np.zeros((n, 3)); np.add.at(raw, back, pick(pic, uv)); raw /= np.bincount(back, minlength=n)[:, None]; col = smooth(raw, np.ones(n, bool), g, n, 3); lum = col @ [.2, .7, .1]; col = lin([178, 124, 82]) * np.clip(lum / np.percentile(lum, 60), 0.45, 1.25)[:, None]
    pid = lab[f[:, 0]]; way = {i: int(np.argmax(np.ptp(v[lab == i], axis=0))) for i in np.unique(pid)}; along = np.array([way[i] for i in pid]); shade = {i: 0.88 + 0.24 * R.random() for i in np.unique(pid)}
    v = v * high * np.array([-1, 1, -1]); v[:, 1] -= v[f].reshape(-1, 3)[:, 1].min(); nor = crease(v, f, 0.7); uv1 = boxed(v, f, nor, along) + np.array([R.random(2) * 5 for _ in range(pid.max() + 1)])[pid][:, None]; save('chair', {'Wood': pack(f, v, nor, uv1, uv1, col[g] * np.array([shade[i] for i in pid])[:, None, None])})

def telescope(eye=(1.44, 0.69)):      # the height of the eyepiece, and how far behind the middle: where hers was in the room
    v, f, uv, pic = load('telescope', 5); first, back = welded(v); lab = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(f) * 2), (np.r_[back[f[:, 0]], back[f[:, 1]]], np.r_[back[f[:, 1]], back[f[:, 2]]])), (len(first),) * 2), directed=False)[1][back]
    s = eye[0] / (0.307 + 0.5); v = v @ np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]).T * s; v[:, 1] += 0.5 * s; v[:, 2] += eye[1] - 0.241 * s; pid = lab[f[:, 0]]; wood = np.zeros(lab.max() + 1, bool)
    for i in np.unique(pid): q = v[lab == i]; b = np.linalg.svd(q - q.mean(0), compute_uv=False); wood[i] = b[0] > 5 * b[1] and q[:, 1].max() < 0.74 * s and np.ptp(q[:, 1]) > 0.10 * s
    print('wooden pieces', int(wood.sum())); nor = crease(v, f, 0.5); w = wood[pid]; uv1 = boxed(v, f, nor, np.ones(len(f), int)); uv0 = np.stack([uv[f][..., 0], 1 - uv[f][..., 1]], -1); one = np.ones((len(f), 3, 3)); b = io.BytesIO(); pic.resize((1024, 1024), Image.LANCZOS).save(b, 'JPEG', quality=88)
    save('telescope', {k: pack(f[m], v, nor[m], uv0[m], uv1[m], one[m]) for k, m in (('Wood', w), ('Brass', ~w)) if m.any()}, {k: b.getvalue() for k in ('Wood', 'Brass')})

# stitch: how light cream is, how high up it can be, how far from one to the next, half its length, its thickness
shoe('slipper', False, np.array([.433, .451, .410]), [122, 101, 88], 0.030, 1500, (.34, .11, .060, .0180, .0105))
shoe('boot', True, np.array([.181, .221, .157]), [124, 78, 51], 0.014, 420, (.34, .055, .037, .0110, .0062))
chair(); telescope()
