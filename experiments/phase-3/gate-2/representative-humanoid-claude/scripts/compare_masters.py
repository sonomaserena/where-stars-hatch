# Compare a regenerated master against the authoritative master by content (counts, bounds, nearest-point distance).
# usage: blender -b --python compare_masters.py -- <authoritative.blend> <regenerated.blend> <report.json>
import bpy, sys, json
import numpy as np
from mathutils.kdtree import KDTree
a = sys.argv[sys.argv.index("--") + 1:]
def grab(path):
    bpy.ops.wm.open_mainfile(filepath=path); out = {}
    for o in bpy.data.objects:
        if o.type == 'MESH':
            X = np.array([o.matrix_world @ v.co for v in o.data.vertices])
            vg = len(o.vertex_groups); sk = [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else []
            out[o.name] = (X, len(o.data.polygons), vg, sk)
    acts = {ac.name: sorted((fc.data_path, fc.array_index, len(fc.keyframe_points)) for fc in ac.fcurves) for ac in bpy.data.actions}
    return out, acts
A, aa = grab(a[0]); B, ab = grab(a[1]); rep = {"objects": {}, "actions_identical": aa == ab}
for n in sorted(A):
    XA, fa, va, sa = A[n]; XB, fb, vb, sb = B[n]
    kd = KDTree(len(XB))
    for i, p in enumerate(XB): kd.insert(p, i)
    kd.balance(); step = max(1, len(XA) // 20000)
    d = max(kd.find(p)[2] for p in XA[::step])
    rep["objects"][n] = {"verts": [len(XA), len(XB)], "faces": [fa, fb], "vertex_groups": [va, vb], "shape_keys_equal": sa == sb,
                         "max_nearest_mm_sampled": round(d * 1000, 5), "bbox_equal_1um": bool(np.allclose(XA.min(0), XB.min(0), atol=1e-6) and np.allclose(XA.max(0), XB.max(0), atol=1e-6))}
json.dump(rep, open(a[2], "w"), indent=1); print("COMPARE", json.dumps(rep))
