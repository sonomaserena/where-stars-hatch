"""Mrs. Birdsong's joined model, made light enough for a phone and ready to bend. Reads joined-r01, writes joined-r02. Every strand is measured before and after, and more than 3% change stops it.
  python3 experiments/resident-rigs/birdsong_prepare.py"""
import sys; from concurrent.futures import ProcessPoolExecutor; from lighten import *
A = 'assets/mrs-birdsong/joined/CH-02-mrs-birdsong-joined-'; COUNT = {'Head': 75000, 'Body': 54000}; LONG = .045
def split(v, f, most):          # cloth can't fold across a long triangle: every long edge is halved, in all the triangles that share it
    while True:
        e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, k = np.unique(e, axis=0, return_inverse=True); k = k.reshape(3, -1).T; long = np.linalg.norm(v[u[:, 0]] - v[u[:, 1]], axis=1) > most
        if not long.any(): return v, f
        new = np.full(len(u), -1); new[long] = len(v) + np.arange(long.sum()); v = np.vstack([v, v[u[long]].mean(1)]); out = []
        for (a, b, c), (x, y, z) in zip(f, new[k]):
            n = int(x >= 0) + int(y >= 0) + int(z >= 0)
            if n == 0: out.append((a, b, c)); continue
            if n == 3: out += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]; continue
            while not (x >= 0 and (n == 1 or y >= 0)): a, b, c, x, y, z = b, c, a, y, z, x
            out += [(a, x, c), (x, b, c)] if n == 1 else [(x, b, y), (a, x, y), (a, y, c)]
        f = np.array(out)
def one(name):
    g = trimesh.load(A + 'r01.glb', process=False).geometry[name]; v, f, _ = weld(np.array(g.vertices, float), np.array(g.faces)); m = (v[:, 2] < .1) & (v[:, 1] > .1) if name == 'Head' else (v[:, 1] > -.42) & (np.abs(v[:, 0]) < .66)
    v2, f2 = lighter(v, f, COUNT[name]); c, far = strands(v, f, v2, f2, m); line = f'{name}: {len(f)} to {len(f2)} triangles; strands changed {c[:, 0].tolist()} % at two samplings of 12,000 points; surface moved {far.tolist()} (half, nearly all, most)'
    if np.abs(c[:, 0]).max() > 3: sys.exit(line + '\nThat changes the strands. Ask for more triangles')
    if name == 'Body': v2, f2 = split(v2, f2, LONG); line += f'; {len(f2)} once long triangles are split'
    e = np.unique(np.sort(np.vstack([f2[:, [0, 1]], f2[:, [1, 2]], f2[:, [2, 0]]]), 1), axis=0, return_counts=True)[1]; return name, v2, f2, line + f'; open edges {(e == 1).sum()}, pinched {(e > 2).sum()}'
if __name__ == '__main__':
    S = trimesh.Scene()
    with ProcessPoolExecutor(2) as ex:
        for name, v, f, line in ex.map(one, COUNT): print(line); S.add_geometry(trimesh.Trimesh(v, f, process=False), node_name=name, geom_name=name)
    S.export(A + 'r02.glb')
