"""Makes a sculpt lighter without changing its strands. The triangles are thinned, then the lighter surface is settled back onto the original, by least squares over every original point.
Thinning alone let the shallowest creases of Mrs. Birdsong's hair close up (5 to 7% wider strands). Settled, at under a third of the triangles, it's under 3%.
lighter(v, f, count) gives back the new points and faces. strands(v, f, v2, f2, mask) measures both with the same ruler at the same points, and returns how much the strands changed."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../asset-foundry/felt-yarn-character/scripts'))
import numpy as np, trimesh, fast_simplification as fs
from scipy import sparse; from scipy.sparse.linalg import cg
from strand_width import weld, widths
def lighter(v, f, count, rounds=6):
    x, f2 = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=count); x = x.astype(float)
    e = np.unique(np.sort(np.vstack([f2[:, [0, 1]], f2[:, [1, 2]], f2[:, [2, 0]]]), 1), axis=0); A = sparse.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(x),) * 2).tocsr(); L = sparse.eye(len(x)) - sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A; hold = .05 * (L.T @ L) + 1e-3 * sparse.eye(len(x))
    for _ in range(rounds):
        t = trimesh.Trimesh(x, f2, process=False); p, _, k = trimesh.proximity.closest_point(t, v); b = np.clip(trimesh.triangles.points_to_barycentric(t.triangles[k], p), 0, 1); B = sparse.csr_matrix((b.ravel(), (np.repeat(np.arange(len(v)), 3), f2[k].ravel())), (len(v), len(x))); H = B.T @ B + hold; r = B.T @ (v - p); x = x + np.stack([cg(H, r[:, c], maxiter=60)[0] for c in range(3)], 1)
    return x, f2
def strands(v, f, v2, f2, mask, seeds=(3, 11), many=12000):
    p, far, _ = trimesh.proximity.closest_point(trimesh.Trimesh(v2, f2, process=False), v); out = []
    for s in seeds: at = np.random.default_rng(s).choice(np.flatnonzero(mask), min(many, int(mask.sum())), replace=False); a, b = widths(v, f, at), widths(p, f, at); out.append((np.nanpercentile(b, [30, 50]) / np.nanpercentile(a, [30, 50]) - 1) * 100)
    return np.array(out).round(1), np.percentile(far, [50, 99, 100]).round(5)
