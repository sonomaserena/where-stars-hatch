"""Step 1 of the refined master. Takes the untouched Meshy sculpt and finds its pieces by following the creases, then brings each to CH-32's proportions.
One unit is half his head's width, the floor is y=0, he faces +z, his own left is +x (as the Hatchling's file).
The sculpt's head came out low and deep beside the corrected views (2 wide, 1.48 tall, 1.87 deep, against 2 by 1.65 by 1.65), so fit() eases it. python3 segment.py -> work/parts.npz"""
import numpy as np,trimesh,lzma,io,os
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); K=2.3; ZC=1.0; V=lambda *a:np.array(a,float)
def load():
    m=trimesh.load(io.BytesIO(lzma.open(H+'/../../assets/axolotl-budling/meshy/01a2d0ea-f4f7/model.glb.xz').read()),file_type='glb',force='mesh',process=False)
    t=trimesh.Trimesh(m.vertices,m.faces,process=False); t.merge_vertices(digits_vertex=4); v=np.array(t.vertices); v[:,1]-=v[:,1].min(); return v*K-[0,0,ZC],np.array(t.faces)
def lap(f,n):
    i=np.r_[f[:,0],f[:,1],f[:,2],f[:,1],f[:,2],f[:,0]]; j=np.r_[f[:,1],f[:,2],f[:,0],f[:,0],f[:,1],f[:,2]]; A=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def taubin(v,L,k=12,l=.55,m=-.57):
    for _ in range(k): v=v+l*(L@v-v); v=v+m*(L@v-v)
    return v
def normals(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); n=np.zeros_like(v)
    for k in range(3): np.add.at(n,f[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12),fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
# where each piece is, in the sculpt's own proportions (before fit)
SEED=dict(head=[(0,2.66,.3),(0,2.3,1.0),(0,1.9,1.2),(0,1.5,1.1),(.5,1.9,1.05),(.8,1.7,.75),(0,1.9,-.65),(.5,2.1,-.5),(.5,1.6,-.45),(.85,2.1,.5),(.4,2.55,.3),(.3,1.25,.7),(.75,1.45,.3),(.5,2.3,.9),(.7,2.2,-.25),(0,2.4,-.35)],
 frillT=[(1.1,2.75,-.1),(.95,2.55,.0),(1.25,2.9,-.2),(.8,2.5,.05)],frillM=[(1.3,2.05,-.25),(1.1,2.0,-.1),(1.6,2.1,-.42),(1.75,2.05,-.5),(1.2,2.0,.0),(1.1,1.95,.05),(1.35,1.98,-.05),(1.05,2.1,.05)],frillB=[(1.15,1.5,-.2),(1.35,1.35,-.3),(1.05,1.6,-.1),(1.5,1.3,-.35)],
 torso=[(0,.9,.8),(.1,.6,.75),(0,.9,-.9),(.6,.9,-.5),(.8,.6,-.4),(.85,.4,-.7),(0,.5,-1.2),(.4,1.0,-.6),(.5,1.05,0),(.2,.95,-.95),(.2,.6,-1.1),(.3,.2,-.9),(.3,.02,-.5),(.7,.3,-.8)],armL=[(.5,.8,.7),(.55,.5,.85),(.45,.25,1.05),(.3,.2,1.05),(.65,.2,1.0)],footL=[(1.0,.25,.3),(.9,.3,.35),(1.1,.2,.2),(1.0,.45,.0)],
 budL=[(.42,1.35,-.75),(.55,1.2,-.7),(.3,1.45,-.78),(.38,1.52,-.6)],tail=[(0,.7,-1.5),(.5,.45,-1.9),(1.0,.3,-2.0),(.3,.4,-2.8),(.9,.3,-1.4),(1.3,.3,-1.7),(.1,.72,-1.3)])
CHIN=1.16; HZ=.265
def fit(p,part):           # the corrected views' proportions, piece by piece
    p=np.array(p,float); up=part=='head' or part.startswith('frill')
    if up: p[:,1]=1.235+(p[:,1]-CHIN)*1.115; p[:,2]=HZ-.03+(p[:,2]-HZ)*.89
    else: p[:,1]*=1.065 if part!='tail' else 1
    return p
if __name__=='__main__':
    v,f=load(); n=len(v); L=lap(f,n); s=taubin(v,L,20); N,FN=normals(s,f)
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; d=s[e[:,1]]-s[e[:,0]]; ln=np.linalg.norm(d,axis=1)
    bend=np.einsum('ij,ij->i',N[e[:,1]]-N[e[:,0]],d)/np.maximum(ln,1e-9)**2         # curvature along the edge: below 0 is a valley
    c=np.linalg.norm(v[e[:,1]]-v[e[:,0]],axis=1)*(1+(np.maximum(0,-bend-1.0)*2.2)**2)
    G=coo_matrix((c,(e[:,0],e[:,1])),(n,n)).tocsr(); T=cKDTree(v); names=[];src=[];own=[]
    for k,P in SEED.items():
        for sd in((1,-1) if k[-1] in'LTMB' else (1,)):
            nm=k if sd>0 else (k[:-1]+'R' if k[-1]=='L' else k+'R'); names.append(nm)
            for p in (P if k[-1] in'LTMB' else P+[(-a,b,c) for a,b,c in P if a>.05]): src.append(T.query(np.array(p)*[sd,1,1])[1]); own.append(len(names)-1)
    D,_,S=dijkstra(G,indices=src,min_only=True,return_predecessors=True); look={a:b for a,b in zip(src,own)}; lab=np.array([look.get(x,-1) for x in S]); I=names.index; b=np.isin(lab,[I('tail'),I('torso')]); lab[b]=np.where(v[b,2]<-1.235+.10*np.clip(.9-v[b,1],0,1),I('tail'),I('torso')); w=np.array(v)
    for i,k in enumerate(names): w[lab==i]=fit(v[lab==i],k)
    os.makedirs(H+'/work',exist_ok=True); np.savez(H+'/work/parts.npz',v=w,f=f,lab=lab,names=names)
    for i,k in enumerate(names): q=w[lab==i]; print(f'{k:8s}',len(q),q.min(0).round(2),q.max(0).round(2))
    import colorsys
    pal=np.array([[int(255*x) for x in colorsys.hsv_to_rgb(i*.381%1,.6,.95)]+[255] for i in range(len(names))]); g=(lab[f]==lab[f[:,:1]]).all(1); trimesh.Trimesh(w,f[g],vertex_colors=pal[lab],process=False).export(H+'/work/parts.ply')
