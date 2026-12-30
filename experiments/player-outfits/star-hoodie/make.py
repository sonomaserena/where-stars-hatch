"""Star Hoodie, CH-15, kit 4. Adapted from Green Overalls.
The same fitted body, ring weights, wrist lining and turned legs stay in CH-10 rest space.
Run finish.sh to export the full and light models."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from scipy.interpolate import PchipInterpolator as Curve
from scipy.ndimage import map_coordinates
from cloth import *
OUT = sys.argv[1] if len(sys.argv) > 1 else 'star-hoodie.glb'
DYE = json.loads(Path(__file__).with_name('dyes.json').read_text())          # in linear light, fitted in the garden at noon
TAU = 2 * np.pi; A3 = lambda *q: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in q]), -1)
unit = lambda n: n / np.maximum(np.linalg.norm(n, axis=-1), 1e-12)[..., None]
mix = lambda a, b, k: a + (b - a) * k

# ---------- the suit's shape. s runs from the middle of the front (0), past the side seam (.5), to the middle of the back (1). y is the height
YC, ZC = .452, .036          # where the legs part
Y_ = np.array([.40, .46, .52, .58, .64, .70, .76, .82, .88, .94, .99, 1.05]); W_ = np.array([.338, .337, .332, .322, .306, .288, .284, .286, .278, .256, .226, .190])
F_ = np.array([.214, .222, .230, .234, .230, .222, .222, .226, .220, .206, .192, .180]); B_ = np.array([.214, .226, .236, .236, .226, .210, .206, .208, .204, .196, .188, .180])
wa, fa, ba = (Curve(Y_, q, extrapolate=True) for q in (W_, F_, B_)); P = 2.35
sg = lambda q, p: np.sign(q) * np.abs(q) ** (2 / p); QT = np.linspace(0, np.pi / 2, 241)
def quarters(x, z):          # the angle at each even step along a quarter of the way round
    d = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; return np.interp(np.linspace(0, 1, 241), d / d[-1], QT)
YT = np.linspace(.10, 1.10, 101); FT = np.array([quarters(wa(max(y, .40)) * sg(np.sin(QT), P), fa(max(y, .40)) * sg(np.cos(QT), P)) for y in YT]); BT = np.array([quarters(wa(max(y, .40)) * sg(np.cos(QT), P), -ba(max(y, .40)) * sg(np.sin(QT), P)) for y in YT])
def trunk(s, y):
    y2 = np.maximum(y, .40); front = s < .5; q = np.where(front, s * 2, s * 2 - 1) * 240; t = np.where(front, map_coordinates(FT, [(y - .10) * 100, q], order=1, mode='nearest'), map_coordinates(BT, [(y - .10) * 100, q], order=1, mode='nearest'))
    x = wa(y2) * np.where(front, sg(np.sin(t), P), sg(np.cos(t), P)); z = np.where(front, fa(y2) * sg(np.cos(t), P), -ba(y2) * sg(np.sin(t), P)); return x, z + ZC
LY = np.array([.12, .16, .22, .30, .38, .46]); lo, lf, lb, li = (Curve(LY, q, extrapolate=True) for q in ([.160, .162, .163, .163, .162, .160], [.196, .198, .199, .204, .210, .214], [.196, .198, .199, .203, .209, .214], [.138, .138, .139, .144, .152, .160]))
CUT = np.radians(52)          # how far round the inside of the leg its front and back seams sit
def leg_ring(t, y, more=0.): sn, c = np.sin(t), np.cos(t); return .18 + np.where(sn > 0, lo(y) + more, li(y) + more) * sg(sn, 2.5), .038 + (np.where(c > 0, lf(y), lb(y)) + more) * sg(c, 2.5)
arch = lambda y: 1 - np.sqrt(np.clip(1 - np.clip((y - (YC - .10)) / .10, 0, 1) ** 2, 0, 1))          # the legs part in a round arch
def suit(s, y):          # her left half
    s, y = np.broadcast_arrays(np.asarray(s, float), np.asarray(y, float)); x, z = trunk(np.clip(s, 0, 1), y); t = np.where(s < .5, mix(-CUT, np.pi / 2, s * 2), mix(np.pi / 2, np.pi + CUT, s * 2 - 1)); lx, lz = leg_ring(t, np.minimum(y, .46))
    near = smooth(.0, .22, np.minimum(s, 1 - s)); k = mix(arch(y), smooth(YC - .15, YC + .03, y), near); k = np.where((y >= YC) & (near < 1), np.maximum(k, mix(1., k, near)), k); return A3(mix(lx, x, k), y, mix(lz, z, k))
def inner(q, y):          # the inside of the leg, from the back seam (0) to the front one (1). It ends in the seam between the legs
    q, y = np.broadcast_arrays(np.asarray(q, float), np.asarray(y, float)); t = mix(np.pi + CUT, TAU - CUT, q); lx, lz = leg_ring(t, np.minimum(y, .46)); f, b = suit(0., np.full(1, YC))[0], suit(1., np.full(1, YC))[0]; k = arch(y); return A3(mix(lx, 0., k), y - .012 * np.sin(np.pi * q) * smooth(YC - .10, YC, y), mix(lz, mix(b[2], f[2], q), k))
top = Curve([0, .035, .10, .165, .23, .35, .5, .75, 1.], [.918, .938, .985, 1.018, 1.030, 1.034, 1.036, 1.036, 1.036])          # covered by the neckband

def normal(fn, u, v, e=1e-3): return unit(np.cross(fn(u + e, v) - fn(u - e, v), fn(u, v + e) - fn(u, v - e)))
def on(s, y, h=0.):          # a place on the suit, h above it. s below 0 is her right
    s, y = np.broadcast_arrays(np.asarray(s, float), np.asarray(y, float)); m = np.where(s < 0, -1., 1.); a = np.abs(s); m = np.where(a > 1, -m, m); a = np.where(a > 1, 2 - a, a); c = np.clip(a, .002, .998); n = normal(suit, c, y, 1.5e-3); p = suit(a, y); n = n * np.where((n * (p - [0, 0, ZC])).sum(-1) < 0, -1., 1.)[..., None]
    n[..., 0] *= smooth(-.002, .03, np.minimum(a, 1 - a)); n = unit(n); q = p + n * np.asarray(h, float)[..., None] if np.ndim(h) else p + n * h; return q * A3(m, 1., 1.), n * A3(m, 1., 1.)
HALF = .86          # half the way round, for pictures and for turning widths into s
wide = lambda x: x / HALF

# ---------- what follows what
KNIT, CLOTH = ['Body|Knit'], ['Body|Cloth felt']; SWAP = [NAMES.index(n[:-1] + {'L': 'R', 'R': 'L'}[n[-1]]) if n[-2] == '.' else i for i, n in enumerate(NAMES)]
def even(fn): return lambda v: (fn(v) + fn(v * [-1, 1, 1])[:, SWAP]) / 2          # both sides alike, so the middle seams never part
over = even(lambda v: follow(v, KNIT)); under = even(lambda v: follow(v, CLOTH))
one = lambda n: np.eye(22)[BONE[n]]
def suit_weights(p):
    y = p[:, 1]; W = mix(under(p), over(p), smooth(.60, .74, y)[:, None]); side = np.where(p[:, 0] < 0, 'R', 'L')
    ring = np.zeros_like(W)          # below the knee a leg turns as one hoop, and its end rides on the shoe
    for sd in 'LR':
        m = side == sd; kn = smooth(.27, .39, y[m])[:, None]; ring[m] = one('Shin.' + sd) * (1 - kn) + one('Thigh.' + sd) * kn; low = (1 - smooth(.36, .44, y[m]))[:, None]; W[m] = mix(W[m], ring[m], low); ride = (.95 * (1 - smooth(.26, .43, y[m])))[:, None]; W[m] = mix(W[m], one('Foot.' + sd), ride)
    return W / W.sum(1)[:, None]

# ---------- pieces of cloth
def sheet(fn, us, vs, uv, out, shade=None, e=1e-3, weights=None, nrm=None):
    U, V = np.meshgrid(us, vs); u, v = U.ravel(), V.ravel(); p = fn(u, v); eu, ev = (us[-1] - us[0]) * e, (vs[-1] - vs[0]) * e; n = unit(np.cross(fn(u + eu, v) - fn(u - eu, v), fn(u, v + ev) - fn(u, v - ev))); n = nrm(u, v, p, n) if nrm else n; f = grid(len(us), len(vs))
    a, b, c = (p[f[:, i]] for i in range(3)); g = np.cross(b - a, c - a); mid = (a + b + c) / 3; way = out(mid)
    if (g * way).sum() < 0: f = f[:, ::-1]
    if (n * out(p)).sum() < 0: n = -n
    s = np.ones(len(p)) if shade is None else shade(u, v, p) * np.ones(len(p)); m = {'v': p, 'n': n, 'uv': uv(u, v), 'f': f, 'c': np.c_[np.repeat(np.clip(s, 0, 1)[:, None], 3, 1), np.ones(len(p))], 'grow': np.clip(s, .05, 1) ** 2}
    if weights is not None: m['W'] = weights(p)
    return m
def flipx(m): r = dict(m); r['v'], r['n'] = m['v'] * [-1, 1, 1], m['n'] * [-1, 1, 1]; r['f'] = m['f'][:, ::-1]; r['W'] = m['W'][:, SWAP]; r['uv'] = m['uv'] * [-1, 1]; return r
from_axis = lambda p: p - np.c_[0 * p[:, 0], p[:, 1], np.full(len(p), ZC)]
WORLD = .30; uvS = lambda s, y: np.c_[s * 3., y / WORLD]          # three squares to a side, so the felt meets itself behind
hush = lambda x, x0, r, k: 1 - k * np.exp(-((x - x0) / r) ** 2)          # a soft shadow along a line

def suit_shade(s, y): a = np.abs(s); mid = np.minimum(a, 1 - a); return hush(y, .64, .018, .24) * (1 - .32 * np.exp(-((y - YC) / .05) ** 2 - (mid / .10) ** 2)) * (.72 + .28 * smooth(.20, .29, y)) * (1 - .30 * np.exp(-((y - .86) / .09) ** 2 - ((a - .5) / .09) ** 2)) * (1 - .10 * np.exp(-(mid / .012) ** 2))
rows = np.r_[np.linspace(.185, .30, 7), np.linspace(.315, .47, 13)[:-1], np.linspace(.47, .67, 13)[:-1], .67, .70, .735, .755, np.linspace(.775, .885, 6)]; ROWS = len(rows); NT = 7
rows[np.argmin(np.abs(rows - YC))] = YC; IC = int(np.argmin(np.abs(rows - YC)))
def gather(s, y): return .0035 * np.sin(s * TAU * 11 + 1.3 * np.sin(s * 9)) * (np.exp(-((y - .640) / .040) ** 2) + .8 * np.exp(-((y - .770) / .030) ** 2)) * smooth(.05, .14, np.minimum(s, 1 - s))          # the waist draws in
def main_at(s, v):
    y = np.interp(v, np.arange(ROWS), rows); t = np.clip(v - (ROWS - 1), 0, NT) / NT; y = np.where(v > ROWS - 1, mix(rows[-1], top(np.clip(s, 0, 1)), t), y); y = np.where(v < 0, rows[0] + v * .02, y); return y
def main_p(s, v): s = np.clip(s, 0, 1); y = main_at(s, v); q, n = on(s, y); return q + n * gather(s, y)[:, None]
def main_n(s, v, p, n):
    y = main_at(s, v); q, m = on(s, y); n = n * np.where((n * m).sum(1) < 0, -1., 1.)[:, None]; bad = (s < .003) | (s > .997) | (v < .01) | (v > ROWS - 1 + NT - .01); n = np.where(bad[:, None], m, n); mid = (np.minimum(s, 1 - s) < 1e-6) & (y >= YC); n[mid, 0] = 0; return unit(n)
S_ = np.unique(np.r_[0, .012, .035, .065, .10, np.linspace(.135, .865, 28), .90, .935, .965, .988, 1])
main = sheet(main_p, S_, np.arange(ROWS + NT), lambda s, v: uvS(s, main_at(s, v)), from_axis, lambda s, v, p: suit_shade(s, main_at(s, v)), weights=suit_weights, nrm=main_n)
leg_mid = lambda p: p - np.c_[np.full(len(p), .18), p[:, 1], np.full(len(p), .038)]
IQ = np.linspace(0, 1, 13); ins = sheet(lambda q, v: inner(np.clip(q, 0, 1), np.interp(v, np.arange(IC + 1), rows[:IC + 1])), IQ, np.arange(IC + 1), lambda q, v: np.c_[q * .34, np.interp(v, np.arange(IC + 1), rows[:IC + 1])] / WORLD, leg_mid, lambda q, v, p: (.62 + .38 * smooth(0, .12, YC - p[:, 1])) * (.72 + .28 * smooth(.20, .29, p[:, 1])), weights=suit_weights)
# the inside leg shares its edge points with the rest, so there's one light across the seam. Across the top it faces straight down
g = len(S_); nq = len(IQ); nn = ins['n'].reshape(IC + 1, nq, 3); mn = main['n'].reshape(-1, g, 3)
join_inseam(main, ins, g, IC, nq)
nn[-1, 1:-1] = [0, -1., 0]
for r in range(IC): b, f = unit(nn[r, 1] + mn[r, -1]), unit(nn[r, -2] + mn[r, 0]); nn[r, 0] = mn[r, -1] = b; nn[r, -1] = mn[r, 0] = f
nn[-1, 0], nn[-1, -1] = unit(np.array([0, -.8, -.6])), unit(np.array([0, -.8, .6]))
main['grow'][main['v'][:, 1] < .2] = 0; SUIT = [main, ins, flipx(main), flipx(ins)]
hold_v = np.vstack([m['v'] for m in SUIT]); hold_w = np.vstack([m['W'] for m in SUIT]); HOLD = cKDTree(hold_v)
def cling(p, k=8): d, i = HOLD.query(p, k); s = 1 / (d + .006) ** 2; return np.einsum('ij,ijk->ik', s / s.sum(1)[:, None], hold_w[i])          # sewn on: it goes where the suit under it goes
def cord_line(p, n, r, shade=1., sides=6, closed=False, flat=1., W=None, uvw=None):
    """A thin roll along a path, half sunk. p: points, n: which way is out."""
    p = np.asarray(p, float); k = len(p); d = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    if not closed: d[0], d[-1] = p[1] - p[0], p[-1] - p[-2]
    d = unit(d); b = unit(np.cross(d, n)); nn = np.cross(b, d); t = np.arange(sides + 1) / sides * TAU; r = np.broadcast_to(r, k)[:, None, None]
    o = b[:, None] * np.cos(t)[None, :, None] + nn[:, None] * np.sin(t)[None, :, None] * flat; v = p[:, None] + o * r; nr = unit(b[:, None] * np.cos(t)[None, :, None] + nn[:, None] * np.sin(t)[None, :, None] / flat); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    if closed: v = np.concatenate([v, v[:1]]); nr = np.concatenate([nr, nr[:1]]); L = np.r_[L, L[-1] + np.linalg.norm(p[0] - p[-1])]
    K = len(v); f = grid(sides + 1, K); v, nr = v.reshape(-1, 3), nr.reshape(-1, 3); a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f if (a * nr[f[:, 0]]).sum() > 0 else f[:, ::-1]
    base = np.concatenate([p, p[:1]]) if closed else p; w = cling(base) if W is None else (np.concatenate([W, W[:1]]) if closed else W); sh = np.broadcast_to(shade, K)
    return {'v': v, 'n': nr, 'uv': np.c_[np.tile(t / TAU * .05, K), np.repeat(L, sides + 1)] / WORLD, 'f': f, 'c': np.c_[np.repeat(np.repeat(sh, sides + 1)[:, None], 3, 1), np.ones(K * (sides + 1))], 'W': np.repeat(w, sides + 1, 0), 'grow': np.full(K * (sides + 1), .3)}
# Split the fitted shell at a shared row. Both edges retain identical positions and weights.
pants, sage, bands, star = [], [], [], []
for m in SUIT:
    for dest,mask in ((pants, m['v'][m['f'],1].mean(1)<.64),(sage,m['v'][m['f'],1].mean(1)>=.64)):
        if not mask.any(): continue
        ids, faces = np.unique(m['f'][mask], return_inverse=True)
        dest.append({**{key:value[ids] for key,value in m.items() if key!='f'},'f':faces.reshape(-1,3)})

for sd in (1,-1):
    y = np.linspace(.20, .61, 30); p, n = on(np.full(30, sd * .5), y, .0005); pants.append(cord_line(p, n, .0065, .94, 5, flat=.75));
for s, lo_ in ((0., YC + .012), (1., YC + .012)): y = np.linspace(lo_, .61, 16); p, n = on(np.full(16, s), y, .0002); pants.append(cord_line(p, n, .0058, .90, 5, flat=.7))
def neck_weights(p): W = cling(p, 12); k = smooth(.90, 1.02, p[:, 1])[:, None] * .7; return mix(W, one('Spine') * np.ones((len(p), 1)), k)          # a collar stays with the chest when an arm lifts
# ---------- the high lining: it follows the suit just inside, then closes on her neck. Its front leans out under the chin, over a scrap of wool that five of the hairstyles hang there
def tee_at(t, v):
    s = np.where(t <= 1, t, 2 - t); m = np.where(t <= 1, 1., -1.); a = t * np.pi; low = on(np.clip(s, 0, 1), np.interp(v, [0, 3], [.875, .972]), -.011)[0] * A3(m, 1., 1.); R, Y = Curve([3, 4, 5, 6, 7, 8, 9], [.186, .163, .158, .152, .145, .139, .137]), Curve([3, 4, 5, 6, 7, 8, 9], [1.006, 1.038, 1.052, 1.060, 1.059, 1.048, 1.020]); vv = np.clip(v, 3, 9); r = R(vv); hi = A3(r * np.sin(a), Y(vv) + .010 + .020 * np.maximum(0, np.cos(a)), .038 + r * np.cos(a) + .058 * smooth(3, 4.3, v) * np.maximum(0, np.cos(a)) ** 3); k = smooth(2, 4, v)[:, None]; return mix(low, hi, k)
tee = sheet(tee_at, np.linspace(0, 2, 45), np.array([0, 1, 2, 2.6, 3.2, 3.8, 4.3, 5, 6, 7, 8, 9]), lambda t, v: np.c_[t * .5, v * .03] / WORLD, lambda p: from_axis(p) + [0, .15, 0], lambda t, v, p: np.where(v < 3, .92, 1.) * (1 - .30 * np.exp(-((v - 4.1) / .28) ** 2)) * np.where(v > 7.5, .7, 1.)); tee['n'][np.linalg.norm(tee['n'], axis=1) < .5] = [0, 1, 0]
tee['W'] = neck_weights(np.c_[tee['v'][:, 0], np.minimum(tee['v'][:, 1], 1.03), tee['v'][:, 2]]); tee['grow'] = tee['grow'] * (np.meshgrid(np.arange(45), np.arange(12))[1].ravel() < 9); sage.append(tee)

# ---------- the sleeves, along the arm: x from inside the shoulder to the wrist
X = np.array([.06, .14, .20, .26, .32, .40, .48, .55, .60, .66, .72]); UP = np.array([.050, .068, .082, .096, .108, .116, .117, .113, .109, .106, .103]); DOWN = np.array([.09, .100, .106, .110, .114, .117, .117, .113, .109, .106, .103]); DEEP = np.array([.10, .112, .119, .123, .126, .128, .126, .121, .115, .109, .103]); MID = np.array([.953, .951, .949, .946, .943, .940, .938, .937, .936, .935, .935])
up_, dn_, dp_, md_ = (Curve(X, q, extrapolate=True) for q in (UP, DOWN, DEEP, MID))
def arm_at(u, x, more=0.): t = TAU * u; c, s = np.cos(t), np.sin(t); return A3(x, md_(x) + np.where(c > 0, up_(x) + more, dn_(x) + more) * c, .021 + (dp_(x) + more) * s)
core = lambda p: p - np.c_[p[:, 0], md_(np.abs(p[:, 0])), np.full(len(p), .021)]; SC_ = 34
def hoop(m, nu, a=.26, b=.34): x = m['v'][:, 0]; k = smooth(a, b, x)[:, None]; m['W'] = mix(m['W'], ring_mean(m['W'], nu), k); return m
crease = lambda u, x: .0032 * np.sin(x * 78 + 2.2 * np.sin(TAU * u)) * np.exp(-((x - .43) / .09) ** 2)
us = np.linspace(0, 1, SC_ + 1); vs = np.linspace(.10, .59, 20)
arm = sheet(lambda u, x: arm_at(u, x, crease(u, x)), us, vs, lambda u, x: np.c_[u * .75, x] / WORLD, core, lambda u, x, p: (.70 + .30 * smooth(0, .05, .580 - x)) * (1 - .34 * (1 - smooth(.24, .38, x)) * smooth(0, .10, .94 - p[:, 1])), weights=over); hoop(arm, SC_ + 1)
def cuff(q, place, nu, uvh, reach): q = np.array(q, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; o, h = Curve(d, q[:, 0]), Curve(d, q[:, 1]); end = lambda v: np.clip(v, 0, d[-1]); return (lambda u, v: place(u, h(end(v)), o(end(v)))), np.linspace(0, 1, nu + 1), np.linspace(0, d[-1], 17), (lambda v: 1 - .5 * smooth(d[-1] - reach, d[-1] - reach + .05, v)), o, h, d
q = [(-.012, .560), (.010, .561), (.012, .567), (.014, .585), (.013, .615), (.010, .655), (.006, .678), (.003, .685), (-.009, .680), (-.015, .662), (-.016, .620)]; fn, u_, v_, lin, *_ = cuff(q, arm_at, SC_, .1, .075)
cf = sheet(fn, u_, v_, lambda u, v: np.c_[u * .80, v] / WORLD, core, lambda u, v, p: lin(v) * 1.0, e=1e-3); r_ = cf['v']; ins_ = np.repeat(v_ > v_[-1] - .06, SC_ + 1)
cf['W'] = ring_mean(over(r_), SC_ + 1); cf['grow'] = np.where(ins_, 0, 1.)
k = np.arange(20); rim_, near_ = arm_at(k / 20, np.full(20, .676), -.007), arm_at(k / 20, np.full(20, .684), -.024); e = np.vstack([[.686, md_(.65), .021], near_, rim_]); j = (k + 1) % 20          # her wrist's own ragged edge is behind this
f = np.vstack([np.c_[np.zeros(20, int), k + 1, j + 1], np.c_[k + 1, k + 21, j + 21], np.c_[k + 1, j + 21, j + 1]]); f = f if np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0])[0] > 0 else f[:, ::-1]; end = {'v': e, 'n': np.tile([1., 0, 0], (41, 1)), 'uv': e[:, [1, 2]] / WORLD, 'f': f, 'c': np.tile([.55, .55, .55, 1.], (41, 1)), 'W': np.repeat((one('Hand.L') * .7 + over(e).mean(0) * .3)[None], 41, 0), 'grow': np.zeros(41)}
sage += [arm, end, flipx(arm), flipx(end)]
# ---------- turned-up legs, resting on the shoes
q = [(-.014, .260), (.012, .262), (.0215, .255), (.0245, .235), (.0245, .200), (.0220, .172), (.012, .156), (.000, .153), (-.010, .162), (-.013, .190), (-.014, .235)]; leg_c = lambda u, y, o: (lambda r: A3(r[0], y, r[1]))(leg_ring(TAU * u, y, o)); fn, u_, v_, lin, *_ = cuff(q, leg_c, 38, .1, .095)
lc = sheet(fn, u_, v_, lambda u, v: np.c_[u * 1.2, v] / WORLD, leg_mid, lambda u, v, p: lin(v) * 1.0); lc['W'] = np.repeat((one('Foot.L') * .95 + one('Shin.L') * .05)[None], len(lc['v']), 0); lc['grow'] = np.where(np.repeat(v_ > v_[-1] - .08, 39), 0, 1.)
k = np.arange(24); r = leg_ring(k / 24 * TAU, .196, -.006); e = np.vstack([[.18, .205, .038], np.c_[r[0], np.full(24, .196), r[1]]]); f = np.c_[np.zeros(24, int), k + 1, (k + 1) % 24 + 1]; f = f if np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0])[1] < 0 else f[:, ::-1]
sole = {'v': e, 'n': np.tile([0, -1., 0], (25, 1)), 'uv': e[:, [0, 2]] / WORLD, 'f': f, 'c': np.tile([.34, .34, .34, 1.], (25, 1)), 'W': np.repeat(lc['W'][:1], 25, 0), 'grow': np.zeros(25)}; pants += [lc, sole, flipx(lc), flipx(sole)]

# Ribbed hem, turned into the body along both edges.
bands.extend([cf, flipx(cf)])
def hem(u,v):
    return on(u, .598+.071*v, .022*np.sin(np.pi*v)**.42-.003)[0]
vs=np.array([.001,.03,.12,.32,.68,.88,.97,.999])
band=sheet(hem,np.linspace(0,2,73),vs,uvS,from_axis,weights=cling,e=.0001)
band['uv'][:,1] *= .075
bands.append(band)

# A bag folded down the spine. Sweep from the outer bottom up over the
# projecting roll, back inside and down to the floor of the cavity.
chest=lambda p: np.tile(one('Spine'), (len(p),1))
profile=np.array([
    [.001,.824,.001],[.096,.836,.046],[.173,.873,.076],
    [.226,.924,.092],[.247,.979,.096],[.254,1.006,.101],
    [.262,1.028,.115],[.262,1.059,.114],[.249,1.080,.098],
    [.228,1.086,.078],[.211,1.074,.062],[.207,1.054,.053],
    [.200,1.016,.052],[.185,.969,.055],[.154,.926,.048],
    [.091,.892,.031],[.001,.883,.001]])
sweep=Curve(np.arange(len(profile)),profile)
def hood(u,v):
    w,y,d=sweep(v).T
    c=np.cos(TAU*u)
    x=w*np.sin(TAU*u)
    return A3(x,y+.047*(x/.26)**2*(1-smooth(3,9,v)), -.173+d*c+.085*(x/.26)**2)
bag=sheet(hood,np.linspace(0,1,41),np.arange(17),
          lambda u,v:np.c_[4*u,.105*v],
          lambda p:p-[0,1.04,-.173],
          lambda u,v,p:1-.54*smooth(9,15,v)-.14*np.exp(-((v-5)**2)),weights=chest)
bag['grow'][11*41:]=0
sage.append(bag)
# Rolled front edges taper to a V below the chin.
for sd in (-1,1):
    t=np.linspace(0,1,28)
    p=A3(sd*.217*np.sin(t*2.12),.963+.073*np.sin(t*2.1),.236*np.cos(t*2.12)+.017)
    sage.append(cord_line(p,unit(from_axis(p)),.016+.049*smooth(0,.52,t),sides=14,W=chest(p)))

# Kangaroo pocket. Both side lips return inside, leaving a gap to the belly.
def pouch(u,v):
    x=(.199-.064*v-.012*np.sin(np.pi*v))*u
    y=.661+.136*v
    return wide(x),y
def pocket(u,v):
    loft=np.sin(np.pi*v)**.45
    return on(*pouch(u,v),-.002+(.021+.011*u*u)*loft)[0]
u=np.linspace(-1,1,19)
v=np.r_[.001,.02,np.linspace(.08,.92,11),.98,.999]
front=sheet(pocket,u,v,lambda u,v:uvS(*pouch(u,v)),from_axis,e=.0001)
base=on(*pouch(*[a.ravel() for a in np.meshgrid(u,v)]))[0]
front['W']=cling(base)
sage.append(front)
for sd in (-1,1):
    s,y=pouch(sd,v)
    p,n=on(s,y)
    edge=pocket(sd,v)
    sage.append(cord_line(edge,n,.008,sides=8,W=cling(p)))
# Turn the facing under the lip
inner_face={**front,'v':front['v']-front['n']*.006,'n':-front['n'],
            'f':front['f'][:,::-1],'grow':front['grow']*0}
sage.append(inner_face)

# A raised star in cream thread between separate knotted cords.
t=np.arange(10)*TAU/10
r=np.where(np.arange(10)%2,.039,.077)
xy=np.c_[np.sin(t),np.cos(t)]*r[:,None]
def badge(u,v):
    i=np.floor(u).astype(int)
    x,y=mix(xy[i%10],xy[(i+1)%10],(u-i)[:,None]).T
    return on(wide(x*v),.879+y*v,.003+.017*np.sqrt(np.maximum(0,1-v*v)))[0]
star.append(sheet(badge,np.linspace(0,10,41),np.array([.001,.55,.85,.96,1]),
                  lambda u,v:badge(u,v)[:,:2]/WORLD,from_axis,weights=cling))
for sd in (-1,1):
    y=np.array([.996,.979,.956,.927,.90,.87,.854,.848,.841,.835,.828,.817,.811])
    p,n=on(wide(sd*np.linspace(.103,.117,len(y))),y)
    h=np.array([.008,.026,.026,.014,.011,.011,.012,.013,.013,.013,.011,.01,.007])
    radius=[.011,.012,.011,.011,.011,.011,.012,.019,.020,.017,.011,.011,.002]
    star.append(cord_line(p+n*h[:,None],n,radius,sides=9,W=cling(p)))
for m in pants + sage + bands + star: m['size'] = np.linalg.norm(np.cross(m['v'][m['f'][:, 1]] - m['v'][m['f'][:, 0]], m['v'][m['f'][:, 2]] - m['v'][m['f'][:, 0]]), axis=1).sum()
def joined(ms): n, o = 0, {k: [] for k in ('v', 'n', 'uv', 'W', 'c') if k in ms[0]}; F = []; [([o[k].append(m[k]) for k in o], F.append(m['f'] + sum(len(q['v']) for q in ms[:i]))) for i, m in enumerate(ms)]; return tidy({**{k: np.vstack(v) for k, v in o.items()}, 'f': np.vstack(F)})
C = {k: np.array(v) for k, v in DYE.items()}
def wool(ms, count, colour, **o): return [strands(m, max(4, round(count * m['size'] / sum(q['size'] for q in ms))), colour, **o) for m in ms if m['grow'].max() > .06]

loose=wool(sage,2900,C['sage']*1.1,long=.017,lift=.035,stray=.04,wide=.001)+wool(pants,1550,C['oat'],long=.018,lift=.04,stray=.04)
write(OUT,[('Star Hoodie',[(key,joined(ms)) for key,ms in [('Sage',sage),('Oat',pants),('Bands',bands),('Star',star)]]),('Loose wool',[('Loose',joined(loose))])],{
    'Sage':('Cloth felt',C['sage'],tile('felt',1,1,WORLD,512),{}),
    'Oat':('Cloth felt',C['oat'],tile('felt',1,1,.22,256,bump=1.3),{}),
    'Bands':('Ribbing',C['sage'],tile('ribbing',12,8,.30,256,plies=2),{}),
    'Star':('Thread',C['cream'],None,{}),
    'Loose':('Loose wool',(1,1,1),None,{'doubleSided':True})})
