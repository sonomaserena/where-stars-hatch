"""Fixed-framing stills of a Moonbell master, for comparison with the concept sheet and between revisions.

    blender -b MASTER.blend --python-exit-code 1 --python assets/moonbell/render_views.py -- OUT_DIR [--clay] [--size 480]
        [--views front,side,back,threequarter] [--states closed,open,noglow] [--samples 48]

Cycles on the CPU, orthographic cameras at fixed distance, the same soft key/fill/rim and a parchment
world for every run. States sample a clip, Opening by default (closed = its first frame, open = its last);
noglow sets the pearl material's emission to zero and changes nothing else. Writes one PNG per
view x state and never touches the master (it is not saved).
"""
import argparse, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument("out"); ap.add_argument("--clay", action="store_true"); ap.add_argument("--size", type=int, default=480)
ap.add_argument("--views", default="front,side,back,threequarter"); ap.add_argument("--states", default="closed,open,noglow")
ap.add_argument("--samples", type=int, default=48); ap.add_argument("--frames", default="")
ap.add_argument("--clip", default="Opening")
args = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
out = Path(args.out); out.mkdir(parents=True, exist_ok=True)

sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = args.samples
sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = args.size
sc.render.film_transparent = False
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
world = bpy.data.worlds.new("Parchment"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.98, 0.90, 0.76, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55

rig = bpy.data.objects["MoonbellRig"]
meshes = [o for o in sc.objects if o.type == "MESH"]
top = 0.5
def light(name, kind, loc, energy, size, color=(1, 0.96, 0.9)):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == "AREA": d.size = size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, top * 0.5)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
light("Key", "AREA", (-0.9, -1.2, 1.3), 90, 1.2)
light("Fill", "AREA", (1.2, -0.8, 0.5), 30, 1.5, (0.85, 0.88, 1.0))
light("Rim", "AREA", (0.3, 1.2, 1.0), 45, 1.0)

if args.clay:
    clay = bpy.data.materials.new("Clay"); clay.use_nodes = True
    clay.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.62, 0.60, 0.58, 1)
    clay.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8
    for o in meshes:
        o.data.materials.clear(); o.data.materials.append(clay)
pearl = bpy.data.materials.get("Moonbell_Pearl")
glow = pearl.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value if pearl else 0

cam_d = bpy.data.cameras.new("Cam"); cam_d.type = "ORTHO"; cam_d.ortho_scale = 0.60
cam = bpy.data.objects.new("Cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
VIEWS = {"front": (0, -1, 0.0), "side": (1, 0, 0.0), "back": (0, 1, 0.0), "threequarter": (-0.75, -0.75, 0.0),
         "high": (0.0, -0.8, 0.6)}
target = Vector((0.0, 0.0, 0.25))
def aim(v):
    d = Vector(v).normalized()
    cam.location = target + d * 2.0
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()

def use_clip(name):
    """Play one clip: mute every other NLA track on the rig and on the cups' morphs."""
    owners = [rig] + [o.data.shape_keys for o in meshes if o.data.shape_keys]
    for ow in owners:
        if ow.animation_data:
            for tr in ow.animation_data.nla_tracks:
                tr.mute = tr.name != name
    return bpy.data.actions[name]
opening = use_clip(args.clip)
first, last = [int(x) for x in opening.frame_range]
states = {"closed": (first, True), "open": (last, True), "noglow": (last, False)}
if args.frames:
    for f in args.frames.split(","):
        states[f"f{int(f):03d}"] = (int(f), True)
    wanted = [k for k in states if k.startswith("f")]
else:
    wanted = args.states.split(",")
for vname in args.views.split(","):
    aim(VIEWS[vname])
    for st in wanted:
        frame, lit = states[st]
        sc.frame_set(frame)
        if pearl:
            pearl.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = glow if lit else 0.0
        sc.render.filepath = str(out / f"{vname}-{st}{'-clay' if args.clay else ''}.png")
        bpy.ops.render.render(write_still=True)
print("RENDER_VIEWS_OK")
