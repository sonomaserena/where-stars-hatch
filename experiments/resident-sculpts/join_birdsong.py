"""Mrs. Birdsong's second body, put together: hair, buns and head of 01a2a464-head on the body of 01a2a45f. Serena said yes to both on December 23, 2026.
From the repository root, with trimesh, scipy and manifold3d: python3 experiments/resident-sculpts/join_birdsong.py
The whole head gets one even stretch, 5% narrower and 7% deeper once it's lined up with the body's own, so it matches the drawing from the front and the side.
No strand is reshaped. The face, which has no strands, loses the soft dent left where her glasses were painted out of the picture.
Two closed pieces come out, `Head` and `Body`. The head carries a hidden neck that reaches down inside the collar."""
import sys, os, json, hashlib, numpy as np, trimesh, manifold3d as M
from scipy.spatial import cKDTree; from scipy import sparse; from scipy.sparse.linalg import spsolve; from scipy.ndimage import map_coordinates; import cv2
sys.path.insert(0, 'experiments/resident-rigs'); from angler_colours import spread, whole
A = 'assets/mrs-birdsong/'; load = lambda i: trimesh.load(f'{A}meshy/{i}/model.glb', force='mesh', process=False)
def man(v, f): m = M.Manifold(M.Mesh(np.asarray(v, np.float32), np.asarray(f, np.uint32))); assert m.status() == M.Error.NoError, m.status(); return m
hull = lambda P: M.Manifold.hull_points(np.array(P, np.float32)); big = lambda m: max(m.decompose(), key=lambda q: q.volume())
def below(front, back, zf, zb, deep=2.): k = (front - back) / (zf - zb); y = lambda z: front + k * (z - zf); return hull([[x, h, z] for z in (-2, 2) for x in (-2, 2) for h in (y(z), y(z) - deep)])
# lined up with the body's own head by its nearest points (median miss .009), then stretched to the drawing's width and depth
SX, SY, SZ, TILT, UP, FWD, WIDE, DEEP, BACK = .6683, .7049, .7547, .0185, .4703, .0182, .944, 1.075, -.045
h = load('01a2a464-head'); h.merge_vertices(merge_norm=True, merge_tex=True); v = np.array(h.vertices) * [SX, SY, SZ]; c, s = np.cos(TILT), np.sin(TILT); v = np.c_[v[:, 0], c * v[:, 1] - s * v[:, 2] + UP, s * v[:, 1] + c * v[:, 2] + FWD] * [WIDE, 1, DEEP] + [0, 0, BACK]; f = np.array(h.faces)
b = load('01a2a45f'); b.merge_vertices(merge_norm=True, merge_tex=True); bv, bf = np.array(b.vertices), np.array(b.faces)

NOSE = .462
def face(v, f):
    """Which points are bare skin: grown from the middle of the face, stopping in the creases where the hair begins."""
    x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
    s = {'skin': (z > .30) & (x < .22) & (y > .27) & (y < .66), 'hair': (z < .10) & (y > .30) | (y > .87) | (np.hypot(x - .52, y - .75) < .12)}; return whole(f, spread(v, f, s))
def mend(v, f, skin):
    """Carry the good skin around it straight across the dent, the painted brows and the painted smile. The nose keeps its own shape and rides on the mended surface."""
    n = .005; X, Y = np.meshgrid(np.arange(-.36, .3601, n), np.arange(.26, .7601, n)); g = trimesh.Trimesh(v, f[skin[f].all(1)], process=False); o = np.c_[X.ravel(), Y.ravel(), np.full(X.size, 2.)]
    loc, i, _ = g.ray.intersects_location(o, np.tile([0, 0, -1.], (len(o), 1)), multiple_hits=False); Z = np.full(X.size, np.nan); Z[i] = loc[:, 2]; Z = Z.reshape(X.shape); ax = np.abs(X); nose = np.hypot(X, Y - NOSE) < .056
    bad = nose | (Y > .385) & (Y < .575) & (ax < .33) | (np.abs(Y - .635) < .075) & (ax > .10) & (ax < .27) | (ax < .12) & (Y > .33) & (Y < .42); has = ~np.isnan(Z); known = has & ~bad; ask = has & bad
    I = np.full(X.shape, -1); I[has] = np.arange(has.sum()); r, c, w = [], [], []; m = np.zeros(has.sum()); H_, W_ = X.shape          # the smoothest sheet that meets the good skin with no kink
    for dy, dx in ((0, 1), (1, 0)):
        a, b, d = I[:H_ - 2 * dy, :W_ - 2 * dx], I[dy:H_ - dy, dx:W_ - dx], I[2 * dy:, 2 * dx:]; ok = (a >= 0) & (b >= 0) & (d >= 0); k = np.arange(ok.sum()) + (r[-1].max() + 1 if r else 0); r += [k, k, k]; c += [a[ok], b[ok], d[ok]]; w += [np.ones(len(k)), np.full(len(k), -2.), np.ones(len(k))]
    D = sparse.csr_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(c)))); z = Z[has].copy(); u = ask[has]; Q = D.T @ D; z[u] = spsolve(Q[u][:, u].tocsc(), -Q[u][:, ~u] @ z[~u]); N = Z.copy(); N[has] = z
    off = np.where(has, N - Z, 0); off[nose] = 0; soft = np.where(has & ~nose, 1., 0); off = cv2.GaussianBlur(off, (0, 0), 1.2) / np.maximum(cv2.GaussianBlur(soft, (0, 0), 1.2), 1e-6) * (soft > 0)
    ring = has & (np.hypot(X, Y - NOSE) < .074) & ~nose; A = np.c_[np.ones(ring.sum()), X[ring], Y[ring] - NOSE]; q = np.linalg.lstsq(A, off[ring], rcond=None)[0]; off[nose] = (q[0] + q[1] * X + q[2] * (Y - NOSE))[nose]
    print(f'  the dent was {np.abs(off[ask & ~nose]).max():.3f} deep at most'); k = np.flatnonzero(skin & (v[:, 2] > .15) & (np.abs(v[:, 0]) < .35) & (v[:, 1] > .27) & (v[:, 1] < .75)); edge = np.clip(cKDTree(v[~skin]).query(v[k])[0] / .035, 0, 1)
    at = [(v[k, 1] - .26) / n, (v[k, 0] + .36) / n]; lay = map_coordinates(cv2.GaussianBlur(cv2.erode((bad & has & ~cv2.dilate(nose.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)).astype(np.float32), np.ones((3, 3))), (0, 0), 1.5), at, order=1)
    N[~has] = 0; z1 = v[k, 2] + map_coordinates(off, at, order=1) * edge; flat = map_coordinates(N, at, order=1); lay *= edge * (np.abs(flat - z1) < .03); out = v.copy(); out[k, 2] = z1 * (1 - lay) + flat * lay; return out          # brows and smile are laid flat outright; sewn ones go on top later

skin = face(v, f) == 'skin'; v = mend(v, f, skin); H = big(man(v, f) - below(.199, .206, .18, -.22)); body = big(man(bv, bf) ^ below(.176, .188, .18, -.15))
neck = M.Manifold.cylinder(.22, .12, .165, 72).rotate([-90, 0, 0]).translate([0, .02, -.01]); H = big(H + neck).translate([0, -.024, .012])          # settled down on the collar
if __name__ == '__main__':
    out = A + 'joined/CH-02-mrs-birdsong-joined-r01.glb'; os.makedirs(A + 'joined', exist_ok=True); S = trimesh.Scene()
    for name, m in (('Head', H), ('Body', body)):
        g = m.to_mesh(); t = trimesh.Trimesh(g.vert_properties[:, :3], g.tri_verts, process=False); print(name, len(t.faces), 'triangles, pieces', len(m.decompose()), 'closed', t.is_watertight, np.round(m.bounding_box(), 3).tolist()); S.add_geometry(t, node_name=name, geom_name=name)
    S.export(out); print(out, hashlib.sha256(open(out, 'rb').read()).hexdigest())
