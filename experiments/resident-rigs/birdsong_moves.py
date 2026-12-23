"""Mrs. Birdsong's movements, worked out frame by frame so her boots stay planted and her hands stay on what they touch.
  python3 experiments/resident-rigs/birdsong_moves.py          fits the bones, makes the clips, checks every contact, writes the rigged file and the held poses
Shared five: Idle, Walk, Greeting, Sit, Jog. Sit is refitted: her back in her own chair and both boots flat, as on CH-02. Her own: Knit, Read, Scope, Hat.
Three poses are held on top of any clip by the game: point (the raised finger), mend (both hands at the cuff) and push (one finger to her glasses).
Timing follows CH-02's motion study. The chair is the hill's: seat top .305 high, its front edge .17 behind her heels' mark so her calves hang in front of it, its back .55 behind. The telescope is the hill's too. Left and right are hers."""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig, move; from rig import unit, between, S; from scipy.spatial.transform import Rotation as Rot
C = json.load(open('experiments/resident-rigs/birdsong.json')); r, P = rig.fit(C, log=lambda *a: 0); m = move.Mover(r, P, C); FPS = 24; ends = {n: max(k[-1] for k, _ in c.values()) for n, c in r.clips.items()}
SEAT, FRONT, BACK = .305, -.17, -.55; HANDSPOT = (.790, .876, -.005); FLAT = (.82, .888, -.01)          # where a held thing lies in her closed hand, and the middle of her open palm
ease = lambda t, a, b: float(S(t, a, b)); bump = lambda t, a, b, c, d: ease(t, a, b) * (1 - ease(t, c, d))
turn = lambda x=0, y=0, z=0: Rot.from_euler('yxz', [y, x, z], degrees=True)          # x: nod forward, y: look to her left, z: anticlockwise seen from in front
SLIDERS = ('SeatLeg.L', 'SeatLeg.R', 'SeatHip', 'Shin.L', 'Shin.R', 'Forearm.L', 'Forearm.R', 'Hand.L', 'Hand.R')          # every clip sets all of these, so none is left where the last clip put it
class slid:          # the bones slid along for a moment
    def __init__(s, off): s.off = off
    def __enter__(s): s.keep = {b: r.T[b] for b in s.off}; r.T.update({b: r.T[b] + np.asarray(o, float) for b, o in s.off.items()})
    def __exit__(s, *a): r.T.update(s.keep)

# ---- legs and seat
FEET = {k: r.J['Foot' + k].copy() for k in ('.L', '.R')}; ROOT = np.array([0, -.030, -.195]); LONG = .062          # sitting, her thighs reach a little further forward, as they're drawn
def legs(T, root, feet=None, give=0.):
    W = r.pose(T, root); e0 = np.array([0, .25, 1.])
    for k, at in (feet or FEET).items():
        A = W['Thigh' + k][:3, 3]; a, b, c = (r.J[q + k] for q in ('Thigh', 'Shin', 'Foot')); l1, l2 = np.linalg.norm(b - a) + give, np.linalg.norm(c - b); d = at - A; D = np.clip(np.linalg.norm(d), .02, (l1 + l2) * .999); u = unit(d); e = unit(e0 - u * (e0 @ u)); h = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); E = A + u * l1 * h + e * l1 * np.sqrt(1 - h * h); F = A + u * D
        B1, B2, B3 = between(b - a, E - A) * r.bind['Thigh' + k], between(c - b, F - E) * r.bind['Shin' + k], r.bind['Foot' + k]; Q = Rot.from_matrix(W['Pelvis'][:3, :3]); T['Thigh' + k] = Q.inv() * B1; T['Shin' + k] = B1.inv() * B2; T['Foot' + k] = B2.inv() * B3
    return {'Shin.L': [0, give, 0], 'Shin.R': [0, give, 0]}
def seat(T, root, soft):          # the chair pushes up into the trousers
    W = r.pose(T, root); return {n: W[r.parent[n]][:3, :3].T @ [0, a * soft, 0] for n, a in (('SeatLeg.L', .115), ('SeatLeg.R', .115), ('SeatHip', .080))}
def body(T, spine=None, head=None):
    if spine is not None: T['Spine'] = m.turned('Spine', spine)
    if head is not None: T['Head'] = m.turned('Head', head)
SEATED = dict(r.at('Sit', ends['Sit'])[0])
def sitting(spine=None, head=None): T = dict(SEATED); body(T, spine or turn(-3), head or turn(3)); s = legs(T, ROOT, give=LONG); s.update(seat(T, ROOT, 1)); return T, ROOT.copy(), s
SPINE = lambda T, root: (lambda W: (W[:3, :3], W[:3, 3]))(r.pose(T, root)['Spine'] @ np.linalg.inv(rig.Rig.mat(r.bind['Spine'], r.J['Spine'])))
HEAD = lambda T, root: (lambda W: (W[:3, :3], W[:3, 3]))(r.pose(T, root)['Head'] @ np.linalg.inv(rig.Rig.mat(r.bind['Head'], r.J['Head'])))
MISS = {}; NOW = ''
def reach(T, root, k, *a, give=0., **q):          # give: how much further her sleeve stretches in this moment, shared between upper arm and forearm
    s = {}; J0 = {b: r.J[b + k].copy() for b in ('Forearm', 'Hand')}
    if give: d1, d2 = unit(r.J['Forearm' + k] - r.J['UpperArm' + k]), unit(r.J['Hand' + k] - r.J['Forearm' + k]); s = {'Forearm' + k: [0, give / 2, 0], 'Hand' + k: [0, give / 2, 0]}; local = np.array(q.get('local', (.745, .905, .10))) + np.array([abs(d1[0] + d2[0]), d1[1] + d2[1], d1[2] + d2[2]]) * give / 2; q['local'] = local; r.J['Forearm' + k] = J0['Forearm'] + d1 * give / 2; r.J['Hand' + k] = J0['Hand'] + (d1 + d2) * give / 2
    e = m.reach(T, root, k, *a, **q); r.J.update({b + k: p for b, p in J0.items()}); MISS.setdefault(NOW, []).append(e[1]); return s

# ---- what she holds, measured from the middle of her two hands' work: x to her left, y up, z away from her
KNIT = np.array([0, .655, .235]); NEEDLE = {k: (np.array([s * .205, -.135, .030]), np.array([s * -.055, .125, .012 + s * .012])) for k, s in (('.L', 1), ('.R', -1))}; AT = .56          # knob, tip; how far up the needle her hand is
BOOK = np.array([0, .735, .290]); OPEN = 20.; WIDE, TALL = .165, .19
def needle(k, sway=0., dip=0.):          # the right one dips in and out along its length and tips a little
    a, b = NEEDLE[k]; d = unit(b - a); s = 1 if k == '.L' else -1; off = np.array([s * .004 * sway, .003 * sway, 0]) - d * .034 * dip; Q = turn(z=s * 7 * dip); mid = (a + b) / 2; return KNIT + off + mid + Q.apply(a - mid), KNIT + off + mid + Q.apply(b - mid)
def knit(t, n=6.):
    beat = 2 * np.pi * t / .75; dip = .5 - .5 * np.cos(beat); rest = bump(t % n, 4.5, 4.9, 5.4, 5.8); dip *= 1 - rest; T, root, s = sitting(turn(-2 + .5 * np.sin(2 * np.pi * t / 3)), turn(9 - 5 * rest, 3 * np.sin(2 * np.pi * t / n) + 5 * rest, .8 * np.sin(beat / 2) * (1 - rest)))
    for k in ('.L', '.R'):
        a, b = needle(k, np.sin(beat) * (1 - rest) * (.35 if k == '.L' else 0), dip if k == '.R' else 0); sg = 1 if k == '.L' else -1; s.update(reach(T, root, k, a + (b - a) * AT, along=b - a, palm=(-sg * .35, -.45, -.8), local=HANDSPOT, grip=.86, elbow=(1, -.7, -.2)))
    return T, root, s, 1, ('needles',)
def book(lift=0.): return BOOK + [0, .012 * lift, 0], turn(-24)          # the middle of the spine, and how it leans back toward her
def page(k, u, v):          # a place on one side of the open book: u out from the spine, v up it
    at, Q = book(); s = 1 if k == '.L' else -1; return at + Q.apply(turn(y=s * OPEN).apply([s * u, v, 0]))          # the spine is furthest from her, the edges come toward her
def leaf_at(t): return ease(t, 4.95, 5.85)          # 0 on her right, 1 over on her left: the way an English page turns
def leaf_point(over, u, v): at, Q = book(); return at + Q.apply(turn(y=-OPEN - (180 - 2 * OPEN) * over).apply([-u, v, 0]))          # it swings past her chin side, not behind the covers
def read(t, n=8.):
    go = bump(t, 4.45, 4.95, 5.45, 6.3); breath = np.sin(2 * np.pi * t / 4); T, root, s = sitting(turn(0 + .5 * breath), turn(9 + .6 * breath, (3.5 - 7 * ease(t, .4, 4.2)) * (1 - ease(t, 6.6, 7.8)) + 3.5 * ease(t, 6.6, 7.8), 0))
    at, Q = book(); s.update(reach(T, root, '.L', page('.L', .150, -.055) + Q.apply([0, 0, .012]), along=Q.apply([-.25, 1, 0]), palm=Q.apply([-.75, 0, -.6]), local=HANDSPOT, grip=.62, elbow=(1, -.7, -.2), give=.05))
    hold, edge = page('.R', .150, -.045) + Q.apply([0, 0, .012]), leaf_point(min(leaf_at(t), .55), .125, -.02) + Q.apply(turn(y=-OPEN - (180 - 2 * OPEN) * min(leaf_at(t), .55)).apply([0, 0, .012])); s.update(reach(T, root, '.R', hold + (edge - hold) * go, along=Q.apply([.25, 1, 0]), palm=Q.apply(np.array([.75, 0, -.6]) * (1 - go) + np.array([.85, 0, -.35]) * go), local=HANDSPOT, grip=.62, elbow=(1, -.7, -.2), give=.05))
    return T, root, s, 1, ('book', *(() if go > .001 else ('both',)))
# ---- at the telescope: a knob on a soft brass cable hangs from the mount to where a hand can turn it. Her left eye is at the glass, not her nose
EYE = np.array([.160, 1.41, .47]); TUBE = np.array([0, np.cos(1.18), np.sin(1.18)]); GLASS = np.array([0, 1.72, 1.08]) - .72 * TUBE; KNOB = np.array([.20, 1.06, .335])
SCOPE_ROOT, SCOPE_CHIN = np.array([-.170, 0, -.076]), -12.
def scope(t, n=6.):
    a = np.sin(2 * np.pi * t / n); tw = 11 * np.sin(2 * np.pi * t / 3); root = SCOPE_ROOT.copy(); T = dict(r.at('Idle', 0)[0]); arms_in(T, 'Idle'); body(T, turn(6 + .4 * a, 0, -1.5), turn(SCOPE_CHIN + .3 * a, -4, -3)); feet = {'.L': FEET['.L'] + [-.17, 0, -.03], '.R': FEET['.R'] + [-.17, 0, -.16]}; s = legs(T, root, feet); s.update(seat(T, root, 0))
    s.update(reach(T, root, '.L', KNOB, along=turn(z=tw).apply([-.55, .8, 0]), palm=(-.25, -.2, .9), local=(.80, .872, 0), grip=.55, elbow=(1, -.8, -.2), give=.03)); m.hold(T, '.R', .22); return T, root, s, 0, ('knob', 'eye')
HATS = np.array([.335, 1.595, .20])          # each hand's place at the front corner of the hat, in her head's own frame
def hat(t):
    a = bump(t, .1, .75, 2.1, 2.8); tip = 4 * np.sin(2 * np.pi * (t - .8) / 1.2) * bump(t, .8, 1., 1.9, 2.1); T = dict(r.at('Idle', 0)[0]); arms_in(T, 'Idle'); root = np.zeros(3); body(T, turn(-2 * a), turn(4 * a, 0, tip)); s = legs(T, root); s.update(seat(T, root, 0)); R, o = HEAD(T, root)
    for k, sg in (('.L', 1), ('.R', -1)):
        U = {b + k: T.get(b + k, r.rest[b + k]) for b in ('UpperArm', 'Forearm', 'Hand')}; q = reach(T, root, k, R @ (HATS * [sg, 1, 1]) + o, palm=(-sg * .8, -.1, -.6), local=FLAT, grip=.35, elbow=(1, .1, .1), give=.15)
        for n, x in U.items(): T[n] = x * Rot.from_rotvec((x.inv() * T[n]).as_rotvec() * a)
        s.update({b: np.array(v) * a for b, v in q.items()}); m.hold(T, k, .18 + .17 * a)
    return T, root, s, 0, (('hat',) if a > .999 else ())

# ---- the three held poses, solved sitting and standing alike, because they hang on the chest and the head
def held(name):
    T, root, s = sitting(turn(-3), turn(3)); R, o = SPINE(T, root); Rh, oh = HEAD(T, root); q = lambda p: R @ np.array(p, float) + o
    if name == 'point': reach(T, root, '.L', q([.48, 1.10, .24]), along=R @ np.array([-.2, .05, -.95]), palm=R @ np.array([-.35, -.1, .9]), local=FLAT, grip=.95, elbow=(.5, -1, -.1)); m.hold(T, '.L', 1.)
    elif name == 'mend':
        reach(T, root, '.L', q([.04, .76, .38]), palm=R @ np.array([0, -.2, -1.]), local=FLAT, grip=.12, elbow=(1, -.5, .3)); cuff = r.move(np.array([[.665, .87, .03]]), np.array([[r.id['Forearm.L']]]), np.array([[1.]]), r.pose(T, root))[0]; reach(T, root, '.R', cuff, palm=R @ np.array([.4, .5, -.5]), local=FLAT, grip=.3, elbow=(1, -.7, .2))
    else: reach(T, root, '.L', Rh @ np.array([.10, 1.262, .485]) + oh, palm=R @ np.array([-.3, .1, -.95]), local=(.955, .93, -.01), grip=.3, elbow=(1, -.8, .3))
    ks = ('.L', '.R') if name == 'mend' else ('.L',); return {b + k: T[b + k] for k in ks for b in ('UpperArm', 'Forearm', 'Hand', 'Fingers', 'Thumb')}, (T, root, s)

# ---- the shared five
ARMS = 9
def arms_in(T, name, t=0.):
    a = {'Sit': 1 - np.clip(r.at('Sit', t)[1][1] / r.at('Sit', ends['Sit'])[1][1], 0, 1), 'Jog': .4}.get(name, 1.)
    for k, s in (('.L', -1), ('.R', 1)):
        keep = 1.
        if name == 'Greeting': W = r.pose(T); keep = 1 - ease(W['Hand' + k][1, 3], .68, .92)          # not the arm that's waving
        G = Rot.from_matrix(r.pose(T)['Spine'][:3, :3]); T['UpperArm' + k] = G.inv() * turn(z=s * ARMS * a * keep) * G * T['UpperArm' + k]
    return T
LATE = 1 / 24          # the shared clips begin one frame in, so read from 0 they hold their first frame twice
def shared(name):          # and the walk carries the doll forward and drops it back each time round. The garden does the carrying, so here she walks on the spot
    drift = r.at(name, ends[name])[1][2] - r.at(name, LATE)[1][2] if name in ('Walk', 'Jog') else 0
    def f(t):
        t = min(t + LATE, ends[name]); T, root = r.at(name, t); root = root - [0, 0, drift * (t - LATE) / (ends[name] - LATE)]; T = arms_in(dict(T), name, t)
        if name != 'Sit': return T, root, seat(T, root, 0), 0, ()
        u = float(np.clip(root[1] / r.at('Sit', ends['Sit'])[1][1], 0, 1)); go = np.array([0, ROOT[1] * u - .05 * np.sin(np.pi * u), ROOT[2] * u]); T['Spine'] = T['Spine'] * Rot.identity(); s = legs(T, go, give=LONG * u); s.update(seat(T, go, u ** 3)); return T, go, s, u, ()
    return f
films, clips = {}, {}
def film(name, f, secs, loop):
    global NOW; NOW = name; n = int(round(secs * FPS)); ts = np.arange(n + 1) / FPS; F = [f(t) for t in (ts[:-1] if loop else ts)]
    for T, *_ in F:
        for k in ('.L', '.R'):
            if 'Fingers' + k not in T: m.hold(T, k, .18)
    if loop: F.append(F[0])
    ch = {}
    for b in r.names:
        if b in ('Root', 'Grip.L', 'Grip.R'): continue
        q = np.array([T.get(b, r.rest[b]).as_quat() for T, *_ in F])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(b, 'rotation')] = (ts, q)
    ch[('Root', 'translation')] = (ts, np.array([x[1] for x in F]))
    for b in SLIDERS: ch[(b, 'translation')] = (ts, np.array([r.T[b] + np.asarray(x[2].get(b, (0, 0, 0)), float) for x in F]))
    films[name] = F; clips[name] = ch
def world(fr):
    with slid(fr[2]): return r.pose(fr[0], fr[1])

# ---- checks: everything measured on her own surface, through the whole movement
v, f, j, w = P['Body']; HANDS = {k: np.where(np.isin(j, [r.id[n + k] for n in ('Hand', 'Fingers', 'Thumb')]), w, 0).sum(1) > .6 for k in ('.L', '.R')}; UNDER = (v[:, 1] < .50) & (v[:, 1] > .2) & (v[:, 2] < .1)
def to_line(q, a, b): t = np.clip((q - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(q - a - np.outer(t, b - a), axis=1).min()
def check(name):
    R = {}; add = lambda k, x: R.setdefault(k, []).append(float(x)); loop = name in ('Idle', 'Walk', 'Jog', 'Knit', 'Read', 'Scope')
    for i, fr in list(enumerate(films[name]))[::3]:
        W = world(fr); q = r.move(v, j, w, W); T, root, s, sat, on = fr; t = i / FPS
        if name not in ('Walk', 'Jog'): add('lowest boot', q[:, 1].min())
        if sat > .999: low = q[UNDER & (q[:, 2] < FRONT)]; add('trousers above the seat', np.percentile(low[:, 1], 3) - SEAT); add('back from the chair', q[(v[:, 1] > .5) & (abs(q[:, 1] - .62) < .15), 2].min() - BACK)
        if 'needles' in on:
            beat = 2 * np.pi * t / .75; rest = bump(t, 4.5, 4.9, 5.4, 5.8); dip = (.5 - .5 * np.cos(beat)) * (1 - rest)
            for k in ('.L', '.R'): add('needle to hand', to_line(q[HANDS[k]], *needle(k, np.sin(beat) * (1 - rest) * (.35 if k == '.L' else 0), dip if k == '.R' else 0)) - .0095)
        if 'book' in on:
            for k in ('.L', '.R')[:2 if 'both' in on else 1]: add('book to hand', np.linalg.norm(q[HANDS[k]] - page(k, .150, -.055 if k == '.L' else -.045), axis=1).min())
        if 'knob' in on: add('knob to hand', np.linalg.norm(q[HANDS['.L']] - KNOB, axis=1).min() - .028)
        if 'eye' in on: Rh, o = HEAD(T, root); add('eye to the glass', np.linalg.norm(Rh @ EYE + o - GLASS))
        if 'hat' in on: Rh, o = HEAD(T, root); add('hand to hat', max(np.linalg.norm(q[HANDS[k]] - (Rh @ (HATS * [g, 1, 1]) + o), axis=1).min() for k, g in (('.L', 1), ('.R', -1))))
    if loop: a, b = (world(films[name][i]) for i in (-2, 0)); add('last step of the loop', max(np.linalg.norm(a[n][:3, 3] - b[n][:3, 3]) for n in a))
    print(f'{name:9s}', '; '.join(f'{k} {min(x):+.3f} to {max(x):+.3f}' for k, x in R.items()), f'; reach short by {max(MISS[name]):.3f}' if MISS.get(name) else '')
ONLY = os.environ.get('ONLY', '').split() 
for n, loop in (('Idle', True), ('Walk', True), ('Greeting', False), ('Sit', False), ('Jog', True)):
    if not ONLY or n in ONLY: film(n, shared(n), ends[n] - LATE, loop)
for q in (('Knit', knit, 6, True), ('Read', read, 8, True), ('Scope', scope, 6, True), ('Hat', hat, 2.9, False)):
    if not ONLY or q[0] in ONLY: film(*q)
NOW = 'poses'; POSES = {n: held(n) for n in ('point', 'mend', 'push')}
if __name__ == '__main__':
    for n in films: check(n)
    print('held poses: reach short by', np.round(MISS.get('poses', [0]), 3).tolist())
    if not ONLY:
        import birdsong_colours as K; Q = K.parts(P); r.clips = clips; rig.write(r, Q, C['out'], {'holds': {}}, K.paint(P, Q)); print('wrote', C['out'], os.path.getsize(C['out']) >> 20, 'MB', len(r.names), 'bones', list(clips))
        json.dump({n: {b: q.as_quat().round(4).tolist() for b, q in p[0].items()} for n, p in POSES.items()}, open('experiments/resident-rigs/birdsong-poses.json', 'w'), indent=1)
