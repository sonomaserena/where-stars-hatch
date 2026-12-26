"""The Gardener's movements, worked out frame by frame: feet planted, hands on what they touch, and the apron's skirt lifted clear of the legs in every frame.
  python3 experiments/resident-rigs/gardener_moves.py          fits the bones, makes the clips, checks them, writes the rigged file.  ONLY=Kneel,Rest limits it, and then nothing is written
Poses are CH-17's: Idle and Open from the turnaround, Walk, Kneel (the seedling), Consider, Angle, Cuff, Rest. Left and right are the Gardener's own.
The skirt has eight bones round it. Each frame asks how far each one must swing out for the cloth to miss the trousers and the ground."""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig, move; from rig import unit, between, S; from scipy.spatial.transform import Rotation as Rot; from scipy.spatial import cKDTree
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
C = json.load(open('experiments/resident-rigs/gardener.json')); r, P = rig.fit(C, log=lambda *a: 0); FPS = 24; ONLY = os.environ.get('ONLY', 'Idle,Open,Walk,Kneel,Consider,Angle,Cuff,Rest').split(','); LEDGE = .27
turn = lambda x=0, y=0, z=0: Rot.from_euler('yxz', [y, x, z], degrees=True); ease = lambda t, a, b: float(S(t, a, b)); ANG = np.arange(8) * 45.; CEN = np.array([0, .04])

def skirt():          # hand the cloth below the waistband to the eight bones, and the bow to its own
    v, f, j, w = P['Body']; W = np.zeros((len(v), len(r.names))); np.add.at(W, (np.arange(len(v))[:, None], j), w); x, y, z = v.T; mid = np.abs(x) < .03; hs = np.linspace(.45, .70, 12); back = np.array([v[mid & (abs(y - h) < .02) & (z < 0), 2].max() for h in hs]); bow = (y > .55) & (y < .815) & (np.abs(x) < .175) & (z < np.where(y > .715, -.185, np.interp(y, hs, back) - .012)); A = rig.adjacency(f, len(v)); b = bow.astype(float)
    for _ in range(3): b = .5 * b + .5 * (A @ b)
    down = (1 - S(y, .60, .75)) * (np.abs(x) < .5) * (1 - b); a = np.degrees(np.arctan2(x - CEN[0], z - CEN[1])) % 360; q = (a / 45) % 8; i = np.floor(q).astype(int) % 8; u = S(q % 1, 0, 1); far = np.hypot(x, z - CEN[1]) < .05; W0 = W.copy(); n = np.arange(len(v)); W *= (1 - down - b)[:, None]; tot = W0.sum(1); W[n, [r.id[f'Skirt{k}'] for k in i]] += down * (1 - u) * tot; W[n, [r.id[f'Skirt{(k + 1) % 8}'] for k in i]] += down * u * tot; W[:, r.id['Bow']] += b * tot
    P['Body'] = (v, f, *rig.four(W)); return a, y < .70
def shoes():          # a shoe doesn't bend: all of it goes with the foot, and none of the trousers do
    import gardener_colours as K
    v, f, j, w = P['Legs']; W = np.zeros((len(v), len(r.names))); np.add.at(W, (np.arange(len(v))[:, None], j), w); lab = K.legs(v, f) == 'shoe'
    for k, on in (('.L', v[:, 0] > 0), ('.R', v[:, 0] < 0)): a, b = r.id['Foot' + k], r.id['Shin' + k]; W[~lab, b] += W[~lab, a]; W[~lab, a] = 0; q = lab & on; W[q] = 0; W[q, a] = 1
    A = rig.adjacency(f, len(v)); W[~lab] = (.5 * W + .5 * (A @ W))[~lab]; P['Legs'] = (v, f, *rig.four(W))
_, SK = skirt(); shoes(); m = move.Mover(r, {'Body': P['Legs']}, C); BV, BF, BJ, BW = P['Body']; MINE = [np.flatnonzero((np.where(BJ == r.id[f'Skirt{k}'], BW, 0).sum(1) > .42))[::4] for k in range(8)]
AX = [np.array([np.cos(np.radians(a)), 0, -np.sin(np.radians(a))]) for a in ANG]; swing = lambda k, a: m.turned(f'Skirt{k}', Rot.from_rotvec(-np.radians(a) * AX[k]))

def crossings(s, pts):
    inn = np.ones(len(pts), bool)
    for d in ((.31, .2, .93), (-.27, .94, -.21)):
        o = pts.astype(np.float32).copy(); D = np.tile(np.float32(unit(d)), (len(o), 1)); c = np.zeros(len(o), int); live = np.arange(len(o))
        for _ in range(16):
            if not len(live): break
            h = s.run(o[live], D[live], query='DISTANCE'); hit = h < 1e6; live = live[hit]; o[live] += D[live] * (h[hit][:, None] + 1e-4); c[live] += 1
        inn &= c % 2 == 1
    return inn
def legs_now(W, grow): v, n, f, j, w = m.body; s = rs.EmbreeScene(); TriangleMesh(s, r.move(v + n * grow, j, w, W)[f].astype(np.float32)); return s
TUCK = {'Kneel': {0: .15, 1: .14, 7: .14, 2: .06, 6: .06}, 'Rest': {0: .06, 1: .06, 7: .06, 2: .03, 6: .03}}          # cloth gathered up under the waistband: the front when they kneel, a little when they sit
REST_T = {f'Skirt{k}': r.T[f'Skirt{k}'].copy() for k in range(8)}
def tuck(name):
    for k in range(8): r.T[f'Skirt{k}'] = REST_T[f'Skirt{k}'] + r.bind['Pelvis'].inv().apply([0, TUCK.get(name, {}).get(k, 0), 0])
def clear(T, root, floor):          # the smallest swing of each panel that keeps it off the legs and above the floor
    s = legs_now(r.pose(T, root), .014); out = []; at = {}
    for k in range(8):
        p = MINE[k]; best = None
        for a in np.arange(0, 100, 4.):
            for q in (k - 1, k, k + 1): at[f'Skirt{q % 8}'] = swing(q % 8, a)
            W = r.pose({**T, **at}, root); q = r.move(BV[p], BJ[p], BW[p], W); bad = max(crossings(s, q).mean(), (q[:, 1] < floor(q) - .004).mean() * .5)
            if best is None or bad < best[0] - .004: best = (bad, a)
            if bad < .012: break
        out.append(best[1])
    return np.array(out)

# ---- the poses. Each gives turns, root, where cloth must stop, and what must be touching
FLAT = (.745, .935, .055); PALM = (.70, .925, .06); BIG = 3.; breath = lambda t, n=BIG: np.sin(2 * np.pi * t / n); GROUND = lambda q: np.full(len(q), .006); NONE = lambda q: np.full(len(q), -1.); REST = {k: r.J['Foot' + k].copy() for k in ('.L', '.R')}
def upright(b=0., spine=None, head=None, pelvis=None, root=(0, 0, 0), feet=None):
    T, _ = r.at('Idle', 0); T = dict(T); root = np.array(root, float); T['Pelvis'] = m.turned('Pelvis', pelvis or turn()); T['Spine'] = m.turned('Spine', spine or turn(1.0 * b)); T['Head'] = m.turned('Head', head or turn(-1.0 * b)); m.step(T, root, feet or {k: (REST[k], 0) for k in REST}); return T, root
def arm(T, k, out, fwd=6, bend=12):          # hang an arm: how far out from the side, how far forward, how bent
    s = 1 if k == '.L' else -1; G = r.pose(T)['Spine'][:3, :3] @ r.bind['Spine'].as_matrix().T; G = Rot.from_matrix(G); d = unit([s * np.sin(np.radians(out)), -np.cos(np.radians(out)), np.sin(np.radians(fwd))]); e = unit(d + np.array([-s * .35, 0, .9]) * np.sin(np.radians(bend))); a, b, c = (r.J[n + k] for n in ('UpperArm', 'Forearm', 'Hand')); q1 = G * between(b - a, d); tw = Rot.from_rotvec(d * np.radians(-s * 55)); q1 = Rot.from_rotvec(G.apply(d) * np.radians(s * 0)) * q1; q2 = between(q1.apply(c - b), G.apply(e)) * q1; B1, B2 = q1 * r.bind['UpperArm' + k], q2 * r.bind['Forearm' + k]; Sp = Rot.from_matrix(r.pose(T)['Spine'][:3, :3]); T['UpperArm' + k] = Sp.inv() * B1; T['Forearm' + k] = B1.inv() * B2; T['Hand' + k] = r.rest['Hand' + k]; m.hold(T, k, .22, .1)
def idle(t): b = breath(t, 4); T, root = upright(b); [arm(T, k, 40 + .8 * b) for k in ('.L', '.R')]; return T, root, NONE, ()
def open_(t):
    b = breath(t); T, root = upright(b, head=turn(-2 - b)); 
    for k in ('.L', '.R'): arm(T, k, 82 + 1.5 * b, 12, 10); m.hold(T, k, .02, 0); s = 1 if k == '.L' else -1; [T.__setitem__(n + k, m.r.bind[p + k].inv() * Rot.from_rotvec([np.radians(-a), 0, 0]) * m.r.bind[p + k] * T[n + k]) for n, p, a in (('Forearm', 'UpperArm', 35), ('Hand', 'Forearm', 40))]
    return T, root, NONE, ()
WALK = max(k[-1] for k, _ in r.clips['Walk'].values())
def walk(t):
    T, root = r.at('Walk', t); T = dict(T); a = 2 * np.pi * t / WALK
    for k, s in (('.L', 1), ('.R', -1)): th = r.pose(T)['Shin' + k][:3, 3] - r.pose(T)['Thigh' + k][:3, 3]; sw = np.degrees(np.arctan2(th[2], -th[1])); arm(T, k, 40, 6 - .8 * sw, 16)
    return T, root, NONE, ()
def kneel(t):          # both knees down, sitting back towards the heels, mittens in the soil. One pats
    b = breath(t); T, root = upright(spine=turn(56 + .8 * b), head=turn(-58 - b, 0, 0), pelvis=turn(38)); root = np.array([0, DOWN, -.16]); W = r.pose(T, root); Pb = Rot.from_matrix(W['Pelvis'][:3, :3])
    for k, s in (('.L', 1), ('.R', -1)):
        q1 = turn(-68, 0, s * 4); q2 = turn(84, 0, s * 2); q3 = turn(150); a, c, d = (r.J[n + k] for n in ('Thigh', 'Shin', 'Foot')); B1, B2, B3 = q1 * between(c - a, [0, -1, 0]) * r.bind['Thigh' + k], q2 * between(d - c, [0, -1, 0]) * r.bind['Shin' + k], q3 * r.bind['Foot' + k]; T['Thigh' + k] = Pb.inv() * B1; T['Shin' + k] = B1.inv() * B2; T['Foot' + k] = B2.inv() * B3
    pat = max(0, np.sin(4 * np.pi * t / BIG)) ** 2 * .022; m.reach(T, root, '.L', [.10, .035, .37], palm=(-.25, -1, .1), local=FLAT, grip=.3, elbow=(1, -.1, -.4)); m.reach(T, root, '.R', [-.10, .035 + pat, .37], palm=(.25, -1, .1), local=FLAT, grip=.3, elbow=(1, -.1, -.4)); return T, root, GROUND, ('ground',)
def consider(t):          # mittens together over the apron, head down to the pair of colours
    b = breath(t); T, root = upright(spine=turn(4 + .8 * b), head=turn(15 + 1.2 * b, 10 * np.sin(2 * np.pi * t / BIG - .8) * .35 + 5, -3)); q = [.0, .745, .375]
    m.reach(T, root, '.R', np.add(q, [-.045, .0, .0]), palm=(.8, .1, -.6), local=PALM, grip=.45, elbow=(1, -.7, -.5)); m.reach(T, root, '.L', np.add(q, [.045, .004, .03]), palm=(-.6, .1, -.8), local=PALM, grip=.45, elbow=(1, -.7, -.5)); return T, root, NONE, ('clasp',)
def angle(t):          # hands behind, the whole body tipped forward, the right foot lifted behind to balance
    b = breath(t); feet = {'.L': (REST['.L'] + [0, 0, .0], 0), '.R': (REST['.R'] + [0, .165 + .006 * b, -.15], -40)}; T, root = upright(spine=turn(9 + b), head=turn(-8 - b, 6), pelvis=turn(19), root=(.02, -.03, -.05), feet=feet)
    q = r.pose(T, root)['Spine'] @ np.linalg.inv(rig.Rig.mat(r.bind['Spine'], r.J['Spine'])); at = lambda p: (q @ np.r_[p, 1])[:3]; d = lambda p: q[:3, :3] @ p
    m.reach(T, root, '.R', at([-.075, .765, -.285]), palm=d([.35, 0, 1.]), local=PALM, grip=.35, elbow=(1, -.2, -1.)); m.reach(T, root, '.L', at([.075, .78, -.305]), palm=d([-.35, 0, 1.]), local=PALM, grip=.35, elbow=(1, -.2, -1.)); return T, root, NONE, ('behind',)
def cuff(t):          # the right hand works at the left cuff, held in front of the bib
    b, c = breath(t), np.sin(4 * np.pi * t / BIG); T, root = upright(spine=turn(4 + .6 * b), head=turn(17 + b, 5, -2)); m.reach(T, root, '.L', [-.045, .825, .385], palm=(-.1, -1, -.35), local=PALM, grip=.3, elbow=(1, -.35, .1)); W = r.pose(T, root); F = W['Forearm.L'] @ np.linalg.inv(rig.Rig.mat(r.bind['Forearm.L'], r.J['Forearm.L'])); on = (F @ [.565, .965, .15, 1])[:3]
    m.reach(T, root, '.R', on + [-.004 * c, .012 + .008 * c, .02], palm=(.25, -.45, -.9), local=(.745, .925, .07), grip=.5 + .12 * c, elbow=(1, -.5, .1)); return T, root, NONE, ('cuff',)
SIT = dict(r.at('Sit', 99)[0]); SROOT = r.at('Sit', 99)[1]
def rest(t):          # on a low stone ledge, knees together, eyes for the page to close
    b = breath(t, 4.); root = np.array([0, LEDGE - .375, -.02]); T, _ = upright(spine=turn(2 + 1.2 * b), head=turn(8 + 1.5 * b, 0, -7)); feet = {k: (np.array([s * .152, .165, .205]), -4) for k, s in (('.L', 1), ('.R', -1))}; m.step(T, root, feet); q = [0, LAPY, .355]
    m.reach(T, root, '.R', np.add(q, [-.055, 0, 0]), palm=(.3, -1, -.1), local=PALM, grip=.35, elbow=(1, -.5, -.4)); m.reach(T, root, '.L', np.add(q, [.05, .03, .02]), palm=(-.3, -1, -.1), local=PALM, grip=.35, elbow=(1, -.5, -.4)); return T, root, (lambda q: np.where(q[:, 2] < .16, LEDGE + .008, -1.)), ('lap',)
LAPY = .60; DOWN = -.18; TAKES = {'Idle': (idle, 4), 'Open': (open_, BIG), 'Walk': (walk, WALK), 'Kneel': (kneel, BIG), 'Consider': (consider, BIG), 'Angle': (angle, BIG), 'Cuff': (cuff, BIG), 'Rest': (rest, 4)}

# ---- the wrap's two tails and the bow: a damped swing in gravity
def swings(F, wind):
    n = len(F); sub = 10; dt = 1 / FPS / sub
    for bone, on, L, most in (('Tail.L', 'Head', .16, .05), ('Tail.R', 'Head', .16, .05)):
        IH = np.linalg.inv(rig.Rig.mat(r.bind[on], r.J[on])); H = [r.pose(T, root)[on] @ IH for T, root in F]; an = np.array([(h @ np.r_[r.J[bone], 1])[:3] for h in H]); s = 1 if bone.endswith('L') else -1; hang = unit([s * .42, -1, -.18]); d = H[0][:3, :3] @ hang; w = np.zeros(3)
        for lap in range(4):
            for i in range(n):
                p, a, b = (an[(i + o) % n] for o in (-1, 0, 1)); acc = (p - 2 * a + b) * FPS ** 2; R = H[i][:3, :3]; back = R @ [0, 0, -1.]; own = R @ hang; want = unit(.55 * unit([own[0], -1, own[2]]) + .45 * own)
                for _ in range(sub): force = want * 6. - acc * .4 + back * wind; w += (np.cross(d, force) / L - 7. * w) * dt; d = unit(d + np.cross(w, d) * dt)
                lean = d @ back - own @ back
                if lean < -most: d = unit(d - back * (lean + most)); w *= .5          # the back of the neck is in the way
                Hq = Rot.from_matrix(R); F[i][0][bone] = (Hq * r.bind[on]).inv() * between(own, d) * Hq * r.bind[on]
films, clips, SW = {}, {}, {}; MISS = {}; NOW = ''; plain = m.reach
def noted(*a, **k): e = plain(*a, **k); MISS.setdefault(NOW, []).append(e[1]); return e
m.reach = noted
def film(name):
    global NOW; NOW = name; tuck(name); f, secs = TAKES[name]; n = max(2, int(round(secs * FPS))); ts = np.arange(n + 1) / n * secs; F = [f(t) for t in ts[:-1]]; every = 2 if name == 'Walk' else 9; key = np.arange(0, n, every); A = np.array([clear(T, root, floor) for T, root, floor, _ in (F[i] for i in key)]); A = np.maximum(A, .5 * np.maximum(np.roll(A, 1, 1), np.roll(A, -1, 1)))
    if name == 'Walk': A = np.maximum(A, np.maximum(np.roll(A, 1, 0), np.roll(A, -1, 0)))
    else: A[:] = A.max(0)
    A = np.array([np.interp(np.arange(n), np.r_[key, n], np.r_[A[:, k], A[0, k]]) for k in range(8)]).T
    if name == 'Walk': g = np.exp(-.5 * (np.arange(-4, 5) / 2.) ** 2); g /= g.sum(); A = sum(w * np.roll(A, o, 0) for o, w in zip(range(-4, 5), g)); ph = 2 * np.pi * np.arange(n) / n; A += 1.6 + 1.6 * np.sin(2 * ph[:, None] + np.radians(ANG))
    for (T, root, *_), a in zip(F, A):
        for k in range(8): T[f'Skirt{k}'] = swing(k, a[k])
        T['Bow'] = m.turned('Bow', turn(a[4]))
    if name == 'Walk':
        for i, (T, *_) in enumerate(F): T['Bow'] = m.turned('Bow', turn(A[i, 4] + 3 + 3 * np.sin(4 * np.pi * i / n - .8), 0, 3 * np.sin(2 * np.pi * i / n - .6)))
    swings([(q[0], q[1]) for q in F], 1.1 if name == 'Walk' else 0); F.append(F[0]); SW[name] = A; ch = {}
    for b in r.names:
        if b == 'Root' or b.startswith('Grip'): continue
        q = np.array([T.get(b, r.rest[b]).as_quat() for T, *_ in F])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(b, 'rotation')] = (ts, q)
    for k in range(8): ch[(f'Skirt{k}', 'translation')] = (np.array([0, secs]), np.tile(r.T[f'Skirt{k}'], (2, 1)))
    ch[('Root', 'translation')] = (ts, np.array([q[1] for q in F])); films[name] = F; clips[name] = ch

# ---- the checks
LN = np.array(trimesh.Trimesh(*P['Legs'][:2], process=False).vertex_normals); HAND = {k: np.where(np.isin(BJ, [r.id[n + k] for n in ('Hand', 'Fingers', 'Thumb')]), BW, 0).sum(1) > .6 for k in ('.L', '.R')}; TORSO = np.flatnonzero((np.abs(BV[:, 0]) < .5) & (np.where(np.isin(BJ, [r.id[n] for n in r.names if n.startswith('Skirt')] + [r.id['Pelvis'], r.id['Spine']]), BW, 0).sum(1) > .9)); keep = np.zeros(len(BV), bool); keep[TORSO] = 1; TF = BF[keep[BF].all(1)]
def through(W, near=.05):          # trouser points that have come out through the skirt
    v, f, j, w = P['Legs']; p = r.move(v, j, w, W); d = r.move(v + LN * .002, j, w, W) - p; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-12; s = rs.EmbreeScene(); tri = r.move(BV, BJ, BW, W)[TF]; TriangleMesh(s, tri.astype(np.float32)); o, b = p.astype(np.float32), (-d).astype(np.float32); hit = s.run(o, b); dist = s.run(o, b, query='DISTANCE'); g = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); ok = (hit >= 0) & (dist < near) & (dist > .002); ok[ok] = (g[hit[ok]] * d[ok]).sum(1) > 0; return ok
def buried(W, idx):          # how deep a hand has gone into the body, along the body's own facing
    q = r.move(BV, BJ, BW, W); g = trimesh.Trimesh(q, TF, process=False); p = q[idx][::6]; near, d, t = trimesh.proximity.closest_point(g, p); side = ((p - near) * g.face_normals[t]).sum(1); return -min(0, side[np.abs(side) > .8 * d].min(initial=0)), d.min()
def check(name):
    tuck(''); base = through(r.pose()); R = {}; tuck(name)
    for T, root, _, touch in films[name][::6 if name != 'Walk' else 2]:
        W = r.pose(T, root); R.setdefault('trousers through apron', []).append((through(W) & ~base).sum()); q = r.move(BV, BJ, BW, W); lq = r.move(*[P['Legs'][i] for i in (0, 2, 3)], W); R.setdefault('lowest leg', []).append(lq[:, 1].min()); R.setdefault('lowest cloth', []).append(q[SK & keep, 1].min())
        for k in ('.L', '.R'): R.setdefault('hand into body', []).append(buried(W, HAND[k])[0])
        if 'ground' in touch: R.setdefault('hand to ground', []).append(q[HAND['.L'], 1].min())
    print(f'{name:9s}', '; '.join(f'{k} {min(x):.3f} to {max(x):.3f}' for k, x in R.items()), f'; reach short by {max(MISS[name]):.3f}' if MISS.get(name) else '', '| skirt', SW[name].max(0).round().astype(int).tolist(), flush=True)
def rest_hands():          # the lap is wherever the cloth ended up
    global LAPY
    film('Rest'); T, root = films['Rest'][0][:2]; q = r.move(BV, BJ, BW, r.pose(T, root)); a = q[SK & keep & (np.abs(q[:, 0]) < .13) & (np.abs(q[:, 2] - .36) < .05)]; LAPY = np.percentile(a[:, 1], 97) + .042; MISS.pop('Rest'); print('lap at', round(LAPY, 3))
def kneel_down():          # low enough that the knees press into the soil and no lower
    global DOWN
    T, root = kneel(0)[:2]; DOWN -= r.move(*[P['Legs'][i] for i in (0, 2, 3)], r.pose(T, root))[:, 1].min() + .012; MISS.clear(); print('kneels', round(DOWN, 3))
if 'Kneel' in ONLY: kneel_down()
if 'Rest' in ONLY: rest_hands()
if __name__ == '__main__':
    for n in ONLY: film(n); check(n)
    if len(ONLY) == len(TAKES): import gardener_colours as K; Q = K.parts(P); r.clips = clips; tuck(''); rig.write(r, Q, C['out'], {}, K.paint(P, Q)); print('wrote', C['out'], os.path.getsize(C['out']) >> 20, 'MB', len(r.names), 'bones', list(clips))
