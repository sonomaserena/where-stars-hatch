"""Read-only Blender scene diagnostics. Use --python-exit-code 1 before --python.
Not an automatic clearance certification; inspect evaluated motion and visual evidence separately.
"""
import argparse, json, math, sys
from pathlib import Path
import bpy
import bmesh

parser = argparse.ArgumentParser()
parser.add_argument("report")
parser.add_argument("--expect-object", action="append", default=[])
parser.add_argument("--expect-bone", action="append", default=[])
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
path = Path(args.report)
if path.exists():
    raise RuntimeError("Use a fresh report path")
errors, meshes = [], []
scene = bpy.context.scene
objects = list(scene.objects)
names = {o.name for o in objects}
bones = {b.name for o in objects if o.type == "ARMATURE" for b in o.data.bones}
for name in args.expect_object:
    if name not in names:
        errors.append("Missing object: " + name)
for name in args.expect_bone:
    if name not in bones:
        errors.append("Missing bone: " + name)
for obj in objects:
    if obj.type != "MESH":
        continue
    bm = bmesh.new()
    try:
        bm.from_mesh(obj.data)
        unseen = set(bm.verts)
        components = 0
        while unseen:
            components += 1
            stack = [unseen.pop()]
            while stack:
                for edge in stack.pop().link_edges:
                    for vert in edge.verts:
                        if vert in unseen:
                            unseen.remove(vert)
                            stack.append(vert)
        bad_coords = sum(not all(math.isfinite(x) for x in v.co) for v in bm.verts)
        degenerate = sum(f.calc_area() <= 0 for f in bm.faces)
        if bad_coords or not bm.faces or degenerate:
            errors.append("Invalid/empty/zero-area mesh: " + obj.name)
        meshes.append({"object": obj.name, "vertices": len(bm.verts),
            "faces": len(bm.faces), "components": components,
            "boundary_edges": sum(e.is_boundary for e in bm.edges),
            "nonmanifold_edges": sum(not e.is_manifold for e in bm.edges),
            "nonfinite_vertices": bad_coords, "zero_area_faces": degenerate,
            "material_slots": len(obj.material_slots),
            "vertex_groups": [g.name for g in obj.vertex_groups]})
    finally:
        bm.free()
if not meshes:
    errors.append("No mesh objects in active scene")
report = {"ok": not errors, "errors": errors, "meshes": meshes, "bones": sorted(bones),
          "blender": bpy.app.version_string, "embedded_python": sys.version,
          "source": bpy.data.filepath, "frame": scene.frame_current,
          "limits": "Base mesh only. Component count and boundary/nonmanifold edges are diagnostics, not proof of fusion, watertightness or motion clearance."}
path.parent.mkdir(parents=True, exist_ok=True)
with path.open("x", encoding="utf-8") as f:
    json.dump(report, f, indent=2, allow_nan=False)
print(json.dumps(report, allow_nan=False))
if errors:
    raise RuntimeError("Geometry diagnostics failed")
