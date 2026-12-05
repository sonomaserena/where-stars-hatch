"""P3-04B: add the sampled Jog clip to a copy of the frozen doll GLB.

Usage: python3 -I splice_jog.py <frozen h-doll.glb> <jog-sampled.json> <output.glb>

Everything already in the frozen file stays byte for byte where it was: the new samples are appended to the end
of the binary chunk, and the new accessors, buffer views and the "Jog" animation are appended to the end of their
lists, so no existing index changes. The only other JSON change is the binary buffer's length. The script checks
this by stripping the additions back out and comparing with the frozen JSON, and checks that the frozen binary
is an exact prefix of the new one. It never overwrites a file.
"""
import hashlib, json, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glb_clip

FROZEN_SHA = 'bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5'
FPS = 24.0


def main(src, sampled, dst):
    raw, js, gltf, binary = glb_clip.read(src)
    if hashlib.sha256(raw).hexdigest() != FROZEN_SHA: sys.exit('input is not the frozen doll')
    if json.dumps(gltf, separators=(',', ':')).encode() != js.rstrip(b' '): sys.exit('frozen JSON does not round-trip')
    s = json.load(open(sampled))
    assert s['clip'] == 'Jog'
    n0 = {k: len(gltf[k]) for k in ('accessors', 'bufferViews', 'animations')}
    names = {n['name']: i for i, n in enumerate(gltf['nodes'])}
    body = bytearray(binary)
    assert len(body) % 4 == 0

    def add(values, kind, minmax=False):
        flat = [x for v in values for x in (v if isinstance(v, (list, tuple)) else [v])]
        data = struct.pack('<%df' % len(flat), *flat)
        gltf['bufferViews'].append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(body)})
        body.extend(data + b'\0' * (-len(data) % 4))
        acc = {'bufferView': len(gltf['bufferViews']) - 1, 'componentType': 5126,
               'count': len(flat) // glb_clip.COMP[kind], 'type': kind}
        if minmax: acc['min'], acc['max'] = [min(flat)], [max(flat)]
        gltf['accessors'].append(acc)
        return len(gltf['accessors']) - 1

    times = add([f / FPS for f in s['frames']], 'SCALAR', minmax=True)
    anim = {'channels': [], 'name': 'Jog', 'samplers': []}
    def channel(node, path, output):
        anim['samplers'].append({'input': times, 'interpolation': 'LINEAR', 'output': output})
        anim['channels'].append({'sampler': len(anim['samplers']) - 1, 'target': {'node': node, 'path': path}})
    for bone, d in s['bones'].items():
        channel(names[bone], 'translation', add(d['t'], 'VEC3'))
        channel(names[bone], 'rotation', add(d['r'], 'VEC4'))
        channel(names[bone], 'scale', add(d['s'], 'VEC3'))
    for mesh, w in s['weights'].items():
        channel(names[mesh], 'weights', add([x for row in w for x in row], 'SCALAR'))
    gltf['animations'].append(anim)
    gltf['buffers'][0]['byteLength'] = len(body)

    # the check: strip the additions and the frozen JSON comes back exactly; the frozen binary is a prefix
    check = json.loads(json.dumps(gltf))
    for k, n in n0.items(): del check[k][n:]
    check['buffers'][0]['byteLength'] = len(binary)
    assert json.dumps(check, separators=(',', ':')).encode() == js.rstrip(b' '), 'frozen JSON changed'
    assert bytes(body[:len(binary)]) == binary, 'frozen binary changed'

    out_js = json.dumps(gltf, separators=(',', ':')).encode()
    out_js += b' ' * (-len(out_js) % 4)
    total = 12 + 8 + len(out_js) + 8 + len(body)
    out = (struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(out_js), 0x4E4F534A) + out_js
           + struct.pack('<II', len(body), 0x004E4942) + bytes(body))
    open(dst, 'xb').write(out)
    print('ADDED Jog: %d channels, %d samples, %d bytes of animation data' % (len(anim['channels']), len(s['frames']), len(body) - len(binary)))
    print('UNCHANGED frozen JSON (bar buffer length) and frozen binary prefix: True')
    print('%s: %d bytes, sha256 %s' % (dst, len(out), hashlib.sha256(out).hexdigest()))


if __name__ == '__main__':
    main(*sys.argv[1:4])
