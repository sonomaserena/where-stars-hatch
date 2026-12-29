"""Straight hair in yarn: the bob and long straight (CH-11, page 2; build plan 2.18). From the repository root:

  python3 experiments/player-yarn/straight/comb.py bob|straight grey PICTURE, or OUT.glb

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


def rounded(o, top):
    """More shade down the sides of each strand and on the layer under, so the tops stay bright and every gap reads as a dark line."""
    v, n = np.vstack(o.v), np.vstack(o.n); many = sum(len(q) for q in o.v[:len(top)]); away = unit(v - [0, 1.36, -.05] * np.array([1, 1, 1])); away[:, 1] *= np.clip((v[:, 1] - 1.42) / .3, 0, 1); out = (n * unit(away)).sum(1); f = np.interp(out, [-.1, .25, .62, .95], [.16, .40, .90, 1.14]); f[many:] *= .42; return dict(sink=lambda q: f, hold=lambda q, w: out > .1)


def bob():
    H, cap, _, _ = head(); S = {**BOB, 'tip': lambda way: 1.462 - .040 * (abs(way) / 47) ** 2, 'gap': (6, 1.7, .58)}
    return H, cap, off_skin(H, comb(S, H, 55, 5)), off_skin(H, comb(S, H, 44, 8, depth=.036, inner=True), .5)


def lay(top, low):
    o = Comb()
    for i, (p, r, way, kind) in enumerate(top): o.strand(p, r, way if kind == 'side' else np.nan, i + 1)
    for i, (p, r, way, kind) in enumerate(low): k = np.unique(np.r_[np.arange(0, len(p), 1 if kind == 'still' else 2), len(p) - 1]); o.strand(p[k], r[k], way if kind == 'side' else np.nan, i + 300, sides=8, ply=0)
    # one more that never moves, under the parting and down the back of the head, over the strip of skin the puffs' parting needs
    z = np.array([[1.705, .27], [1.770, .16], [1.792, .02], [1.770, -.14], [1.68, -.275], [1.56, -.352], [1.42, -.388], [1.30, -.372], [1.20, -.322], [1.14, -.262]]); z = CubicSpline(np.arange(10), z)(np.linspace(0, 9, 30)); o.strand(np.stack([0 * z[:, 0], *z.T], 1), np.full(30, .029), np.nan, 900, sides=8, ply=0)
    return o


WHOLE = ['straight']          # worn with the whole scalp and its own ears, so nothing has to cover an old parting
def made(name):
    """A style's yarn, the head it's on, and what finish needs to shade it and hang it."""
    if name == 'straight':
        from shell import straight, Long; s = straight(); f = np.concatenate(s.shade); return s.o, s.K.all, s.parting(), dict(swing=Long(s.lines), sink=lambda q: f, hold=lambda q, w: np.ones(len(q), bool))
    H, cap, top, low = bob(); o = lay(top, low); return o, H, cap, dict(swing=Ease([(l[2], l[0]) for l in top if l[3] == 'side']), **rounded(o, top))
VIEWS = [180, -90, -35, 0]
if __name__ == '__main__':
    name, what = sys.argv[1:3]; o, H, cap, more = made(name)
    if what == 'grey': print(sum(map(len, o.f)), 'triangles'); Image.fromarray(np.hstack([np.asarray(render(o, y, *(([0, 1.41, 0], 1.43) if name == 'bob' else ([0, 1.28, 0], 1.45)), int(sys.argv[4]) if len(sys.argv) > 4 else 480, H)) for y in VIEWS])).save(sys.argv[3], quality=93)
    else: finish(o, cap, H, what, 1400 if name == 'bob' else 750, name, long=(.014, .04), lift=.24, curly=1.2, thin=.00065, deep=1.9, **more)
