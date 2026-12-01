# Decode two GLBs and compare content independent of buffer layout (python3 + numpy; no Blender).
# usage: python3 compare_glb_content.py a.glb b.glb report.json
import struct, json, sys
import numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def load(p):
    b = open(p, "rb").read(); clen, = struct.unpack("<I", b[12:16]); js = json.loads(b[20:20 + clen]); return js, b[20 + clen + 8:]
def view(binb, js, bvi, off, ct, n):
    bv = js["bufferViews"][bvi]; return np.frombuffer(binb, CT[ct], n, bv.get("byteOffset", 0) + off)
def acc(js, binb, i):
    a = js["accessors"][i]; nc = NC[a["type"]]
    if "bufferView" in a: out = view(binb, js, a["bufferView"], a.get("byteOffset", 0), a["componentType"], a["count"] * nc).reshape(a["count"], nc).copy()
    else: out = np.zeros((a["count"], nc), CT[a["componentType"]])
    if "sparse" in a:   # morph targets are stored sparse
        sp = a["sparse"]; k = sp["count"]
        idx = view(binb, js, sp["indices"]["bufferView"], sp["indices"].get("byteOffset", 0), sp["indices"]["componentType"], k)
        val = view(binb, js, sp["values"]["bufferView"], sp["values"].get("byteOffset", 0), a["componentType"], k * nc).reshape(k, nc)
        out[idx] = val
    return out
def content(p):
    js, b = load(p); out = {}
    for m in js["meshes"]:
        for k, pr in enumerate(m["primitives"]):
            key = f'{m["name"]}#{k}'; d = {a: acc(js, b, i) for a, i in pr["attributes"].items()}
            d["tri"] = acc(js, b, pr["indices"]).reshape(-1, 3)
            for t, tg in enumerate(pr.get("targets", [])):
                for a, i in tg.items(): d[f"target{t}_{a}"] = acc(js, b, i)
            out[key] = d
    for an in js.get("animations", []):
        for c in an["channels"]:
            s = an["samplers"][c["sampler"]]
            out.setdefault("anim", {})[f'{an["name"]}:{js["nodes"][c["target"]["node"]].get("name")}:{c["target"]["path"]}'] = np.concatenate([acc(js, b, s["input"]).ravel(), acc(js, b, s["output"]).ravel()])
    for im in js.get("images", []):
        bv = js["bufferViews"][im["bufferView"]]; out.setdefault("img", {})[im["name"]] = b[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
    return out
A, B = content(sys.argv[1]), content(sys.argv[2]); rep = {"meshes": {}, "anim_max_abs": 0.0, "images_identical": None}
for k in A:
    if k in ("anim", "img"): continue
    rep["meshes"][k] = {a: (float(np.abs(A[k][a].astype(np.float64) - B[k][a].astype(np.float64)).max()) if A[k][a].shape == B[k][a].shape else f"shape {A[k][a].shape} vs {B[k][a].shape}") for a in A[k]}
rep["anim_channels"] = [len(A["anim"]), len(B["anim"])]
rep["anim_max_abs"] = max(float(np.abs(A["anim"][k] - B["anim"][k]).max()) for k in A["anim"])
rep["images_identical"] = all(A["img"][k] == B["img"][k] for k in A["img"])
nonzero = {k: {a: v for a, v in d.items() if v != 0.0} for k, d in rep["meshes"].items()}
rep["nonzero_differences"] = {k: v for k, v in nonzero.items() if v}
json.dump(rep, open(sys.argv[3], "w"), indent=1)
print(json.dumps({"anim_max_abs": rep["anim_max_abs"], "images_identical": rep["images_identical"], "nonzero": rep["nonzero_differences"]}))
