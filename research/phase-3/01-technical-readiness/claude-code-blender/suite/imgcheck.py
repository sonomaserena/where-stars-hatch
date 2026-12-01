# Pixel comparison of renders (run with Blender's bundled Python + numpy; PNG read via bpy).
import bpy, sys, json, numpy as np
paths = sys.argv[sys.argv.index("--")+1:]
def load(p):
    im = bpy.data.images.load(p); a = np.array(im.pixels[:]).reshape(im.size[1], im.size[0], im.channels); bpy.data.images.remove(im); return a
ref = load(paths[0]); res = {}
for p in paths[1:]:
    a = load(p); d = np.abs(a-ref)
    res[p.rsplit('/',1)[-1]] = {"pixels_differing": int((d.max(-1)>0).sum()), "max_abs": round(float(d.max()),6), "mean_abs": round(float(d.mean()),6)}
lum = ref[...,:3].mean(-1); res["reference_nonbackground_fraction"] = round(float((np.abs(lum-np.median(lum))>0.02).mean()),4)
print("IMGCHECK "+json.dumps({"reference":paths[0].rsplit('/',1)[-1],"comparisons":res}))
