# P3-04B: shared helpers for reading the frozen doll GLB and splicing a clip into a copy of it.
import json, struct

def read(path):
    b = open(path, 'rb').read()
    jlen = struct.unpack('<I', b[12:16])[0]
    js = b[20:20 + jlen]
    gltf = json.loads(js)
    blen = struct.unpack('<I', b[20 + jlen:24 + jlen])[0]
    binary = b[28 + jlen:28 + jlen + blen]
    return b, js, gltf, binary

COMP = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}

def accessor(gltf, binary, i):
    a = gltf['accessors'][i]
    assert a['componentType'] == 5126
    v = gltf['bufferViews'][a['bufferView']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = a['count'] * COMP[a['type']]
    vals = struct.unpack('<%df' % n, binary[off:off + 4 * n])
    c = COMP[a['type']]
    return [vals[k * c:(k + 1) * c] for k in range(a['count'])]

def clip_values(gltf, binary, name, frames, fps=24.0):
    """Evaluate a clip's channels at the given frames (LINEAR and STEP as the exporter writes them)."""
    anim = next(a for a in gltf['animations'] if a['name'] == name)
    out = {}
    for ch in anim['channels']:
        s = anim['samplers'][ch['sampler']]
        times = [t[0] for t in accessor(gltf, binary, s['input'])]
        vals = accessor(gltf, binary, s['output'])
        node, path = ch['target']['node'], ch['target']['path']
        if path == 'weights':
            k = len(vals) // len(times); vals = [tuple(x[0] for x in vals[i * k:(i + 1) * k]) for i in range(len(times))]
        res = []
        for f in frames:
            t = f / fps
            i = max(j for j in range(len(times)) if times[j] <= t + 1e-6)
            if s.get('interpolation') == 'STEP' or i == len(times) - 1 or abs(times[i] - t) < 1e-6:
                res.append(vals[i])
            else:
                u = (t - times[i]) / (times[i + 1] - times[i])
                res.append(tuple(a + (b - a) * u for a, b in zip(vals[i], vals[i + 1])))
        out[(node, path)] = res
    return out
