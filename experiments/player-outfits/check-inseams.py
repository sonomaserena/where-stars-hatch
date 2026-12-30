"""Run with python3 after finish.sh. Uses the same Draco reader as cloth.py."""
from collections import Counter
from pathlib import Path
import subprocess
import tempfile

import numpy as np

HERE = Path(__file__).resolve().parent


def check(file, part):
    with tempfile.TemporaryDirectory() as box:
        subprocess.run(['node', HERE / 'open.mjs', file, box], check=True)

        def read(name, dtype='f'):
            return np.fromfile(Path(box) / f'{part}.{name}', dtype).reshape(-1, 3)

        def skin(name):
            return np.fromfile(Path(box) / f'{part}.{name}', 'f').reshape(-1, 4)

        joints, weights = skin('JOINTS_0').astype(int), skin('WEIGHTS_0')
        p, n, faces = read('POSITION'), read('NORMAL'), read('ix', 'I')

    a, b, c = p[faces].transpose(1, 0, 2)
    area = np.cross(b - a, c - a)
    valid = np.linalg.norm(area, axis=1) > 1e-9

    # Restrict to the fitted shell between cuffs and waist, away from openings.
    def seam(points):
        x, y, z = points.T
        return (abs(x) < .12) & (y > .28) & (y < .46)

    centre = (a + b + c) / 3
    sample = valid & seam(centre)
    x, y, z = centre.T
    wrong = (area * n[faces].mean(1)).sum(1) <= 0
    assert not any(sample & wrong), (file, sum(sample & wrong), 'opposed normals')

    # Anchor winding independently of shading, then require opposite traversal
    # across every internal edge, including duplicated UV and mirror seams.
    inside = sample & (abs(z - .038) < .09)
    for side in (-1, 1):
        wall = inside & (x * side > 0) & (y < .39)
        arch = inside & (x * side > 0) & (y > .43)
        assert wall.any() and (area[wall, 0] * side < 0).all(), (file, side, 'wall')
        assert arch.any() and (area[arch, 1] < 0).all(), (file, side, 'arch')

    points, ids = np.unique(p, axis=0, return_inverse=True)
    # Coincident seam vertices must continue to coincide in every pose.
    skinning = np.zeros((len(p), 22))
    np.add.at(skinning, (np.arange(len(p))[:, None], joints), weights)
    _, first = np.unique(ids, return_index=True)
    delta = abs(skinning - skinning[first[ids.ravel()]])
    assert not delta[seam(p)].any(), (file, 'split weights')
    triangles = ids.ravel()[faces[valid]]
    edges = np.vstack([triangles[:, [i, (i+1) % 3]] for i in range(3)])
    counts = Counter(map(tuple, edges[seam(points[edges].mean(1))]))
    bad = [(i, j) for i, j in counts if counts[i, j] != 1 or counts[j, i] != 1]
    assert not bad, (file, len(bad), points[list(bad[0])])
    print(file.name, file.parent.name, sum(sample), 'faces OK')


for key, part in [('star-hoodie', 1), ('green-overalls', 0), ('blue-jumpsuit', 0)]:
    for variant in ('', 'light'):
        check(HERE.parents[1] / 'assets/residents' / variant / f'player-outfit-{key}.glb', part)
