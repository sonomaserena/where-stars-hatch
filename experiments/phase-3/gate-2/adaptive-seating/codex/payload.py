"""Check that both GLBs retain the baseline mesh, weights, morph deltas and embedded maps."""
from pathlib import Path
import json,hashlib,struct,sys
import numpy as np
def inspect(path):
    with path.open('rb') as f:
        f.read(12);size,_=struct.unpack('<II',f.read(8));doc=json.loads(f.read(size))
        f.read(8);raw=f.read()
    def view(i):
        v=doc['bufferViews'][i];start=v.get('byteOffset',0);return raw[start:start+v['byteLength']]
    def accessor(i):
        a=doc['accessors'][i]
        h=hashlib.sha256()
        for k in ('componentType','count','type','byteOffset','normalized'):h.update(str(a.get(k)).encode())
        if 'bufferView' in a:h.update(view(a['bufferView']))
        if 'sparse' in a:
            s=a['sparse']
            for k in ('indices','values'):h.update(view(s[k]['bufferView']))
        return h.hexdigest()
    p=doc['meshes'][0]['primitives'][0]
    geometry={k:accessor(i) for k,i in p['attributes'].items()}
    geometry['triangles']=accessor(p['indices'])
    for i,t in enumerate(p['targets']):geometry[f'morph{i}']=accessor(t['POSITION'])
    geometry['inverse_bind']=accessor(doc['skins'][0]['inverseBindMatrices'])
    textures=[hashlib.sha256(view(im['bufferView'])).hexdigest() for im in doc['images']]
    clips={}
    for a in doc['animations']:
        times=[np.frombuffer(view(doc['accessors'][s['input']]['bufferView']),dtype='<f4') for s in a['samplers']]
        clips[a['name']]={'channels':len(a['channels']),'weights':sum(c['target']['path']=='weights' for c in a['channels']),'start_s':float(min(t.min() for t in times)),'end_s':float(max(t.max() for t in times))}
    return geometry,sorted(textures),clips
baseline=Path(sys.argv[1]);root=Path(sys.argv[2])
reference,textures,_=inspect(baseline)
for name in ('sequence.glb','segments.glb'):
    current,t,clips=inspect(root/name)
    assert current==reference and t==textures
    assert all(c['weights']==1 for c in clips.values())
    print(name, 'baseline geometry, bind, morph and image payloads match',list(current),clips)
