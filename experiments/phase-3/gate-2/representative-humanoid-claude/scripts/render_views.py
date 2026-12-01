# Render fixed evidence views of the Odu master under the frozen WSH neutral/dusk light intent.
# usage: blender -b <file.blend> --python render_views.py -- <outdir> <views,comma> <lights,comma> [samples] [frame] [action] [scale]
# Conventions from research/phase-3/03-assets/fixture-manifest.json (glTF Y-up converted to Blender Z-up:
# glTF (x, y, z) -> Blender (x, -z, y)). Sun strength pi and world 0.28 reproduce an engine-style
# "albedo x intensity x NdotL" response at unity exposure; matched captures disable cast shadows.
import bpy, sys, os, math
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
OUT = a[0]; VIEWS = a[1].split(","); LIGHTS = a[2].split(",")
SAMPLES = int(a[3]) if len(a) > 3 else 48
FRAMES = [int(x) for x in a[4].split(",")] if len(a) > 4 else [1]
ACTION = a[5] if len(a) > 5 else ""
SCALE = float(a[6]) if len(a) > 6 else 1.0
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene

LIGHT = {
    "neutral": dict(key=(0.45, 0.75, 0.48), rgb=(1, 1, 1), k=1.0, amb=(1, 1, 1), ka=0.28, bg="#E9E6DF"),
    "dusk": dict(key=(0.8, 0.28, 0.52), rgb=(1, 0.61, 0.42), k=0.63, amb=(0.37, 0.47, 1), ka=0.29, bg="#343B57"),
}
# name: (eye glTF, target glTF, ortho span or None, lens_mm, (w,h), shadows)
VIEW = {
    "gameplay":   ((0, 2.7, 6.0), (0, 1.05, 0), 4.4, None, (375, 547), False),   # frozen manifest gameplay view
    "front":      ((0, 0.70, 6.0), (0, 0.68, 0), 1.55, None, (750, 1094), False),
    "side":       ((6.0, 0.70, 0), (0, 0.68, 0), 1.55, None, (750, 1094), False),   # character-left profile
    "rear":       ((0, 0.70, -6.0), (0, 0.68, 0), 1.55, None, (750, 1094), False),
    "threequarter": ((3.9, 1.25, 4.6), (0, 0.68, 0), 1.55, None, (750, 1094), False),
    "bust":       ((0, 1.10, 3.2), (0, 1.07, 0), 0.62, None, (750, 1094), False),
    "bust34":     ((2.0, 1.15, 2.6), (0, 1.07, 0), 0.62, None, (750, 1094), False),
    "hairline":   ((1.3, 1.30, 2.4), (0.05, 1.16, 0), 0.40, None, (900, 900), False),
    "nape":       ((-1.8, 1.10, -2.4), (0, 1.02, 0), 0.45, None, (900, 900), False),
    "knit":       ((1.9, 0.75, 2.6), (0.20, 0.62, 0.05), 0.42, None, (900, 900), False),
    "cuff":       ((1.6, 0.70, 2.8), (0.42, 0.58, 0.02), 0.30, None, (900, 900), False),
    "beauty":     ((2.3, 1.05, 3.1), (0, 0.68, 0), None, 72, (1100, 1400), True),
    "gameplay34": ((3.3, 2.7, 4.9), (0, 1.05, 0), 4.4, None, (375, 547), False),
}

def to_bl(v): return Vector((v[0], -v[2], v[1]))
def srgb2lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
sc.render.image_settings.file_format = 'PNG'
for k in dir(sc.render):
    if k.startswith("use_stamp"):
        try: setattr(sc.render, k, False)
        except Exception: pass
sc.render.use_stamp = False

# world: camera sees flat background colour, shading sees uniform ambient
world = bpy.data.worlds.get("WSH_Light") or bpy.data.worlds.new("WSH_Light"); world.use_nodes = True
nt = world.node_tree; nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputWorld"); lp = nt.nodes.new("ShaderNodeLightPath")
mix = nt.nodes.new("ShaderNodeMixShader"); b_amb = nt.nodes.new("ShaderNodeBackground"); b_bg = nt.nodes.new("ShaderNodeBackground")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(b_amb.outputs[0], mix.inputs[1])
nt.links.new(b_bg.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs[0])
sc.world = world
sun_d = bpy.data.lights.get("WSH_Key") or bpy.data.lights.new("WSH_Key", 'SUN')
sun = bpy.data.objects.get("WSH_Key") or bpy.data.objects.new("WSH_Key", sun_d)
if sun.name not in sc.collection.objects: sc.collection.objects.link(sun)
sun_d.angle = math.radians(1.0)
cam_d = bpy.data.cameras.get("WSH_Cam") or bpy.data.cameras.new("WSH_Cam")
cam = bpy.data.objects.get("WSH_Cam") or bpy.data.objects.new("WSH_Cam", cam_d)
if cam.name not in sc.collection.objects: sc.collection.objects.link(cam)
sc.camera = cam; cam_d.clip_start = 0.05; cam_d.clip_end = 30

arm = next((o for o in sc.objects if o.type == 'ARMATURE'), None)
if arm and ACTION:
    act = bpy.data.actions.get(ACTION)
    if arm.animation_data is None: arm.animation_data_create()
    arm.animation_data.action = act
    for tr in arm.animation_data.nla_tracks: tr.mute = True
    for o in sc.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            sk = o.data.shape_keys
            fa = bpy.data.actions.get(ACTION + "_Face")
            if sk.animation_data is None: sk.animation_data_create()
            sk.animation_data.action = fa
            for tr in sk.animation_data.nla_tracks: tr.mute = True
            if fa is None:
                for kb in sk.key_blocks[1:]: kb.value = 0.0

for li in LIGHTS:
    L = LIGHT[li]
    d = to_bl(L["key"]).normalized()
    sun.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()   # light travels along -Z of the object
    sun_d.color = L["rgb"]; sun_d.energy = math.pi * L["k"]
    b_amb.inputs[0].default_value = (*L["amb"], 1); b_amb.inputs[1].default_value = L["ka"]
    b_bg.inputs[0].default_value = (*srgb2lin(L["bg"]), 1); b_bg.inputs[1].default_value = 1.0
    for v, FRAME in [(v, f) for f in FRAMES for v in VIEWS]:
        sc.frame_set(FRAME)
        eye, tgt, span, lens, (w, h), shadows = VIEW[v]
        sun_d.cycles.cast_shadow = shadows; sun_d.use_shadow = shadows
        e, t = to_bl(eye), to_bl(tgt); cam.location = e
        cam.rotation_euler = (t - e).to_track_quat('-Z', 'Y').to_euler()
        if span:
            cam_d.type = 'ORTHO'; cam_d.ortho_scale = span; cam_d.sensor_fit = 'VERTICAL' if h >= w else 'HORIZONTAL'
        else:
            cam_d.type = 'PERSP'; cam_d.lens = lens; cam_d.sensor_fit = 'AUTO'
        sc.render.resolution_x = int(w * SCALE); sc.render.resolution_y = int(h * SCALE)
        sc.render.resolution_percentage = 100
        tag = f"{v}_{li}" + (f"_{ACTION}_f{FRAME:03d}" if ACTION else "")
        sc.render.filepath = os.path.join(OUT, tag + ".png")
        bpy.ops.render.render(write_still=True)
        print("RENDERED", tag)
