"""Sculpts the player's Afro-textured hair in yarn (CH-11, page 1; build plan 2.3 and 2.18). From the repository root:

  python3 experiments/player-yarn/hair.py afro|puffs|locs|braids OUT.glb

Every curl is a short thick rope wound round on itself, set on a rounded volume fitted to the head in fit.py. Coordinates are the
game's, measured from the player's Head bone, so the finished piece hangs from that bone with nothing to undo. The shade between the
curls is worked out here and kept in the points (red), so one small picture of spun wool serves every style. No colour is kept: dye
is the game's. Hair that hangs (locs, box braids) also gets a ring of small bones, so the game can let it swing. Needs numpy, scipy, scikit-image, trimesh and embreex."""
import json, struct, sys
from pathlib import Path
import numpy as np, trimesh
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import fit, yarn, wool

BONE = np.array([0, 1.09, .03])
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
rng = np.random.default_rng(11)


def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ball(p, c, r): q = (p - c) / r; n = np.linalg.norm(q, axis=1); return (n - 1) * np.min(r) * (.6 + .4 * n / np.maximum(n, 1))


def surface(f, lo, hi, step):
    axes = [np.arange(a, b, step) for a, b in zip(lo, hi)]; g = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
    v, t, _, _ = marching_cubes(f(g.reshape(-1, 3)).reshape(g.shape[:3]), 0); m = trimesh.Trimesh(v * step + lo, t); m.fix_normals(); return m


def scatter(m, gap, seed=3):
    """Points spread evenly over a surface, each at least a gap from the next."""
    p, f = trimesh.sample.sample_surface(m, int(m.area / gap**2 * 40), seed=seed); far = np.ones(len(p), bool); tree = cKDTree(p); keep = []
    for i in range(len(p)):
        if far[i]: keep.append(i); far[tree.query_ball_point(p[i], gap)] = False
    return p[keep], m.face_normals[f[keep]]


class Piece:
    """Points, faces and, along each rope, how far along it a point is and how far round."""
    def __init__(self): self.v, self.f, self.uv, self.n, self.at, self.way, self.phi = [], [], [], [], 0, 0., []          # way: which side of the head the rope being made hangs on
    def add(self, v, f, uv, n): self.phi.append(np.full(len(v), self.way)); self.v.append(v); self.f.append(f + self.at); self.uv.append(uv); self.n.append(n); self.at += len(v)
    def rope(self, path, radii, sides, start=0., ends=((.62, .78), (.98, .15))):
        p = np.asarray(path, float); r = np.broadcast_to(radii, len(p)); t, x, y = yarn.frames(p); a = np.linspace(0, 2 * np.pi, sides + 1)
        ring = np.cos(a)[:, None] * x[:, None] + np.sin(a)[:, None] * y[:, None]; s = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()] + start
        # round ends: two more rings, drawn in, and a point
        def end(i, d): return [(p[i] + d * t[i] * r[i] * u + ring[i] * r[i] * w, unit(ring[i] * w + d * t[i] * u), s[i] + d * r[i] * u) for u, w in ends]
        rows = [*end(0, -1)[::-1], *[(p[i] + ring[i] * r[i], ring[i], s[i]) for i in range(len(p))], *end(-1, 1)]
        k = sides + 1; v = np.vstack([q[0] for q in rows]); n = np.vstack([q[1] for q in rows]); around = max(1, round(2 * np.pi * np.max(r) / wool.WIDE))
        uv = np.stack([np.repeat([q[2] for q in rows], k) / wool.LONG, np.tile(a / (2 * np.pi) * around, len(rows))], 1)
        i = (np.arange(len(rows) - 1)[:, None] * k + np.arange(sides)).ravel(); self.add(v, np.vstack([np.c_[i, i + 1, i + k], np.c_[i + 1, i + k + 1, i + k]]), uv, n)


def curl(out, at, way, r, size=.98, turns=1.3, sides=8, rings=11, lean=1.5):
    """One tight curl: the rope comes up out of the hair, arches over and tucks its own end in."""
    side = unit(np.cross(way, unit(rng.normal(size=3)))); axis = unit(side + way * rng.uniform(-lean, lean)); a = unit(way - axis * (way @ axis)); b = np.cross(axis, a); hand = rng.choice([-1, 1])
    k = np.linspace(0, 1, rings); th = hand * 2 * np.pi * (turns * (k - .5)); R = r * size * (1 - .16 * k)
    p = at + a * (np.cos(th) * R)[:, None] + b * (np.sin(th) * R)[:, None] + axis * np.sign(axis @ way or 1) * ((k - .5) * r * 1.5 * turns)[:, None]
    out.rope(p, r * np.interp(k, [0, .25, .6, .88, 1], [.55, .9, 1.06, 1, .82]), sides, rng.uniform(0, wool.LONG))


def spiral(out, guide, r, wide, pitch, sides=6):
    """A loose curl that got away."""
    g = np.asarray(guide, float); s = np.r_[0, np.linalg.norm(np.diff(g, axis=0), axis=1).cumsum()]; q = np.linspace(0, s[-1], max(8, int(s[-1] / pitch * 11))); g = np.stack([np.interp(q, s, c) for c in g.T], 1)
    _, x, y = yarn.frames(g); th = 2 * np.pi * q / pitch * rng.choice([-1, 1]) + rng.uniform(0, 6); grow = wide * np.clip(q / s[-1] * 4, .15, 1) * (1 - .25 * q / s[-1])
    out.rope(g + (np.cos(th) * grow)[:, None] * x + (np.sin(th) * grow)[:, None] * y, r * np.linspace(1, .72, len(g)), sides, rng.uniform(0, wool.LONG))


def finish(ropes, under, head, out, wisps, style, tile=wool.spun, swing=None, gold=None, long=(.022, .062), lift=.42, deep=1.6, curly=.5):
    v, f, uv, n = (np.vstack(q) for q in (ropes.v, ropes.f, ropes.uv, ropes.n)); phi = np.concatenate(ropes.phi); solid = trimesh.util.concatenate([trimesh.Trimesh(v, f, process=False), under, head]); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(solid)
    def open_sky(p, q, reach, rays):          # how much of the sky each point sees, and whether it can be seen from far away at all
        d = unit(np.random.default_rng(1).normal(size=(rays, 3))); sky = np.zeros(len(p)); total = np.zeros(len(p)); far = np.zeros(len(p), bool)
        for w in d:
            c = q @ w; i = np.flatnonzero(c > .05); o = p[i] + q[i] * .0015; hit, who, _ = ray.intersects_location(o, np.tile(w, (len(i), 1)), multiple_hits=False); dist = np.full(len(i), 9.); dist[who] = np.linalg.norm(hit - o[who], axis=1)
            far[i[dist > 8]] = True; sky[i] += c[i] * np.clip(dist / reach, 0, 1); total[i] += c[i]
        return sky / np.maximum(total, 1e-6), far
    ao, far = open_sky(v, n, .16, 96); c = v[f].mean(1); fn = unit(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])); far2 = open_sky(c, fn, .16, 96)[1]
    ao = np.clip((ao - .14) / .60, 0, 1) ** deep          # the tops of the curls stay clean, the gaps between go deep
    keep = far[f].any(1) | far2; print('kept', keep.sum(), 'of', len(f)); f = f[keep]; ids, inv = np.unique(f, return_inverse=True); v, uv, n, ao, phi, f = v[ids], uv[ids], n[ids], ao[ids], phi[ids], inv.reshape(-1, 3)
    uao = open_sky(under.vertices, under.vertex_normals, .16, 96)[0] * .6; uf = under.faces; ids, inv = np.unique(uf, return_inverse=True); uv2 = np.stack([under.vertices[ids] @ [1, .6, 0], under.vertices[ids] @ [0, .5, 1]], 1) / [wool.LONG, wool.WIDE]
    V, N, U, A = np.vstack([v, under.vertices[ids]]), np.vstack([n, under.vertex_normals[ids]]), np.vstack([uv, uv2]), np.r_[ao, uao[ids] * .8]; F = np.vstack([f, inv.reshape(-1, 3) + len(v)])
    # loose wool: short fibres lying along the ropes, their ends lifting off
    area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) * np.clip(ao[f].mean(1) - .25, 0, 1); pick = rng.choice(len(f), wisps, p=area / area.sum()); w = rng.dirichlet([1, 1, 1], wisps)[..., None]
    root = (v[f[pick]] * w).sum(1); up = unit((n[f[pick]] * w).sum(1)); lie = unit(np.cross(up, rng.normal(size=(wisps, 3)))); L = rng.uniform(*long, wisps)[:, None]; bend = rng.uniform(-curly, curly, wisps)[:, None]; side = np.cross(up, lie); wide = .00085
    WV, WN, WF, WA = [], [], [], []
    for k in range(4): s = k / 3; p = root + lie * L * s * .9 + side * L * bend * s * s + up * (.001 + L * lift * s * s); WV += ([p + side * wide * (1 - .5 * s), p - side * wide * (1 - .5 * s)] if k < 3 else [p]); WN += [up] * (2 if k < 3 else 1)
    b = np.arange(wisps); at = lambda k: b + k * wisps
    for q in ((0, 1, 2), (1, 3, 2), (2, 3, 4), (3, 5, 4), (4, 5, 6)): WF.append(np.stack([at(i) for i in q], 1))
    light = rng.uniform(.55, 1, wisps); still = np.full(len(under.vertices[ids]), np.nan); parts = [('Hair yarn', V, N, F, U, A, np.r_[phi, still]), ('Loose wool', np.vstack(WV), np.vstack(WN), np.vstack(WF), None, np.tile(light, 7), np.tile(phi[f[pick, 0]], 7))]
    if gold: g = [np.vstack(q) for q in (gold.v, gold.n, gold.f)]; parts.append(('Thread', *g, None, np.clip(.35 + open_sky(g[0], g[1], .05, 64)[0], 0, 1), np.concatenate(gold.phi)))
    write(out, style, parts, tile, swing); print(style, 'yarn', len(F), 'loose', wisps * 5, 'gold', len(parts[2][3]) if gold else 0, 'triangles; lowest', V[:, 1].min().round(3))


def write(path, style, pieces, tile, swing):
    blob, views, acc, prims = bytearray(), [], [], []
    def put(a, kind, comp, target, norm=False, box=False):
        blob.extend(b'\0' * (-len(blob) % 4)); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': target}); blob.extend(a.tobytes()); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': a.size if kind == 'SCALAR' else len(a), 'type': kind}
        if norm: q['normalized'] = True
        if box: q.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        acc.append(q); return len(acc) - 1
    for k, (name, v, n, f, uv, ao, phi) in enumerate(pieces):
        c = np.full((len(v), 4), 255, 'u1'); c[:, :3] = np.round(np.clip(ao, 0, 1) * 255).astype('u1')[:, None]
        a = {'POSITION': put((v - BONE).astype('<f4'), 'VEC3', 5126, 34962, box=True), 'NORMAL': put(n.astype('<f4'), 'VEC3', 5126, 34962), 'COLOR_0': put(c, 'VEC4', 5121, 34962, True)}
        if uv is not None: a['TEXCOORD_0'] = put(uv.astype('<f4'), 'VEC2', 5126, 34962)
        if swing: j, w = swing.hold(v, phi); a['JOINTS_0'] = put(j, 'VEC4', 5121, 34962); a['WEIGHTS_0'] = put(w, 'VEC4', 5121, 34962, True)
        prims.append({'attributes': a, 'indices': put(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': k})
    pics = []
    for b in wool.pictures(tile): blob.extend(b'\0' * (-len(blob) % 4)); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b)}); blob.extend(b); pics.append(len(views) - 1)
    blob.extend(b'\0' * (-len(blob) % 4)); rough = {'metallicFactor': 0, 'roughnessFactor': 1}
    G = {'asset': {'version': '2.0', 'generator': 'experiments/player-yarn/hair.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'Hair ' + style, 'mesh': 0}], 'meshes': [{'name': 'Hair ' + style, 'primitives': prims}],
         'materials': [{'name': 'Hair yarn', 'pbrMetallicRoughness': {**rough, 'baseColorTexture': {'index': 0}}, 'normalTexture': {'index': 1}}, {'name': 'Loose wool', 'doubleSided': True, 'pbrMetallicRoughness': rough}],
         'textures': [{'source': 0, 'sampler': 0}, {'source': 1, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'images': [{'name': n, 'mimeType': 'image/png', 'bufferView': b} for n, b in zip(('Wool colour', 'Wool normal'), pics)],
         'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    if any(p[0] == 'Thread' for p in pieces): G['materials'].append({'name': 'Thread', 'pbrMetallicRoughness': {**rough, 'baseColorFactor': [*GOLD, 1]}})
    if swing:
        at = swing.joints - BONE; first = 1; up = np.arange(len(at)) - 1; n = len(at) // 3; G['nodes'][0]['skin'] = 0; G['nodes'].append({'name': 'Sway', 'children': [2 + 3 * i for i in range(n)]}); G['scenes'][0]['nodes'] = [0, 1]
        for i, p in enumerate(at): G['nodes'].append({'name': f'Sway {i // 3} {"abc"[i % 3]}', 'translation': (p if i % 3 == 0 else p - at[i - 1]).tolist(), **({'children': [i + 3]} if i % 3 < 2 else {})})
        inv = np.tile(np.eye(4, dtype='<f4'), (1 + len(at), 1, 1)); inv[1:, 3, :3] = -at; G['skins'] = [{'joints': list(range(1, 2 + len(at))), 'skeleton': 1, 'inverseBindMatrices': put(inv.reshape(-1, 16), 'MAT4', 5126, None)}]; views[-1].pop('target')
        blob.extend(b'\0' * (-len(blob) % 4)); G['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); Path(path).write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)


def head():
    """The closed fitting head, and the part of it the old skin doesn't reach, a hair's breadth in: the scalp under every style."""
    d = fit.fit(fit.SOURCE); m = trimesh.Trimesh(d['points'], d['faces'], process=False); m.fix_normals(); old = len(d['original']); own = np.arange(len(m.vertices)) >= old; scalp = m.submesh([own[m.faces].all(1)], append=True, repair=False)
    for _ in range(4): own[m.faces[own[m.faces].any(1)]] = True          # well past the old edge, so no light gets between them
    cap = m.submesh([own[m.faces].any(1)], append=True, repair=False); cap.vertices = cap.vertices - cap.vertex_normals * .007; return m, cap.simplify_quadric_decimation(face_count=1500), scalp, d
EAR = np.array([.47, 1.315, .06])
def ears(p, by): return np.linalg.norm((np.abs(p * [1, 0, 0]) + p * [0, 1, 1] - EAR) / [1, 1.25, 1], axis=1) > by
def clear(H, p, by): return trimesh.proximity.signed_distance(H, p) < by
def window(p):
    """The face, ears and neck, left clear: a rounded opening that widens toward the front."""
    x, y, z = p.T; f = np.clip(z + .02, 0, None); a = .452 + .45 * f; b = .335 + .12 * f; q = np.hypot(x / a, (y - 1.275) / b); return np.maximum((q - 1) * .33, -.03 - z)


def afro(out):
    H, cap, scalp, _ = head(); lo, hi = np.array([-.8, .95, -.85]), np.array([.8, 2.2, .7])
    def shape(p):
        full = smin(ball(p, [0, 1.515, -.105], np.array([.615, .545, .55])), ball(p, [0, 1.34, -.20], np.array([.47, .30, .39])), .12)
        lumps = .014 * np.sin(p[:, 0] * 11 + 1) * np.sin(p[:, 1] * 12) * np.sin(p[:, 2] * 11 + 2); cut = -window(p); return -smin(-(full + lumps), -np.maximum(cut, 1.125 - p[:, 1]), .05)
    m = surface(shape, lo, hi, .022); p, n = scatter(m, .058); ok = clear(H, p, .012) & ears(p, .105); p, n = p[ok], n[ok]; ropes = Piece()
    # the hairline: smaller curls growing on the scalp itself, wherever the big shape leaves it bare
    q, w = scatter(scalp, .046, 5); bare = (shape(q) > -.012) & (q[:, 1] > 1.13) & ears(q, .115); p, n, big = np.vstack([p, q[bare]]), np.vstack([n, w[bare]]), np.r_[np.full(len(p), .0258), np.full(bare.sum(), .0180)]
    for q, w, r in zip(p, n, big): r *= rng.uniform(.86, 1.12); curl(ropes, q + w * r * rng.uniform(-.35, .55), w, r)
    under = trimesh.util.concatenate([surface(lambda q: shape(q) + .024, lo, hi, .05), cap]); print(len(p), 'curls'); finish(ropes, under, H, out, 2600, 'afro')


def puffs(out):
    H, cap, scalp, d = head(); C = np.array([0, 1.42, 0]); ropes = Piece(); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(H)
    def on(q, lift): q = unit(q); hit, i, _ = ray.intersects_location(np.tile(C, (len(q), 1)), q, multiple_hits=False); o = np.empty_like(q); o[i] = hit; return o + q * lift
    def sweep(a, b, lift, n=26):          # over the head from one place to another, the short way
        a, b = unit(a), unit(b); w = np.arccos(np.clip(a @ b, -1, 1)); k = np.linspace(0, 1, n)[:, None]; return on((np.sin((1 - k) * w) * a + np.sin(k * w) * b) / np.sin(w), lift)
    rim = d['points'][d['rim']]
    for s in (1, -1):
        P = np.array([s * .475, 1.735, -.085]); base = unit(P - C); e = np.array([s, 1, 1])
        # from the part, front to nape, and from the hairline round the face and behind the ear: each a pair of strands twisted together
        starts = [np.array([.062, np.sin(t), np.cos(t)]) * e for t in np.radians(np.linspace(47, 226, 17))]
        side = rim[(rim[:, 0] * s > .10)]; order = np.argsort(np.arctan2(side[:, 1] - 1.42, side[:, 2] + .02)); walk = side[order[::-1]]; step = np.r_[0, np.linalg.norm(np.diff(walk, axis=0), axis=1)]; pick = np.linspace(4, len(walk) - 5, 13).astype(int)
        starts += [q - C for q in walk[pick] if ears(q[None], .10)[0]]
        starts += [np.array([s * np.sin(t), h, np.cos(t)]) for t, h in zip(np.radians([172, 160, 148, 137, 126, 117, 109, 103, 98, 94]), (-.95, -.93, -.88, -.82, -.76, -.70, -.62, -.52, -.40))]          # and up from the nape
        starts += [np.array([s * np.sin(t), h, np.cos(t)]) for t, h in zip(np.radians([177, 166, 154, 142, 131]), (-1.13, -1.12, -1.08, -1.01, -.93))]          # a lower row, so no scalp shows above the collar
        for a in starts:
            r = .0165 * rng.uniform(.92, 1.1); g = sweep(a, unit(base + rng.normal(size=3) * .10), r * 1.35)
            for line in yarn.strands(g, 'twist', r, .115, handed=s, phase=rng.uniform(0, 6), samples=9): ropes.rope(line, r * np.r_[np.linspace(.55, 1, 4), np.ones(len(line) - 4)], 7, rng.uniform(0, wool.LONG))
        lump = lambda p, c=P, z=s: ball(p, c, np.array([.262, .268, .262])) + .012 * np.sin(p[:, 0] * 17 + z) * np.sin(p[:, 1] * 16) * np.sin(p[:, 2] * 17 + 2)
        m = surface(lump, P - .4, P + .4, .02); p, n = scatter(m, .055, 4 + s); ok = clear(H, p, .02); q = p[ok]
        for c, w in zip(q, n[ok]): r = .0245 * rng.uniform(.86, 1.12); curl(ropes, c + w * r * rng.uniform(-.35, .55), w, r)
        core = surface(lambda q: lump(q) + .022, P - .4, P + .4, .045); cap = trimesh.util.concatenate([cap, core])
        # a few that wouldn't go in
        for x, y, z, long, out_ in ((.375, 1.50, .185, .19, .05), (.225, 1.64, .30, .085, .05), (.40, 1.235, -.13, .125, .05), (.23, 1.17, -.30, .085, .04), (.475, 1.52, -.02, .14, .07)):
            k = np.linspace(0, 1, 9)[:, None]; a = np.array([s * x, y, z]); away = unit(np.array([s * x, 0, z])); spiral(ropes, a + away * (.012 + out_ * np.sin(k * 1.5)) + np.array([0, -1, 0]) * long * k * rng.uniform(.9, 1.1), .0085, .0165, .042)
    finish(ropes, cap, H, out, 2600, 'puffs')


# --- hair that hangs: locs, and box braids
GOLD = (.50, .20, .035)
class Swing:
    """A ring of little bones the hair hangs from, two to a place and a mark at the tip. The game turns them (core/hair-sway.js).
    On the head the hair keeps still. Below ABOVE it goes with the first, and below BEND with the second."""
    WAYS = np.array([-155, -130, -105, -80, -55, 55, 80, 105, 130, 155, 180.]); ABOVE, BEND = (1.47, 1.33), (1.27, 1.15)
    def __init__(self, lines):          # lines: [(way, points)]
        self.joints = []
        for w in self.WAYS:
            near = [p for q, p in lines if abs((q - w + 180) % 360 - 180) < 16]; mean = lambda y: np.mean([np.hypot(*p[np.argmin(np.abs(p[len(p) // 3:, 1] - y)) + len(p) // 3][[0, 2]]) for p in near]); low = np.mean([p[-1, 1] for p in near]); a = np.radians(w)
            for y in (1.42, 1.21, low): r = mean(y); self.joints.append([np.sin(a) * r, y, np.cos(a) * r])
        self.joints = np.array(self.joints)
    def hold(self, v, phi):
        n, W = len(self.WAYS), self.WAYS; ring = np.argsort(W); lo = np.zeros(len(v), int); hi = lo.copy(); k = np.zeros(len(v)); p = np.nan_to_num(phi)
        i = np.clip(np.searchsorted(W, p), 0, n - 1); lo = np.where(p <= W[0], n - 1, np.maximum(i - 1, 0)); hi = np.where(p <= W[0], 0, i); a = np.where(lo == n - 1, -180., W[lo]); front = (p > W[4]) & (p < W[5]); k = np.clip((p - a) / np.maximum(W[hi] - a, 1e-6), 0, 1); k = np.where(front, (p > 0) * 1., k)
        ramp = lambda q: np.clip((q[0] - v[:, 1]) / (q[0] - q[1]), 0, 1); s = lambda t: t * t * (3 - 2 * t); one, two = s(ramp(self.ABOVE)) * ~np.isnan(phi), s(ramp(self.BEND)); f = np.stack([one * (1 - two) * (1 - k), one * (1 - two) * k, one * two * (1 - k), one * two * k], 1)
        j = np.stack([1 + 3 * lo, 1 + 3 * hi, 2 + 3 * lo, 2 + 3 * hi], 1); spare = 1 - f.sum(1); q = np.argmin(f, 1); r = np.arange(len(v)); j[r, q] = np.where(spare > 1e-6, 0, j[r, q]); f[r, q] = np.where(spare > 1e-6, spare, f[r, q])
        b = np.floor(f * 255).astype(int); b[r, np.argmax(f, 1)] += 255 - b.sum(1); return np.where(b > 0, j, 0).astype('u1'), b.astype('u1')


def part(lines, thick, H, still=6, rounds=110):
    """Lets the locs push each other aside until none is inside another or the head, keeping each at its own length and its root where it was."""
    n = len(lines[0]); P = np.stack(lines); rest = P.copy(); L = np.linalg.norm(np.diff(P, axis=1), axis=2, keepdims=True); own = np.repeat(np.arange(len(P)), n); R = np.repeat(thick, n) * np.tile(np.interp(np.arange(n) / n, [0, .25, 1], [.62, 1, 1]), len(P)); hold = np.clip(np.arange(n) / still, 0, 1)[None, :, None]
    for k in range(rounds):
        q = P.reshape(-1, 3); a, b = cKDTree(q).query_pairs(2 * max(thick), output_type='ndarray').T; m = own[a] != own[b]; a, b = a[m], b[m]; d = q[a] - q[b]; l = np.linalg.norm(d, axis=1); gap = (R[a] + R[b]) * .93 - l; m = gap > 0; a, b, push = a[m], b[m], unit(d[m]) * gap[m, None] * .5; move = np.zeros_like(q); count = np.zeros(len(q)); np.add.at(move, a, push); np.add.at(move, b, -push); np.add.at(count, a, 1); np.add.at(count, b, 1)
        P = P + (move / np.maximum(count, 1)[:, None] * 1.3).reshape(P.shape) * hold; P[:, 1:-1] += .5 * ((P[:, :-2] + P[:, 2:]) / 2 - P[:, 1:-1]) * hold[:, 1:-1]; P[:, -1] += .6 * (2 * P[:, -2] - P[:, -3] - P[:, -1]); P += .025 * (rest - P)
        if k % 6 == 5:
            q = P.reshape(-1, 3); near = np.flatnonzero((q[:, 1] > 1.0)); c, dist, tri = trimesh.proximity.closest_point(H, q[near]); out_ = np.einsum('ij,ij->i', q[near] - c, H.face_normals[tri]); s = np.where(out_ < 0, -dist, dist); low = s < R[near] * .9; q[near[low]] = c[low] + H.face_normals[tri[low]] * R[near[low], None] * .9; P = q.reshape(P.shape)
        for i in range(1, n): e = P[:, i] - P[:, i - 1]; P[:, i] = P[:, i - 1] + unit(e) * L[:, i - 1]
    return P


def hanging(H, d, thick, across, low):
    """Where every loc or braid goes: out of the middle parting (and, at the back, out of the crown), over the head and down. Then a second and
    a third row growing lower, which show between them. Returns [(which side it hangs on, points)]."""
    C = np.array([0, 1.42, 0]); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(H); lines, ways = [], []
    def on(q, lift): q = unit(q); hit, i, _ = ray.intersects_location(np.tile(C, (len(q), 1)), q, multiple_hits=False); o = np.empty_like(q); o[i] = hit; return o + q * np.reshape(lift, (-1, 1))
    toward = lambda way, up: np.array([np.sin(np.radians(way)) * np.cos(np.radians(up)), np.sin(np.radians(up)), np.cos(np.radians(way)) * np.cos(np.radians(up))])
    def one(root, way, lift, tip, edge=6., flick=0., sunk=.5):
        a, b = unit(root), toward(way, edge); w = np.arccos(np.clip(a @ b, -1, 1)); k = np.linspace(0, 1, 26)[:, None]; over = on((np.sin((1 - k) * w) * a + np.sin(k * w) * b) / np.sin(w), thick * np.interp(k[:, 0], [0, .3, 1], [sunk, .5 + lift, .6 + lift]))
        e = over[-1]; out_ = np.array([np.sin(np.radians(way)), 0, np.cos(np.radians(way))]); back = np.clip((abs(way) - 50) / 70, 0, 1); h = np.linspace(.02, 1, 26)[:, None]; H_ = e[1] - tip; down = e - [0, 1, 0] * h * H_ + out_ * (.03 + .11 * back * rng.uniform(.6, 1.3) + flick) * np.sin(h * 1.9)
        p = np.vstack([over, down])
        for _ in range(10): p[1:-1] += .5 * ((p[:-2] + p[2:]) / 2 - p[1:-1])
        s = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()]; lines.append(np.stack([np.interp(np.linspace(0, s[-1], 44), s, c) for c in p.T], 1)); ways.append(way)
    root = lambda t, x: np.array([x, np.sin(np.radians(t)), np.cos(np.radians(t))]); n = across
    for s in (1, -1):
        for i in range(n): k = i / (n - .5); one(root(48 + 66 * k ** .9, s * .06 * (1 - k ** 3)), s * (57 + 116 * k), 1.0 + .6 * (i % 2), low + rng.uniform(-.02, .03), sunk=.05)
        for i in range(n - 1): k = (i + .6) / (n - .5); one(toward(s * (60 + 120 * k), 44 + 10 * (i % 2)), s * (60 + 120 * k), .55, low + rng.uniform(-.01, .05) + .11 * (i in (3, 5)), 2, .05 * (i in (3, 5)), -.5)          # two of them shorter, and flicking out
        for i in range(n - 2): k = (i + 1.2) / (n - .5); one(toward(s * (70 + 110 * k), 14), s * (70 + 110 * k), .3, low + .03 + rng.uniform(-.01, .05), -10, 0, -.5)
    one(root(122, 0), 180, 1.2, low, sunk=.05)
    P = part(lines, np.full(len(lines), thick), H)
    for _ in range(12): P[:, 1:-1] += .5 * ((P[:, :-2] + P[:, 2:]) / 2 - P[:, 1:-1]); P[:, -1] = 2 * P[:, -2] - P[:, -3]          # no kinks left at the ends
    return [(np.degrees(np.arctan2(*p[-14:, [0, 2]].mean(0))), p) for p in P]


def wrap(gold, p, at, wide, turns, cord=.0085):
    """Gold thread wound round a loc, a few times over."""
    s = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()]; k = np.linspace(0, 1, turns * 8 + 1); q = s[-1] * at + (k - .5) * turns * cord * 1.75; g = np.stack([np.interp(q, s, c) for c in p.T], 1); line = np.stack([np.interp(np.linspace(q[0], q[-1], 5), s, c) for c in p.T], 1); t = unit(line[-1] - line[0]); x = unit(np.cross(t, [.3, .2, 1])); y = np.cross(t, x); th = k * turns * 2 * np.pi
    gold.rope(g + (wide + cord * .35) * (np.cos(th)[:, None] * x + np.sin(th)[:, None] * y), cord, 5)


def smooth(p, n): s = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()]; from scipy.interpolate import CubicSpline; return CubicSpline(s, p)(np.linspace(0, s[-1], n))
def outer(lines, way, y):
    """The one furthest out on that side: the one a gold band would show on."""
    near = [p for w, p in lines if abs((w - way + 180) % 360 - 180) < 11]; return max(near, key=lambda p: np.hypot(*p[np.argmin(np.abs(p[12:, 1] - y)) + 12][[0, 2]]))
def locs(out):
    H, cap, _, d = head(); r = .039; lines = hanging(H, d, r, 9, 1.03); ropes, gold = Piece(), Piece()
    for i, (way, p) in enumerate(lines):
        g = smooth(p, 38); k = np.linspace(0, 1, 38); lump = 1 + .045 * np.sin(k * rng.uniform(16, 24) + rng.uniform(0, 6)) + .035 * np.sin(k * rng.uniform(35, 50) + rng.uniform(0, 6))
        w = r * np.interp(k, [0, .12, .4, .93, 1], [.66, .88, 1, 1.05, 1.05]) * lump * rng.uniform(.94, 1.05); ropes.way = way; ropes.rope(g, w, 11, rng.uniform(0, wool.LONG), ((.36, .93), (.68, .73), (.91, .41), (1, .08)))
    for way, y, turns in ((-72, 1.24, 3), (-98, 1.30, 4), (64, 1.17, 3), (118, 1.28, 3), (-150, 1.22, 3)): p = outer(lines, way, y); s = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()]; gold.way = [w for w, q in lines if q is p][0]; wrap(gold, p, s[np.argmin(np.abs(p[12:, 1] - y)) + 12] / s[-1], r * 1.05, turns)
    finish(ropes, cap, H, out, 4600, 'locs', wool.loc, Swing(lines), gold, (.016, .042), .10, 2.3, 1.3)


def braids(out):
    H, cap, _, d = head(); r = .0136; thick = .040; lines = hanging(H, d, thick, 9, 1.03); ropes, gold = Piece(), Piece()
    for i, (way, p) in enumerate(lines):
        ropes.way = gold.way = way; n = len(p); body = p[:n - 3]; plies = yarn.strands(smooth(body, 90), 'braid', r, .152, handed=1 if way > 0 else -1, phase=rng.uniform(0, 6), samples=13); mid = np.mean(plies, 0)          # three strands, over and under each other, drawn in at the root and under the band
        for line in plies: k = np.linspace(0, 1, len(line)); ropes.rope(mid + (line - mid) * np.interp(k, [0, .05, .93, .985, 1], [.6, 1, 1, .42, .4])[:, None], r * 1.36 * np.interp(k, [0, .06, .94, 1], [.6, 1, 1, .7]), 6, rng.uniform(0, wool.LONG))
        end = np.linspace(0, 1, 5); end = np.stack([np.polyval(np.polyfit(end, c, 2), np.linspace(0, 1, 7)) for c in p[n - 5:].T], 1); ropes.rope(end, thick * np.array([.5, .58, .62, .72, .78, .74, .55]), 9, rng.uniform(0, wool.LONG))          # the loose end, under the band
        if i % 3 != 1 or abs(way) < 75: wrap(gold, p, (n - 3.6) / (n - 1), thick * .74, 3)
    finish(ropes, cap, H, out, 2600, 'braids', wool.spun, Swing(lines), gold, deep=2)


if __name__ == '__main__':
    {'afro': afro, 'puffs': puffs, 'locs': locs, 'braids': braids}[sys.argv[1]](sys.argv[2])
