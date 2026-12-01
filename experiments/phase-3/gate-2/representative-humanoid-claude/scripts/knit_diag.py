# Knit diagnostics on an in-memory copy (master is not saved): baseline, normal map disconnected,
# constant roughness 0.75, restored baseline; plus a stitch-visibility distance ladder (fixed 547 px height).
# usage: blender -b odu_master.blend --python knit_diag.py -- <outdir>
import bpy, sys, os, json
import numpy as np
a = sys.argv[sys.argv.index("--") + 1:]; OUT = a[0]; os.makedirs(OUT, exist_ok=True)
sys.argv = [sys.argv[0], "--", OUT, "knit", "neutral", "24", "1", "", "1.0"]
src = bpy.data.texts["render_views.py"].as_string()
src = src.replace("        bpy.ops.render.render(write_still=True)\n        print(\"RENDERED\", tag)", "        pass")
exec(compile(src, "render_views_setup", "exec"))
sc = bpy.context.scene; cam = bpy.data.objects["WSH_Cam"]
sc.render.resolution_x = sc.render.resolution_y = 547
MATS = [bpy.data.materials["Odu_Pullover_Knit"], bpy.data.materials["Odu_Pullover_Rib"]]
saved = {}
def bsdf(m): return m.node_tree.nodes["Principled BSDF"]
for m in MATS:
    b = bsdf(m); saved[m.name] = {"normal_from": b.inputs["Normal"].links[0].from_socket, "rough_from": b.inputs["Roughness"].links[0].from_socket}
def set_mode(mode):
    for m in MATS:
        nt = m.node_tree; b = bsdf(m); s = saved[m.name]
        for inp in ("Normal", "Roughness"):
            for l in list(b.inputs[inp].links): nt.links.remove(l)
        if mode != "normal_off": nt.links.new(s["normal_from"], b.inputs["Normal"])
        if mode != "rough_const": nt.links.new(s["rough_from"], b.inputs["Roughness"])
        b.inputs["Roughness"].default_value = 0.75
def shot(name):
    sc.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True)
    return os.path.join(OUT, name + ".png")
res = {}
for mode in ("baseline", "normal_off", "rough_const", "restored_baseline"):
    set_mode("baseline" if mode == "restored_baseline" else mode); res[mode] = shot("knit_diag_" + mode)
def px(p):
    im = bpy.data.images.load(p); arr = np.array(im.pixels[:]).reshape(-1, 4)[:, :3]; bpy.data.images.remove(im); return arr
b0, b1 = px(res["baseline"]), px(res["restored_baseline"])
rep = {"restore_max_abs_pixel_diff": float(np.abs(b0 - b1).max()),
       "normal_off_mean_abs_diff": float(np.abs(b0 - px(res["normal_off"])).mean()),
       "rough_const_mean_abs_diff": float(np.abs(b0 - px(res["rough_const"])).mean())}
set_mode("baseline")
# distance ladder: same target, orthographic span grows; stitch pitch 8 mm wide x 6 mm tall
ladder = []
for span in (0.42, 0.9, 1.8, 2.7, 4.4):
    cam.data.ortho_scale = span; p = shot(f"knit_ladder_span{span:.2f}m")
    ladder.append({"ortho_span_m": span, "px_per_stitch_column": round(0.008 * 547 / span, 2), "image": os.path.basename(p)})
rep["ladder"] = ladder
json.dump(rep, open(os.path.join(OUT, "knit_diagnostics.json"), "w"), indent=1); print("KNITDIAG", rep)
