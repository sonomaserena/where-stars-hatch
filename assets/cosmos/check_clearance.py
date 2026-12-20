"""Pose-clearance gate for the Cosmos: intersections and gaps across every frame of every clip.

    blender -b MASTER.blend --python-exit-code 1 --python assets/cosmos/check_clearance.py -- REPORT.json [--step 1]

Evaluates the deformed meshes (bones and morphs) at each frame and tests, with BVH triangle overlap:
  must never intersect   the two felt halves of a cup; each half's outer and inner faces; pearl and felt;
                         sepals and felt; sepals with each other; receptacle and felt; one flower's parts
                         against the other's; cups against stems, trunk and leaves; stems against leaves
  must touch             pearl and receptacle (nestled, not floating); trunk and soil (grounded)
and records the smallest gaps that matter (pearl to felt, seam, sepal to felt, between the flowers).
Allowed connections, not tested as faults: stitches sewn into the felt, stems into the trunk and the
receptacles, leaf stalks into the crown, veins couched on the leaves, the crown into the soil.
Exits nonzero if any must-never pair intersects or a must-touch pair separates. Read-only: never saves.
"""
import argparse, json, sys
from pathlib import Path
import bpy, bmesh
from mathutils.bvhtree import BVHTree

ap = argparse.ArgumentParser()
ap.add_argument("report"); ap.add_argument("--step", type=int, default=1)
args = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = Path(args.report)
if out.exists():
    raise RuntimeError("Use a fresh report path")

sc = bpy.context.scene
rig = bpy.data.objects["CosmosRig"]
meshes = {o.name: o for o in sc.objects if o.type == "MESH"}
NS, NPHI = 36, 5          # must match build_cosmos.py: rows per ray group (4 rays x 9) and columns
HALF = 2 * NS * NPHI       # vertices per half (outer grid then inner grid)

def use_clip(name):
    for ow in [rig] + [o.data.shape_keys for o in meshes.values() if o.data.shape_keys]:
        if ow.animation_data:
            for tr in ow.animation_data.nla_tracks:
                tr.mute = tr.name != name

def evaluated(obj, dg):
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    mw = obj.matrix_world
    verts = [mw @ v.co for v in me.vertices]
    polys = [tuple(p.vertices) for p in me.polygons]
    ev.to_mesh_clear()
    return verts, polys

def bvh(verts, polys, keep=None):
    if keep is not None:
        polys = [p for p in polys if all(keep(i) for i in p)]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False, epsilon=0.0), polys

def nearest(src_verts, tree):
    best = None
    for v in src_verts:
        hit = tree.find_nearest(v)
        if hit[0] is not None and (best is None or hit[3] < best):
            best = hit[3]
    return best

failures, frames_checked, worst = [], 0, {}
def note_gap(name, value):
    if value is not None and (name not in worst or value < worst[name]):
        worst[name] = value

for clip in ("Opening", "Closing", "Sway"):
    use_clip(clip)
    act = bpy.data.actions[clip]
    f0, f1 = [int(x) for x in act.frame_range]
    for fr in range(f0, f1 + 1, args.step):
        sc.frame_set(fr)
        dg = bpy.context.evaluated_depsgraph_get()
        geo = {n: evaluated(o, dg) for n, o in meshes.items()}
        trees = {}
        for n, (v, p) in geo.items():
            trees[n] = bvh(v, p)[0]
        def hit(a, b, ta=None, tb=None):
            ta = ta or trees[a]; tb = tb or trees[b]
            return len(ta.overlap(tb))
        def must_not(label, n):
            if n:
                failures.append({"clip": clip, "frame": fr, "pair": label, "triangle_pairs": n})
        for key, other in (("A", "B"), ("B", "A")):
            cv, cp = geo[f"Cup{key}"]
            in_half = lambda h: (lambda i: h * HALF <= i < (h + 1) * HALF)
            outer = lambda h: (lambda i: h * HALF <= i < h * HALF + NS * NPHI)
            inner = lambda h: (lambda i: h * HALF + NS * NPHI <= i < (h + 1) * HALF)
            halves = [bvh(cv, cp, in_half(h))[0] for h in (0, 1)]
            felt = bvh(cv, cp, lambda i: i < 2 * HALF)[0]
            must_not(f"Cup{key} half L x half R", len(halves[0].overlap(halves[1])))
            for h in (0, 1):
                must_not(f"Cup{key} half {'LR'[h]} outer x inner", len(bvh(cv, cp, outer(h))[0].overlap(bvh(cv, cp, inner(h))[0])))
            must_not(f"Pearl{key} x Cup{key} felt", hit(f"Pearl{key}", None, tb=felt))
            must_not(f"Receptacle{key} x Cup{key} felt", hit(f"Receptacle{key}", None, tb=felt))
            for s in range(3):
                must_not(f"Sepal{key}_{s} x Cup{key} felt", hit(f"Sepal{key}_{s}", None, tb=felt))
                for s2 in range(s + 1, 3):
                    must_not(f"Sepal{key}_{s} x Sepal{key}_{s2}", hit(f"Sepal{key}_{s}", f"Sepal{key}_{s2}"))
            for n in [x for x in meshes if x.startswith(("Stem", "Trunk", "Leaf", "Veins"))]:
                must_not(f"Cup{key} x {n}", hit(f"Cup{key}", n))
            for n in [x for x in meshes if x.endswith(other) or f"{other}_" in x]:
                if not n.startswith("Stem"):
                    must_not(f"Cup{key} x {n}", hit(f"Cup{key}", n))
            # the pearl must stay nestled in its cushion
            if not hit(f"Pearl{key}", f"Receptacle{key}"):
                failures.append({"clip": clip, "frame": fr, "pair": f"Pearl{key} not touching Receptacle{key}"})
            note_gap(f"Pearl{key} to felt (m)", nearest(geo[f"Pearl{key}"][0], felt))
            note_gap(f"Cup{key} seam, half to half (m)", nearest([v for i, v in enumerate(cv) if i < HALF], halves[1]))
            note_gap(f"Cup{key} felt to sepals (m)", min(nearest(geo[f"Sepal{key}_{s}"][0], felt) for s in range(3)))
        for st in ("StemA", "StemB"):
            for n in [x for x in meshes if x.startswith(("Leaf", "Veins"))]:
                must_not(f"{st} x {n}", hit(st, n))
        note_gap("CupA to CupB (m)", nearest(geo["CupA"][0], trees["CupB"]))
        if not hit("Trunk", "Soil"):
            failures.append({"clip": clip, "frame": fr, "pair": "Trunk not grounded in Soil"})
        frames_checked += 1

report = {
    "tool": "assets/cosmos/check_clearance.py", "blender": bpy.app.version_string, "file": bpy.data.filepath,
    "frames_checked": frames_checked, "step": args.step, "failures": failures,
    "smallest_gaps_m": {k: round(v, 5) for k, v in sorted(worst.items())},
    "passed": not failures,
}
out.write_text(json.dumps(report, indent=1))
print(json.dumps({k: report[k] for k in ("frames_checked", "passed", "smallest_gaps_m")}, indent=1))
print("failures:", len(failures))
for f in failures[:20]:
    print(" ", f)
if failures:
    sys.exit(1)
