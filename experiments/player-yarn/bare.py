"""The player without the buns, for the styles in hair.py. From the repository root: python3 experiments/player-yarn/bare.py
Reads the accepted assets/residents/player.glb and its skin, and writes player-bare.glb and player-bare-skin.bin beside them. Everything
kept is copied byte for byte, except the loose wool, which is packed again without the fibres that lay in the buns or on the old skin."""
import json, struct, subprocess, tempfile
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; A = HERE.parents[1] / 'assets/residents'
def read(p): r = Path(p).read_bytes(); n = struct.unpack('<I', r[12:16])[0]; return json.loads(r[20:20 + n]), r[28 + n:]
G, B = read(A / 'player.glb')
with tempfile.TemporaryDirectory() as d: subprocess.run(['node', HERE / 'loose.mjs', A / 'player.glb', A / 'player-skin.bin', d + '/l.glb'], check=True); L, LB = read(d + '/l.glb')
part = lambda B, v: B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
views = [dict(v, data=part(B, v)) for v in G['bufferViews']]; name = lambda p: G['materials'][p['material']]['name']
for m in G['meshes']:
    m['primitives'] = [p for p in m['primitives'] if name(p) != 'Hair yarn']
    if m['name'] == 'Loose wool':
        p, q = m['primitives'][0], L['meshes'][0]['primitives'][0]; e = q['extensions']['KHR_draco_mesh_compression']; v = L['bufferViews'][e['bufferView']]; views.append({'data': part(LB, v)})
        new = lambda i: (G['accessors'].append(L['accessors'][i]), len(G['accessors']) - 1)[1]
        p.update(indices=new(q['indices']), attributes={k: new(i) for k, i in q['attributes'].items()}, extensions={'KHR_draco_mesh_compression': {**e, 'bufferView': len(views) - 1}})
for m in G['materials']:          # the old skin is never drawn, only its bones are read. So the head's three pictures can go
    if m['name'] == 'Skin felt':
        m.pop('normalTexture', 0); m.pop('occlusionTexture', 0); m['pbrMetallicRoughness'].pop('baseColorTexture', 0)
def tidy(rows, refs):
    """Drops what nothing points at any more, and renumbers the rest. refs: every (dict, key) that holds an index into rows."""
    used = sorted({d[k] for d, k in refs}); to = {o: i for i, o in enumerate(used)}
    for d, k in refs: d[k] = to[d[k]]
    return [rows[i] for i in used]
prims = [p for m in G['meshes'] for p in m['primitives']]; mats = {id(p): p for p in prims}
G['materials'] = tidy(G['materials'], [(p, 'material') for p in prims])
G['textures'] = tidy(G['textures'], [(t, 'index') for m in G['materials'] for t in (m['pbrMetallicRoughness'].get('baseColorTexture'), m.get('normalTexture'), m.get('occlusionTexture')) if t])
src = lambda t: (t, 'source') if 'source' in t else (t['extensions']['EXT_texture_webp'], 'source'); G['images'] = tidy(G['images'], [src(t) for t in G['textures']])
G['accessors'] = tidy(G['accessors'], [(p, 'indices') for p in prims if 'indices' in p] + [(p['attributes'], k) for p in prims for k in p['attributes']] + [(t, k) for p in prims for t in p.get('targets', []) for k in t] + [(s, 'inverseBindMatrices') for s in G['skins']] + [(s, k) for a in G['animations'] for s in a['samplers'] for k in ('input', 'output')])
G['bufferViews'] = tidy(views, [(a, 'bufferView') for a in G['accessors'] if 'bufferView' in a] + [(a['sparse'][k], 'bufferView') for a in G['accessors'] if 'sparse' in a for k in ('indices', 'values')] + [(i, 'bufferView') for i in G['images']] + [(p['extensions']['KHR_draco_mesh_compression'], 'bufferView') for p in prims if 'KHR_draco_mesh_compression' in p.get('extensions', {})])
blob = bytearray()
for v in G['bufferViews']: blob += b'\0' * (-len(blob) % 4); d = v.pop('data'); v.update(buffer=0, byteOffset=len(blob), byteLength=len(d)); blob += d
blob += b'\0' * (-len(blob) % 4); G['buffers'] = [{'byteLength': len(blob)}]; js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
(A / 'player-bare.glb').write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
# the skin: the same points, colours and bones, with nothing left to pull out, and a narrow parting over the crown for the puffs to show
import sys, trimesh; sys.path.insert(0, str(HERE)); import fit
d = fit.fit(fit.SOURCE); m = trimesh.Trimesh(d['points'], d['faces'], process=False); C = np.array([0, 1.42, 0]); T = np.radians(np.linspace(38, 228, 42)); X = np.array([-.019, -.006, .006, .019])
q = np.stack([np.tile(X * 2.6, (42, 1)), np.repeat(np.sin(T)[:, None], 4, 1), np.repeat(np.cos(T)[:, None], 4, 1)], -1).reshape(-1, 3); q /= np.linalg.norm(q, axis=1)[:, None]; hit, i, _ = m.ray.intersects_location(np.tile(C, (168, 1)), q, multiple_hits=False); at_ = np.empty_like(q); at_[i] = hit; at_ += q * .004
k = (np.arange(41)[:, None] * 4 + np.arange(3)).ravel(); tri = np.vstack([np.c_[k, k + 1, k + 4], np.c_[k + 1, k + 5, k + 4]]); n0 = np.cross(at_[tri[0, 1]] - at_[tri[0, 0]], at_[tri[0, 2]] - at_[tri[0, 0]]) @ q[tri[0, 0]]; tri = tri if n0 > 0 else tri[:, ::-1]
r = (A / 'player-skin.bin').read_bytes(); n = struct.unpack('<I', r[:4])[0]; h = json.loads(r[4:4 + n]); old = lambda k, t: np.frombuffer(r, t, h['parts'][k][1], 4 + n + h['parts'][k][0])
pos, col, was = old('pos', '<f4'), old('col', 'u1'), len(old('pos', '<f4')) // 3; bone = [b['name'] for b in h['bones']].index('Head'); plain = np.median(col.reshape(-1, 4), 0).astype('u1')
# the buns' own shadow was baked along the brow, where it shows as a smudge once they're gone
at0 = pos.reshape(-1, 3); col = col.reshape(-1, 4).copy(); edge = (at0[:, 1] > 1.47) | ((np.abs(at0[:, 0]) > .30) & (at0[:, 1] > 1.40)); ear = (np.abs(at0[:, 0]) > .33) & (at0[:, 1] > 1.2) & (at0[:, 1] <= 1.40)
for where, k in ((edge, .95), (ear, .84)): col[where] = np.maximum(col[where], (plain * k).astype('u1'))
col = col.ravel(); new = {'pos': np.r_[pos, at_.astype('<f4').ravel()], 'nor': np.r_[old('nor', '<f4'), q.astype('<f4').ravel()], 'col': np.r_[col, np.tile(plain, 168)], 'jnt': np.r_[old('jnt', 'u1'), np.full(672, bone, 'u1')], 'wgt': np.r_[old('wgt', 'u1'), np.tile(np.array([255, 0, 0, 0], 'u1'), 168)], 'idx': np.r_[old('idx', '<u2'), (tri + was).astype('<u2').ravel()], 'bald': np.zeros(0, 'u1')}
body = bytearray()
for k_, a in new.items(): h['parts'][k_] = [len(body), len(a)]; body += a.tobytes(); body += b'\0' * (-len(body) % 4)
js = json.dumps(h, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
(A / 'player-bare-skin.bin').write_bytes(struct.pack('<I', len(js)) + js + body)
print('player-bare.glb', (A / 'player-bare.glb').stat().st_size, 'player-bare-skin.bin', (A / 'player-bare-skin.bin').stat().st_size)
