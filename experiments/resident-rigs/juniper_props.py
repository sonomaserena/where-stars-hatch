"""The things Juniper holds, sized to their hands from the sheet: the harvest basket with apples in it, the runaway apple and the forked twig. Also where the brass buttons and the twig sit on their bones.
The basket, apple and pencil are the ones already made (assets/juniper). The basket is only thinned and coloured. The twig is new: the sheets show it bare, with two forks.
  python3 experiments/resident-rigs/juniper_props.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, trimesh, fast_simplification as fs; from angler_colours import crease, capsule; from rig import S; import juniper_colours as K
lin = lambda c: np.where(np.asarray(c, float) / 255 <= .04045, np.asarray(c, float) / 255 / 12.92, ((np.asarray(c, float) / 255 + .055) / 1.055) ** 2.4); H = K.H; out = trimesh.Scene()
def add(name, v, f, c): g = trimesh.Trimesh(v, f, process=False); m = trimesh.visual.material.PBRMaterial(name=name, roughnessFactor=.95, metallicFactor=0); g.visual = trimesh.visual.ColorVisuals(g, vertex_colors=np.c_[lin(np.clip(c, 0, 1) * 255) * 255, np.full(len(v), 255)].round().astype('u1')); out.add_geometry(g, node_name=name, geom_name=name); print(name, len(f), g.bounds.round(3).tolist())
b = trimesh.load('assets/juniper/meshy/01a2a3a0-69e8/model.glb', process=False).to_geometry(); b.merge_vertices(merge_norm=True, merge_tex=True); v0, f0 = np.array(b.vertices), np.array(b.faces); hole = crease(v0, f0, 12); v, f = fs.simplify(v0.astype('f4'), f0.astype('i4'), target_count=16000); from scipy.spatial import cKDTree; h = hole[cKDTree(v0).query(v)[1]]; v = (v - [v0[:, 0].min() / 2 + v0[:, 0].max() / 2, v0[:, 1].min(), v0[:, 2].min() / 2 + v0[:, 2].max() / 2]) * .335
a_, z_ = np.percentile(h, [4, 60]); t = S(h, a_, z_)[:, None]; wicker = np.array(H('8A5A2C')) * (1 - t) + np.array(H('D3A05C')) * t; add('Basket', v, f, wicker / 255.); side = np.hypot(v[:, 0], v[:, 2]); wide = [side[np.abs(v[:, 1] - y) < .012].max() for y in np.arange(.02, .48, .03)]; print('basket half-widths going up', np.round(wide, 2))
parts = trimesh.load('assets/juniper/props/CH-20-apple-r01.glb', process=False).geometry; COL = {'Apple': H('C93B2F'), 'Stem': H('6B4526'), 'Leaf': H('7F8C58')}
def apple(name, at, size, turn, lean, n):
    V, F, C = [], [], []
    for k, g in parts.items():
        v, f = fs.simplify(np.array(g.vertices, 'f4'), np.array(g.faces, 'i4'), target_count=max(120, int(n * len(g.faces) / 8700))); c = np.tile(np.array(COL[k], float), (len(v), 1))
        if k == 'Apple': c += (np.array(H('E2703A')) - c) * (S(v[:, 1], .7, 1.1) * .35 * (.5 + .5 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 7)))[:, None]
        F.append(f + sum(map(len, V))); V.append(v); C.append(c)
    R = trimesh.transformations.euler_matrix(lean, turn, lean * .6)[:3, :3]; add(name, np.vstack(V) @ R.T * size + at, np.vstack(F), np.vstack(C) / 255.)
R_ = .125
for i, (x, y, z, t, l) in enumerate([(-.11, .200, -.08, .3, .3), (.09, .200, -.11, 1.7, -.3), (.135, .200, .05, 2.9, .25), (-.01, .205, .13, 4., .35), (-.150, .200, .06, 5.1, -.2), (0, .255, .0, .9, .15)]): apple(f'Basket apple {i}', np.array([x, y, z]), R_, t, l, 1500)
apple('Apple', np.zeros(3), .125, 0, 0, 4000)
ball = trimesh.creation.icosphere(1); stick = lambda a, b, r: (lambda g: (np.array(g.vertices), np.array(g.faces)))(trimesh.convex.convex_hull(np.vstack([ball.vertices * r + a, ball.vertices * r * .82 + b]))); V, F = [], []
for a, b, r in (((0, -.085, 0), (.006, .10, 0), .0120), ((.006, .095, 0), (-.010, .20, .004), .0105), ((-.010, .195, .004), (-.055, .285, 0), .0085), ((-.010, .195, .004), (.038, .270, .010), .0080), ((.004, .115, 0), (.075, .190, -.006), .0085), ((.072, .186, -.006), (.082, .250, 0), .0070), ((.072, .186, -.006), (.125, .218, 0), .0065), ((-.053, .280, 0), (-.050, .330, .004), .0060)): v, f = stick(a, b, r); F.append(f + sum(map(len, V))); V.append(v)
V = np.vstack(V); add('Twig', V, np.vstack(F), np.tile(np.array(H('7A5230')) / 255., (len(V), 1)) * (.85 + .3 * np.sin(V[:, 1:2] * 90) ** 2))
out.export('experiments/felt-juniper/juniper-props.glb'); g = trimesh.load('assets/juniper/joined/CH-20-juniper-joined-r02.glb', process=False).geometry['Body']; p = np.array(g.vertices) + [0, .952, 0]; B = []
for s in (1, -1):
    q = p[(np.hypot(p[:, 0] - s * .138, p[:, 1] - .953) < .020) & (p[:, 2] > .1)]; c = q.mean(0); n = np.linalg.svd(q - c)[2][2]; n *= np.sign(n[2]); B.append({'at': (c + n * ((q - c) @ n).max()).round(4).tolist(), 'facing': n.round(4).tolist()})
from scipy.spatial.transform import Rotation as Rot; import rig; r = rig.Rig(json.load(open('experiments/resident-rigs/juniper.json'))); inv = r.bind['Spine'].inv(); hold = {'buttons': [{'at': inv.apply(np.array(b['at']) - r.J['Spine']).round(4).tolist(), 'turn': (inv * rig.between([0, 0, 1], b['facing'])).as_quat().round(4).tolist()} for b in B], 'twig': (r.bind['Hand.L'].inv() * Rot.from_euler('x', 90, degrees=True) * Rot.from_euler('y', 80, degrees=True)).as_quat().round(4).tolist()}
json.dump(hold, open('experiments/felt-juniper/holds.json', 'w')); print(hold)
