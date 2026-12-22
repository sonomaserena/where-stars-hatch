"""How thick is each strand of yarn? Measured from the shape alone, in the model's own units.

  python3 strand_width.py MODEL.glb [MORE.glb ...]            what each part measures, for a labelled model (dress.py's or bake_maps.py's)
  python3 strand_width.py --same SOURCE.glb BUILT.glb         fails (exit 1) if any strand was thickened, thinned or moved

From a point on a strand it walks round the strand, both ways, until the surface turns back up out of a crease. The two walks together are the width.
Nothing here changes a model."""
import json, struct, sys
import numpy as np
from scipy.spatial import cKDTree

def read(path):
    raw = open(path, 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; return json.loads(raw[20:20 + nj]), raw[28 + nj:]
def acc(G, blob, i):
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; dt = np.dtype({5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1', 5120: 'i1', 5122: '<i2'}[a['componentType']])
    st = v.get('byteStride') or n * dt.itemsize; at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.lib.stride_tricks.as_strided(np.frombuffer(blob, 'u1', st * (a['count'] - 1) + n * dt.itemsize, at).view('u1'), (a['count'], n * dt.itemsize), (st, 1)).copy().view(dt).reshape(a['count'], n)

def weld(V, F):
    q, first, node = np.unique(np.round(V * 1e5), axis=0, return_index=True, return_inverse=True); f = node.ravel()[F]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; return V[first], f, node.ravel()
def normals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = np.zeros_like(V)
    for k in range(3): np.add.at(n, F[:, k], fn)
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
def across(V, F, N, rounds=5):
    '''The way round each strand: the direction the surface bends most.'''
    e = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); d = V[e[:, 1]] - V[e[:, 0]]; el = np.linalg.norm(d, axis=1) + 1e-12; dn = N[e[:, 1]] - N[e[:, 0]]
    bend = np.einsum('ij,ij->i', dn, d) / el; w = np.exp(15 * np.minimum(0, bend + .06)); T = np.zeros((len(V), 9)); ten = (dn[:, :, None] * dn[:, None, :]).reshape(-1, 9) / el[:, None] ** 2 * w[:, None]
    for a in (0, 1): np.add.at(T, e[:, a], ten)
    W = np.zeros(len(V)); [np.add.at(W, e[:, a], w) for a in (0, 1)]
    for _ in range(rounds): S = np.zeros_like(T); np.add.at(S, e[:, 0], T[e[:, 1]] * w[:, None]); np.add.at(S, e[:, 1], T[e[:, 0]] * w[:, None]); T = .3 * T + .7 * S / (W[:, None] + 1e-9)
    c = np.linalg.eigh(T.reshape(-1, 3, 3))[1][:, :, 2]; c -= N * np.einsum('ij,ij->i', c, N)[:, None]; return c / (np.linalg.norm(c, axis=1)[:, None] + 1e-9), float(np.median(el))

def widths(V, F, at, reach=.40, step=None):
    '''Strand width at the vertices listed in `at`. nan where no crease is met on both sides.'''
    N = normals(V, F); C, el = across(V, F, N); step = step or max(.0025, el * .45); tree = cKDTree(V); total = np.zeros(len(at)); ok = np.ones(len(at), bool)
    for side in (1, -1):
        p = V[at].copy(); d = C[at] * side; n0 = N[at].copy(); fall = np.zeros(len(at)); low = np.zeros(len(at)); go = np.zeros(len(at)); found = np.zeros(len(at), bool); live = np.ones(len(at), bool)
        for i in range(int(reach / step)):
            q = p + d * step; dist, j = tree.query(q, 4); w = 1 / (dist + 1e-6); w /= w.sum(1)[:, None]; n = np.einsum('ij,ijk->ik', w, N[j]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; s = np.einsum('ij,ijk->ik', w, V[j]); q = q - n * np.einsum('ij,ij->i', q - s, n)[:, None]
            turn = np.einsum('ij,ij->i', np.cross(n0, n), np.cross(n0, d)); fall += np.where(live, turn, 0)                 # how far it has tipped over since the start. It grows round a strand and drops back in a crease
            top = np.maximum(low, fall); hit = live & (top - fall > .30) & (top > .15); found |= hit; live &= ~hit; low = top; go += live * np.linalg.norm(q - p, axis=1)
            d = d - n * np.einsum('ij,ij->i', d, n)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; p, n0 = q, n
            if not live.any(): break
        total += go; ok &= found
    return np.where(ok, total, np.nan)

def field(V, F, mask, count=6000, seed=3):
    '''One smooth width for every vertex in `mask`: many samples, then the lower-middle of the nearest ones (a missed crease only ever reads too wide).'''
    idx = np.flatnonzero(mask); rng = np.random.default_rng(seed); at = rng.choice(idx, min(count, len(idx)), replace=False); w = widths(V, F, at); good = np.isfinite(w); out = np.full(len(V), np.nan)
    if good.sum() < 20: return out, w[good]
    k = min(25, good.sum()); near = cKDTree(V[at[good]]).query(V[idx], k)[1]; out[idx] = np.percentile(w[good][near], 30, axis=1); return out, w[good]

def parts(path):
    '''[(name, V, F)] for each yarn in a labelled or baked file, else each mesh in it.'''
    G, blob = read(path); out = []; world = {}
    def walk(i, M):
        n = G['nodes'][i]; L = np.eye(4)
        if 'matrix' in n: L = np.array(n['matrix']).reshape(4, 4).T
        else:
            x, y, z, w = n.get('rotation', [0, 0, 0, 1]); L[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * n.get('scale', [1, 1, 1]); L[:3, 3] = n.get('translation', [0, 0, 0])
        world[i] = np.eye(4) if 'skin' in n else M @ L
        for c in n.get('children', []): walk(c, M @ L)
    for i in G['scenes'][G.get('scene', 0)]['nodes']: walk(i, np.eye(4))
    for i, n in enumerate(G['nodes']):
        if 'mesh' not in n: continue
        for pr in G['meshes'][n['mesh']]['primitives']:
            V = acc(G, blob, pr['attributes']['POSITION']).astype(float) @ world[i][:3, :3].T + world[i][:3, 3]; F = acc(G, blob, pr['indices']).reshape(-1, 3).astype(int)
            if '_FLOW' in pr['attributes']:
                L = acc(G, blob, pr['attributes']['_FLOW'])[:, 3]; names = G.get('extras', {}).get('clothes', ['Skin felt', 'Honey yarn', 'Silver yarn', 'Knit', 'Ribbing', 'Sage felt', 'Boot felt'])
                for k, nm in enumerate(names):
                    if (L == k).any(): out.append((nm, V, F, L == k))
            else: out.append((G['materials'][pr['material']]['name'] if 'material' in pr else G['meshes'][n['mesh']].get('name', 'mesh'), V, F, None))
    return out

if __name__ == '__main__':
    args = sys.argv[1:]
    if args[0] == '--same':
        a, b = (dict((n, (V, F, m)) for n, V, F, m in parts(p)) for p in args[1:3]); bad = 0
        for n in b:                                                 # the loose wool, face and glasses are new pieces, so they have nothing to match
            if n not in a: continue
            Va = np.vstack([q[0] for q in a.values()]); Vb = b[n][0][np.unique(b[n][1])] if b[n][2] is None else b[n][0][b[n][2]]; move = cKDTree(Va).query(Vb)[0].max(); ok = move < 2e-5; bad += not ok; print(f'{n:14} furthest any point moved: {move:.6f}', 'same' if ok else 'CHANGED')
        sys.exit(1 if bad else 0)
    for p in args:
        print(p)
        for n, V, F, m in parts(p):
            if m is None and not any(w in n.lower() for w in ('yarn', 'hair', 'knit', 'rib', 'sweater')): continue
            v, f, node = weld(V, F); mk = np.ones(len(v), bool)
            if m is not None: mk = np.zeros(len(v), bool); mk[node[m]] = True
            else: mk = np.zeros(len(v), bool); mk[np.unique(f)] = True
            w = widths(v, f, np.random.default_rng(3).choice(np.flatnonzero(mk), min(3000, mk.sum()), replace=False)); g = w[np.isfinite(w)]
            print(f'  {n:34} strand width', *(np.percentile(g, (10, 30, 60)).round(4) if len(g) > 20 else ['too few creases to tell']), f' ({len(g)} of {len(w)} samples)')
