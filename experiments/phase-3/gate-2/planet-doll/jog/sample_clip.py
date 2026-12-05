# P3-04B: sample a clip from the Blender master into glTF node values, the way the frozen GLB stores them.
#   blender -b <master>.blend --python sample_clip.py --python-exit-code 1 -- <Clip> <first> <last> <step> <out.json>
# For every bone it writes the node translation, rotation (x, y, z, w) and scale at each sample, and for each of
# the five dressed meshes its six morph weights. Bone nodes carry the pose relative to the parent bone's pose
# (the Root node is the root bone's own basis, since the exporter folds the root's rest into Y-up).
# Validation: run it on Walk and compare with the frozen GLB's Walk channels (compare_walk.py).
import bpy, json, sys
args = sys.argv[sys.argv.index('--') + 1:]
clip, first, last, step, out = args[0], float(args[1]), float(args[2]), float(args[3]), args[4]
sc = bpy.context.scene
arm = bpy.data.objects['Felt doll | Pose rig']
ad = arm.animation_data
for t in ad.nla_tracks: t.mute = True
ad.action = bpy.data.actions[clip + ' | skeleton']
MESHES = ['Felt doll | original textured surface', 'Sweater | knit', 'Sweater | rolled collar', 'Trousers | corduroy', 'Trousers | turn-ups']
KEYS = ['Knee volume.L', 'Knee volume.R', 'Seat compression', 'Blink | both lids', 'Smile | corners and cheeks', 'Sit | relaxed hips and knees']
for name in MESHES:
    sk = bpy.data.objects[name].data.shape_keys
    for t in sk.animation_data.nla_tracks: t.mute = True
    sk.animation_data.action = bpy.data.actions[clip + ' | knee shapes']
pb = arm.pose.bones
# targets the clip's shape action does not key are written as 0, as the glTF exporter wrote the frozen clips
# (the master's static values, e.g. Sit at 1.0, are not part of any clip)
keyed = {f.data_path.split('"')[1] for f in bpy.data.actions[clip + ' | knee shapes'].fcurves}
n = int(round((last - first) / step)) + 1
data = {'clip': clip, 'frames': [], 'bones': {b.name: {'t': [], 'r': [], 's': []} for b in pb}, 'weights': {m: [] for m in MESHES}}
prev = {}
for k in range(n):
    f = first + k * step
    sc.frame_set(int(f), subframe=f - int(f))
    data['frames'].append(f)
    for b in pb:
        m = b.matrix if b.parent is None else b.parent.matrix.inverted() @ b.matrix
        if b.parent is None: m = b.matrix_basis
        t, q, s = m.decompose()
        if b.name in prev and prev[b.name].dot(q) < 0: q.negate()      # keep the sign continuous
        prev[b.name] = q.copy()
        d = data['bones'][b.name]
        d['t'].append(list(t)); d['r'].append([q.x, q.y, q.z, q.w]); d['s'].append(list(s))
    for name in MESHES:
        kb = bpy.data.objects[name].data.shape_keys.key_blocks
        data['weights'][name].append([kb[key].value if key in keyed else 0.0 for key in KEYS])
json.dump(data, open(out, 'w'))
print('SAMPLED', clip, n, 'samples ->', out)
