"""The accepted 22-joint player and the little ones, as plain numbers: pose, skin and measure. Nothing here edits a model.
Everything is in the player model's own units (1.9 tall), y up, facing +z, her own left at +x. WORK is where dump.mjs wrote."""
import json, os
import numpy as np
from scipy.spatial import cKDTree

WORK = os.environ.get('CARRY_WORK', '/tmp/carrying')
I = json.load(open(WORK + '/index.json'))
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)


# ---- turns, as x y z w ----
def mul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return np.array([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])
inv = lambda q: np.array([-q[0], -q[1], -q[2], q[3]])
def about(axis, a): return np.array([*(unit(axis)*np.sin(a/2)), np.cos(a/2)])
def rot(q, v):
    q = np.asarray(q); v = np.asarray(v, float); t = 2*np.cross(q[:3], v); return v + q[3]*t + np.cross(q[:3], t)
def mat(q):
    return np.stack([rot(q, e) for e in np.eye(3)], axis=1)
def quat(m):
    w = np.sqrt(max(0, 1+m[0, 0]+m[1, 1]+m[2, 2]))/2; x = np.sqrt(max(0, 1+m[0, 0]-m[1, 1]-m[2, 2]))/2
    y = np.sqrt(max(0, 1-m[0, 0]+m[1, 1]-m[2, 2]))/2; z = np.sqrt(max(0, 1-m[0, 0]-m[1, 1]+m[2, 2]))/2
    k = int(np.argmax([x, y, z, w]))
    if k == 3: q = [(m[2, 1]-m[1, 2])/(4*w), (m[0, 2]-m[2, 0])/(4*w), (m[1, 0]-m[0, 1])/(4*w), w]
    elif k == 0: q = [x, (m[0, 1]+m[1, 0])/(4*x), (m[0, 2]+m[2, 0])/(4*x), (m[2, 1]-m[1, 2])/(4*x)]
    elif k == 1: q = [(m[0, 1]+m[1, 0])/(4*y), y, (m[1, 2]+m[2, 1])/(4*y), (m[0, 2]-m[2, 0])/(4*y)]
    else: q = [(m[0, 2]+m[2, 0])/(4*z), (m[1, 2]+m[2, 1])/(4*z), z, (m[1, 0]-m[0, 1])/(4*z)]
    return unit(q)
def slerp(a, b, k):
    a, b = np.asarray(a, float), np.asarray(b, float); d = a @ b
    if d < 0: b, d = -b, -d
    if d > .9995: return unit(a+(b-a)*k)
    th = np.arccos(min(1, d)); return (np.sin((1-k)*th)*a+np.sin(k*th)*b)/np.sin(th)
def swing(a, b):
    """the shortest turn from one direction to another"""
    a, b = unit(a), unit(b); c = np.cross(a, b); d = a @ b
    if d < -.9999: return about([1, 0, 0] if abs(a[0]) < .9 else [0, 0, 1], np.pi)
    return unit([*c, 1+d])
euler = lambda x=0, y=0, z=0: mul(about([0, 1, 0], y), mul(about([1, 0, 0], x), about([0, 0, 1], z)))   # y, then x, then z, as the game turns a little one
def angle(q): return 2*np.degrees(np.arccos(min(1, abs(q[3]))))


# ---- surfaces ----
class Skin:
    def __init__(self, name, parts, leave=None):
        g = lambda k, t, n: np.fromfile(f'{WORK}/{name}.{k}', t).reshape(-1, n)
        self.V, self.N, self.J, self.W, self.F = g('V', 'f4', 3).astype(float), g('N', 'f4', 3).astype(float), g('J', 'u2', 4), g('W', 'f4', 4).astype(float), g('F', 'u4', 3).astype(int)
        keep = np.ones(len(self.V), bool); self.tag = np.empty(len(self.V), object)
        for t, a, b in parts:
            self.tag[a:b] = t
            if leave and leave(t): keep[a:b] = False
        self.F = self.F[keep[self.F].all(1)]; self.used = np.zeros(len(self.V), bool); self.used[self.F] = True
    def at(self, M):
        """M: a 3x4 matrix for every bone, rest to posed"""
        V = np.einsum('nkij,nj->nki', M[self.J][:, :, :, :3], self.V) + M[self.J][:, :, :, 3]
        return np.einsum('nk,nki->ni', self.W, V)

def outward(V, F):
    """A surface to measure against: middles of its faces, and which way each looks"""
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; n = np.cross(b-a, c-a); area = np.linalg.norm(n, axis=1); ok = area > 1e-10
    return (a+b+c)[ok]/3, n[ok]/area[ok][:, None]


class Player:
    P = I['player']; names = [b['name'] for b in P['bones']]; idx = {n: i for i, n in enumerate(names)}
    up = [b['up'] for b in P['bones']]; T = np.array([b['t'] for b in P['bones']]); Q = np.array([b['q'] for b in P['bones']])
    ib = np.array(P['ib']).reshape(-1, 4, 4).transpose(0, 2, 1)
    def world(self, pose, root=None):
        """pose: bone -> its local turn; root: where 'Root' or 'Pelvis' has been moved. Gives every joint's turn and place"""
        q, p = [], []
        for i, n in enumerate(self.names):
            lq = np.asarray(pose.get(n, self.Q[i])); lt = np.asarray((root or {}).get(n, self.T[i]))
            if self.up[i] < 0: q.append(lq); p.append(lt)
            else: u = self.up[i]; q.append(mul(q[u], lq)); p.append(p[u]+rot(q[u], lt))
        return q, p
    def matrices(self, w):
        M = np.zeros((22, 4, 4)); M[:, 3, 3] = 1
        for i, (q, p) in enumerate(zip(*w)): M[i, :3, :3] = mat(q); M[i, :3, 3] = p
        return (M @ self.ib)[:, :3]
    def clip(self, name, t):
        pose, root = {}, {}
        for bone, ch in self.P['clips'][name].items():
            for path, (ts, vs) in ch.items():
                k = int(np.clip(np.searchsorted(ts, t), 1, len(ts)-1)); a, b = ts[k-1], ts[k]; u = float(np.clip((t-a)/(b-a), 0, 1))
                if path == 'rotation': pose[bone] = slerp(vs[k-1], vs[k], u)
                elif path == 'translation': root[bone] = np.array(vs[k-1])*(1-u)+np.array(vs[k])*u
        return pose, root
    def long(self, name): return max(ts[-1] for ch in self.P['clips'][name].values() for ts, _ in ch.values())
OWN = ('Knit', 'Cloth felt')
body = lambda dressed=False: Skin('player', I['player']['parts'], lambda t: t.startswith(('Fuzz', 'Loose', 'Thread')) or (dressed and t in OWN))
outfit = lambda key: Skin(I['outfits'][key]['file'], I['outfits'][key]['parts'], lambda t: t.startswith(('Loose', 'Fuzz', 'Thread')))
hair = lambda key: Skin(I['hair'][key]['file'], I['hair'][key]['parts'], lambda t: t.startswith(('Loose', 'Fuzz')))


class Little:
    def __init__(self, name):
        L = self.L = I['little'][name]; self.bones = L['bones']; self.names = [b['name'] for b in self.bones]; self.scale, self.floor = L['scale'], L['floor']; self.skin = Skin(name, L['parts']); self.sit = L['poses']['sit']
    def matrices(self, p=None):
        p = p or self.sit; at = []; out = []; own = lambda d, n, none: none if (d or {}).get(n) is None else d[n]
        for b in self.bones:
            n = b['name']; q = p['spins'].get(n) if p.get('spins') else None
            q = np.array(q) if q is not None else euler(*(p['turns'].get(n) or (0, 0, 0))); t = np.array(b['at'])+np.array(own(p.get('shifts'), n, (0, 0, 0)))
            s = np.array(b['scale'])*np.array(p['chest'] if n == self.L['chest'] and p.get('chest') else own(p.get('sizes'), n, (1, 1, 1)))
            M = np.eye(4); M[:3, :3] = mat(q)*s; M[:3, 3] = t
            if b['up'] >= 0: M = at[b['up']] @ M
            at.append(M); H = np.eye(4); H[:3, 3] = -np.array(b['rest']); out.append((M @ H)[:3])
        return np.array(out)
    def place(self, V, q, p): return rotm(V*self.scale+[0, self.floor, 0], q)+p
    def surface(self, pose=None, q=(0, 0, 0, 1), p=(0, 0, 0)): return self.place(self.skin.at(self.matrices(pose)), q, np.asarray(p))
rotm = lambda V, q: V @ mat(np.asarray(q, float)).T


def inside(points, V, F):
    """Whether each point is inside a surface, by how much of the view all round it that surface fills. Small holes and doubled cloth don't fool it."""
    out = np.zeros(len(points)); lo, hi = V[F].min((0, 1)), V[F].max((0, 1)); near = np.flatnonzero(((points > lo) & (points < hi)).all(1)); T = V[F].astype('f4')
    for i in range(0, len(near), 64):
        p = points[near[i:i+64]].astype('f4'); a, b, c = (T[None, :, k]-p[:, None] for k in range(3)); la, lb, lc = (np.sqrt(np.einsum('nmk,nmk->nm', x, x)) for x in (a, b, c))
        dot = lambda x, y: np.einsum('nmk,nmk->nm', x, y); out[near[i:i+64]] = np.arctan2(dot(a, np.cross(b, c)), la*lb*lc+dot(a, b)*lc+dot(b, c)*la+dot(c, a)*lb).sum(1)/(2*np.pi)
    return out > .5
def coarse(s, size=.03):
    """the same surface with nearby corners joined: a fifth of the faces, and as good for asking what's inside it"""
    if not hasattr(s, 'few'):
        _, first, same = np.unique(np.c_[np.round(s.V/size), s.J[np.arange(len(s.J)), s.W.argmax(1)]], axis=0, return_index=True, return_inverse=True); F = first[same.ravel()][s.F]
        s.few = np.unique(F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])], axis=0)
    return s.few
def depth(points, V, F, few):
    """How far each point is inside (over 0), and which corner of the surface is nearest. few: from coarse()."""
    tree = cKDTree(V[F].mean(1)); d, i = tree.query(points); near = d < .6; isin = np.zeros(len(points), bool); isin[near] = inside(points[near], V, few); return np.where(isin, d, 0), F[i, 0]
