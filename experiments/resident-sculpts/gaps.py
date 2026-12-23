"""Slice a sculpt level by level and count separate outlines, to find where arms and legs really part from the body.
python3 experiments/resident-sculpts/gaps.py model.glb [more.glb]
Each row: height as a share of the whole, then every outline's left-right span (x) and area, left to right."""
import sys, trimesh, numpy as np
for p in sys.argv[1:]:
    m = trimesh.load(p, force='mesh', process=False); m.merge_vertices(merge_tex=True, merge_norm=True)
    lo, hi = m.bounds; H = hi[1] - lo[1]; print(p, 'watertight', m.is_watertight)
    for t in (.03, .08, .14, .18, .22, .26, .30, .34, .38, .42, .46, .50):
        s = m.section([0, 1, 0], [0, lo[1] + t * H, 0])
        pl = s.to_2D()[0] if s is not None else None; T = s.to_2D()[1]
        o = []
        for g in pl.polygons_full:
            c = np.array(g.exterior.coords); w = (T @ np.c_[c, np.zeros(len(c)), np.ones(len(c))].T)[0]
            if g.area > 2e-4: o.append((round(w.min(), 2), round(w.max(), 2), round(g.area, 3)))
        print(f'  {t:.2f}', *sorted(o))
