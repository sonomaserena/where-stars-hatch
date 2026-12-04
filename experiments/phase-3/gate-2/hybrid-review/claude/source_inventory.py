"""Independent read-only inventory of the pinned Meshy source GLBs: records, welded positions, edges, boundaries, winding, components, images. Writes nothing."""
import sys, json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); assert b[:4]==b'glTF'
    jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); o=20+jl
    bl=struct.unpack('<I',b[o:o+4])[0]; bin_=b[o+8:o+8+bl]; return j,bin_
def acc(j,bin_,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt=np.dtype(CT[a['componentType']]); n=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); stride=bv.get('byteStride',0) or dt.itemsize*n
    raw=np.frombuffer(bin_,dtype=np.uint8,count=stride*(a['count']-1)+dt.itemsize*n,offset=off)
    return np.lib.stride_tricks.as_strided(raw.view(dt) if stride==dt.itemsize*n else raw, shape=(a['count'],n)) if stride==dt.itemsize*n else np.array([np.frombuffer(bin_,dt,n,off+k*stride) for k in range(a['count'])])
for p in sys.argv[1:]:
    j,bn=load(p)
    print('==',p,'meshes',len(j['meshes']),'prims',sum(len(m['primitives']) for m in j['meshes']),'skins',len(j.get('skins',[])),'anims',len(j.get('animations',[])),'materials',len(j.get('materials',[])),'images',len(j.get('images',[])))
    for m in j['meshes']:
        for pr in m['primitives']:
            P=acc(j,bn,pr['attributes']['POSITION']).astype(np.float64); I=acc(j,bn,pr['indices']).reshape(-1,3).astype(np.int64)
            print(' records',len(P),'tris',len(I),'attrs',sorted(pr['attributes']))
            u,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.ravel(); T=inv[I]
            print(' distinct positions',len(u))
            deg=(T[:,0]==T[:,1])|(T[:,1]==T[:,2])|(T[:,0]==T[:,2]); print(' degenerate (welded)',int(deg.sum()))
            E=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),axis=1)
            ue,c=np.unique(E,axis=0,return_counts=True)
            print(' physical edges',len(ue),'boundary',int((c==1).sum()),'nonmanifold(>2)',int((c>2).sum()))
            # directed edge consistency
            D=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); ud,dc=np.unique(D,axis=0,return_counts=True); print(' repeated directed edges (winding conflicts)',int((dc>1).sum()))
            st=np.sort(T,axis=1); us,sc=np.unique(st,axis=0,return_counts=True); print(' duplicate faces',int((sc>1).sum()))
            # components
            n=len(u); parent=np.arange(n)
            def f(x):
                while parent[x]!=x: parent[x]=parent[parent[x]]; x=parent[x]
                return x
            for a,b2 in ue:
                ra,rb=f(a),f(b2)
                if ra!=rb: parent[ra]=rb
            print(' components',len({f(x) for x in range(n)}))
            mn,mx=u.min(0),u.max(0); print(' bbox',np.round(mn,4),np.round(mx,4))
    for im in j.get('images',[]):
        bv=j['bufferViews'][im['bufferView']]; d=bn[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
        if d[:8]==b'\x89PNG\r\n\x1a\n': w,h=struct.unpack('>II',d[16:24]); print(' image png',w,h,len(d))
        else: print(' image',im.get('mimeType'),len(d))
