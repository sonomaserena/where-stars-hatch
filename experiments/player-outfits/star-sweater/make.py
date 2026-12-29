"""The Star Sweater (CH-12, build plan 2.19, kit 1): a sage jumper with a cream felt star, and brown corduroy trousers with turned-up cuffs.
From the repository root: python3 experiments/player-outfits/star-sweater/make.py OUT.glb   then finish.sh packs it for the phone."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from cloth import *
OUT = sys.argv[1] if len(sys.argv) > 1 else 'star-sweater.glb'
DYE = json.loads(Path(__file__).with_name('dyes.json').read_text())          # in linear light, fitted in the garden at noon
TAU = 2 * np.pi; ZC = .03

# ---------- the jumper's shape: half as wide, how far forward and back, at each height
H = np.array([.500, .560, .620, .680, .760, .840, .900, .950, .990, 1.030, 1.10])
A = np.array([.322, .331, .332, .327, .316, .302, .287, .267, .241, .214, .205]); F = np.array([.310, .320, .321, .316, .302, .280, .258, .238, .222, .212, .205]); B = np.array([.302, .312, .312, .307, .293, .272, .254, .240, .228, .216, .205])
from scipy.interpolate import PchipInterpolator as Curve
a_, f_, b_ = (Curve(H, q, extrapolate=True) for q in (A, F, B)); P = 2.35
t0 = np.linspace(0, TAU, 4001); sg = lambda q, p: np.sign(q) * np.abs(q) ** (2 / p)
def oval(t, a, f, b): s, c = np.sin(t), np.cos(t); return a * sg(s, P), np.where(c > 0, f, b) * sg(c, P)
x0, z0 = oval(t0, .32, .30, .29); ln = np.r_[0, np.cumsum(np.hypot(np.diff(x0), np.diff(z0)))]; turn = lambda u: np.interp(np.mod(u, 1), ln / ln[-1], t0)          # equal stitches all the way round
def torso(u, y, more=0.): x, z = oval(turn(u + .5), a_(y) + more, f_(y) + more, b_(y) + more); return np.c_[x, y, z + ZC]
inside = lambda p: np.c_[0 * p[:, 0], p[:, 1], np.full(len(p), ZC)]
W, R = 30, 8          # columns round, and rows up
Y0, Y1 = .585, 1.022
stitch = lambda u, v: stocking(u, v)[0]; rib = lambda u, v: ribbing(u, v)[0]
def facing(make, away):          # wound whichever way puts its lit side out. away: straight out from the middle
    m = make(1); k = np.arange(m['nu']) + m['nu'] * 2
    if (m['n0'][k] * away(m['base'][k])).sum() < 0: m = make(-1)
    if not turned(m): m['f'] = m['f'][:, ::-1]
    return m
def coat(m, pieces, shade, around=False):
    m['W'] = follow(m['v'], pieces); m['W'] = ring_mean(m['W'], m['nu']) if around else m['W']; m['c'] = np.c_[shade, np.ones(len(shade))]; m['turn'] = turned(m); m['grow'] = np.clip(m['h'], .05, 1) * shade.mean(1) ** 2; return m
def turned(m): a, b, c = (m['base'][m['f'][:, i]] for i in range(3)); return bool((np.cross(b - a, c - a) * m['n0'][m['f'][:, 0]]).sum() > 0)
def tone(m, k, seed, strength=.045):          # no two stitches are quite the same shade
    q = np.random.default_rng(seed).standard_normal(4096)[np.mod(k, 4096)]; return np.repeat((1 + strength * q)[:, None], 3, 1)
KNIT = ['Body|Knit']

us = np.linspace(0, W, W * 6 + 1); vs = np.linspace(0, R, R * 5 + 1)
body = tube(lambda u, v: torso(u / W, Y0 + (Y1 - Y0) * v / R), stitch, us, vs, lambda u, v: np.full(np.shape(u), .0165), lambda u, v: np.c_[u / 4, v / 4]); outward(body, inside)
y = body['base'][:, 1]; dark = (.62 + .38 * smooth(.0, .07, 1.005 - y)) * (.72 + .28 * smooth(.595, .640, y)); arm = np.hypot((y - .90) / .13, (np.abs(body['base'][:, 0]) - .27) / .10); dark = dark * (.70 + .30 * smooth(.3, 1.2, arm))
body = coat(body, KNIT, tone(body, stocking(body['u'], body['w_'])[1], 1) * dark[:, None])

# a band is one strip of rib that turns over at its edge and runs back up inside, so nobody sees a cut end. rows: (how far out from the shape, height)
def band(rows, n, place, amp, turns, seed, reach, world, away, shade=None, around=False, both=3):
    q = np.array(rows, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; o, h = Curve(d, q[:, 0]), Curve(d, q[:, 1]); us = np.linspace(0, n, n * 4 + 1); vs = np.linspace(0, d[-1], turns)
    end = lambda v: np.clip(v, 0, d[-1]); m = facing(lambda way: tube(lambda u, v: place(way * u / n, o(end(v)), h(end(v))), lambda u, v: rib(u, v / .034), us, vs, lambda u, v: amp * smooth(0, .03, d[-1] - reach - v + .03) * np.ones(np.shape(u)), lambda u, v: np.c_[u / 8, v / (world / n * 8)]), away)
    s = shade(m) if shade is not None else np.ones(len(m['v'])); lining = smooth(d[-1] - reach - .02, d[-1] - reach + .05, m['w_']); s = s * (1 - .55 * lining); m = coat(m, KNIT, tone(m, ribbing(m['u'], m['w_'] / .034)[1], seed) * s[:, None], around); m['grow'] = m['grow'] * (1 - lining); return m
flat = lambda p: p - inside(p)
hem = band([(-.012, .612), (.006, .607), (.016, .590), (.018, .560), (.014, .528), (.002, .512), (-.014, .512), (-.022, .528), (-.028, .570), (-.030, .620)], 52, lambda u, o, h: torso(u, h, o), .0100, 22, 2, .09, 2.02, flat)
collar_at = lambda u, o, h: (lambda x, z: np.c_[x, h - .010 * np.cos(turn(u + .5)) * smooth(1.0, 1.08, h), z + ZC])(*oval(turn(u + .5), .206 + o, .208 + o, .206 + o))          # a little lower in front
neck = band([(.014, .984), (.030, .996), (.036, 1.022), (.034, 1.050), (.026, 1.076), (.012, 1.088), (-.006, 1.088), (-.018, 1.074), (-.026, 1.040), (-.030, 1.000)], 42, collar_at, .0100, 22, 3, .09, 1.5, flat)
# the bottom of the collar is closed, so looking down behind the neck you see wool, not grass
ring = np.linspace(0, TAU, 25)[:-1]; disc = np.vstack([[0, 1.030, ZC], np.c_[.200 * np.sin(ring), np.full(24, 1.022), .200 * np.cos(ring) + ZC]]); k = np.arange(24)
plug = {'v': disc, 'n': np.tile([0, 1., 0], (25, 1)), 'uv': disc[:, [0, 2]] / .27, 'f': np.c_[np.zeros(24, int), k + 1, (k + 1) % 24 + 1], 'c': np.tile([.42, .42, .42, 1.], (25, 1)), 'W': follow(disc, KNIT)}

# ---------- the sleeves, along the arm: x from inside the shoulder to the wrist
X = np.array([.06, .14, .20, .26, .32, .40, .48, .55, .60, .66, .72]); UP = np.array([.060, .076, .089, .100, .110, .116, .115, .110, .106, .103, .10]); DOWN = np.array([.09, .100, .106, .109, .112, .114, .113, .109, .105, .102, .10]); DEEP = np.array([.10, .112, .118, .121, .124, .125, .123, .118, .112, .106, .10]); MID = np.array([.955, .952, .949, .946, .943, .940, .938, .937, .936, .935, .935])
up_, dn_, dp_, md_ = (Curve(X, q, extrapolate=True) for q in (UP, DOWN, DEEP, MID))
def arm_at(side, u, x, more=0.): t = TAU * u; c, s = np.cos(t), np.sin(t); return np.c_[side * x, md_(x) + np.where(c > 0, up_(x) + more, dn_(x) + more) * c, .021 + (dp_(x) + more) * s]
core = lambda side: lambda p: np.c_[p[:, 0], md_(np.abs(p[:, 0])), np.full(len(p), .021)]
SW, SR = 12, 9; sleeves, cuffs, ends = [], [], []
for side in (1, -1):
    us, vs = np.linspace(0, SW, SW * 6 + 1), np.linspace(0, SR, SR * 5 + 1); way = -side
    m = tube(lambda u, v: arm_at(side, way * u / SW + .5, .59 - .49 * v / SR), stitch, us, vs, lambda u, v: np.full(np.shape(u), .0165), lambda u, v: np.c_[u / 4, v / 4]); outward(m, core(side)); x = np.abs(m['base'][:, 0]); y = m['base'][:, 1]
    W_ = follow(m['v'], KNIT); near = smooth(.26, .34, x)[:, None]; below = (1 - smooth(.24, .38, x)) * smooth(0, .10, .94 - y); dark = (.74 + .26 * smooth(.0, .035, .575 - x)) * (1 - .30 * below)
    m = coat(m, KNIT, tone(m, stocking(m['u'], m['w_'])[1], 5 + side) * dark[:, None]); m['W'] = W_ * (1 - near) + ring_mean(W_, m['nu']) * near; sleeves.append(m)
    c = band([(-.010, .575), (.008, .580), (.016, .594), (.018, .622), (.015, .650), (.006, .667), (-.004, .669), (-.012, .660), (-.018, .638), (-.020, .610)], 22, lambda u, o, h: arm_at(side, u + .5, h, o), .0100, 20, 8 + side, .055, .86, lambda p: p - core(side)(p), around=True); cuffs.append(c)
    e = np.vstack([[side * .640, md_(.64), .021], arm_at(side, np.arange(20) / 20, np.full(20, .634), -.016)]); k = np.arange(20); f = np.c_[np.zeros(20, int), k + 1, (k + 1) % 20 + 1]; nrm = np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0]); f = f if nrm[0] * side > 0 else f[:, ::-1]
    ends.append({'v': e, 'n': np.tile([side, 0, 0.], (21, 1)), 'uv': e[:, [1, 2]] / .27, 'f': f, 'c': np.tile([.40, .40, .40, 1.], (21, 1)), 'W': np.repeat(follow(e, KNIT).mean(0)[None], 21, 0)})

# ---------- the corduroys. Each leg widens at the top into half the seat, and the two halves meet in a seam
LY = np.array([.12, .16, .22, .30, .38, .42, .46, .50, .58, .66, .73]); OUT_ = np.array([.160, .161, .160, .160, .160, .161, .160, .152, .132, .122, .120]); FR = np.array([.196, .198, .198, .204, .214, .220, .222, .216, .200, .195, .195]); BK = np.array([.196, .198, .198, .202, .212, .218, .222, .218, .206, .200, .200]); IN = np.array([.138, .138, .139, .144, .152, .164, .177, .1795, .1795, .1795, .1795]); SQ = np.array([2.5, 2.5, 2.5, 2.5, 2.5, 2.9, 4.2, 6.5, 9, 9, 9])
lo, lf, lb, li, lq = (Curve(LY, q, extrapolate=True) for q in (OUT_, FR, BK, IN, SQ))
def leg_line(t, y, more=0.):
    s, c = np.sin(t), np.cos(t); p = np.where(s > 0, 2.5, lq(y)); wide = np.where(s > 0, lo(y) + more, np.minimum(li(y) + more, .1795)); return wide * np.sign(s) * np.abs(s) ** (2 / p), (np.where(c > 0, lf(y), lb(y)) + more) * np.sign(c) * np.abs(c) ** (2 / p)
from scipy.ndimage import map_coordinates
def even(y): x, z = leg_line(t0, np.full(len(t0), y)); d = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; return np.interp(np.linspace(0, 1, 721), d / d[-1], t0)
EVEN = np.array([even(y) for y in np.linspace(.10, .74, 65)])          # ribs the same distance apart all the way round, at every height
def leg_at(side, u, y, more=0.): u, y = np.broadcast_arrays(np.asarray(u, float), np.asarray(y, float)); x, z = leg_line(map_coordinates(EVEN, [(y - .10) * 100, np.mod(u, 1) * 720], order=1, mode='nearest'), y, more); return np.c_[side * (.18 + x), y, .038 + z]
mid = lambda side: lambda p: np.c_[np.full(len(p), side * .18), p[:, 1], np.full(len(p), .038)]
def ride(W, y, side, most=.95):          # a turned-up cuff rests on the shoe, so when the foot tips it tips too, or its hoop would hang out at the sides. The leg eases into that above it
    k = (most * (1 - smooth(.24, .42, y)))[:, None]; foot = np.zeros(22); foot[BONE['Foot.L' if side > 0 else 'Foot.R']] = 1; return W * (1 - k) + foot * k
def tuck(W, p, most=.95):          # sitting down, the trousers' tops stay with the hips, under the jumper, or the thighs would lift them through its hem
    k = (most * smooth(.32, .50, p[:, 1]) * smooth(-.10, .10, p[:, 2]))[:, None]; hips = np.zeros(22); hips[BONE['Pelvis']] = 1; return W * (1 - k) + hips * k
CLOTH = ['Body|Cloth felt']; NR = 42; legs, ups, soles = [], [], []
fold = lambda p, side: 1 - .30 * np.exp(-((p[:, 0] * side) / .045) ** 2) * smooth(.40, .47, p[:, 1])
for side in (1, -1):
    us = np.linspace(0, NR, NR * 3 + 1); vs = np.r_[np.linspace(0, .74, 12), .87, 1]; T0, T1 = .185, .700      # fewer rows where the jumper covers them
    m = tube(lambda u, v: leg_at(side, side * u / NR + .5, T0 + (T1 - T0) * v), lambda u, v: cord(u, v)[0], us, vs, lambda u, v: np.full(np.shape(u), .0062), lambda u, v: np.c_[u / 8, v * (T1 - T0) / .24]); outward(m, mid(side)); y = m['base'][:, 1]
    d = (.80 + .20 * smooth(.02, .07, y - .20)) * (.62 + .38 * smooth(.0, .05, .525 - y)) * fold(m['base'], side); Wt = follow(m['v'], CLOTH); far = (1 - smooth(.34, .42, y))[:, None]; m = coat(m, CLOTH, tone(m, m['u'].astype(int), 20 + side, .05) * d[:, None]); m['W'] = tuck(ride(Wt * (1 - far) + ring_mean(Wt, m['nu']) * far, y, side), m['base']); legs.append(m)
    q = np.array([(.002, .236), (.013, .232), (.020, .218), (.021, .192), (.018, .168), (.008, .154), (-.004, .153), (-.012, .162), (-.014, .190), (-.015, .235)]); dd = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; o, h = Curve(dd, q[:, 0]), Curve(dd, q[:, 1]); vs = np.linspace(0, dd[-1], 15); cl = lambda v: np.clip(v, 0, dd[-1])
    c = facing(lambda way: tube(lambda u, v: leg_at(side, way * u / NR + .5, h(cl(v)), o(cl(v))), lambda u, v: cord(u, v)[0], us, vs, lambda u, v: .0072 * smooth(0, .03, dd[-1] - .075 - v + .03) * np.ones(np.shape(u)), lambda u, v: np.c_[u / 8, v / .24]), lambda p: p - mid(side)(p)); lining = smooth(dd[-1] - .10, dd[-1] - .04, c['w_'])
    c = coat(c, CLOTH, tone(c, c['u'].astype(int), 30 + side, .05) * (1 - .5 * lining)[:, None] * 1.04, True); c['grow'] *= 1 - lining; c['W'] = ride(c['W'], np.zeros(len(c['v'])), side); ups.append(c)
    # the leg is closed inside its cuff, so a lifted foot shows dark cloth and never daylight
    k = np.arange(24); e = np.vstack([[side * .18, .205, .038], leg_at(side, k / 24, np.full(24, .196), -.006)]); f = np.c_[np.zeros(24, int), k + 1, (k + 1) % 24 + 1]; f = f if np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0])[1] < 0 else f[:, ::-1]
    soles.append({'v': e, 'n': np.tile([0, -1., 0], (25, 1)), 'uv': e[:, [0, 2]] / .24, 'f': f, 'c': np.tile([.36, .36, .36, 1.], (25, 1)), 'W': ride(np.repeat(follow(e, CLOTH).mean(0)[None], 25, 0), np.zeros(25), side)})

# ---------- the star: raised felt, on the front only, lying along the chest
SY, SR_ = .800, .130
def star_edge(t):          # five plump points
    k = np.mod(t / TAU * 5 + .5, 1) - .5; w = np.abs(k) * 2; return SR_ * (.99 * (.50 / (.50 + w * .62 * (1 + .25 * (1 - w)))) ** 1.08 + .004)
n, r = 120, 9; t = np.linspace(0, TAU, n + 1)[:-1]; prof = [(.14, .0215), (.30, .0212), (.48, .0206), (.66, .0194), (.80, .0172), (.92, .0132), (.985, .0072), (1.0, .0010), (.985, -.0060)]
from scipy.ndimage import gaussian_filter1d
edge = gaussian_filter1d(star_edge(t), 1.1, mode='wrap'); V2, Hh = [np.zeros((1, 2))], [np.array([.0200])]
for q, h in prof: V2.append(np.c_[np.sin(t), np.cos(t)] * (edge * q)[:, None]); Hh.append(np.full(n, h))
V2, Hh = np.vstack(V2), np.concatenate(Hh); th = np.arctan2(V2[:, 0], V2[:, 1]); off = np.abs(np.mod(th / TAU * 5 + .5, 1) - .5) * TAU / 5; far_ = np.hypot(*V2.T); Hh = Hh + (Hh > .012) * (.0022 * np.exp(-(far_ * np.sin(np.minimum(off, 1.5)) / .014) ** 2) - .0008)          # a soft ridge out to each point
k = np.arange(n); f = [np.c_[np.zeros(n, int), (k + 1) % n + 1, k + 1]]
for i in range(len(prof) - 1): a, b = 1 + i * n, 1 + (i + 1) * n; f += [np.c_[a + k, a + (k + 1) % n, b + k], np.c_[a + (k + 1) % n, b + (k + 1) % n, b + k]]
f = np.vstack(f); tilt = .10; ca, sa = np.cos(tilt), np.sin(tilt); V2 = V2 @ np.array([[ca, -sa], [sa, ca]]).T
def chest(x, y):          # the front of the jumper at a height and a width, over the tops of the stitches
    a, fr = a_(y) + .0150, f_(y) + .0150; return ZC + fr * np.clip(1 - np.abs(x / a) ** P, 0, 1) ** (1 / P)
def on_chest(x, y, h): e = 1e-3; z = chest(x, y); g = np.c_[-(chest(x + e, y) - chest(x - e, y)) / (2 * e), -(chest(x, y + e) - chest(x, y - e)) / (2 * e), np.ones(len(x))]; g /= np.linalg.norm(g, axis=1)[:, None]; return np.c_[x, y, z] + g * h[:, None], g
p, g = on_chest(V2[:, 0], V2[:, 1] + SY, Hh); a, b, c = (p[f[:, i]] for i in range(3)); fn = np.cross(b - a, c - a); f = f if (fn[:, 2] > 0).mean() > .5 else f[:, ::-1]; fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); nn = np.zeros_like(p); [np.add.at(nn, f[:, i], fn) for i in range(3)]; nn /= np.linalg.norm(nn, axis=1)[:, None]
rim = np.concatenate([[1.], np.repeat([1., 1., 1., 1., .99, .96, .88, .72, .55], n)]); star = {'v': p, 'n': nn, 'uv': V2 / .30 + .5, 'f': f, 'c': np.c_[np.repeat(rim[:, None], 3, 1), np.ones(len(p))], 'W': follow(p, KNIT, 40), 'grow': np.ones(len(p)), 'h': np.ones(len(p))}
# the jumper under the star is a little shaded, as if it were really sewn on
q = body['v']; rel = np.c_[q[:, 0], q[:, 1] - SY] @ np.array([[ca, -sa], [sa, ca]]); th = np.arctan2(rel[:, 0], rel[:, 1]); gap = np.hypot(*rel.T) - np.interp(np.mod(th, TAU), np.r_[t, TAU], np.r_[edge, edge[0]]); body['c'][:, :3] *= (1 - .34 * (1 - smooth(-.004, .020, gap)) * (q[:, 2] > ZC))[:, None]

# ---------- thread, wool and halo
sage, brown, cream = (np.array(DYE[k]) for k in ('sage', 'brown', 'cream')); knits = [body, *sleeves]; bands = [hem, neck, *cuffs]
halo = [fuzz(m, (3, 3), .0085, np.clip(sage * .92, 0, 1)) for m in knits] + [fuzz(m, (4, 2), .0060, np.clip(sage * .92, 0, 1), some=.9) for m in bands]
for m in knits + bands + legs + ups + [star]: m['size'] = np.linalg.norm(np.cross(m['v'][m['f'][:, 1]] - m['v'][m['f'][:, 0]], m['v'][m['f'][:, 2]] - m['v'][m['f'][:, 0]]), axis=1).sum()
wool = lambda ms, count, colour, **o: [strands(m, max(6, round(count * m['size'] / sum(q['size'] for q in ms))), colour, **o) for m in ms]
loose = wool(knits + bands, 3000, np.clip(sage * .88, 0, 1)) + wool(legs + ups, 2000, np.clip(brown * .8, 0, 1), long=.026) + wool([star], 260, np.clip(cream * .85, 0, 1), long=.016, lift=.06, stray=.05)
def joined(ms): n, o = 0, {k: [] for k in ms[0] if k in ('v', 'n', 'uv', 'f', 'W', 'c')}; [(([o[k].append(m[k]) for k in o if k != 'f']), o['f'].append(m['f'] + sum(len(q['v']) for q in ms[:i]))) for i, m in enumerate(ms)]; return tidy({k: np.vstack(v) for k, v in o.items()})
mask = {'alphaMode': 'MASK', 'alphaCutoff': .3}
def yarn_fuzz():          # the printed fibres she already wears
    r = BODY.read_bytes(); n = struct.unpack('<I', r[12:16])[0]; G = json.loads(r[20:20 + n]); i = next(q for q in G['images'] if q['name'] == 'Fuzz yarn'); v = G['bufferViews'][i['bufferView']]; o = 28 + n + v.get('byteOffset', 0); return Image.open(io.BytesIO(r[o:o + v['byteLength']])).convert('RGBA')
write(OUT, [
    ('Star Sweater', [('Knit', joined(knits + [plug, *ends])), ('Ribbing', joined(bands)), ('Star', joined([star]))]),
    ('Corduroys', [('Corduroy', joined(legs + ups + soles))]),
    ('Fuzz.1', [('Fuzz', joined(halo))]), ('Loose wool', [('Loose', joined(loose))])],
    {'Knit': ('Knit', sage, tile('stocking', 4, 4, .272, plies=3), {}), 'Ribbing': ('Ribbing', sage, tile('ribbing', 8, 8, .30, plies=2), {}), 'Star': ('Cloth felt', cream, tile('felt', 1, 1, .30, 256), {}), 'Corduroy': ('Cloth felt', brown, tile('cord', 8, 1, .24), {}),
     'Fuzz': ('Fuzz.1 Knit', (1, 1, 1), [yarn_fuzz()], mask), 'Loose': ('Loose wool', (1, 1, 1), None, {'doubleSided': True})})
