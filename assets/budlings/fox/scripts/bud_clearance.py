# Counts the wing-bud vertices that lie inside the felt, for each posed body: a point is inside when a ray
# from it crosses the surface an odd number of times. The buds come from a preview.mjs GLB (meshes named
# bud*), the bodies from pose_check.py.
#   python3 bud_clearance.py <preview.glb> <posed.glb> [<posed.glb> ...]
import sys, json, struct, numpy as np
def meshes(f):
    b=open(f,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bn=b[20+jl+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]
        dt={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]; k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
        return np.frombuffer(bn[v['byteOffset']:v['byteOffset']+v['byteLength']],dtype=dt)[:a['count']*k].reshape(a['count'],k)
    out={}
    for n in j['nodes']:
        if 'mesh' in n: p=j['meshes'][n['mesh']]['primitives'][0]; out[n.get('name', 'mesh%d' % n['mesh'])]=(acc(p['attributes']['POSITION']), acc(p['indices']).reshape(-1,3))
    return out
def inside(pts, P, I):
    T=P[I.astype(int)]; A,B,C=T[:,0],T[:,1],T[:,2]; e1=B-A; e2=C-A; d=np.array([0.31,0.87,0.38]); d/=np.linalg.norm(d)
    h=np.cross(d,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-12; inv=np.where(ok,1/np.where(ok,det,1),0)
    res=np.zeros(len(pts),bool)
    for k,o in enumerate(pts):
        s=o-A; u=(s*h).sum(1)*inv; q=np.cross(s,e1); w=(q@d)*inv; t=(q*e2).sum(1)*inv
        hit=ok&(u>=0)&(u<=1)&(w>=0)&(u+w<=1)&(t>1e-7); res[k]=hit.sum()%2==1
    return res
preview=meshes(sys.argv[1]); buds=np.vstack([preview[n][0] for n in preview if n.startswith('bud')])
for f in sys.argv[2:]:
    P,I=list(meshes(f).values())[0]
    r=inside(buds,P,I); print('%-16s bud vertices inside the felt: %d of %d' % (f.split('/')[-1], r.sum(), len(buds)), (buds[r].min(0).round(2).tolist(), buds[r].max(0).round(2).tolist()) if r.any() else '')
