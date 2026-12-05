# Issue #7: find the doll's triangles that can never be seen, in any clip, from any camera the game can use.
#   blender -b <master>.blend --python visibility.py --python-exit-code 1 -- <out.json> [quick]
# For each sampled pose of every clip, the evaluated doll (body, clothes, hair) is put in one ray-tracing tree.
# Each triangle not yet seen is tested from a ring of cameras around the doll: it counts as seen when a ray from
# a camera to any of its sample points (centroid and the three points halfway to its corners) hits it first.
# All materials are double-sided, so a triangle can be seen from either side. Once seen, a triangle is not
# tested again. The output lists, per mesh, the loop-triangle indices never seen, with their rest-pose centroids
# so the result can be matched to the GLB.
import bpy, json, math, sys, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index('--') + 1:]
out, quick = args[0], 'quick' in args[1:]
sc = bpy.context.scene
arm = bpy.data.objects['Felt doll | Pose rig']
MESHES = ['Felt doll | original textured surface', 'Sweater | knit', 'Sweater | rolled collar', 'Trousers | corduroy',
          'Trousers | turn-ups', 'Hair | coil clusters', 'Hair | coiled mass']
SKINNED = MESHES[:5]
# poses: every clip sampled through its length (frames 1..last), plus the rest-like first frame of each
CLIPS = {'Idle': 49, 'Walk': 33, 'Jog': 13, 'Greeting': 49, 'Sit': 37}
STEP = {'Idle': 4, 'Walk': 2, 'Jog': 1, 'Greeting': 3, 'Sit': 3}
if quick: STEP = {k: v * 4 for k, v in STEP.items()}
# cameras: directions from 20 degrees below the horizon to straight above, at a close and a far distance,
# aimed at the doll's middle. The game camera never goes below the ground; the margin is deliberate.
TARGET = Vector((0, 0, 0.55))
dirs = []
for el in (-20, -8, 0, 10, 22, 35, 50, 68, 90):
    n = 1 if el == 90 else (24 if abs(el) < 40 else 16)
    for k in range(n):
        az = 2 * math.pi * (k + (0.5 if el % 2 else 0)) / n
        e = math.radians(el)
        dirs.append(Vector((math.cos(e) * math.cos(az), math.cos(e) * math.sin(az), math.sin(e))))
if quick: dirs = dirs[::3]
CAMS = [TARGET + d * dist for d in dirs for dist in (0.9, 2.6)]
print('CAMERAS', len(CAMS))

ad = arm.animation_data
for t in ad.nla_tracks: t.mute = True
shape_ads = []
for name in SKINNED:
    sk = bpy.data.objects[name].data.shape_keys
    for t in sk.animation_data.nla_tracks: t.mute = True
    shape_ads.append(sk.animation_data)

def tris_world(obj, dg):
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh(); me.calc_loop_triangles()
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    mw = np.array(ev.matrix_world); co = co @ mw[:3, :3].T + mw[:3, 3]
    tri = np.empty(len(me.loop_triangles) * 3, dtype=np.int64); me.loop_triangles.foreach_get('vertices', tri)
    tri = tri.reshape(-1, 3)
    ev.to_mesh_clear()
    return co, tri

# rest pose: centroids for matching and the triangle counts
for a in [ad] + shape_ads: a.action = None
for p in arm.pose.bones: p.matrix_basis.identity()
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
rest, seen = {}, {}
for name in MESHES:
    co, tri = tris_world(bpy.data.objects[name], dg)
    rest[name] = co[tri].mean(axis=1)
    seen[name] = np.zeros(len(tri), dtype=bool)
print('TRIANGLES', {k: len(v) for k, v in seen.items()})

W = np.array([[1/3, 1/3, 1/3], [0.5, 0.25, 0.25], [0.25, 0.5, 0.25], [0.25, 0.25, 0.5]])
t0 = time.time(); poses = 0
for clip, last in CLIPS.items():
    ad.action = bpy.data.actions[clip + ' | skeleton']
    for a in shape_ads: a.action = bpy.data.actions[clip + ' | knee shapes']
    for f in range(1, last + 1, STEP[clip]):
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        allco, alltri, owner = [], [], []
        base = 0
        for name in MESHES:
            co, tri = tris_world(bpy.data.objects[name], dg)
            allco.append(co); alltri.append(tri + base); base += len(co)
            owner.append((name, len(tri)))
        allco = np.concatenate(allco); alltri = np.concatenate(alltri)
        tree = BVHTree.FromPolygons([Vector(v) for v in allco], alltri.tolist(), all_triangles=True)
        start = 0
        for name, n in owner:
            idx = np.nonzero(~seen[name])[0]
            if len(idx):
                pts = np.einsum('sk,tkd->tsd', W, allco[alltri[start + idx]])  # sample points per triangle
                for j, ti in enumerate(idx):
                    gid = start + ti
                    hit = False
                    for p in pts[j]:
                        pv = Vector(p)
                        for c in CAMS:
                            d = pv - c; L = d.length
                            loc, nrm, hi, dist = tree.ray_cast(c, d / L, L + 1e-4)
                            if hi == gid: hit = True; break
                        if hit: break
                    if hit: seen[name][ti] = True
            start += n
        poses += 1
        print('POSE %s %d: unseen %s (%.0f s)' % (clip, f, {k[:14]: int((~v).sum()) for k, v in seen.items()}, time.time() - t0), flush=True)

res = {'poses': poses, 'cameras': len(CAMS), 'meshes': {}}
for name in MESHES:
    hid = np.nonzero(~seen[name])[0]
    res['meshes'][name] = {'triangles': int(len(seen[name])), 'hidden': hid.tolist(), 'hidden_centroids': rest[name][hid].round(6).tolist()}
json.dump(res, open(out, 'w'))
print('DONE', {k: (v['triangles'], len(v['hidden'])) for k, v in res['meshes'].items()})
