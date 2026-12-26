"""The Gardener at the real Moon Garden: kneeling up on its mossy stones, resting on them, the trowel, the can, the seed tray, and a greeting.
  python3 experiments/resident-rigs/gardener_garden.py            makes the clips, checks them against the garden's own stones, and adds them to the rigged and finished files
  ONLY=Rest,SitDown limits it, and then nothing is written. PICTURE=folder draws every clip
The six standing clips Serena approved aren't touched. Kneel and Rest keep their approved shape and are moved onto the stones. Every clip starts from where
she stands on the grass, facing the garden (Rest and SitDown face out). The game plays KneelDown and SitDown backwards to get up again."""
import json, os, subprocess, sys, tempfile, multiprocessing as mp; ONLY = os.environ.get('ONLY', ''); os.environ['ONLY'] = 'Idle'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig, gardener_moves as G; from rig import unit, between, S; from scipy.spatial.transform import Rotation as Rot, Slerp; from scipy.interpolate import PchipInterpolator, RegularGridInterpolator
r, P, m, turn, FPS = G.r, G.P, G.m, G.turn, G.FPS; V3 = lambda *a: np.array(a, float); BASE = dict(G.REST_T)

# ---- the garden, from the spot she stands on
def garden():
    p = os.path.join(tempfile.mkdtemp(), 'bed.json'); subprocess.run(['node', 'experiments/resident-rigs/moon_garden_shape.mjs', p], check=True, capture_output=True); B = json.load(open(p)); vs, fs, n = [], [], 0
    for k in ('Fieldstones', 'Moss', 'Rim and dowels', 'Soil'): a, b = np.array(B[k]['p']).reshape(-1, 3), np.array(B[k]['f']).reshape(-1, 3); vs.append(a); fs.append(b + n); n += len(a)
    return np.vstack(vs), np.vstack(fs)
BED = garden(); ROOM = 2.47          # how far from the garden's middle her feet are
class Spot:
    def __init__(s, angle, out=False, stand=ROOM):
        a = np.radians(angle); s.n = V3(np.cos(a), 0, np.sin(a)); f = s.n if out else -s.n; s.M = np.c_[np.cross([0, 1, 0], f), [0, 1, 0], f]; s.o = s.n * stand; s.v = (BED[0] - s.o) @ s.M; near = (np.abs(s.v[:, 0]) < 1.1) & (np.abs(s.v[:, 2]) < 1.9); s.f = BED[1][near[BED[1]].all(1)][:, ::-1]
        xs, zs = np.arange(-.8, .801, .02), np.arange(-.9, 1.6, .02); X, Z = np.meshgrid(xs, zs, indexing='ij'); o = np.c_[X.ravel(), np.full(X.size, 2.), Z.ravel()].astype(np.float32); sc = G.rs.EmbreeScene(); G.TriangleMesh(sc, s.v[s.f].astype(np.float32)); d = sc.run(o, np.tile(np.float32([0, -1, 0]), (len(o), 1)), query='DISTANCE'); h = np.where(d < 1e6, 2 - d, 0).clip(0); s.h = RegularGridInterpolator((xs, zs), h.reshape(X.shape), bounds_error=False, fill_value=0.)
    def __call__(s, q, z=None): q = np.atleast_2d(q) if z is None else V3(q, 0, z)[None]; y = s.h(q[:, [0, 2]]); return y if z is None else float(y[0])
KNEEL = 195          # between two plots, so nobody's flower is in the way
SPOTS = {'kneel': Spot(KNEEL), 'rest': Spot(210, True, stand=2.32), 'water': Spot(120), 'tray': Spot(150)}; K, R_, Wt, Ty = SPOTS.values()

# ---- a body from a handful of numbers, each running smoothly from one moment to the next
class Track:          # ((seconds, value), ...). Holds before the first and after the last, and never overshoots
    def __init__(s, *keys): t = np.array([k[0] for k in keys], float); v = np.array([np.atleast_1d(np.asarray(k[1], float)) for k in keys]); s.t, s.p, s.one = t, PchipInterpolator(t, v, axis=0) if len(t) > 1 else (lambda x: v[0]), v.shape[1] == 1
    def __call__(s, x): q = s.p(np.clip(x, s.t[0], s.t[-1])); return float(q[0]) if s.one else q
ARM = ('UpperArm', 'Forearm', 'Hand', 'Fingers', 'Thumb'); FOOT = {k: G.REST[k] for k in ('.L', '.R')}
def hang(out=40, fwd=6, bend=12): return lambda T, root, k, t: G.arm(T, k, out, fwd, bend)
def at(p, palm, local=G.PALM, grip=.35, elbow=(1, -.5, -.3), along=None):
    val = lambda q, t: np.asarray(q(t) if callable(q) else q, float)
    def go(T, root, k, t): e = m.reach(T, root, k, val(p, t), along=None if along is None else val(along, t), palm=val(palm, t), local=local, grip=val(grip, t), elbow=elbow); go.miss = max(getattr(go, 'miss', 0), e[1])
    return go
def cloth(i, off=(0, 0, 0), grip=.75):          # hold the apron where it is just now
    def go(T, root, k, t): q = r.move(G.BV[i:i + 1], G.BJ[i:i + 1], G.BW[i:i + 1], r.pose(T, root))[0] + off; m.reach(T, root, k, q, palm=(-.55, -.25, -.8), local=G.PALM, grip=grip, elbow=(1, -.2, -.5))
    return go
def arms(T, root, k, t, keys):          # keys: ((from, to, spec), ...): each spec is held between its two moments, and the arm swings over between them
    i = max([n for n, q in enumerate(keys) if t >= q[0]], default=0); a = keys[i]
    G.NOW = 'held'
    if t <= a[1] or i + 1 == len(keys): return a[2](T, root, k, t)
    G.NOW = 'on the way'; b = keys[i + 1]; u = float(S(t, a[1], b[0])); A, B = dict(T), dict(T); a[2](A, root, k, t); b[2](B, root, k, t)
    for n in ARM: T[n + k] = Slerp([0, 1], Rot.concatenate([A[n + k], B[n + k]]))(u)
def lay(t, tr):          # tr: root, pelvis, spine, head (each x, y, z), feet {'.L': (place, toes up)}
    T, _ = r.at('Idle', 0); T = dict(T); root = tr['root'](t); T['Pelvis'] = m.turned('Pelvis', turn(*tr['pelvis'](t))); T['Spine'] = m.turned('Spine', turn(*tr['spine'](t))); T['Head'] = m.turned('Head', turn(*tr['head'](t))); m.step(T, root, {k: (tr['feet'][k][0](t), tr['feet'][k][1](t)) for k in FOOT}); return T, root
STILL = {'root': Track((0, (0, 0, 0))), 'pelvis': Track((0, (0, 0, 0))), 'spine': Track((0, (0, 0, 0))), 'head': Track((0, (0, 0, 0))), 'feet': {k: (Track((0, FOOT[k])), Track((0, 0))) for k in FOOT}}
def ankles(T, root):          # where a finished pose has its feet, so a movement can arrive there
    W = r.pose(T, root); out = {}
    for k in FOOT: q = Rot.from_matrix(W['Foot' + k][:3, :3]) * r.bind['Foot' + k].inv(); f = q.apply([0, 0, 1]); out[k] = (W['Foot' + k][:3, 3], -np.degrees(np.arctan2(-f[1], f[2])) if f[2] > 0 or f[1] > 0 else -np.degrees(np.arctan2(-f[1], f[2])))
    return out
BREATH = 3.; breath = lambda t, n=BREATH: np.sin(2 * np.pi * t / n)

# ---- on the stones
KZ = ROOM - 1.90; KS = .5 * (K(-.10, KZ - .02) + K(.10, KZ - .02)); SP, PV, HD = 13, 9, -8          # sitting up on their heels: how far they lean from the waist and the hips, and the head
def kneel(t, hands=True, SP=SP, PV=PV, HD=HD):          # the approved kneel, on the moss instead of the ground, sat up with their mittens in their lap so they can look round at you. The working in the soil is Dig
    now, G.NOW = G.NOW, 'spare'; T, root, *_ = G.kneel(t); G.NOW = now; T = dict(T); root = V3(0, G.DOWN + KS + .006, -.16 + KZ); b = breath(t); T['Spine'] = m.turned('Spine', turn(SP + .8 * b)); T['Head'] = m.turned('Head', turn(HD - b, 0, 0)); T['Pelvis'] = m.turned('Pelvis', turn(PV)); W = r.pose(T, root); Pb = Rot.from_matrix(W['Pelvis'][:3, :3])
    for k, s in (('.L', 1), ('.R', -1)): q1 = turn(-68, 0, s * 4) * between(r.J['Shin' + k] - r.J['Thigh' + k], [0, -1, 0]) * r.bind['Thigh' + k]; T['Thigh' + k] = Pb.inv() * q1
    if hands:
        for k in FOOT: cloth(LAPS[k], (0, .02, 0))(T, root, k, t)
    return T, root
APRON = int(np.argmin(np.linalg.norm(G.BV - [.235, .50, .235], axis=1))); LAP = int(np.argmin(np.linalg.norm(G.BV - [.20, .50, .26], axis=1))); LAPS = {k: int(np.argmin(np.linalg.norm(G.BV - [x * .15, .54, .27], axis=1))) for k, x in (('.L', 1), ('.R', -1))}
KNT = {0: .15, 1: .14, 7: .14, 2: .06, 6: .06}; GATHER = {1: .10, 0: .05, 2: .06}; HELD = {0: .15, 1: .17, 7: .13, 2: .09, 6: .05}; tucks = lambda *keys: (lambda tr: lambda t: dict(enumerate(tr(t))))(Track(*[(t, [d.get(k, 0) for k in range(8)]) for t, d in keys]))
def kneel_down():
    T1, R1 = kneel(0); A = ankles(T1, R1); D = 3.8; mid = R1 + V3(0, .055, .045)
    tr = {'root': Track((0, (0, 0, 0)), (.7, (.01, 0, .02)), (1.25, (.02, .01, .20)), (1.75, R1 + V3(0, .02, .01)), (2.35, mid), (3.3, R1), (D, R1)), 'pelvis': Track((0, (0, 0, 0)), (.6, (3, 0, 0)), (1.25, (20, 0, 2)), (1.75, (26, 0, 0)), (2.4, (22, 0, 0)), (3.3, (PV, 0, 0))), 'spine': Track((0, (0, 0, 0)), (.6, (9, 6, 0)), (1.25, (36, 0, -4)), (1.75, (42, 0, -3)), (2.4, (34, 0, -2)), (3.3, (SP, 0, 0))), 'head': Track((0, (0, 0, 0)), (.6, (12, 8, 0)), (1.25, (-14, 0, 0)), (1.75, (-22, 0, 0)), (2.4, (-22, 0, 0)), (3.3, (HD, 0, 0))),
      'feet': {'.R': (Track((0, FOOT['.R']), (.95, FOOT['.R']), (1.22, V3(-.17, .40, .02)), (1.5, V3(-.175, .50, .20)), (1.85, A['.R'][0]), (D, A['.R'][0])), Track((0, 0), (.95, 0), (1.22, -50), (1.5, -85), (1.85, A['.R'][1]))), '.L': (Track((0, FOOT['.L']), (1.22, FOOT['.L']), (1.5, V3(.18, .32, -.06)), (1.85, V3(.177, .52, .16)), (2.3, A['.L'][0]), (D, A['.L'][0])), Track((0, 0), (1.2, 0), (1.5, -50), (1.85, -90), (2.3, A['.L'][1])))}}
    return dict(secs=D, spot=K, body=lambda t: lay(t, tr), arms={'.L': ((0, .1, hang()), (.55, 2.55, cloth(APRON)), (3.2, D, cloth(LAPS['.L'], (0, .02, 0)))), '.R': ((0, .35, hang()), (1.1, 2.3, hang(40, 30, 26)), (3.1, D, cloth(LAPS['.R'], (0, .02, 0))))}, tuck=tucks((0, {}), (.55, {}), (1.05, GATHER), (1.6, {**KNT, **{1: .14, 2: .08}}), (3.2, KNT)), start=G.idle(0)[:2], end=(T1, R1))
def kneel_loop(): return dict(secs=BREATH, spot=K, loop=True, body=lambda t: kneel(t), tuck=lambda t: KNT)

# the trowel, .42 long. Its own +y runs from the end of the handle to the tip. Where it's held is the middle of the handle, .085 behind the collar
TROWEL = {'scale': .42, 'hold': V3(-.017, -.27, 0) * .42, 'tip': V3(0, .5, 0) * .42}; DIG = 4.8
TZ, TX = ROOM - 1.45, -.31; DS, DP, DH = 43, 28, -36          # digging, she sits up more and works at her right side
def trowel(t):          # (where the tip is, which way it points): standing in the soil, a push, a lean back, a scoop, a tip to the side, and back in
    g = K(TX, TZ); dn = Track((0, .085), (.7, .085), (1.1, .10), (1.6, .07), (2.0, -.01), (2.7, -.015), (3.2, .02), (3.7, .10), (4.1, .085), (DIG, .085))(t); pitch = Track((0, 66), (.7, 66), (1.1, 69), (1.6, 58), (2.0, 52), (2.7, 54), (3.2, 61), (3.7, 69), (4.1, 66), (DIG, 66))(t); yaw = Track((0, 0), (1.6, 0), (2.3, 14), (2.8, 14), (3.4, 0), (DIG, 0))(t); f = Track((0, 0), (1.1, .01), (2.0, -.03), (2.7, -.03), (3.7, .0), (DIG, 0))(t); a, b = np.radians(pitch), np.radians(yaw); d = V3(np.sin(b) * np.cos(a), -np.sin(a), np.cos(b) * np.cos(a)); return V3(TX, g - dn, TZ + f), d
def trowel_at(t): tip, d = trowel(t); return tip - d * (TROWEL['tip'][1] - TROWEL['hold'][1]), d
def dig():
    def body(t): T, root = kneel(t, False, DS, DP, DH); u = Track((0, 0), (1.1, 2.5), (1.8, -2), (2.6, -1), (3.6, 2.5), (DIG, 0))(t); T['Spine'] = m.turned('Spine', turn(DS + u, -8, 0)); T['Head'] = m.turned('Head', turn(DH - u, -8, 0)); return T, root
    return dict(secs=DIG, spot=K, loop=True, body=body, arms={'.R': ((0, DIG, at(lambda t: trowel_at(t)[0], (.55, -.75, .1), (.712, .925, .062), .8, (1, -.1, -.4), along=lambda t: trowel_at(t)[1])),), '.L': ((0, DIG, cloth(LAP)),)}, tuck=lambda t: HELD, prop=('Trowel', lambda t: trowel_at(t)))

# ---- resting on the wall, feet just off the grass
RS = .5 * (R_(-.09, -.26) + R_(.09, -.26)); RZ = -.285; LAPY = [.60]
def rest(t, hands=True):
    now, G.NOW = G.NOW, 'spare'; G.LEDGE = RS; T, root, *_ = G.rest(t); G.NOW = now; T = dict(T); root = root + [0, .004, RZ]; m.step(T, root, {k: (V3(s * .152, .17, RZ + .235), -4) for k, s in (('.L', 1), ('.R', -1))}); q = V3(0, LAPY[0], .355 + RZ)
    at(q + [-.055, 0, 0], (.3, -1, -.1), grip=.35, elbow=(1, -.5, -.4))(T, root, '.R', t); at(q + [.05, .03, .02], (-.3, -1, -.1), grip=.35, elbow=(1, -.5, -.4))(T, root, '.L', t); return T, root
RT = {0: .06, 1: .06, 7: .06, 2: .03, 6: .03}
def sit_down():
    T1, R1 = rest(0); A = ankles(T1, R1); D = 3.; q = V3(0, LAPY[0], .355 + RZ)
    tr = {'root': Track((0, (0, 0, 0)), (.6, (0, -.005, -.02)), (1.2, (0, -.045, -.13)), (1.75, (0, R1[1] + .012, R1[2] + .02)), (2.1, R1), (D, R1)), 'pelvis': Track((0, (0, 0, 0)), (.6, (8, 0, 0)), (1.2, (22, 0, 0)), (1.8, (8, 0, 0)), (2.3, (0, 0, 0))), 'spine': Track((0, (0, 0, 0)), (.6, (12, -14, 0)), (1.2, (22, -6, 0)), (1.8, (8, 0, 0)), (2.4, (2, 0, 0))), 'head': Track((0, (0, 0, 0)), (.5, (6, -30, 0)), (1.2, (-8, -14, 0)), (1.9, (4, 0, -2)), (D, (8, 0, -7))),
      'feet': {k: (Track((0, FOOT[k]), (1.65, FOOT[k]), (2.15, A[k][0]), (D, A[k][0])), Track((0, 0), (1.65, 0), (1.9, 8), (2.4, -4))) for k in FOOT}}
    return dict(secs=D, spot=R_, body=lambda t: lay(t, tr), arms={'.R': ((0, .15, hang()), (.85, 1.75, hang(40, -10, 16)), (2.6, D, at(q + [-.055, 0, 0], (.3, -1, -.1), grip=.35, elbow=(1, -.5, -.4)))), '.L': ((0, .3, hang()), (1.1, 1.5, hang(30, 28, 25)), (2.5, D, at(q + [.05, .03, .02], (-.3, -1, -.1), grip=.35, elbow=(1, -.5, -.4))))}, tuck=tucks((0, {}), (1.0, {}), (2.1, RT)), start=G.idle(0)[:2], end=(T1, R1))
def rest_loop(): return dict(secs=4., spot=R_, loop=True, body=lambda t: rest(t), tuck=lambda t: RT)

# ---- the can: .27 to the sculpt's metre, .51 from rose to handle, .35 tall. It stands on the stone at her right with its spout to the garden
CAN = {'scale': .27, 'hold': V3(.075, .628, 0) * .27, 'foot': V3(0, -.648, 0) * .27, 'rose': V3(-.83, .20, 0) * .27}; WAT = 8.
CX, CZ = -.50, .51; CANQ = turn(0, 90 - 0, 0)          # the sculpt's spout is at -x. This turns it to face the way she does
CY = max(Wt(CX + a, CZ + b) for a in (-.09, 0, .09) for b in (-.09, 0, .09)) - .012
def can(t):          # (place of the grip, turn): up off its stone, round in front, tipped and poured, and back exactly where it was
    home = V3(CX, CY, CZ) - CAN['foot'] + 0; h0 = home + CANQ.apply(CAN['hold']); tilt = Track((0, 0), (1.9, 0), (2.7, 30), (3.2, 38), (5.2, 38), (5.8, 0), (WAT, 0))(t); sway = Track((0, 0), (2.9, 0), (3.6, 7), (4.4, -7), (5.2, 0), (WAT, 0))(t); p = Track((0, h0), (1.0, h0), (1.5, h0 + [.03, .12, -.02]), (2.4, (-.21, .81, .45)), (3.2, (-.18, .82, .455)), (5.2, (-.18, .82, .455)), (5.9, (-.27, .80, .46)), (6.7, h0 + [.02, .10, -.01]), (7.1, h0), (WAT, h0))(t); return p, turn(tilt, sway, 0) * CANQ
def water():
    tr = {**STILL, 'root': Track((0, (0, 0, 0)), (.9, (-.03, -.02, .05)), (1.4, (-.03, -.015, .03)), (2.4, (0, -.004, 0)), (5.6, (0, -.004, 0)), (6.7, (-.03, -.015, .03)), (7.1, (-.03, -.02, .05)), (WAT, (0, 0, 0))), 'pelvis': Track((0, (0, 0, 0)), (.9, (12, -8, 0)), (1.4, (10, -6, 0)), (2.4, (3, 0, 0)), (5.6, (3, 0, 0)), (6.7, (10, -6, 0)), (7.1, (12, -8, 0)), (WAT, (0, 0, 0))), 'spine': Track((0, (0, 0, 0)), (.9, (26, -12, -4)), (1.4, (18, -8, 0)), (2.4, (8, 4, 0)), (3.2, (12, 5, -2)), (5.2, (12, 5, -2)), (5.9, (8, 2, 0)), (6.7, (20, -9, -2)), (7.1, (26, -12, -4)), (WAT, (0, 0, 0))), 'head': Track((0, (0, 0, 0)), (.7, (0, -16, 0)), (1.4, (-2, -10, 0)), (2.5, (8, -4, 3)), (3.2, (10, -4, 5)), (5.2, (10, -4, 5)), (6.5, (0, -14, 0)), (7.2, (0, -14, 0)), (WAT, (0, 0, 0)))}
    return dict(secs=WAT, spot=Wt, body=lambda t: lay(t, tr), arms={'.R': ((0, .2, hang()), (1.0, 7.1, at(lambda t: can(t)[0], lambda t: can(t)[1].apply([0, -1, .0]), (.715, .915, .058), .95, (1, .0, -.4), along=lambda t: can(t)[1].apply([-1, 0, 0]))), (7.8, WAT, hang())), '.L': ((0, 1.6, hang()), (2.5, 5.2, at([.10, .745, .33], (-.5, -.1, -.9), grip=.3, elbow=(1, -.6, -.4))), (6.2, WAT, hang()))}, start=G.idle(0)[:2], end=G.idle(0)[:2], prop=('Can', lambda t: can(t) if 1.0 <= t <= 7.1 else can(0)))

# ---- the seed tray, .34 across, on the stone in front of her
TRAY = {'scale': .34, 'foot': V3(0, -.151, 0) * .34, 'grip': V3(.485, .07, 0) * .34}; TRT = 7.6; TZ0 = .52; TY = max(Ty(a, TZ0 + b) for a in (-.15, 0, .15) for b in (-.11, 0, .11)) - .02
def tray(t): p0 = V3(0, TY, TZ0) - TRAY['foot']; tip = Track((0, 0), (1.9, 0), (2.4, 12), (5.0, 12), (5.6, 0), (TRT, 0))(t); return Track((0, p0), (1.0, p0), (1.5, p0 + [0, .12, .03]), (1.9, (0, .56, .51)), (2.5, (0, .72, .425)), (3.4, (.0, .73, .42)), (4.9, (0, .72, .425)), (5.5, (0, .56, .51)), (6.0, p0 + [0, .12, .03]), (6.5, p0), (TRT, p0))(t), turn(tip, 0, Track((0, 0), (2.6, 0), (3.3, 4), (4.2, -4), (4.9, 0), (TRT, 0))(t))
def tray_():
    tr = {**STILL, 'root': Track((0, (0, 0, 0)), (.95, (0, -.065, .04)), (1.5, (0, -.03, .03)), (2.55, (0, 0, -.01)), (4.8, (0, 0, -.01)), (6.0, (0, -.03, .03)), (6.5, (0, -.065, .04)), (TRT, (0, 0, 0))), 'pelvis': Track((0, (0, 0, 0)), (.95, (30, 0, 0)), (1.5, (18, 0, 0)), (2.55, (0, 0, 0)), (4.8, (0, 0, 0)), (6.0, (18, 0, 0)), (6.5, (30, 0, 0)), (TRT, (0, 0, 0))), 'spine': Track((0, (0, 0, 0)), (.95, (50, 0, 0)), (1.5, (30, 0, 0)), (1.9, (22, 0, 0)), (2.55, (4, 0, 0)), (4.8, (4, 0, 0)), (5.5, (22, 0, 0)), (6.0, (30, 0, 0)), (6.5, (50, 0, 0)), (TRT, (0, 0, 0))), 'head': Track((0, (0, 0, 0)), (.95, (-44, 0, 0)), (1.5, (-20, 0, 0)), (2.4, (15, 0, 0)), (3.2, (16, 9, 3)), (4.2, (16, -9, -2)), (5.0, (14, 0, 0)), (6.0, (-20, 0, 0)), (6.5, (-44, 0, 0)), (TRT, (0, 0, 0)))}
    side = lambda s: at(lambda t: tray(t)[0] + tray(t)[1].apply(TRAY['grip'] * [s, 1, 1] + [s * .012, -.012, 0]), lambda t: tray(t)[1].apply([-s, .18, 0]), (.715, .925, .062), .42, (1, -.4, -.3))
    return dict(secs=TRT, spot=Ty, body=lambda t: lay(t, tr), arms={k: ((0, .15, hang()), (1.0, 6.5, side(s)), (7.4, TRT, hang())) for k, s in (('.L', 1), ('.R', -1))}, start=G.idle(0)[:2], end=G.idle(0)[:2], prop=('Tray', tray))

# ---- come and look: the right hand opens out to the side, palm up
def greet():
    D = 3.6; tr = {**STILL, 'spine': Track((0, (0, 0, 0)), (.9, (3, -5, -2)), (2.5, (3, -6, -3)), (D, (0, 0, 0))), 'pelvis': Track((0, (0, 0, 0)), (.9, (1, -2, 0)), (2.5, (1, -3, 0)), (D, (0, 0, 0))), 'head': Track((0, (0, 0, 0)), (.8, (-4, 3, 5)), (1.5, (1, 3, 5)), (2.5, (-3, 4, 5)), (D, (0, 0, 0)))}
    def offer(T, root, k, t):
        s = 1 if k == '.L' else -1; G.arm(T, k, 60, 34, 34); m.hold(T, k, .04, 0)
        for n, p, a in (('Forearm', 'UpperArm', 45), ('Hand', 'Forearm', 55)): T[n + k] = r.bind[p + k].inv() * Rot.from_rotvec([np.radians(-a), 0, 0]) * r.bind[p + k] * T[n + k]
    return dict(secs=D, spot=None, body=lambda t: lay(t, tr), arms={'.R': ((0, .1, hang()), (.95, 2.5, offer), (3.45, D, hang())), '.L': ((0, .2, hang()), (1.0, 2.4, at([.05, .765, .335], (-.45, -.1, -.9), grip=.3, elbow=(1, -.6, -.4))), (3.4, D, hang()))}, start=G.idle(0)[:2], end=G.idle(0)[:2])
def props(fps=15):          # where each thing is, moment by moment, from where she stands: the game moves it along this and her hands go with it
    size = {'Trowel': TROWEL, 'Can': CAN, 'Tray': TRAY}; out = {}
    for n, X in ((n, TAKES[n]()) for n in ('Dig', 'Water', 'Tray')):
        k, f = X['prop']; C = size[k]; P_, Q_ = [], []
        for t in np.arange(int(round(X['secs'] * fps)) + 1) / fps: p, d = f(t); q = d if isinstance(d, Rot) else between([0, 1, 0], d); a = q.as_quat(); a = a * (np.sign(a @ Q_[-1]) or 1) if Q_ else a; P_.append(p - q.apply(C.get('hold', np.zeros(3)))); Q_.append(a)
        out[n] = {'prop': k, 'fps': fps, 'at': np.round(P_, 4).ravel().tolist(), 'turn': np.round(Q_, 4).ravel().tolist()}
    return {'room': {n: round(float(np.hypot(*s.o[[0, 2]])), 3) for n, s in SPOTS.items()}, 'angle': {'kneel': KNEEL, 'rest': 210, 'water': 120, 'tray': 150}, 'size': {k: C['scale'] for k, C in size.items()}, **out}
TAKES = {'KneelDown': kneel_down, 'Kneel': kneel_loop, 'Dig': dig, 'SitDown': sit_down, 'Rest': rest_loop, 'Water': water, 'Tray': tray_, 'Greet': greet}

# ---- the apron, frame by frame
ARMS = [n + k for n in ARM for k in FOOT]
def lift(d):
    for k in range(8): r.T[f'Skirt{k}'] = BASE[f'Skirt{k}'] + r.bind['Pelvis'].inv().apply([0, d.get(k, 0), 0])
def frame(X, t, A=None):
    T, root = X['body'](t); lift(X.get('tuck', lambda t: {})(t))
    if A is not None:
        for k in range(8): T[f'Skirt{k}'] = G.swing(k, A[k])
        T['Bow'] = m.turned('Bow', turn(A[4]))
    for k, keys in X.get('arms', {}).items(): arms(T, root, k, t, keys)
    for which, a, b in (('start', .3, 0), ('end', X['secs'] - .3, X['secs'])):          # begins and ends exactly in the pose it comes from and goes to
        if which in X:
            u = float(S(t, *sorted((a, b)))); u = 1 - u if which == 'start' else u; Q, rt = X[which]
            if u > 0: T = {n: Slerp([0, 1], Rot.concatenate([T.get(n, r.rest[n]), Q.get(n, r.rest[n])]))(u) if not n.startswith(('Skirt', 'Bow', 'Tail')) else T.get(n, r.rest[n]) for n in {*T, *Q}}; root = root + (np.asarray(rt) - root) * u
    return T, root
def swung(job): name, t = job; X = TAKES[name](); T, root = frame(X, t); s = X['spot']; return G.clear(T, root, (lambda q: s(q) + .006) if s else G.NONE)
def tails(F, loop):
    n = len(F); sub = 10; dt = 1 / FPS / sub
    for bone in ('Tail.L', 'Tail.R'):
        IH = np.linalg.inv(rig.Rig.mat(r.bind['Head'], r.J['Head'])); H = [r.pose(T, root)['Head'] @ IH for T, root in F]; an = np.array([(h @ np.r_[r.J[bone], 1])[:3] for h in H]); s = 1 if bone.endswith('L') else -1; own0 = unit([s * .42, -1, -.18]); d = H[0][:3, :3] @ own0; w = np.zeros(3); g = lambda i: an[i % n] if loop else an[np.clip(i, 0, n - 1)]
        for lap in range(3 if loop else 2):
            for i in ([0] * 24 if not loop and lap == 0 else range(n)):
                acc = (g(i - 1) - 2 * g(i) + g(i + 1)) * FPS ** 2; R = H[i][:3, :3]; back = R @ [0, 0, -1.]; own = R @ own0; want = unit(.55 * unit([own[0], -1, own[2]]) + .45 * own)
                for _ in range(sub): w += (np.cross(d, want * 6. - acc * .4) / .16 - 7. * w) * dt; d = unit(d + np.cross(w, d) * dt)
                lean = d @ back - own @ back
                if lean < -.05: d = unit(d - back * (lean + .05)); w *= .5
                Hq = Rot.from_matrix(R); F[i][0][bone] = (Hq * r.bind['Head']).inv() * between(own, d) * Hq * r.bind['Head']
def film(name, pool):
    X = TAKES[name](); loop = X.get('loop'); n = int(round(X['secs'] * FPS)); ts = np.arange(n + 1) / FPS; key = np.r_[np.arange(0, n, 12 if loop else 4), n]; A = np.array(pool.map(swung, [(name, ts[i]) for i in key], chunksize=2)); A = np.maximum(A, .5 * np.maximum(np.roll(A, 1, 1), np.roll(A, -1, 1)))
    if loop: A[:] = A.max(0)
    else: A = np.maximum(A, .8 * np.maximum(np.r_[A[1:], A[-1:]], np.r_[A[:1], A[:-1]])); g = np.array([.25, .5, .25]); A = np.array([np.convolve(np.pad(a, 1, 'edge'), g, 'valid') for a in A.T]).T
    A = PchipInterpolator(ts[key], A)(ts); F = [list(frame(X, t, a)) for t, a in zip(ts, A)]; tails(F[:-1] if loop else F, loop)
    if loop: F[-1] = F[0]
    ch = {}
    for b in r.names:
        if b == 'Root' or b.startswith('Grip'): continue
        q = np.array([T.get(b, r.rest[b]).as_quat() for T, _ in F])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(b, 'rotation')] = q
    tk = [X.get('tuck', lambda t: {})(t) for t in ts]; up = r.bind['Pelvis'].inv().apply([0, 1, 0])
    for k in range(8): ch[(f'Skirt{k}', 'translation')] = BASE[f'Skirt{k}'] + np.outer([d.get(k, 0) for d in tk], up)
    ch[('Root', 'translation')] = np.array([q[1] for q in F]); return X, ts, F, A, {k: thin(ts, q) for k, q in ch.items()}
def thin(ts, q, tol=8e-4):          # only the moments a straight line between its neighbours would miss
    keep = {0, len(ts) - 1}; todo = [(0, len(ts) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        u = ((ts[a:b + 1] - ts[a]) / (ts[b] - ts[a]))[:, None]; e = np.abs(q[a:b + 1] - (q[a] + (q[b] - q[a]) * u)).max(1); i = int(e.argmax())
        if e[i] > tol: keep.add(a + i); todo += [(a, a + i), (a + i, b)]
    k = sorted(keep); return ts[k], q[k]

# ---- the checks: against the garden's own stones, timber and soil, all the way through
HANDS = {k: np.flatnonzero(G.HAND[k])[::5] for k in FOOT}; CLOTH = np.flatnonzero(G.SK & G.keep)[::3]
def check(name, X, ts, F):
    G.MISS.clear(); G.NOW = 'held'; [frame(X, t) for t in ts[::6]]; short = max(G.MISS.get('held', [0])); G.MISS.clear(); pm = meshes().get(prop_ := (X.get('prop') or ('',))[0]); pv = None if pm is None else pm[0][::max(1, len(pm[0]) // 900)]
    s = X['spot']; out = {}; note = lambda k, x: out.setdefault(k, []).append(x); step = 3; prop = X.get('prop'); held = []
    lift({}); base = G.through(r.pose())
    for i in range(0, len(F), step):
        T, root = F[i]; lift(X.get('tuck', lambda t: {})(ts[i])); W = r.pose(T, root); q = lambda idx: r.move(G.BV[idx], G.BJ[idx], G.BW[idx], W); lv = r.move(*[P['Legs'][j] for j in (0, 2, 3)], W); note('trousers through apron', (G.through(W) & ~base).sum())
        if s:
            note('leg into stone', max(0, (s(lv) - lv[:, 1]).max())); c = q(CLOTH); note('apron into stone', max(0, np.percentile(s(c) - c[:, 1], 98)))
            for k in FOOT: h = q(HANDS[k]); note('hand' + k + ' into bed', max(0, (s(h) - h[:, 1]).max()))
        for k in FOOT: note('hand' + k + ' into body', G.buried(W, G.HAND[k])[0])
        if prop: M = W['Grip.R']; p, d = prop[1](ts[i]); PQ = d if isinstance(d, Rot) else between([0, 1, 0], d); C = {'Trowel': TROWEL, 'Can': CAN, 'Tray': TRAY}[prop[0]]; pw = PQ.apply(pv * C['scale'] - C.get('hold', 0)) + p; sc = G.rs.EmbreeScene(); G.TriangleMesh(sc, r.move(G.BV, G.BJ, G.BW, W)[G.TF].astype(np.float32)); note(prop[0] + ' into apron, share', G.crossings(sc, pw).mean()); held.append(M[:3, :3].T @ (np.asarray(p) - M[:3, 3]))
    print(f'{name:9s} {ts[-1]:.1f}s', '; '.join(f'{k} {max(v):.3f}@{ts[step * int(np.argmax(v))]:.1f}' for k, v in out.items()), f'| reach short by {short:.3f}', '| hand slips on prop', None if not prop else np.ptp(np.array([h for h, t in zip(held, ts[::step]) if name == 'Dig' or 1.05 < t < (7.05 if name == 'Water' else 6.45)]), 0).max().round(4), flush=True)
def picture(name, X, ts, F, folder, n=8):
    import cv2; from peek import peek; row = []; bed = (X['spot'].v, X['spot'].f) if X['spot'] else (np.zeros((0, 3)), np.zeros((0, 3), int)); H = P['Head']; props = meshes()
    for view, box in (((-62, 8), (-.6, 1.5, -.15, 1.95)), ((38, 14), (-1.4, .7, -.35, 1.75))):
        line = []
        for t in np.linspace(0, X['secs'], n):
            i = min(len(F) - 1, int(round(t * FPS))); T, root = F[i]; lift(X.get('tuck', lambda t: {})(ts[i])); W = r.pose(T, root); vs, fs, cs, k = [], [], [], 0; parts = [(r.move(v, j, w, W), f, c) for (v, f, j, w), c in ((P['Head'], (120, 140, 200)), (P['Body'], (80, 170, 235)), (P['Legs'], (90, 110, 140)))] + [(*bed, (150, 170, 150))]
            if X.get('prop'): pv, pf = props[X['prop'][0]]; p, d = X['prop'][1](ts[i]); C = {'Trowel': TROWEL, 'Can': CAN, 'Tray': TRAY}[X['prop'][0]]; q = between([0, 1, 0], d) if not isinstance(d, Rot) else d; parts.append((q.apply(pv * C['scale'] - C.get('hold', 0)) + p, pf, (60, 90, 190)))
            for v, f, c in parts: vs.append(v); fs.append(f + k); cs.append(np.tile(np.array(c, float), (len(f), 1))); k += len(v)
            im = peek(np.vstack(vs), np.vstack(fs), view, box, 300, np.vstack(cs), grid=0); cv2.putText(im, f'{ts[i]:.1f}', (6, 18), 0, .5, (0, 0, 0)); line.append(im)
        row.append(np.hstack(line))
    os.makedirs(folder, exist_ok=True); cv2.imwrite(f'{folder}/{name}.png', np.vstack(row))
def meshes():
    out = {}
    for n, p in (('Trowel', 'assets/gardener/props/CH-17-trowel-r01.glb'), ('Can', 'assets/gardener/meshy/01a2a3a0-7a9f/model.glb'), ('Tray', 'assets/gardener/meshy/01a2a3ad-c104/model.glb')): g = trimesh.load(p, force='mesh', process=False); v = np.array(g.vertices); out[n] = (v, np.array(g.faces))
    return out
def lap():          # the lap is wherever the cloth ended up
    X = rest_loop(); A = swung(('Rest', 0)); T, root = frame(X, 0, np.maximum(A, .5 * np.maximum(np.roll(A, 1), np.roll(A, -1)))); q = r.move(G.BV, G.BJ, G.BW, r.pose(T, root)); a = q[G.SK & G.keep & (np.abs(q[:, 0]) < .13) & (np.abs(q[:, 2] - .36 - RZ) < .05)]; LAPY[0] = float(np.percentile(a[:, 1], 97) + .042)
def settle():          # low enough that the knees press into the moss and no lower
    global KS
    T, root = kneel(0, False); v = r.move(*[P['Legs'][i] for i in (0, 2, 3)], r.pose(T, root)); fr = v[v[:, 2] > KZ - .06]; KS += float((K(fr) - fr[:, 1]).max()) - .022
settle(); lap()
if __name__ == '__main__':
    todo = [n for n in (ONLY.split(',') if ONLY else TAKES)]; print('moss', round(KS, 3), 'seat', round(RS, 3), 'lap', round(LAPY[0], 3), 'can', round(CY, 3), 'tray', round(TY, 3)); made = {}
    with mp.Pool(4) as pool:
        for n in todo:
            X, ts, F, A, ch = film(n, pool); check(n, X, ts, F); made[n] = ch
            if os.environ.get('PICTURE'): picture(n, X, ts, F, os.environ['PICTURE'])
    if not ONLY: import add_clips; lift({}); add_clips.write(made, r, props())
