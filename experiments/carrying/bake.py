"""Solves the keys in poses.py onto the accepted rig and writes clips.json: her 22 joints, and where the little one is.
  CARRY_WORK=... python3 experiments/carrying/bake.py [family ...]
Hands are pinned to real points on the little one's own coat, so they stay there however the two of them move. Nothing in a model is changed."""
import json, os, sys
import numpy as np
from scipy.interpolate import PchipInterpolator
from rig import *
import poses as K

HERE = os.path.dirname(os.path.abspath(__file__)); D = np.pi/180; FPS = 30
P = Player(); ID = np.array([0, 0, 0, 1.]); ease = lambda u: (lambda x: x*x*x*(x*(6*x-15)+10))(float(np.clip(u, 0, 1)))
IDLE, IROOT = P.clip('Idle', 0); IQ, IP = P.world(IDLE, IROOT); ix = P.idx
ONE, TWO = .205, .225; PALM_Y, PALM_FACE = .095, .057                                   # upper arm, forearm; where the palm is on the hand, and how far its face stands off the bone
PALM = {'L': unit([-.78, 0, -.626]), 'R': unit([.78, 0, -.626])}; side = lambda s: 1 if s == 'L' else -1
deg = lambda a: euler(*(np.asarray(a, float)*D)) if len(a) == 3 else unit(a)                # three angles, or a turn already worked out


def spline(ts, vs, t):
    """through every key, without swinging past it"""
    return PchipInterpolator(ts, np.asarray(vs, float), axis=0)(np.clip(t, ts[0], ts[-1])) if len(ts) > 1 else np.asarray(vs[0], float)
def turns(ts, qs, t):
    q = [np.asarray(qs[0], float)]
    for x in qs[1:]: q.append(np.asarray(x, float)*(1 if np.dot(x, q[-1]) >= 0 else -1))
    return unit(spline(ts, q, t))


class Held:
    """A little one, somewhere between how it sits and how it's carried"""
    def __init__(self, name, hold):
        self.it = Little(name); self.hold = hold; self.grips = {}; self.cache = {}
    def pose(self, k):
        s, h = self.it.sit, self.hold; spins, shifts, sizes = dict(s.get('spins') or {}), dict(s.get('shifts') or {}), dict(s.get('sizes') or {})
        for b in self.it.names:
            base = np.array(spins[b]) if spins.get(b) is not None else euler(*(s['turns'].get(b) or (0, 0, 0)))
            a = h.get('looks', {}).get(b); spins[b] = mul(base, slerp(deg(a) if a else ID, deg(h['turn'][b]) if b in h.get('turn', {}) else ID, k)) if a or b in h.get('turn', {}) else base   # looks: how it sits waiting, before it's picked up
        for b, v in h.get('shift', {}).items(): shifts[b] = np.array(shifts.get(b, (0, 0, 0)))+np.array(v)*k
        for b, v in h.get('size', {}).items(): sizes[b] = np.array(sizes.get(b, (1, 1, 1)))*(1+(np.array(v)-1)*k)
        return {**s, 'spins': spins, 'shifts': shifts, 'sizes': sizes}
    def face(self, b, want):
        """turns a bone to face a way of its own, whatever it's joined to"""
        p = self.pose(1); L = {x['name']: x for x in self.it.bones}; q = ID; chain = []; n = b
        while True:
            chain.append(n)
            if L[n]['up'] < 0: break
            n = self.it.names[L[n]['up']]
        for n in reversed(chain): q = mul(q, p['spins'][n])
        self.hold.setdefault('turn', {})[b] = [float(v) for v in mul(deg(self.hold['turn'].get(b, (0, 0, 0))), mul(inv(q), want))]; self.cache = {}
    def lay(self, bones, path, give, roll=None):
        """Bends a chain of bones along a path through her space: each points at the next place, and may ease a little longer or shorter to get there (never past `give`)."""
        L = self.it.bones; H = self.hold; H.setdefault('turn', {}); H.setdefault('shift', {}); names = self.it.names
        if bones[0] == 'hips': H['shift']['hips'] = [float(v) for v in np.asarray(path[0])-np.array(L[1]['at'])-np.array((self.it.sit.get('shifts') or {}).get('hips', (0, 0, 0)))]
        for j, b in enumerate(bones[:-1]):
            p = self.pose(1); at = {}                                                     # every bone as it stands so far
            for x in L:
                up = at.get(names[x['up']]) if x['up'] >= 0 else (ID, np.zeros(3)); at[x['name']] = (mul(up[0], p['spins'][x['name']]), up[1]+rot(up[0], np.array(x['at'])+p['shifts'].get(x['name'], np.zeros(3))))
            i = names.index(b); nxt = L[names.index(bones[j+1])]; q0, p0 = at[b]; out = np.array(nxt['at']); want = np.asarray(path[j+1])-p0; far = np.linalg.norm(want); q = mul(swing(rot(q0, out), want), q0)
            if roll: q = mul(about(want, roll*D/len(bones)), q)
            H['turn'][b] = [float(v) for v in mul(deg(H['turn'].get(b, (0, 0, 0))), mul(inv(q0), q))]; z = np.linalg.norm(out); H['shift'][bones[j+1]] = [float(v) for v in out*(np.clip(far/z, .75, give)-1)]
        self.cache = {}
    def coat(self, k):
        k = round(float(k), 3)
        if k not in self.cache: self.cache[k] = self.it.surface(self.pose(k))
        return self.cache[k]
    def spot(self, name, seed, k0, bones=None):
        """the patch of coat nearest a place, remembered by its own points"""
        V = self.coat(k0); d = np.linalg.norm(V-seed, axis=1)
        if bones:
            own = self.it.skin.J[np.arange(len(V)), self.it.skin.W.argmax(1)]; d = d+9*~np.isin(own, [self.it.names.index(b) for b in bones])
        i = np.argmin(d); self.grips[name] = np.flatnonzero(np.linalg.norm(V-V[i], axis=1) < .065)
    def touch(self, name, k):
        """where the palm rests on that patch now, and which way the coat faces there"""
        V = self.coat(k); F = self.it.skin.F; i = self.grips[name]
        m = np.isin(F, i).all(1); a, b, c = V[F[m, 0]], V[F[m, 1]], V[F[m, 2]]; n = unit(np.cross(b-a, c-a).sum(0)); mid = V[i].mean(0)
        return mid+n*np.percentile((V[i]-mid) @ n, 82), n


def hand_turn(s, n, fingers):
    """palm laid flat against a surface facing n, fingers pointing as nearly as they can"""
    f = unit(fingers-n*np.dot(fingers, n)); a = np.stack([[0, 1, 0], PALM[s], np.cross([0, 1, 0], PALM[s])], 1); b = np.stack([f, -n, np.cross(f, -n)], 1); return quat(b @ a.T)
def palm_to_wrist(s, q, at, press=0): return at-rot(q, np.array([0, PALM_Y, 0])+PALM[s]*(PALM_FACE-press))


def limb(pose, q, p, up, one, two, end, A, B, goal, turn, pole, share=.5):
    """Two straight bones to a place. The end bone takes the turn asked of it; the middle one takes half of any twist, as a forearm does."""
    S = p[ix[one]]; way = goal-S; d = np.linalg.norm(way); most = (A+B)*.998; short = max(0, d-most); d = np.clip(d, abs(A-B)+.005, most); u = unit(way)
    side_ = unit(pole-S-u*np.dot(pole-S, u)); c = (A*A+d*d-B*B)/(2*A*d); elbow = S+A*(u*c+side_*np.sqrt(max(0, 1-c*c))); tip = S+u*d
    axis1 = unit(P.T[ix[two]]); rest1 = mul(IQ[ix[up]], IDLE[one]); rel = mul(q[ix[up]], inv(IQ[ix[up]])); q1 = mul(rel, rest1); q1 = mul(swing(rot(q1, axis1), elbow-S), q1)
    axis2 = unit(P.T[ix[end]]); base = IDLE[end]
    def rest_of(q1):
        q2 = mul(q1, IDLE[two]); q2 = mul(swing(rot(q2, axis2), tip-elbow), q2); off = mul(inv(np.asarray(base)), mul(inv(q2), turn)); off = off if off[3] >= 0 else -off; tw = 2*np.arctan2(off[:3] @ axis2, off[3]); return q2, off, (tw+np.pi) % (2*np.pi)-np.pi
    q2, off, tw = rest_of(q1)
    if share: q1 = mul(q1, about(axis1, tw*share*.5)); q2, off, tw = rest_of(q1)            # a quarter of it from the shoulder, like anyone turning a palm over
    q2 = mul(q2, about(axis2, tw*share)); local = mul(inv(q2), turn)
    bend = angle(mul(off, inv(about(axis2, tw))))
    pose[one] = mul(inv(q[ix[up]]), q1); pose[two] = mul(inv(q1), q2); pose[end] = local
    return {'short': short, 'bend': bend, 'twist': np.degrees(tw)*(1-share), 'elbow': np.degrees(np.arccos(np.clip((A*A+B*B-d*d)/(2*A*B), -1, 1)))}


def body(pel, tilt, spine, head, feet=None, legs=None):
    """Her hips, back and head, with both feet where they stand. pel: how far the hips have moved. Angles in degrees."""
    pose = {k: np.asarray(v, float) for k, v in (legs[0] if legs else IDLE).items()}; root = {k: np.asarray(v, float) for k, v in (legs[1] if legs else IROOT).items()}
    root['Pelvis'] = root.get('Pelvis', P.T[1])+np.asarray(pel, float)+np.array([0, 1, 0])*root.pop('Root', np.zeros(3)); pose['Pelvis'] = mul(pose.get('Pelvis', P.Q[1]), deg(tilt)); pose['Spine'] = mul(IDLE.get('Spine', P.Q[2]), deg(spine)); pose['Head'] = mul(IDLE.get('Head', P.Q[3]), deg(head))
    q, p = P.world(pose, root); told = {}
    if not legs:
        for s in 'LR':
            goal = IP[ix['Foot.'+s]].copy(); knee = (p[ix['Thigh.'+s]]+goal)/2+np.array([.10*side(s), .0, .5])
            told['leg.'+s] = limb(pose, q, p, 'Pelvis', 'Thigh.'+s, 'Shin.'+s, 'Foot.'+s, np.linalg.norm(P.T[ix['Shin.'+s]]), np.linalg.norm(P.T[ix['Foot.'+s]]), goal, IQ[ix['Foot.'+s]], knee, 0)
        q, p = P.world(pose, root)
    return pose, root, q, p, told


class Scene:
    """One family, from the ground to her arms and back"""
    def __init__(self, fam, spec, name=None):
        self.fam, self.spec = fam, spec; self.little = Held(name or 'hatchling-'+fam, spec.get('pose', {})); S = spec['stand']
        if name: self.anchor = None; [self.little.spot(n, np.array(g['at'], float), 0, g.get('on')) for n, g in spec['grips'].items()]; return        # never carried: too big
        _, _, q, p, _ = body(**S); i = ix['Spine']; at, r = np.array(spec['at'], float), deg(spec['turn'])
        for path in spec.get('lay', []): self.little.lay(path['bones'], [(rot(inv(r), np.array(x, float)-at)-[0, self.little.it.floor, 0])/self.little.it.scale for x in path['path']], path.get('give', 1.35), path.get('roll'))
        if 'face' in spec: self.little.face('head', mul(inv(r), K.lying(*spec['face'])))
        at, r = self.level(at, r); spec['pose'] = self.little.hold; self.anchor = (rot(inv(q[i]), at-p[i]), mul(inv(q[i]), r))   # where it's carried, as her back sees it
        for n, g in spec['grips'].items(): self.little.spot(n, rot(inv(r), np.array(g['at'], float)-at) if g.get('held', True) else np.array(g['at'], float), 1 if g.get('held', True) else 0, g.get('on'))
    def settle(self, frames, grips):
        """Turns each palm on its patch to where the wrist is easiest over these moments, staying within `ease` degrees of the way the fingers were drawn."""
        frames = frames if isinstance(frames, list) else [frames]
        for s, n in grips.items():
            g = self.spec['grips'][n]; base = np.array(g['fingers'], float); best = (1e9, base)
            for a in range(-g.get('ease', 60), g.get('ease', 60)+1, 10):
                f = frames[0]; frame = f['place'][1] if g.get('along', 'it') == 'it' else f['q'][ix['Spine']]; face = rot(f['place'][1], self.little.touch(n, f['k'])[1]); g['fingers'] = rot(inv(frame), rot(about(face, a*D), rot(frame, base))); c = .15*abs(a)
                for f in frames: t = limb({**f['pose']}, f['q'], f['p'], 'Spine', 'UpperArm.'+s, 'Forearm.'+s, 'Hand.'+s, ONE, TWO, *self.reach(s, n, f['place'], f['k'], f['q'], f['p'])[:3]); c += (t['bend']**1.5/8+.5*abs(t['twist'])+2000*t['short'])/len(frames)
                if c < best[0]: best = (c, g['fingers'])
            g['fingers'] = best[1]
    def level(self, at, r):
        """The game's felt flattens whatever dips under a little one's own floor. So its floor stays level, well below it, facing as it sat; its hips do the leaning and lying down."""
        L = self.little; b = L.it.bones[1]; p = L.pose(1); q = p['spins']['hips']; sit = np.array((L.it.sit.get('shifts') or {}).get('hips', (0, 0, 0)))
        own = lambda v: v*L.it.scale+[0, L.it.floor, 0]; here = at+rot(r, own(np.array(b['at'])+p['shifts'].get('hips', np.zeros(3)))); flat = deg((0, 180, 0)); lift = np.array([0, K.LIFT, 0])
        L.hold.setdefault('shift', {})['hips'] = [float(v) for v in lift]; L.hold.setdefault('turn', {})['hips'] = [float(v) for v in mul(deg(L.hold['turn'].get('hips', (0, 0, 0))), mul(inv(q), mul(inv(flat), mul(r, q))))]; L.cache = {}
        return here-rot(flat, own(np.array(b['at'])+sit+lift)), flat
    def carried(self, q, p): i = ix['Spine']; return p[i]+rot(q[i], self.anchor[0]), mul(q[i], self.anchor[1])
    def reach(self, s, grip, place, k, q, p):
        """wrist, turn of hand, elbow's way, curl: for a hand on the coat or hanging free"""
        i = ix['Spine']; off = mul(q[i], inv(IQ[i]))
        if grip == 'free':
            w, e = (p[i]+rot(off, IP[ix[n+s]]-IP[i]) for n in ('Hand.', 'Forearm.')); return w, mul(off, IQ[ix['Hand.'+s]]), e, 0.
        g = self.spec['grips'][grip]; at, n = self.little.touch(grip, k); at, n = place[0]+rot(place[1], at), rot(place[1], n); frame = place[1] if g.get('along', 'it') == 'it' else q[i]
        h = hand_turn(s, n, rot(frame, unit(g['fingers']))); pole = p[ix['UpperArm.'+s]]+rot(off, np.array(g.get('elbow', (.5*side(s), -.35, -.1)), float)); return palm_to_wrist(s, h, at, g.get('press', .012)), h, pole, g.get('curl', .45)
    def within(self, t, keys, place, k, q, p):
        """While it's coming up (or going down), it never outruns the hands that have it: the nearest place where both can still hold on."""
        a, b = keys['keep']; all_ = ease((t-a)/.25)*ease((b-t)/.35); by = np.zeros(3)
        if all_ <= 0: return place
        grip = [(s, x[2], ease((t-x[0])/.16)*ease((x[1]-t)/.16)) for s in 'LR' for x in keys[s] if x[2] == x[3] != 'free' and x[0] <= t <= x[1]]
        for _ in range(12):
            for s, g, w in grip:
                W = self.reach(s, g, (place[0]+by, place[1]), k, q, p)[0]; S = p[ix['UpperArm.'+s]]; d = np.linalg.norm(W-S); over = d-(ONE+TWO)*.985
                if over > 0: by = by-(W-S)/d*over*w*.7
        return place[0]+by*all_, place[1]
    def frame(self, t, keys, live=1.):
        """keys: body [(t, {...})], little [(t, place)], k [(t, how far into being carried)], L and R [(from, to, grip, grip)]"""
        B = keys['body']; ts = [b[0] for b in B]; get = lambda n: spline(ts, [b[1].get(n, (0, 0, 0)) for b in B], t)
        if 'stir' in keys: pel, tilt, spine, head = (get(n)+live*np.asarray(keys['stir'](t).get(n, (0, 0, 0))) for n in ('pel', 'tilt', 'spine', 'head'))
        else: pel, tilt, spine, head = (get(n) for n in ('pel', 'tilt', 'spine', 'head'))
        pose, root, q, p, told = body(pel, tilt, spine, head, legs=keys['legs'](t) if 'legs' in keys else None)
        G = keys['little']; gt = [g[0] for g in G]; by = keys['little_at'](t) if 'little_at' in keys else None; spots = [by]*len(G) if by else [self.carried(q, p) if g[1] == 'held' else (np.array(g[1]['at'], float), deg(g[1]['turn'])) for g in G]
        place = (spline(gt, [s[0] for s in spots], t), turns(gt, [s[1] for s in spots], t)); k = float(spline([x[0] for x in keys['k']], [x[1] for x in keys['k']], t))
        if 'ride' in keys: dp, dq = keys['ride'](t); place = (place[0]+rot(q[ix['Spine']], dp)*live, mul(place[1], deg(np.array(dq)*live)))
        if 'keep' in keys: place = self.within(t, keys, place, k, q, p)
        curl, on = {}, {}
        for s in 'LR':
            seg = next((x for x in keys[s] if t <= x[1]+1e-9), keys[s][-1]); t0, t1, a, b = seg; A = self.reach(s, a, place, k, q, p); on[s] = a if a == b and a != 'free' else None
            if a != b:
                Z = self.reach(s, b, place, k, q, p); u = ease((t-t0)/(t1-t0)); away = np.zeros(3)
                for g, h, w in ((a, A, 1-u), (b, Z, u)):                                 # leaves and arrives along the way the coat faces, never through it
                    if g != 'free': away = away-rot(h[1], PALM[s])*K.CLEAR*np.sin(np.pi*min(1, w))*1.0
                # the hand is open until it arrives
                shut = max(A[3]*(1-min(1, u*4)), Z[3]*max(0, u*4-3)); A = (A[0]*(1-u)+Z[0]*u+away, slerp(A[1], Z[1], u), A[2]*(1-u)+Z[2]*u, shut)
            told['arm.'+s] = limb(pose, q, p, 'Spine', 'UpperArm.'+s, 'Forearm.'+s, 'Hand.'+s, ONE, TWO, A[0], A[1], A[2]); curl[s] = A[3]
            for n in ('Fingers.', 'Thumb.'): pose[n+s] = slerp(ID, I['hand'][s][n+s], curl[s]) if curl[s] > 1e-4 else ID
        q, p = P.world(pose, root); return dict(pose=pose, root=root, q=q, p=p, place=place, k=k, curl=curl, told=told, on=on, t=t)


def make(who):
    """one scene, every clip, sampled"""
    (scene, clips), = (v for k, v in K.scenes(Scene, who).items() if k == who); out = {'hold': scene.spec.get('pose', {}), 'stage': 'budling' if scene.anchor is None else 'hatchling', 'family': scene.fam, 'clips': {}}; said = []
    calm = lambda n, c: {**c, 'live': 0., **({'long': 1/FPS} if n == 'hold' else {})}
    for name, c in [*clips.items(), *((n+'.calm', calm(n, c)) for n, c in clips.items() if {'stir', 'ride'} & set(c['keys']))]:     # calm: for Reduce Motion, the same movement with nothing that bobs, slips or hitches
        n = max(1, round(c['long']*FPS)); fr = [scene.frame(i/n*c['long'], c['keys'], c.get('live', 1.)) for i in range(n+1)]; last = {}; bones = {}
        for b in P.names:
            if b.startswith(('Grip', 'Root')): continue
            qs = []
            for f in fr:
                x = np.asarray(f['pose'].get(b, P.Q[ix[b]])); x = -x if b in last and x @ last[b] < 0 else x; last[b] = x; qs.append([round(float(v), 4) for v in x])
            bones[b] = qs if any(x != qs[0] for x in qs) else [qs[0]]
        r = lambda v, k=4: [round(float(x), k) for x in v]
        out['clips'][name] = {'long': c['long'], 'loop': c.get('loop', False), 'say': c.get('say', []), 'bones': bones, 'hips': [r(f['root']['Pelvis']) for f in fr], 'at': [r(f['place'][0]) for f in fr], 'turn': [r(f['place'][1]) for f in fr], 'k': [round(f['k'], 3) for f in fr]}
        worst = lambda g, k: max([abs(f['told'][g][k]) for f in fr if g[:3] == 'leg' or f['on'][g[-1]]] or [0])   # an arm only counts while its hand is on the coat
        said.append(f"{who:12s}{name:13s}{n+1:4d} "+' '.join(f"{g}: short {1000*worst(g, 'short'):.0f}mm bend {worst(g, 'bend'):.0f} twist {worst(g, 'twist'):.0f}" for g in ('arm.L', 'arm.R', 'leg.L', 'leg.R') if g in fr[0]['told']))
    return who, json.dumps(out, separators=(',', ':'), default=lambda v: [round(float(x), 5) for x in v]), said


if __name__ == '__main__':
    from multiprocessing import Pool
    path = HERE+'/clips.json'; want = sys.argv[1:] or [*K.FAMILY, *('big-'+k for k in K.FAMILY)]; old = json.load(open(path))['who'] if sys.argv[1:] and os.path.exists(path) else {}
    with Pool(min(4, len(want))) as pool:
        for who, made, said in pool.imap(make, want, chunksize=1): old[who] = json.loads(made); print('\n'.join(said), flush=True)
    json.dump({'fps': FPS, 'who': old}, open(path, 'w'), separators=(',', ':')); print(os.path.getsize(path)//1024, 'KB')
