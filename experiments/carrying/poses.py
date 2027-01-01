"""The editable keys for Carrying them (build plan 2.16). Change these, then run bake.py and check.py.
Places are in the player's own units (she is 1.9 tall), y up, facing +z, her left at +x. Angles are degrees: x tips forward, y turns to her left, z leans.
at/turn place the little one's own middle, where it sits on the ground. A grip is a patch of its coat, found near `at`, with the way her fingers lie along it."""
import copy
import numpy as np
from rig import quat, unit, mul, euler

CLEAR = .07                       # how far a hand lifts off the coat when it changes its hold
D = np.pi/180; wave = lambda t, long, late=0: np.sin(2*np.pi*(t/long-late))
def lying(up, front):
    """a turn from where the top of its head points and where its front faces"""
    u = unit(up); f = np.asarray(front, float); f = unit(f-u*(f @ u)); return quat(np.stack([np.cross(u, f), u, f], 1))

STAND = {'pel': (0, 0, 0), 'tilt': (0, 0, 0), 'spine': (0, 0, 0), 'head': (0, 0, 0)}
LIFT = 1.6                        # how far under its hips a carried one's own floor is kept, in its own units
GROUND = .55                      # how far in front of her it sits waiting

DOWN = {'pel': (0, -.17, -.06), 'tilt': (24, 0, 0), 'spine': (40, 0, 0), 'head': (-46, 0, 0)}   # crouched, both feet where they were
FAMILY = {
  # a sandbag: all his weight against her chest, and she leans back to take it
  'bear': {
    'at': (.00, .50, .43), 'turn': (-4, 135, 4),
    'stand': {'pel': (0, -.008, -.015), 'tilt': (-3, 0, 0), 'spine': (-5, 0, 0), 'head': (2, 0, 7)},
    'down': DOWN, 'hands': {'L': (1.15, 1.44), 'R': (1.47, 1.8)},
    'pose': {'turn': {'head': (4, -46, 10), 'frontUpr.L': (30, 0, 0), 'frontUpr.R': (-50, 0, -20), 'hindUpr.L': (10, 0, 14), 'hindUpr.R': (10, 0, -14)}},
    'grips': {
      'up.L': {'at': (-.19, .17, .06), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'}, 'up.R': {'at': (.19, .17, .06), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'},
      'L': {'at': (.21, .67, .36), 'fingers': (-.6, .1, .8), 'along': 'her', 'elbow': (.55, -.35, .0)}, 'R': {'at': (-.20, .62, .36), 'fingers': (.6, -.1, .8), 'along': 'her', 'elbow': (-.55, -.35, .0)}}},
  # a scarf: over one shoulder, his tail round the back of her neck to the other
  'fox': {
    'at': (.25, 1.02, -.20), 'turn': lying((.35, -.05, 1), (-.15, -1, 0)),
    'stand': {'pel': (0, 0, 0), 'tilt': (0, 0, 0), 'spine': (2, 0, -4), 'head': (4, 8, -15)},
    'down': DOWN, 'hands': {'L': (1.0, 1.28), 'R': (1.3, 1.66, 2.6)},
    'pose': {'turn': {'ear1.R': (-35, 0, -75), 'ear2.R': (-20, 0, -15)}}, 'face': ((.16, 1, -.05), (.25, -.05, 1)),
    'lay': [{'bones': ['hips', 'chest', 'head'], 'path': [(.39, 1.05, -.08), (.54, 1.02, .07), (.66, .88, .20)], 'give': 1.7},
            {'bones': ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6'], 'path': [(0.305, 1.04, -0.191), (0.206, 1.03, -0.264), (0.099, 1.02, -0.304), (-0.022, 1.01, -0.314), (-0.14, 1.01, -0.288), (-0.249, 1.02, -0.216)], 'give': 1.7}],
    'grips': {
      'up.L': {'at': (-.15, .18, .05), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'}, 'up.R': {'at': (.15, .18, .05), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'},
      'L': {'at': (.52, .92, .26), 'fingers': (-.3, 1, 0), 'along': 'her'}, 'R': {'at': (-.28, .95, -.18), 'fingers': (.5, .6, -.6), 'along': 'her', 'on': ['tail5', 'tail6']}}},
  # looking back the way they came: her chin over a shoulder, one arm under her
  'bunny': {
    'at': (.37, .83, .37), 'turn': lying((.50, .74, -.50), (-.1, -.5, -1)),
    'stand': {'pel': (-.01, 0, -.01), 'tilt': (-1, 0, 0), 'spine': (-2, 15, -2), 'head': (2, -12, 3)},
    'down': DOWN, 'hands': {'R': (1.35, 1.65), 'L': (1.7, 2.05)},
    'pose': {'turn': {'head': (-20, 0, 14)}},
    'grips': {
      'up.L': {'at': (-.16, .24, .06), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'}, 'up.R': {'at': (.16, .24, .06), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'},
      'L': {'at': (.45, .80, .32), 'fingers': (-.5, .1, .9), 'along': 'her', 'elbow': (.6, -.4, .1)}, 'R': {'at': (.14, .80, .34), 'fingers': (.8, .3, .5), 'along': 'her', 'elbow': (-.5, -.4, .1)}}},
  # wet soap: laid along both palms, and never quite still
  'axolotl': {
    'at': (-.13, .79, .46), 'turn': lying((1, .10, .25), (0, -1, 0)),
    'stand': {'pel': (0, 0, -.01), 'tilt': (-1, 0, 0), 'spine': (-2, 0, 0), 'head': (12, 8, 0)},
    'down': DOWN, 'hands': {'L': (1.1, 1.38), 'R': (1.46, 1.88)},
    'pose': {}, 'face': ((.28, 1, -.1), (.55, -.12, 1)),
    'lay': [{'bones': ['tail1', 'tail2', 'tail3', 'tail4'], 'path': [(-.16, .80, .45), (-.25, .80, .44), (-.34, .77, .44), (-.42, .72, .46)], 'give': 1.2}],
    'grips': {
      'up.L': {'at': (-.13, .14, .05), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'}, 'up.R': {'at': (.13, .14, .05), 'held': False, 'fingers': (0, -.3, 1), 'along': 'her'},
      'L': {'at': (.08, .68, .42), 'fingers': (-.3, 0, 1), 'along': 'her', 'curl': .3}, 'R': {'at': (-.14, .68, .40), 'fingers': (.3, 0, 1), 'along': 'her', 'curl': .3}}},
}


bump = lambda t, at, wide: np.exp(-((t-at)/wide)**2)
# What each one does to the arms holding it. move: in her back's own space; tip: degrees; her: what she does about it. t is the time since it came to rest
def sandbag(t, long=6):                                    # he sinks a little with every breath, until she hitches him up again
    u = (t % long)/long; sag = np.interp(u, [0, .68, .80, 1], [0, 1, -.35, 0]); sag = sag*1.0; h = bump(t % long, .76*long, .22)
    return {'move': (0, -.014*sag, 0), 'tip': (0, 0, .8*wave(t, long)), 'her': {'pel': (0, .010*h, 0), 'spine': (-2.2*h, 0, 0), 'head': (1.2*h, 0, .8*wave(t, long))}}
def scarf(t, long=4): return {'move': (0, .002*wave(t, long), 0), 'tip': (0, 0, 0), 'her': {'spine': (.5*wave(t, long), 0, 0), 'head': (-.5*wave(t, long), 1.2*wave(t, long, .2), 1.0*wave(t, long, .1))}}
def lookout(t, long=4): return {'move': (0, .004*wave(t, long), 0), 'tip': (1.2*wave(t, long, .1), 0, 0), 'her': {'spine': (.6*wave(t, long), 0, .4*wave(t, long)), 'head': (-.5*wave(t, long), 0, -.6*wave(t, long))}}
def soap(t, long=5):                                       # he slides towards his heavy end, and she tips her hands to bring him back
    return {'move': (.014*wave(t, long), .004*wave(t, long/2, .1), 0), 'tip': (1.5*wave(t, long/2), 0, -3.2*wave(t, long, .08)), 'her': {'spine': (0, 1.6*wave(t, long, .1), -1.0*wave(t, long, .1)), 'head': (1.2*wave(t, long/2), 2.2*wave(t, long, .05), 0)}}
WEIGHT = {'bear': (sandbag, 6), 'fox': (scarf, 4), 'bunny': (lookout, 4), 'axolotl': (soap, 5)}
# the moment it arrives in her arms: how far she gives, and how far it does
ARRIVE = {'bear': ((-3.5, -.018), -.022), 'fox': ((1, -.004), -.006), 'bunny': ((-1, -.005), -.008), 'axolotl': ((-1.5, -.006), -.016)}
# the day it's too big. heave: degrees the front half comes up, and when
TOO_BIG = {
  'down': {'pel': (0, -.18, -.07), 'tilt': (17, 0, 0), 'spine': (32, 0, 0), 'head': (-38, 0, 0)}, 'heave': {'pel': (0, -.165, -.07), 'tilt': (17, 0, 0), 'spine': (32, 0, 0), 'head': (-34, 0, 5)},
  'after': {'pel': (0, 0, 0), 'tilt': (0, 0, 0), 'spine': (6, 0, 0), 'head': (10, 0, 9)}, 'rise': [(0, 0), (1.15, 0), (1.5, 6), (1.75, 2.5), (2.3, 13), (2.9, 12.6), (3.5, 0), (9, 0)],
  'bear': {'near': .585, 'pivot': -.17, 'seat': (.20, .30, .10)}, 'fox': {'near': .59, 'pivot': -.16, 'seat': (.17, .34, .08)}, 'bunny': {'near': .64, 'pivot': -.15, 'seat': (.17, .33, .19), 'her': {'down': {'pel': (0, -.18, -.08), 'tilt': (16, 0, 0), 'spine': (26, 0, 0), 'head': (-50, 0, 0)}, 'heave': {'pel': (0, -.165, -.08), 'tilt': (16, 0, 0), 'spine': (26, 0, 0), 'head': (-46, 0, 5)}}}, 'axolotl': {'near': .61, 'pivot': -.20, 'seat': (.16, .30, .14), 'her': {'down': {'pel': (0, -.18, -.08), 'tilt': (16, 0, 0), 'spine': (29, 0, 0), 'head': (-46, 0, 0)}, 'heave': {'pel': (0, -.165, -.08), 'tilt': (16, 0, 0), 'spine': (29, 0, 0), 'head': (-42, 0, 5)}}}}
SAY = {                                                     # what the page says as it happens. The player is always "you"
  'bear': {'pickup': [(0, 'He looks up. Down you go to meet him.'), (.85, 'Both hands on before he leaves the ground.'), (1.5, 'One hand at a time goes round him.'), (2.05, 'There. All of him, all at once.')], 'hold': [(0, 'He sinks a little with each breath. Then you hitch him up.')], 'walk': [(0, 'Walking. He stays heavy against your chest.')], 'putdown': [(0, 'Back down the way he came.'), (1.1, 'His feet touch the ground before you let go.')]},
  'fox': {'pickup': [(0, 'He looks up. Down you go to meet him.'), (.85, 'Both hands on before he leaves the ground.'), (1.5, 'Up and over your shoulder.'), (2.4, 'And there’s the end of his tail.')], 'hold': [(0, 'Tap Back to see his tail across your neck.')], 'walk': [(0, 'Walking. One hand for his chin, one for his tail.')], 'putdown': [(0, 'You let go of his tail, then bring him round.'), (1.5, 'His feet touch the ground before you let go.')]},
  'bunny': {'pickup': [(0, 'She looks up. Down you go to meet her.'), (.85, 'Both hands on before she leaves the ground.'), (1.4, 'One arm goes under her on the way up.'), (2.05, 'Chin over your shoulder.')], 'hold': [(0, 'Tap Back. She’s watching where you’ve been.')], 'walk': [(0, 'Walking. Her chin stays on your shoulder.')], 'putdown': [(0, 'Down from your shoulder, in both hands.'), (1.2, 'Her feet touch the ground before you let go.')]},
  'axolotl': {'pickup': [(0, 'He looks up. Down you go to meet him.'), (.85, 'Both hands on before he leaves the ground.'), (1.2, 'He tips onto his tummy, with a hand under each end.'), (2.05, 'Whoops. Got him.')], 'hold': [(0, 'He slides one way. You tip your hands to bring him back.')], 'walk': [(0, 'Walking, very carefully.')], 'putdown': [(0, 'Down he goes, both hands under him.'), (1.0, 'His feet touch the ground before you let go.')]},
  'try': [(0, 'Down you go, the same as always.'), (1.0, 'Both hands on. Up we go.'), (1.55, 'Hm.'), (1.9, 'Only the front half leaves the ground.'), (2.9, 'Gently back down.'), (4.0, 'Well. Look at you.')]}


def scenes(Scene, only=None):
    from rig import Player
    P = Player(); out = {}; ground = {'at': (0, 0, GROUND), 'turn': (0, 180, 0)}
    def legs(speed):
        def at(t):
            pose, root = P.clip('Walk', (t*speed) % P.long('Walk')); root['Root'] = np.array([0, root['Root'][1], 0]); return pose, root
        return at
    for fam, f in copy.deepcopy(FAMILY).items():
        if only and only != fam: continue
        f['pose']['looks'] = {'head': (-20, 0, 0)}; S = Scene(fam, f); H, L = f['stand'], f['down']; T = f['hands']; weigh, long = WEIGHT[fam]; (give, dip), drop = ARRIVE[fam]; way = f.get('way', {'at': (0, .30, .50), 'turn': (0, 180, 0)})
        riding = lambda w: {'stir': lambda t: w(t)['her'], 'ride': lambda t: (w(t)['move'], w(t)['tip'])}
        # ---- up ----
        up = lambda s: [(0, .12, 'free', 'free'), (.12, .85, 'free', 'up.'+s), (.85, T[s][0], 'up.'+s, 'up.'+s), *([(T[s][0], T[s][1], 'up.'+s, 'free'), (T[s][1], T[s][2], 'free', s)] if len(T[s]) == 3 else [(*T[s], 'up.'+s, s)]), (T[s][-1], 9, s, s)]
        land = lambda t: bump(t, 2.12, .20)-.35*bump(t, 2.5, .18)                         # it settles once, past where it will rest, and comes back
        pick = dict(body=[(0, STAND), (.75, L), (1.0, L), (1.8, H), (3.0, H)], little=[(0, ground), (1.0, ground), (1.4, way), (1.95, 'held'), (3.0, 'held')], k=[(0, 0), (1.15, 0), (1.95, 1), (3.0, 1)], keep=(.85, 1.95), L=up('L'), R=up('R'),
            stir=lambda t, land=land, give=give, dip=dip: {'pel': (0, dip*land(t), 0), 'spine': (give*land(t), 0, 0), 'head': (-.6*give*land(t), 0, 0)}, ride=lambda t, land=land, drop=drop: ((0, drop*land(t), 0), (0, 0, 0)))
        # ---- held ----
        stay = dict(body=[(0, H)], little=[(0, 'held')], k=[(0, 1)], L=[(0, 9, 'L', 'L')], R=[(0, 9, 'R', 'R')]); S.settle(S.frame(0, stay), {'L': 'L', 'R': 'R'}); S.settle([S.frame(t, pick) for t in (.9, T['L'][0]-.05)], {'L': 'up.L'}); S.settle([S.frame(t, pick) for t in (.9, T['R'][0]-.05)], {'R': 'up.R'})
        speed = .8; stride = P.long('Walk')/speed
        def step(t, w=weigh, long=long, stride=stride):                                     # two footfalls to a stride; what it carries dips just after each
            a = w(t/stride*long); two = wave(t, stride/2, .1); return {'move': np.array(a['move'])*.6+np.array([0, -.006*two, 0]), 'tip': np.array(a['tip'])*.6, 'her': {'spine': (.6*two, 0, 1.1*wave(t, stride)), 'head': (-.4*two, 0, -.9*wave(t, stride))}}
        # ---- down, the same way back, without the hurry ----
        O = max(x[-1] for x in T.values())+.15; G = O-1.0
        def back(s):
            t = [O-x for x in reversed(T[s])]; swap = [(t[0], t[1], s, 'free'), (t[1], t[2], 'free', 'up.'+s)] if len(t) == 3 else [(*t, s, 'up.'+s)]; return [(0, t[0], s, s), *swap, (t[-1], G+.22, 'up.'+s, 'up.'+s), (G+.22, G+.85, 'up.'+s, 'free'), (G+.85, 9, 'free', 'free')]
        put = dict(body=[(0, H), (max(.05, O-1.8), H), (G, L), (G+.25, L), (G+1.15, STAND), (G+1.4, STAND)], little=[(0, 'held'), (max(.02, O-1.95), 'held'), (O-1.4, way), (G, ground), (9, ground)], k=[(0, 1), (max(.02, O-1.95), 1), (O-1.15, 0), (9, 0)], keep=(O-1.95, G+.15), L=back('L'), R=back('R'))
        say = SAY[fam]
        out[fam] = (S, {'pickup': {'long': 3.0, 'keys': pick, 'say': say['pickup']}, 'hold': {'long': long, 'loop': True, 'keys': {**stay, **riding(weigh)}, 'say': say['hold']},
                        'walk': {'long': stride, 'loop': True, 'keys': {**stay, 'legs': legs(speed), **riding(step)}, 'say': say['walk']}, 'putdown': {'long': G+1.4, 'keys': put, 'say': say['putdown']}})
    for fam in FAMILY:
        if only and only != 'big-'+fam: continue
        from rig import I; S_names = {fam: [x['name'] for x in I['little']['budling-'+fam]['bones']]}; B = TOO_BIG; b = B[fam]; x, y, z = b['seat']; side = {-1: '.R', 1: '.L'}; g = lambda m: {'at': (m*x, y, z), 'held': False, 'on': [n for n in ('trunk', 'chest', 'bust', 'hips') if n in S_names[fam]]+['frontUpr'+side[m]], 'fingers': (0, -.3, 1), 'along': 'her'}
        B = {**B, **b.get('her', {})}; S = Scene(fam, {'stand': STAND, 'grips': {'under.L': g(-1), 'under.R': g(1)}, 'pose': {'turn': {}, 'looks': {'head': (b.get('looks', -24), 0, 0)}}}, 'budling-'+fam); rise = B['rise']
        from scipy.interpolate import PchipInterpolator
        up = PchipInterpolator(*zip(*rise))
        def spot(t, up=up, b=b):                                                            # it tips up about its own behind, which never leaves the ground, though she does scoot it an inch
            q = mul(euler(0, np.pi, 0), euler(-float(up(t))*D, 0, 0)); from rig import rot
            p = np.array([0, 0, b['pivot']]); return np.array([0, 0, b['near']-.03*float(up(t))/13])+rot(euler(0, np.pi, 0), p)-rot(q, p), q
        hand = lambda s: [(0, .12, 'free', 'free'), (.12, 1.0, 'free', 'under.'+s), (1.0, 3.6, 'under.'+s, 'under.'+s), (3.6, 4.2, 'under.'+s, 'free'), (4.2, 9, 'free', 'free')]
        keys = dict(body=[(0, STAND), (.85, B['down']), (1.15, B['down']), (1.5, {**B['down'], 'spine': (34, 0, 0)}), (1.8, B['down']), (2.3, B['heave']), (2.9, B['heave']), (3.5, B['down']), (4.4, B['after']), (5.2, B['after'])], little=[(0, ground), (9, ground)], little_at=spot, k=[(0, 0)], L=hand('L'), R=hand('R'),
            stir=lambda t: {'spine': (0, 0, 1.1*np.sin(t*21)*bump(t, 2.6, .22)), 'head': (0, 0, -1.1*np.sin(t*21)*bump(t, 2.6, .22))})
        S.settle(S.frame(2.6, keys), {'L': 'under.L', 'R': 'under.R'}); out['big-'+fam] = (S, {'try': {'long': 5.2, 'keys': keys, 'say': SAY['try']}})
    return out
