"""The Gardener's face: everything act.py makes, and the shapes their sheet needs that it doesn't: a frown, a one-sided smile, a wide open smile, resting lids, and eyes that can look right and down.
  python3 experiments/felt-gardener/face.py gardener.json PRINTED.glb OUT.glb       from the repository root. Then slim.mjs and weld.py
(The eyes need no new shape for right and down: `side` and `up` run backwards.) It runs act.py itself and adds to the pieces before they're written, so the shared tool stays as it is."""
import sys, os
HERE = 'asset-foundry/felt-yarn-character/scripts/'; src = open(HERE + 'act.py').read(); end = "\nwhile len(blob) % 4: blob.append(0)\nG['buffers'][0]"; assert src.count(end) == 1
MORE = '''
def grow(name, make):
    m = mesh.get(name) or next(q for q in G['meshes'] if q['name'] == name); node = next(q for q in G['nodes'] if q.get('name') == name); p = m['primitives'][0]; I = IB[bones.index('Head')]; H = np.linalg.inv(I)
    v = (acc(p['attributes']['POSITION']) + np.array(node['translation'])) @ H[:3, :3].T + H[:3, 3]; S = make(v); p['targets'] += [{'POSITION': put(((q - v) @ I[:3, :3].T).astype('<f4'), 'VEC3', 5126, 34962, True)} for q in S.values()]; m['weights'] += [0.] * len(S); m['extras']['targetNames'] += list(S)
def lips(v):
    a = np.clip(v[:, 0] / half, -1, 1); off = v[:, 1] - (corner - deep * (1 - a ** 2)); go = lambda w, y: slide(v, v[:, 0] * w, y + off)
    return {'frown': go(.72, corner - .026 + .017 * (1 - a ** 2)), 'smirk': go(.92, corner - .014 + .019 * a - .011 * (1 - a ** 2))}
grow('Smile', lips)
# the sculpt's right cheek stands a little prouder than its left, and swallowed the rim of that eye. This brings the eye out by the difference
for nm in ('Eye.R', 'Glint.R'):
    p = mesh[nm]['primitives'][0]; I = IB[bones.index('Head')]; H = np.linalg.inv(I); q = acc(p['attributes']['POSITION']); v = (q + np.array(nodes[nm]['translation'])) @ H[:3, :3].T + H[:3, 3]; out = np.c_[v[:, 0] * 0, v[:, 0] * 0, face(v[:, 0], v[:, 1]) - face(-v[:, 0], v[:, 1])]; print(nm, 'WROTE out by', out[:, 2].min().round(4), 'to', out[:, 2].max().round(4)); p['attributes']['POSITION'] = put((q + out @ I[:3, :3].T).astype('<f4'), 'VEC3', 5126, 34962, True)
def grin(W, y0, top, low):
    e = np.concatenate([np.zeros((1, 2))] + [np.c_[np.cos(w), np.sin(w)] * k / 4 for k in (1, 2, 3, 4)]); at = lambda e: np.c_[W * e[:, 0], y0 - (1 - (np.abs(e[:, 0])) ** 2.2) * (top + (low - top) * (1 - e[:, 1] / np.maximum(np.sqrt(np.clip(1 - e[:, 0] ** 2, 0, 1)), 1e-3)) / 2)]
    d = at(e); V = np.c_[d, face(d[:, 0], d[:, 1]) + .0035]; r = at(np.c_[np.cos(w), np.sin(w)]); r = np.r_[r, r[:1]]; T = loft(np.c_[r, face(r[:, 0], r[:, 1]) + .004], .0042, 7); return np.r_[V, T[0]]
# asleep: a soft line that hangs, where `laugh` arches
for s_, k_ in ((1, 'L'), (-1, 'R')):
    at_ = lambda v: ((v[:, 0] - s_ * ex) * s_, v[:, 1] - ey)
    grow('Eye.' + k_, lambda v: (lambda dx, dy: {'rest': slide(v, s_ * (ex + dx * 1.45), ey - .030 + .026 * (dx / .0292) ** 2 + dy / .065 * .0066, .004)})(*at_(v)))
    grow('Glint.' + k_, lambda v: (lambda dx, dy: {'rest': slide(v, s_ * (ex + dx * .5), ey - .02 + dy * .1, -.035)})(*at_(v)))
grow('Mouth', lambda v: {'grin': grin(half * 1.06, corner + .006, .010, .062)})
'''
sys.argv = [HERE + 'act.py'] + sys.argv[1:]; sys.path.insert(0, HERE); exec(compile(src.replace(end, MORE + end), 'act.py + face.py', 'exec'))
