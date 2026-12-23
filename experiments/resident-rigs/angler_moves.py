"""The Angler's movements, worked out frame by frame so feet stay planted and hands stay on what they touch.
  python3 experiments/resident-rigs/angler_moves.py          fits the bones, makes the clips, checks every contact, writes the rigged file
Shared five: Idle, Walk, Greeting, Sit, Jog, with the coat, ribbons and a softer seat added. Their own: Fish, Lift, MakeRoom, Brim, Button.
Timing follows CH-01's motion study. The bench is the dock's: top at .31, front edge .02 behind their heels' mark. Left and right are the Angler's own."""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig, move; from rig import unit, between, S; from scipy.spatial.transform import Rotation as Rot
C = json.load(open('experiments/resident-rigs/angler.json')); r, P = rig.fit(C, log=lambda *a: 0); m = move.Mover(r, P, C); m.learn(); FPS = 24; X = move.X
TOP, SEAT = .31, .15; GRIP = .17; KNIT = (.716, .878, .105); FLAT = (.75, .912, .10); ends = {n: max(k[-1] for k, _ in c.values()) for n, c in r.clips.items()}
ease = lambda t, a, b: float(S(t, a, b)); bump = lambda t, a, b, c, d: ease(t, a, b) * (1 - ease(t, c, d))
turn = lambda x=0, y=0, z=0: Rot.from_euler('yxz', [y, x, z], degrees=True)          # x: nod forward, y: look to their left, z: tip to their right shoulder... seen from the front, anticlockwise
SEATED, SROOT = r.at('Sit', ends['Sit']); SEATED = dict(SEATED); FEET = {k: r.pose(SEATED, SROOT)['Foot' + k][:3, 3] * [1, 0, 1] + [0, r.J['Foot.L'][1], 0] for k in ('.L', '.R')}

def body(T, spine=None, head=None):
    if spine is not None: T['Spine'] = m.turned('Spine', spine)
    if head is not None: T['Head'] = m.turned('Head', head)
    return T
def seat(T, root, soft):          # how far the bench has pushed up into the trousers, 0 to 1; returns the bones that slide
    W = r.pose(T, root); return {n: W[r.parent[n]][:3, :3].T @ [0, a * soft, 0] for n, a in (('SeatLeg.L', .13), ('SeatLeg.R', .13), ('SeatHip', .11))}

coat = {}          # how the coat hangs once they're sitting, found once and reused
def sitting(side=0., spine=None, head=None, feet=None):
    T = dict(SEATED); root = SROOT + [side, 0, 0]; body(T, spine, head); F = feet or {k: (FEET[k] + [side, 0, 0], 0) for k in FEET}; m.step(T, root, F); return T, root
def hands(T, root, side, rod=None, left='lap', plant=None):
    if rod is not None: at, along = rod; m.hold(T, '.R', .95, 1.); e = m.reach(T, root, '.R', at, along=along, palm=(.6, -.55, .3), local=KNIT, grip=.9); m.hold(T, '.R', .9, 1.)
    if left == 'lap': m.reach(T, root, '.L', np.array([side, 0, 0]) + LAP, palm=(0, -1, -.25), local=(.75, .915, .10), grip=.18)
def slide(T, root, soft): r.shift = seat(T, root, soft); return r.shift

# ---- the frames of each clip: a function of time giving turns, root, softness of the seat, and which contacts must hold
ROD = lambda side, lift=0.: (np.array([side - .19, .69 + .03 * lift, .26 - .015 * lift]), unit([-.20, np.sin(np.radians(38 + 20 * lift)), np.cos(np.radians(38 + 20 * lift))]))
def fish(t, n=6.):
    b = np.sin(2 * np.pi * t / 3); T, root = sitting(0, turn(-5 + .8 * b), turn(4 - .7 * b + 1.2 * np.sin(2 * np.pi * t / n), 3 * np.sin(2 * np.pi * t / n))); hands(T, root, 0, ROD(0, .03 * b)); return T, root, 1, ('rod', 'lap')
def lift(t):
    a = bump(t, .15, .65, 1.35, 2.1); T, root = sitting(0, turn(-5 - 5 * a), turn(4 - 6 * a)); hands(T, root, 0, ROD(0, a)); return T, root, 1, ('rod', 'lap')
STEP = .17          # measured from the making-room clip: two scoots, .34 in all
def room(t):          # hand flat, then twice: right foot out, body after it, left foot closes. Then they look at the place they've made
    s0, s1 = 1.0, 2.1; go = [ease(t, s + .28, s + .82) for s in (s0, s1)]; side = -STEP * sum(go); feet = {}
    for k, a, b in (('.R', 0., .42), ('.L', .55, .97)):
        q = [np.clip((t - s - a) / (b - a), 0, 1) for s in (s0, s1)]; x = -STEP * sum(float(S(u, 0, 1)) for u in q); up = sum(np.sin(np.pi * u) ** 2 for u in q); feet[k] = (FEET[k] + [x, .034 * up, .02 * up], 6 * up)
    down = bump(t, .35, .85, 99, 100); gone = STEP * (sum(go) - ease(t, s1 - .16, s1 + .06)); lean = down * (13 + 55 * gone); push = sum(bump(t, s + .2, s + .5, s + .6, s + .9) for s in (s0, s1)); look = ease(t, .1, .6) * (1 - .55 * bump(t, .9, 1.2, 2.9, 3.2)) * (1 - .4 * ease(t, 4.3, 4.8))
    T, root = sitting(side, turn(-5 + 2 * push, 0, -lean + 5 * push), turn(4 + 4 * look, 24 * look, .5 * lean - 5 * look), feet); root = root + [0, .012 * push, 0]; m.step(T, root, feet)
    m.reach(T, root, '.R', *[ROD(side, .1)[0]], along=ROD(side, .1)[1], palm=(.6, -.55, .3), local=KNIT, grip=.9); m.hold(T, '.R', .9, 1.)
    lap = LAP; mark = lambda s: np.array([s + .45, TOP + .004, -.10]); moved = ease(t, s1 - .16, s1 + .06); hop = np.sin(np.pi * np.clip((t - s1 + .16) / .22, 0, 1)); spot = mark(-STEP * moved); at = lap + (spot - lap) * down + [0, .07 * np.sin(np.pi * down) + .03 * hop, 0]
    e = m.reach(T, root, '.L', at, palm=(0, -1, -.25 * (1 - down)), local=(.75, .915 - .003 * down, .10), grip=.18 * (1 - down)); return T, root, 1, ('rod',) + (('bench',) if down > .999 and hop < 1e-6 else ())
def brim(t):
    a = bump(t, .1, .7, 1.45, 2.1); T, root = r.at('Idle', 0); T = dict(T); arms_in(T, 'Idle', 0); body(T, turn(2 * a), turn(7 * a, 0, -3 * a)); H = r.pose(T, root); Hd = H['Head'] @ np.linalg.inv(rig.Rig.mat(r.bind['Head'], r.J['Head'])); on = Hd[:3, :3] @ [-.475, 1.40, .22] + Hd[:3, 3]
    U = {k + '.R': T[k + '.R'] for k in ('UpperArm', 'Forearm', 'Hand')}; m.reach(T, root, '.R', on, palm=(.85, .25, -.3), local=(.80, .92, .10), elbow=(1, -.35, .25), grip=.45)
    for n, q in U.items(): T[n] = q * Rot.from_rotvec((q.inv() * T[n]).as_rotvec() * a)
    m.hold(T, '.R', .15 + .30 * a); return T, root, 0, (('brim',) if a > .999 else ())
def button(t, n=2.4):          # both hands at the upper button, small worrying movements, head bowed
    b, c = np.sin(2 * np.pi * t / n), np.sin(4 * np.pi * t / n + .6); T, root = sitting(0, turn(2), turn(15 + b, 3)); W = r.pose(T, root)['Spine'] @ np.linalg.inv(rig.Rig.mat(r.bind['Spine'], r.J['Spine'])); q = W[:3, :3] @ BUTTON + W[:3, 3]
    m.reach(T, root, '.L', q + [.055 + .008 * b, -.012 + .008 * c, .035], palm=(-.55, -.45, -.7), local=(.80, .925, .13), grip=.6 + .1 * c); m.reach(T, root, '.R', q + [-.055 - .010 * c, .004 - .010 * b, .035], palm=(.55, -.45, -.7), local=(.80, .925, .13), grip=.6 - .1 * b); return T, root, 1, ('button',)
g = trimesh.load(C['source'], process=False).geometry['Cardigan']; q = np.array(g.vertices) + [0, C['raise'], 0]; near = q[(abs(q[:, 0] - .147) < .03) & (abs(q[:, 1] - .84) < .03)]; BUTTON = np.array([.147, .84, near[:, 2].max()]); print('upper button at', BUTTON.round(3))

# ---- ribbons: a damped swing from the hat, in gravity and the air they walk through
def ribbons(frames, loop, wind=0.):
    n = len(frames); out = [dict() for _ in frames]; sub = 10; dt = 1 / FPS / sub
    for k in ('.L', '.R'):
        s = 1 if k == '.L' else -1; IH = np.linalg.inv(rig.Rig.mat(r.bind['Head'], r.J['Head'])); H = [r.pose(T, root)['Head'] @ IH for T, root in frames]; anchor = np.array([(h @ np.r_[r.J['Ribbon' + k], 1])[:3] for h in H]); d = np.array([0, -1., 0]); w = np.zeros(3); L = .22
        for turnn in range(4 if loop else 1):
            for i in range(n):
                p, a, b = (anchor[(i + o) % n] if loop else anchor[np.clip(i + o, 0, n - 1)] for o in (-1, 0, 1)); acc = (p - 2 * a + b) * FPS ** 2; back = H[i][:3, :3] @ [0, 0, -1.]
                for _ in range(sub): force = np.array([0, -5., 0]) - acc * .35 + back * wind; w += (np.cross(d, force) / L - 7. * w) * dt; d = unit(d + np.cross(w, d) * dt)
                f = -(d @ back); 
                if f > .02: d = unit(d + back * (f - .02)); w *= .5          # the curls and the brim are in the way
                Hq = Rot.from_matrix(H[i][:3, :3]); yaw = Rot.from_euler('y', np.arctan2(-back[0], -back[2])); Q = between([0, -1, 0], d) * yaw; out[i]['Ribbon' + k] = (Hq * r.bind['Head']).inv() * Q * r.bind['Head']
    return out

SPLAY = .7
def splay(T, root, k):          # how much further out to the side the thigh points than when they simply sit, in degrees: the coat's side goes with it
    out = lambda W: np.degrees(np.arctan2((W['Shin' + k][0, 3] - W['Thigh' + k][0, 3]) * (1 if k == '.L' else -1), np.linalg.norm(W['Shin' + k][1:3, 3] - W['Thigh' + k][1:3, 3]))); return max(0., out(r.pose(T, root)) - out(r.pose(SEATED, SROOT))) * (1 if k == '.L' else -1)
def rise(T, root, k):          # how much higher the thigh is raised than when they simply sit: the front of the coat rides up on it
    up = lambda W: np.degrees(np.arctan2(W['Shin' + k][1, 3] - W['Thigh' + k][1, 3], np.linalg.norm(W['Shin' + k][[0, 2], 3] - W['Thigh' + k][[0, 2], 3]))); return max(0., up(r.pose(T, root)) - up(r.pose(SEATED, SROOT)))
SLIDERS = ('SeatLeg.L', 'SeatLeg.R', 'SeatHip')
def film(name, f, secs, loop, wind=0.):
    global NOW; NOW = name
    n = int(round(secs * FPS)); ts = np.arange(n + 1) / FPS; F = [f(t) for t in ts[:-1] if loop] if loop else [f(t) for t in ts]
    for T, root, soft, *_ in F:
        for k in ('.L', '.R'):
            if 'Fingers' + k not in T: m.hold(T, k, .18)
        m.drape(T)
        if soft:
            lean = Rot.from_matrix(r.pose(T, root)['Spine'][:3, :3])
            for b, q in coat.items():
                q = lean.inv() * turn(z=splay(T, root, b[-2:]) * SPLAY) * turn(x=0 if b.startswith('CoatBack') else -rise(T, root, b[-2:])) * q; T[b] = m.r.rest[b] * Rot.from_rotvec((m.r.rest[b].inv() * T.get(b, m.r.rest[b])).as_rotvec() * (1 - soft) + (m.r.rest[b].inv() * q).as_rotvec() * soft)
    for (T, *_), R in zip(F, ribbons([(q[0], q[1]) for q in F], loop, wind)): T.update(R)
    if loop: F.append(F[0])
    ch = {}; frames = []
    for T, root, soft, *c in F: frames.append((T, root, seat(T, root, soft), c[0] if c else ()))
    for b in r.names:
        if b in ('Root', 'Grip.L', 'Grip.R'): continue
        q = np.array([T.get(b, r.rest[b]).as_quat() for T, *_ in frames])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(b, 'rotation')] = (ts, q)
    ch[('Root', 'translation')] = (ts, np.array([root for _, root, *_ in frames]))
    for b in SLIDERS: ch[(b, 'translation')] = (ts, np.array([r.T[b] + s[b] for _, _, s, _ in frames]))
    films[name] = frames; clips[name] = ch
def world(fr):          # every bone, seat included
    T, root, s, _ = fr; keep = {b: r.T[b] for b in SLIDERS}
    for b in SLIDERS: r.T[b] = keep[b] + s[b]
    W = r.pose(T, root); r.T.update(keep); return W

films, clips = {}, {}; MISS = {}; plain = m.reach
def noted(*a, **k): e = plain(*a, **k); MISS.setdefault(NOW, []).append(e[1]); return e
m.reach = noted; NOW = ''
T, root = sitting(0, turn(-5), turn(4)); s = seat(T, root, 1); keep = {b: r.T[b] for b in SLIDERS}; r.T.update({b: keep[b] + s[b] for b in SLIDERS}); m.settle(T, root, ('CoatFront', 'CoatBack')); r.T.update(keep); HANG = Rot.from_matrix(r.pose(T, root)['Spine'][:3, :3]); coat.update({b: HANG * T.get(b, r.rest[b]) for b in r.names if b.startswith('Coat')})          # as directions in the world: the cloth lies on the legs, so it doesn't tip when they lean
W = r.pose(T, root); up = np.vstack([r.move(*[P[k][i] for i in (0, 2, 3)], W)[np.where(np.isin(P[k][2], [r.id[b] for b in on]), P[k][3], 0).sum(1) > .5] for k, on in (('Cardigan', ['CoatFront.L']), ('Body', ['Thigh.L', 'Shin.L']))]); up = up[(abs(up[:, 0] - .19) < .05) & (abs(up[:, 2] - .15) < .05)]; LAP = np.array([.19, np.percentile(up[:, 1], 97), .15]); print('lap at', LAP.round(3))
ARMS = 13
def arms_in(T, name, t):
    a = {'Sit': 1 - np.clip(r.at('Sit', t)[1][1] / SROOT[1], 0, 1), 'Jog': .4}.get(name, 1.)
    for k, s in (('.L', -1), ('.R', 1)):
        keep = 1.
        if name == 'Greeting': W = r.pose(T); keep = 1 - ease(W['Hand' + k][1, 3], .72, .95)          # not the arm that's waving
        G = Rot.from_matrix(r.pose(T)['Spine'][:3, :3]); T['UpperArm' + k] = G.inv() * turn(z=s * ARMS * a * keep) * G * T['UpperArm' + k]
    return T
def shared(name):
    def f(t): T, root = r.at(name, t); T = arms_in(dict(T), name, t); return T, root, (float(np.clip(root[1] / SROOT[1], 0, 1)) if name == 'Sit' else 0), ()
    return f
for n, loop, wind in (('Idle', True, 0), ('Walk', True, 1.1), ('Greeting', False, 0), ('Sit', False, 0), ('Jog', True, 2.4)):
    if n in os.environ.get('ONLY', n): film(n, shared(n), ends[n], loop, wind)
for q in (('Fish', fish, 6, True), ('Lift', lift, 2.75, False), ('MakeRoom', room, 5.0, False), ('Brim', brim, 2.25, False), ('Button', button, 2.4, True)):
    if q[0] in os.environ.get('ONLY', q[0]): film(*q)

# ---- the checks
HANDS = {k: np.where(np.isin(P['Body'][2], [r.id[n + k] for n in ('Hand', 'Fingers', 'Thumb')]), P['Body'][3], 0).sum(1) > .6 for k in ('.L', '.R')}; v, f, j, w = P['Body']; rod = trimesh.load('assets/angler/props/CH-01-rod-and-line-r01.glb').geometry['Rod'].vertices
def grip_gap(W, q):
    G = W['Grip.R']; ax = G[:3, :3] @ r.bind['Grip.R'].as_matrix().T @ [0, 0, 1.]; d = q[HANDS['.R']] - G[:3, 3]; t = d @ ax; rad = np.linalg.norm(d - np.outer(t, ax), axis=1); on = np.abs(t) < .05; return (rad[on] - np.interp(t[on] + GRIP, *RADIUS)).min()
hs = np.linspace(.02, .5, 25); RADIUS = hs, np.array([np.median(np.hypot(*(rod[abs(rod[:, 1] - h) < .02][:, [0, 2]].T))) for h in hs])
hat = trimesh.Trimesh(*P['Head'][:2], process=False)
def check(name):
    R = {}; prev = None
    for fr in films[name][::2]:
        W = world(fr); q = r.move(v, j, w, W)
        if 'rod' in fr[3]: R.setdefault('rod to hand', []).append(grip_gap(W, q))
        if 'bench' in fr[3]: b = q[HANDS['.L']]; R.setdefault('hand to bench', []).append(np.sort(b[:, 1])[30] - TOP)
        if name not in ('Walk', 'Jog'): R.setdefault('lowest shoe', []).append(q[:, 1].min())
        cv, cf, cj, cw = P['Cardigan']; low = (cv[:, 1] < .66) & (abs(cv[:, 0]) < .42); low = np.flatnonzero(low)[::7]; R.setdefault('coat under trousers', []).append(m.inside(W, r.move(cv[low], cj[low], cw[low], W), 0.).mean())
    print(f'{name:9s}', '; '.join(f'{k} {min(x):+.3f} to {max(x):+.3f}' for k, x in R.items()), f'; reach short by {max(MISS[name]):.3f}' if MISS.get(name) else ''); return R
if __name__ == '__main__':
    for n in films: check(n)
    import angler_colours as K; Q = K.parts(P); r.clips = clips; rig.write(r, Q, C['out'], {'holds': {'Grip.R': {'prop': 'CH-01-rod-and-line-r01', 'from the butt': GRIP}}}, K.paint(P, Q)); print('wrote', C['out'], os.path.getsize(C['out']) >> 20, 'MB', len(r.names), 'bones', list(clips))
