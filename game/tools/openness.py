"""How much of the outside each triangle of a hairstyle can see, 0 to 1. bake-light.mjs runs it: python3 openness.py FOLDER [both]
Only the head and a triangle's own hanging lock can hide it, because the other locks swing away. Needs numpy, trimesh and embreex."""
import sys
import numpy as np, trimesh

box, both = sys.argv[1] + '/', 'both' in sys.argv; WAYS = 960; rng = np.random.default_rng(1)
get = lambda n, t, k: np.fromfile(box + n, t).reshape(-1, k)
(v, f, g), (wv, wf, wg), (hv, hf) = *((get(n + '.v', 'f4', 3), get(n + '.f', 'u4', 3).astype(int), np.fromfile(box + n + '.g', 'i4')) for n in ('look', 'wall')), (get('head.v', 'f4', 3), get('head.f', 'u4', 3).astype(int))
i = np.arange(WAYS) + .5; y = 1 - 2 * i / WAYS; r = np.sqrt(1 - y * y); ways = np.c_[r * np.cos(i * 2.399963), y, r * np.sin(i * 2.399963)]
out = np.zeros(len(f), 'f4')
for lock in np.unique(g):
    mine = np.where(g == lock)[0]; m = trimesh.Trimesh(np.vstack([wv, hv]), np.vstack([wf[wg == lock], hf + len(wv)]), process=False); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(m)
    t = v[f[mine]]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; s = np.zeros(len(mine))
    for d in ways:          # from a new spot on it each time, or the soft cap underneath is missed: it shows only through pinpricks
        w = n @ d; side = np.sign(w) if both else 1; w = np.abs(w) if both else w; c = np.where(w > .02)[0]
        a, b = rng.random((2, len(c), 1)); a = np.sqrt(a); q = t[c]; p = q[:, 0] * (1 - a) + q[:, 1] * a * (1 - b) + q[:, 2] * a * b + (n * (side[:, None] if both else 1))[c] * 2e-4 + d * 2e-4; s[c] += w[c] * ~ray.intersects_any(p, np.tile(d, (len(c), 1)))
    out[mine] = s / (WAYS / 4)
out.tofile(box + 'open.bin')
