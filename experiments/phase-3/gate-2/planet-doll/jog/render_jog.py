# P3-04B: render review frames of the jog, and of its blends with Walk and Idle, in Cycles (CPU).
#   blender -b <jog>.blend --python render_jog.py --python-exit-code 1 -- <out_dir> [view ...]
# Views: side, three (three-quarter front). Each frame is a still; a contact sheet is assembled outside.
# Blends are made the way the engines make them: both clips play and their poses mix at a weight.
import bpy, math, os, sys
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1]
views = sys.argv[sys.argv.index('--') + 2:] or ['side', 'three']
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
arm = bpy.data.objects['Felt doll | Pose rig']
for o in bpy.data.objects:
    if o.name.startswith(('Chair', 'Seat cushion')): o.hide_render = True
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 420, 560, 100
sc.render.film_transparent = False
sc.render.use_stamp = False

cam_data = bpy.data.cameras.new('Jog review camera'); cam_data.lens = 50
cam = bpy.data.objects.new('Jog review camera', cam_data); sc.collection.objects.link(cam); sc.camera = cam
def aim(pos, target=(0, 0, 0.8)):
    cam.location = pos
    cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
CAMS = {'side': (3.6, 0.0, 0.85), 'three': (2.2, -2.6, 1.15)}

# NLA set-up: every clip track muted; two scratch tracks carry the clips being shown and their weights
ad = arm.animation_data
for t in ad.nla_tracks: t.mute = True
ad.action = None
def shape_tracks():
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' and o.data.shape_keys else None
        if sk and sk.animation_data: yield sk.animation_data
for sad in shape_tracks():
    for t in sad.nla_tracks: t.mute = True
def show(clip_a, frame_a, clip_b=None, frame_b=1, weight=0.0):
    """Pose the doll as clip_a at frame_a, mixed toward clip_b at frame_b by weight (0..1)."""
    for t in list(ad.nla_tracks):
        if t.name.startswith('review'): ad.nla_tracks.remove(t)
    for sad in shape_tracks():
        for t in list(sad.nla_tracks):
            if t.name.startswith('review'): sad.nla_tracks.remove(t)
    def track(owner, action, frame, influence, name):
        t = owner.nla_tracks.new(); t.name = name
        s = t.strips.new(action.name, int(sc.frame_current), action)
        s.action_frame_start, s.action_frame_end = frame, frame + 0.001
        s.frame_end = s.frame_start + 1; s.extrapolation = 'HOLD'; s.blend_type = 'REPLACE'   # an upper strip at weight w mixes the poses linearly, as the engines' crossfades do
        s.use_animated_influence = False; s.influence = influence
    track(ad, bpy.data.actions[clip_a + ' | skeleton'], frame_a, 1.0, 'review a')
    if clip_b: track(ad, bpy.data.actions[clip_b + ' | skeleton'], frame_b, weight, 'review b')
    for sad in shape_tracks():
        track(sad, bpy.data.actions[clip_a + ' | knee shapes'], frame_a, 1.0, 'review a')
        if clip_b: track(sad, bpy.data.actions[clip_b + ' | knee shapes'], frame_b, weight, 'review b')
    bpy.context.view_layer.update()

shots = []
for k in range(8):                       # the jog cycle, every 1/8
    shots.append(('jog-%d' % k, 'Jog', 1 + k * 1.5, None, 1, 0))
for w in (0.33, 0.67):                   # Walk to Jog and back, Idle to Jog
    shots.append(('walk-jog-%02d' % (w * 100), 'Walk', 9, 'Jog', 1 + 0.36 * 12, w))
    shots.append(('idle-jog-%02d' % (w * 100), 'Idle', 1, 'Jog', 1 + 0.18 * 12, w))
sc.frame_set(1)
for view in views:
    aim(CAMS[view])
    for name, a, fa, b, fb, w in shots:
        show(a, fa, b, fb, w)
        sc.render.filepath = os.path.join(out, '%s-%s.png' % (view, name))
        bpy.ops.render.render(write_still=True)
        print('RENDERED', sc.render.filepath)
