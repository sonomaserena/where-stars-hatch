# Independent GLB inspection plus master-vs-reimport comparison of evaluated (deformed) geometry.
# usage: blender -b odu_master.blend --python verify_glb.py -- <candidate.glb> <report.json>
import bpy, sys, os, json, struct, math
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree
a = sys.argv[sys.argv.index("--") + 1:]; GLB, REP = os.path.abspath(a[0]), os.path.abspath(a[1])
rep = {}
# ---- 1. raw glTF JSON inventory (independent of the importer)
with open(GLB, "rb") as f:
    magic, ver, length = struct.unpack("<4sII", f.read(12)); clen, ctype = struct.unpack("<I4s", f.read(8)); js = json.loads(f.read(clen))
inv = {"bytes": os.path.getsize(GLB), "asset": js["asset"], "nodes": len(js["nodes"]), "meshes": len(js["meshes"]),
       "materials": [m["name"] for m in js["materials"]], "images": [(i.get("name"), i.get("mimeType")) for i in js.get("images", [])],
       "skins": len(js.get("skins", [])), "joints": len(js["skins"][0]["joints"]) if js.get("skins") else 0,
       "animations": [], "extensionsUsed": js.get("extensionsUsed", []), "primitives": []}
acc = js["accessors"]
for an in js.get("animations", []):
    tmax = max(acc[s["input"]]["max"][0] for s in an["samplers"])
    paths = sorted({c["target"]["path"] for c in an["channels"]})
    inv["animations"].append({"name": an["name"], "channels": len(an["channels"]), "duration_s": round(tmax, 4), "paths": paths})
tris = 0
for m in js["meshes"]:
    for p in m["primitives"]:
        n = acc[p["indices"]]["count"] // 3; tris += n
        inv["primitives"].append({"mesh": m["name"], "material": js["materials"][p["material"]]["name"], "tris": n,
                                  "attrs": sorted(p["attributes"].keys()), "morph_targets": len(p.get("targets", []))})
    if "extras" in m and "targetNames" in m["extras"]: inv.setdefault("morph_names", {})[m["name"]] = m["extras"]["targetNames"]
inv["triangles"] = tris
for mt in js["materials"]:
    pb = mt.get("pbrMetallicRoughness", {})
    inv.setdefault("material_maps", {})[mt["name"]] = {"baseColorTexture": "baseColorTexture" in pb, "metallicRoughnessTexture": "metallicRoughnessTexture" in pb,
        "normalTexture": "normalTexture" in mt, "baseColorFactor": pb.get("baseColorFactor"), "roughnessFactor": pb.get("roughnessFactor")}
rep["glb_inventory"] = inv

# ---- 2. sample master deformed geometry
SAMPLES = {"Idle": [1, 19, 37], "Greeting": [1, 8, 18, 22, 28, 46, 61], "Walk": [1, 9, 17, 25]}
if os.environ.get("VERIFY_ONLY"): SAMPLES = {k: v for k, v in SAMPLES.items() if k == os.environ["VERIFY_ONLY"]}
MESHES = ["Odu_Body", "Odu_Pullover", "Odu_Hair", "Odu_Eye_L", "Odu_Lashes_L", "Odu_FeltStar"]
def world_points(objs):
    dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in objs:
        e = o.evaluated_get(dg); me = e.to_mesh(); mw = e.matrix_world
        pts += [mw @ v.co for v in me.vertices]; e.to_mesh_clear()
    return pts
sc = bpy.context.scene; arm = bpy.data.objects["Odu_Rig"]; body = bpy.data.objects["Odu_Body"]
sk = body.data.shape_keys
def pose_master(act, f):
    arm.animation_data.action = bpy.data.actions[act]
    for tr in arm.animation_data.nla_tracks: tr.mute = True
    fa = bpy.data.actions.get(act + "_Face"); sk.animation_data.action = fa
    for tr in sk.animation_data.nla_tracks: tr.mute = True
    if fa is None:
        for kb in sk.key_blocks[1:]: kb.value = 0
    sc.frame_set(f)
master = {}
for act, frames in SAMPLES.items():
    for f in frames:
        pose_master(act, f)
        master[(act, f)] = {m: world_points([bpy.data.objects[m]]) for m in MESHES}
        if (act, f) == ("Greeting", 18): rep["master_smile_at_peak"] = sk.key_blocks["Smile"].value
rest_bounds = None
# ---- 3. reimport into an empty scene and compare
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene; fps = sc.render.fps
arm2 = next(o for o in sc.objects if o.type == 'ARMATURE')
rep["reimport"] = {"objects": sorted(o.name for o in sc.objects), "actions": sorted(a.name for a in bpy.data.actions),
                   "bones": len(arm2.data.bones), "fps": fps}
def find(name):
    if name == "Odu_Body": return next(o for o in sc.objects if o.type == 'MESH' and o.data.shape_keys)
    return next(o for o in sc.objects if o.type == 'MESH' and o.name.startswith(name))
def hausdorff(A, B):
    A = np.array(A); B = np.array(B)
    def one(P, Q):
        kd = KDTree(len(Q))
        for i, q in enumerate(Q): kd.insert(q, i)
        kd.balance(); return max(kd.find(p)[2] for p in P)
    return max(one(A, B), one(B, A))
cmp = {}
for act, frames in SAMPLES.items():
    acts = [a for a in bpy.data.actions if a.name.startswith(act)]
    for f in frames:
        # importer creates one action per animation per object; assign by name prefix
        for o in sc.objects:
            ad = o.animation_data
            if o.type == 'ARMATURE':
                o.animation_data.action = bpy.data.actions[act + "_Odu_Rig"]
        b2 = find("Odu_Body")
        if b2.data.shape_keys:
            ska = next((x for x in bpy.data.actions if x.name.startswith(act + "_") and x.name != act + "_Odu_Rig"), None)
            if b2.data.shape_keys.animation_data is None: b2.data.shape_keys.animation_data_create()
            b2.data.shape_keys.animation_data.action = ska
            if ska is None:
                for kb in b2.data.shape_keys.key_blocks[1:]: kb.value = 0
        sc.frame_set(f)
        row = {}
        for m in MESHES:
            row[m] = hausdorff(master[(act, f)][m], world_points([find(m)]))
        cmp[f"{act}@{f}"] = {k: round(v * 1000, 4) for k, v in row.items()}
rep["deformed_hausdorff_mm"] = cmp
rep["max_hausdorff_mm"] = max(max(r.values()) for r in cmp.values())
json.dump(rep, open(REP, "w"), indent=1)
print("VERIFY max_hausdorff_mm", rep["max_hausdorff_mm"])
