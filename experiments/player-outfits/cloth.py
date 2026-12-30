"""Shared parts for the player's removable clothes (build plan 2.19): the rest-pose body they're cut on, knitted and felted
tiles, tubes of cloth, the weights that make them move, and the file. Each outfit's own make.py says what is cut from them.
Everything is in the player's rest space: +Y up, +Z front, +X her left, soles at 0. Nothing here changes the player."""
import io, json, struct, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
ROOT = Path(__file__).resolve().parents[2]; BODY = ROOT / 'assets/residents/player-bare.glb'
rng = np.random.default_rng(219)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
linear = lambda c: np.where(np.asarray(c) <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)

# ---------- the body
def read_body():
    """Every skinned piece of the player as {'Body|Knit': {v, w}}: points and a full 22-bone weight table."""
    r = BODY.read_bytes(); n = struct.unpack('<I', r[12:16])[0]; G = json.loads(r[20:20 + n]); B = r[28 + n:]
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['node', Path(__file__).with_name('open.mjs'), BODY, d], check=True, stderr=subprocess.DEVNULL)
        out = {}
        for e in json.load(open(d + '/index.json')):
            get = lambda s, k: np.fromfile(f"{d}/{e['k']}.{s}", '<f4').reshape(-1, k); v = get('POSITION', 3); w = np.zeros((len(v), 22)); np.add.at(w, (np.arange(len(v))[:, None], get('JOINTS_0', 4).astype(int)), get('WEIGHTS_0', 4)); out[e['name']] = {'v': v, 'w': w, 'f': np.fromfile(f"{d}/{e['k']}.ix", '<u4').reshape(-1, 3)}
    s = G['skins'][0]; a = G['accessors'][s['inverseBindMatrices']]; o = G['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)
    return out, [{k: v for k, v in G['nodes'][j].items() if k in ('name', 'translation', 'rotation', 'scale', 'children')} for j in s['joints']], s['joints'], np.frombuffer(B, '<f4', 22 * 16, o).copy()
PIECES, BONES, JOINTS, IBM = read_body(); NAMES = [b['name'] for b in BONES]; BONE = {n: i for i, n in enumerate(NAMES)}

def follow(v, pieces, k=24):
    """The weights of the clothes she already wears, taken from the nearest points and blended. Cloth never follows a finger."""
    P = np.vstack([PIECES[p]['v'] for p in pieces]); W = np.vstack([PIECES[p]['w'] for p in pieces]).copy()
    for s in '.L', '.R':
        for f in 'Fingers', 'Thumb', 'Grip': W[:, BONE['Hand' + s]] += W[:, BONE[f + s]]; W[:, BONE[f + s]] = 0
    d, i = cKDTree(P).query(v, k); s = 1 / (d + .012) ** 2; return np.einsum('ij,ijk->ik', s / s.sum(1)[:, None], W[i])
def ring_mean(W, nu):          # one weight all the way round a cuff, so it keeps its shape when the joint bends
    q = W.reshape(-1, nu, 22); return np.repeat(q.mean(1)[:, None], nu, 1).reshape(-1, 22)
def four(W):
    """Four strongest, in bytes that add up to 255: floor, then hand the rest out by the largest remainder."""
    if not (W.sum(1) > 0).all(): raise SystemExit('a point follows nothing')
    j = np.argsort(-W, axis=1, kind='stable')[:, :4]; w = np.take_along_axis(W, j, 1); w = w / w.sum(1)[:, None] * 255; b = np.floor(w).astype(int); left = 255 - b.sum(1); r = np.argsort(np.argsort(-(w - b), axis=1, kind='stable'), axis=1); b += r < left[:, None]
    j[b == 0] = 0; assert (b.sum(1) == 255).all() and j.max() < 22; return j.astype('u1'), b.astype('u1')

# ---------- the yarn, as heights: 0 in the gaps, 1 on top of a strand
def stocking(u, v, wide=1., tall=.83):
    """Stocking stitch. u counts columns, v counts rows. Each stitch is a V, open at the top, of two fat teardrops, laid over the one below.
    Returns how high, which leg, and where on the leg: across (-1..1) and along (-1..1)."""
    v = -np.asarray(v); k = np.floor(u); x = u - k - .5; side = np.where(x < 0, -1., 1.); a = np.abs(x); best = np.full(np.shape(u), -9.); under = best.copy(); leg = np.zeros(np.shape(u), int); A = np.zeros(np.shape(u)); L = np.zeros(np.shape(u))
    d = np.array([.27 * wide, 1.42 * tall]); n = np.hypot(*d); d = d / n
    for q in (-1, 0, 1):
        r = np.floor(v) + q; px, py = (a - .25) * wide, (v - r - .5) * tall; s = (px * d[0] + py * d[1]) / (n * .60); c = (px * d[1] - py * d[0]) / (.265 * wide * (1 - .22 * np.clip(-s, 0, 1)))
        h = np.sqrt(np.clip(1 - c * c - np.clip(np.abs(s) - .25, 0, 1) ** 2 / .5625, 0, 1)); z = np.where(h > 0, h * .86 + .14 * s * (h > 0), -9.); on = z > best
        under = np.where(on, best, np.maximum(under, z)); best = np.where(on, z, best); leg = np.where(on, ((k * 2 + (side > 0)).astype(int) * 131 + r.astype(int) * 17), leg); A = np.where(on, c * side, A); L = np.where(on, s, L)
    return np.clip(best, 0, 1) * (.62 + .38 * smooth(0, .20, best - under)), leg, A, L          # a crease where one stitch tucks under the next
def ribbing(u, v, twist=1.5):
    """A rib band: fat upright cords, each of plump slanting strands. v runs up the band, in strands."""
    k = np.floor(u); x = (u - k - .5) * 2; w = v + x * .32 * twist + (k * .37) % 1; r = np.floor(w); y = (w - r - .5) * 2; h = np.sqrt(np.clip(1 - x * x * .97, 0, 1)); return h * (.66 + .34 * np.sqrt(np.clip(1 - y * y, 0, 1))), (k * 131 + r * 17).astype(int), x, y
def cord(u, v, rows=1): k = np.floor(u); x = (u - k - .5) * 2; return np.sqrt(np.clip(1 - x * x * .98, 0, 1)), k.astype(int), x, v

# ---------- a square of each cloth, which repeats
def noise(S, sx, sy, n): q = gaussian_filter(np.random.default_rng(n).standard_normal((S, S)), (sy, sx), mode='wrap'); return q / q.std()
def hairs(S, count, long, n, slant=None, thick=1):
    """Loose fibres seen from above, light on dark: matted when slant is None, or leaning the way the yarn runs."""
    import cv2
    g = np.random.default_rng(n); im = np.zeros((S, S), np.uint8)
    for _ in range(count):
        t = g.random() * 6.283 if slant is None else slant + g.normal() * .35; c = g.normal() * .05; p = g.random(2) * S; pts = [p]
        for _ in range(8): t += c; p = p + long / 8 * np.array([np.cos(t), np.sin(t)]); pts.append(p)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S): cv2.polylines(im, [np.int32((np.array(pts) + [ox, oy]) * 8)], False, int(g.integers(90, 255)), thick, cv2.LINE_AA, 3)
    return im / 255.
def tile(kind, nu, nv, world, S=512, plies=0, bump=1.):
    """colour (light and dark only, the dye is a number), normal (fibres and plies: the stitches themselves are in the shape) and
    shade. nu, nv: how many repeats across and up. world: how wide the square is on her."""
    Y, X_ = np.mgrid[0:S, 0:S]; u, v = (X_ + .5) / S * nu, (1 - (Y + .5) / S) * nv; f1, f2 = noise(S, 1.1, 1.1, 1), noise(S, 5, 5, 2)
    if kind == 'felt':
        mat = hairs(S, 5200, S * .06, 5); mat2 = hairs(S, 700, S * .11, 6); lump = noise(S, 14, 14, 7); col = .88 + .12 * mat - .035 * np.clip(-lump, 0, 2) + .10 * mat2 - .05 * (mat < .05); high = mat * .5 + mat2 * .5 + lump * .16; ao = np.ones((S, S)); amp = .0028
    else:
        h, leg, a, s = {'stocking': stocking, 'ribbing': ribbing, 'cord': cord}[kind](u, v); wrap = lambda i: np.random.default_rng(9).standard_normal(4096)[np.mod(i, 4096)]
        # the same stitch at both edges of the square has to be the same stitch
        leg = {'stocking': lambda: stocking(np.mod(u, nu), v)[1], 'ribbing': lambda: ribbing(np.mod(u, nu), v)[1], 'cord': lambda: cord(np.mod(u, nu), v)[1]}[kind]() ; t = wrap(leg)
        if kind == 'cord': strand = noise(S, 1.0, 9, 3) * .55 + noise(S, 2.2, 3, 4) * .45; lie = hairs(S, 4200, S * .04, 8); twist = np.zeros((S, S))
        else:
            lean = 1.18 if kind == 'stocking' else .5; one, two = hairs(S, 5200, S * .05, 8, slant=-lean), hairs(S, 5200, S * .05, 9, slant=np.pi + lean); right = a * 0 + ((np.mod(u, 1) > .5) if kind == 'stocking' else 0); lie = np.where(right > 0, one, two) if kind == 'stocking' else two
            twist = np.cos((a * plies + s * 2.1) * np.pi); strand = noise(S, 1.4, 4, 3) * .5 + noise(S, 3, 3, 4) * .3
        fall = smooth(.0, .62, h); col = (.74 + .055 * strand + .15 * lie + .05 * twist + .035 * t) * ((.70 + .30 * fall) if kind == 'cord' else (.60 + .40 * fall)); high = strand * .16 + lie * .38 + twist * .40; ao = (.30 + .70 * smooth(.02, .7, h)) if kind == 'cord' else .20 + .80 * smooth(.04, .74, h); amp = .0021
    col = np.clip(col + .012 * f1 + .012 * f2, 0, 1); step = world / S; H = high * amp * bump; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * step); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * step)
    N = np.dstack([-gx, gy, np.ones((S, S))]); N[:, :, :2] = np.clip(N[:, :, :2], -1.1, 1.1); N /= np.linalg.norm(N, axis=2)[:, :, None]
    pic = lambda q: Image.fromarray(np.uint8(np.round(np.clip(q, 0, 1) * 255))); return [pic(np.repeat(col[:, :, None], 3, 2)), pic(N * .5 + .5), pic(np.repeat(ao[:, :, None], 3, 2)).resize((S // 2, S // 2), 3)]

# ---------- cloth
def grid(nu, nv, flip=False):
    i = (np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)).ravel(); f = np.vstack([np.c_[i, i + 1, i + nu], np.c_[i + 1, i + nu + 1, i + nu]]); return f[:, ::-1] if flip else f
def tube(place, relief, us, vs, amp, uv, e=2e-3):
    """place(u, v) -> points on the plain shape. relief(u, v) -> 0..1. The first and last column share a seam. Lit by the raised surface."""
    U, Vv = np.meshgrid(us, vs); u, v = U.ravel(), Vv.ravel(); eu, ev = (us[-1] - us[0]) * e, (vs[-1] - vs[0]) * e
    def base(u, v): p = place(u, v); a, b = place(u + eu, v) - place(u - eu, v), place(u, v + ev) - place(u, v - ev); n = np.cross(a, b); return p, n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    def up(u, v): p, n = base(u, v); return p + n * (relief(u, v) * amp(u, v))[:, None]
    p, n0 = base(u, v); q = up(u, v); a, b = up(u + eu, v) - up(u - eu, v), up(u, v + ev) - up(u, v - ev); n = np.cross(a, b); ln = np.linalg.norm(n, axis=1); n = np.where((ln > 1e-10)[:, None], n / np.maximum(ln, 1e-12)[:, None], n0); n = n * .8 + n0 * .2; n /= np.linalg.norm(n, axis=1)[:, None]
    return {'v': q, 'n': n, 'n0': n0, 'uv': uv(u, v), 'f': grid(len(us), len(vs)), 'nu': len(us), 'u': u, 'w_': v, 'base': p, 'h': relief(u, v)}
def outward(m, centre):
    """Turns a piece the right way out if its faces look inward. centre(points) is what's inside it."""
    a, b, c = (m['v'][m['f'][:, i]] for i in range(3)); g = np.cross(b - a, c - a); k = (g * ((a + b + c) / 3 - centre((a + b + c) / 3))).sum() > 0
    if not k: m['f'] = m['f'][:, ::-1]
    if (m['n0'] * (m['base'] - centre(m['base']))).sum() < 0: raise SystemExit('a piece is lit from the inside: turn its columns round')
    return m
def tidy(m):          # flat triangles go
    a, b, c = (m['v'][m['f'][:, i]] for i in range(3)); m['f'] = m['f'][np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-10]; return m
def fuzz(m, step, lift, colour, world=.1174, some=1.):
    """The soft halo: the same surface a little higher, printed with fibres. It takes its points' own weights."""
    nu = m['nu']; rows = len(m['v']) // nu; I = np.arange(rows * nu).reshape(rows, nu); cols = np.unique(np.r_[np.arange(0, nu, step[0]), nu - 1]); rs = np.unique(np.r_[np.arange(0, rows, step[1]), rows - 1]); k = I[np.ix_(rs, cols)].ravel(); v = m['base'][k] + m['n0'][k] * lift
    q = v.reshape(len(rs), len(cols), 3); du = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=1), axis=2).mean(0))]; dv = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=2).mean(1))]; wrap = max(1, round(du[-1] / world)) / du[-1]
    uv = np.c_[np.tile(du * wrap, len(rs)), np.repeat(dv / world, len(cols))]; f = grid(len(cols), len(rs)); f = f if m['turn'] else f[:, ::-1]
    c = np.tile(np.r_[colour, some], (len(v), 1)); return tidy({'v': v, 'n': m['n0'][k], 'uv': uv, 'f': f, 'W': m['W'][k], 'c': c})
def strands(m, count, colour, long=.030, wide=.0012, stray=.12, lift=.10):
    """Loose wool lying on the cloth, with a few flyaways. Five points to a fibre, each following the bones of the spot it grows from."""
    a, b, c = (m['v'][m['f'][:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) * m['grow'][m['f'][:, 0]]; t = rng.choice(len(ar), count, p=ar / ar.sum()); r = rng.random((count, 2)); r = np.where(r.sum(1)[:, None] > 1, 1 - r, r); B = np.c_[1 - r.sum(1), r]; F = m['f'][t]
    p, n = (np.einsum('ij,ijk->ik', B, m[k][F]) for k in ('v', 'n')); n /= np.linalg.norm(n, axis=1)[:, None]; W = np.einsum('ij,ijk->ik', B, m['W'][F]); d = rng.normal(size=(count, 3)); d -= n * (d * n).sum(1)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]; s = np.cross(n, d); L = long * rng.uniform(.6, 1.45, count); S = rng.random(count) < stray; up = np.where(S, rng.uniform(.35, .9, count), lift * rng.uniform(.3, 1.6, count)); bend = rng.uniform(-1, 1, count) * np.where(S, 2.2, .9)
    at = lambda q: p + n * .0014 + d * (L * q)[:, None] + n * (L * up * np.sin(q * 2.2))[:, None] + s * (L * bend * q * q * .5)[:, None]; w = s * (wide * rng.uniform(.6, 1.3, count))[:, None] / 2; v = np.stack([at(0) - w, at(0) + w, at(.55) - w * .8, at(.55) + w * .8, at(1.)], 1).reshape(-1, 3); k = np.arange(count)[:, None] * 5
    tint = np.clip(colour * rng.uniform(.82, 1.22, (count, 1)), 0, 1); return {'v': v, 'n': np.repeat(n, 5, 0), 'f': np.vstack([k + [0, 1, 2], k + [1, 3, 2], k + [2, 3, 4]]).reshape(3, count, 3).transpose(1, 0, 2).reshape(-1, 3), 'W': np.repeat(W, 5, 0), 'c': np.repeat(np.c_[tint, np.ones(count)], 5, 0)}

# ---------- the file
def write(path, pieces, cloths):
    """pieces: [(node name, [(cloth, mesh)])]. cloths: {key: (material name, dye in linear light, pictures or None, more)}."""
    blob, views, acc, images, tex, mats, at = bytearray(), [], [], [], [], [], {}
    def view(b, target=None): blob.extend(b'\0' * (-len(blob) % 4)); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), **({'target': target} if target else {})}); blob.extend(b); return len(views) - 1
    def put(a, typ, comp, target=34962, norm=False, box=False): acc.append({'bufferView': view(a.tobytes(), target), 'componentType': comp, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {}), **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if box else {})}); return len(acc) - 1
    def picture(im, name): b = io.BytesIO(); im.save(b, 'PNG'); images.append({'name': name, 'mimeType': 'image/png', 'bufferView': view(b.getvalue())}); tex.append({'source': len(images) - 1, 'sampler': 0}); return {'index': len(tex) - 1}
    for key, (name, dye, pics, more) in cloths.items():
        m = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': [*map(float, dye), 1.], 'metallicFactor': 0}, **more}
        if pics: t = [picture(p, f'{key} {k}') for p, k in zip(pics, ('colour', 'normal', 'occlusion'))]; m['pbrMetallicRoughness']['baseColorTexture'] = t[0]; m.update({k: q for k, q in zip(('normalTexture', 'occlusionTexture'), t[1:])})
        at[key] = len(mats); mats.append(m)
    meshes, nodes = [], [dict(b) for b in BONES]; back = {j: i for i, j in enumerate(JOINTS)}
    for b in nodes: b['children'] = [back[c] for c in b.get('children', []) if c in back]; b['children'] or b.pop('children')
    for name, prims in pieces:
        out = []
        for key, m in prims:
            j, w = four(m['W']); a = {'POSITION': put(m['v'].astype('<f4'), 'VEC3', 5126, box=True), 'NORMAL': put(m['n'].astype('<f4'), 'VEC3', 5126)}
            if 'uv' in m: a['TEXCOORD_0'] = put(np.c_[m['uv'][:, 0], 1 - m['uv'][:, 1]].astype('<f4'), 'VEC2', 5126)
            a['COLOR_0'] = put(np.round(np.clip(m['c'], 0, 1) * 255).astype('u1'), 'VEC4', 5121, norm=True); a['JOINTS_0'] = put(j, 'VEC4', 5121); a['WEIGHTS_0'] = put(w, 'VEC4', 5121, norm=True); out.append({'attributes': a, 'indices': put(m['f'].astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': at[key]})
        meshes.append({'name': name, 'primitives': out}); nodes.append({'name': name, 'mesh': len(meshes) - 1, 'skin': 0})
    nodes.append({'name': 'Outfit', 'children': [0, *range(22, len(nodes))]}); ibm = put(IBM.reshape(22, 16).astype('<f4'), 'MAT4', 5126, None)
    g = {'asset': {'version': '2.0', 'generator': 'experiments/player-outfits'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes, 'skins': [{'joints': list(range(22)), 'inverseBindMatrices': ibm, 'skeleton': 0}], 'materials': mats, 'images': images, 'textures': tex, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
    blob.extend(b'\0' * (-len(blob) % 4)); g['buffers'][0]['byteLength'] = len(blob); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    Path(path).write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(path, {n: sum(len(m['f']) for _, m in p) for n, p in pieces}, 'triangles', sum(len(m['f']) for _, p in pieces for _, m in p))


def join_inseam(main, inside, width, depth, columns):
    """Match the two rails below the fork before blending normals and mirroring."""
    # The torso axis lies OUTSIDE each leg. Trust the oriented grid here.
    for key in ('v', 'W'):
        outer = main[key].reshape(-1, width, main[key].shape[-1])
        inner = inside[key].reshape(-1, columns, inside[key].shape[-1])
        inner[:, [0, -1]] = outer[:depth + 1, [-1, 0]]
    p = main['v'].reshape(-1, width, 3)
    n = main['n'].reshape(p.shape)
    du = np.gradient(p, axis=1)
    dv = np.gradient(p, axis=0)
    outward = np.cross(du, dv)[:depth + 1]
    outward /= np.linalg.norm(outward, axis=2, keepdims=True)
    # The old edge normals also suppressed X for a nonexistent centre seam.
    rail = n[:depth + 1]
    wrong = (rail * outward).sum(2) < 0
    wrong[:depth, [0, -1]] = True
    rail[wrong] = outward[wrong]
