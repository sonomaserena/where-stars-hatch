"""Gives a finished felt and yarn character a face that can act, a finger to raise and a cuff to turn back.

  python3 act.py CHARACTER.json NAME_textured.glb OUT.glb       then slim.mjs, as usual

Nothing already on the character is redrawn. Their brows and smile are lifted out of the loose wool and the thread, point for
point, so they can move. Everything else here is a new piece that stays out of sight until it's wanted, dressed in the
character's own maps. Needs the labelled model named in the character file, for where the face is."""
import json, struct, sys
import numpy as np
from scipy.interpolate import CloughTocher2DInterpolator
from scipy.ndimage import distance_transform_edt
CFG = json.load(open(sys.argv[1])); SRC, OUT = sys.argv[2:4]; ACT = CFG.get('acting', {}); rng = np.random.default_rng(31)
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def load(f): r = open(f, 'rb').read(); n = struct.unpack('<I', r[12:16])[0]; return json.loads(r[20:20 + n]), bytearray(r[28 + n:])
def reader(G, B):
    def acc(i, raw=False):
        a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; T = np.dtype(CT[a['componentType']]); k = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        q = np.ndarray((a['count'], k), T, bytes(B[o:o + a['count'] * v.get('byteStride', k * T.itemsize)]), 0, (v.get('byteStride', k * T.itemsize), T.itemsize)).copy(); return q if raw or not a.get('normalized') else q.astype(float) / np.iinfo(T).max
    return acc
G, blob = load(SRC); acc = reader(G, blob); D, DB = load(CFG['labelled']); X = D.get('extras') or D['asset'].get('extras') or D['meshes'][0].get('extras') or D['scenes'][0].get('extras')
def put(a, type_, comp, target=None, mm=False, norm=False):
    a = np.asarray(a); 
    while len(blob) % 4: blob.append(0)
    G['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, **({'target': target} if target else {})}); blob.extend(a.tobytes())
    G['accessors'].append({'bufferView': len(G['bufferViews']) - 1, 'componentType': comp, 'count': len(a), 'type': type_, **({'normalized': True} if norm else {}), **({'min': a.min(0).astype(float).tolist(), 'max': a.max(0).astype(float).tolist()} if mm else {})}); return len(G['accessors']) - 1
mat = {m['name']: i for i, m in enumerate(G['materials'])};                 # head and body each have a skin; new pieces wear the body's, which comes second
mesh = {m['name']: m for m in G['meshes']}; bones = [G['nodes'][j]['name'] for j in G['skins'][0]['joints']]; IB = acc(G['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
def piece(name, bone, v, n, f, material, origin=None, col=None, uv=None, local=False, **shapes):
    """v, n and every shape in the model's own space, or already in the bone's (local)."""
    M = np.eye(4) if local else IB[bones.index(bone)]; o = np.zeros(3) if origin is None else np.array(origin, float); R = M[:3, :3]; into = lambda q: (q - o) @ R.T
    at = {'POSITION': put(into(v).astype('<f4'), 'VEC3', 5126, 34962, True), 'NORMAL': put((n @ R.T).astype('<f4'), 'VEC3', 5126, 34962)}
    if uv is not None: at['TEXCOORD_0'] = put(uv.astype('<f4'), 'VEC2', 5126, 34962)
    if col is not None: at['COLOR_0'] = col if isinstance(col, int) else put(np.c_[np.clip(col, 0, 1) * 65535, np.full(len(col), 65535)].round().astype('<u2'), 'VEC4', 5123, 34962, norm=True)
    p = {'attributes': at, 'indices': put(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': material if isinstance(material, int) else mat[material]}; m = {'name': name, 'primitives': [p]}
    if shapes: p['targets'] = [{'POSITION': put(((s - v) @ R.T).astype('<f4'), 'VEC3', 5126, 34962, True)} for s in shapes.values()]; m['weights'] = [0.] * len(shapes); m['extras'] = {'targetNames': list(shapes)}
    G['meshes'].append(m); G['nodes'].append({'name': name, 'mesh': len(G['meshes']) - 1, 'translation': (M[:3, :3] @ o + M[:3, 3]).tolist()}); b = G['nodes'][G['skins'][0]['joints'][bones.index(bone)]]; b['children'] = b.get('children', []) + [len(G['nodes']) - 1]
def lift(prim, first, count):
    """take a run of points out of a cloth, with their triangles, and leave the rest alone"""
    I = acc(prim['indices'], True).reshape(-1, 3).astype(int); mine = ((I >= first) & (I < first + count)).all(1); assert mine.any() and not ((I >= first) & (I < first + count))[~mine].any()
    prim['indices'] = put(I[~mine].astype('<u4').ravel(), 'SCALAR', 5125, 34963); at = prim['attributes']; s = slice(first, first + count); used = np.unique(I[mine]) - first; to = np.full(count, -1); to[used] = np.arange(len(used))
    c = acc(at['COLOR_0'])[s][used][:, :3]; return acc(at['POSITION'])[s][used].astype(float), acc(at['NORMAL'])[s][used].astype(float), c.astype(float), to[I[mine] - first]

# ---------- the surface of the face, so a brow or a lash slides over it and never sinks in
sk = [p for p in mesh['Head']['primitives'] if G['materials'][p['material']]['name'] == 'Skin felt'][0]; SV = acc(sk['attributes']['POSITION'])[np.unique(acc(sk['indices']))]; SV = SV[SV[:, 2] > .12]; SV = SV[np.unique(SV[:, :2].round(4), axis=0, return_index=True)[1]]
from scipy.spatial import cKDTree
near = cKDTree(SV[:, :2]).query(SV[:, :2], 12)[1]; SV = SV[SV[:, 2] > SV[near, 2].max(1) - .05]; face_ = CloughTocher2DInterpolator(SV[:, :2], SV[:, 2]); face = lambda x, y: np.nan_to_num(face_(x, y), nan=.3)
def slide(v, x, y, up=0.): return np.c_[x, y, v[:, 2] + face(x, y) - face(v[:, 0], v[:, 1]) + up]
ex, ey = X['face']['ex'], X['face']['ey']; SM = np.array(X['smile']); half = np.abs(SM[:, 0]).max(); corner = SM[0, 1]; deep = corner - SM[:, 1].min(); mid = corner - deep * .55
bump = lambda t: t * t * (3 - 2 * t)

# ---------- brows and smile: the same points, lifted out
wool, thread = mesh['Loose wool']['primitives'][0], mesh['Thread']['primitives'][0]; nT = G['accessors'][thread['attributes']['POSITION']]['count']; brows = X['brows']; first = 6500 * 10
for i, (q, side) in enumerate(zip(brows, 'LR')):
    q = np.array(q); c = q.mean(0); a = lift(wool, first + i * 4200, 4200); b = lift(thread, nT - 248 - 200 * (2 - i), 200); s = np.sign(c[0]); assert np.abs(a[0][:, :2] - c[:2]).max() < .13, 'those are not her brows'
    for nm, (v, n, col, f), m in (('Brow', a, 'Loose wool'), ('Brow thread', b, 'Thread')):
        x, y = v[:, 0], v[:, 1]; along = (x - c[0]) * s; line = np.interp(along, *(lambda k: ((q[k, 0] - c[0]) * s, q[k, 1]))(np.argsort((q[:, 0] - c[0]) * s)))
        turn = lambda t: slide(v, c[0] + (x - c[0]) * np.cos(t) - (y - c[1]) * np.sin(t), c[1] + (x - c[0]) * np.sin(t) + (y - c[1]) * np.cos(t))
        piece(f'{nm}.{side}', 'Head', v, n, f, m, c, col, up=slide(v, x, y + .034), down=slide(v, x, y - .030), worry=turn(-s * .30), flat=slide(v, x, y + (c[1] - line) * .75))
v, n, col, f = lift(thread, nT - 248, 248); a = np.clip(v[:, 0] / half, -1, 1); line = corner - deep * (1 - a ** 2); o = [0, mid, SM[:, 2].mean()]
curve = lambda w, y0, d: slide(v, v[:, 0] * w, y0 - d * (1 - a ** 2) + (v[:, 1] - line))
piece('Smile', 'Head', v, n, f, 'Thread', o, col, level=curve(.60, mid, 0), wide=curve(1.12, corner + .008, deep * 1.32), small=curve(.68, corner - .006, deep * .60))
def loft(c, r, Q=8, flat=1., cap=True):
    """a tube along c, r thick at each point"""
    c = np.array(c, float); r = np.broadcast_to(r, len(c)); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; up = np.cross(t, [0, .04, 1.]); up /= np.linalg.norm(up, axis=1)[:, None]; sd = np.cross(t, up); w = np.linspace(0, 2 * np.pi, Q + 1); nn = up[:, None] * np.cos(w)[None, :, None] + sd[:, None] * np.sin(w)[None, :, None] * flat
    k = len(c); f = np.array([[i * (Q + 1) + j + d for d in e] for i in range(k - 1) for j in range(Q) for e in ((0, Q + 1, 1), (1, Q + 1, Q + 2))]); return (c[:, None] + nn * r[:, None, None]).reshape(-1, 3), nn.reshape(-1, 3), f
lin = lambda c: np.where(np.array(c, float) / 255 <= .04045, np.array(c, float) / 255 / 12.92, ((np.array(c, float) / 255 + .055) / 1.055) ** 2.4)
def join(parts): o = np.cumsum([0] + [len(p[0]) for p in parts[:-1]]); return [np.concatenate([p[i] for p in parts]) for i in range(len(parts[0]) - 1)] + [np.concatenate([p[-1] + k for p, k in zip(parts, o)])]
# lips just parted: a dark little cushion in a thread outline. Shut, it's a line under the smile
K = 28; w = np.linspace(0, 2 * np.pi, K, False); sq = lambda W, H: np.c_[W * np.sign(np.cos(w)) * np.abs(np.cos(w)) ** .62, H * np.sign(np.sin(w)) * np.abs(np.sin(w)) ** .62]
def mouth(W, H, y0):
    rings = [np.zeros((1, 2))] + [sq(W, H) * k / 4 for k in (1, 2, 3, 4)]; d = np.concatenate(rings) + [0, y0]; V = np.c_[d, face(d[:, 0], d[:, 1]) + .0035]; r = sq(W, H) + [0, y0]; r = np.r_[r, r[:1]]; T = loft(np.c_[r, face(r[:, 0], r[:, 1]) + .004], .0042, 7); return V, T
f0 = [[0, 1 + i, 1 + (i + 1) % K] for i in range(K)] + [t for r in range(3) for i in range(K) for a_, b_ in [(1 + r * K + i, 1 + r * K + (i + 1) % K)] for t in ([a_, a_ + K, b_], [b_, a_ + K, b_ + K])]; f0 = np.array(f0)
shut, small, ah = mouth(.030, .0012, mid), mouth(.029, .0095, mid - .002), mouth(.028, .018, mid - .006); V0 = np.r_[shut[0], shut[1][0]]
piece('Mouth', 'Head', V0, np.r_[np.tile([0, 0, 1.], (len(shut[0]), 1)), shut[1][1]], np.r_[f0, shut[1][2] + len(shut[0])], 'Thread', o, np.r_[np.tile(lin((104, 30, 26)), (len(shut[0]), 1)), np.tile(lin((112, 56, 44)), (len(shut[1][0]), 1))], open=np.r_[small[0], small[1][0]], ah=np.r_[ah[0], ah[1][0]])

# ---------- eyes: new shapes on the pieces that already blink. dx, dy: from the middle of the eye, dx toward her ear
LID = .030; cup = lambda dx: -.004 + .013 * np.clip(dx / .0365, -1.6, 1.6) ** 2; nodes = {n.get('name'): n for n in G['nodes']}; Hinv = np.linalg.inv(IB[bones.index('Head')])
for s, k in ((1, 'L'), (-1, 'R')):
    for nm in ('Eye.', 'Glint.', 'Lashes.'):
        m = mesh[nm + k]; p = m['primitives'][0]; t = np.array(nodes[nm + k]['translation']); v = (acc(p['attributes']['POSITION']) + t) @ Hinv[:3, :3].T + Hinv[:3, 3]; dx, dy = (v[:, 0] - s * ex) * s, v[:, 1] - ey; go = lambda x, y, up=0.: slide(v, s * (ex + x), ey + y, up); hide = lambda y: go(dx * .5, y + dy * .1, -.035)
        if nm == 'Eye.': S = {'half': go(dx, np.minimum(dy, LID + .004 * (1 - (dx / .0365) ** 2))), 'mend': go(dx, np.minimum(dy - .010, cup(dx))), 'laugh': go(dx * 1.42, .020 - .034 * (dx / .0365) ** 2 + dy / .068 * .0078, .004)}
        elif nm == 'Glint.': S = {'half': go(dx, dy - .017), 'mend': hide(-.03), 'laugh': hide(0)}
        else: S = {'half': go(dx + .016, (dy - .056) * .62 + LID + .003), 'mend': go(dx + .010, (dy - .056) * .60 + .020), 'laugh': hide(0)}
        S.update({'side': go(dx + s * .017, dy), 'up': go(dx, dy + .016)}) if nm != 'Lashes.' else None
        p['targets'] += [{'POSITION': put(((q - v) @ IB[bones.index('Head')][:3, :3].T).astype('<f4'), 'VEC3', 5126, 34962, True)} for q in S.values()]; m['weights'] = [0.] * len(p['targets']); m['extras']['targetNames'] += list(S)
    # the edge of the lowered lid, a thread's width, wider than the eye
    u = np.linspace(-1, 1, 21); th = lambda x, y, r: loft(np.c_[s * (ex + x), ey + y, face(s * (ex + x), ey + y) + .0135 - .006 * np.abs(u) ** 2], r * (1 - .75 * np.abs(u) ** 3), 6)
    A = th(u * .034, .070 * np.sqrt(1 - (u * .92) ** 2), .0020); H = th(u * .058, LID + .006 * (1 - u ** 2) + .002, .0032); C_ = th(u * .046 + .004, cup(u * .036) + .001 * u, .0032); B = th(u * .046, u * 0, .003)
    piece('Lid.' + k, 'Head', A[0], A[1], A[2], 'Lash thread', [s * ex, ey, float(face(s * ex, ey))], half=H[0], mend=C_[0], blink=B[0])

# ---------- a clear patch of the character's own cloth in the picture, to dress a new piece in
def patch(where, material, bone, keep, size=1024):
    """where: Head or Body. Gives the middle of the clearest patch, how far it reaches, and how much picture one unit of cloth takes"""
    import cv2
    p = [p for p in mesh[where]['primitives'] if G['materials'][p['material']]['name'] == material][0]; I = acc(p['indices'], True).reshape(-1, 3).astype(int); V = acc(p['attributes']['POSITION']); U = acc(p['attributes']['TEXCOORD_0']); M = IB[bones.index(bone)]; q = V @ M[:3, :3].T + M[:3, 3]; T = I[keep(q[I].mean(1), V[I].mean(1))]
    im = np.zeros((size, size), np.uint8); [cv2.fillConvexPoly(im, (U[t] * size).round().astype(np.int32), 1) for t in T]; d = distance_transform_edt(np.pad(im, 1))[1:-1, 1:-1]; y, x = np.unravel_index(d.argmax(), d.shape); r = d[y, x] * .68; c = np.array([x, y]) / size
    e = V[T]; w = np.linalg.norm(np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]), axis=1).sum(); e = U[T]; e = e[:, 1:] - e[:, :1]; g = np.abs(e[:, 0, 0] * e[:, 1, 1] - e[:, 0, 1] * e[:, 1, 0]).sum(); print(f'{where} {material}: a patch {2 * r / size / np.sqrt(g / w):.3f} units wide'); return c, r / size, np.sqrt(g / w), p['material']
def yarn(c, n, r, Q=5, uvat=None):               # a strand of knitting. c: its path; n: away from whoever wears it. Dressed from the patch named last
    c = np.array(c, float); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; sd = np.cross(t, n); sd /= np.linalg.norm(sd, axis=1)[:, None]; up = np.cross(sd, t); w = np.linspace(0, 2 * np.pi, Q + 1); nn = up[:, None] * np.cos(w)[None, :, None] + sd[:, None] * np.sin(w)[None, :, None]; r = np.broadcast_to(r, len(c))
    f = np.array([[i * (Q + 1) + j + d for d in e] for i in range(len(c) - 1) for j in range(Q) for e in ((0, 1, Q + 1), (1, Q + 2, Q + 1))]); k = np.linspace(-1, 1, len(c)); u0 = rng.uniform(-.55, .55, 2) if uvat is None else np.array(uvat); ln_ = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); uv = np.stack([np.broadcast_to(k[:, None] * min(ln_ * per / pr / 2, .9) + u0[0] * .4, (len(c), Q + 1)), np.broadcast_to(((np.abs(w / np.pi - 1) - .5) * min(np.pi * r.max() * per / pr, 1.2))[None] + u0[1], (len(c), Q + 1))], -1).reshape(-1, 2); return (c[:, None] + nn * r[:, None, None]).reshape(-1, 3), nn.reshape(-1, 3), c0 + np.clip(uv, -1, 1) * pr, f
if 'finger' in ACT:
    A = ACT['finger']; bone = A['bone']; base = np.array(A['at'], float); palm = np.array(A['palm'], float); palm -= [0, palm[1], 0]; palm /= np.linalg.norm(palm); side = np.cross([0, 1, 0], palm); Ln, R0 = A['length'], A['radius']; c0, pr, per, skin = patch('Head', 'Skin felt', 'Head', lambda q, v: (v[:, 2] > .2) & (np.abs(v[:, 0]) < .2) & (v[:, 1] > ey + .12))       # her forehead is the plainest felt she has
    u = np.r_[np.linspace(0, .80, 13), .80 + .20 * np.sin(np.linspace(0, np.pi / 2, 9)[1:])]; rad = np.r_[R0 * (1 - .14 * np.linspace(0, 1, 13) + .035 * np.sin(np.linspace(0, 1, 13) * 9) + .75 * np.clip(1 - np.linspace(0, 1, 13) / .42, 0, 1) ** 1.6), R0 * .86 * np.cos(np.linspace(0, np.pi / 2, 9)[1:])]; rad[-1] = 1e-4; Q = 20; w = np.linspace(0, 2 * np.pi, Q + 1); W_, U_ = np.meshgrid(w, u); r_ = np.repeat(rad[:, None], Q + 1, 1)
    def bend(y, px, sx, t):                        # y along the finger, px toward the palm: the same finger, curled through t
        if t == 0: return base + y[:, None] * [0, 1, 0] + px[:, None] * palm + sx[:, None] * side
        a = np.clip((y - Ln * .16) / (Ln * .84), 0, 1) * t; start = np.minimum(y, Ln * .16); rr = Ln * .84 / t; cy = start + rr * np.sin(a); cp = rr * (1 - np.cos(a)); return base + (cy - px * np.sin(a) * 1.)[:, None] * [0, 1, 0] + (cp + px * np.cos(a))[:, None] * palm + sx[:, None] * side
    y = (U_ * Ln).ravel(); px = (r_ * np.cos(W_)).ravel(); sx = (r_ * np.sin(W_)).ravel(); v = bend(y, px, sx, 0); dr = np.gradient(rad, u * Ln + np.arange(len(u)) * 1e-9); nn = np.cos(W_)[..., None] * palm + np.sin(W_)[..., None] * side - np.clip(dr, -6, 6)[:, None, None] * np.array([0, 1, 0]); nn = nn.reshape(-1, 3); nn /= np.linalg.norm(nn, axis=1)[:, None]
    q_ = Q + 1; f = np.array([[i * q_ + j + d for d in e] for i in range(len(u) - 1) for j in range(Q) for e in ((0, q_, 1), (1, q_, q_ + 1))]); tri = v[f]; f = f if np.einsum('ij,ij->i', np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), nn[f[:, 0]]).mean() > 0 else f[:, ::-1]
    fold = np.abs(W_.ravel() / np.pi - 1) * 2 - 1; there = lambda q: pr * (np.abs((q / pr - 1) % 4 - 2) - 1); uv = np.c_[c0[0] + there(fold * np.pi * R0 / 2 * per), c0[1] + there((U_.ravel() - .5) * Ln * per)]          # there and back across the patch, so it never smears at an edge
    keys = {'curl1': 1.0, 'curl2': 2.0, 'curl3': 3.3}; piece('Finger', bone, v, nn, f, skin, uv=uv, local=True, **{k: bend(y, px, sx, t) for k, t in keys.items()})
    # the rest of the hand, or a lone finger out of a round mitten says something she never would: three fingers curled beside it and a
    # thumb across them, `fistSize` for a smaller hand. Points: along the knuckles away from the thumb, up the hand, out from the palm
    if 'fist' in A:
        mid_ = np.array(A['fist'], float); fp = []
        for path, r in [([(s_, .128, .010), (s_, .164, .034), (s_ * .99, .168, .070), (s_ * .97, .142, .100), (s_ * .95, .108, .106), (s_ * .93, .086, .090)], .0245) for s_ in (.004, .046, .084)] + [([(-.088, .040, .040), (-.080, .070, .080), (-.052, .090, .108), (-.014, .098, .124), (.022, .094, .124)], .0265)]:
            c = np.array(path); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; t = np.linspace(0, k[-1], 22); c = np.stack([np.interp(t, k, c[:, i]) for i in range(3)], 1)
            for _ in range(5): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
            c = c * A.get('fistSize', 1); c = mid_ + c[:, :1] * side + c[:, 1:2] * [0, 1, 0] + c[:, 2:] * palm; e = np.minimum(t, t[-1] - t) / r; v_, n_, f_ = loft(c, np.maximum(r * np.sqrt(np.clip(1 - (1 - np.minimum(e, 1)) ** 2, 0, 1)), 1e-4), 14); w_ = np.tile(np.linspace(0, 2 * np.pi, 15), 22); fp.append((v_, n_, np.c_[c0[0] + there((np.abs(w_ / np.pi - 1) * 2 - 1) * np.pi * r / 2 * per), c0[1] + there((np.repeat(t, 15) - t[-1] / 2) * per)], f_))
        v_, n_, uv_, f_ = join(fp); tri = v_[f_]; flip = np.einsum('ij,ij->i', np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), n_[f_].mean(1)) < 0; f_[flip] = f_[flip][:, ::-1]; piece('Curled fingers', bone, v_, n_, f_, skin, uv=uv_, local=True)
    # its own loose fibres, bent with it
    n_ = 170; fu, fw = rng.uniform(.12, .93, n_), rng.uniform(0, 2 * np.pi, n_); fr = np.interp(fu, u, rad); P, N_, I = [], [], []; ln, wd, tw = rng.uniform(.010, .024, n_), rng.uniform(.0004, .0008, n_), rng.uniform(-1.4, 1.4, n_)
    for i in range(4):
        q = i / 3; yy = fu * Ln + np.cos(tw) * ln * q; ang = fw + np.sin(tw) * ln * q / np.maximum(fr, .01); rr = fr + .0004 + .0016 * np.sin(q * 2.4)
        for g in (-1, 1): yk = yy - np.sin(tw) * wd * g * (1 - .7 * q); ak = ang + np.cos(tw) * wd * g * (1 - .7 * q) / np.maximum(fr, .01); P.append(np.stack([yk, rr * np.cos(ak), rr * np.sin(ak)], 1)); N_.append(np.cos(fw)[:, None] * palm + np.sin(fw)[:, None] * side)
    P, N_ = np.stack(P, 1).reshape(-1, 3), np.stack(N_, 1).reshape(-1, 3); I = (np.arange(n_)[:, None, None] * 8 + np.array([[2 * i + a_ for a_ in t] for i in range(3) for t in ((0, 1, 2), (1, 3, 2))])[None]).reshape(-1, 3)
    piece('Finger wool', bone, bend(*P.T, 0), N_, I, 'Loose wool', col=np.repeat(lin(A['wool']) * rng.uniform(.85, 1.1, n_)[:, None], 8, 0), local=True, **{k: bend(*P.T, t) for k, t in keys.items()})
if 'cuff' in ACT:
    A = ACT['cuff']; bone = A['bone']; c0, pr, per, rib = patch('Body', 'Ribbing', bone, lambda q, v: (np.hypot(q[:, 0], q[:, 2]) < .24) & (np.abs(q[:, 1]) < .1) & (v[:, 0] * (1 if bone.endswith('L') else -1) > .4)); prof = np.array(A['profile'], float)      # along the arm, how wide, and where its middle is (x, z)
    s0 = np.r_[0, np.cumsum(np.hypot(*np.diff(prof[:, :2], axis=0).T))]; s0 /= s0[-1]; at = lambda t: np.stack([np.interp(t, s0, prof[:, k]) for k in range(4)], -1)
    def on(t, a, up=0.):                          # a point on the inside of the turned cuff: t from her hand (0) to the roll (1), a round the wrist
        t, a = np.broadcast_arrays(np.asarray(t, float), np.asarray(a, float)); q, e = at(t), .02; g = at(np.minimum(t + e, 1)) - at(np.maximum(t - e, 0)); L = np.hypot(g[..., 0], g[..., 1]); ny, nr = g[..., 1] / L, -g[..., 0] / L; r = q[..., 1] + up * nr
        return np.stack([q[..., 2] + r * np.cos(a), q[..., 0] + up * ny, q[..., 3] + r * np.sin(a)], -1), np.stack([nr * np.cos(a), ny, nr * np.sin(a)], -1)
    rows, cols = A['rows'], A['stitches']; parts = []; da = 2 * np.pi / cols
    for i in range(rows):
        for j in range(cols):
            for g in (-1, 1): k = np.array([0, .5, 1]); a = (j + .5) * da + g * da * (.40 - .33 * k); t = (i + .15 + 1.15 * k) / (rows + .4); c, n = on(t, a, .004 + .004 * np.sin(k * np.pi)); wide = at(t)[:, 1] * da * .235; parts.append(yarn(c, n, wide * [.75, 1.05, .7], uvat=None))
    t, a = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 2 * np.pi, 49), indexing='ij'); c, n = on(t.ravel(), a.ravel(), -.004); f = np.array([[i * 49 + j + d for d in e] for i in range(8) for j in range(48) for e in ((0, 1, 49), (1, 50, 49))]); parts.append((c, n, c0 + pr * np.c_[(np.abs(a.ravel() / np.pi - 1) - .5) * .5, (t.ravel() - .5) * .5], f))
    # the roll at the back: short fat ribs lying over the edge
    B = A['ribs']; R = A['roll']; q = at(1.)
    for j in range(B): a = (j + .5) / B * 2 * np.pi; k = np.linspace(-.35, 3.6, 12); rr = q[1] + R * .15 + R * np.cos(k) * .95; yy = q[0] - R * .55 + R * np.sin(k) * 1.15; c = np.stack([q[2] + rr * np.cos(a), yy, q[3] + rr * np.sin(a)], 1); n = np.stack([np.cos(k) * np.cos(a), np.sin(k), np.cos(k) * np.sin(a)], 1); parts.append(yarn(c, n, q[1] * np.pi / B * 1.12 * np.r_[.75, .95, 1.04, np.tile([.97, 1.03], 3), 1.02, .92, .7], 9))
    v, n, uv, f = join(parts); tri = v[f]; flip = np.einsum('ij,ij->i', np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), n[f].mean(1)) < 0; f[flip] = f[flip][:, ::-1]; piece('Turned cuff', bone, v, n, f, 'Ribbing', uv=uv, local=True)
    m_ = A.get('wool', 420); t_, a_, w_ = rng.uniform(.05, 1, m_), rng.uniform(0, 2 * np.pi, m_), rng.random(m_) < .55; k_ = rng.uniform(-.2, 2.6, m_); P, N_ = [], []; ln, wd, tw = rng.uniform(.018, .050, m_), rng.uniform(.0004, .0008, m_), rng.uniform(0, 2 * np.pi, m_)
    for i in range(5):                            # loose wool over the lining and the roll
        z = i / 4; up = .008 + .010 * np.sin(z * 2.2); c, n = on(np.clip(t_ + np.cos(tw) * ln * z / .17, 0, 1), a_ + np.sin(tw) * ln * z / .17, up); a = a_ + np.sin(tw) * ln * z / .2; kk = k_ + np.cos(tw) * ln * z / R; q = at(1.); rr = q[1] + R * .15 + R * np.cos(kk) + q[1] * np.pi / B * 1.1 * np.cos(kk) + up * .5; yy = q[0] - R * .55 + (R * 1.15 + q[1] * np.pi / B * 1.1) * np.sin(kk) + up * .3 * np.sign(np.sin(kk)); c2 = np.stack([q[2] + rr * np.cos(a), yy, q[3] + rr * np.sin(a)], 1); n2 = np.stack([np.cos(kk) * np.cos(a), np.sin(kk), np.cos(kk) * np.sin(a)], 1); c, n = np.where(w_[:, None], c2, c), np.where(w_[:, None], n2, n)
        for g in (-1, 1): P.append(c + np.stack([-np.sin(a_) * np.cos(tw), np.sin(tw), np.cos(a_) * np.cos(tw)], 1) * (wd * g * (1 - .7 * z))[:, None]); N_.append(n)
    P, N_ = np.stack(P, 1).reshape(-1, 3), np.stack(N_, 1).reshape(-1, 3); I = (np.arange(m_)[:, None, None] * 10 + np.array([[2 * i + e for e in t] for i in range(4) for t in ((0, 1, 2), (1, 3, 2))])[None]).reshape(-1, 3); piece('Cuff wool', bone, P, N_, I, 'Loose wool', col=np.repeat(lin((238, 214, 230)) * rng.uniform(.85, 1.08, m_)[:, None], 10, 0), local=True); print('turned cuff', len(f), 'triangles')
    # the mend: a pale strand tied down with plum, and a small darned square at the end of it
    a0 = A['mendAt']; tie = []; sp = A['mendSpan']; ks = np.linspace(-.5, .5, 17); row = lambda k: .50 + .10 * np.sin(k * 3) ; c, n = on(row(ks), a0 + ks * sp, .0125); pale, plum = lin((236, 212, 222)), lin((122, 62, 122)); add = lambda y, col: tie.append((y[0], y[1], np.tile(col, (len(y[0]), 1)) * rng.uniform(.9, 1.08), y[3])); add(yarn(c, n, .0052, 6), pale)
    for k in np.linspace(-.44, .30, 6): g = np.linspace(-1, 1, 6); c, n = on(row(k) + g * .115, a0 + k * sp + g * .02, .010 + .010 * np.sqrt(np.clip(1 - g ** 2, 0, 1))); add(yarn(c, n, .0058, 6), plum)
    for g0 in (-1, 0, 1):
        g = np.linspace(-1, 1, 6); lift_ = .012 + .006 * np.sqrt(np.clip(1 - g ** 2, 0, 1)); m0 = row(.44) + .02
        c, n = on(m0 + g0 * .085, a0 + (.45 + g * .085) * sp, lift_); add(yarn(np.c_[c], n, .0048, 6), plum); c, n = on(m0 + g * .15, a0 + (.45 + g0 * .052) * sp, lift_ + .003); add(yarn(c, n, .0048, 6), plum)
    v, n, col, f = join(tie); tri = v[f]; flip = np.einsum('ij,ij->i', np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), n[f].mean(1)) < 0; f[flip] = f[flip][:, ::-1]; piece('Mend', bone, v, n, f, 'Thread', col=col, local=True)

def outward(v, n, f): tri = v[f]; flip = np.einsum('ij,ij->i', np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), n[f].mean(1)) < 0; f = f.copy(); f[flip] = f[flip][:, ::-1]; return f
def dye(like, rgb):                               # the character's own cloth in another colour. rgb: linear, as in the models
    m = json.loads(json.dumps(G['materials'][mat[like]])); m['pbrMetallicRoughness']['baseColorFactor'] = [*rgb, 1.]; m['pbrMetallicRoughness']['baseColorTexture'] = json.loads(json.dumps(G['materials'][mat['Ribbing']]['pbrMetallicRoughness']['baseColorTexture'])); m['normalTexture'], m['occlusionTexture'] = [json.loads(json.dumps(G['materials'][mat['Ribbing']][k])) for k in ('normalTexture', 'occlusionTexture')]; G['materials'].append(m); return len(G['materials']) - 1
for hat, A in ACT.get('hats', {}).items():
    # a knitted dome over her crown, in the model's own space. t: from the rim (0) to the top (1). a: round her head, 0 at her left, a quarter turn at her brow
    hair = np.concatenate([acc(p['attributes']['POSITION'])[np.unique(acc(p['indices']))] for p in mesh['Head']['primitives'] if 'yarn' in G['materials'][p['material']]['name']]); ax, bz, zc, top = A['wide'], A['deep'], A['middle'], A['top']; ang = np.linspace(0, 2 * np.pi, 97)[:-1]; foot = np.stack([ax * np.cos(ang), zc + bz * np.sin(ang)], 1); d_ = cKDTree(hair[:, [0, 2]]).query_ball_point(foot, .035)
    rim = np.array([np.percentile(hair[q, 1], 92) if len(q) else np.nan for q in d_]); rim[(np.sin(ang) < -.15) & (np.abs(foot[:, 0]) > .10)] = np.nan; ok = ~np.isnan(rim); rim = np.interp(ang, ang[ok], rim[ok], period=2 * np.pi); w = np.exp(-np.arange(-10, 11) ** 2 / 26.); rim = np.convolve(np.r_[rim[-10:], rim, rim[:10]], w / w.sum(), 'valid'); rim = (rim + rim[(48 - np.arange(96)) % 96]) / 2 + A['lift']
    shape = np.array(A['profile'], float) if 'profile' in A else None          # or the outline itself, from the rim up: how wide, how high, both out of 1
    if shape is not None:
        kn = np.r_[0, np.cumsum(np.hypot(np.diff(shape[:, 0]) * (ax + bz) / 2, np.diff(shape[:, 1]) * (top - rim.mean())))]; kn /= kn[-1]; fine = np.linspace(0, 1, 201); sm = np.stack([np.interp(fine, kn, shape[:, k]) for k in (0, 1)], 1); w2 = np.exp(-np.arange(-9, 10) ** 2 / 30.); w2 /= w2.sum(); pad_ = np.r_[2 * sm[0] - sm[9:0:-1], sm, sm[-2:-11:-1] * [-1, 1]]; sm = np.stack([np.convolve(pad_[:, k], w2, 'valid') for k in (0, 1)], 1); sm[-1] = [0, sm[-1, 1]]
    def dome(t, a):
        if shape is not None:
            t = np.asarray(t, float); y0 = np.interp(np.mod(a, 2 * np.pi), np.r_[ang, 2 * np.pi], np.r_[rim, rim[0]]); c_, h = (np.interp(t, fine, sm[:, k]) for k in (0, 1)); h = h + np.minimum(t, 0) * .8; even = bump(np.clip(h * 1.15, 0, 1)); y1 = y0 + (rim.mean() - y0) * even; return np.stack([ax * c_ * np.cos(a), y1 + (top - y1) * h, zc + bz * np.sin(a) * c_ + A['back'] * h.clip(0)], -1)          # level on top, however the rim dips
        q = np.clip(t, -.2, 1) * np.pi / 2; c_ = np.cos(q).clip(0) ** A['full']; y0 = np.interp(np.mod(a, 2 * np.pi), np.r_[ang, 2 * np.pi], np.r_[rim, rim[0]]); c_ = c_ * (1 - A['tuck'] * bump(np.clip((t - A['brim']['to'] * .55) / (A['brim']['to'] * .45), 0, 1)) * (1 - np.clip(t, 0, 1)) ** .5); return np.stack([ax * c_ * np.cos(a), y0 + (top - y0) * np.sin(q), zc + (bz * np.sin(a)) * c_ + A['back'] * np.sin(q).clip(0)], -1)
    def skin_(t, a, up=0.):
        t, a = np.broadcast_arrays(np.asarray(t, float), np.asarray(a, float)); e = .012; du = dome(np.minimum(t + e, .995), a) - dome(np.minimum(t, .975) - e, a); da_ = dome(np.minimum(t, .985), a + e) - dome(np.minimum(t, .985), a - e); n = np.cross(du, da_); n /= np.linalg.norm(n, axis=-1)[..., None] + 1e-9; o = np.sign(np.einsum('...i,...i->...', n, dome(np.minimum(t, .98), a) - [0, 1.6, zc]))[..., None]; n = n * o; return dome(t, a) + n * np.asarray(up)[..., None], n
    c0, pr, per, _ = patch('Body', 'Ribbing', A.get('from', 'Hand.L'), lambda q, v: (np.hypot(q[:, 0], q[:, 2]) < .24) & (np.abs(q[:, 1]) < .1) & (v[:, 0] > .4)); cloth = dye('Knit', A['colour']); fluff = dye('Silver yarn', A['pompom']['colour']) if 'pompom' in A else None; parts = []
    def sheet(ts, ups, m_=72):                    # solid cloth behind the stitches, so nothing shows between them
        T, U = np.array(ts), np.array(ups); t, a = np.meshgrid(np.arange(len(T)), np.linspace(0, 2 * np.pi, m_ + 1), indexing='ij'); v, n = skin_(T[t.ravel()], a.ravel(), U[t.ravel()]); f = np.array([[i * (m_ + 1) + j + d for d in e] for i in range(len(T) - 1) for j in range(m_) for e in ((0, 1, m_ + 1), (1, m_ + 2, m_ + 1))]); parts.append((v, n, c0 + pr * np.c_[(np.abs(a.ravel() / np.pi - 1) - .5) * .8, (np.linspace(0, 1, len(T))[t.ravel()] - .5) * .8], outward(v, n, f)))
    girth = lambda t: np.linalg.norm(np.diff(dome(np.full(97, t), np.linspace(0, 2 * np.pi, 97)), axis=0), axis=1)
    def column(j, cols, t0, t1, rows, up, lean, fat, sides=7):
        a = (j + .5) / cols * 2 * np.pi; half = np.pi / cols
        for i in range(rows):
            for g in (-1, 1):
                k = np.array([0, .18, .42, .68, .88, 1.]) if sides < 8 else np.array([0, .06, .18, .32, .5, .68, .84, .95, 1.]); t = t0 + (t1 - t0) * (i + 1.42 * k - .20) / rows; g_ = np.interp(np.mod(a, 2 * np.pi), np.linspace(0, 2 * np.pi, 97)[:-1] + .03, girth(float(np.clip(t.mean(), 0, .97)))) * 96 / cols; wob = rng.normal(0, .035, 2)
                c, n = skin_(t.clip(-.1, A.get('close', .985)), a + g * half * (lean[0] + (lean[1] - lean[0]) * k ** .8) + half * wob[0], up + g_ * (.06 + .13 * np.sin(k * np.pi))); parts.append(yarn(c, n, g_ * fat * (1 + wob[1]) * (np.array([.45, .85, 1.05, 1.02, .80, .35]) if sides < 8 else np.array([.10, .55, .88, 1.04, 1.08, 1.02, .84, .52, .10])), sides))
    B = A['brim']; sheet(np.linspace(0, .985, 14), np.full(14, 0.))
    if 'drop' not in A:
        for j in range(A['columns']): column(j, A['columns'], B['to'] - .05, A.get('close', .97), A['rows'], .004, (.74, .14), .25)
    else:                                         # a broad flat crown: every V opens upward, and columns end partway in, as a knitter would decrease
        D_ = A['drop']
        for t0_, t1_, div in ((B['to'] - .085, D_[0], 1), (D_[0] - .02, D_[1], 2), (D_[1] - .02, A['close'], 4)):
            for j in range(A['columns'] // div): column(j, A['columns'] // div, t0_, t1_, max(1, round(A['rows'] * (t1_ - t0_))), .004, (.10, .66), .225, 8)
    th = B['thick']; k = np.linspace(0, 2 * np.pi, 15); mid_t = B['to'] / 2; sheet(mid_t + (mid_t + .012) * -np.cos(k), th * .5 + th * .55 * np.sin(k), 96)          # the turned-up band, padded all round
    # its ribs: two strands to a rib, running up from inside the fold, over the front in a chain, and over the top edge
    n_ = 5 * B['rows'] + 9; ks = np.linspace(-.42, 1.40, n_) * np.pi; tall = mid_t + .004
    for j in range(B['ribs']):
        a = (j + .5) / B['ribs'] * 2 * np.pi; half = np.pi / B['ribs']; g_ = np.interp(a, np.linspace(0, 2 * np.pi, 97)[:-1], girth(mid_t)) * 96 / B['ribs']; ph = rng.uniform(-.3, .3)
        for g in (-1, 1):
            face_y = -np.cos(ks.clip(0, np.pi)); chain = np.where((ks > 0) & (ks < np.pi), (face_y + 1) / 2 * B['rows'], np.where(ks <= 0, 0, B['rows'])); z = chain % 1; tt = mid_t - tall * np.cos(ks); up = th * .45 + th * .62 * np.sin(ks); front = np.sin(ks).clip(0) ** .5
            c, n = skin_(tt, a + g * half * (.42 + .20 * front * (.5 - z)) + half * ph * .12, up + g_ * .05 * front * np.sin(z * np.pi)); n = n * np.sin(ks)[:, None] + (np.array([0, 1., 0]) * -np.cos(ks)[:, None]); n /= np.linalg.norm(n, axis=1)[:, None]; parts.append(yarn(c, n, g_ * .262 * (1 - .24 * front * (1 - np.sin(z * np.pi)) ** 2), 6))
    if 'stalk' in A:                              # the little tail in the middle of a beret: two strands twisted round each other
        S_ = A['stalk']; k = np.linspace(0, 1, 15); c = np.array(S_['at']) + np.stack([S_['lean'][0] * k ** 1.6, S_['tall'] * np.sin(k * 1.9) / np.sin(1.571), S_['lean'][1] * k ** 1.6], 1) - [0, .012, 0]
        for g in (0, np.pi): w3 = k * 11 + g; parts.append(yarn(c + S_['thick'] * .42 * np.stack([np.cos(w3), 0 * k, np.sin(w3)], 1), np.stack([np.cos(w3), 0 * k + .01, np.sin(w3)], 1), S_['thick'] * .72 * np.r_[1.25, 1.1, np.ones(10), .95, .75, .08], 8))
    v, n, uv, f = join(parts); f = outward(v, n, f); piece(f'Hat {hat}', 'Head', v, n, f, cloth, [0, rim.mean(), zc], uv=uv); print(f'hat {hat}', len(f), 'triangles; rim', rim.min().round(3), 'to', rim.max().round(3))
    Q_ = A.get('pompom'); R_ = Q_['radius'] if Q_ else 1.; mid_ = np.zeros(3)
    if Q_:
        # the pompom: short fat ends of yarn, all from one middle, trimmed round by hand and not quite evenly
        base = dome(np.array(1.), np.array(0.)); mid_ = base + [0, R_ * .62, 0]; m_ = Q_['ends']; i = np.arange(m_) + .5; ph, go_ = np.arccos(1 - 2 * i / m_), np.pi * (1 + 5 ** .5) * i; dr_ = np.stack([np.sin(ph) * np.cos(go_), np.cos(ph), np.sin(ph) * np.sin(go_)], 1) + rng.normal(0, .07, (m_, 3)); dr_ /= np.linalg.norm(dr_, axis=1)[:, None]; dr_ = dr_[dr_[:, 1] > -.80]; parts = []; r0 = R_ * np.sqrt(4 * np.pi / m_) * .56
        for q in dr_:
            side_ = np.cross(q, rng.normal(size=3)); side_ /= np.linalg.norm(side_); L_ = R_ * rng.uniform(.93, 1.05); k = np.array([.35, .62, .84, .96, 1.]); c = mid_ + q * (L_ * k)[:, None] + side_ * (R_ * .10 * rng.uniform(-1, 1) * k ** 2)[:, None]; parts.append(yarn(c, np.tile(side_, (5, 1)), r0 * rng.uniform(.9, 1.12) * np.array([.7, .95, 1.05, .78, .06]), 7))
        v, n, uv, f = join(parts); n = n * .55 + (v - mid_) / R_ * .75; n /= np.linalg.norm(n, axis=1)[:, None]; f = outward(v, n, f); piece(f'Pompom {hat}', 'Head', v, n, f, fluff, base, uv=uv); print('pompom', len(f), 'triangles')
    m_ = A['wool']; ball_ = rng.random(m_) < (.45 if Q_ else 0); t_, a_ = np.where(rng.random(m_) < .55, rng.uniform(0, B['to'], m_), rng.uniform(B['to'], .95, m_)), rng.uniform(0, 2 * np.pi, m_); ln, wd, tw = rng.uniform(.018, .042, m_), rng.uniform(.0003, .0006, m_), rng.uniform(0, 2 * np.pi, m_); q0 = rng.normal(size=(m_, 3)); q0 /= np.linalg.norm(q0, axis=1)[:, None]; q0[:, 1] = np.abs(q0[:, 1]); cx = np.cross(q0, rng.normal(size=(m_, 3))); cx /= np.linalg.norm(cx, axis=1)[:, None]; P, N_ = [], []
    for i in range(5):
        z = i / 4; up = np.where(t_ < B['to'], th * 1.25, .012) + .008 + .012 * np.sin(z * 2.2); c, n = skin_((t_ + np.cos(tw) * ln * z * 2.4).clip(0, .97), a_ + np.sin(tw) * ln * z / .3, up); e = q0 + cx * (ln * z / R_)[:, None]; e /= np.linalg.norm(e, axis=1)[:, None]; c = np.where(ball_[:, None], mid_ + e * (R_ * 1.03 + .014 * np.sin(z * 2.4)), c); n = np.where(ball_[:, None], e, n); sd = np.cross(n, cx)
        for g in (-1, 1): P.append(c + sd * (wd * g * (1 - .7 * z))[:, None]); N_.append(n)
    P, N_ = np.stack(P, 1).reshape(-1, 3), np.stack(N_, 1).reshape(-1, 3); I = (np.arange(m_)[:, None, None] * 10 + np.array([[2 * i + e for e in t] for i in range(4) for t in ((0, 1, 2), (1, 3, 2))])[None]).reshape(-1, 3); piece(f'Hat wool {hat}', 'Head', P, N_, I, 'Loose wool', col=np.repeat(np.where(ball_[:, None], lin(Q_['wool'] if Q_ else A['woolColour']), lin(A['woolColour'])) * rng.uniform(.85, 1.08, m_)[:, None], 10, 0))

while len(blob) % 4: blob.append(0)
G['buffers'][0]['byteLength'] = len(blob); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print('WROTE', OUT, [m['name'] for m in G['meshes']][13:])
