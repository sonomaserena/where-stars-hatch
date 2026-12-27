"""Juniper's movements, from the approved clips in design/animation-references and the poses on CH-20's two sheets.
  python3 experiments/resident-rigs/juniper_moves.py          fits the bones, makes the clips, checks them, writes the rigged file.  ONLY=Wave,Count limits it, and then nothing is written.  LOOK=x.png draws them.  OUT=x.glb writes somewhere other than the approved rigged file
Left and right are Juniper's own. Each finger has two joints of its own, so they can point, count and hold a twig."""
import json, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, rig, move, juniper_colours as K; from rig import unit, between, S; from scipy.spatial.transform import Rotation as Rot; from scipy.spatial import cKDTree
C = json.load(open('experiments/resident-rigs/juniper.json')); r, P = rig.fit(C, log=lambda *a: 0); FPS = 24; TAGS = np.load(K.TAGS)
turn = lambda x=0, y=0, z=0: Rot.from_euler('yxz', [y, x, z], degrees=True); BIG = 3.; breath = lambda t, n=BIG: np.sin(2 * np.pi * t / n); FING = ('Index', 'Middle', 'Ring', 'Pinky')
label = {k: TAGS[k + ' is'][cKDTree(TAGS[k + ' at']).query(P[k][0])[1]] for k in P}
def dense(k): v, f, j, w = P[k]; W = np.zeros((len(v), len(r.names))); np.add.at(W, (np.arange(len(v))[:, None], j), w); return W
W = dense('Body'); lab = label['Body']; lift = np.isin(lab, ['apple', 'sprig']); W[lift] = 0; W[lift, r.id['Pelvis']] = 1          # apples ride in their pockets
near = rig.adjacency(P['Body'][1], len(W)); W[~lift] = (.5 * W + .5 * (near @ W))[~lift]; P['Body'] = (*P['Body'][:2], *rig.four(W))
W = dense('Head'); n = label['Head'] != 'curls'; W[n] = 0; W[n, r.id['Head']] = 1; P['Head'] = (*P['Head'][:2], *rig.four(W))          # only hair swings, never an ear
m = move.Mover(r, P, C); REST = {k: r.J['Foot' + k].copy() for k in ('.L', '.R')}
def curl(T, k, a, tip=None, thumb=None):          # a: how far each finger closes, 0 to 1
    s = 1 if k == '.L' else -1; b = r.bind['Hand' + k]; c = lambda Q: b.inv() * Q * b; a = [a] * 4 if np.isscalar(a) else a; tip = a if tip is None else [tip] * 4 if np.isscalar(tip) else tip; t = np.mean(a) if thumb is None else thumb
    for n, x, y in zip(FING, a, tip): T[n + k] = c(turn(z=-s * 82 * x)); T[n + 'Tip' + k] = c(turn(z=-s * 88 * y))
    T['Thumb' + k] = c(Rot.from_rotvec(np.radians(46 * t) * np.array([1., s * .7, 0]) / np.hypot(1, .7)))
m.hold = lambda T, k, a, thumb=None: curl(T, k, a, None, thumb)
PALM = (.665, .965, .01); TIP = (.775, 1.0, .055)

def stand(b=0., spine=None, head=None, pelvis=None, root=(0, 0, 0), feet=None):
    T, _ = r.at('Idle', 0); T = dict(T); root = np.array(root, float); T['Pelvis'] = m.turned('Pelvis', pelvis or turn()); T['Spine'] = m.turned('Spine', spine or turn(1.0 * b)); T['Head'] = m.turned('Head', head or turn(-1.0 * b)); m.step(T, root, feet or {k: (REST[k], 0) for k in REST}); return T, root
def arm(T, k, out, fwd=4, bend=14, loose=.32, inward=.35, roll=8):          # hang an arm: how far out from the side, how far forward, how bent
    s = 1 if k == '.L' else -1; Sp = Rot.from_matrix(r.pose(T)['Spine'][:3, :3]); G = Sp * r.bind['Spine'].inv(); d = unit([s * np.sin(np.radians(out)), -np.cos(np.radians(out)), np.sin(np.radians(fwd))]); e = unit(d * np.cos(np.radians(bend)) + unit(np.array([-s * inward, .25, .9])) * np.sin(np.radians(bend))); a, b, c = (r.J[n + k] for n in ('UpperArm', 'Forearm', 'Hand')); q1 = Rot.from_rotvec(G.apply(d) * np.radians(-s * roll)) * G * between(b - a, d); q2 = between(q1.apply(c - b), G.apply(e)) * q1; B1, B2 = q1 * r.bind['UpperArm' + k], q2 * r.bind['Forearm' + k]; T['UpperArm' + k] = Sp.inv() * B1; T['Forearm' + k] = B1.inv() * B2; T['Hand' + k] = r.rest['Hand' + k]; curl(T, k, loose, None, .1)
def idle(t): b = breath(t, 4); T, root = stand(b); [arm(T, k, 33 + .8 * b, 4, 14, [.24, .32, .38, .44], .35, 8) for k in ('.L', '.R')]; return T, root
def open_(t):          # the sheet's plain front: arms easy, palms showing
    b = breath(t); T, root = stand(b, head=turn(-2 - b, 0, 2)); [arm(T, k, 55 + 1.5 * b, 14, 22, .08, -.6, -70) for k in ('.L', '.R')]; return T, root
WALK = max(k[-1] for k, _ in r.clips['Walk'].values())
def walk(t):          # a bounce, big swinging bent arms and loose fists, as in the motion study
    T, root = r.at('Walk', t); T = dict(T); a = 4 * np.pi * t / WALK; root = root + [0, .010 * (1 + np.sin(a)), 0]; T['Spine'] = m.turned('Spine', turn(5)) ; T['Head'] = m.turned('Head', turn(-4 + 1.5 * np.sin(a - .7)))
    for k in ('.L', '.R'): W = r.pose(T); th = W['Shin' + k][:3, 3] - W['Thigh' + k][:3, 3]; sw = np.degrees(np.arctan2(th[2], -th[1])); arm(T, k, 32, 4 - 1.2 * sw, 48 - .5 * sw, .55, .15)
    return T, root
def wave(t):          # the whole left arm, the body leaning away from it, the right arm out for balance
    b, w = breath(t), np.sin(6 * np.pi * t / BIG); T, root = stand(spine=turn(-2, 0, 8 + .8 * w), head=turn(-3, 6, 9 + 1.2 * w), pelvis=turn(0, 0, 3), root=(-.015, 0, 0)); arm(T, '.R', 38 + 2 * b, 0, 16, .2)
    m.reach(T, root, '.L', [.500 + .030 * w, 1.290 - .012 * w, .10], palm=(-.12, .05, 1), elbow=(1, -.6, -.2), local=PALM, grip=.04)
    b_ = r.bind['Hand.L']; T['Hand.L'] = T['Hand.L'] * (b_.inv() * Rot.from_rotvec([0, 0, 0]) * b_); curl(T, '.L', [.02, .05, .05, .02], None, 0.); return T, root
DOWN = -.205
def count(t):          # crouched at the basket, right hand on its rim, left finger up: where was I?
    b = breath(t); tick = max(0., np.sin(4 * np.pi * t / BIG)) ** 3; feet = {'.L': (REST['.L'] + [.035, 0, .02], 0), '.R': (REST['.R'] + [-.035, 0, .06], 0)}; T, root = stand(pelvis=turn(28), spine=turn(18 + .7 * b, 0, 3), head=turn(-41 - b, 12, -4), root=(0, DOWN, -.10), feet=feet)
    m.reach(T, root, '.R', RIM, palm=(.15, -1, .15), elbow=(1, -.1, -.4), local=PALM, grip=.42); m.reach(T, root, '.L', [.420, .800 + .018 * tick, .370], along=(-.95, .12, -.2), palm=(-.25, .1, .95), elbow=(.7, -1, .1), local=PALM, grip=.9); curl(T, '.L', [.0, .98, 1., 1.], [.03, .95, .95, .95], 1.); return T, root
def edge(x, y=.925, z=-.33, far=.83):          # a place on the little roof over the orchard's basket, whose middle is `far` ahead round the planet
    a = far / 15; return [x, 15 * np.cos(a) - 15 + y * np.cos(a) - z * np.sin(a), 15 * np.sin(a) + y * np.sin(a) + z * np.cos(a)]
def basket(t):          # the same count at the orchard's own basket: it has a roof, so the hand leans on the edge of that
    b = breath(t); tick = max(0., np.sin(4 * np.pi * t / BIG)) ** 3; feet = {'.L': (REST['.L'] + [.035, 0, .02], 0), '.R': (REST['.R'] + [-.035, 0, .06], 0)}; T, root = stand(pelvis=turn(24), spine=turn(16 + .7 * b, 0, 3), head=turn(-33 - b, 12, -4), root=(0, -.15, -.10), feet=feet)
    m.reach(T, root, '.R', edge(-.20), palm=(.1, -1, .1), elbow=(1, -.3, -.4), local=PALM, grip=.12); m.reach(T, root, '.L', [.420, .860 + .018 * tick, .330], along=(-.95, .12, -.2), palm=(-.25, .1, .95), elbow=(.7, -1, .1), local=PALM, grip=.9); curl(T, '.L', [.0, .98, 1., 1.], [.03, .95, .95, .95], 1.); return T, root
def pockets(t):          # both hands into the bib pockets, chin down to look
    b, p = breath(t), np.sin(6 * np.pi * t / BIG); T, root = stand(spine=turn(3 + .8 * b), head=turn(15 + b, 3 * np.sin(2 * np.pi * t / BIG), 0))
    for k, s in (('.L', 1), ('.R', -1)): m.reach(T, root, k, [s * .195, .785 + .010 * max(0, s * p), .262], palm=(-s * .25, -.25, -1), elbow=(1, .1, -.25), local=PALM, grip=.2); curl(T, k, [.12, .16, .2, .25], None, .1)
    return T, root
def branches(t):          # the forked twig held up to the sky, turned a little
    b = breath(t, 4); w = np.sin(2 * np.pi * t / 4 - .6); T, root = stand(spine=turn(-5 - .6 * b, 6, 3), head=turn(-15 - 1.2 * b, 20, 6)); arm(T, '.R', 33, 2, 16, .25)
    m.reach(T, root, '.L', [.460, 1.120 + .008 * b, .225], along=unit([.34 + .10 * w, 1, .12]), palm=(-.7, 0, -.3), elbow=(1, -.7, -.2), local=tuple(r.J['Grip.L']), grip=.8); curl(T, '.L', .82, .8, .85); return T, root
def apple(t):          # a runaway: left boot planted, right leg flying behind, right arm out for it
    b = breath(t, 2.); w = np.sin(4 * np.pi * t / 2.); feet = {'.L': (np.array([.10, .14, .03]), 0), '.R': (np.array([-.20, .335 + .012 * b, -.42]), -62)}; T, root = stand(pelvis=turn(38, 0, 0), spine=turn(16 + b), head=turn(-42 - b, 0, 3), root=(-.03, -.105, -.02), feet=feet)
    m.reach(T, root, '.R', [-.20 + .01 * w, .575 + .012 * w, .615], palm=(.25, -.8, .55), elbow=(1, -.2, -.2), local=PALM, grip=.1); arm(T, '.L', 78 + 3 * w, -60, 25, .15, -.2); return T, root
def pencil(t):          # a hand to the curls: it was there all along
    b, p = breath(t), np.sin(6 * np.pi * t / BIG); T, root = stand(spine=turn(0, 0, -3), head=turn(2, 6, 10 + b)); arm(T, '.L', 38, 8, 30, .2)
    m.reach(T, root, '.R', [-.385 + .006 * p, 1.345 + .010 * p, .10], palm=(1, .1, -.1), elbow=(1, .1, .3), local=PALM, grip=.25); return T, root
RIM = [-.19, .352, .335]
TAKES = {'Idle': (idle, 4), 'Open': (open_, BIG), 'Walk': (walk, WALK), 'Wave': (wave, BIG), 'Count': (count, BIG), 'Basket': (basket, BIG), 'Pockets': (pockets, BIG), 'Branches': (branches, 4), 'Apple': (apple, 2.), 'Pencil': (pencil, BIG)}; ONLY = os.environ.get('ONLY', ','.join(TAKES)).split(',')
def swings(F, wind):          # the two long curls by the cheeks: a damped swing in gravity
    n = len(F); sub = 10; dt = 1 / FPS / sub
    for bone in ('Curl.L', 'Curl.R'):
        IH = np.linalg.inv(rig.Rig.mat(r.bind['Head'], r.J['Head'])); H = [r.pose(T, root)['Head'] @ IH for T, root in F]; an = np.array([(h @ np.r_[r.J[bone], 1])[:3] for h in H]); s = 1 if bone[-1] == 'L' else -1; hang = np.array([0, -1., 0]); d = H[0][:3, :3] @ hang; w = np.zeros(3); L = .13
        for lap in range(4):
            for i in range(n):
                p, a, b = (an[(i + o) % n] for o in (-1, 0, 1)); acc = (p - 2 * a + b) * FPS ** 2; R = H[i][:3, :3]; own = R @ hang; want = unit(.35 * np.array([0, -1, 0]) + .65 * own)
                for _ in range(sub): force = want * 7. - acc * .4 + R @ [0, 0, -1.] * wind; w += (np.cross(d, force) / L - 7. * w) * dt; d = unit(d + np.cross(w, d) * dt)
                inn = d @ (R @ [-s, 0, 0.])
                if inn > .02: d = unit(d - (R @ [-s, 0, 0.]) * (inn - .02)); w *= .5          # the cheek is in the way
                off = np.arccos(np.clip(d @ own, -1, 1))
                if off > .45: d = unit(own + (d - own) * .45 / off); w *= .5
                Hq = Rot.from_matrix(R); F[i][0][bone] = (Hq * r.bind['Head']).inv() * between(own, d) * Hq * r.bind['Head']
films, clips, MISS = {}, {}, {}; NOW = ''; plain = m.reach
def noted(*a, **k): e = plain(*a, **k); MISS.setdefault(NOW, []).append(e); return e
m.reach = noted
def film(name):
    global NOW; NOW = name; f, secs = TAKES[name]; n = max(2, int(round(secs * FPS))); ts = np.arange(n + 1) / n * secs; F = [f(t) for t in ts[:-1]]; swings(F, 1.1 if name in ('Walk', 'Apple') else 0); F.append(F[0]); ch = {}
    for b in r.names:
        if b == 'Root' or b.startswith('Grip'): continue
        q = np.array([T.get(b, r.rest[b]).as_quat() for T, _ in F])
        for i in range(1, len(q)): q[i] *= np.sign(q[i] @ q[i - 1]) or 1
        ch[(b, 'rotation')] = (ts, q)
    ch[('Root', 'translation')] = (ts, np.array([q[1] for q in F])); films[name] = F; clips[name] = ch
BV, BF, BJ, BW = P['Body']; share = lambda ns: np.where(np.isin(BJ, [r.id[n] for n in ns]), BW, 0).sum(1); HAND = {k: np.flatnonzero(share([n + k for n in ('Hand', 'Thumb') + FING + tuple(f + 'Tip' for f in FING)]) > .7) for k in ('.L', '.R')}; keep = share(['Pelvis', 'Spine', 'Thigh.L', 'Thigh.R', 'Shin.L', 'Shin.R']) > .9; TF = BF[keep[BF].all(1)]; HV, HF, HJ, HW = P['Head']
def light(piece, n, on=None):          # a lighter copy to measure against, closing over the same bones
    import fast_simplification as fs; v, f, j, w = P[piece]; f = f if on is None else f[on[f].all(1)]; a, b = fs.simplify(v.astype('f4'), f.astype('i4'), target_count=n); i = cKDTree(v).query(a)[1]; return a.astype(float), b, j[i], w[i]
LB, LH = light('Body', 9000, keep), light('Head', 12000)
def check(name):
    R = {}
    for T, root in films[name][::12 if name != 'Walk' else 4]:
        W = r.pose(T, root); q = r.move(BV, BJ, BW, W); R.setdefault('lowest', []).append(q[:, 1].min())
        for k in ('.L', '.R'):
            p = q[HAND[k]][::12]
            for what, g in ((a, trimesh.Trimesh(r.move(b[0], b[2], b[3], W), b[1], process=False)) for a, b in (('body', LB), ('head', LH))): c, d, t = trimesh.proximity.closest_point(g, p); s = ((p - c) * g.face_normals[t]).sum(1); R.setdefault(k[1] + ' in ' + what, []).append(-min(0, s[np.abs(s) > .8 * d].min(initial=0)))
    print(f'{name:9s}', '; '.join(f'{k} {min(x):.3f}..{max(x):.3f}' for k, x in R.items()), '| short %.3f wrist %.0f' % (max(e[1] for e in MISS[name]), max(e[0] for e in MISS[name])) if MISS.get(name) else '', flush=True)
if __name__ == '__main__':
    for n in ONLY:
        film(n)
        if not os.environ.get('QUICK'): check(n)
    if os.environ.get('LOOK'):
        import cv2; from peek import peek; rows = []; C_ = {k: np.array([K.SHEET.get(l, [200, 0, 200])[::-1] for l in label[k]], float) for k in P}; fs = {k: P[k][1] for k in P}; col = np.vstack([C_[k][fs[k][:, 0]] for k in ('Head', 'Body')])
        for n in ONLY:
            F = films[n]; T, root = F[int(len(F) * float(os.environ.get('AT', .25)))]; W = r.pose(T, root); a, b = (r.move(P[k][0], P[k][2], P[k][3], W) for k in ('Head', 'Body')); v = np.vstack([a, b]); f = np.vstack([fs['Head'], fs['Body'] + len(a)]); rows.append(np.vstack([peek(v, f, vw, (-.85, .85, -.1, 1.95), int(os.environ.get('PX', 420)), colour=col, grid=0) for vw in ((0, 4), (62, 6))]))
        cv2.imwrite(os.environ['LOOK'], np.hstack(rows))
    if len(ONLY) == len(TAKES) and hasattr(K, 'parts'): Q = K.parts(P); r.clips = clips; OUT = os.environ.get('OUT', C['out']); rig.write(r, Q, OUT, {}, K.paint(P, Q)); print('wrote', OUT, os.path.getsize(OUT) >> 20, 'MB', len(r.names), 'bones', list(clips))
