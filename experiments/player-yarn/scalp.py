"""The player's skin with a whole head under the hair: python3 experiments/player-yarn/scalp.py, from the repository root.

The accepted skin stops in a ragged opening behind the hairline. This closes it with the dome from fit.py, sewn to the face point for
point, so skin can show between cornrows, at a short hairline or on a shaved head. It has ears of its own too, because the old ones were
only the part that showed past the buns. The face, hands and their blush are bare.py's own.
Writes assets/residents/player-scalp-skin.bin. The other styles keep player-bare-skin.bin."""
import json, struct, sys
from pathlib import Path
import numpy as np
import trimesh
from scipy.sparse import csr_matrix, diags, eye
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
HERE = Path(__file__).resolve().parent; A = HERE.parents[1] / 'assets/residents'; sys.path.insert(0, str(HERE))
import fit
STRIP = 168          # the narrow parting bare.py adds last, which the real scalp replaces
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def head():
    """The closed head: points, faces, and how many of the points were the face's own."""
    d = fit.fit(fit.SOURCE, 22); P, F = d['points'].copy(), d['faces']; old = (np.abs(P[:, 0]) > .3) & (np.hypot((P[:, 1] - 1.305) / .140, (P[:, 2] - .062) / .118) < 1)
    # the old ears, crescents made to sit in hair, are drawn back into the side of the head: the smoothest skin that meets what's round them
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); g = csr_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P), len(P))); L = eye(len(P)) - diags(1 / np.asarray(g.sum(1)).ravel()) @ g; B = (L.T @ L).tocsr(); a, b = np.flatnonzero(old), np.flatnonzero(~old)
    P[a] = np.column_stack([spsolve(B[a][:, a].tocsc(), -(B[a][:, b] @ P[b, k])) for k in range(3)]); d['points'] = P; d['ears'] = old; return P, F, len(d['original']), d


RING = .058, .076
def ear(s, P, F):
    """One ear as CH-11 draws it: a thick rolled rim, a hollow inside it, the front of the ring sunk in the cheek. Points, faces, normals, shade."""
    n, b, u = np.array([.80, .06, .60]), np.array([.60, 0, -.80]), np.array([0, 1., 0]); n = n / np.linalg.norm(n); b = np.cross(u, n) * 1.; b = b / np.linalg.norm(b); u = np.cross(n, b); C = np.array([.424, 1.308, .050])
    def shape(p):
        q = p - C; x, y, z = q @ b, q @ u, q @ n; x = x + .10 * y          # leaning back a little
        ax, ay = RING; k = np.hypot(x / ax, y / ay); ring = (k - 1) * (ax * ay) / np.sqrt((ay * x) ** 2 + (ax * y) ** 2 + 1e-9) * np.hypot(x, y); t = np.arctan2(y, x); thick = .0265 - .004 * np.cos(t - 4.4) - .007 * np.clip(-np.cos(t), 0, 1)
        rim = np.hypot(ring, z - .004) - thick; dish = np.maximum(np.abs(z + .018) - .012, ring); h = np.clip(.5 + .5 * (dish - rim) / .016, 0, 1); return dish * (1 - h) + rim * h - .016 * h * (1 - h)
    lo, hi, st = C - .15, C + .15, .0085; ax = [np.arange(a, c, st) for a, c in zip(lo, hi)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); v, f, _, _ = marching_cubes(shape(g.reshape(-1, 3)).reshape(g.shape[:3]), 0); v = v * st + lo
    grad = np.stack([shape(v + .002 * w) - shape(v - .002 * w) for w in np.eye(3)], 1); nor = unit(grad); q = v - C; k = np.hypot((q @ b + .10 * (q @ u)) / RING[0], q @ u / RING[1])
    v, nor = v * [s, 1, 1], nor * [s, 1, 1]; H = trimesh.Trimesh(P, F, process=False); deep = trimesh.proximity.signed_distance(H, v); f = f[(deep[f] < .012).any(1)]
    if (np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]) * nor[f[:, 0]]).sum(1).mean() < 0: f = f[:, ::-1]
    inside = np.clip(1.05 - k, 0, .55) / .55 * (q @ n > -.012); join = np.exp(-np.clip(-deep, 0, None) / .010); shade = 1.05 - .42 * inside ** .8 - .22 * join * (1 - inside)
    keep, f = np.unique(f, return_inverse=True)
    q = P * [s, 1, 1] - C; k = np.hypot((q @ b + .10 * (q @ u)) / RING[0], q @ u / RING[1]); near = P[:, 0] * s > .3; cup = np.clip(1.15 - k, 0, .5) / .5; back = np.exp(-((k - 1.35) / .30) ** 2) * (q @ b > -.02)          # the same shade, where it falls on the head
    return v[keep], f.reshape(-1, 3), nor[keep], shade[keep], np.where(near, 1 - .36 * cup - .13 * back * (1 - cup), 1)


def main():
    r = (A / 'player-bare-skin.bin').read_bytes(); n = struct.unpack('<I', r[:4])[0]; h = json.loads(r[4:4 + n])
    old = lambda k, t, w: np.frombuffer(r, t, h['parts'][k][1], 4 + n + h['parts'][k][0]).reshape(-1, w)
    pos, nor, col, jnt, wgt = (old(k, t, w)[:-STRIP] for k, t, w in (('pos', '<f4', 3), ('nor', '<f4', 3), ('col', 'u1', 4), ('jnt', 'u1', 4), ('wgt', 'u1', 4))); idx = old('idx', '<u2', 3); idx = idx[(idx < len(pos)).all(1)]
    P, F, own, d = head(); far, near = cKDTree(pos).query(d['original']); aside = np.flatnonzero(d['ears'][:own]); assert far.max() < .001, 'the face moved'
    # everything that isn't the head stays as it is
    isHead = cKDTree(d['original']).query(pos)[0] < .001; body = idx[~isHead[idx].all(1)]; keep, body = np.unique(body, return_inverse=True); body = body.reshape(-1, 3)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P); [np.add.at(N, F[:, k], fn) for k in range(3)]; N = unit(N)
    if (N[:own] * nor[near]).sum(1).mean() < 0: raise SystemExit('inside out')
    # how far each point is from the old edge, in steps, so the join can be eased out on both sides
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); step = np.full(len(P), 99); step[d['rim']] = 0
    for k in range(1, 12): t = step[e[:, 0]] == k - 1; step[e[t, 1]] = np.minimum(step[e[t, 1]], k)
    step[d['ears']] = 0; ease = np.clip(step / 6, 0, 1)[:own, None]; N[:own] = unit(nor[near] * ease + N[:own] * (1 - ease))
    # colour: plain skin over the scalp, spread smoothly into the face from both sides of the join
    plain = np.median(col, 0); C = np.tile(plain, (len(P), 1)).astype(float); C[:own] = col[near]; edge = (step <= 7) | ((np.abs(P[:, 0]) > .3) & (np.hypot((P[:, 1] - 1.30) / .19, (P[:, 2] - .09) / .15) < 1)); C[edge & (P[:, 1] < 1.42) & (np.abs(P[:, 0]) > .3)] = plain
    y, z, x = P[:, 1], P[:, 2], np.abs(P[:, 0]); edge &= (y > 1.30) | (z < .05) | d['ears']          # the cheeks keep theirs
    was = C.copy(); C[:own][step[:own] <= 3] = plain;
    g = csr_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(P), len(P))); g = diags(1 / np.asarray(g.sum(1)).ravel()) @ g
    for _ in range(40): C[edge] = (g @ C)[edge]
    C[(~edge)] = was[~edge]
    head_ = [b['name'] for b in h['bones']].index('Head'); J = np.full((len(P), 4), head_, 'u1'); W = np.tile(np.array([255, 0, 0, 0], 'u1'), (len(P), 1)); J[:own], W[:own] = jnt[near], wgt[near]
    size, faces = len(P), len(F)
    for s in (1, -1):          # the ears, sewn on
        v, f, m, shade, falls = ear(s, P[:size], F[:faces]); C[:size] *= falls[:, None] ** [.75, 1.1, 1.25, 1]; F = np.vstack([F, f + len(P)]); P = np.vstack([P, v]); N = np.vstack([N, m]); c = np.tile(plain, (len(v), 1)).astype(float); c[:, :3] *= shade[:, None] ** [.75, 1.1, 1.25]; c[:, 3] *= np.minimum(shade, 1); C = np.vstack([C, c]); J = np.vstack([J, np.full((len(v), 4), head_, 'u1')]); W = np.vstack([W, np.tile(np.array([255, 0, 0, 0], 'u1'), (len(v), 1))])
    new = {'pos': np.vstack([pos[keep], P]).astype('<f4'), 'nor': np.vstack([nor[keep], N]).astype('<f4'), 'col': np.vstack([col[keep], np.round(np.clip(C, 0, 255))]).astype('u1'), 'jnt': np.vstack([jnt[keep], J]).astype('u1'), 'wgt': np.vstack([wgt[keep], W]).astype('u1'), 'idx': np.vstack([body, F + len(keep)]).astype('<u2'), 'bald': np.zeros(0, 'u1')}; none = new.pop('bald'); new['flat'] = (np.r_[np.zeros(len(keep), bool), np.arange(size) >= own, np.zeros(len(P) - size, bool)] | (new['pos'][:, 1] > 1.44) & (new['pos'][:, 2] < .22)).astype('u1'); new['bald'] = none          # the fibre list stays last, as bake-light.mjs needs
    assert len(new['pos']) < 65536; out = bytearray()
    for k, a in new.items(): h['parts'][k] = [len(out), a.size]; out += a.tobytes(); out += b'\0' * (-len(out) % 4)
    js = json.dumps(h, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); (A / 'player-scalp-skin.bin').write_bytes(struct.pack('<I', len(js)) + js + out)
    area = lambda p, f: np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1).sum() / 2
    print('player-scalp-skin.bin', len(js) + len(out) + 4, 'bytes,', len(new['pos']), 'points,', len(new['idx']), 'triangles; skin is', round(area(new['pos'], new['idx']) / area(pos, idx), 2), 'times what it was')


if __name__ == '__main__': main()
