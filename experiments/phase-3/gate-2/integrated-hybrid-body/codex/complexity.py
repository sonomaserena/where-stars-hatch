"""Read both GLBs directly and compare the normalized sculpt, corner UVs and PBR maps."""
import hashlib, io, json, struct, os
from pathlib import Path
import numpy as np
from PIL import Image
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
def load(path):
    with path.open('rb') as f:
        f.read(12)
        n,_=struct.unpack('<II',f.read(8)); doc=json.loads(f.read(n))
        f.read(8); blob=f.read()
    def view(i):
        b=doc['bufferViews'][i]
        start=b.get('byteOffset',0)
        return memoryview(blob)[start:start+b['byteLength']]
    def acc(i):
        a=doc['accessors'][i]
        dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        return np.frombuffer(view(a['bufferView']),dtype=dtype,count=a['count']*k,offset=a.get('byteOffset',0)).reshape(-1,k)
    prim=doc['meshes'][0]['primitives'][0]
    images={}
    pbr=doc['materials'][prim['material']]['pbrMetallicRoughness']
    for tag,field in [('color',pbr['baseColorTexture']),('roughMetal',pbr['metallicRoughnessTexture']),('normal',doc['materials'][prim['material']]['normalTexture'])]:
        image=doc['images'][doc['textures'][field['index']]['source']]
        raw=view(image['bufferView'])
        images[tag]=(hashlib.sha256(raw).hexdigest(),np.array(Image.open(io.BytesIO(raw)).convert('RGB')))
    return doc,acc,prim,images
src,sa,sp,si=load(Path(os.environ['P3_SCRATCH'])/'textured.glb')
d,a,p,imgs=load(out/'hybrid-body.glb')
source=sa(sp['attributes']['POSITION']).astype(float)
source[:,1]-=source[:,1].min()
source*=1.7/np.ptp(source[:,1])
xyz=a(p['attributes']['POSITION'])
from scipy.spatial import cKDTree
unique=np.unique(source,axis=0)
ds,source_id=cKDTree(unique).query(source)
dist,idx=cKDTree(unique).query(xyz)
assert len(np.unique(idx))==len(unique)
def corners(docprim,access,ids):
    faces=access(docprim['indices']).reshape(-1,3)
    position_ids=ids[faces]
    # Ordered cyclic rotation retains winding, then stable sort by triangles.
    perm=(np.argmin(position_ids,axis=1)[:,None]+np.arange(3)[None,:])%3
    vert=np.take_along_axis(faces,perm,axis=1)
    ids_sorted=ids[vert]
    order=np.lexsort(ids_sorted.T)
    uv=access(docprim['attributes']['TEXCOORD_0'])
    return ids_sorted[order],uv[vert[order]]
a_tri,a_uv=corners(sp,sa,source_id)
b_tri,b_uv=corners(p,a,idx)
assert np.array_equal(a_tri,b_tri)
weights=a(p['attributes']['WEIGHTS_0'])
print('GEOMETRY',len(xyz),len(unique),len(a_tri),dist.max()*1000,'max UV abs',abs(a_uv-b_uv).max())
print('COMPONENTS',len(d['meshes']),len(d['meshes'][0]['primitives']),len(d['materials']),len(d['skins'][0]['joints']),len(p['targets']),int((weights>0).sum(1).max()),'weight sum error',abs(weights.sum(1)-1).max())
for k,(h,im) in imgs.items():
    s=si[k][1]
    print('MAP',k,list(im.shape),h==si[k][0],'pixel max RGB',np.abs(im.astype('int16')-s).max((0,1)).tolist())
for clip in d['animations']:
    times=[a(s['input']) for s in clip['samplers']]
    print('CLIP',clip['name'],len(clip['channels']),float(min(t.min() for t in times)),float(max(t.max() for t in times)),sum(c['target']['path']=='weights' for c in clip['channels']))
