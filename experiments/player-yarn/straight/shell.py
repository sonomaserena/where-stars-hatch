"""The bob and long straight, each as a shell (CH-11, page 2; build plan 2.18). comb.py runs it.

Each part of the hair is one closed sheet of yarn, pressed into strands on the outside with a dark lining on the inside. The strands
share the sheet, so they can't come apart when the hair swings. Thin loose strands lie on top where you look closest: the parting, the
lock behind the ear, beside the face, and the ends. Heights near the head are measured up from the scalp, so nothing hovers."""
from comb import *

# lines from the parting to the ends. Four numbers: a place on the scalp and how far above it. Three: a place in the air.
BACK = [(.050, 1.74, -.13, .012), (.040, 1.72, -.18, .026), (.025, 1.66, -.28, .046), (.010, 1.56, -.34, .054), (0, 1.42, -.37, .056), (0, 1.27, -.428), (0, 1.10, -.425), (0, .95, -.412), (0, .765, -.402)]
RIGHT_BACK = [[(.058, 1.70, .245, .010), (-.06, 1.675, .265, .014), (-.19, 1.60, .262, .015), (-.30, 1.51, .225, .014), (-.375, 1.462, .150, .016), (-.428, 1.425, .045), (-.424, 1.285, -.048), (-.422, 1.06, -.085), (-.398, .775, -.215)],
              [(.058, 1.75, .16, .012), (-.09, 1.74, .17, .028), (-.22, 1.68, .14, .038), (-.33, 1.575, .08, .044), (-.40, 1.47, .010, .044), (-.440, 1.375, -.065), (-.440, 1.25, -.105), (-.425, 1.05, -.150), (-.394, .775, -.235)],
              [(.058, 1.765, .05, .012), (-.08, 1.77, .02, .032), (-.24, 1.69, -.02, .048), (-.36, 1.56, -.07, .054), (-.42, 1.42, -.13, .054), (-.435, 1.28, -.185), (-.422, 1.11, -.220), (-.398, .95, -.256), (-.372, .77, -.292)],
              [(.058, 1.755, -.06, .012), (-.05, 1.76, -.11, .032), (-.18, 1.68, -.19, .050), (-.27, 1.56, -.26, .055), (-.31, 1.42, -.31, .055), (-.318, 1.27, -.352), (-.302, 1.10, -.360), (-.280, .95, -.360), (-.254, .765, -.360)], BACK]
RIGHT_FRONT = [[(-.322, 1.53, .190, .004), (-.366, 1.44, .188, .012), (-.376, 1.36, .188, .015), (-.374, 1.26, .192, .017), (-.370, 1.15, .215), (-.345, 1.02, .255), (-.308, .89, .288)],
               [(-.345, 1.53, .122, .002), (-.392, 1.44, .118, .010), (-.400, 1.36, .114, .015), (-.398, 1.26, .114, .018), (-.396, 1.15, .150), (-.378, 1.02, .212), (-.346, .89, .258)]]
UNDER_EAR = [[(-.330, 1.27, .125), (-.372, 1.17, .162), (-.380, 1.06, .205), (-.358, .97, .240), (-.334, .895, .268)], [(-.325, 1.27, .045), (-.362, 1.17, .060), (-.398, 1.06, .110), (-.392, .97, .175), (-.374, .895, .215)], [(-.330, 1.285, -.045), (-.372, 1.17, -.050), (-.408, 1.06, .025), (-.422, .97, .125), (-.410, .90, .190)]]
SIDE = [(.060, 1.765, .06, .012), (.17, 1.75, .05, .032), (.32, 1.64, .05, .044), (.405, 1.50, .045, .050), (.462, 1.37, .035)]
LEFT_FRONT = [[(.060, 1.70, .245, .010), (.14, 1.665, .260, .014), (.23, 1.58, .255, .016), (.31, 1.48, .235, .018), (.36, 1.38, .215, .020), (.390, 1.25, .215), (.380, 1.12, .235), (.340, 1.00, .264), (.306, .89, .288)],
              [(.060, 1.75, .16, .012), (.17, 1.72, .16, .030), (.30, 1.62, .14, .040), (.385, 1.50, .125, .044), (.446, 1.37, .115), (.445, 1.24, .130), (.425, 1.11, .170), (.390, 1.00, .210), (.357, .892, .242)], [*SIDE, (.455, 1.24, .050), (.440, 1.11, .095), (.417, 1.00, .150), (.394, .895, .190)]]
LEFT_BACK = [[*SIDE, (.452, 1.24, .020), (.434, 1.10, -.050), (.412, .95, -.150), (.394, .775, -.215)],
             [(.060, 1.765, -.01, .012), (.17, 1.75, -.04, .032), (.31, 1.65, -.06, .048), (.40, 1.52, -.09, .054), (.443, 1.38, -.100), (.445, 1.26, -.135), (.426, 1.10, -.178), (.400, .95, -.236), (.372, .77, -.290)],
             [(.060, 1.755, -.07, .012), (.13, 1.76, -.11, .032), (.23, 1.68, -.19, .050), (.29, 1.56, -.26, .055), (.32, 1.42, -.31, .055), (.318, 1.27, -.352), (.302, 1.10, -.360), (.280, .95, -.360), (.254, .765, -.360)], [(q[0] - .024 * min(1, k / 3), q[1], q[2] + .007 * min(1, k / 3), *q[3:]) for k, q in enumerate(BACK)]]          # on past the middle, under the right side
ROUND = np.array([0, .16, .5, .84]); RISE = 2 * np.sqrt(ROUND * (1 - ROUND)); BLUNT = ((.05, .94), (.10, .45), (.11, .02))


class Long(Ease):
    """Bones for hair past the shoulders: still down to the ear, then bending at the neck and again on the back."""
    ABOVE, BEND, PLACES = (1.46, 1.06), (1.18, .86), (1.30, 1.04)
    def __init__(self, lines):          # lines: [(way, points)]
        ways = np.array([w for w, _ in lines]); self.joints = []
        for w in self.WAYS:
            p = lines[np.argmin(np.abs((ways - w + 180) % 360 - 180))][1]; a = np.radians(w)
            for y in (*self.PLACES, p[-1, 1]): r = np.hypot(*p[np.argmin(np.abs(p[:, 1] - y))][[0, 2]]); self.joints.append([np.sin(a) * r, y, np.cos(a) * r])
        self.joints = np.array(self.joints)


class Shell:
    """Every sheet, and the strands lying on them. shade keeps step with the points."""
    def __init__(self, K): self.K, self.o, self.shade, self.lines = K, Comb(), [], []; self.C = np.array([0, 1.38, -.05]); self.ray = trimesh.ray.ray_pyembree.RayMeshIntersector(K.m)
    def spot(self, q): return np.array(q) if len(q) == 3 else (lambda p, d: p[0] + unit(np.array(q[:3]) - self.K.C) * q[3])(*self.K.on(np.array(q[:3]) - self.K.C))
    def clear(self, p, by):          # out of the head, if it dips in
        s = p.reshape(-1, 3); q = s - self.C; far = np.linalg.norm(q, axis=1); hit, who, _ = self.ray.intersects_location(np.tile(self.C, (len(q), 1)), q, multiple_hits=True); skull = np.zeros(len(q)); np.maximum.at(skull, who, np.linalg.norm(hit - self.C, axis=1))
        lift = np.where(s[:, 1] > 1.14, np.maximum(0, skull + np.broadcast_to(by, p.shape[:2]).ravel() - far), 0).reshape(p.shape[:2]); lift = np.maximum(gaussian_filter1d(lift, 1, axis=0, mode='nearest'), lift); return p + unit(q).reshape(p.shape) * lift[..., None]
    def sheet(self, lines, count, seed, steps=34, late=True, deep=.62, thick=.016, groove=.010, notch=0., still=False, grain=.62):
        """One closed sheet. Gives back each strand's crest, how wide it is there, and which way is out."""
        r = np.random.default_rng(seed); K = np.array([[self.spot(q) for q in l] for l in lines]); at = np.r_[0, np.linalg.norm(np.diff(K, axis=1), axis=2).mean(0).cumsum()]; g = np.linspace(0, 1, steps); S = CubicSpline(at / at[-1], K, axis=1)(g); A = np.linspace(0, 1, 300); Q = PchipInterpolator(np.r_[0, np.linalg.norm(np.diff(K, axis=0), axis=2).mean(1).cumsum()] / np.linalg.norm(np.diff(K, axis=0), axis=2).mean(1).sum(), S)(A); n = count
        start = np.array([(0, .16, .04, .24)[i % 4] for i in range(n)]) * r.uniform(.75, 1.2, n) * late; start[0] = 0; w = np.stack([m * (.04 + .96 * ease((g - t) / .28)) if t else m * np.ones(steps) for t, m in zip(start, r.uniform(.78, 1.24, n))], 1) * np.exp(.02 * np.stack([wander(r, steps, 9) for _ in range(n)], 1)); w[steps // 2:] = w[steps // 2]
        cols = np.r_[(np.arange(n)[:, None] + ROUND).ravel(), n]; high = np.r_[np.tile(RISE, n), 0]; who = np.minimum(cols.astype(int), n - 1); P, W = np.zeros((steps, len(cols), 3)), np.zeros((steps, n))
        for k in range(steps): d = np.r_[0, np.linalg.norm(np.diff(Q[:, k], axis=0), axis=1).cumsum()]; b = np.r_[0, (w[k] / w[k].sum()).cumsum()] * d[-1]; W[k] = np.diff(b); m = np.interp(cols, np.arange(n + 1), b); P[k] = np.stack([np.interp(m, d, c) for c in Q[:, k].T], 1)
        tip = r.uniform(-.011, .013, n)[who]; P[..., 1] += tip * ease((g - .75) / .25)[:, None]; away = P - [0, 1.36, -.05]; away[..., 1] *= np.clip((P[..., 1] - 1.42) / .3, 0, 1); T = unit(np.gradient(P, axis=0)); out = unit(away - T * (away * T).sum(-1, keepdims=True))
        edge = np.minimum(cols, n - cols); P = self.clear(P, np.interp(edge, [0, 1], [.001, .008])); crest = high * np.minimum(W[:, who] * deep, groove) * np.interp(g, [0, .22], [.6, 1])[:, None] + (np.stack([r.uniform(-.006, .006) * ease(g / .3) for _ in range(n)], 1)[:, who] * np.minimum(1, high * 1.2))
        P[-1] -= T[-1] * (notch * (1 - high) ** 2)[:, None]; P[-2] -= T[-2] * (notch * .55 * (1 - high) ** 2)[:, None]          # the ends come apart a little
        top = P + out * crest[..., None]; inside = self.clear(P - out * (thick * ease(g / .15))[:, None, None], .003); ways = np.degrees(np.arctan2(P[-1, :, 0], P[-1, :, 2])); ways = np.where((np.abs(P[-1, :, 0]) < 1e-3) & (P[-1, :, 2] < 0), np.sign(ways[len(ways) // 2]) * 180, ways)
        if still: ways = ways * np.nan
        # the ends: rounded over, then in to the lining
        lip = [P[-1] + out[-1] * crest[-1][:, None] * .72 + T[-1] * (.007 * high)[:, None], P[-1] + T[-1] * (.004 * high)[:, None]]; V = np.concatenate([top, np.stack(lip)]); s = np.r_[0, np.linalg.norm(np.diff(P.mean(1), axis=0), axis=1).cumsum()]; s = np.r_[s, s[-1] + .008, s[-1] + .02]; tone = r.uniform(.86, 1.12, n); flip = (np.cross(P[steps // 2 + 1, 4] - P[steps // 2, 4], P[steps // 2, 6] - P[steps // 2, 4]) @ out[steps // 2, 4]) < 0
        self.put(V, np.stack(np.broadcast_arrays(s[:, None] / wool.LONG, cols[None] * grain + seed * .37), -1), ways, np.interp(high, [0, .73, 1], [.20, .92, 1.12]) * tone[who] * np.r_[np.ones(steps), .8, .3][:, None], flip)
        c = np.r_[np.arange(0, 4 * n, 2 if notch else 8), 4 * n]; L = inside[:, c].copy(); L[:, [0, -1]] = P[:, [0, -1]]; L[-1] = lip[1][c]; self.put(L[:, ::-1], np.stack(np.broadcast_arrays(s[:steps, None] / wool.LONG, cols[c][::-1][None] * grain), -1), ways[c][::-1], .26, flip)
        mid = 4 * np.arange(n) + 2; [self.lines.append((ways[j], P[:, j])) for j in mid if not still]; return top[:, mid], W / 2, out[:, mid], start, ways[mid]
    def put(self, V, uv, ways, shade, flip):
        a, b = V.shape[:2]; v = V.reshape(-1, 3); i = (np.arange(a - 1)[:, None] * b + np.arange(b - 1)).ravel(); f = np.vstack([np.c_[i, i + b, i + 1], np.c_[i + 1, i + b, i + b + 1]]); f = f[:, ::-1] if flip else f; m = trimesh.Trimesh(v, f, process=False); self.o.way = 0; self.o.add(v, f, uv.reshape(-1, 2), np.array(m.vertex_normals)); self.o.phi[-1] = np.tile(ways, a); self.shade.append(np.broadcast_to(shade, (a, b)).ravel())
    def strand(self, p, r, way, seed, light=1., sides=7, ends=BLUNT):
        self.o.strand(p, r, way, seed, sides=sides, ply=.05, ends=ends); v, n = self.o.v[-1], self.o.n[-1]; away = v - [0, 1.36, -.05]; away[:, 1] *= np.clip((v[:, 1] - 1.42) / .3, 0, 1); self.shade.append(np.interp((n * unit(away)).sum(1), [-.1, .25, .62, .95], [.22, .45, .95, 1.16]) * light)
    def loose(self, made, pick, seed, size=.74, first=0., last=1., ends=BLUNT):
        """Strands lying on a sheet, each along one of its own."""
        top, half, out, start, ways = made; r = np.random.default_rng(seed); steps = len(top); g = np.linspace(0, 1, steps)
        for i in pick:
            a = max(first, start[i] + .05 if start[i] else 0); m = (g >= a) & (g <= last); t = g[m]; q = np.linspace(0, m.sum() - 1, max(8, int(m.sum() * .6))); at = lambda x: np.stack([np.interp(q, np.arange(len(x)), c) for c in x.T], 1); rad = np.maximum(half[m, i], .0055) * size * np.interp(t, [a, a + .28, .9, 1], [.45, 1, 1, .9])
            lift = rad * .45 - (.012 if a else .010) * (1 - ease((t - a) / .28)); slide = np.cross(out[m, i], unit(np.gradient(top[m, i], axis=0))) * (r.uniform(-.9, .9) * half[m, i] * ease((t - a) / .8))[:, None]; p = top[m, i] + out[m, i] * lift[:, None] + slide; p[:, 1] -= r.uniform(-.004, .014) * ease((t - .7) / .3); self.strand(at(p), np.interp(q, np.arange(len(rad)), rad), ways[i], seed + i, r.uniform(.94, 1.08), ends=ends)

    def parting(self):          # a strip of dark wool on the scalp, under the parting
        m = self.K.m; v = m.vertices; f = m.faces; u = m.submesh([((np.abs(v[f, 0] - .06) < .05) & (v[f, 1] > 1.6) & (v[f, 2] < .21) & (v[f, 2] > -.25)).all(1)], append=True, repair=False); u.vertices = u.vertices + u.vertex_normals * .002; return u


def straight():
    K = Skull(); s = Shell(K); rb = s.sheet(RIGHT_BACK, 36, 5); lb = s.sheet(LEFT_BACK, 28, 6); lf = s.sheet(LEFT_FRONT, 14, 7); rf = s.sheet(RIGHT_FRONT, 4, 8, late=False); s.sheet(UNDER_EAR, 8, 9, steps=16, late=False)
    s.loose(rb, [5, 8, 12, 15, 19, 22, 26, 29, 33], 40); s.loose(lb, [1, 5, 8, 12, 16, 19, 23], 80); s.loose(lf, [0, 2, 5, 8, 11], 120); s.loose(rf, [0, 3], 140, .7)
    # the seam down the middle of the back
    m = np.array([s.spot(q) for q in BACK]); at = np.r_[0, np.linalg.norm(np.diff(m, axis=0), axis=1).cumsum()]; p = CubicSpline(at, m)(np.linspace(.03, at[-1], 28)); p[:, 2] -= np.interp(np.arange(28), [0, 3], [0, .010]); s.strand(p, np.interp(np.arange(28), [0, 6], [.009, .017]), 180, 160)
    # the lock behind the ear, and a finer one that closes in on it
    for k, (drop, wide) in enumerate([((0, 0, 0), .0165), ((-.014, .020, -.010), .0115)]):
        q = np.array([s.spot(x) for x in [(.050, 1.70, .247, .010), (-.06, 1.675, .265, .017), (-.19, 1.60, .262, .023), (-.30, 1.515, .225, .025), (-.372, 1.468, .150, .028), (-.428, 1.442, .062), (-.440, 1.405, -.018), (-.424, 1.335, -.062), (-.400, 1.255, -.072)]]); q += np.array(drop) * np.array([0, 1, 1, 1, .7, .3, .1, 0, 0])[:, None]
        at = np.r_[0, np.linalg.norm(np.diff(q, axis=0), axis=1).cumsum()]; s.strand(CubicSpline(at, q)(np.linspace(0, at[-1], 30)), wide * np.interp(np.linspace(0, 1, 30), [0, .3, .55, .8, 1], [.35, 1, 1, .72, .5]), np.nan, 170 + k, sides=9, ends=((.62, .78), (.98, .15)))
    return s


CHEEK = [[(.330, 1.57, .215), (.372, 1.43, .222), (.384, 1.30, .222), (.380, 1.18, .215), (.372, 1.085, .205)], [(.420, 1.57, .150), (.462, 1.43, .165), (.478, 1.30, .165), (.474, 1.18, .160), (.458, 1.080, .150)], [(.470, 1.57, .030), (.530, 1.43, .030), (.548, 1.30, .030), (.545, 1.18, .030), (.515, 1.080, .025)]]


class Head:          # the bob covers the ears, so it's worn on the body the puffs and curls wear
    def __init__(self): self.m, self.cap = head()[:2]; self.C = np.array([0, 1.42, 0])


def bob():
    s = Shell(Head()); S = BOB; line = Line(S); down = lambda way, low, open_=0.: [tuple(q) for q in sheet(S, line, np.radians(way + open_ * ease((np.linspace(0, 1, 13) - .55) / .45)), np.linspace(0, line.at(low), 13))]
    tip = lambda way: 1.462 - .040 * (abs(way) / 47) ** 2; side = lambda a, b: [down(w, S['hem']) for w in np.linspace(a, b, 9)]; more = dict(deep=.95, groove=.027, thick=.020, grain=1.05); ROUNDED = ((.62, .78), (.98, .15))
    r = s.sheet(side(-45, -180), 26, 5, steps=38, notch=.014, **more); l = s.sheet(side(45, 184), 26, 6, steps=38, notch=.014, **more)
    fr = s.sheet([down(w, tip(w), o) for w, o in ((-49, 0), (-36, 0), (-22, 0), (-8, -1), (6, -5))], 9, 7, steps=26, notch=.026, still=True, **more); fl = s.sheet([down(w, tip(w), o) for w, o in ((6, 5), (18, 1), (33, 0), (49, 0))], 6, 8, steps=26, notch=.026, still=True, **more)
    # hair between the outside and the cheek, so no ear shows from the front
    for k in (-1, 1): s.sheet([[(k * x, y, z) for x, y, z in l] for l in CHEEK], 6, 9 + k, steps=18, late=False, notch=.010, **more); s.shade[-2:] = [q * .8 for q in s.shade[-2:]]
    s.loose(r, [0, 3, 7, 11, 15, 19, 23], 40, .66, ends=ROUNDED); s.loose(l, [0, 4, 8, 12, 16, 20], 80, .66, ends=ROUNDED); s.loose(fr, [2, 5, 8], 120, .66, ends=ROUNDED); s.loose(fl, [1, 4], 140, .66, ends=ROUNDED)
    p = np.array(down(180, S['hem'] - .006)); p = CubicSpline(np.arange(13), p)(np.linspace(.8, 12, 24)); p[:, 2] -= .008; s.strand(p, np.interp(np.arange(24), [0, 8], [.011, .024]), 180, 161, ends=ROUNDED)          # the seam down the back
    z = np.array([[1.705, .27], [1.770, .16], [1.792, .02], [1.770, -.14], [1.68, -.275]]); z = CubicSpline(np.arange(5), z)(np.linspace(0, 4, 16)); s.strand(np.stack([0 * z[:, 0], *z.T], 1), np.full(16, .029), np.nan, 160, .25)          # dark wool under the parting
    return s
