"""Derive a static CH-10 fitting form from the pre-bake rig. No game or asset writes."""
import argparse
import json
from hashlib import sha256
from pathlib import Path
import sys

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.sparse import csr_matrix, diags
from scipy.sparse.linalg import spsolve
from scipy.spatial import Delaunay

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'asset-foundry/felt-yarn-character/scripts'))
from strand_width import acc

SOURCE = ROOT / 'assets/player/rigged/CH-10-player-rigged-r01.glb'
DIGEST = '18eb69af289b74ffc99cc24e543c68ad0d58490f03f65c40525cd83b618bb77c'


def read(path):
    """Uncompressed, embedded GLBs used by this fixture."""
    raw = path.read_bytes()
    end = 20 + int.from_bytes(raw[12:16], 'little')
    return json.loads(raw[20:end]), raw[end+8:]


def edges(faces):
    return np.vstack([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])


def open_head(path):
    if sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError('CH-10 r01 changed. Inspect the seam and fitting landmarks again.')
    doc, blob = read(path)
    head = next(m for m in doc['meshes'] if m['name'] == 'Head skin')
    prim, = head['primitives']
    points = acc(doc, blob, prim['attributes']['POSITION']).astype(float)
    faces = acc(doc, blob, prim['indices']).reshape(-1, 3)
    # One coincident point, two collapsed triangles and opposing pairs in the source.
    points, ids = np.unique(points, axis=0, return_inverse=True)
    faces = ids.ravel()[faces]
    faces = faces[(np.diff(np.sort(faces), axis=1) > 0).all(1)]
    _, ids, counts = np.unique(np.sort(faces), axis=0, return_inverse=True, return_counts=True)
    faces = faces[counts[ids.ravel()] == 1]
    used, ids = np.unique(faces, return_inverse=True)
    points, faces = points[used], ids.reshape(-1, 3)
    directed = set(map(tuple, edges(faces)))
    links = {a: b for a, b in directed if (b, a) not in directed}
    rim = [max(links, key=lambda i: points[i, 0])]
    while links:
        rim.append(links.pop(rim[-1]))
    if len(rim) != 417 or rim[0] != rim[-1]:
        raise ValueError('Expected one 416-edge seam')
    return points, faces, np.array(rim[:-1])


def dome(points, faces, rim, count=38):
    """Span the opening with a disc. The projected rim guides shape around the ears."""
    centre = [0, 1.416, 0]
    radii = [.412, .366, .390]  # working estimates in player bind space
    pole = np.array([0., .45, -.893])
    pole /= np.linalg.norm(pole)
    basis = np.array([[1., 0, 0], np.cross([1., 0, 0], pole)])
    offset = points[rim] - centre
    rel = offset / radii
    radius = np.linalg.norm(rel, axis=1)
    direction = rel / radius[:, None]
    # Parameterise by angle with an arc-length floor at folds in the ear contour.
    angle = np.unwrap(np.arctan2(direction @ basis[1], direction[:, 0]))
    arc = np.linalg.norm(offset - np.roll(offset, 1, axis=0), axis=1)
    phase = np.cumsum(arc) * (2*np.pi / arc.sum())
    angles = gaussian_filter1d(angle - phase, 10, mode='wrap') + phase
    step = np.maximum(np.diff(angles, prepend=angles[-1] - 2*np.pi), .15 * arc)
    angles = np.cumsum(step) * (2*np.pi / step.sum()) + angles[-1] - 2*np.pi

    def ring(r, theta):
        return r * np.column_stack([np.cos(theta), np.sin(theta)])

    rings = [ring(1, angles)]
    for k in range(count - 1, 0, -1):
        rings.append(ring(k / count, np.arange(7*k) * (2*np.pi / (7*k)) + k*.241))
    xy = np.vstack([*rings, [0., 0.]])
    tris = Delaunay(xy).simplices
    i, j = edges(tris).T
    weight = 1 / np.linalg.norm(xy[i] - xy[j], axis=1)
    graph = csr_matrix((weight, (i, j)), (len(xy), len(xy)))
    lap = (diags(graph.sum(1).A1) - graph).tocsr()
    # Harmonic extension in stereographic coordinates. Ease radial offsets out at the crown.
    n = len(rim)
    boundary = np.c_[direction @ basis.T / (1 + direction @ pole[:, None]), radius - 1]
    field = spsolve(lap[n:, n:], -(lap[n:, :n] @ boundary))
    uv = field[:, :2]
    w = (uv**2).sum(1, keepdims=True)
    unit = (2 * uv @ basis + (1-w) * pole) / (1+w)
    cap = centre + unit * radii * (1 + field[:, 2:] * (xy[n:]**2).sum(1, keepdims=True)**4)
    indices = np.r_[rim, len(points) + np.arange(len(cap))]
    return np.vstack([points, cap]), np.vstack([faces, indices[tris[:, ::-1]]])


def fit(path, count=38):
    original, skin, rim = open_head(path)
    points, faces = dome(original, skin, rim, count)
    i, j = edges(faces).T
    if not (np.unique(edges(faces), axis=0).shape[0] == len(i)
            and set(zip(i, j)) == set(zip(j, i))
            and len(points) - len(faces)//2 == 2):
        raise ValueError('The fitting surface must be one closed sphere')
    # Only relax the new dome and a narrow band along the former join.
    x, y, z = original.T
    fixed = np.flatnonzero(((abs(x) < .26) & (y < 1.53) & (y > 1.12) & (z > .2))
                           | (abs(x) > .46) | (y < .98))
    graph = csr_matrix((np.ones(len(i)), (i, j)), (len(points), len(points)))
    avg = graph.multiply(1 / graph.sum(axis=1).A).tocsr()
    band = np.arange(len(points)) >= len(original)
    band[rim] = True
    for _ in range(2):
        band |= avg @ band > 0
    for _ in range(10):
        points[band] += .5 * (avg @ points - points)[band]
    points[fixed] = original[fixed]
    return dict(points=points, faces=faces, fixed=fixed, original=original, rim=rim)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--source', type=Path, default=SOURCE)
    args = parser.parse_args()
    data = fit(args.source)
    with args.output.open('xb') as stream:
        np.savez(stream, **data)
