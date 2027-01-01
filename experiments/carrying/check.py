"""Measures what bake.py made, on the real meshes: palms on the coat, bodies out of each other, feet still, no jumps. Writes evidence.json.
  CARRY_WORK=... python3 experiments/carrying/check.py [quick] [family ...]"""
import json, os, sys
import numpy as np
from rig import *
from bake import P, Scene, FPS
import poses as K
HERE = os.path.dirname(os.path.abspath(__file__)); ARM = [i for i, n in enumerate(P.names) if n.startswith(('Forearm', 'Hand', 'Fingers', 'Thumb'))]
PARTS = lambda n: 'head' if n == 'Head' else 'hands' if n.startswith(('Hand', 'Fing', 'Thumb', 'Grip')) else 'forearms' if n.startswith('Fore') else 'legs' if n.startswith(('Thigh', 'Shin', 'Foot')) else 'body'
def overlap(s, M, coat, who=None):
    """how far the coat sinks into her (mm at her real size), by the part of her it meets: deepest, how many points past 2 cm, and which parts of the little one"""
    V = s.at(M); own = s.J[np.arange(len(V)), s.W.argmax(1)]; d, at = depth(coat, V, s.F, coarse(s)); part = np.array([PARTS(P.names[i]) for i in own[at]]); out = {}
    for g in ('head', 'body', 'forearms', 'legs'):
        m = part == g
        if d[m].max(initial=0) > 0: out[g] = (round(1000*d[m].max()), int((d[m] > .02).sum()), {str(t): round(1000*d[m & (who == t)].max()) for t in np.unique(who[m & (d > .03)])} if who is not None else {})
    return out
OUTFITS = ('star-sweater', 'blue-jumpsuit', 'green-overalls', 'star-hoodie', 'golden-pinafore', 'embroidered-cardigan'); HAIR = ('buns', 'afro', 'puffs', 'locs', 'braids', 'straight', 'bob', 'crop')
mm = lambda x: round(1000*float(x), 1)
def pose_at(scene, f):
    """her matrices, and the little one's coat where it is"""
    k = scene.little.it.skin; u = np.flatnonzero(k.used)[::3]; return P.matrices((f['q'], f['p'])), (rotm(scene.little.coat(f['k']), f['place'][1])+f['place'][0])[u], np.array(scene.little.it.names)[k.J[np.arange(len(k.J)), k.W.argmax(1)]][u]
def moving(scene, clips, name):
    """one clip, every frame: how far each holding palm is from its patch, feet, biggest step between frames, whether a loop joins"""
    from bake import PALM, PALM_Y, PALM_FACE
    PALM_AT = {s: np.array([0, PALM_Y, 0])+PALM[s]*(PALM_FACE-.012) for s in 'LR'}
    c = clips[name]; n = round(c['long']*FPS); fr = [scene.frame(i/n*c['long'], c['keys']) for i in range(n+1)]; gap = {}; slip = {}; feet = []; last = {}
    for f in fr:
        for s in 'LR':
            g = f['on'][s]
            if not g: last[s] = None; continue
            i = P.idx['Hand.'+s]; at, _ = scene.little.touch(g, f['k']); at = f['place'][0]+rot(f['place'][1], at); palm = f['p'][i]+rot(f['q'][i], PALM_AT[s]); d = np.linalg.norm(palm-at); gap[s] = max(gap.get(s, 0), d)
            rel = rot(inv(f['place'][1]), palm-at)
            if last.get(s) is not None and last[s][0] == g: slip[s] = max(slip.get(s, 0), np.linalg.norm(rel-last[s][1]))
            last[s] = (g, rel)
        feet.append(np.concatenate([f['p'][P.idx['Foot.'+s]] for s in 'LR']))
    joint = np.array([f['p'] for f in fr]); at = np.array([f['place'][0] for f in fr]); out = {'palm off its patch': {s: mm(v) for s, v in gap.items()}, 'palm slip a frame': {s: mm(v) for s, v in slip.items()}, 'biggest step a frame': {'her': mm(np.linalg.norm(np.diff(joint, axis=0), axis=2).max()), 'little one': mm(np.linalg.norm(np.diff(at, axis=0), axis=1).max())},
        'wrist bend': {s: round(max([f['told']['arm.'+s]['bend'] for f in fr if f['on'][s]] or [0])) for s in 'LR'}}
    if name in ('pickup', 'putdown'):
        up = [i for i, f in enumerate(fr) if f['place'][0][1] > K.LIFT*-1+.001+fr[0 if name == 'pickup' else -1]['place'][0][1]+K.LIFT]; out['frames off the ground with no hand holding'] = sum(not any(fr[i]['on'].values()) for i in up)
    if name != 'walk': out['feet moved'] = mm(np.ptp(np.array(feet), axis=0).max())
    if c.get('loop'): out['loop joins within'] = mm(max(np.linalg.norm(joint[0]-joint[-1], axis=1).max(), np.linalg.norm(at[0]-at[-1])))
    return out
def one(job):
    who, what = job; (scene, clips), = (v for k, v in K.scenes(Scene, who).items() if k == who); flat = lambda d: {k: {'deepest': v[0], 'points past 20 mm': v[1]} for k, v in d.items()}
    if what in clips: return who, what, moving(scene, clips, what)
    name = 'hold' if 'hold' in clips else 'try'; f = scene.frame(0 if name == 'hold' else 2.6, clips[name]['keys']); M, coat, part = pose_at(scene, f)
    if what == 'body': return who, 'overlap: bare', flat(overlap(body(), M, coat, part))
    if what in OUTFITS:
        return who, 'overlap: '+what, {k: v for k, v in flat(overlap(outfit(what), M, coat, part)).items()}
    h = hair(what); H = P.idx['Head']; V = rotm(h.V, f['q'][H])+f['p'][H]; d, _ = depth(coat, V, h.F, h.F[::1] if len(h.F) < 9000 else coarse(h)); return who, 'hair at rest: '+what, {'deepest': mm(d.max()), 'points past 20 mm': int((d > .02).sum()), 'of': len(d)}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a != 'quick']; who = [w for w in [*K.FAMILY, *('big-'+k for k in K.FAMILY)] if not want or w in want]
    if 'quick' in sys.argv:
        for w, (scene, clips) in K.scenes(Scene).items():
            if w not in who or 'hold' not in clips: continue
            M, coat, part = pose_at(scene, scene.frame(0, clips['hold']['keys'])); print(w, *(f'\n   {k}: {v[0]}mm ({v[1]} pts) {v[2]}' for k, v in overlap(body(), M, coat, part).items()))
        sys.exit()
    from multiprocessing import Pool
    jobs = [(w, x) for w in who for x in (('try', 'body') if w.startswith('big-') else ('pickup', 'hold', 'walk', 'putdown', 'body', *OUTFITS, *HAIR))]; out = {}
    with Pool(4, maxtasksperchild=8) as pool:
        for w, k, v in pool.imap_unordered(one, jobs, chunksize=1): out.setdefault(w, {})[k] = v
    json.dump({'units': 'mm at the doll\'s own height of 1.9 m; the game draws her at 0.895 of it', 'who': {w: dict(sorted(out[w].items())) for w in who}}, open(HERE+'/evidence.json', 'w'), indent=1)
    for w in who: print(w, *('\n   '+k+': '+json.dumps(v) for k, v in sorted(out[w].items())))
