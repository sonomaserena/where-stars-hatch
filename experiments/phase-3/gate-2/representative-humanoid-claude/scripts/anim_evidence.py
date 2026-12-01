# Transition and continuous-motion evidence (in-memory NLA sequences; the master is not saved).
# Fixed blend: 6 frames (0.25 s at 24 fps), linear NLA blend-in/blend-out over an Idle base track.
# usage: blender -b odu_master.blend --python anim_evidence.py -- <outdir> <sequence: greet|walk> <view> <step> <samples> <scale> [frames,csv]
import bpy, sys, os, math
a = sys.argv[sys.argv.index("--") + 1:]
OUT, SEQ, SEQVIEW, STEP, SAMPLES, SCALE = a[0], a[1], a[2], int(a[3]), int(a[4]), float(a[5])
ONLY = [int(x) for x in a[6].split(",")] if len(a) > 6 and a[6] else None
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene; arm = bpy.data.objects["Odu_Rig"]; body = bpy.data.objects["Odu_Body"]; sk = body.data.shape_keys
BL = 6; START = 61
for tr in arm.animation_data.nla_tracks: tr.mute = True
for tr in sk.animation_data.nla_tracks: tr.mute = True
arm.animation_data.action = None; sk.animation_data.action = None
for kb in sk.key_blocks[1:]: kb.value = 0
base = arm.animation_data.nla_tracks.new(); base.name = "SEQ_IdleBase"
s0 = base.strips.new("IdleBase", 1, bpy.data.actions["Idle"]); s0.repeat = 3; s0.extrapolation = 'HOLD'
top = arm.animation_data.nla_tracks.new(); top.name = "SEQ_Top"
if SEQ == "greet":
    st = top.strips.new("Greet", START, bpy.data.actions["Greeting"])
    ft = sk.animation_data.nla_tracks.new(); ft.name = "SEQ_Face"; fs = ft.strips.new("GreetFace", START, bpy.data.actions["Greeting_Face"])
    for x in (st, fs): x.blend_in = BL; x.blend_out = BL; x.extrapolation = 'NOTHING'
else:
    st = top.strips.new("Walk", START, bpy.data.actions["Walk"]); st.action_frame_end = 33; st.repeat = 2
    st.blend_in = BL; st.blend_out = BL; st.extrapolation = 'NOTHING'
END = int(st.frame_end) + 18
marks = {"strip_start": START, "blend_in_mid": START + BL // 2, "blend_in_end": START + BL,
         "blend_out_start": int(st.frame_end) - BL, "blend_out_mid": int(st.frame_end) - BL // 2, "strip_end": int(st.frame_end)}
print("MARKS", SEQ, marks)
# reuse render_views lighting/camera setup by executing it with no views
sys.argv = [sys.argv[0], "--", OUT, SEQVIEW, "neutral", str(SAMPLES), "1", "", str(SCALE)]
src = bpy.data.texts["render_views.py"].as_string() if "render_views.py" in bpy.data.texts else open(os.path.join(os.path.dirname(__file__), "render_views.py")).read()
src = src.replace("        bpy.ops.render.render(write_still=True)\n        print(\"RENDERED\", tag)", "        pass")
exec(compile(src, "render_views_setup", "exec"))
frames = ONLY or list(range(START - 12, END + 1, STEP))
for f in frames:
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f"{SEQ}_{SEQVIEW}_f{f:03d}.png")
    bpy.ops.render.render(write_still=True)
print("SEQDONE", SEQ, len(frames), frames[0], frames[-1])
