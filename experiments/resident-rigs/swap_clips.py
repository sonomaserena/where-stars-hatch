"""Puts a rigged file's movements into a finished felt model in place of the ones it has, so a change to a movement needs no baking.
  python3 experiments/resident-rigs/swap_clips.py RIGGED.glb FINISHED.glb [FINISHED.glb ...]
Bones are matched by name and must rest in the same places. Nothing else in the finished file changes."""
import json, struct, sys; import numpy as np
def read(p): b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def data(g, blob, i): a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; assert a['componentType'] == 5126 and 'byteStride' not in v; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return blob[o:o + 4 * w * a['count']]
S, sb = read(sys.argv[1])
for path in sys.argv[2:]:
    G, blob = read(path); blob = bytearray(blob); at = {G['nodes'][i]['name']: i for s in G['skins'] for i in s['joints']}; bones = {k for s in S['skins'] for k in s['joints']}
    for k in bones:
        n = S['nodes'][k]; m = G['nodes'][at[n['name']]]
        for q, d in (('translation', [0, 0, 0]), ('rotation', [0, 0, 0, 1])): assert np.abs(np.array(n.get(q, d)) - m.get(q, d)).max() < 1e-4, (n['name'], q)
    old = [c['name'] for c in G['animations']]; made = {}
    def put(i):
        if i in made: return made[i]
        while len(blob) % 4: blob.append(0)
        d = data(S, sb, i); a = {k: v for k, v in S['accessors'][i].items() if k not in ('bufferView', 'byteOffset')}; G['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(d)}); blob.extend(d); G['accessors'].append({**a, 'bufferView': len(G['bufferViews']) - 1}); made[i] = len(G['accessors']) - 1; return made[i]
    G['animations'] = [{'name': c['name'], 'samplers': [{**s, 'input': put(s['input']), 'output': put(s['output'])} for s in c['samplers']], 'channels': [{**h, 'target': {**h['target'], 'node': at[S['nodes'][h['target']['node']]['name']]}} for h in c['channels']]} for c in S['animations']]
    while len(blob) % 4: blob.append(0)
    G['buffers'][0]['byteLength'] = len(blob); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(path, old, '->', [c['name'] for c in G['animations']])
