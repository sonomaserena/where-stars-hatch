"""Straight hair in yarn: the bob and long straight (CH-11, page 2; build plan 2.18). From the repository root:

  python3 experiments/player-yarn/straight/comb.py bob|straight lock|grey PICTURE, or OUT.glb

Strands are combed, not placed one by one. At every step from the parting to the hem they share out one line round the head between
them, so each lies against the next with nothing to see between. One that starts lower takes its share a little at a time, and its
neighbours move over for it. A second, fatter layer lies under the first, for the dark between strands."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE.parent), str(HERE.parent / 'ringlets')]
from hair import *
from recast import render
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from PIL import Image

ease = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))
AXIS = np.array([0, 0, -.05]); FULL = np.linspace(-np.pi, np.pi, 1441)          # round the head from the nape, by the face, to the nape again


def wander(r, n, slow):          # a wavering line, about -1 to 1, that never turns quickly
    return gaussian_filter1d(r.normal(size=n + 8 * int(slow)), slow)[4 * int(slow):][:n] * np.sqrt(2 * np.sqrt(np.pi) * slow) * .6


class Comb(Piece):
    def strand(self, p, r, way, seed, sides=14, ply=.085, ends=((.62, .78), (.98, .15)), squash=None):
        """One strand of loosely spun wool: round, with three soft ridges winding slowly down it."""
        self.way = way; at = self.at; self.rope(p, r, sides, seed * .37 % 1 * wool.LONG, ends=ends); v, n = self.v[-1], self.n[-1]; k = sides + 1; e = len(ends)
        rows = len(v) // k; c = np.vstack([np.repeat(p[:1], e, 0), p, np.repeat(p[-1:], e, 0)]); a = np.linspace(0, 2 * np.pi, k); s = np.r_[np.zeros(e), np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()], np.zeros(e)]; s[-e:] = s[-e - 1]
        wave = np.cos(3 * a[None] + s[:, None] * 13 * (1 if seed % 2 else -1) + seed); q = v.reshape(rows, k, 3); self.v[-1] = (c[:, None] + (q - c[:, None]) * (1 + ply * wave[..., None])).reshape(-1, 3)
        t = unit(np.gradient(c, axis=0)); t = np.repeat(t, k, 0); slope = 3 * ply * -np.sin(3 * a[None] + s[:, None] * 13 * (1 if seed % 2 else -1) + seed); self.n[-1] = unit(n - np.cross(t, n) * slope.reshape(-1, 1))


# shape: how far out (1 is the outline) and how high, from the parting to the hem
BOB = dict(part=0., seam=(-.14, .17), sink=.034, turn=1.43, wide=(.590, .515, .530), hem=1.062, fringe=47,
           shape=[(0, 1.876), (.22, 1.860), (.44, 1.814), (.645, 1.732), (.805, 1.615), (.910, 1.485), (.965, 1.365), (.990, 1.250), (.975, 1.165), (.925, 1.095), (.880, 1.055)])


class Ease(Swing):
    """The same bones, bending the hair over a longer stretch: a straight strand shows an elbow that a curl hides."""
    ABOVE, BEND = (1.58, 1.24), (1.33, 1.08)


class Line:
    """The hair's outline from the side, walked at an even pace."""
    def __init__(self, S):
        q = np.array(S['shape'], float); at = np.r_[0, np.linalg.norm(np.diff(q * [.55, 1], axis=0), axis=1).cumsum()]; self.c = CubicSpline(at, q); s = np.linspace(0, at[-1], 2000); y = self.c(s)[:, 1]; self.long = at[-1]; self.y, self.s = y[::-1], s[::-1]; self.turn = self.at(S['turn'])
    def at(self, y): return np.interp(y, np.minimum.accumulate(self.y[::-1])[::-1], self.s)


def sheet(S, line, phi, s):
    """A point on the outside of the hair: which way round, and how far down the outline from the parting."""
    phi, s = np.broadcast_arrays(np.asarray(phi, float), np.asarray(s, float)); w, front, back = S['wide']; sn, cs = np.sin(phi), np.cos(phi); far, y = np.moveaxis(line.c(s), -1, 0)
    ex = w * np.sign(sn) * np.abs(sn) ** .94; ez = np.where(cs > 0, front, back) * np.sign(cs) * np.abs(cs) ** .94 + AXIS[2]; lo, hi = S['seam']
    z = (lo + hi) / 2 + (hi - lo) / 2 * np.clip(cs * 1.35, -1, 1); x = S['part'] + .010 * np.sign(sn) * np.minimum(1, np.abs(sn) * 6)
    return np.stack([x + (ex - x) * far, y - S['sink'] * np.exp(-(s / .055) ** 2) - .03 * np.clip(cs, 0, 1) ** 2 * np.exp(-(s / .3) ** 2), z + (ez - z) * far], -1)


def comb(S, H, count, seed, depth=0., steps=34, inner=False):
    """One layer of strands: [[points, radii, which way it hangs, kind]]."""
    r = np.random.default_rng(seed); n = count; line = Line(S); G = np.linspace(0, 1, steps) ** 1.1 * line.turn; g = G / line.turn
    # some start at the parting, the others further down, between two that are already there
    late = np.array([(0, .26, .05, .38)[i % 4] for i in range(n)]) * r.uniform(.75, 1.2, n) * (not inner); full = r.uniform(.80, 1.24, n); w = np.stack([m * (.03 + .97 * ease((g - t) / .50)) if t else m * np.ones(steps) for t, m in zip(late, full)], 1); gone = np.stack([g < t - .02 for t in late], 1); w[gone] = .02
    w *= np.exp(.05 * np.stack([wander(r, steps, 7) for _ in range(n)], 1)); at = -np.pi + (np.arange(n) + .5) * 2 * np.pi / n
    part = S.get('gap')          # where the fringe falls open: a share of the line that no strand takes
    if part and not inner: k = np.argmin(np.abs(at - np.radians(part[0]))); w = np.insert(w, k, part[1] * ease((g - part[2]) / (1 - part[2])), 1); drawn = np.delete(np.arange(n + 1), k)
    else: drawn = np.arange(n)
    U, R = np.zeros(w.shape), np.zeros(w.shape)
    for k, s in enumerate(G):
        q = sheet(S, line, FULL, s); d = np.r_[0, np.linalg.norm(np.diff(q, axis=0), axis=1).cumsum()]; share = w[k] / w[k].sum(); U[k] = np.interp((np.cumsum(share) - share / 2) * d[-1], d, FULL); R[k] = share * d[-1] / 2
    out = []; turn = np.degrees(U[-1])
    for i, c in enumerate(drawn):
        first = np.argmax(~gone[:, i]); u, rad, s, way = U[first:, c], R[first:, c] * (1.03 if not inner else 1.35), G[first:], turn[c]; fringe = abs(way) < S['fringe']
        low = S['tip'](way) + r.uniform(-.012, .012) + (.135 if inner else 0) if fringe else S['hem'] + r.uniform(-.013, .015) + (.020 if inner else 0); more = np.arange(line.turn, line.at(low), .017)[1:]; more = np.r_[more, line.at(low)] if len(more) else more
        if low > S['turn']: m = s < line.at(low); u, rad, s = u[m], rad[m], s[m]
        else: u, rad, s = np.r_[u, np.full(len(more), u[-1])], np.r_[rad, np.full(len(more), rad[-1])], np.r_[s, more]
        k = s / line.turn; m = len(s); rad = rad * np.interp(k, [0, .4], [.70, 1]) * (1.11 if fringe and not inner else 1); slide = .0045 * wander(r, m, 8) * ease(k); over = r.uniform(-.011, .013) * (.6 if fringe else 1) * ease(k / .4) + .004 * wander(r, m, 8)
        if late[i]: over = over - .030 * (1 - ease((k - k[0]) / .36))          # up from under its neighbours
        if not fringe and not inner and i % 9 == 4 and abs(way) < 150: lap = ease((k - .55) / .75); slide = slide + r.choice([-1, 1]) * rad[-1] * 1.0 * lap; over = over + .022 * lap          # one that has strayed over the next
        p = sheet(S, line, u, s); away = unit(p - [p[-1][0] * .25, 1.36, p[-1][2] * .25]); p = p + away * (over - depth - rad.max() * .6)[:, None] + np.stack([np.cos(u), 0 * u, -np.sin(u)], 1) * slide[:, None]
        t = np.linspace(0, 1, m); rad = rad * (np.interp(t, [0, .84, .95, 1], [1, 1, .88, .62]) if fringe else np.interp(t, [0, .5, .78, .93, 1], [1, 1, .97, .84, .55]))
        out.append([gaussian_filter1d(p, 1.3, axis=0, mode='nearest'), np.maximum(rad, .006), way, 'fringe' if fringe else 'side'])
    return out


def off_skin(H, lines, by=.92):
    """Lifts any strand that would sink into the head or an ear, and eases the lift along it so it doesn't kink."""
    n = np.cumsum([0] + [len(l[0]) for l in lines]); C = np.array([0, 1.38, -.05]); ray = trimesh.ray.ray_pyembree.RayMeshIntersector(H); q = np.vstack([l[0] for l in lines]) - C; far = np.linalg.norm(q, axis=1)
    hit, who, _ = ray.intersects_location(np.tile(C, (len(q), 1)), q, multiple_hits=True); skull = np.zeros(len(q)); np.maximum.at(skull, who, np.linalg.norm(hit - C, axis=1)); need = np.clip(skull + np.concatenate([l[1] for l in lines]) * by - far, 0, .12)
    for l, a, b in zip(lines, n, n[1:]):
        e = need[a:b]
        if e.any(): e = np.maximum.reduce([np.roll(np.pad(e, 3, mode='edge'), k)[3:-3] for k in range(-3, 4)]); l[0] = l[0] + unit(l[0] - C) * gaussian_filter1d(e, 2, mode='nearest')[:, None]; l[0] = gaussian_filter1d(l[0], 1.5, axis=0, mode='nearest') if l[3] == 'still' else l[0]
    return lines


# long straight. Each side is a sheet hung on five lines, from the edge by the face to the middle of the back, each from the parting to the hem.
# On the player's right the first line sweeps over the forehead and goes behind the ear. The left falls straight past the face.
RIGHT = [[(.055, 1.798, .235), (-.03, 1.800, .250), (-.17, 1.742, .268), (-.290, 1.630, .268), (-.358, 1.500, .262), (-.384, 1.360, .258), (-.400, 1.240, .252), (-.414, 1.12, .246), (-.424, .965, .240)],
         [(.052, 1.808, .16), (-.06, 1.832, .17), (-.205, 1.785, .170), (-.355, 1.675, .145), (-.440, 1.535, .110), (-.474, 1.400, .085), (-.500, 1.280, .072), (-.520, 1.13, .066), (-.530, .965, .064)],
         [(.052, 1.815, .04), (-.07, 1.846, .03), (-.24, 1.805, .00), (-.385, 1.685, -.05), (-.478, 1.535, -.115), (-.515, 1.400, -.180), (-.530, 1.280, -.220), (-.540, 1.14, -.238), (-.545, .965, -.240)],
         [(.052, 1.800, -.07), (-.05, 1.838, -.11), (-.18, 1.788, -.19), (-.29, 1.678, -.28), (-.365, 1.535, -.355), (-.400, 1.400, -.400), (-.418, 1.280, -.422), (-.425, 1.14, -.435), (-.428, .965, -.438)],
         [(.050, 1.785, -.13), (.040, 1.803, -.20), (.025, 1.748, -.31), (.010, 1.642, -.40), (.000, 1.510, -.462), (.000, 1.390, -.492), (.000, 1.270, -.508), (.000, 1.14, -.516), (.000, .965, -.520)]]
LEFT = [[(.068, 1.795, .245), (.125, 1.774, .272), (.215, 1.690, .268), (.305, 1.570, .258), (.375, 1.450, .245), (.408, 1.345, .235), (.428, 1.240, .225), (.440, 1.12, .215), (.446, .965, .210)],
        [(.070, 1.808, .16), (.160, 1.828, .17), (.300, 1.775, .160), (.420, 1.655, .130), (.497, 1.515, .100), (.528, 1.390, .080), (.542, 1.270, .070), (.548, 1.13, .066), (.550, .965, .064)],
        [(.070, 1.815, .04), (.170, 1.844, .02), (.320, 1.790, -.020), (.435, 1.670, -.070), (.503, 1.525, -.115), (.527, 1.390, -.148), (.538, 1.270, -.163), (.545, 1.13, -.172), (.548, .965, -.175)],
        [(.070, 1.800, -.07), (.150, 1.838, -.11), (.250, 1.788, -.200), (.330, 1.678, -.285), (.385, 1.535, -.355), (.410, 1.400, -.395), (.424, 1.280, -.418), (.428, 1.14, -.430), (.430, .965, -.434)],
        [(.066, 1.785, -.13), (.048, 1.803, -.20), (.027, 1.748, -.31), (.010, 1.642, -.40), *RIGHT[4][4:]]]
BLUNT = ((.05, .94), (.10, .45), (.11, .02))          # cut straight across


def fall(lines, count, seed, depth=0., steps=64, inner=False, edge=0.):
    """One side of long hair, shared out like the bob: [[points, radii, which way it hangs, kind]]."""
    r = np.random.default_rng(seed); K = np.array(lines, float); at = np.r_[0, np.linalg.norm(np.diff(K, axis=1), axis=2).mean(0).cumsum()]; S = CubicSpline(at / at[-1], K, axis=1)(np.linspace(0, 1, steps)); net = PchipInterpolator(np.linspace(0, 1, len(K)), S); A = np.linspace(edge, 1, 400); Q = net(A); n = count; g = np.linspace(0, 1, steps)
    late = np.array([(0, .15, .03, .22)[i % 4] for i in range(n)]) * r.uniform(.75, 1.2, n) * (not inner); late[:2] = 0; full = r.uniform(.80, 1.22, n); w = np.stack([m * (.03 + .97 * ease((g - t) / .30)) if t else m * np.ones(steps) for t, m in zip(late, full)], 1) * np.exp(.02 * np.stack([wander(r, steps, 9) for _ in range(n)], 1)); out = []; P, R = np.zeros((n, steps, 3)), np.zeros((n, steps))
    for k in range(steps):
        w[k] = w[k] if k < steps // 2 else w[steps // 2]; d = np.r_[0, np.linalg.norm(np.diff(Q[:, k], axis=0), axis=1).cumsum()]; share = w[k] / w[k].sum(); m = (np.cumsum(share) - share / 2) * d[-1]; P[:, k] = np.stack([np.interp(m, d, c) for c in Q[:, k].T], 1); R[:, k] = share * d[-1] / 2
    for i in range(n):
        k = slice(np.argmax(g >= late[i] - .01) if late[i] else 0, None); p, rad, t = P[i, k].copy(), R[i, k] * (1.35 if inner else 1.05), g[k]; rad = rad * np.interp(t, [0, .22], [.75, 1]); away = p - [0, 1.36, -.05]; away[:, 1] *= np.clip((p[:, 1] - 1.42) / .3, 0, 1); away = unit(away); side = unit(np.cross(unit(np.gradient(p, axis=0)), away))
        over = r.uniform(-.008, .008) * ease(t / .2) + .0035 * wander(r, len(t), 8)
        if late[i]: over = over - .024 * (1 - ease((t - t[0]) / .2))
        p = p + away * (over - depth - rad.max() * .5)[:, None] + side * (.0035 * wander(r, len(t), 10) * ease(t * 3))[:, None]; p[:, 1] += (r.uniform(-.005, .006) + (.03 if inner else 0)) * ease((t - .6) / .4)
        out.append([gaussian_filter1d(p, 1., axis=0, mode='nearest'), np.maximum(rad, .005), np.degrees(np.arctan2(p[-1, 0], p[-1, 2])), 'side'])
    return out


def loose(points, seed, rad, steps=34):          # a strand placed by hand, hanging from under the others
    q = np.array(points, float); at = np.r_[0, np.linalg.norm(np.diff(q, axis=0), axis=1).cumsum()]; p = CubicSpline(at, q)(np.linspace(0, at[-1], steps)); r = np.random.default_rng(seed); p[:, 0] += .003 * wander(r, steps, 8); return [p, rad * np.interp(np.linspace(0, 1, steps), [0, .15], [.6, 1]), np.degrees(np.arctan2(p[-1, 0], p[-1, 2])), 'side']


# the lock that crosses the forehead, narrows, and goes behind the ear: its lower edge and its upper
SWEEP = [[(.055, 1.795, .245), (-.03, 1.757, .285), (-.14, 1.667, .315), (-.265, 1.562, .303), (-.385, 1.482, .215), (-.470, 1.434, .070), (-.500, 1.385, -.030), (-.482, 1.315, -.058)],
         [(.052, 1.805, .185), (-.05, 1.815, .220), (-.20, 1.755, .255), (-.335, 1.630, .250), (-.430, 1.540, .165), (-.488, 1.492, .040), (-.507, 1.425, -.065), (-.484, 1.330, -.098)]]
EAR_ROOM = (-.050, .182), ([-.05, .07, .20], [1.415, 1.462, 1.500])          # strands that would hang over the ear stop above it, under that lock


def straight():
    K = Skull(); H = K.all; right, under_ = fall(RIGHT, 30, 5), fall(RIGHT, 22, 7, depth=.032, inner=True, edge=.03)
    for l in right + under_:
        p, r = l[:2]; z = np.interp(-1.31, -p[:, 1], p[:, 2])
        if EAR_ROOM[0][0] < z < EAR_ROOM[0][1]: m = p[:, 1] > np.interp(z, *EAR_ROOM[1]); l[0], l[1], l[3] = p[m], r[m], 'still'
    over, below = fall(SWEEP, 3, 12, depth=-.020), fall(SWEEP, 3, 13, depth=.006, inner=True)
    for l in over + below: l[3] = 'still'          # tucked, so it stays put while the rest swings
    top = right + fall(LEFT, 29, 6) + over; low = under_ + fall(LEFT, 25, 8, depth=.032, inner=True) + below
    # and below the ear, further in: the dark hair behind it
    for i, z in enumerate(np.linspace(.150, -.105, 6)): low.append(loose([(-.350, 1.245, z), (-.405, 1.150, z), (-.450, 1.060, z - .004), (-.470, .985, z - .008)], 60 + i, .031, 16))
    # one along under the parting, so the two sides never open on daylight
    low.append(loose([(.061, 1.768, .205), (.061, 1.780, .160), (.061, 1.796, .050), (.060, 1.788, -.080), (.050, 1.735, -.220)], 70, .024)); low[-1][3] = 'still'
    low.append(loose([(.075, 1.772, .200), (.150, 1.738, .215), (.215, 1.680, .205)], 71, .028)); low[-1][3] = 'still'          # and one behind the left hairline
    return H, wool_under(K), off_skin(K.m, top, .85), off_skin(K.m, low, .5)


def wool_under(K):
    """Wool close to the scalp wherever the hair covers it, so skin never shows between two strands."""
    v = K.m.vertices; side = v[:, 0]; edge = np.where(side > .06, np.interp(v[:, 1], [1.12, 1.35, 1.45, 1.57, 1.69, 1.78], [.15, .17, .17, .17, .15, .13]), np.interp(v[:, 1], [1.12, 1.35, 1.43, 1.50, 1.60, 1.70, 1.78], [-.05, -.045, .06, .12, .15, .15, .13])); deep = np.minimum(edge - v[:, 2], (v[:, 1] - 1.09) * 1.5); f = K.m.faces; u = K.m.submesh([(deep[f] > 0).all(1)], append=True, repair=False)
    v = u.vertices; d = cKDTree(K.m.vertices).query(v)[1]; u.vertices = v + u.vertex_normals * np.interp(deep[d], [0, .06], [.001, .016])[:, None]; return u


def rounded(o, top, open_front=False):
    """More shade down the sides of each strand and on the layer under, so the tops stay bright and every gap reads as a dark line."""
    v, n = np.vstack(o.v), np.vstack(o.n); many = sum(len(q) for q in o.v[:len(top)]); away = unit(v - [0, 1.36, -.05] * np.array([1, 1, 1])); away[:, 1] *= np.clip((v[:, 1] - 1.42) / .3, 0, 1); out = (n * unit(away)).sum(1); f = np.interp(out, [-.1, .25, .62, .95], [.16, .40, .90, 1.14]); f[many:] *= .42; return dict(sink=lambda q: f, hold=lambda q, w: (out > .1) | (open_front & (v[:, 2] > .02) & (v[:, 1] > 1.38)))          # with no fringe you can see up under the front


def bob():
    H, cap, _, _ = head(); S = {**BOB, 'tip': lambda way: 1.462 - .040 * (abs(way) / 47) ** 2, 'gap': (6, 1.7, .58)}
    return H, cap, off_skin(H, comb(S, H, 55, 5)), off_skin(H, comb(S, H, 44, 8, depth=.036, inner=True), .5)


def lay(top, low, back=True):
    o = Comb(); ends = dict() if back else dict(ends=BLUNT)
    for i, (p, r, way, kind) in enumerate(top): o.strand(p, r, way if kind == 'side' else np.nan, i + 1, **ends)
    for i, (p, r, way, kind) in enumerate(low): k = np.unique(np.r_[np.arange(0, len(p), 1 if kind == 'still' else 2), len(p) - 1]); o.strand(p[k], r[k], way if kind == 'side' else np.nan, i + 300, sides=8, ply=0, **ends)
    # one more that never moves, under the parting and down the back of the head, over the strip of skin the puffs' parting needs
    if not back: return o
    z = np.array([[1.705, .27], [1.770, .16], [1.792, .02], [1.770, -.14], [1.68, -.275], [1.56, -.352], [1.42, -.388], [1.30, -.372], [1.20, -.322], [1.14, -.262]]); z = CubicSpline(np.arange(10), z)(np.linspace(0, 9, 30)); o.strand(np.stack([0 * z[:, 0], *z.T], 1), np.full(30, .029), np.nan, 900, sides=8, ply=0)
    return o


STYLES = dict(bob=bob, straight=straight); WHOLE = ['straight']          # WHOLE: worn with the whole scalp and its own ears, so nothing has to cover an old parting
VIEWS = [180, -90, -35, 0]
if __name__ == '__main__':
    name, what = sys.argv[1:3]; H, cap, top, low = STYLES[name]()
    if what == 'lock':
        k = min(range(len(top)), key=lambda i: abs(top[i][2] + (78 if name == 'bob' else 118))); o = Comb(); p, r, way, _ = top[k]; o.strand(p, r, way, 1, **({} if name == 'bob' else dict(ends=BLUNT))); render(o, -35, (p.min(0) + p.max(0)) / 2, .95, (760, 520)).save(sys.argv[3])
    elif what == 'grey':
        o = lay(top, low, name not in WHOLE); print(sum(map(len, o.f)), 'triangles'); Image.fromarray(np.hstack([np.asarray(render(o, y, [0, 1.41, 0], 1.43, int(sys.argv[4]) if len(sys.argv) > 4 else 480, H)) for y in VIEWS])).save(sys.argv[3], quality=93)
    else:
        lines = [(l[2], l[0]) for l in top if l[3] == 'side']; o = lay(top, low, name not in WHOLE); finish(o, cap, H, what, 1400, name, swing=Ease(lines), long=(.014, .04), lift=.24, curly=1.2, thin=.00065, deep=1.9, **rounded(o, top, name in WHOLE))
