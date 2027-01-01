"""Step 1. The untouched Meshy sculpt, brought to the family's measure: one unit is half his head's width with its tufts at 1.13 (as the Hatchling's file), floor y=0, he faces +z, his own left is +x."""
import numpy as np,trimesh,lzma,io,os
from scipy.sparse import coo_matrix,diags
H=os.path.dirname(os.path.abspath(__file__)); K=1.69; X0=.045; ZC=.45; V=lambda *a:np.array(a,float)
def load():
    m=trimesh.load(io.BytesIO(lzma.open(H+'/../../assets/fox-budling/meshy/01a2d195-9fbd/model.glb.xz').read()),file_type='glb',force='mesh',process=False)
    t=trimesh.Trimesh(m.vertices,m.faces,process=False); t.merge_vertices(digits_vertex=5); v=np.array(t.vertices); v[:,1]-=v[:,1].min(); return v*K-[X0,0,ZC],np.array(t.faces)
def lap(f,n):
    i=np.r_[f[:,0],f[:,1],f[:,2],f[:,1],f[:,2],f[:,0]]; j=np.r_[f[:,1],f[:,2],f[:,0],f[:,0],f[:,1],f[:,2]]; A=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def taubin(v,L,k=12,l=.55,m=-.57):
    for _ in range(k): v=v+l*(L@v-v); v=v+m*(L@v-v)
    return v
def normals(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); n=np.zeros_like(v)
    for k in range(3): np.add.at(n,f[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12),fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
if __name__=='__main__':
    v,f=load(); t=trimesh.Trimesh(v,f,process=False); print(len(v),v.min(0).round(3),v.max(0).round(3),'closed',t.is_watertight,'bodies',t.body_count); t.export(H+'/work/whole.ply')
