"""Step 2. Finds the sculpt's pieces by following its creases, and irons off what the studio sews for itself (eyes, mouth, nose, Moon mark, ear embroidery, seams) and the heavy ridges at the back of his head and ears. python3 segment.py -> work/parts.npz"""
from sculpt import *
from scipy.sparse.csgraph import dijkstra
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
SEED=dict(head=[(0,2.62,.1),(0,2.2,.85),(0,1.5,.85),(.5,1.5,.6),(.4,2.25,.7),(.8,1.85,.3),(1.06,1.85,-.15),(.95,1.65,-.05),(.85,1.55,0),(0,2.2,-.9),(.4,2.0,-.8),(.6,1.7,-.6),(.3,1.5,-.7),(.85,1.85,-.4),(0,1.95,1.08),(.15,2.45,.6),(.3,2.5,.45),(.4,2.4,.5),(.39,2.0,.78),(0,1.40,.6),(.5,1.42,-.2),(.5,2.3,-.7),(.2,2.5,-.6),(.3,2.55,.1),(.7,1.55,-.3),(.9,1.95,-.2),(1.0,1.8,-.45),(.6,2.2,.35),(.95,1.6,-.25),(0,1.42,-.55),(.15,1.75,1.0)],
 earL=[(.7,2.7,-.2),(.95,2.4,-.3),(.75,3.15,-.4),(.45,2.85,-.35),(.7,2.7,-.65),(.85,2.4,-.65),(1.0,2.2,-.25),(.85,2.25,-.15),(.5,2.55,-.1),(.95,2.15,-.45),(.6,2.5,-.65),(.35,2.75,-.5),(.72,2.85,-.2),(.58,2.72,-.15),(.8,2.65,-.25),(.82,2.52,-.25),(.5,2.7,-.15),(.3,2.65,-.3)],
 ruffL=[(.02,1.2,.75),(.02,.8,.68),(.33,.9,.62),(.27,1.2,.7),(.45,1.15,.6),(.5,1.25,.3),(.5,1.1,.2),(.7,.85,-.22),(.12,1.2,-.65),(.2,1.1,-.68),(.42,1.05,.5),(.6,1.0,-.2),(.06,1.05,.75),(.3,1.3,.5)],
 torsoL=[(.4,.9,-.65),(.55,.85,.05),(.5,.9,.3),(.05,.3,.45),(.35,1.0,-.65),(.1,0,-.3),(.1,0,0),(.3,.6,-.75),(.6,.85,-.4)],armL=[(.25,.45,.6),(.25,.1,.75),(.4,.55,.45),(.1,.1,.7),(.38,.1,.7),(.25,0,.5),(.25,.25,.68)],legL=[(.78,.45,-.2),(.55,.1,.38),(.45,.1,.35),(.66,.1,.35),(.75,.2,-.5),(.55,.05,.2),(.6,.65,-.2),(.6,0,-.1),(.6,.4,.1)],
 budL=[(.8,1.2,-.25),(.9,1.3,-.3),(.65,1.35,-.35),(.6,1.2,-.1),(.8,1.1,-.35),(.75,1.15,-.55),(.55,1.15,-.05),(.9,1.1,-.4),(.5,1.35,-.5),(.7,1.25,-.1),(.75,1.2,0),(.6,1.1,0),(.85,1.27,-.06),(.7,1.05,-.1)],
 tail=[(0,1.0,-1.9),(-.5,.5,-1.5),(-.4,1.55,-1.3),(0,0,-1.3),(.3,.5,-1.0),(.3,1.0,-1.2),(-.7,.8,-1.0),(-.3,1.3,-1.0),(-.6,.9,-1.4),(.2,.3,-1.3),(0,.6,-1.9),(-1.0,.9,-.9),(-.9,.5,-.8)])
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
    eye=h&(z>.3)&((np.hypot((ax-.40)/.15,(y-1.99)/.21)<1)|(np.hypot((x+.04)/.28,(y-2.44)/.20)<1)|((y>2.28)&(y<2.68)&(ax<.58)&(z>.12)))
    nose=h&(np.hypot(ax/.155,(y-1.975)/.105)<1)&(z>.84); w=iron(v,L,eye|(h&(z>-.05)&(ax<.07)&(y>2.5))); w=iron(w,L,nose,1)      # his own soft muzzle stays; only the nose button comes off it
    mouth=h&(z>.8)&(ax<.27)&(y>1.66)&(y<1.93)
    for k,c0 in(('earL',1),('earR',-1)):      # the embroidery in the cup of each ear
        p=lab==I(k); q=p&(N[:,2]>.35)&(z>-.42)&(np.hypot((ax-.69)/.26,(y-2.60)/.43)<1); w=iron(w,L,q)
    def melt(mask,k):
        nonlocal w; a=mask[:,None]
        for _ in range(k): w=w+.6*a*(L@w-w); 
    grow=lambda m,k:np.clip([m:=.5*m+.5*(L@m) for _ in range(k)][-1]*1.0,0,1)
    melt(grow(1.*mouth,10),45); melt(grow(1.*nose,8),30)
    back=grow(1.*(h&(z<-.42)),40); g=w.copy(); melt(back,260); w=w+ (taubin(w,L,1)-w)*0
    # melting draws a ball inward; give back what it lost
    nn,_=normals(w,f); loss=((g-w)*nn).sum(1)*back; 
    for _ in range(160): loss=loss+.6*(L@loss-loss)
    w=w+nn*loss[:,None]
    eb=grow(1.*(np.isin(lab,[I('earL'),I('earR')])&(N[:,2]<.1)&(z<-.30)),12); g=w.copy(); melt(eb,60); nn,_=normals(w,f); loss=((g-w)*nn).sum(1)*eb
    for _ in range(50): loss=loss+.6*(L@loss-loss)
    w=w+nn*loss[:,None]
    sock=np.isin(lab,[I('armL'),I('armR')])&(y>.25)&(y<.46); melt(grow(1.*sock,6),40)
    os.makedirs(H+'/work',exist_ok=True); np.savez(H+'/work/parts.npz',v=w,f=f,lab=lab,names=names)
    for i,k in enumerate(names): q=w[lab==i]; print(f'{k:7s}',len(q),q.min(0).round(2),q.max(0).round(2))
    import colorsys
    pal=np.array([[int(255*x) for x in colorsys.hsv_to_rgb(i*.381%1,.5,.95)]+[255] for i in range(len(names))]); trimesh.Trimesh(w,f,vertex_colors=pal[lab],process=False).export(H+'/work/parts.ply')
if __name__=='__main__': main()
