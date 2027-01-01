"""Step 2. Retopology: each piece gets its own even quad mesh, wrapped onto the sculpted surface wherever it can be seen, and
closed over in a smooth round where it can't (shoulder, hip, neck, the underside he sits on). Limbs are made once, on his own left, and mirrored.
The face, ear patterns, Moon mark and stitches are taken off the sculpt here, because the game sews its own from the couple's charts.
python3 pieces.py -> work/pieces.npz and work/pieces.ply"""
import numpy as np,trimesh,os
from scipy.sparse import coo_matrix,diags,eye
from scipy.sparse.linalg import spsolve
from segment import lap,taubin,normals
V=lambda *a:np.array(a,float); H=os.path.dirname(os.path.abspath(__file__))
D=np.load(H+'/work/parts.npz',allow_pickle=True); SV,SF,LAB,NM=D['v'],D['f'],D['lab'],list(D['names']); SS=taubin(SV,lap(SF,len(SV)),3)   # a breath of smoothing: takes off the sculpted stitches' edges, keeps the wool's lumps
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cube(n):                                   # a ball of even quads
    P={};v=[];q=[];g=np.tan(np.linspace(-1,1,n+1)*np.pi/4)
    def at(p):
        k=tuple(np.round(p,6)); 
        if k not in P: P[k]=len(v); v.append(p)
        return P[k]
    for ax in range(3):
        for sg in(1,-1):
            for i in range(n):
                for j in range(n):
                    c=[]
                    for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1)): p=[0,0,0]; p[ax]=sg; p[(ax+1)%3]=g[a]; p[(ax+2)%3]=g[b]; c.append(at(p))
                    q.append(c if sg>0 else c[::-1])
    v=np.array(v,float); return v/np.linalg.norm(v,axis=1,keepdims=True),np.array(q)
def tube(C,R,nu,nr,cap=5):                     # a sausage of even quads along a curve: rings where he bends, a cube-ball cap at each end
    C=np.array(C,float); R=np.array(R,float); t=np.linspace(0,1,200); k=np.linspace(0,1,len(C)); from scipy.interpolate import CubicSpline
    cs,rs=CubicSpline(k,C),CubicSpline(k,R); p=cs(t); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; u=np.interp(np.linspace(0,L[-1],nr),L,t); P=cs(u); T=cs(u,1); T/=np.linalg.norm(T,axis=1,keepdims=True)
    X=np.cross(V(0,1,0) if abs(T[0][1])<.9 else V(0,0,1),T[0]); X/=np.linalg.norm(X); fr=[]
    for a in T: X=X-a*(X@a); X/=np.linalg.norm(X); fr.append((X,np.cross(a,X)))
    b,q=cube(nu//4); m=nu//4; top=b[:,2]>1e-6; eq=np.abs(b[:,2])<=1e-6; v=[];n=[];faces=[];
    # split the ball at its equator and put rings between: needs an even count across
    an=np.arctan2(b[eq][:,1],b[eq][:,0]); order=np.where(eq)[0][np.argsort(an)]; idx={}
    def ball(i,keep,off): 
        x,y=fr[i]; w=P[i]+R_(i)*(b[:,:1]*x+b[:,1:2]*y+b[:,2:]*T[i]*1.0); nn=b[:,:1]*x+b[:,1:2]*y+b[:,2:]*T[i]; return w,nn
    R_=lambda i:float(rs(u[i])); rings=[]
    for i in range(nr):
        w,nn=ball(i,None,0); a=len(v); v+=list(w[order]); n+=list(nn[order]); rings.append(np.arange(a,a+len(order)))
    K=len(order)
    for i in range(nr-1):
        for j in range(K): faces.append([rings[i][j],rings[i][(j+1)%K],rings[i+1][(j+1)%K],rings[i+1][j]])
    for end,sel in((0,-1),(nr-1,1)):
        w,nn=ball(end,None,0); mp={o:rings[end][j] for j,o in enumerate(order)}
        for i in np.where(b[:,2]*sel>1e-6)[0]: mp[i]=len(v); v.append(w[i]); n.append(nn[i])
        for f in q:
            if all(i in mp for i in f): faces.append([mp[i] for i in f])
    return np.array(v),np.array(faces),np.array(n)
def tri(q): return np.r_[q[:,[0,1,2]],q[:,[0,2,3]]]
def wrap(v,q,n,parts,ok=None,reach=.5,inward=.5,stiff=.02,hidden=1e-5,twin=None):
    """Push each corner along its own direction until it meets the sculpt. ok(points) says which meetings count; the rest are filled in smoothly."""
    f=SF[np.isin(LAB[SF],[NM.index(p) for p in parts]).all(1)]; m=trimesh.Trimesh(SS,f,process=False); d=np.full(len(v),np.nan)
    loc,ri,ti=m.ray.intersects_location(v+n*reach,-n,multiple_hits=False); t=np.einsum('ij,ij->i',loc-v[ri],n[ri]); fn=np.cross(SS[f[:,1]]-SS[f[:,0]],SS[f[:,2]]-SS[f[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)
    good=(t>-inward)&(np.einsum('ij,ij->i',fn[ti],n[ri])>.25)
    if ok is not None: good&=ok(loc)
    d[ri[good]]=t[good]; has=~np.isnan(d); L=lap(tri(q),len(v))-eye(len(v)); A=L.T@L; w=np.where(has,1.,0.)
    x=spsolve((diags(w)+A*np.where(True,stiff,0)+diags(np.where(has,0,hidden))).tocsc(),np.where(has,np.nan_to_num(d),0)*w)
    if twin is not None:       # his two sides match in the large, and keep their own wool in the small
        from scipy.spatial import cKDTree
        g=x.copy(); S_=lap(tri(q),len(v)); m=cKDTree(twin).query(twin*[-1,1,1])[1]
        for _ in range(30): g=g+.6*(S_@g-g)
        x=x-g+(g+g[m])/2
    return v+n*x[:,None],has
# ---------- where the sculpted details are, so they can be lifted off ----------
def moon(p): return (np.hypot(p[:,0]/.24,(p[:,1]-2.345)/.20)<1)&(p[:,2]>.2)
def eyes(p): return (np.hypot((np.abs(p[:,0])-.407)/.135,(p[:,1]-1.89)/.195)<1)&(p[:,2]>.3)
def seam(p): return np.abs(p[:,0])<.032
def belly(p): return np.zeros(len(p),bool)
OUT={}
def keep(k,v,q,has): OUT[k]=(v,q,has); print(f'{k:8s} quads {len(q)}  on the sculpt {has.mean():.0%}',v.min(0).round(2),v.max(0).round(2))
# head: a plump ball, closed underneath so he can look up
b,q=cube(30); c=V(0,1.76,-.02); r=V(.96,.66,.90); n=b*r; n/=np.linalg.norm(n,axis=1,keepdims=True); v=BASE=c+b*r; n=(v-c)/np.linalg.norm(v-c,axis=1,keepdims=True)
v1,h=wrap(v,q,n,['head'],lambda p:~moon(p)&~eyes(p)&~seam(p)&(p[:,1]>1.14+.06*ss(.3,-.8,p[:,2])),stiff=.06,twin=b); keep('head',v1,q,h)
# muzzle: the sculpt's own, a little less of a ball than it came out, as the sheet's side view has it
b,q=cube(16); c=V(0,1.63,.74); v=c+b*.30; v1,h=wrap(v,q,b,['muzzle'],lambda p:~((p[:,1]>1.74)&(np.abs(p[:,0])<.15)&(p[:,2]>1.0))&~((np.abs(p[:,0])<.17)&(np.abs(p[:,1]-1.66)<.10)),stiff=.5); v1[:,2]=.86+(v1[:,2]-.86)*np.where(v1[:,2]>.86,.84,1); v1[:,1]-=.045; keep('muzzle',v1,q,h)
# body: the sculpt's belly, sides and back; rounds over inside the limbs, under the buds and below the floor
b,q=cube(26); c=V(0,.60,-.02); r=V(.74,.70,.79); v=BASE=c+b*r; n=b/r; n/=np.linalg.norm(n,axis=1,keepdims=True)
v1,h=wrap(v,q,n,['torso'],lambda p:(p[:,1]>.10)&np.where(p[:,2]>0,(np.abs(p[:,0])<.40)&(p[:,1]<1.16),(p[:,1]<.84)&~((np.abs(p[:,0])<.36)&(p[:,1]<.62))),reach=.3,inward=.3,stiff=.25,hidden=3e-3,twin=b); keep('torso',v1,q,h)
# hind leg: one plump bolster from hip to sole. The beans and the stitching round the sole come off; they're sewn on again, as their own pieces
v,q,n=tube([(.50,.44,-.30),(.68,.42,.10),(.745,.415,.50),(.745,.415,.70)],[.37,.395,.37,.345],48,22)
v1,h=wrap(v,q,n,['legL'],lambda p:(p[:,1]>.07)&(p[:,0]>.22)&~((p[:,2]>.93)&(np.hypot(p[:,0]-.745,p[:,1]-.43)<.37)),reach=.35,inward=.25,stiff=.10,hidden=1e-4); keep('legL',v1,q,h)
# foreleg: down from the shoulder, forward to a soft paw
v,q,n=tube([(.43,.96,.06),(.54,.74,.32),(.46,.44,.60),(.27,.245,.80)],[.215,.22,.205,.205],40,26)
v1,h=wrap(v,q,n,['armL'],lambda p:(p[:,1]>.07)&(p[:,1]<1.14)&(p[:,0]>.05),reach=.22,inward=.16,stiff=.08,hidden=1e-3); keep('armL',v1,q,h)
# ear: a thick cushion with a rolled rim round a dish. Rings follow the rim, so it can bend softly
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
EN=nrm(V(.235,.10,.96)); EU=nrm(V(.10,1,0)-EN*(V(.10,1,0)@EN)); EX=np.cross(EU,EN); ER=np.stack([EX,EU,EN],1); EC=V(.815,2.40,.045)      # outward, up, facing; the middle of his left ear's lining
def nearest(v,q,n,parts,ok,far=.16,agree=.35,stiff=.1,hidden=2e-3):        # settle onto the closest bit of sculpt that faces the same way
    f=SF[np.isin(LAB[SF],[NM.index(p) for p in parts]).all(1)]; fv=SS[f]; fn=nrm(np.cross(fv[:,1]-fv[:,0],fv[:,2]-fv[:,0])); from scipy.spatial import cKDTree
    w=np.random.default_rng(1).dirichlet((1,1,1),3); P=np.concatenate([(fv*k[None,:,None]).sum(1) for k in w]+[fv.mean(1)]); N=np.concatenate([fn]*4); d,i=cKDTree(np.c_[P,N*.12]).query(np.c_[v,n*.12]); t=P[i]-v
    has=(np.linalg.norm(t,axis=1)<far)&((N[i]*n).sum(1)>agree)&ok(v); L=lap(tri(q),len(v))-eye(len(v)); M=(diags(has*1.)+stiff*(L.T@L)+diags(np.where(has,0,hidden))).tocsc(); x=np.stack([spsolve(M,np.where(has,t[:,k],0)) for k in range(3)],1); return v+x,has
PR=np.array([(0,.005),(.07,.006),(.14,.010),(.205,.014),(.25,.022),(.272,.045),(.287,.085),(.312,.118),(.348,.130),(.385,.118),(.415,.088),(.432,.045),(.440,-.01),(.440,-.07),(.430,-.13),(.408,-.19),(.375,-.245),(.33,-.29),(.275,-.325),(.21,-.35),(.14,-.365),(.07,-.372),(0,-.374)])
def lathe(PR,m):
    a=np.linspace(0,2*np.pi,m,endpoint=False); v=[V(0,0,PR[0][1])]+[V(r*np.cos(t),r*np.sin(t)*1.02,z) for r,z in PR[1:-1] for t in a]+[V(0,0,PR[-1][1])]; K=len(PR)-2; R_=lambda i,j:1+i*m+j%m; f=[]
    for j in range(0,m,2): f.append([0,R_(0,j),R_(0,j+1),R_(0,j+2)]); f.append([len(v)-1,R_(K-1,j+2),R_(K-1,j+1),R_(K-1,j)])
    for i in range(K-1):
        for j in range(m): f.append([R_(i,j),R_(i+1,j),R_(i+1,j+1),R_(i,j+1)])
    return np.array(v),np.array(f)
v,q=lathe(PR,48); w=EC+v@ER.T; n,_=normals(w,tri(q)); r=np.hypot(v[:,0],v[:,1])
v1,h=nearest(w,q,n,['earL'],lambda p:~((r<.235)&(v[:,2]>-.1))); keep('earL',v1,q,h); EARFLAT=v
# the lining: rust-rose felt set into the dish, its edge tucked under the roll
m=48; PL=[(0,0),(.05,0),(.10,0),(.15,0),(.20,0),(.245,0),(.285,-.004),(.305,-.03)]; a=np.linspace(0,2*np.pi,m,endpoint=False); lv=[V(0,0,0)]+[V(x*np.cos(t),x*np.sin(t)*1.02,z) for x,z in PL[1:] for t in a]; lf=[[0,1+j,1+(j+1)%m,1+(j+2)%m] for j in range(0,m,2)]+[[1+i*m+j,1+(i+1)*m+j,1+(i+1)*m+(j+1)%m,1+i*m+(j+1)%m] for i in range(len(PL)-2) for j in range(m)]
lv,lf=np.array(lv),np.array(lf); face=(v1-EC)@ER; near=r<.26; from scipy.interpolate import RBFInterpolator
dish=RBFInterpolator(face[near&(v[:,2]>-.1)][:,:2],face[near&(v[:,2]>-.1)][:,2],smoothing=.01,neighbors=40); lv[:,2]+=dish(lv[:,:2]*np.minimum(1,.24/np.maximum(np.hypot(lv[:,0],lv[:,1]),1e-6))[:,None])+.012; keep('liningL',EC+lv@ER.T,lf,np.zeros(len(lv),bool))
# tail: the sculpt's pom-pom
b,q=cube(18); c=V(.004,.325,-.930); v1,h=wrap(c+b*.24,q,b,['tail'],lambda p:p[:,1]>.03,reach=.16,inward=.14,stiff=.004,hidden=2e-3); keep('tail',v1,q,h)
# nose: a soft three-cornered button
b,q=cube(6); t=b[:,1]; v=b*V(.102,.066,.060); v[:,0]*=1-.34*ss(.2,-1,t); v[:,1]=np.where(t<0,v[:,1]*1.05,v[:,1]*.86); keep('nose',V(0,1.762,1.085)+v,q,np.zeros(len(v),bool))
# the soles: a flat oval of cream felt, and four rose beans sewn on, where the sculpt had them
SOLE=V(.745,.345); SR=V(.300,.290); BEANS=[(.724,.263,.150,.126),(.599,.469,.066,.074),(.781,.486,.071,.077),(.917,.388,.063,.068)]
LT=trimesh.Trimesh(OUT['legL'][0],tri(OUT['legL'][1]),process=False)
def onsole(xy): o=np.c_[xy,np.full(len(xy),2.)]; l,i,_=LT.ray.intersects_location(o,np.tile(V(0,0,-1),(len(o),1)),multiple_hits=False); z=np.full(len(xy),np.nan); z[i]=l[:,2]; return z
for i,(x,y,rx,ry) in enumerate(BEANS):
    b,q=cube(5); xy=V(x,y)+b[:,:2]*V(rx,ry); up=np.sign(b[:,2])*np.abs(b[:,2])**.8; keep(f'bean{i}L',np.c_[xy,onsole(xy)+up*(.040 if i==0 else .032)+.004],q,np.zeros(len(b),bool))
AT=trimesh.Trimesh(OUT['armL'][0],tri(OUT['armL'][1]),process=False); PALM=V(.285,.80); PR2=V(.130,.150); PBEAN=[(.285,.765,.070,.058),(.212,.868,.032,.036),(.282,.893,.034,.038),(.350,.862,.032,.036)]
def onpalm(xz): o=np.c_[xz[:,0],np.full(len(xz),-1.),xz[:,1]]; l,i,_=AT.ray.intersects_location(o,np.tile(V(0,1,0),(len(o),1)),multiple_hits=False); y=np.full(len(xz),np.nan); y[i]=l[:,1]; return y
for i,(x,z,rx,rz) in enumerate(PBEAN):
    b,q=cube(5); xz=V(x,z)+b[:,[0,2]]*V(rx,rz); y=onpalm(xz); y=np.where(np.isnan(y),np.nanmean(y),y); keep(f'palm{i}L',np.c_[xz[:,0],y+np.sign(b[:,1])*np.abs(b[:,1])**.8*.022-.002,xz[:,1]],q,np.zeros(len(b),bool))
# one pair of folded buds: a sewn leaf, blunt at the hinge and pointed at the tip, lying close across his upper back. x runs out from the hinge
BUD=dict(at=V(.19,1.115,-.715),L=1.02,W=.295,T=.085,K=.70)      # K: how far it curls forward round his shoulder by its tip
def leaf(n=16,m=14):
    v=[];f=[]
    for sd in(1,-1):
        o=len(v)
        for i in range(n+1):
            s=i/n; w=BUD['W']*(np.sin(np.pi*min(1,s**.86))**.62 if 0<s<1 else 0)+.012
            for j in range(m+1): y=-1+2*j/m; a=s*BUD['K']; h=sd*BUD['T']*(max(0,1-y*y)**.55)*min(1,(w/BUD['W'])**.6); R_=BUD['L']/BUD['K']; v.append((R_*np.sin(a)+h*np.sin(a),y*w,-R_*(1-np.cos(a))+h*np.cos(a)))
        for i in range(n):
            for j in range(m): a=o+i*(m+1)+j; g=[a,a+m+1,a+m+2,a+1]; f.append(g if sd>0 else g[::-1])
    return np.array(v,float),np.array(f)
v,q=leaf(); keep('budflat',v,q,np.zeros(len(v),bool))
# turned to follow the curve of his back: out, a little down, and a little forward at the tip. Its veined side looks back and out
bx=nrm(V(.985,-.10,.10)); bz=nrm(V(.10,.12,-.98)); bz=nrm(bz-bx*(bx@bz)); by=np.cross(bz,bx); by*=1 if by[1]>0 else -1; BR=np.stack([bx,by,bz],1); w=BUD['at']+v@BR.T; det=np.linalg.det(BR); keep('budL',w,q if det>0 else q[:,::-1],np.zeros(len(v),bool))
if __name__=='__main__':
    np.savez(H+'/work/pieces.npz',**{k+'_'+n:a for k,(v,q,h) in OUT.items() for n,a in(('v',v),('q',q),('h',h))})
    vs,fs,cs,o=[],[],[],0; pal=dict(head=(226,150,80),muzzle=(246,214,176),torso=(222,160,96),legL=(214,132,70),armL=(236,164,92),earL=(226,150,80),liningL=(200,110,80),tail=(246,222,186),nose=(110,60,34),budL=(168,140,205)); pal.update({f'palm{i}L':(226,120,90) for i in range(4)}); pal.update({f'bean{i}L':(226,120,90) for i in range(4)}); show=[k for k in OUT if k!='budflat']
    for k in show:
        v,q,h=OUT[k]
        for s in((1,-1) if k.endswith('L') else (1,)): t=tri(q); vs.append(v*[s,1,1]); fs.append((t if s>0 else t[:,::-1])+o); cs.append(np.tile(pal[k],(len(v),1))); o+=len(v)
    trimesh.Trimesh(np.vstack(vs),np.vstack(fs),vertex_colors=np.c_[np.vstack(cs),np.full(o,255)],process=False).export(H+'/work/pieces.ply')
