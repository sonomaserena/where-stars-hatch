"""Does a leg ever come through the coat? Counts trouser points that end up just outside the coat's cloth, in every clip.
  python3 experiments/resident-rigs/angler_legs.py          CLIPS=Walk,Jog limits it"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
CLIPS = os.environ.get('CLIPS'); 
if CLIPS: os.environ['ONLY'] = CLIPS
import numpy as np, trimesh, angler_moves as A
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
r, P = A.r, A.P; v, f, j, w = P['Body']; n = np.array(trimesh.Trimesh(v, f, process=False).vertex_normals); cv, cf, cj, cw = P['Cardigan']
legs = np.flatnonzero(np.where(np.isin(j, [r.id[b + k] for b in ('Thigh', 'Shin', 'SeatLeg') for k in ('.L', '.R')] + [r.id['SeatHip'], r.id['Pelvis']]), w, 0).sum(1) > .5)
def poke(W, near=.05, least=.002):
    p = r.move(v[legs], j[legs], w[legs], W); q = r.move(v[legs] + n[legs] * .002, j[legs], w[legs], W); d = q - p; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-12
    s = rs.EmbreeScene(); tri = r.move(cv, cj, cw, W)[cf]; TriangleMesh(s, tri.astype(np.float32)); o, back = p.astype(np.float32), (-d).astype(np.float32); hit = s.run(o, back); dist = s.run(o, back, query='DISTANCE'); g = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); ok = (hit >= 0) & (dist < near) & (dist > least)
    ok[ok] = (g[hit[ok]] * d[ok]).sum(1) > 0; return ok, dist          # behind it is the outside of the coat: the leg has come through
VIEWS = [np.float32([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]) for a in np.radians(range(0, 360, 30)) for e in np.radians([-10, 10, 35])]
def seen(W, ok):          # of those, how many anyone could see from round about
    if not ok.any(): return 0
    s = rs.EmbreeScene(); TriangleMesh(s, np.vstack([r.move(*[P[k][i] for i in (0, 2, 3)], W)[P[k][1]] for k in P]).astype(np.float32)); i = legs[ok]; o = r.move(v[i] + n[i] * .003, j[i], w[i], W).astype(np.float32); vis = np.zeros(len(i), bool)
    for d in VIEWS: vis |= s.run(o, np.tile(d, (len(o), 1))) < 0
    return int(vis.sum())
if __name__ == '__main__':
    still = poke(r.pose())[0]          # points already tucked into the cloth in the sculpt itself

    for name, frames in A.films.items():
        out = [(lambda ok: (ok.mean(), seen(W, ok)))(poke(W)[0] & ~still) for W in map(A.world, frames[::2])]; i = int(np.argmax([b for _, b in out])); print(f'{name:9s} leg through the coat: {max(a for a, _ in out):.2%} of points at most, {out[i][1]} of {len(legs)} visible' + (f' at {i * 2 / A.FPS:.2f}s' if out[i][1] else ''), flush=True)
