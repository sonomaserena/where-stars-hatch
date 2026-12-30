"""The Blue Jumpsuit (CH-15 with Serena's own turnaround leading, build plan 2.19, kit 2): one indigo felted-denim suit from neck to ankle, paler
chambray sleeves, a shirt collar over a cream tee, a tied belt with a brass buckle, and a brass star on her left.
From the repository root: python3 experiments/player-outfits/blue-jumpsuit/make.py OUT.glb   then finish.sh packs it for the phone."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from scipy.interpolate import PchipInterpolator as Curve
from scipy.ndimage import map_coordinates
from cloth import *
OUT = sys.argv[1] if len(sys.argv) > 1 else 'blue-jumpsuit.glb'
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
top = Curve([0, .035, .10, .165, .23, .35, .5, .75, 1.], [.918, .938, .985, 1.018, 1.030, 1.034, 1.036, 1.036, 1.036])          # the neckline: a V in front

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

def suit_shade(s, y): a = np.abs(s); mid = np.minimum(a, 1 - a); return hush(y, .755, .018, .30) * hush(y, .652, .020, .34) * (1 - .32 * np.exp(-((y - YC) / .05) ** 2 - (mid / .10) ** 2)) * (.72 + .28 * smooth(.20, .29, y)) * (1 - .30 * np.exp(-((y - .86) / .09) ** 2 - ((a - .5) / .09) ** 2)) * (1 - .10 * np.exp(-(mid / .012) ** 2))
rows = np.r_[np.linspace(.185, .30, 7), np.linspace(.315, .47, 13)[:-1], np.linspace(.47, .67, 13)[:-1], .67, .70, .735, .755, np.linspace(.775, .885, 6)]; ROWS = len(rows); NT = 7
rows[np.argmin(np.abs(rows - YC))] = YC; IC = int(np.argmin(np.abs(rows - YC)))
def gather(s, y): return .0035 * np.sin(s * TAU * 11 + 1.3 * np.sin(s * 9)) * (np.exp(-((y - .640) / .040) ** 2) + .8 * np.exp(-((y - .770) / .030) ** 2)) * smooth(.05, .14, np.minimum(s, 1 - s))          # the belt pulls it in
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
def firm(p): return np.repeat(cling(p.mean(0)[None], 24), len(p), 0)          # brass doesn't bend

def cuts(n, e): return np.unique(np.r_[0, e * .30, e * .75, np.linspace(e * 1.5, 1 - e * 1.5, n), 1 - e * .75, 1 - e * .30, 1])          # close together at the edges, where a piece turns down
def patch(fn, us, vs, h, shade=1., edge=.12, sides=(1, 1, 1, 1), lay=cling):
    """A flat piece sewn on the suit: fn(u, v) says where (s, y), 0 to 1 each way. Its edges turn down into the cloth. sides: left, right, bottom, top."""
    def rim(u, v): d = [u if sides[0] else 1 + u * 0, 1 - u if sides[1] else 1 + u * 0, v if sides[2] else 1 + u * 0, 1 - v if sides[3] else 1 + u * 0]; q = np.clip(np.minimum.reduce([d[0] / edge, d[1] / edge, d[2] / edge, d[3] / edge]), 0, 1); return np.sqrt(np.clip(1 - (1 - q) ** 2, 0, 1))
    hh = (lambda u, v: h(u, v)) if callable(h) else (lambda u, v: h)
    def at(u, v): u, v = np.clip(u, 0, 1), np.clip(v, 0, 1); s, y = fn(u, v); return on(s, y, -.003 + (hh(u, v) + .003) * rim(u, v))[0]
    U, V = np.meshgrid(us, vs); s0, y0 = fn(U.ravel(), V.ravel()); nout = on(s0, y0)[1]; tr = cKDTree(on(s0, y0)[0])
    m = sheet(at, us, vs, lambda u, v: uvS(*fn(u, v)), lambda p: nout[tr.query(p)[1]], lambda u, v, p: shade * (.34 + .66 * smooth(.35, 1., rim(u, v))), e=4e-3)
    bad = ((m['n'] * nout).sum(1) < .15); m['n'][bad] = unit(m['n'][bad] + nout[bad]); m['W'] = lay(on(s0, y0)[0]); return m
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
def along(s, y, step): p = on(s, y)[0]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; k = max(2, round(d[-1] / step) + 1); q = np.linspace(0, d[-1], k); return np.interp(q, d, s), np.interp(q, d, y)

THREADS = []
def stitches(p, n, W=None, long=.0195, gap=.0125, thick=.0046, high=.0034):
    """Tan running stitches along a path that lies on the cloth: a small roof of thread each."""
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; k = max(1, int((d[-1] + gap) / (long + gap))); step = d[-1] / k; at = lambda q, t: np.stack([np.interp(q, d, t[:, i]) for i in range(t.shape[1])], 1); W = cling(p) if W is None else W
    a = np.arange(k) * step + step * .5; ln = step * long / (long + gap); P0, P1, N, Wm = at(a - ln / 2, p), at(a + ln / 2, p), unit(at(a, n)), at(a, W); D = unit(P1 - P0); B = np.cross(D, N) * thick / 2; up = N * high; dn = N * .0015
    v = np.stack([P0 - B - dn, P0 + B - dn, P1 - B - dn, P1 + B - dn, P0 + D * ln * .22 + up, P1 - D * ln * .22 + up], 1); c = P0 * .5 + P1 * .5 - N * .002; nr = unit(v - c[:, None]); f = np.array([[0, 4, 5], [0, 5, 2], [1, 3, 5], [1, 5, 4], [0, 1, 4], [2, 5, 3]]); fv = v[0]; g = np.cross(fv[f[:, 1]] - fv[f[:, 0]], fv[f[:, 2]] - fv[f[:, 0]]); f = np.where(((g * (fv[f].mean(1) - c[0])).sum(1) < 0)[:, None], f[:, ::-1], f)
    THREADS.append({'v': v.reshape(-1, 3), 'n': nr.reshape(-1, 3), 'uv': np.zeros((k * 6, 2)), 'f': (f[None] + np.arange(k)[:, None, None] * 6).reshape(-1, 3), 'W': np.repeat(Wm, 6, 0), 'c': np.ones((k * 6, 4))})
def sew(s, y, h): s, y = along(np.asarray(s, float), np.asarray(y, float), .012); p, n = on(s, y, h); stitches(p, n, cling(on(s, y)[0]))

denim, pale, cream, brass = list(SUIT), [], [], []
# ---------- seams: down each side, the middle of the back and of the front below the belt
for sd in (1, -1):
    y = np.linspace(.20, .655, 30); p, n = on(np.full(30, sd * .5), y, .0005); denim.append(cord_line(p, n, .0065, .94, 5, flat=.75)); sew(np.full(30, sd * .482), y[2:-1].repeat(1)[:27].tolist() + [.64, .645, .65], .0012)
for s, lo_ in ((0., YC + .012), (1., YC + .012)): y = np.linspace(lo_, .655, 16); p, n = on(np.full(16, s), y, .0002); denim.append(cord_line(p, n, .0058, .90, 5, flat=.7))
sew(np.full(9, wide(.016)), np.linspace(.49, .64, 9), .0012)

# ---------- the placket, and two buttons
denim.append(patch(lambda u, v: (wide(mix(-.030, .022, u)), mix(.735, .925 - .012 * np.abs(u - .55), v)), cuts(3, .14), np.r_[np.linspace(0, .9, 9), .95, .985, 1], .0100, .98, .14, (1, 1, 0, 1)))
sew(np.full(9, wide(-.022)), np.linspace(.765, .905, 9), .0106)
def dome(p, n, r, high, k=10):
    a = unit(np.cross(n, [0, 1., .01])); b = np.cross(n, a); t = np.arange(k) / k * TAU; ring = lambda q, h: p + (a * np.cos(t)[:, None] + b * np.sin(t)[:, None]) * r * q + n * h; v = np.vstack([ring(1., -.002), ring(1., high * .5), ring(.72, high), ring(.5, high * .72), (p + n * high * .70)[None]]); nr = unit(np.vstack([ring(1., 0) - p, ring(1., r * .8) - p, ring(.35, r) - p, ring(-.3, r) - p, n[None]])); i = np.arange(k); j = (i + 1) % k
    f = np.vstack([np.r_[np.c_[q * k + i, q * k + j, q * k + k + i], np.c_[q * k + j, q * k + k + j, q * k + k + i]] for q in range(3)] + [np.c_[3 * k + i, 3 * k + j, np.full(k, 4 * k)]]); g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f if (g * nr[f[:, 0]]).sum() > 0 else f[:, ::-1]; return v, nr, f
def metal(v, nr, f, shade=None, W=None): sh = np.ones(len(v)) if shade is None else shade; return {'v': v, 'n': nr, 'uv': np.zeros((len(v), 2)), 'f': f, 'W': firm(v) if W is None else W, 'c': np.c_[np.repeat(sh[:, None], 3, 1), np.ones(len(v))]}
for y in (.878, .802): p, n = on(np.array([wide(-.004)]), np.array([y]), .0100); brass.append(metal(*dome(p[0], n[0], .0125, .0085)))

# ---------- the belt, its loops, the buckle and the two tails
BY, BH = .704, .036          # its middle, and half its height
def ring_belt(s0, s1, k):
    prof = np.array([(-.90, -.004), (-1.0, .004), (-.97, .0135), (-.80, .0185), (0, .0195), (.80, .0185), (.97, .0135), (1.0, .004), (.90, -.004)]); d = np.r_[0, np.cumsum(np.hypot(prof[:, 0].copy() * 0 + np.gradient(prof[:, 0]) * BH, np.gradient(prof[:, 1])))][:-1]; d = d / d[-1]
    us = np.linspace(s0, s1, k); at = lambda s, v: on(s, BY + BH * np.interp(np.clip(v, 0, 1), d, prof[:, 0]), np.interp(np.clip(v, 0, 1), d, prof[:, 1]) + .0012 * np.sin(s * 23))[0]
    m = sheet(at, us, d, lambda s, v: np.c_[s * 3., .37 + v * .09 / WORLD], from_axis, lambda s, v, p: .40 + .60 * smooth(0, .55, np.sin(np.pi * np.clip(v, 0, 1))), e=2e-3); U = np.meshgrid(us, d)[0].ravel(); m['W'] = cling(on(U, np.full(len(U), BY))[0]); return m
belt = ring_belt(-1, 1, 81); denim.append(belt)
for q in (-1, 1):
    for a, b in ((.075, .985), (-.985, -.075)): s = np.linspace(a, b, 60); p, n = on(s, np.full(60, BY + q * BH * .66), .0192); stitches(p, n, cling(on(s, np.full(60, BY))[0]))
for s in (-.19, .19, -.40, .40, -.73, .73, 1.0):
    denim.append(patch(lambda u, v, s=s: (s + wide(mix(-.0175, .0175, u)), mix(.647, .762, v)), cuts(3, .22), np.r_[0, .03, .08, .15, .3, .5, .7, .85, .92, .97, 1], lambda u, v: .004 + .0265 * np.clip(np.sin(np.pi * v), 0, 1) ** .32, 1., .22, (1, 1, 1, 1), lay=lambda p: np.repeat(cling(p.mean(0)[None], 16), len(p), 0)))
def rounded(w, h, r, k=5):
    out = []
    for cx, cy, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)): a = np.radians(a0 + np.linspace(0, 90, k)); out.append(np.c_[cx + r * np.cos(a), cy + r * np.sin(a)])
    return np.vstack(out)
q = rounded(.050, .046, .016); p, n = on(wide(q[:, 0]), BY + q[:, 1], .0245); m = cord_line(p, n, .0088, 1., 8, True, .85); bw = np.repeat(cling(on(np.zeros(1), np.array([BY]))[0], 16), 1, 0); m['W'] = np.repeat(bw, len(m['v']), 0); brass.append(m)
q = np.c_[np.linspace(-.044, .012, 5), np.zeros(5)]; p, n = on(wide(q[:, 0]), BY + q[:, 1], .0255); m = cord_line(p, n, .0052, .95, 6); m['W'] = np.repeat(bw, len(m['v']), 0); brass.append(m)
for sd in (-1, 1):          # they hang from under the buckle and lie along the front of her
    def tail(u, v, sd=sd): y = mix(.548 - .010 * sd * (u - .5) + .012 * (u - .5) * sd, .672, v); x = sd * mix(.080, .027, smooth(-.15, 1.1, v)) + (u - .5) * mix(.054, .040, v); return wide(x), y
    denim.append(patch(tail, cuts(3, .15), np.r_[0, .02, .05, .10, np.linspace(.2, 1, 8)], lambda u, v: .0175 + .006 * np.sin(np.pi * np.clip(v, 0, 1)), 1., .15, (1, 1, 1, 0)))
    for u0 in (.2, .8): v = np.linspace(.12, .90, 9); s, y = tail(np.full(9, u0), v); p, n = on(s, y, .0183 + .006 * np.sin(np.pi * v)); stitches(p, n, cling(on(s, y)[0]), long=.015, gap=.011)

# ---------- pockets: a curved mouth at each hip, and two patches behind
for sd in (-1, 1):
    t = np.linspace(0, 1, 16); s = sd * mix(.205, .487, t ** .85); y = .664 - .150 * (1 - np.sqrt(np.clip(1 - t ** 2.2, 0, 1)) * .55 - .45 * (1 - t)); p, n = on(s, y, .001); denim.append(cord_line(p, n, .0085, .92, 6, flat=.8)); sew(s[1:-1] - sd * .020, y[1:-1] - .004, .0012)
    PX, PW = 1 - wide(.152), wide(.092)
    def pocket(u, v, sd=sd): low = .458 + .040 * np.abs(u - .5) * 2; return sd * (PX + (u - .5) * 2 * PW * mix(.90, 1., v)), mix(low, .636, v)
    denim.append(patch(pocket, cuts(6, .075), cuts(6, .075), .0125, 1.0, .075)); e = .13
    path = np.vstack([np.c_[np.full(8, e), np.linspace(.95, e, 8)], np.c_[np.linspace(e, .5, 6), np.full(6, e)][1:], np.c_[np.linspace(.5, 1 - e, 6), np.full(6, e)][1:], np.c_[np.full(8, 1 - e), np.linspace(e, .95, 8)][1:]]); s, y = pocket(path[:, 0], path[:, 1]); p, n = on(s, y, .0130); stitches(p, n, cling(on(s, y)[0])); u = np.linspace(.14, .86, 9); s, y = pocket(u, np.full(9, .84)); p, n = on(s, y, .0130); stitches(p, n, cling(on(s, y)[0]))

# ---------- the collar: a leaf that stands at the neck, folds and lies open, with a point each side of the V
S0 = .092
def fold_edge(s): return s + .135 * (1 - smooth(0, .26, s - S0)), top(np.clip(s, 0, 1)) - mix(.066, .090, smooth(0, .20, s - S0)) + .010 * smooth(.35, .9, s)
def collar_at(s, v):          # v: 0 inside the neck, .22 the fold, 1 the edge, 1.25 back underneath
    s = np.clip(s, S0, 1); ty = top(s); es, ey = fold_edge(s); k = np.clip((v - .22) / .78, 0, 1); under = np.clip((v - 1) / .25, 0, 1); k2 = k - .22 * under; end = np.sqrt(np.clip(1 - (1 - np.clip((s - S0) / .012, 0, 1)) ** 2, 0, 1)); q, n = on(mix(s, es, k2), np.minimum(mix(ty, ey, k2), 1.045))
    round_ = np.sqrt(np.clip(1 - np.clip((k - .90) / .10, 0, 1) ** 2, 0, 1)); h = .0065 + (.0150 + .004 * (1 - k)) * round_ * end - .004 * under; up = .017 * np.exp(-(k / .16) ** 2) * smooth(0, .22, v) * mix(.35, 1, smooth(0, .12, s - S0)); r = np.clip(1 - v / .22, 0, 1); out = q + n * (h * (1 - r) - .012 * r)[:, None]; out[:, 1] += up - .014 * r; return out
VC = np.array([0, .10, .18, .22, .27, .36, .50, .66, .80, .90, .95, .985, 1, 1.10, 1.25]); SC = np.unique(np.r_[S0, S0 + .004, S0 + .012, S0 + .025, np.linspace(S0 + .045, 1, 32)])
col = sheet(collar_at, SC, VC, lambda s, v: np.c_[s * .72, v * .12] / WORLD, lambda p: from_axis(p) * .0 + 1., lambda s, v, p: np.where(v < .2, .62, 1.) * np.where(v > .995, .34, 1.) * (.86 + .14 * smooth(.20, .34, v)) * (.45 + .55 * smooth(0, .010, s - S0)), e=2e-3)
U, V = np.meshgrid(SC, VC); u, v = U.ravel(), V.ravel(); q = on(np.clip(mix(u, fold_edge(u)[0], np.clip((v - .22) / .78, 0, 1)), 0, 1), np.minimum(mix(top(u), fold_edge(u)[1], np.clip((v - .22) / .78, 0, 1)), 1.03))
want = q[1] * np.where((v > .22) & (v <= 1.0), 1., -1.)[:, None]; face = (v > .3) & (v < .9); fl = (col['n'][face] * want[face]).sum() < 0
if fl: col['n'] = -col['n']
a, b, c = (col['v'][col['f'][:, i]] for i in range(3)); gg = np.cross(b - a, c - a); ff = face[col['f'][:, 0]]
if (gg[ff] * want[col['f'][ff, 0]]).sum() < 0: col['f'] = col['f'][:, ::-1]
lost = np.linalg.norm(col['n'], axis=1) < .5; col['n'][lost] = q[1][lost]; mid = u > .999; col['n'][mid, 0] = 0; col['n'] = unit(col['n']); col['grow'][v < .25] = 0; col['grow'][v > 1] = 0
def neck_weights(p): W = cling(p, 12); k = smooth(.90, 1.02, p[:, 1])[:, None] * .7; return mix(W, one('Spine') * np.ones((len(p), 1)), k)          # a collar stays with the chest when an arm lifts
col['W'] = neck_weights(q[0]); denim += [col, flipx(col)]
es, ey = fold_edge(np.r_[np.linspace(S0 + .008, 1, 60)]); ss = np.linspace(S0 + .008, 1, 60)
for sd in (1, -1):
    for path in (np.c_[ss, np.full(60, .86)], np.c_[np.full(9, S0 + .020), np.linspace(.45, .84, 9)]):
        p = collar_at(path[:, 0], path[:, 1]); k = (path[:, 1] - .22) / .78; base, n = on(mix(path[:, 0], fold_edge(path[:, 0])[0], k), mix(top(path[:, 0]), fold_edge(path[:, 0])[1], k)); W = neck_weights(base); sgn = A3(float(sd), 1., 1.); stitches((p + n * .0008) * sgn, n * sgn, W if sd > 0 else W[:, SWAP])
# the V's rolled edge, below the collar's points
s = np.r_[-np.linspace(.13, .0, 12), np.linspace(0, .13, 12)[1:]]; p, n = on(s, top(np.abs(s)), .002); denim.append(cord_line(p, n, .0085, .96, 6))

# ---------- the cream tee: it follows the suit just inside, then closes on her neck. Its front leans out under the chin, over a scrap of wool that five of the hairstyles hang there
def tee_at(t, v):
    s = np.where(t <= 1, t, 2 - t); m = np.where(t <= 1, 1., -1.); a = t * np.pi; low = on(np.clip(s, 0, 1), np.interp(v, [0, 3], [.875, .972]), -.011)[0] * A3(m, 1., 1.); R, Y = Curve([3, 4, 5, 6, 7, 8, 9], [.186, .163, .158, .152, .145, .139, .137]), Curve([3, 4, 5, 6, 7, 8, 9], [1.006, 1.038, 1.052, 1.060, 1.059, 1.048, 1.020]); vv = np.clip(v, 3, 9); r = R(vv); hi = A3(r * np.sin(a), Y(vv) + .010 + .020 * np.maximum(0, np.cos(a)), .038 + r * np.cos(a) + .058 * smooth(3, 4.3, v) * np.maximum(0, np.cos(a)) ** 3); k = smooth(2, 4, v)[:, None]; return mix(low, hi, k)
tee = sheet(tee_at, np.linspace(0, 2, 45), np.array([0, 1, 2, 2.6, 3.2, 3.8, 4.3, 5, 6, 7, 8, 9]), lambda t, v: np.c_[t * .5, v * .03] / WORLD, lambda p: from_axis(p) + [0, .15, 0], lambda t, v, p: np.where(v < 3, .92, 1.) * (1 - .30 * np.exp(-((v - 4.1) / .28) ** 2)) * np.where(v > 7.5, .7, 1.)); tee['n'][np.linalg.norm(tee['n'], axis=1) < .5] = [0, 1, 0]
tee['W'] = neck_weights(np.c_[tee['v'][:, 0], np.minimum(tee['v'][:, 1], 1.03), tee['v'][:, 2]]); tee['grow'] = tee['grow'] * (np.meshgrid(np.arange(45), np.arange(12))[1].ravel() < 9); cream.append(tee)

# ---------- the sleeves, along the arm: x from inside the shoulder to the wrist
X = np.array([.06, .14, .20, .26, .32, .40, .48, .55, .60, .66, .72]); UP = np.array([.050, .068, .082, .096, .108, .116, .117, .113, .109, .106, .103]); DOWN = np.array([.09, .100, .106, .110, .114, .117, .117, .113, .109, .106, .103]); DEEP = np.array([.10, .112, .119, .123, .126, .128, .126, .121, .115, .109, .103]); MID = np.array([.953, .951, .949, .946, .943, .940, .938, .937, .936, .935, .935])
up_, dn_, dp_, md_ = (Curve(X, q, extrapolate=True) for q in (UP, DOWN, DEEP, MID))
def arm_at(u, x, more=0.): t = TAU * u; c, s = np.cos(t), np.sin(t); return A3(x, md_(x) + np.where(c > 0, up_(x) + more, dn_(x) + more) * c, .021 + (dp_(x) + more) * s)
core = lambda p: p - np.c_[p[:, 0], md_(np.abs(p[:, 0])), np.full(len(p), .021)]; SC_ = 34
def arm_weights(p): W = over(p); x = np.abs(p[:, 0]); r = over(np.c_[p[:, 0], md_(x), np.full(len(p), .021)]) if 0 else W; return W
def hoop(m, nu, a=.26, b=.34): x = m['v'][:, 0]; k = smooth(a, b, x)[:, None]; m['W'] = mix(m['W'], ring_mean(m['W'], nu), k); return m
crease = lambda u, x: .0032 * np.sin(x * 78 + 2.2 * np.sin(TAU * u)) * np.exp(-((x - .43) / .09) ** 2)
us = np.linspace(0, 1, SC_ + 1); vs = np.linspace(.10, .59, 20)
arm = sheet(lambda u, x: arm_at(u, x, crease(u, x)), us, vs, lambda u, x: np.c_[u * .75, x] / WORLD, core, lambda u, x, p: (.70 + .30 * smooth(0, .05, .580 - x)) * (1 - .34 * (1 - smooth(.24, .38, x)) * smooth(0, .10, .94 - p[:, 1])), weights=over); hoop(arm, SC_ + 1)
def cuff(q, place, nu, uvh, reach): q = np.array(q, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; o, h = Curve(d, q[:, 0]), Curve(d, q[:, 1]); end = lambda v: np.clip(v, 0, d[-1]); return (lambda u, v: place(u, h(end(v)), o(end(v)))), np.linspace(0, 1, nu + 1), np.linspace(0, d[-1], 17), (lambda v: 1 - .5 * smooth(d[-1] - reach, d[-1] - reach + .05, v)), o, h, d
q = [(-.012, .560), (.010, .561), (.0195, .567), (.0225, .585), (.0235, .615), (.0215, .655), (.015, .678), (.003, .685), (-.009, .680), (-.015, .662), (-.016, .620)]; fn, u_, v_, lin, *_ = cuff(q, arm_at, SC_, .1, .075)
cf = sheet(fn, u_, v_, lambda u, v: np.c_[u * .80, v] / WORLD, core, lambda u, v, p: lin(v) * 1.0, e=1e-3); r_ = cf['v']; ins_ = np.repeat(v_ > v_[-1] - .06, SC_ + 1); nn_ = core(r_); flip_in = (cf['n'] * nn_).sum(1)
cf['W'] = ring_mean(over(r_), SC_ + 1); cf['grow'] = np.where(ins_, 0, 1.)
k = np.arange(20); rim_, near_ = arm_at(k / 20, np.full(20, .676), -.007), arm_at(k / 20, np.full(20, .684), -.024); e = np.vstack([[.686, md_(.65), .021], near_, rim_]); j = (k + 1) % 20          # her wrist's own ragged edge is behind this
f = np.vstack([np.c_[np.zeros(20, int), k + 1, j + 1], np.c_[k + 1, k + 21, j + 21], np.c_[k + 1, j + 21, j + 1]]); f = f if np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0])[0] > 0 else f[:, ::-1]; end = {'v': e, 'n': np.tile([1., 0, 0], (41, 1)), 'uv': e[:, [1, 2]] / WORLD, 'f': f, 'c': np.tile([.55, .55, .55, 1.], (41, 1)), 'W': np.repeat((one('Hand.L') * .7 + over(e).mean(0) * .3)[None], 41, 0), 'grow': np.zeros(41)}
pale += [arm, cf, end, flipx(arm), flipx(cf), flipx(end)]
u = np.linspace(0, 1, 41); p = fn(u, np.full(41, .036)); n = unit(core(p)); w = np.repeat(over(p).mean(0)[None], 41, 0); [stitches((p + n * .0006) * [sd, 1, 1], n * [sd, 1, 1], w if sd > 0 else w[:, SWAP]) for sd in (1, -1)]
# the armhole: a roll of denim where the sleeve goes in
u = np.arange(40) / 40; xs = np.linspace(.12, .36, 200); hole = []
for t in u: q = arm_at(np.full(200, t), xs); y = q[:, 1]; deep = np.where(q[:, 2] > ZC, fa(y), ba(y)); hole.append(q[np.argmax((np.abs(q[:, 0]) / wa(y)) ** P + (np.abs(q[:, 2] - ZC) / deep) ** P > 1)])
hole = np.array(hole); hole = (np.roll(hole, 1, 0) + hole * 2 + np.roll(hole, -1, 0)) / 4; c = cord_line(hole, unit(core(hole) + [.05, 0, 0]), .0135, .90, 6, True, 1., W=mix(cling(hole), over(hole), .5)); denim += [c, flipx(c)]

# ---------- turned-up legs, resting on the shoes
q = [(-.014, .260), (.012, .262), (.0215, .255), (.0245, .235), (.0245, .200), (.0220, .172), (.012, .156), (.000, .153), (-.010, .162), (-.013, .190), (-.014, .235)]; leg_c = lambda u, y, o: (lambda r: A3(r[0], y, r[1]))(leg_ring(TAU * u, y, o)); fn, u_, v_, lin, *_ = cuff(q, leg_c, 38, .1, .095)
lc = sheet(fn, u_, v_, lambda u, v: np.c_[u * 1.2, v] / WORLD, leg_mid, lambda u, v, p: lin(v) * 1.0); lc['W'] = np.repeat((one('Foot.L') * .95 + one('Shin.L') * .05)[None], len(lc['v']), 0); lc['grow'] = np.where(np.repeat(v_ > v_[-1] - .08, 39), 0, 1.)
k = np.arange(24); r = leg_ring(k / 24 * TAU, .196, -.006); e = np.vstack([[.18, .205, .038], np.c_[r[0], np.full(24, .196), r[1]]]); f = np.c_[np.zeros(24, int), k + 1, (k + 1) % 24 + 1]; f = f if np.cross(e[f[0, 1]] - e[0], e[f[0, 2]] - e[0])[1] < 0 else f[:, ::-1]
sole = {'v': e, 'n': np.tile([0, -1., 0], (25, 1)), 'uv': e[:, [0, 2]] / WORLD, 'f': f, 'c': np.tile([.34, .34, .34, 1.], (25, 1)), 'W': np.repeat(lc['W'][:1], 25, 0), 'grow': np.zeros(25)}; denim += [lc, sole, flipx(lc), flipx(sole)]
u = np.linspace(0, 1, 61); p = fn(u, np.full(61, .042)); n = unit(leg_mid(p)); w = np.repeat(lc['W'][:1], 61, 0); [stitches((p + n * .0006) * [sd, 1, 1], n * [sd, 1, 1], w if sd > 0 else w[:, SWAP]) for sd in (1, -1)]

# ---------- the brass star, on her left. Five ridges, lit as facets
c0, n0 = on(np.array([wide(.140)]), np.array([.852]), .0); c0, n0 = c0[0], n0[0]; ax = unit(np.cross([0, 1., 0], n0)); ay = np.cross(n0, ax); tl = -.10; t = np.arange(10) / 10 * TAU + tl; rr = np.where(np.arange(10) % 2, .031, .062); ed = np.c_[np.sin(t), np.cos(t)] * rr[:, None]
put = lambda q, h: c0 + ax * q[:, :1] + ay * q[:, 1:] + n0 * h
V_, N_, F_2, C_ = [], [], [], []; tip = np.zeros((1, 2)); hub = n0
for i in range(10):
    a, b = ed[i:i + 1], ed[(i + 1) % 10][None]; top3 = np.vstack([put(tip, .0215), put(a * .97, .0125), put(b * .97, .0125)]); fn3 = np.cross(top3[1] - top3[0], top3[2] - top3[0]); fn3 = unit(fn3 if fn3 @ n0 > 0 else -fn3); rim = np.vstack([put(a, .0085), put(b, .0085), put(a * .98, -.002), put(b * .98, -.002)]); o = unit(ax * (a + b)[0, 0] + ay * (a + b)[0, 1]); base = len(np.vstack(V_)) if V_ else 0
    V_.append(np.vstack([top3, top3[1:], rim])); N_.append(np.vstack([np.tile(unit(fn3 * .85 + n0 * .15), (3, 1)), np.tile(unit(fn3 * .4 + o * .6), (2, 1)), np.tile(unit(o + n0 * .25), (2, 1)), np.tile(o, (2, 1))])); lit = 1. if i % 2 else .74; C_.append(np.r_[lit, lit, lit, .92, .92, .8, .8, .45, .45]); F_2 += [[base, base + 1, base + 2], [base + 3, base + 5, base + 4], [base + 5, base + 6, base + 4], [base + 5, base + 7, base + 6], [base + 7, base + 8, base + 6]]
V_, N_, F_2, C_ = np.vstack(V_), np.vstack(N_), np.array(F_2), np.concatenate(C_); g_ = np.cross(V_[F_2[:, 1]] - V_[F_2[:, 0]], V_[F_2[:, 2]] - V_[F_2[:, 0]]); F_2 = np.where(((g_ * N_[F_2[:, 0]]).sum(1) < 0)[:, None], F_2[:, ::-1], F_2); brass.append(metal(V_, N_, F_2, C_, np.repeat(cling(c0[None], 24), len(V_), 0)))
q = main['v']; [m['c'].__setitem__((slice(None), slice(0, 3)), m['c'][:, :3] * (1 - .28 * (1 - smooth(.045, .080, np.linalg.norm(m['v'] - c0, axis=1))))[:, None]) for m in SUIT]
# shade where one cloth lies on another
for m in SUIT:
    v = m['v']; m['c'][:, :3] *= (1 - .35 * smooth(.92, 1.0, v[:, 1]))[:, None]

# ---------- wool and the file
def denim_tile(S=512):          # indigo felt with pale fibres matted through it, some fine and some thick enough to see from across the garden
    a, b, c = hairs(S, 5200, S * .055, 5), hairs(S, 1500, S * .075, 6, thick=2), hairs(S, 3200, S * .06, 11); lump, f2 = noise(S, 14, 14, 7), noise(S, 5, 5, 2); k = np.clip(.42 * a + .62 * b, 0, 1); col = (.70 + .022 * lump + .015 * f2 - .16 * c)[:, :, None] * np.ones(3); col = col + k[:, :, None] * np.array([.34, .30, .22]); high = a * .5 + b * .6 + lump * .16; step = WORLD / S; H = high * .0026; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * step); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * step)
    N = np.dstack([-gx, gy, np.ones((S, S))]); N[:, :, :2] = np.clip(N[:, :, :2], -1.1, 1.1); N /= np.linalg.norm(N, axis=2)[:, :, None]; pic = lambda q: Image.fromarray(np.uint8(np.round(np.clip(q, 0, 1) * 255))); return [pic(col), pic(N * .5 + .5), pic(np.ones((S // 4, S // 4, 3)))]
for m in denim + pale + cream: m['size'] = np.linalg.norm(np.cross(m['v'][m['f'][:, 1]] - m['v'][m['f'][:, 0]], m['v'][m['f'][:, 2]] - m['v'][m['f'][:, 0]]), axis=1).sum()
def joined(ms): n, o = 0, {k: [] for k in ('v', 'n', 'uv', 'W', 'c') if k in ms[0]}; F = []; [([o[k].append(m[k]) for k in o], F.append(m['f'] + sum(len(q['v']) for q in ms[:i]))) for i, m in enumerate(ms)]; return tidy({**{k: np.vstack(v) for k, v in o.items()}, 'f': np.vstack(F)})
C = {k: np.array(v) for k, v in DYE.items()}
def wool(ms, count, colour, **o): return [strands(m, max(4, round(count * m['size'] / sum(q['size'] for q in ms))), colour, **o) for m in ms if m['grow'].max() > .06]
loose = wool(denim, 3300, np.clip(C['indigo'] * 1.10 + .012, 0, 1), long=.022, lift=.04, stray=.05, wide=.0010) + wool(pale, 1500, np.clip(C['chambray'] * 1.05, 0, 1), long=.022, lift=.04, stray=.05, wide=.0010) + wool(cream, 160, C['cream'] * .9, long=.018, lift=.05, stray=.04)
for m in denim + pale + cream + brass + THREADS:
    if not np.isfinite(m['v']).all() or not np.isfinite(m['n']).all(): raise SystemExit('a piece has a broken point')
dt = denim_tile()
write(OUT, [('Blue Jumpsuit', [('Denim', joined(denim)), ('Chambray', joined(pale)), ('Cream', joined(cream)), ('Thread', joined(THREADS)), ('Brass', joined(brass))]), ('Loose wool', [('Loose', joined(loose))])],
    {'Denim': ('Cloth felt', C['indigo'], dt, {}), 'Chambray': ('Cloth felt', C['chambray'], dt, {}), 'Cream': ('Cloth felt', C['cream'], tile('felt', 1, 1, .30, 256), {}), 'Thread': ('Thread', C['thread'], None, {}), 'Brass': ('Brass', C['brass'], None, {}), 'Loose': ('Loose wool', (1, 1, 1), None, {'doubleSided': True})})
