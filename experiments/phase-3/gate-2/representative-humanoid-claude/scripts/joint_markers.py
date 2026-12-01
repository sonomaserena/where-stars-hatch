# Dump per-frame world positions of marker joints for each action (Blender metres, Z up) and foot-height minima.
# usage: blender -b odu_master.blend --python joint_markers.py -- <out.csv> <summary.json>
import bpy, sys, csv, json
a = sys.argv[sys.argv.index("--") + 1:]
sc = bpy.context.scene; arm = bpy.data.objects["Odu_Rig"]; sk = bpy.data.objects["Odu_Body"].data.shape_keys
for tr in arm.animation_data.nla_tracks: tr.mute = True
for tr in sk.animation_data.nla_tracks: tr.mute = True
MARK = {"hips": "head", "head": "head", "hand.L": "tail", "hand.R": "tail", "foot.L": "head", "foot.R": "head", "foot.L_toe": "tail", "foot.R_toe": "tail"}
rows = []; summ = {}
for act, (f0, f1) in json.loads(sc["wsh_params"])["rig"]["actions"].items():
    arm.animation_data.action = bpy.data.actions[act]; sk.animation_data.action = bpy.data.actions.get(act + "_Face")
    mins = {}
    for f in range(f0, f1 + 1):
        sc.frame_set(f); r = {"action": act, "frame": f}
        for k, end in MARK.items():
            pb = arm.pose.bones[k.replace("_toe", "")]; p = arm.matrix_world @ (pb.tail if end == "tail" else pb.head)
            r.update({f"{k}_x": round(p.x, 5), f"{k}_y": round(p.y, 5), f"{k}_z": round(p.z, 5)})
            if k.startswith("foot"): mins[k] = min(mins.get(k, 9), p.z)
        r["smile"] = round(sk.key_blocks["Smile"].value, 4) if sk.animation_data.action else 0.0
        rows.append(r)
    summ[act] = {k: round(v, 5) for k, v in mins.items()}
w = csv.DictWriter(open(a[0], "w", newline=""), fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
rest = [r for r in rows if r["action"] == "Idle" and r["frame"] == 1][0]
summ["note"] = "foot.* = ankle joint, *_toe = foot bone tail; rest ankle z 0.085 m, toe z 0.035 m"
json.dump(summ, open(a[1], "w"), indent=1); print("MARKERS", json.dumps(summ))
