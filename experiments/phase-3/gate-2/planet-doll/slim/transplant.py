"""Issue #7: put a slimmer candidate's meshes into a copy of the current doll GLB.

Usage: python3 -I transplant.py <base h-doll-jog.glb> <candidate export.glb> <output.glb>

The candidate export comes from the slimmed Blender master through the recorded export script (h_export.py),
which reproduces the frozen doll byte for byte from the unslimmed master. Only the mesh primitives are taken
from it. Everything else comes from the base: nodes, skin, every clip (including the spliced Jog, which the
exporter would resample), materials and images. Unused data is dropped and the binary repacked, so indices
change, but the script checks that every clip's samples, the skin's bind matrices and every image are
byte-identical to the base, and that the rig and morph target names match. It never overwrites a file.
"""
import hashlib, json, os, struct, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'jog'))
import glb_clip

BASE_SHA = 'dfce9343f318a879f98e94c48d51bafc7f90731b9dbec7ef1a7df65aa20a3277'   # h-doll-jog.glb


def view_bytes(g, b, vi):
    v = g['bufferViews'][vi]; o = v.get('byteOffset', 0)
    return b[o:o + v['byteLength']]


def main(base_path, cand_path, dst):
    raw, _, base, bb = glb_clip.read(base_path)
    if hashlib.sha256(raw).hexdigest() != BASE_SHA: sys.exit('base is not h-doll-jog.glb')
    _, _, cand, cb = glb_clip.read(cand_path)
    # the rig and the mesh layout must match
    assert [n['name'] for n in base['nodes']] == [n['name'] for n in cand['nodes']], 'node names differ'
    assert base['skins'][0]['joints'] == cand['skins'][0]['joints'], 'skin joints differ'
    assert [m.get('name') for m in base['meshes']] == [m.get('name') for m in cand['meshes']], 'meshes differ'
    assert [m.get('extras') for m in base['meshes']] == [m.get('extras') for m in cand['meshes']], 'morph target names differ'
    assert [(n.get('mesh'), n.get('skin')) for n in base['nodes']] == [(n.get('mesh'), n.get('skin')) for n in cand['nodes']]
    bmat = {m['name']: i for i, m in enumerate(base['materials'])}

    # assemble the new file: base JSON with the candidate's primitives, then keep only what is used
    out = json.loads(json.dumps(base))
    srcs = []   # (gltf, binary) per new accessor/bufferView owner
    acc_new, view_new, body = [], [], bytearray()
    view_map = {}
    def take_view(src, sb, vi):
        key = (src, vi)
        if key not in view_map:
            data = view_bytes(src_g[src], sb, vi)
            v = {k: x for k, x in src_g[src]['bufferViews'][vi].items() if k not in ('byteOffset', 'byteLength')}
            v.update(buffer=0, byteOffset=len(body), byteLength=len(data))
            body.extend(data + b'\0' * (-len(data) % 4))
            view_new.append(v); view_map[key] = len(view_new) - 1
        return view_map[key]
    acc_map = {}
    def take_acc(src, sb, ai):
        key = (src, ai)
        if key not in acc_map:
            a = json.loads(json.dumps(src_g[src]['accessors'][ai]))
            # a morph target that moves nothing has no data (all zeros), or only sparse data
            if 'bufferView' in a: a['bufferView'] = take_view(src, sb, a['bufferView'])
            if 'sparse' in a:
                a['sparse']['indices']['bufferView'] = take_view(src, sb, a['sparse']['indices']['bufferView'])
                a['sparse']['values']['bufferView'] = take_view(src, sb, a['sparse']['values']['bufferView'])
            acc_new.append(a); acc_map[key] = len(acc_new) - 1
        return acc_map[key]
    src_g = {'base': base, 'cand': cand}

    for mi, m in enumerate(out['meshes']):
        prims = []
        for p in cand['meshes'][mi]['primitives']:
            q = dict(p)
            q['attributes'] = {k: take_acc('cand', cb, a) for k, a in p['attributes'].items()}
            q['indices'] = take_acc('cand', cb, p['indices'])
            if 'targets' in p: q['targets'] = [{k: take_acc('cand', cb, a) for k, a in t.items()} for t in p['targets']]
            q['material'] = bmat[cand['materials'][p['material']]['name']]
            prims.append(q)
        m['primitives'] = prims
    for s in out['skins']:
        s['inverseBindMatrices'] = take_acc('base', bb, s['inverseBindMatrices'])
    for a in out['animations']:
        for smp in a['samplers']:
            smp['input'] = take_acc('base', bb, smp['input']); smp['output'] = take_acc('base', bb, smp['output'])
    for im in out['images']:
        im['bufferView'] = take_view('base', bb, im['bufferView'])
    out['accessors'], out['bufferViews'] = acc_new, view_new
    out['buffers'][0]['byteLength'] = len(body)

    # checks: clips, bind matrices and images identical in content to the base
    nb = bytes(body)
    for ab, an in zip(base['animations'], out['animations']):
        assert ab['channels'] == an['channels']
        for sb_, sn in zip(ab['samplers'], an['samplers']):
            for k in ('input', 'output'):
                x, y = base['accessors'][sb_[k]], out['accessors'][sn[k]]
                assert {i: j for i, j in x.items() if i != 'bufferView'} == {i: j for i, j in y.items() if i != 'bufferView'}
                assert view_bytes(base, bb, x['bufferView']) == view_bytes(out, nb, y['bufferView'])
    x, y = base['accessors'][base['skins'][0]['inverseBindMatrices']], out['accessors'][out['skins'][0]['inverseBindMatrices']]
    assert view_bytes(base, bb, x['bufferView']) == view_bytes(out, nb, y['bufferView'])
    for ib, io in zip(base['images'], out['images']):
        assert view_bytes(base, bb, ib['bufferView']) == view_bytes(out, nb, io['bufferView'])

    js = json.dumps(out, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(body)
    glb = (struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js
           + struct.pack('<II', len(body), 0x004E4942) + nb)
    open(dst, 'xb').write(glb)
    tris = sum(out['accessors'][p['indices']]['count'] // 3 for m in out['meshes'] for p in m['primitives'])
    print('CHECKED clips, bind matrices and images identical to the base: True')
    print('%s: %d triangles, %d bytes, sha256 %s' % (dst, tris, len(glb), hashlib.sha256(glb).hexdigest()))


if __name__ == '__main__':
    main(*sys.argv[1:4])
