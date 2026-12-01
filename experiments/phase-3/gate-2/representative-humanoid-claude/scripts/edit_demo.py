# Editability demonstration on a DISPOSABLE copy: widen the right cuff rib band 10 % and lower the greeting peak key.
# usage: blender -b disposable.blend --python edit_demo.py -- <mode> <report.json>
#   mode "edit": apply both edits and save the disposable copy; "read": read back the values from any file.
import bpy, sys, json, math, os
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]; MODE, REP = a[0], a[1]
P = json.loads(bpy.context.scene["wsh_params"])
pull = bpy.data.objects["Odu_Pullover"]; me = pull.data
A = P["arm"]["R"]; W = Vector(A["wrist"]); d = Vector(A["dir"]); S = Vector(A["shoulder"])
rib_mat = [i for i, m in enumerate(me.materials) if m.name == "Odu_Pullover_Rib"][0]
vids = sorted({v for p in me.polygons if p.material_index == rib_mat for v in p.vertices})
cuff = [i for i in vids if 0.18 < (me.vertices[i].co - S).dot(d) < 0.32 and (me.vertices[i].co - (S + d * (me.vertices[i].co - S).dot(d))).length < 0.09]
def radius():
    r = []
    for i in cuff:
        p = me.vertices[i].co; t = (p - S).dot(d); r.append((p - (S + d * t)).length)
    return float(np.mean(r))
fc = bpy.data.actions["Greeting"].fcurves.find('pose.bones["upper_arm.R"].rotation_euler', index=2)
def peak():
    return [math.degrees(k.co[1]) for k in fc.keyframe_points if int(k.co[0]) == 18][0]
out = {"file": os.path.basename(bpy.data.filepath), "cuff_vertices": len(cuff), "cuff_mean_radius_m_before": round(radius(), 5), "greeting_upper_arm_R_Z_f18_deg_before": round(peak(), 3)}
if MODE == "edit":
    for i in cuff:
        p = me.vertices[i].co; t = (p - S).dot(d); c = S + d * t; me.vertices[i].co = c + (p - c) * 1.10
    for k in fc.keyframe_points:
        if int(k.co[0]) == 18: k.co[1] = math.radians(-60.0); k.handle_left[1] = k.co[1]; k.handle_right[1] = k.co[1]
    fc.update(); bpy.ops.wm.save_mainfile()
    out["saved"] = True
out["cuff_mean_radius_m_after"] = round(radius(), 5); out["greeting_upper_arm_R_Z_f18_deg_after"] = round(peak(), 3)
json.dump(out, open(REP, "w"), indent=1); print("EDITDEMO", out)
