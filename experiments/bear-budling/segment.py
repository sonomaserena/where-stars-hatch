"""Step 1 of the refined master. Takes the untouched Meshy sculpt, fits it to CH-30's proportions, and finds its pieces by
following the creases. One unit is half his head's width, the floor is y=0, he faces +z, his own left is +x (as the Hatchling's file).
The sculpt came out 4.5% wider than the sheet, so x is eased in by that much. python3 segment.py -> work/parts.npz"""
import numpy as np,trimesh,lzma,io,os
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); SX,SY,SZ,Y0=1.460,1.528,1.528,.952
def load():
    m=trimesh.load(io.BytesIO(lzma.open(H+'/../../assets/bear-budling/meshy/01a2d086-c233/model.glb.xz').read()),file_type='glb',force='mesh',process=False)
    t=trimesh.Trimesh(m.vertices,m.faces,process=False); t.merge_vertices(digits_vertex=4); v=np.array(t.vertices); v[:,1]+=Y0; return v*[SX,SY,SZ],np.array(t.faces)
def lap(f,n):
    i=np.r_[f[:,0],f[:,1],f[:,2],f[:,1],f[:,2],f[:,0]]; j=np.r_[f[:,1],f[:,2],f[:,0],f[:,0],f[:,1],f[:,2]]; A=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; return diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
def taubin(v,L,k=12,l=.55,m=-.57):
    for _ in range(k): v=v+l*(L@v-v); v=v+m*(L@v-v)
    return v
def normals(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); n=np.zeros_like(v)
    for k in range(3): np.add.at(n,f[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12),fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
SEED=dict(head=[(0,2.45,.1),(0,2.25,.65),(0,1.9,-.95),(.9,1.55,.1),(-.9,1.55,.1),(.6,1.35,.55),(-.6,1.35,.55),(.5,1.5,-.75),(-.5,1.5,-.75),(.0,1.30,.75),(.4,2.42,.1),(-.4,2.42,.1),(.6,2.25,.3),(-.6,2.25,.3),(.3,2.4,.35),(-.3,2.4,.35),(0,2.1,.9),(.41,1.89,.88),(-.41,1.89,.88),(.25,2.05,.9),(-.25,2.05,.9),(.7,1.95,.6),(-.7,1.95,.6),
  (.3,1.22,.7),(-.3,1.22,.7),(.45,1.6,.85),(-.45,1.6,.85),(.22,2.42,-.3),(-.22,2.42,-.3),(.75,1.95,-.55),(-.75,1.95,-.55),(.85,1.9,.3),(-.85,1.9,.3)],
 muzzle=[(0,1.60,1.16),(.2,1.5,1.05),(-.2,1.5,1.05),(0,1.83,1.15),(0,1.33,.95)],
 earL=[(.78,2.38,.1),(.66,2.55,.08),(.62,2.68,-.2),(.62,2.6,-.38),(.75,2.4,-.45),(1.0,2.6,.0),(.9,2.5,.15),(1.1,2.3,.0),(.9,2.5,-.3)],torso=[(0,.8,.75),(.2,.5,.8),(-.2,.5,.8),(0,.85,-.8),(0,.4,-.75),(.35,.6,-.75),(-.35,.6,-.75),(0,1.1,.5),(.3,1.12,.5),(-.3,1.12,.5)],
 armL=[(.55,1.0,.35),(.52,.85,.5),(.27,.28,.95),(.2,.2,1.0),(.45,.5,.7)],legL=[(.75,.3,1.1),(1.15,.4,.2),(1.0,.35,-.4),(.9,.75,.3),(.9,.3,.8)],
 budL=[(.35,1.12,-.92),(.55,1.10,-.9)],spareL=[(.95,1.10,-.55),(.8,1.15,-.5)],tail=[(0,.3,-1.15),(0,.5,-1.05)])
if __name__=='__main__':
    v,f=load(); n=len(v); L=lap(f,n); s=taubin(v,L,25); N,FN=normals(s,f)
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; d=s[e[:,1]]-s[e[:,0]]; ln=np.linalg.norm(d,axis=1)
    bend=np.einsum('ij,ij->i',N[e[:,1]]-N[e[:,0]],d)/np.maximum(ln,1e-9)**2         # curvature along the edge: below 0 is a valley
    c=np.linalg.norm(v[e[:,1]]-v[e[:,0]],axis=1)*(1+(np.maximum(0,-bend-1.0)*2.2)**2)
    G=coo_matrix((c,(e[:,0],e[:,1])),(n,n)).tocsr(); K=cKDTree(v); names=[];src=[];own=[]
    for k,P in SEED.items():
        for sd in((1,-1) if k.endswith('L') else (1,)):
            nm=k if sd>0 else k[:-1]+'R'; names.append(nm)
            for p in P: src.append(K.query(np.array(p)*[sd,1,1])[1]); own.append(len(names)-1)
    D,_,S=dijkstra(G,indices=src,min_only=True,return_predecessors=True); look={a:b for a,b in zip(src,own)}; lab=np.array([look.get(x,-1) for x in S])
    os.makedirs(H+'/work',exist_ok=True); np.savez(H+'/work/parts.npz',v=v,f=f,lab=lab,names=names,s=s)
    for i,k in enumerate(names): q=v[lab==i]; print(f'{k:7s}',len(q),q.min(0).round(2),q.max(0).round(2))
    import colorsys
    pal=np.array([[int(255*x) for x in colorsys.hsv_to_rgb(i*.381%1,.6,.95)]+[255] for i in range(len(names))]); trimesh.Trimesh(v,f,vertex_colors=pal[lab],process=False).export(H+'/work/parts.ply')
