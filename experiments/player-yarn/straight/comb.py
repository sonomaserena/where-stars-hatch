"""Straight hair in yarn: the bob and long straight (CH-11, page 2; build plan 2.18). From the repository root:

  python3 experiments/player-yarn/straight/comb.py bob|straight grey PICTURE, or OUT.glb

shell.py builds both. What's here is shared: one round strand, the bob's outline, the swing, and the commands."""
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


WHOLE = ['straight']          # worn with the whole scalp and its own ears, so nothing has to cover an old parting
def made(name):
    """A style's yarn, the head it's on, and what finish needs to shade it and hang it."""
    import shell; s = getattr(shell, name)(); f = np.concatenate(s.shade); return s.o, s.K.all if name in WHOLE else s.K.m, s.parting() if name in WHOLE else s.K.cap, dict(swing=(shell.Long if name in WHOLE else Ease)(s.lines), sink=lambda q: f, hold=lambda q, w: np.ones(len(q), bool))
VIEWS = [180, -90, -35, 0]
if __name__ == '__main__':
    name, what = sys.argv[1:3]; o, H, cap, more = made(name)
    if what == 'grey': print(sum(map(len, o.f)), 'triangles'); Image.fromarray(np.hstack([np.asarray(render(o, y, *(([0, 1.41, 0], 1.43) if name == 'bob' else ([0, 1.28, 0], 1.45)), int(sys.argv[4]) if len(sys.argv) > 4 else 480, H)) for y in VIEWS])).save(sys.argv[3], quality=93)
    else: finish(o, cap, H, what, 750, name, long=(.014, .04), lift=.24, curly=1.2, thin=.00065, deep=1.9, **more)
