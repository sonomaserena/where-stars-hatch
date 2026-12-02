"""A single scripted paint pass on the existing P3-03G disposable hinge."""
import os
from pathlib import Path
import runpy

import bpy
import numpy as np
from mathutils import Quaternion

# Run the pinned baseline in the same Blender process for a matched control.
source = Path(os.environ['P3_SCRATCH'])
baseline = Path(os.environ.get('P3_BASELINE', str(source / 'bend.py')))
probe = runpy.run_path(str(baseline))
body = probe['o']
vertices = probe['vertices']
triangles = probe['tris']
shin = probe['shin']
fixed = probe['fixed']
modifier = probe['mod']
pose = probe['pose']
old_weights = np.zeros(len(vertices))
new_weights = np.zeros_like(old_weights)
for vertex in body.data.vertices:
    x, y, z = vertex.co
    old_weights[vertex.index] = sum(g.weight for g in vertex.groups if g.group == shin.index)
    # The back of the knee folds into itself. Spread that blend over more height.
    posterior = np.clip((y + .08) / .16, 0, 1)
    half_width = .135 + .035 * posterior
    t = np.clip((.30 + half_width - z) / (2 * half_width), 0, 1) if x > 0 else 0.
    # Ease the end of the ramp into rigid upper and lower regions.
    ease = .15
    if t < ease:
        weight = t*t / (2*ease)
    elif t > 1-ease:
        weight = 1-ease - (1-t)**2 / (2*ease)
    else:
        weight = t-ease/2
    weight /= 1-ease
    new_weights[vertex.index] = weight
    shin.add([vertex.index], weight, 'REPLACE')
    fixed.add([vertex.index], 1-weight, 'REPLACE')
changed = np.abs(old_weights-new_weights) > 1e-6
print('PAINT changed vertices', changed.sum(), 'bounds', vertices[changed].min(0), vertices[changed].max(0))
edges = probe['edges']
edge_band = probe['band'](probe['ev'])
face_band = probe['band'](probe['fv'])
output = Path(os.environ['P3_PRIVATE_OUTPUT'])
leg = (probe['fv'][:,0] > 0) & (probe['fv'][:,2] < .53)
for angle in (0,45,90):
    pose.rotation_quaternion = Quaternion(probe['axis'], np.deg2rad(angle))
    for preserve in (False, True):
        modifier.use_deform_preserve_volume = preserve
        bpy.context.view_layer.update()
        mesh = body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        coords = np.array([v.co[:] for v in mesh.vertices])
        lengths, areas = probe['metrics'](coords)
        ratios = lengths / probe['base_e']
        area_ratios = areas / probe['base_a']
        print('PAINT angle preserve pairs p99edge p1area max_vertex_displacement_m',
              angle, preserve, probe['ray_pairs'](coords),
              np.percentile(ratios[edge_band],99), np.percentile(area_ratios[face_band],1),
              np.linalg.norm(coords-vertices,axis=1).max())
        np.save(output / f'leg-{angle}-{preserve}.npy', coords[triangles[leg]])
