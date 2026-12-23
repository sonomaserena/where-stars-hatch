"""Moves for a fitted resident: hands that reach and hold, coat panels that stay on top of the legs. Used by the person's own script (angler_moves.py)."""
import numpy as np, fast_simplification, trimesh
from scipy.spatial.transform import Rotation as Rot
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
import rig; from rig import unit, between, S
X = Rot.from_euler
class Mover:
    def __init__(m, r, pieces, C):
        m.r, m.P, m.C = r, pieces, C; v, f, j, w = pieces['Body']; pv, pf = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=12000); from scipy.spatial import cKDTree; k = cKDTree(v).query(pv)[1]
        nr = np.array(trimesh.Trimesh(pv, pf, process=False).vertex_normals); m.body = (pv.astype(float), nr, pf.astype(np.uint32), j[k], w[k]); m.table = {}
    def inside(m, W, pts, grow=.012):          # which points are under the body's surface, or closer to it than grow
        v, n, f, j, w = m.body; q = m.r.move(v + n * grow, j, w, W); s = rs.EmbreeScene(); TriangleMesh(s, q[f].astype(np.float32)); inn = np.ones(len(pts), bool)
        for d in ((.31, .2, .93), (-.27, .94, -.21)):          # an odd number of crossings, both ways, means inside
            o = pts.astype(np.float32).copy(); D = np.tile(np.float32(unit(d)), (len(o), 1)); c = np.zeros(len(o), int); live = np.arange(len(o))
            for _ in range(24):
                if not len(live): break
                h = s.run(o[live], D[live], query='DISTANCE'); hit = h < 1e6; live = live[hit]; o[live] += D[live] * (h[hit][:, None] + 1e-4); c[live] += 1
            inn &= c % 2 == 1
        return inn
    # ----- coat panels: for each bend of the leg, the smallest swing that keeps the cloth outside
    def learn(m):
        r = m.r; v, f, j, w = m.P[m.C.get('coat', 'Cardigan')]
        for p in m.C.get('panels', []):
            n = p['bone'] + '.L'; mine = (np.where(j == r.id[n], w, 0).sum(1) > .35); mine = np.flatnonzero(mine)[::3]; W = r.pose(); mine = mine[~m.inside(W, r.move(v[mine], j[mine], w[mine], W))]; tab = []; last = 0.          # cloth that already lies close is left alone
            for bend in np.arange(0, 96, 8):
                T = {p['follows'] + '.L': m.turned(p['follows'] + '.L', X('x', p['turn'] * bend, degrees=True)), 'Shin.L': m.turned('Shin.L', X('x', -p['turn'] * bend * .8 if p['turn'] < 0 else 0, degrees=True))}
                best = None
                for a in np.arange(last, 100, 3.):
                    T[n] = m.turned(n, X('x', p['turn'] * a, degrees=True)); W = r.pose(T); bad = m.inside(W, r.move(v[mine], j[mine], w[mine], W)).mean()
                    if best is None or bad < best[0] - .004: best = (bad, a)
                    if bad < .012: break
                last = best[1]; tab.append((bend, best[1], best[0]))
            m.table[p['bone']] = np.array(tab); print(p['bone'], ' '.join(f'{b:.0f}>{a:.0f}({x:.0%})' for b, a, x in tab))
    def turned(m, n, Q, W=None):          # the bone's own turn, plus a turn Q given in the body's directions
        r = m.r; G = r.G[r.parent[n]] if n in r.names[:16] else r.bind[r.parent[n]]; return G.inv() * Q * G * r.rest[n]
    def drape(m, T):
        for p in m.C.get('panels', []):
            for k in ('.L', '.R'):
                th = p['follows'] + k; G = m.r.G['Pelvis']; q = T.get(th, m.r.rest[th]); a = np.degrees((G * q * m.r.rest[th].inv() * G.inv()).as_rotvec()[0]) * p['turn']; t = m.table[p['bone']]; T[p['bone'] + k] = m.turned(p['bone'] + k, X('x', p['turn'] * np.interp(max(a, 0), t[:, 0], t[:, 1]), degrees=True))
        return T
    def settle(m, T, root, names, most=60, step=2., free=.012):          # for a held pose: swing each coat panel until it clears the body as it is now
        r = m.r; v, f, j, w = m.P[m.C.get('coat', 'Cardigan')]
        for p in m.C.get('panels', []):
            if p['bone'] not in names: continue
            for k in ('.L', '.R'):
                n = p['bone'] + k; mine = np.flatnonzero(np.where(j == r.id[n], w, 0).sum(1) > .35)[::3]; best = None
                for a in np.arange(0, most, step):
                    T[n] = m.turned(n, X('x', p['turn'] * a, degrees=True)); W = r.pose(T, root); bad = m.inside(W, r.move(v[mine], j[mine], w[mine], W), .008).mean()
                    if best is None or bad < best[0] - .004: best = (bad, a)
                    if bad < free: break
                T[n] = m.turned(n, X('x', p['turn'] * best[1], degrees=True)); print(n, f'swung {best[1]:.0f} degrees, {best[0]:.1%} still under')
        return T
    # ----- legs: feet stay where they're put
    def step(m, T, root, feet):          # feet: {'.L': (ankle position, toe-up degrees)}
        r = m.r; W = r.pose(T, root); H = Rot.from_matrix(W['Pelvis'][:3, :3]) * r.bind['Pelvis'].inv()
        for k, (at, up) in feet.items():
            A = W['Thigh' + k][:3, 3]; a, b, c = (r.J[q + k] for q in ('Thigh', 'Shin', 'Foot')); l1, l2 = np.linalg.norm(b - a), np.linalg.norm(c - b); d = np.asarray(at, float) - A; D = np.clip(np.linalg.norm(d), .02, (l1 + l2) * .999); u = unit(d); e = np.array([0, .2, 1.]); e = unit(e - u * (e @ u)); h = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); E = A + u * l1 * h + e * l1 * np.sqrt(1 - h * h); F = A + u * D
            q1, q2, q3 = between(b - a, E - A), between(c - b, F - E), X('x', -up, degrees=True); B1, B2, B3 = q1 * r.bind['Thigh' + k], q2 * r.bind['Shin' + k], q3 * r.bind['Foot' + k]; P = Rot.from_matrix(W['Pelvis'][:3, :3]); T['Thigh' + k] = P.inv() * B1; T['Shin' + k] = B1.inv() * B2; T['Foot' + k] = B2.inv() * B3
        return T
    # ----- arms
    def reach(m, T, root, k, at, along=None, palm=None, elbow=(1, -.5, -.3), local=(.745, .905, .10), grip=1.):
        """Bring a spot in the hand (local, on their left) to a place in the world. along: where the thumb side points, as when a rod is held. palm: where the palm faces."""
        r = m.r; s = 1 if k == '.L' else -1; mir = np.array([s, 1, 1.]); W = r.pose(T, root); A = W['UpperArm' + k][:3, 3]; Js, Jf, Jh = (r.J[b + k] for b in ('UpperArm', 'Forearm', 'Hand')); l1, l2 = np.linalg.norm(Jf - Js), np.linalg.norm(Jh - Jf); off = np.array(local) * mir - Jh; ep = unit(np.array(elbow) * mir); at = np.array(at, float); best = None
        thumb, down, out = np.array([0, 0, 1.]), np.array([0, -1., 0]), np.array([1., 0, 0]) * mir
        def trial(gs):
            nonlocal best
            for g in gs:
                if along is not None: z = unit(along); a0 = unit(np.cross(z, [0, 1, .01])); y = a0 * np.cos(g) + np.cross(z, a0) * np.sin(g); p_ = palm
                else: y = -unit(palm); a0 = unit(np.cross(y, [0, .01, 1.])); z = a0 * np.cos(g) + np.cross(y, a0) * np.sin(g)
                Q = Rot.from_matrix(np.c_[np.cross(y, z), y, z]); wrist = at - Q.apply(off); d = wrist - A; L = np.linalg.norm(d); Lc = np.clip(L, abs(l1 - l2) + .01, (l1 + l2) * .995); miss = abs(L - Lc); u = d / L; e1 = ep - u * (ep @ u); e1 = unit(e1); c = np.clip((l1 ** 2 + Lc ** 2 - l2 ** 2) / (2 * l1 * Lc), -1, 1); E = A + u * l1 * c + e1 * l1 * np.sqrt(1 - c * c); H = A + u * Lc
                bend = np.degrees(np.arccos(np.clip(unit(H - E) @ Q.apply(out), -1, 1))); cost = bend + 900 * miss + (40 * (1 - (-y) @ unit(palm)) if along is not None and palm is not None else 0)
                if best is None or cost < best[0]: best = (cost, Q, E, H, bend, miss, g)
        def trial_(gs): trial(gs); return best[6]
        g = trial_(np.radians(np.arange(0, 360, 6))); g = trial_(g + np.radians(np.arange(-6, 6.1, .5))); trial(g + np.radians(np.arange(-.5, .51, .05)))
        cost, Q, E, H, bend, miss, _ = best; Sp = W['Spine'][:3, :3] @ r.bind['Spine'].as_matrix().T; Sp = Rot.from_matrix(Sp); q1 = between(Sp.apply(Jf - Js), E - A) * Sp; q2 = between(q1.apply(Jh - Jf), H - E) * q1; tw = (Q * q2.inv()).as_rotvec() @ unit(H - E); q2 = Rot.from_rotvec(unit(H - E) * tw * .5) * q2
        wb = {n: Rot.from_matrix(W[n][:3, :3]) for n in ('Spine',)}; B = q1 * r.bind['UpperArm' + k], q2 * r.bind['Forearm' + k], Q * r.bind['Hand' + k]; T['UpperArm' + k] = wb['Spine'].inv() * B[0]; T['Forearm' + k] = B[0].inv() * B[1]; T['Hand' + k] = B[1].inv() * B[2]; m.hold(T, k, grip); return bend, miss
    def hold(m, T, k, a, thumb=None):          # 0 open, 1 closed round something
        s = 1 if k == '.L' else -1; b = m.r.bind['Hand' + k]; t = a if thumb is None else thumb; c = lambda Q: b.inv() * Q * b; T['Fingers' + k] = c(X('z', -s * 88 * a, degrees=True)); T['Thumb' + k] = c(Rot.from_rotvec(np.radians(38 * t) * np.array([1., s * .55, 0]) / np.hypot(1, .55)))
