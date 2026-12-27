"""What each part of Juniper is made of, found from the sculpt's own creases (tools from angler_colours.py), with brass buttons, stitching and freckled apples laid on.
Left and right are Juniper's own: their right leg (minus x) wears the sage patches, sage cuff and sage boot, their left the ochre patches, russet cuff and ochre boot. Never mirror them."""
import numpy as np, trimesh
from scipy.spatial import cKDTree
from angler_colours import spread, tidy, whole, straighten, crease, capsule
from gardener_colours import picker, sew, follow
TAGS = 'experiments/resident-rigs/juniper-parts.npz'
H = lambda s: [int(s[i:i + 2], 16) for i in (0, 2, 4)]
# read off CH-20-identity-turnaround-r01 (Gemini's brief, crosswalk xok2fw, section 4)
SHEET = {'skin': H('EEB78B'), 'curls': H('C4572A'), 'band': H('7A3018'), 'sweater': H('E0A23A'), 'cream': H('F2E5CA'), 'cuff': H('E0A23A'), 'collar': H('E0A23A'), 'overalls': H('B55348'), 'sagepatch': H('7D8466'), 'ochrepatch': H('DF9F42'), 'sageroll': H('8A9070'), 'russetroll': H('B55348'), 'sageboot': H('7D8466'), 'ochreboot': H('C38843'), 'sagesole': H('5C5A46'), 'ochresole': H('7C5630'), 'button': H('B9914A'), 'apple': H('C93B2F'), 'sprig': H('7F8C58'), 'leaf': H('7F8C58'), 'paint': H('E8BA46'), 'wood': H('E5C69B'), 'lead': H('3B3532'), 'stitch': H('E3A24A'), 'whip': H('C98A3C'), 'welt': H('E6C083'), 'lace': H('5B3A22')}
DEEP = {'curls': H('8E3717'), 'cuff': H('A86F22'), 'collar': H('A86F22'), 'band': H('4E1C0E')}
SIDE = lambda v, a, b: np.where(v[:, 0] < 0, a, b)

# ---- the sweater. Rows run round the sleeves and across the chest; two rows of stitches to a stripe
ROW, COL, AXIS = .0240, .0265, (.985, -.0)
def cloth(v):          # where a point sits in the knitting: along the columns, and across them
    ax = np.abs(v[:, 0]); arm = (ax > .215) & (v[:, 1] > .865); r = np.hypot(v[:, 1] - AXIS[0], v[:, 2] - AXIS[1]); a = np.arctan2(v[:, 2] - AXIS[1], v[:, 1] - AXIS[0])
    return np.where(arm, ax - .215, 1.06 - v[:, 1]), np.where(arm, a * .0875, np.arctan2(v[:, 0], v[:, 2] + .02) * .2), arm
def stitches(v):          # for print.py: is each point in a cream stripe, and how far down between the strands it sits (1 on top, 0 in the gap). Every stitch is a V
    a, b, _ = cloth(v); u = np.abs((b / COL) % 1 - .5) * 2; row = a / ROW + u * .62; t = row % 1; leg = np.minimum(u, 1 - u) * 2          # u: 0 in the middle of the V, 1 between two Vs
    return np.floor(row / 2) % 2 == 1, np.clip(np.sin(np.pi * t) ** .6 * (.30 + .70 * np.clip(leg * 2.2, 0, 1) ** .8), 0, 1)
def knit(v, lab):          # the ribs of the cuffs and collar. The sweater's own stitches are printed into the cloth afterwards, where they can be fine (experiments/felt-juniper/print.py)
    a = np.arctan2(v[:, 2] - AXIS[1], v[:, 1] - AXIS[0]); n = np.arctan2(v[:, 0], v[:, 2]); return np.select([lab == 'sweater', lab == 'cuff', lab == 'collar'], [0., .0050 * np.cos(a * 26), .0042 * np.cos(n * 36) + .004], 0.)

def head(v, f):
    x, y, z = v.T; ax = np.abs(x); pick = picker(v, f); s = {}; z_ = z + .10
    s['skin'] = ((z_ > .33) & (ax < .17) & (y > 1.2) & (y < 1.465)) | ((z_ > .12) & (z_ < .3) & (y < 1.13)) | (np.hypot(x, z) < .10) & (y < 1.13) | pick(0, [(k * a, b) for k in (1, -1) for a, b in ((.20, 1.32), (.21, 1.25), (.17, 1.45), (.15, 1.48))] + [(.03, 1.57), (.06, 1.57), (.1, 1.56), (.12, 1.54), (-.08, 1.55), (-.085, 1.51), (.05, 1.5)], .007) | pick(90, [(-.02, 1.33), (-.035, 1.27), (-.18, 1.32), (-.16, 1.38), (-.15, 1.355), (-.17, 1.25), (-.055, 1.215), (-.15, 1.22), (-.185, 1.4)], .007) | pick(270, [(.02, 1.30), (-.02, 1.33), (.035, 1.27), (.08, 1.33), (.10, 1.24), (.15, 1.24), (.05, 1.22)], .007)
    tip, root = np.array([-.375, 1.727]), np.array([-.245, 1.625]); d = (root - tip) / np.linalg.norm(root - tip); t = (np.c_[x, y] - tip) @ d; far = np.abs((np.c_[x, y] - tip) @ [-d[1], d[0]]); s['paint'] = (t > -.02) & (t < .12) & (far < .032) & (z_ > -.12) & (z_ < .10)
    s['leaf'] = pick(0, [(.30, 1.70), (.26, 1.71), (.33, 1.72), (.31, 1.65), (.25, 1.67), (.28, 1.625), (.26, 1.645), (.31, 1.63)], .012) | pick(180, [(-.30, 1.70), (-.27, 1.72), (-.33, 1.68), (-.30, 1.65)], .012)
    s['band'] = pick(180, [(u, 1.424 + 1.9 * u * u) for u in np.arange(-.15, .151, .012)], .010) | pick(90, [(.13 + .012 * i, 1.60 - .0105 * i) for i in range(11)], .008)
    leafy = (x > .205) & (y > 1.605) & (z_ > -.13) & (z_ < .16) & (y > 1.605 + .9 * np.maximum(.25 - x, 0)) & (y > 1.605 + .6 * np.maximum(x - .30, 0)); banded = ~s['band'] & (cKDTree(v[s['band']]).query(v)[0] < .022)
    s['curls'] = ((((y > 1.40) & (z_ < .06)) | ((z_ < -.12)) | ((y > 1.62) & (z_ < .4))) & ~leafy & ~banded) | pick(0, [(-.03, 1.52), (-.035, 1.49), (-.01, 1.62), (.19, 1.55), (.2, 1.51), (.25, 1.5), (.24, 1.42), (-.2, 1.54), (-.13, 1.58), (-.25, 1.48), (-.26, 1.55), (-.3, 1.45), (-.27, 1.41), (-.27, 1.36), (-.255, 1.305), (-.27, 1.28), (-.26, 1.18), (-.28, 1.14), (.27, 1.37), (.28, 1.24), (.29, 1.17), (.28, 1.13), (.27, 1.33), (.255, 1.29), (.1, 1.62), (.26, 1.58), (-.17, 1.56), (-.225, 1.43)], .007) | pick(90, [(-.09, 1.34), (-.12, 1.30), (-.09, 1.24), (-.11, 1.19), (-.105, 1.265), (-.105, 1.37), (.03, 1.21), (-.17, 1.42), (-.1, 1.43), (0, 1.41), (.07, 1.36), (.07, 1.3), (.08, 1.22), (.1, 1.18), (.08, 1.14)], .007) | pick(270, [(.16, 1.35), (.18, 1.3), (.2, 1.44), (.1, 1.42), (0, 1.41), (-.12, 1.35), (-.12, 1.28), (-.1, 1.2), (-.03, 1.21)], .006)
    for k in ('paint', 'leaf', 'band'): s['curls'] &= ~s[k]; s['skin'] &= ~s[k]
    s['curls'] &= ~s['skin']; lab = whole(f, spread(v, f, s), .004); m = lab == 'paint'; lab[m & (t < .062)] = 'wood'; lab[m & (t < .022)] = 'lead'; return lab

def body(v, f):
    x, y, z = v.T; ax = np.abs(x); pick = picker(v, f); both = lambda L: [(k * a, b) for k in (1, -1) for a, b in L]; s = {}
    s['skin'] = (ax > .57) | (y > 1.099) & (ax < .085); s['cuff'] = (ax > .45) & (ax < .525); s['collar'] = pick(0, both([(.0, 1.068), (.05, 1.07), (.09, 1.085)]), .006) | pick(180, both([(0, 1.07), (.05, 1.073), (.09, 1.08)]), .006)
    s['sweater'] = ((ax > .27) & (ax < .42) & (y > .86)) | pick(0, both([(0, 1.01), (.05, 1.0), (.07, 1.02), (.0, .985), (.205, .95), (.215, .9), (.2, 1.02)]), .008) | pick(180, both([(0, 1.02), (0, 1.04), (.19, .98), (.2, .9), (.15, .99), (.22, .85), (.16, .92)]), .008) | pick(0, both([(.04, .982), (.093, 1.035)]), .006) | pick(90, [(u, h) for u in (-.05, 0, .05) for h in (.83, .87)], .01) | pick(270, [(u, h) for u in (-.05, 0, .05) for h in (.83, .87)], .01)
    s['overalls'] = ((y > .55) & (y < .74)) | ((y > .37) & (y < .5) & (ax < .11)) | pick(0, both([(.0, .9), (.1, .9), (.0, .8), (.03, .85), (.1, .86), (.15, .88), (.145, 1.02), (.15, 1.05), (.16, 1.08), (.05, .94), (.23, .78), (.13, 1.0), (.165, 1.0)]), .008) | pick(180, both([(0, .9), (.1, .88), (.05, .94), (.17, .83), (.05, .985), (.08, 1.02), (.115, 1.05), (.15, 1.085), (.07, .99), (.2, .815)]), .008) | pick(90, [(.03, .45), (0, .45), (.1 - .16, .45), (.02, .52), (.02, .38), (-.02, .38)], .008) | pick(270, [(-.03, .45), (0, .45), (.06, .45), (-.02, .52), (-.02, .38), (.02, .38)], .008)
    s['patch'] = pick(0, both([(a, b) for a in (.17, .21, .25) for b in (.39, .44, .5)]), .02) | pick(180, both([(a, b) for a in (.14, .18, .22) for b in (.39, .44, .5)]), .02) | pick(180, both([(.108, .48), (.112, .45), (.118, .41), (.122, .38), (.112, .51)]), .007)
    s['apple'] = pick(0, both([(.105, .785), (.172, .785), (.105, .765), (.172, .765)]), .012); s['sprig'] = pick(0, both([(.10, .838), (.115, .836), (.13, .835), (.145, .836), (.16, .836), (.175, .838)]), .006)
    s['roll'] = ((y > .255) & (y < .335) & (pick(0, both([(.2, .30), (.1, .30), (.05, .30)]), .02) | pick(180, both([(.2, .30), (.1, .30)]), .02) | pick(90, [(0, .3), (.1, .3), (-.1, .3)], .02) | pick(270, [(0, .3), (.1, .3), (-.1, .3)], .02))); s['boot'] = y < .20
    for k in ('sweater', 'overalls'): s[k] &= ~(s['patch'] | s['apple'] | s['sprig'])
    lab = whole(f, spread(v, f, s), .004); lab[(lab == 'boot') & (y < .036)] = 'sole'; lab[(np.hypot(ax - .138, y - .953) < .029) & (z > .1)] = 'button'
    pair = {'patch': ('sagepatch', 'ochrepatch'), 'roll': ('sageroll', 'russetroll'), 'boot': ('sageboot', 'ochreboot'), 'sole': ('sagesole', 'ochresole')}
    for k, (a, b) in pair.items(): m = lab == k; lab[m] = SIDE(v[m], a, b)
    return lab
SORT = {'Head': head, 'Body': body}

# ---- sewing: spots read off the sculpt's own seams, on their left. Both sides unless it says so
FRONT = {'centre': [(0, .535), (0, .950)], 'yoke': [(-.183, .871), (.183, .871)], 'waist': [(-.052, .752), (.052, .752)], 'bib': [(-.092, .956), (0, .952), (.092, .956)]}
POCKET = {0: [(.071, .738), (.073, .65), (.092, .608), (.135, .594), (.185, .595), (.222, .608), (.235, .65), (.235, .744)], 180: [(.082, .737), (.085, .65), (.10, .608), (.155, .594), (.215, .606), (.242, .65), (.238, .742)]}
STRAP = {0: [[(.111, .995), (.117, 1.082)], [(.164, .995), (.177, 1.078)]], 180: [[(.040, .980), (.134, 1.085)], [(.108, .965), (.183, 1.075)]]}
PATCH = {0: [(.147, .508), (.160, .520), (.262, .533), (.280, .520), (.297, .392), (.285, .378), (.170, .360), (.156, .372), (.147, .508)], 180: [(.109, .505), (.122, .516), (.235, .528), (.252, .516), (.270, .395), (.258, .380), (.138, .366), (.122, .380), (.109, .505)]}
def even(path, step=.004): q = np.array(path, float); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, k[-1], max(3, int(k[-1] / step))); return np.c_[np.interp(t, k, q[:, 0]), np.interp(t, k, q[:, 1])]
def dropper(v, f):
    g = trimesh.Trimesh(v, f, process=False)
    def drop(o, d): loc, i, t = g.ray.intersects_location(np.asarray(o, float), np.asarray(d, float), multiple_hits=False); k = np.argsort(i); return loc[k], g.face_normals[t[k]]
    def on(yaw, q): c = np.cos(np.radians(yaw)); q = np.asarray(q, float); return drop(np.c_[q[:, 0], q[:, 1], np.full(len(q), 2. * c)], np.tile([0, 0, -c], (len(q), 1)))
    return drop, on
def parts(P):
    out = {}
    for piece, sort in SORT.items():
        v, f, j, w = P[piece]; T = np.load(TAGS); lab = T[piece + ' is'][cKDTree(T[piece + ' at']).query(v)[1]]; face = tidy(f, lab, len(v)); v = straighten(v, f, face) if piece == 'Body' else v          # hair keeps the exact strands it has
        for k in np.unique(face): u, q = np.unique(f[face == k], return_inverse=True); out[f'{piece} {k}'] = (v[u], q.reshape(-1, 3), j[u], w[u])
    v, f, j, w = P['Body']; drop, at = dropper(v, f); spot = follow(v, f, j, w); L, W, B, C = [], [], [], []
    for q in FRONT.values(): L.append(at(0, even(q)))
    L += [at(180, even([(0, .56), (0, .950)])), at(180, even([(-.225, .800), (.225, .800)]))]
    for s in (1, -1):
        for yaw in (0, 180):
            L += [at(yaw, even(q) * [s, 1]) for q in [POCKET[yaw], [POCKET[yaw][0], POCKET[yaw][-1]]] + STRAP[yaw]]
            q = even(PATCH[yaw], .001); k = np.arange(8, len(q) - 8, 26); n = q[k + 3] - q[k - 3]; n = np.c_[n[:, 1], -n[:, 0]] / np.linalg.norm(n, axis=1)[:, None]          # whip stitches, over the patch's edge
            for c, d in zip(q[k], n): W.append(at(yaw, (c + np.linspace(-.013, .012, 7)[:, None] * d) * [s, 1]))
        y = np.arange(.365, .790, .004); L.append(drop(np.c_[np.full(len(y), 2. * s), y, np.full(len(y), .062)], np.tile([-s, 0, 0.], (len(y), 1))))
        m = (v[:, 1] < .05) & (v[:, 0] * s > 0); c = (v[m].min(0) + v[m].max(0)) / 2; h = np.ptp(v[m], axis=0) / 2; a = np.linspace(0, 2 * np.pi, 170); D = np.c_[np.sin(a) * .6, 0 * a, np.cos(a)]; D /= np.linalg.norm(D, axis=1)[:, None]; B.append(drop(np.c_[c[0] + 1.4 * h[0] * np.sin(a), np.full(170, .046), c[2] + 1.4 * h[2] * np.cos(a)], -D))
        for y in (.168, .196, .224):
            for g in (1, -1): x = np.linspace(-1, 1, 7); C.append(at(0, np.c_[s * .197 + x * .020, y + g * x * .010]))
    def one(L, r):          # each path is a single stitch, pulled in at its ends
        return trimesh.util.concatenate([(lambda u: (lambda up: capsule(p[0] + up, p[-1] + up, u, r, n=5, k=5))(u * max(0, ((p - p[0]) @ u).max() - .5 * ((p[-1] - p[0]) @ u)) * .85))(n.mean(0) / np.linalg.norm(n.mean(0))) for p, n in L if len(p) == 7 and np.linalg.norm(p[0] - p[-1]) < .06])
    for name, g in (('stitch', sew(L, .027, .011, .0042)), ('whip', one(W, .0050)), ('welt', sew(B, .017, .011, .0040)), ('lace', one(C, .0046))): a = np.array(g.vertices); out['Body ' + name] = (a, np.array(g.faces), *spot(a))
    print({k: len(q[1]) for k, q in out.items()}); return out
def paint(P, Q):
    out = {}; deep = {k: (cKDTree(P[k][0]), crease(P[k][0], P[k][1], 40)) for k in ('Head', 'Body')}
    for name, q in Q.items():
        piece, kind = name.split(); v = q[0]; c = np.tile(np.array(SHEET[kind], float), (len(v), 1))
        if kind in DEEP: t, h = deep[piece]; h = h[t.query(v)[1]]; a, b = np.percentile(h, [5, 55]); m = 1 - np.clip((h - a) / (b - a), 0, 1); c += (np.array(DEEP[kind], float) - c) * (m * m * (3 - 2 * m) * .8)[:, None]
        out[name] = c.astype(float)
    return out
