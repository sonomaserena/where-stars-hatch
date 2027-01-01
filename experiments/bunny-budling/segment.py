"""Step 2. Finds the sculpt's pieces by following its creases, and irons off what the studio sews for itself (eyes, mouth, nose and the centre seam). python3 segment.py -> work/parts.npz"""
from sculpt import *
from scipy.sparse.csgraph import dijkstra
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
SEED=dict(head=[(0,2.95,.1),(0,2.6,.8),(0,1.75,1.35),(0,1.6,1.2),(0,1.4,.6),(.5,1.5,.8),(.47,2.24,1.05),(.47,2.0,1.05),(.8,2.0,.8),(.9,1.8,.7),(.6,2.5,.6),(.3,2.8,.3),(0,2.2,-.7),(.5,2.0,-.6),(.8,1.9,-.3),(.6,2.5,-.3),(.3,1.5,-.4),(0,1.45,-.3),(0,2.12,1.45),(.2,1.94,1.4),(.85,1.6,.4),(.95,1.8,.45),(.4,2.6,-.45),(.3,2.9,-.1),(.75,1.6,-.2),(.1,2.0,1.4),(.47,2.38,1.0),(.9,1.9,-.15)],
 earL=[(.55,2.93,.1),(1.0,2.5,.1),(1.5,1.7,.1),(1.8,1.0,0),(1.7,.55,.1),(1.2,2.0,.35),(1.4,1.4,.4),(1.6,.8,.35),(1.5,1.9,.5),(1.2,1.1,.3),(1.2,2.0,-.35),(1.5,1.2,-.4),(1.15,1.5,0),(1.15,1.3,.1),(1.35,1.1,-.3),(.8,2.7,.3),(.8,2.7,-.2),(1.3,1.7,.35),(1.1,2.3,.45),(.9,2.55,.4),(1.05,1.95,.3)],
 torsoL=[(.02,1.0,.6),(.02,.5,.6),(.02,1.2,-.5),(.02,.9,-.75),(.5,.9,-.7),(.6,1.05,-.5),(.25,1.25,.4),(.1,0,0),(.15,1.0,.55)],
 armL=[(.45,1.1,.6),(.4,.7,.85),(.35,.2,1.3),(.6,.2,1.1),(.15,.2,1.2),(.7,.9,.4),(.3,0,.9),(.55,.5,.8),(.25,.45,1.0),(.4,.5,1.1)],
 legL=[(1.1,.5,-.2),(.9,.85,-.2),(.95,.2,.8),(.75,.2,.8),(.8,0,.2),(1.0,.3,-.5),(.9,.45,.6),(1.0,.4,.2),(1.0,.85,.1),(.9,.9,.2),(1.05,.7,.2),(.85,.7,.35)],
 budL=[(.75,1.3,.35),(.95,1.1,.3),(.6,1.35,-.65),(.85,1.25,-.7),(.4,1.25,-.75),(.6,1.2,-.9),(.6,1.1,-.75),(.9,1.3,.25),(.25,1.2,-.7),(.75,1.15,.5),(.55,1.38,.45)],
 tail=[(0,.45,-1.45),(.3,.5,-1.2),(-.3,.5,-1.2),(0,.8,-1.0),(0,.05,-1.0),(.35,.4,-.95),(-.35,.4,-.95),(.25,.2,-1.2),(-.25,.2,-1.2),(0,.65,-1.35)])
def iron(v,L,mask,order=2):           # the patch under mask is laid again as the smoothest sheet that meets the felt around it
    i=np.where(mask)[0]; o=np.where(~mask)[0]; n=len(v); from scipy.sparse import eye
    A=(L-eye(n)).tocsr(); A=(A@A if order==2 else A); w=np.array(v); w[i]=spsolve(A[i][:,i].tocsc(),-(A[i][:,o]@v[o])); return w
def main():
    v,f=load(); n=len(v); L=lap(f,n); s=taubin(v,L,20); N,_=normals(s,f)
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; d=s[e[:,1]]-s[e[:,0]]; ln=np.linalg.norm(d,axis=1); bend=np.einsum('ij,ij->i',N[e[:,1]]-N[e[:,0]],d)/np.maximum(ln,1e-9)**2
    c=np.linalg.norm(v[e[:,1]]-v[e[:,0]],axis=1)*(1+(np.maximum(0,-bend-1.5)*2.2)**2); G=coo_matrix((c,(e[:,0],e[:,1])),(n,n)).tocsr(); T=cKDTree(v); names=[];src=[];own=[]
    for k,P in SEED.items():
        for sd in((1,-1) if k[-1]=='L' else (1,)):
            names.append(k if sd>0 else k[:-1]+'R')
            for p in (P if k!='head' else P+[(-a,b,c_) for a,b,c_ in P if a]): src.append(T.query(np.array(p)*[sd,1,1])[1]); own.append(len(names)-1)
    _,_,S=dijkstra(G,indices=src,min_only=True,return_predecessors=True); look={a:b for a,b in zip(src,own)}; lab=np.array([look.get(x,-1) for x in S]); I=names.index
    x,y,z=v.T; ax=np.abs(x); h=lab==I('head')
    eye=h&(z>.3)&(np.hypot((ax-.465)/.165,(y-2.24)/.255)<1); nose=h&(np.hypot(ax/.17,(y-2.12)/.125)<1)&(z>1.1); mouth=h&(z>1.0)&(ax<.25)&(y>1.84)&(y<2.06)
    w=iron(v,L,eye); w=iron(w,L,nose|mouth)
    def melt(mask,k):
        nonlocal w; a=mask[:,None]
        for _ in range(k): w=w+.6*a*(L@w-w)
    grow=lambda m,k:np.clip([m:=.5*m+.5*(L@m) for _ in range(k)][-1]*1.0,0,1)
    seam=(ax<.07)&(np.isin(lab,[I('head'),I('torsoL'),I('torsoR')])); melt(grow(1.*seam,6),60)      # the sculpted centre seam; the studio sews its own
    os.makedirs(H+'/work',exist_ok=True); np.savez(H+'/work/parts.npz',v=w,f=f,lab=lab,names=names)
    for i,k in enumerate(names): q=w[lab==i]; print(f'{k:7s}',len(q),q.min(0).round(2),q.max(0).round(2))
    import colorsys
    pal=np.array([[int(255*x) for x in colorsys.hsv_to_rgb(i*.381%1,.5,.95)]+[255] for i in range(len(names))]); trimesh.Trimesh(w,f,vertex_colors=pal[lab],process=False).export(H+'/work/parts.ply')
if __name__=='__main__': main()
