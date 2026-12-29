"""Looks for scalp between the strands from every side and from above: python3 experiments/player-yarn/straight/gaps.py bob
Counts rays that reach the head behind the hairline before any strand. The face and neck don't count, nor does an ear left out on purpose."""
import sys
import comb as C, numpy as np, trimesh
H, cap, top, low = getattr(C, sys.argv[1])(); o = C.lay(top, low, sys.argv[1] not in C.WHOLE); v, f = np.vstack(o.v), np.vstack(o.f); m = trimesh.Trimesh(np.vstack([v, H.vertices]), np.vstack([f, H.faces + len(v)]), process=False); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(m); worst = 0
for pitch in (0, 30, 60):
    for yaw in range(-180, 180, 30):
        a, b = np.radians([yaw, pitch]); eye = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); right = np.array([np.cos(a), 0, -np.sin(a)]); up = np.cross(eye, right); g = np.linspace(-.7, .7, 420); x, y = (q.ravel()[:, None] for q in np.meshgrid(g, g))
        p, _, t = ray.intersects_location([0, 1.4, 0] + eye * 3 + right * x + up * y, np.tile(-eye, (len(x), 1)), multiple_hits=False); skin = t >= len(f); q = p[skin]; behind = np.where(q[:, 1] > 1.42, q[:, 2] < np.interp(q[:, 1], [1.42, 1.55, 1.69], [.13, .24, .25] if sys.argv[1] == 'bob' else [.10, .15, .17]), q[:, 2] < .02) & (q[:, 1] > 1.12); behind &= ~((np.abs(q[:, 0]) > .40) & (np.abs(q[:, 1] - 1.31) < .13)) | (sys.argv[1] == 'bob')
        if behind.sum(): print(f'yaw {yaw} pitch {pitch}: {behind.sum()} of {(~skin).sum()}', np.round(np.median(q[behind], 0), 2))
        worst = max(worst, behind.sum() / (~skin).sum())
print(f'most scalp in one view: {worst:.2%}')
