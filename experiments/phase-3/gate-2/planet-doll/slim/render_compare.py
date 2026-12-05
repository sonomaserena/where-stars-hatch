# Issue #7: render the doll as the phone shows it, for side-by-side comparison of candidates.
#   blender -b <doll>.blend --python render_compare.py --python-exit-code 1 -- <out_dir> <tag>
# Cycles (CPU). The camera copies the planet test's: 50 degree vertical field of view, 375 x 571 points at 2x
# (the founder's iPhone). Views: "wander" (the walking camera, 4.2 m away, raised 0.38 rad, seen from the front
# three-quarter), "closer" (the Closer button: 2.3 m, level with the face) and "face" (a tighter look at the
# head, closer than the game goes, for scrutiny only).
import bpy, math, os, sys
from mathutils import Vector
out, tag = sys.argv[sys.argv.index('--') + 1:][:2]
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
for o in bpy.data.objects:
    if o.name.startswith(('Chair', 'Seat cushion')): o.hide_render = True
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 32; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 750, 1142, 100
cd = bpy.data.cameras.new('compare'); cd.sensor_fit = 'VERTICAL'; cd.angle_y = math.radians(50)
cam = bpy.data.objects.new('compare', cd); sc.collection.objects.link(cam); sc.camera = cam
arm = bpy.data.objects['Felt doll | Pose rig']; ad = arm.animation_data
for t in ad.nla_tracks: t.mute = True
SK = [o.data.shape_keys.animation_data for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys and o.data.shape_keys.animation_data]
for a in SK:
    for t in a.nla_tracks: t.mute = True

def pose(clip, frame):
    ad.action = bpy.data.actions[clip + ' | skeleton']
    for a in SK: a.action = bpy.data.actions[clip + ' | knee shapes']
    sc.frame_set(frame)

def shoot(name, target, distance, pitch, azimuth_deg, angle=50):
    cd.angle_y = math.radians(angle)
    az = math.radians(azimuth_deg)          # 0 = straight in front (the doll faces -Y)
    d = Vector((math.sin(az) * math.cos(pitch), -math.cos(az) * math.cos(pitch), math.sin(pitch)))
    cam.location = Vector(target) + d * distance
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(out, '%s-%s.png' % (name, tag))
    bpy.ops.render.render(write_still=True)
    print('RENDERED', sc.render.filepath, flush=True)

pose('Walk', 9);  shoot('wander', (0, 0, 1.0), 4.2, 0.38, 35)
pose('Idle', 1);  shoot('closer', (0, 0, 1.15), 2.3, 0.08, 0)
pose('Idle', 1);  shoot('face', (0, -0.1, 1.3), 1.25, 0.05, 20)
pose('Jog', 4);   shoot('jog-side', (0, 0, 0.8), 2.6, 0.12, 90)
