"""The new Mrs. Birdsong's four hats, from CH-02, fitted to her own hair (D-093, D-103). Writes
assets/residents/mrs-birdsong-r02-hat-SEASON.bin, which game/src/render/felt-skin.js draws in the same loose wool as her skin.

Spring and summer are the accepted patterns in experiments/felt-birdsong-skin/hats.py, resting a little lower. Winter and autumn
are new: every stitch is its own soft leaf of yarn, so light falls between them and wool can grow on them.
data/hair.f32: where her hair is above the chin (x, y, z, 1 for skin). From the repository root: python3 experiments/felt-birdsong-r02/hats.py"""
import os
H = os.path.dirname(os.path.abspath(__file__)); src = open(H + '/../felt-birdsong-skin/hats.py').read()
src = src[:src.index('LO,STEP=')].replace("H=os.path.dirname(os.path.abspath(__file__))", 'H=HERE')
DOWN, HEAD = .028, (0, 1.09, 0)                            # how much lower her new hair lies than the old, and her head bone
for a, b in (('1.800,1.858,2.090', f'{1.800 - DOWN},{1.858 - DOWN},{2.090 - DOWN}'), ('1.806,1.862,2.085', f'{1.806 - DOWN},{1.862 - DOWN},{2.085 - DOWN}')): assert src.count(a) == 1; src = src.replace(a, b)
exec(compile(src.replace('H=HERE', f'H={H!r}'), 'hats.py', 'exec'), globals())

FLAT, SAG = Seat, .085                                     # worn, not balanced: over her temples each hat pulls down this far, as drawn. Her hair still holds it up wherever it's higher
class Seat(FLAT):
    def edge0(s, e, a): p = FLAT.edge0(s, e, a); p[..., 1] -= SAG * np.abs(np.cos(a)) ** 2.2 * ease(-.75, .15, np.sin(a)); return p

UP = np.array([0, 1., 0])
def leaf(h, p, along, out, L, W, T, col, shade, wool): h.add(*[x for x in blob(p, along, np.cross(out, along), out, L, W, T, 6, 2)], col, shade, wool)
def knit(h, at, rows, N, size, col, rng, wool=.9, lean=.42, fat=1., halve=.030):
    """rows of V stitches on a surface. at(t, a): place, outward, round. rows: where each lies. size: half a row's height"""
    n = N
    for r, t in enumerate(rows):
        p0, _, _ = at(t, 0.); p1, _, _ = at(t, 2 * np.pi / n)
        while np.linalg.norm(p1 - p0) < halve and n > 8: n //= 2; p1, _, _ = at(t, 2 * np.pi / n)
        for j in range(n):
            a = 2 * np.pi * (j + .5) / n; p, out, ro = at(t, a); q, _, _ = at(t, a + np.pi / n); w = np.linalg.norm(q - p); up = np.cross(out, ro); up = up if up[1] > 0 or t > .9 else -up
            for s in (-1, 1):
                d = u(up * np.cos(lean) + ro * s * np.sin(lean)); c = p + ro * s * w * .46 + out * .003 * rng.normal(); tone = col * (1 + rng.normal(0, .035))
                leaf(h, c, d, out, size * 1.42, w * .60 * fat, min(w * .62, .020) * fat, tone, .97, wool)

def ribs(h, at, lo, hi, N, size, col, rng, wool=.9):
    """a band's upright ribs, as drawn: plump cords side by side from one edge to the other, each a little uneven, like spun yarn"""
    t = np.linspace(lo, hi, 8)
    k = np.tile(.42 + .66 * ease(.05, .85, np.sin(np.linspace(0, 2 * np.pi, 8, False))), 8)
    for j in range(N):
        a = 2 * np.pi * (j + .5) / N; P = [at(float(x), a) for x in t]; w = np.linalg.norm(at(.5 * (lo + hi), a + np.pi / N)[0] - at(.5 * (lo + hi), a - np.pi / N)[0])
        r = np.minimum(size, w * .60) * np.array([.62, .93, 1, 1, 1, 1, .93, .62]) * (1 + .07 * np.sin(np.arange(8) * 2.4 + j * 1.9)); h.add(*tube(np.array([x[0] - x[1] * .004 for x in P]), r, 8, face=np.array([x[1] for x in P])), (col * (1 + rng.normal(0, .04)))[None] * k[:, None], .25 + .74 * k, wool)          # darker where two cords meet

def surface(point):
    """a hat's outline as at(t, a)"""
    def at(t, a, e=.004):
        p = point(t, a); d = point(min(t + e, 1.), a) - point(max(t - e, 0.), a); r = u(point(t, a + e) - point(t, a - e)) if np.linalg.norm(point(t, a + e) - point(t, a - e)) > 1e-6 else np.array([-np.sin(a), 0, np.cos(a)]); n = u(np.cross(r, d)); n = -n if (n * (p - np.array([0, 1.70, .125]))).sum() < 0 else n; return p, n, r
    return at
def shell(h, rings, col, shade):                           # what's behind the stitches, so no light comes through
    P = np.array(rings); f, n = net(P); v = P.reshape(-1, 3); n, f = turn(v, n, f, v - np.array([0, 1.70, .125])); h.add(v, n, f, col, shade, 0.)
def under(h, rings, col):
    P = np.array(rings); f, n = net(P); v = P.reshape(-1, 3); n, f = turn(v, n, f, np.array([0, 1.70, .125]) - v + [0, -.2, 0]); h.add(v, n, f, col, .40, 0.)

def winter():
    """slate blue, a folded brim of small ribs, and a cream pompom; it sits down between her buns"""
    rng = np.random.default_rng(11); h = Hat(); s = Seat(.318, .250, .118, 1.782, 1.826, 2.062, .74, .02, .004); a = np.linspace(0, 2 * np.pi, 64, False); BLUE = rgb('#636b84'); PALE_ = rgb('#7d859c')
    crown = lambda t, w: s.crown(t, w); at = surface(crown); shell(h, [s.crown(t, a) - (s.crown(t, a) - [0, 1.80, s.m]) * .045 for t in (.9999, .97, .85, .7, .55, .4, .25, .1, .0)], BLUE * .55, .55)
    knit(h, at, np.r_[np.linspace(.37, .93, 9)], 36, .0215, BLUE, rng)
    # the folded brim: a fat band standing off the crown, rounded at its fold and at its edge
    H_ = .118; bulge = lambda q: .030 * np.sin(np.pi * np.clip(q, 0, 1)) ** .45 + .004
    def band(q, w):
        b = s.edge(0 * np.asarray(w, float), w); e = np.stack([np.cos(w), 0 * np.asarray(w), np.sin(w)], -1); k = s.crown(.37 * np.clip(q, 0, 1), w); return np.stack([k[..., 0], b[..., 1] + np.maximum(H_, s.crown(.43, w)[..., 1] - b[..., 1]) * (q - .06), k[..., 2]], -1) + e * np.asarray(bulge(q))
    shell(h, [band(q, a) - np.stack([np.cos(a), 0 * a, np.sin(a)], 1) * .010 for q in (1.0, .92, .7, .5, .3, .1, 0.)], BLUE * .52, .55); under(h, [band(0., a), s.edge(0 * a, a) * [.93, 1, .93] + [0, .012, .009], s.crown(.3, a) * [.90, 1, .90] + [0, 0, .012]], BLUE * .5)
    ribs(h, surface(band), .015, .955, 46, .0235, BLUE * 1.03, rng)
    k = np.linspace(0, 2 * np.pi, 145); q = band(.985, k)
    for g in (0, np.pi): h.add(*tube(q + np.stack([np.cos(k), 0 * k, np.sin(k)], 1) * (.004 + .004 * np.cos(k * 40 + g))[:, None] + UP * (.004 * np.sin(k * 40 + g))[:, None], .0066, 5, face=np.tile(UP, (145, 1))), PALE_, 1., .6)
    # the pompom: ends of cream yarn all round a ball. It has its own small bone at the stalk, so it can bob
    cut = h.at; top = s.crown(.9999, 0.); C = top + UP * .080; R = .128; h.add(*blob(C, np.array([1., 0, 0]), np.array([0, 0, 1.]), UP, R * .74, R * .74, R * .74, 12, 6), rgb('#d6c29a'), .60, 0.)
    n = 236; i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** .5) * i
    for x, y in zip(ph, th):
        d = np.array([np.cos(y) * np.sin(x), np.cos(x), np.sin(y) * np.sin(x)]) + rng.normal(0, .07, 3); d = u(d)
        if d[1] < -.86: continue
        o = u(np.cross(d, rng.normal(0, 1, 3))); l = .034 * rng.uniform(.85, 1.2); v, n_, f = blob(C + d * (R * .80), d, np.cross(o, d), o, l, .0150, .0150, 6, 3); e = ((v - C) @ d) / R; h.add(v, n_, f, rgb('#f1e7c9') * (1 + rng.normal(0, .025)) * (.80 + .22 * ease(.62, .98, e))[:, None], .55 + .45 * ease(.60, .95, e), 1.)
    h.swing = {'from': int(cut), 'at': [round(float(x), 4) for x in top - np.array(HEAD)]}
    p, _, _ = surface(band)(.95, 2.02); return h, s, 'winter', p, 1500

def autumn():
    """a plum beret, full over its band, its stitches running in to a little stalk"""
    rng = np.random.default_rng(12); h = Hat(); s = Seat(.330, .262, .118, 1.780, 1.830, 2.030, .8, .02, .004); a = np.linspace(0, 2 * np.pi, 64, False); PLUM = rgb('#83455b')
    X = np.array([[.93, -.02], [.95, .07], [.985, .15], [1.075, .27], [1.10, .40], [1.04, .56], [.90, .72], [.70, .85], [.47, .935], [.22, .985], [.0, 1.]]); L = np.r_[0, np.cumsum(np.hypot(*(np.diff(X, axis=0) * [.33, .24]).T))]; L /= L[-1]; fine = np.linspace(0, 1, 201); G = np.stack([gaussian_filter1d(np.interp(fine, L, X[:, i]), 5, mode='nearest') for i in (0, 1)], 1); G[-1, 0] = 0.
    def body(t, w):
        w = np.asarray(w, float); g = np.interp(t, fine, G[:, 0]); y = np.interp(t, fine, G[:, 1]); b = s.edge(0 * w, w)[..., 1]; return np.stack([s.w * g * np.cos(w), b + (s.top - b) * y, s.m + s.d * g * np.sin(w)], -1)
    at = surface(body); shell(h, [body(t, a) - (body(t, a) - [0, 1.80, s.m]) * .045 for t in (.9999, .95, .86, .76, .66, .56, .46, .36, .27, .19, .12, .05, 0.)], PLUM * .50, .5); under(h, [body(0., a), body(0., a) * [.92, 1, .92] + [0, .014, .009], s.crown(.35, a) * [.88, 1, .88] + [0, 0, .014]], PLUM * .45)
    ribs(h, at, .004, .185, 52, .0205, PLUM * .92, rng); knit(h, at, np.linspace(.215, .955, 14), 40, .0215, PLUM, rng)
    # her stalk, leaning toward her left as drawn
    q = np.linspace(0, 1, 9); c = np.array([0, s.top - .012, s.m]) + np.stack([.062 * q ** 1.5, .098 * q, -.012 * q], 1); r = .0205 * np.interp(q, [0, .12, .6, .9, 1], [1.5, 1.05, .95, 1.12, .55])
    for g in (0, np.pi): h.add(*tube(c + np.stack([np.cos(q * 9 + g), 0 * q, np.sin(q * 9 + g)], 1) * .0085, r * .80, 7), PLUM * 1.02, 1., .9)
    p, _, _ = at(.62, 1.95); return h, s, 'autumn', p, 1500

LO, STEP = -1., 3.4 / 65535                                # places are kept to a twentieth of a millimetre at her size
def perch(s): p = s.crown(.80, 2.25); return p
for make in (winter, autumn, spring, summer):
    made = make(); h, s, name = made[:3]; p = made[3] if len(made) > 3 else perch(s)
    v, n, c, f, k = (np.concatenate(q) for q in (h.v, h.n, h.c, h.f, h.k)); assert len(v) < 65536 and np.isfinite(v).all() and v.min() > LO and v.max() < 2.4, (name, len(v), v.max())
    w = v[f]; keep = np.linalg.norm(np.cross(w[:, 1] - w[:, 0], w[:, 2] - w[:, 0]), axis=1) > 1e-9; f, k = f[keep], k[keep]           # a leaf's two ends are points, so half the triangles there have no width
    head = {'season': name, 'lo': LO, 'step': STEP, 'perch': [round(float(x - y), 3) for x, y in zip(p, HEAD)], **({'strands': made[4]} if len(made) > 4 else {}), **({'swing': h.swing} if hasattr(h, 'swing') else {}), 'parts': {}}; parts = []; at_ = 0
    for key, arr in (('pos', ((v - LO) / STEP).round().astype('<u2')), ('nor', (n * 127).round().astype('i1')), ('col', np.clip(c, 0, 255).round().astype('u1')), ('idx', f.astype('<u2')), ('wool', np.clip(k * 255, 0, 255).astype('u1'))):
        b = arr.tobytes(); head['parts'][key] = [at_, arr.size]; pad = -len(b) % 4; parts += [b, b'\0' * pad]; at_ += len(b) + pad
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); out = struct.pack('<I', len(j)) + j + b''.join(parts); open(H + f'/../../assets/residents/mrs-birdsong-r02-hat-{name}.bin', 'wb').write(out)
    print(name, len(v), 'points', len(f), 'triangles; top', v[:, 1].max().round(3), '; Button stands at', head['perch'], ';', len(out), hashlib.sha256(out).hexdigest())
