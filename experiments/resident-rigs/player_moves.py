"""The player's own movements on top of the shared five: getting down on their knees, and patting a seed in (LM-01 supplement, "Planting by moonlight").
  python3 experiments/resident-rigs/player_moves.py          fits the bones, makes the clips, measures them and writes the rigged file"""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, rig, move; from rig import between, S; from scipy.spatial.transform import Rotation as Rot
C = json.load(open('experiments/resident-rigs/player.json')); r, P = rig.fit(C, log=lambda *a: 0)
def shoes():          # a shoe doesn't bend: all of it goes with the foot, and none of the trousers do
    v, f, j, w = P['Legs']; X = np.zeros((len(v), len(r.names))); np.add.at(X, (np.arange(len(v))[:, None], j), w); shoe = v[:, 1] < .168
    for k, on in (('.L', v[:, 0] > 0), ('.R', v[:, 0] < 0)): a, b = r.id['Foot' + k], r.id['Shin' + k]; X[~shoe, b] += X[~shoe, a]; X[~shoe, a] = 0; q = shoe & on; X[q] = 0; X[q, a] = 1
    A = rig.adjacency(f, len(v)); X[~shoe] = (.5 * X + .5 * (A @ X))[~shoe]; P['Legs'] = (v, f, *rig.four(X))
shoes(); m = move.Mover(r, {'Body': P['Legs']}, C)
turn = lambda x=0, y=0, z=0: Rot.from_euler('yxz', [y, x, z], degrees=True); ease = lambda t, a, b: float(S(t, a, b)); mix = lambda a, b, u: a + (b - a) * u
LP = (-.1, -.25, -1); PALM, TIPS = (.715, .885, .02), (.815, .92, .02); REST = {k: r.J['Foot' + k].copy() for k in ('.L', '.R')}; FPS = 24
# They kneel up on the mossy stones, hard against the rim, because the soil is a third of a metre off the grass and their arms are short. The garden is in metres, they are 1.9 units drawn 1.7 m tall
K, AT, STEP = 1.7 / 1.9, 1.92, .30; place = lambda x, r, y: np.array([x, (y - STEP) / K, (AT - r) / K])          # how far from the garden's middle they kneel, and how high the stones are there
DOWN, SOIL, RIM = -.2, place(-.03, 1.53, .345), place(.27, 1.70, .41)          # how low they kneel; where the right hand pats; where the left one leans on the wooden rim
PV, SP, HD, TH, SH, YAW = 36, 37, -26, 4, 88, 15          # turns forward: hips, back, head, thighs, shins; and how far the right shoulder comes round
def kneeling(pat=0., b=0., look=0.):
    T, _ = r.at('Idle', 0); T = dict(T); root = np.array([0, DOWN, 0.]); T['Pelvis'] = m.turned('Pelvis', turn(PV, YAW * .3)); T['Spine'] = m.turned('Spine', turn(SP + b, YAW)); T['Head'] = m.turned('Head', turn(HD - b, look - YAW * .7)); H = Rot.from_matrix(r.pose(T, root)['Pelvis'][:3, :3])
    for k, s in (('.L', 1), ('.R', -1)):
        a, c, d = (r.J[n + k] for n in ('Thigh', 'Shin', 'Foot')); B = [turn(TH, 0, s * 5) * between(c - a, [0, -1, 0]) * r.bind['Thigh' + k], turn(SH, 0, s * 2) * between(d - c, [0, -1, 0]) * r.bind['Shin' + k], turn(128) * r.bind['Foot' + k]]; T['Thigh' + k] = H.inv() * B[0]; T['Shin' + k] = B[0].inv() * B[1]; T['Foot' + k] = B[1].inv() * B[2]
    miss = [m.reach(T, root, '.R', SOIL + [0, pat, 0], palm=(.1, -.55, -.8), local=TIPS, grip=.1, elbow=(1, .1, -.5)), m.reach(T, root, '.L', RIM, palm=LP, local=TIPS, grip=.1, elbow=(1, .1, -.5))]
    return T, root, miss
def low(T, root, piece='Legs'): return r.move(*[P[piece][i] for i in (0, 2, 3)], r.pose(T, root))[:, 1].min()
DOWN -= low(*kneeling()[:2]) + .006
def patting(t, n=2.4):          # two soft presses, then a rest with the hand on the soil
    u = t % n; lift = sum(np.sin(np.pi * np.clip((u - a) / .5, 0, 1)) ** 2 for a in (.15, .75)); return kneeling(.075 * lift, .8 * np.sin(2 * np.pi * u / n))
LONG = 1.5
def going(t):          # from standing to there. A crouch with both feet planted, then the knees come to the ground, then the lean, then the hand
    A, a = r.at('Idle', 0); B, b, miss = kneeling(); T = {}
    for n in r.names:
        q0, q1 = A.get(n, r.rest[n]), B.get(n, r.rest[n]); part = n.split('.')[0]; u = ease(t, .45, 1.3) if part in ('Spine', 'Head') else ease(t, .6, LONG) if part in ('UpperArm', 'Forearm', 'Hand', 'Fingers', 'Thumb') else ease(t, 0, 1.05)
        T[n] = q0 * Rot.from_rotvec((q0.inv() * q1).as_rotvec() * u)
    a = np.asarray(a); W0, W1 = r.pose(A, a), r.pose(B, b); d = ease(t, 0, 1.1); back = ease(t, .4, 1.1); root = a + (b - a) * d; root[2] = mix(a[2], b[2], ease(t, .3, 1.1)) - .05 * np.sin(np.pi * ease(t, 0, .8)); feet = {}
    for k in ('.L', '.R'): p, q = W0['Foot' + k][:3, 3], W1['Foot' + k][:3, 3]; feet[k] = (mix(p, q, back), -128 * ease(t, .4, 1.0))
    m.step(T, root, feet); u = ease(t, .9, 1.15)
    for n in ('Thigh.L', 'Shin.L', 'Foot.L', 'Thigh.R', 'Shin.R', 'Foot.R'): q1 = B[n]; T[n] = T[n] * Rot.from_rotvec((T[n].inv() * q1).as_rotvec() * u)
    root = root - [0, low(T, root) + .006 * back, 0]; return T, root, miss
def film(fn, secs, fps=FPS):
    ts = np.linspace(0, secs, int(round(secs * fps)) + 1); F = [fn(t) for t in ts]; ch = {('Root', 'translation'): (ts, np.array([f[1] for f in F]))}
    for n in r.names:
        q = np.array([f[0].get(n, r.rest[n]).as_quat() for f in F])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(n, 'rotation')] = (ts, q)
    return ch, F
if __name__ == '__main__':
    for name, fn, secs in (('KneelDown', going, LONG), ('Plant', patting, 2.4)):
        r.clips[name], F = film(fn, secs); lows = [low(*f[:2]) for f in F]; print(name, len(F), 'moments | lowest cloth', round(min(lows), 3), 'to', round(max(lows), 3), '| hand misses the soil by at most', round(max(float(f[2][0][1]) for f in F), 4), '| the other the rim by', round(max(float(f[2][1][1]) for f in F), 4))
    a, b = going(LONG), patting(0); print('they meet within', round(max(np.degrees((a[0].get(n, r.rest[n]).inv() * b[0].get(n, r.rest[n])).magnitude()) for n in r.names), 2), 'degrees')
    import player_colours as K; Q = K.parts(P, r.id)
    rig.write(r, Q, C['out'], {'plants': {'from': AT, 'step': STEP, 'hand': SOIL.round(4).tolist()}}, K.paint(P, Q)); print('wrote', C['out'], os.path.getsize(C['out']) >> 10, 'KB', len(r.names), 'bones', list(r.clips))
