"""Adds movements to a rigged or finished file by name, beside the ones it has. A clip with the same name is replaced; every other byte stays as it was.
Called by gardener_garden.py with {clip: {(bone, 'rotation' or 'translation'): (seconds, values)}}"""
import json, struct; import numpy as np
RIG = 'assets/gardener/rigged/CH-17-gardener-rigged-r01.glb', 'assets/gardener/rigged/CH-17-gardener-rigged-r02.glb'; FELT = 'experiments/felt-gardener/gardener.glb'; PROPS = 'experiments/felt-gardener/gardener-props.json'
def read(p): b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def add(src, dst, made):
    G, blob = read(src); at = {G['nodes'][i]['name']: i for s in G['skins'] for i in s['joints']}; blob = trim(G, blob, made); saved = {}
    for (bone, path), (_, q) in next(iter(made.values())).items(): assert len(q[0]) == (4 if path == 'rotation' else 3) and bone in at, bone
    def put(a, kind):
        a = np.ascontiguousarray(a, '<f4'); key = (kind, a.tobytes())
        if key in saved: return saved[key]
        while len(blob) % 4: blob.append(0)
        G['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes}); blob.extend(key[1]); q = {'bufferView': len(G['bufferViews']) - 1, 'componentType': 5126, 'count': len(a), 'type': kind}
        if kind == 'SCALAR': q |= {'min': [float(a.min())], 'max': [float(a.max())]}
        G['accessors'].append(q); saved[key] = len(G['accessors']) - 1; return saved[key]
    for name, ch in made.items():
        A = {'name': name, 'samplers': [], 'channels': []}
        for (bone, path), (t, q) in ch.items(): A['samplers'].append({'input': put(t, 'SCALAR'), 'output': put(q, 'VEC4' if path == 'rotation' else 'VEC3'), 'interpolation': 'LINEAR'}); A['channels'].append({'sampler': len(A['samplers']) - 1, 'target': {'node': at[bone], 'path': path}})
        old = [i for i, c in enumerate(G['animations']) if c['name'] == name]
        if old: G['animations'][old[0]] = A
        else: G['animations'].append(A)
    while len(blob) % 4: blob.append(0)
    G['buffers'][0]['byteLength'] = len(blob); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(dst, len(blob) // 1024, 'KB', [c['name'] for c in G['animations']])
def trim(G, blob, made):          # leave behind the numbers of the clips being replaced, when they sit at the end of the file or nothing else uses them
    kept = [c for c in G['animations'] if c['name'] not in made]; G['animations'] = [c for c in G['animations']]; used = {s[k] for c in kept for s in c['samplers'] for k in ('input', 'output')}
    for m in G['meshes']:
        for p in m['primitives']: used |= {*p['attributes'].values(), p.get('indices', -1), *(i for t in p.get('targets', []) for i in t.values())}
    used |= {s['inverseBindMatrices'] for s in G['skins']}; gone = {s[k] for c in G['animations'] if c['name'] in made for s in c['samplers'] for k in ('input', 'output')} - used
    views = {G['accessors'][i]['bufferView'] for i in gone} - {a.get('bufferView') for i, a in enumerate(G['accessors']) if i not in gone}; out = bytearray(); ids = [i for i in range(len(G['accessors'])) if i not in gone]; vid = [i for i in range(len(G['bufferViews'])) if i not in views]
    for i in vid:
        v = G['bufferViews'][i]; o = v.get('byteOffset', 0)
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); out += blob[o:o + v['byteLength']]
    ma, mv = {i: n for n, i in enumerate(ids)}, {i: n for n, i in enumerate(vid)}; G['accessors'] = [G['accessors'][i] for i in ids]; G['bufferViews'] = [G['bufferViews'][i] for i in vid]
    for a in G['accessors']:
        if 'bufferView' in a: a['bufferView'] = mv[a['bufferView']]
    for m in G['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: ma[i] for k, i in p['attributes'].items()}
            if 'indices' in p: p['indices'] = ma[p['indices']]
            if 'targets' in p: p['targets'] = [{k: ma[i] for k, i in t.items()} for t in p['targets']]
            for e in p.get('extensions', {}).values():
                if 'bufferView' in e: e['bufferView'] = mv[e['bufferView']]
    for s in G['skins']: s['inverseBindMatrices'] = ma[s['inverseBindMatrices']]
    for im in G.get('images', []):
        if 'bufferView' in im: im['bufferView'] = mv[im['bufferView']]
    for c in kept:
        for s in c['samplers']: s['input'], s['output'] = ma[s['input']], ma[s['output']]
    return out
def write(made, r, props):
    for p in (RIG[0], FELT):          # the same bones, resting in the same places
        G, _ = read(p); at = {G['nodes'][i]['name']: G['nodes'][i] for s in G['skins'] for i in s['joints']}      # bones only: a finished file also has a mesh called Head
        for b in r.names:
            if b in at: assert np.abs(np.array(at[b].get('translation', [0, 0, 0])) - r.T[b]).max() < 2e-3, b
    add(*RIG, made); add(FELT, FELT, made); json.dump(props, open(PROPS, 'w'), separators=(',', ':')); print(PROPS)
