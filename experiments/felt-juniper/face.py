"""Juniper's face: everything act.py makes, and what their sheet needs besides: a small frown, a sideways smile, a wide open smile with a tongue, a round "oh", resting lids, and freckles that stand up off the felt.
  python3 experiments/felt-juniper/face.py juniper.json PRINTED.glb OUT.glb       from the repository root. Then slim.mjs and weld.py
It runs act.py itself and adds to the pieces before they're written, so the shared tool stays as it is."""
import sys
HERE = 'asset-foundry/felt-yarn-character/scripts/'; src = open(HERE + 'act.py').read(); end = "\nwhile len(blob) % 4: blob.append(0)\nG['buffers'][0]"; assert src.count(end) == 1
MORE = '''
def grow(name, make):
    m = mesh.get(name) or next(q for q in G['meshes'] if q['name'] == name); node = next(q for q in G['nodes'] if q.get('name') == name); p = m['primitives'][0]; I = IB[bones.index('Head')]; H = np.linalg.inv(I)
    v = (acc(p['attributes']['POSITION']) + np.array(node['translation'])) @ H[:3, :3].T + H[:3, 3]; S = make(v); p['targets'] += [{'POSITION': put(((q - v) @ I[:3, :3].T).astype('<f4'), 'VEC3', 5126, 34962, True)} for q in S.values()]; m['weights'] += [0.] * len(S); m['extras']['targetNames'] += list(S)
def lips(v):
    a = np.clip(v[:, 0] / half, -1, 1); off = v[:, 1] - (corner - deep * (1 - a ** 2)); go = lambda w, y: slide(v, v[:, 0] * w, y + off)
    return {'frown': go(.42, corner - .030 + .016 * (1 - a ** 2)), 'smirk': go(.86, corner - .012 + .015 * a - .013 * (1 - a ** 2))}
grow('Smile', lips)
ring_ = np.c_[np.cos(w), np.sin(w)]; dots_ = np.concatenate([np.zeros((1, 2))] + [ring_ * k / 4 for k in (1, 2, 3, 4)])
def rim(at): d = at(dots_); V = np.c_[d, face(d[:, 0], d[:, 1]) + .0035]; r = at(ring_); r = np.r_[r, r[:1]]; return np.r_[V, loft(np.c_[r, face(r[:, 0], r[:, 1]) + .004], .0042, 7)[0]]
def bowl(W, y0, top, low): return lambda e: np.c_[W * e[:, 0], y0 - (1 - (np.abs(e[:, 0])) ** 2.2) * (top + (low - top) * (1 - e[:, 1] / np.maximum(np.sqrt(np.clip(1 - e[:, 0] ** 2, 0, 1)), 1e-3)) / 2)]
grow('Mouth', lambda v: {'grin': rim(bowl(half * .98, corner + .008, .010, .068)), 'oh': rim(lambda e: np.c_[.0135 * e[:, 0], corner - .024 + .0175 * e[:, 1]])})
for s_, k_ in ((1, 'L'), (-1, 'R')):
    at_ = lambda v: ((v[:, 0] - s_ * ex) * s_, v[:, 1] - ey)
    grow('Eye.' + k_, lambda v: (lambda dx, dy: {'rest': slide(v, s_ * (ex + dx * 1.45), ey - .030 + .026 * (dx / .0263) ** 2 + dy / .065 * .0066, .004)})(*at_(v)))
    grow('Glint.' + k_, lambda v: (lambda dx, dy: {'rest': slide(v, s_ * (ex + dx * .5), ey - .02 + dy * .1, -.035)})(*at_(v)))
# the tongue lies in the bottom of the open smile, and grows with it
mouth_ = bowl(half * .98, corner + .008, .010, .068); e_ = dots_ * [.60, .52]; full = np.c_[e_[:, 0] * half * .98, corner - .046 + e_[:, 1] * .030]; low_ = np.array([mouth_(np.array([[q, -np.sqrt(1 - q * q)]]))[0, 1] for q in e_[:, 0]]) + .0045; full[:, 1] = np.maximum(full[:, 1], low_); r2 = 1 - (dots_ ** 2).sum(1)
V1 = np.c_[full, face(full[:, 0], full[:, 1]) + .0085 + .0045 * np.sqrt(np.clip(r2, 0, 1))]; q0 = np.array([[0., corner - .030]]); V0 = np.tile(np.r_[q0[0], face(q0[:, 0], q0[:, 1])[0] + .006], (len(V1), 1)); k_n = len(w); F_ = [[0, 1 + i, 1 + (i + 1) % k_n] for i in range(k_n)]
for r_ in range(3): F_ += [t for i in range(k_n) for a, b in [(1 + r_ * k_n + i, 1 + r_ * k_n + (i + 1) % k_n)] for t in ([a, a + k_n, b + k_n], [a, b + k_n, b])]
piece('Tongue', 'Head', V0, np.tile([0, 0, 1.], (len(V0), 1)), np.array(F_), 'Thread', col=np.tile(lin(np.array((255, 138, 128.))), (len(V0), 1)), grin=V1)
# freckles, from the sheet: little tufts, darker than the blush so it never hides them
SPOTS = [(.136, 1.258, 58), (.158, 1.274, 74), (.180, 1.256, 64), (.203, 1.270, 60), (.166, 1.232, 66), (.196, 1.228, 54), (-.128, 1.262, 60), (-.150, 1.246, 72), (-.172, 1.276, 66), (-.196, 1.258, 70), (-.160, 1.222, 58), (-.206, 1.232, 52), (-.040, 1.306, 42), (.034, 1.312, 44), (.004, 1.322, 38), (.060, 1.290, 40), (-.064, 1.288, 40)]
FV, FN, FF, FC = [], [], [], []
for x_, y_, r_ in SPOTS:
    r_ = r_ * 1e-4; d_ = dots_ * r_ * [1, .92]; z_ = face(x_ + d_[:, 0], y_ + d_[:, 1]) + .0038 + .0014 * np.sqrt(np.clip(1 - (dots_ ** 2).sum(1), 0, 1)); FF.append(np.array(F_) + sum(map(len, FV))); FV.append(np.c_[x_ + d_[:, 0], y_ + d_[:, 1], z_]); n_ = np.c_[dots_ * .7, np.ones(len(dots_))]; FN.append(n_ / np.linalg.norm(n_, axis=1)[:, None]); FC.append(np.tile(lin(np.array((172, 78, 42.) if r_ > .005 else (186, 92, 54.))), (len(dots_), 1)))
piece('Freckles', 'Head', np.vstack(FV), np.vstack(FN), np.vstack(FF), 'Thread', col=np.vstack(FC))
'''
sys.argv = [HERE + 'act.py'] + sys.argv[1:]; sys.path.insert(0, HERE); exec(compile(src.replace(end, MORE + end), 'act.py + face.py', 'exec'))
