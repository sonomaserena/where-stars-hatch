"""The player, taken apart so they can kneel: all of it from the one sculpt 01a2b470-6e01.
From the repository root, with trimesh, shapely and manifold3d installed: python3 experiments/resident-sculpts/join_player.py
Three closed pieces: `Head` (with a hidden neck), `Body` (a sweater that is now hollow, with its hands) and `Legs` (trousers that go up inside it, and shoes)."""
import trimesh, numpy as np, manifold3d as M, os
SRC, OUT = 'assets/player/meshy/01a2b470-6e01/model.glb', 'assets/player/joined/CH-10-player-joined-r01.glb'
NECK, HEM, TOP, WALL, CLEAR = .147, -.432, -.23, .034, .016          # between chin and collar; under the hem's roll; top of the hollow; the knit's thickness; air round the trousers
g = trimesh.load(SRC, force='mesh', process=False)
def man(g): g = g.copy(); g.merge_vertices(merge_norm=True, merge_tex=True); m = M.Manifold(M.Mesh(np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.uint32))); assert m.status() == M.Error.NoError, m.status(); return m
def box(x0, x1, y0, y1, z0, z1): return M.Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])
big = lambda m: sorted(m.decompose(), key=lambda q: -q.volume())
whole = man(g)
# head from collar: only under the chin, so the loose curls that hang lower than the cut stay with the hair
two = big(whole - box(-.3, .3, NECK - .0015, NECK + .0015, -.4, .4)); print('neck cut', [np.round(q.bounding_box(), 2).tolist() for q in two[:4]])
head, trunk = sorted(two[:2], key=lambda q: -q.bounding_box()[4])
neck = M.Manifold.cylinder(.17, .13, .13, 48).rotate([-90, 0, 0]).translate([0, .03, .04])
# the sweater's outline without its stitches or sleeves, a smooth oval at each height
ang = np.linspace(-np.pi, np.pi, 96, endpoint=False); O = np.array([0, .034])
def outline(y):
    P = np.vstack([np.asarray(e) for e in g.section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).discrete])[:, [0, 2]] - O; a, R = np.arctan2(P[:, 0], P[:, 1]), np.hypot(*P.T)
    r = np.array([np.median(v) if len(v := R[np.abs((a - q + np.pi) % (2 * np.pi) - np.pi) < .06]) else np.nan for q in ang]); F = np.stack([np.cos(k * ang) for k in range(5)], 1); ok = np.isfinite(r)
    for _ in range(6): co = np.linalg.lstsq(F[ok], r[ok], rcond=None)[0]; d = r - F @ co; ok = np.isfinite(r) & (d < .008)
    return F @ co
def tube(rings): R = lambda y, r: np.c_[O[0] + r * np.sin(ang), np.full(96, y), O[1] + r * np.cos(ang)]; return M.Manifold.batch_boolean([M.Manifold.hull_points(np.vstack([R(*p), R(*q)]).astype(np.float32)) for p, q in zip(rings, rings[1:])], M.OpType.Add)
ys = np.linspace(-.33, TOP, 9); skin = [outline(y) for y in ys]; inner = [(HEM - .2, skin[0] - WALL)] + [(y, r - WALL) for y, r in zip(ys, skin)]; inner[-1] = (TOP, inner[-1][1] * .8)
body = (trunk ^ box(-1, 1, HEM, 1, -1, 1)) - tube(inner)
# trousers: the sculpt's own up to the hem, then a plain seat that narrows in under the knit and rounds off inside
low = trunk ^ box(-1, 1, -2, HEM + .001, -1, 1); w = outline(HEM - .006)
# WALL and CLEAR give a gap between seat and knit all the way up
seat = [(HEM - .012, w * .985)] + [(y, np.minimum(w * .985, r - WALL - CLEAR)) for y, r in zip(ys[:6], skin)]; t = seat[-1]; seat += [(t[0] + .03, t[1] * .8), (t[0] + .045, t[1] * .45)]
room = tube([(y, r - CLEAR) for y, r in inner]) + box(-1, 1, -2, HEM, -1, 1)
legs = low + (tube(seat) ^ room)
if __name__ == '__main__':
    os.makedirs(os.path.dirname(OUT), exist_ok=True); S = trimesh.Scene()
    for name, m in (('Head', head + neck), ('Body', body), ('Legs', legs)):
        ps = big(m); print(name, m.num_tri(), 'triangles; pieces', len(ps), [(round(q.volume(), 6), np.round(q.bounding_box(), 2).tolist()) for q in ps[:5]])
        m = M.Manifold.batch_boolean([q for q in ps if q.volume() > 1e-4], M.OpType.Add); k = m.to_mesh(); x = trimesh.Trimesh(k.vert_properties[:, :3], k.tri_verts, process=False); print('  closed', x.is_watertight); S.add_geometry(x, node_name=name, geom_name=name)
    print('trousers in the knit', round((legs ^ body).volume(), 7)); S.export(OUT)
