"""Run with standalone Python, numpy and scipy; cwd holds verified diagnostic GLBs."""
import struct, json
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
from io import BytesIO

def read(name):
    with open(name+'.glb','rb') as f:
        f.read(12)
        n,_ = struct.unpack('<II',f.read(8))
        j = json.loads(f.read(n))
        f.read(8)
        data = f.read()
    def buf(i):
        v=j['bufferViews'][i]
        start=v.get('byteOffset',0)
        return data[start:start+v['byteLength']]
    def accessor(i):
        a=j['accessors'][i]
        width={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
        dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
        return np.frombuffer(buf(a['bufferView']),dtype,count=a['count']*width,offset=a.get('byteOffset',0)).reshape(-1,width)
    print(name,'primitives', [len(m['primitives']) for m in j['meshes']], 'skins/actions',len(j.get('skins',[])),len(j.get('animations',[])))
    print('images',[(im['mimeType'],Image.open(BytesIO(buf(im['bufferView']))).size) for im in j.get('images',[])])
    p=j['meshes'][0]['primitives'][0]
    v=accessor(p['attributes']['POSITION'])
    normals=accessor(p['attributes']['NORMAL'])
    f=accessor(p['indices']).reshape(-1,3)
    pos,inv=np.unique(v,axis=0,return_inverse=True)
    tri=inv[f]
    raw=np.sort(f[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1)
    directed=tri[:,[0,1,1,2,2,0]].reshape(-1,2)
    edges,emap,counts=np.unique(np.sort(directed,axis=1),axis=0,return_counts=True,return_inverse=True)
    if 'TEXCOORD_0' in p['attributes']:
        uv=accessor(p['attributes']['TEXCOORD_0'])
        uv_indices=np.unique(uv,axis=0,return_inverse=True)[1]
        corner=uv_indices[f][:,[0,1,1,2,2,0]].reshape(-1,2)
        flip=directed[:,0]>directed[:,1]
        corner[flip]=corner[flip,::-1]
        order=np.argsort(emap,kind='stable')
        assert np.all(counts==2)
        print('welded edges with differing endpoint UVs',np.any(corner[order][::2]!=corner[order][1::2],axis=1).sum())
    winding=np.bincount(emap,weights=np.where(directed[:,0]<directed[:,1],1,-1))
    g=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(pos),len(pos)))
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    print('records welded edges triangles',len(v),len(pos),len(edges),len(tri),'components',connected_components(g,directed=False)[0])
    print('raw single edges',sum(np.unique(raw,axis=0,return_counts=True)[1]==1),'welded boundary/multi/winding',sum(counts==1),sum(counts>2),sum(winding!=0),'duplicate faces',len(tri)-len(np.unique(np.sort(tri,axis=1),axis=0)),'zero area',sum(np.linalg.norm(n,axis=1)==0),'normal length range',np.linalg.norm(normals,axis=1).min(),np.linalg.norm(normals,axis=1).max(),'nonpositive dot corners',sum(np.einsum('ij,ikj->ik',n,normals[f]).ravel()<=0))
    canon=np.sort(tri,axis=1)
    canon=canon[np.lexsort(canon.T)]
    return pos,canon,edges,tri

p,f,e,t=read('untextured')
p2,f2,_,_=read('textured')
print('identical positions/faces',np.array_equal(p,p2),np.array_equal(f,f2))
p=p.astype(float)
p[:,1]-=p[:,1].min()
p*=1.7/np.ptp(p[:,1])
print('normalized bounds',p.min(axis=0),p.max(axis=0))
mid=p[e].mean(axis=1)
length=np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)
val=np.bincount(e.ravel(),minlength=len(p))
# glTF x, height, anterior. Approximate windows, both sides pooled.
for name,box in {'shoulder':(.16,.28,.86,.98,-.15,.12),'elbow':(.28,.39,.76,.86,-.15,.14),'wrist':(.35,.46,.66,.75,-.12,.16),'hip':(.1,.24,.49,.66,-.24,.24),'knee':(.08,.24,.26,.35,-.20,.20),'ankle':(.1,.25,.12,.19,-.20,.20),'neck':(0,.15,1.06,1.13,-.15,.15),'eye':(.065,.20,1.36,1.49,.17,.4),'mouth':(0,.10,1.22,1.32,.17,.4)}.items():
    def mask(x):
        a,h,z=x.T
        return (abs(a)>=box[0])&(abs(a)<=box[1])&(h>=box[2])&(h<=box[3])&(z>=box[4])&(z<=box[5])
    ed=length[mask(mid)]
    print(name,len(ed),'edge mm p50/p95',np.round(np.percentile(ed,[50,95])*1000,2),'non-six-valent pct',round(100*np.mean(val[mask(p)]!=6),1))
# Front-view rest clearance from nearest-triangle cross-sections.
for h in (.62,.68,.74):
    tri=p[t]; lo=tri[:,:,1].min(1); hi=tri[:,:,1].max(1)
    cut=tri[(lo<h)&(hi>h)]
    segments=[]
    for row in cut:
        xs=[]
        for a,b in zip(row,np.roll(row,-1,axis=0)):
            if (a[1]<h)!=(b[1]<h):
                xs.append(a[0]+(b[0]-a[0])*(h-a[1])/(b[1]-a[1]))
        if len(xs)==2: segments.append(sorted(xs))
    ranges=[]
    for a,b in sorted(segments):
        if ranges and a<=ranges[-1][1]+1e-7: ranges[-1][1]=max(ranges[-1][1],b)
        else: ranges.append([a,b])
    print('front slice',h,np.round(ranges,4).tolist())
