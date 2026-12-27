"""Puts the movements from the rigged file into the finished felt, so a changed pose doesn't need the wool made again. Bones must be the same.
  python3 experiments/felt-juniper/clips.py RIGGED.glb IN.glb OUT.glb"""
import json, struct, sys
def load(p): r = open(p, 'rb').read(); n = struct.unpack('<I', r[12:16])[0]; return json.loads(r[20:20 + n]), bytearray(r[28 + n:])
(R, rb), (G, gb) = load(sys.argv[1]), load(sys.argv[2]); at = {n.get('name'): i for i, n in enumerate(G['nodes'])}; size = {'SCALAR': 4, 'VEC3': 12, 'VEC4': 16}; G['animations'] = []
for a, b in ((n, G['nodes'][at[n['name']]]) for n in R['nodes'] if n['name'] in {R['nodes'][j]['name'] for j in R['skins'][0]['joints']}): assert all(abs(x - y) < 1e-5 for k in ('translation', 'rotation') for x, y in zip(a[k], b[k])), 'the bones have changed, so make the wool again: ' + a['name']
def copy(i):
    a = dict(R['accessors'][i]); v = R['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.pop('byteOffset', 0); gb.extend(b'\0' * (-len(gb) % 4)); n = a['count'] * size[a['type']]; G['bufferViews'].append({'buffer': 0, 'byteOffset': len(gb), 'byteLength': n}); gb.extend(rb[o:o + n]); a['bufferView'] = len(G['bufferViews']) - 1; G['accessors'].append(a); return len(G['accessors']) - 1
for q in R['animations']: G['animations'].append({'name': q['name'], 'samplers': [{**s, 'input': copy(s['input']), 'output': copy(s['output'])} for s in q['samplers']], 'channels': [{**c, 'target': {**c['target'], 'node': at[R['nodes'][c['target']['node']]['name']]}} for c in q['channels']]})
gb.extend(b'\0' * (-len(gb) % 4)); G['buffers'][0]['byteLength'] = len(gb); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(sys.argv[3], 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(gb)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(gb), 0x004E4942) + gb); print('clips', [q['name'] for q in G['animations']])
