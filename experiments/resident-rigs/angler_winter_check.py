"""Blender headless. Fail on cap or trim cutting the seated coat."""
import sys
import numpy as np
from mathutils.bvhtree import BVHTree

with np.load(sys.argv[-1]) as scene:
    faces = {name:scene[name].tolist() for name in ('coat','cap','trim')}
    failures = []
    for key in scene.files:
        if not key.endswith('.coat'):
            continue
        pose = key[:-4]
        def surface(name):
            return BVHTree.FromPolygons(scene[pose+name].tolist(),faces[name],all_triangles=True)
        coat = surface('coat')
        for name in ('cap','trim'):
            hits = coat.overlap(surface(name))
            if hits:
                ids = np.unique(scene[name][[j for _,j in hits]])
                failures.append((pose+name,len(hits),int(ids.min()),int(ids.max())))
    for failure in failures:
        print('beat.yaw.part, pairs, first and last affected vertex:',failure)
    if failures:
        raise ValueError(f'{len(failures)} seated headwear/coat conflicts')
