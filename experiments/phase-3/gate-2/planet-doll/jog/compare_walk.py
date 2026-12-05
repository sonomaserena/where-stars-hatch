# P3-04B: check that sample_clip.py reproduces the frozen GLB's Walk channels.
#   python3 -I compare_walk.py <h-doll.glb> <walk-sampled.json>
# Reports the largest difference per channel kind; quaternions are compared up to sign.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glb_clip

_, _, gltf, binary = glb_clip.read(sys.argv[1])
s = json.load(open(sys.argv[2]))
names = {n['name']: i for i, n in enumerate(gltf['nodes'])}
frozen = glb_clip.clip_values(gltf, binary, s['clip'], s['frames'])
worst = {}
for bone, d in s['bones'].items():
    for path, key in (('translation', 't'), ('rotation', 'r'), ('scale', 's')):
        ref = frozen[(names[bone], path)]
        for a, b in zip(d[key], ref):
            e = max(abs(x - y) for x, y in zip(a, b))
            if path == 'rotation': e = min(e, max(abs(x + y) for x, y in zip(a, b)))
            if e > worst.get(path, (0,))[0]: worst[path] = (e, bone)
for mesh, w in s['weights'].items():
    ref = frozen[(names[mesh], 'weights')]
    for a, b in zip(w, ref):
        e = max(abs(x - y) for x, y in zip(a, b))
        if e > worst.get('weights', (0,))[0]: worst['weights'] = (e, mesh)
for k, v in worst.items(): print('WORST %-11s %.2e (%s)' % (k, v[0], v[1]))
ok = all(v[0] < 1e-4 for v in worst.values())
print('MATCH frozen %s within 1e-4:' % s['clip'], ok)
sys.exit(0 if ok else 1)
