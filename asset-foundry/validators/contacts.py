"""Evaluate decoded glTF in Y-up rig space. No scene import or file writes."""
import json
import sys
import numpy as np
from mathutils import Matrix, Vector, Euler, Quaternion
from mathutils.bvhtree import BVHTree


def quat(q):
    return Quaternion((q[3], *q[:3]))


def transforms(bones, frame, bear):
    world = []
    for b in bones:
        name = b['name']
        t, q, s = Vector(b['t']), quat(b['q']), Vector(b['s'])
        if bear:
            # game/src/render/felt.js composes Y * X * Z.
            t += Vector(frame['shifts'].get(name, [0]*3))
            q = (quat(frame['spins'][name]) if name in frame['spins'] else
                 Euler(frame['turns'].get(name, [0]*3), 'ZXY').to_quaternion())
            s *= Vector(frame['sizes'].get(name, [1]*3))
        else:
            for key, (a, z, u) in frame.get(name, {}).items():
                if key == 'rotation':
                    q = quat(a).slerp(quat(z), u)
                elif key == 'translation':
                    t = Vector(a).lerp(Vector(z), u)
                elif key == 'scale':
                    s = Vector(a).lerp(Vector(z), u)
        local = Matrix.LocRotScale(t, q, s)
        world.append(local if b['up'] < 0 else world[b['up']] @ local)
    return np.array(world)


def length(x):
    return np.linalg.norm(x, axis=1)


# Rounded-up fixture maxima (light player and felt Bear at f8ee45ba).
# Near-zero drift/split gets the precision of one part per 10k of rig height.
# Pair counts depend on tessellation, so compare them only as review hints.
LIMITS = {
    #          extension, split, drift, attachmentError, newPairs
    'Greeting': (.016, .015, .0001, .0001, 3400),
    'Plant': (.033, .091, .0001, .0003, 13600),
    'paw': (.025, .0001, .0001, .0001, 2600),
    'stretch': (.033, .0001, .0001, .0001, 2600),
}


def inspect(data):
    bones, parts = data['bones'], data['parts']
    bear = data['family'] == 'bear'
    ib = np.array(data['ib']).reshape(-1, 4, 4).transpose(0, 2, 1)
    v, j, w = [np.vstack([p[k] for p in parts]) for k in ('V', 'J', 'W')]
    offsets = np.cumsum([0]+[len(p['V']) for p in parts])
    faces = np.vstack([np.array(p['F']).reshape(-1, 3)+o for p, o in zip(parts, offsets)])
    edges = np.vstack([faces[:, [i, (i+1)%3]] for i in range(3)])
    # Weld only identical positions for adjacency and split seam probes.
    _, first, ids = np.unique(v, axis=0, return_index=True, return_inverse=True)
    ids = ids.reshape(-1)
    triangles = ids[faces]
    welded, counts = np.unique(np.sort(ids[edges], axis=1), axis=0, return_counts=True)
    boundary = welded[counts == 1]

    def crossings(x):
        tree = BVHTree.FromPolygons(x.tolist(), faces.tolist(), all_triangles=True)
        pairs = np.array(tree.overlap(tree), dtype=int).reshape(-1, 2)
        a, b = pairs[pairs[:, 0] < pairs[:, 1]].T
        separate = ~(triangles[a, :, None] == triangles[b, None, :]).any(axis=(1, 2))
        return set((a[separate]*len(faces)+b[separate]).tolist())

    def distances(x):
        return length(x[edges[:, 0]]-x[edges[:, 1]])

    rest = distances(v)
    baseline = crossings(v)
    height = float(np.ptp(v[:, 1]))
    if not height:
        raise ValueError('zero height')
    # Lowest strongly weighted vertex on the supporting side, tracked by ID.
    names = [b['name'] for b in bones]
    support = 'hindFoot.R' if bear else 'Foot.R'
    candidates = np.where(((j == names.index(support))*w).sum(axis=1) > .5)[0]
    foot = candidates[v[candidates, 1].argmin()]
    # Most strongly attached point on a named moving part vs rigid parent motion.
    attachment = 'nose' if bear else 'Hand.L'
    joint = names.index(attachment)
    weights = ((j == joint)*w).sum(axis=1)
    anchor = weights.argmax()
    if weights[anchor] == 0:
        raise ValueError('no weighted attachment: '+attachment)
    result = dict(attachment=attachment, failures=[], warnings=[], support=support, height=round(height, 5))
    result['openEdges'] = len(boundary)
    for label, frames in data['frames'].items():
        points, stretch, gaps, hits = [], [], [], []
        errors = []
        for index, frame in enumerate(frames):
            # Same linear blend as experiments/resident-rigs/rig.py Rig.move.
            m = transforms(bones, frame, bear) @ ib
            blend = np.einsum('ij,ijkl->ikl', w, m[j][:, :, :3])
            x = np.einsum('ikl,il->ik', blend, np.c_[v, np.ones(len(v))])
            if not np.isfinite(x).all():
                result['failures'].append(label+' nonfinite deformation')
                break
            points.append(x[foot])
            target = m[joint, :3] @ np.r_[v[anchor], 1.]
            errors.append(np.linalg.norm(target-x[anchor])/height)
            for probe in data['probes']:
                if probe['pose'] != label:
                    continue
                a, b = probe['vertices']
                if not (0 <= a < len(v) and 0 <= b < len(v)):
                    raise ValueError('contact vertex outside decoded surface')
                gap = np.linalg.norm(x[a]-x[b])/height
                if gap > probe['maxGap']:
                    result['failures'].append(f'{label}[{index-1:+}] {a}-{b} gap {gap:.6g} > {probe["maxGap"]}')
            stretch.append(np.max(distances(x)-rest)/height)
            gaps.append(length(x-x[first[ids]]).max()/height)
            hits.append(len(crossings(x)-baseline))
        else:
            drift = length(np.diff(points, axis=0)).max()/height
            metrics = dict(attachmentError=max(errors), extension=max(stretch), split=max(gaps), drift=drift, newPairs=max(hits))
            keys = ('extension', 'split', 'drift', 'attachmentError', 'newPairs')
            for key, limit in zip(keys, LIMITS[label]):
                if metrics[key] > limit:
                    result['warnings'].append(f'{label} {key} exceeds {limit}')
            result[label] = {k:round(float(val), 6) for k, val in metrics.items()}
    return result


print('RIG_REPORT '+json.dumps(inspect(json.load(sys.stdin)), allow_nan=False))
