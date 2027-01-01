"""Step 2. Retopology: each piece gets its own even quad mesh, settled onto the sculpted surface wherever it can be seen, and closed over in a
smooth round where it can't. Limbs, frills and buds are made once, on his own left, and mirrored. The sculpted embroidery, eyes, mouth and seam come off here,
because the studio sews its own from the couple's charts. python3 pieces.py -> work/pieces.npz and work/pieces.ply"""
import numpy as np,trimesh,os
from scipy.sparse import coo_matrix,diags,eye
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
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

def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
OUT={}
def keep(k,v,q,has=None): has=np.zeros(len(v),bool) if has is None else has; OUT[k]=(v,q,has); print(f'{k:8s} quads {len(q)}  on the sculpt {has.mean():.0%}',v.min(0).round(2),v.max(0).round(2))
def eyes(p): return (np.hypot((np.abs(p[:,0])-.54)/.19,(p[:,1]-2.06)/.24)<1)&(p[:,2]>.3)
def mouth(p): return (np.hypot(p[:,0]/.29,(p[:,1]-1.86)/.11)<1)&(p[:,2]>.4)
def seam(p): return np.abs(p[:,0])<.045
# head: a wide soft ball, closed underneath so he can look up
b,q=cube(32); c=V(0,2.04,.235); r=V(1.0,.84,.83); v=c+b*r; n=b/r; n=nrm(n)
v1,h=wrap(v,q,n,['head'],lambda p:~eyes(p)&~mouth(p)&~seam(p)&(p[:,1]>1.30)&~((np.abs(p[:,0])>.80)&(p[:,2]<.25))&~((p[:,1]<1.75)&(p[:,2]<-.25)),stiff=1.,twin=b); keep('head',v1,q,h)
# body: the teardrop. Its back is the sculpt's, its floor is flat, and the folded thighs swell at its sides
b,q=cube(30); c=V(0,.66,-.24); r=V(.84,.70,.98); v=c+b*r; v[:,1]+=.0; n=nrm(b/r)
v1,h=wrap(v,q,n,['torso'],lambda p:(p[:,1]>.10)&~seam(p)&np.where(p[:,2]>0,(np.abs(p[:,0])<.26)&(p[:,1]<1.0),(p[:,1]<1.22)),reach=.35,inward=.35,stiff=1.2,hidden=2e-3,twin=b)
def longer(p): p=np.array(p,float); p[...,2]-=.24*ss(-.25,-1.15,p[...,2]); return p        # the corrected profile's rump sits further back than the sculpt's
v1=longer(v1); v1=taubin(v1,lap(tri(q),len(v1)),14); v1[:,1]=np.maximum(v1[:,1],0); keep('torso',v1,q,h)
# the paws: a soft mitten of four rounded toes with a little web between, on a short bolster of a leg
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r): q=(p-c)/r; k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb): ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
TOES=[(-.243,.152,.125),(-.086,.162,.222),(.086,.162,.222),(.243,.152,.125)]       # across the paw, up, forward
def paw(pts,R,nu,nr,at,heading,big=1.):
    f=nrm(V(np.sin(heading),0,np.cos(heading))); s=np.cross(V(0,1,0),f); F=np.stack([s,V(0,1,0),f],1); P=[V(*p) for p in pts]; v,q,n=tube([*pts[:-1],tuple(at+f*.02+V(0,.20,0)),tuple(at+f*.12*big+V(0,.20,0))],[*R[:-1],.25,.25],nu,nr)
    def d(p):
        l=(p-at)@F/big; x=np.full(len(p),9.)
        for i in range(len(P)-1): x=smin(x,cap(p,P[i],P[i+1],R[i],R[i+1])/big,.05)
        x=smin(x,ell(l,V(0,.190,-.03),V(.325,.210,.29)),.08)
        t=np.full(len(p),9.)
        for a,h,z in TOES: t=smin(t,ell(l,V(a*(1+.10*(z<.2)),h,z),V(.114,.156,.182)),.06)
        return np.maximum(smin(x,t,.07)*big,.006-p[:,1])
    g=lambda p,e=.006:nrm(np.stack([d(p+V(e,0,0))-d(p-V(e,0,0)),d(p+V(0,e,0))-d(p-V(0,e,0)),d(p+V(0,0,e))-d(p-V(0,0,e))],-1)); L=lap(tri(q),len(v))
    # every point is thrown straight out from the middle of the limb until it meets the paw, so no two can cross
    from scipy.interpolate import CubicSpline
    c=np.stack([V(*p) for p in pts[:-1]]+[at+f*.10*big+V(0,.20*big,0)]); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; cs=CubicSpline(u,c); N=40; w=np.linspace(0,u[-1],N+1); ax=cs(w); tg=nrm(cs(w,1)); tg=nrm(np.stack([np.convolve(np.pad(tg[:,k],4,mode='edge'),np.ones(9)/9,'valid') for k in range(3)],1)); tg[-1]=f
    X=nrm(np.cross(np.cross(tg,s),tg)); Y=np.cross(tg,X); M=nu; rows=[]
    for k in range(N+1): rows+=[(ax[k],X[k]*np.cos(a)+Y[k]*np.sin(a)) for a in np.arange(M)/M*2*np.pi]
    C_=14
    for k in range(1,C_): b=k/C_*np.pi/2; rows+=[(ax[-1],(X[-1]*np.cos(a)+Y[-1]*np.sin(a))*np.cos(b)+f*np.sin(b)) for a in np.arange(M)/M*2*np.pi]
    o=np.array([r_[0] for r_ in rows]); e=np.array([r_[1] for r_ in rows]); t=np.zeros(len(o))
    for _ in range(90): t+=np.clip(-d(o+e*t[:,None]),-.05,.05)*.7
    v=o+e*t[:,None]; K=N+C_-1; q=np.array([[a*M+b,a*M+(b+1)%M,(a+1)*M+(b+1)%M,(a+1)*M+b] for a in range(K) for b in range(M)])
    # the very tip and the hidden top are closed with a small grid of fans folded into quads
    def close(ring,p,flip):
        global_=len(v_); v_.append(p); return [[ring[i],global_,ring[(i+2)%M],ring[(i+1)%M]][::(-1 if flip else 1)] for i in range(0,M,2)]
    v_=list(v); tip=ax[-1]; t1=0.
    for _ in range(90): t1+=float(np.clip(-d((tip+f*t1)[None])[0],-.05,.05)*.7)
    q=np.r_[q,close(list(range(K*M,K*M+M)),tip+f*t1,True),close(list(range(M)),ax[0]-tg[0]*.10,False)]; v=np.array(v_)
    fn=normals(v,tri(q))[1]
    if (fn*g(v[tri(q)].mean(1))).sum(1)[:K*M].mean()<0: q=q[:,::-1]
    L=lap(tri(q),len(v))
    for _ in range(24): nn,_f=normals(v,tri(q)); m=L@v-v; m[-1]=0; v=v+.5*(m-nn*(m*nn).sum(1,keepdims=True)); v=v-g(v)*np.clip(d(v),-.03,.03)[:,None]*.8*(np.arange(len(v))<len(v)-1)[:,None]
    nn,fn=normals(v,tri(q)); bad=(fn*g(v[tri(q)].mean(1))).sum(1)<.15; print('folded faces',int(bad[:-2*(M//2)].sum()),'of',len(bad)); return v,q,nn
AR=dict(at=V(.47,0,.78),f=-.07); HR=dict(at=V(1.08,0,-.17),f=.35)
v,q,n=paw([(.36,.93,.24),(.51,.72,.46),(.53,.45,.63),(.48,.25,.74)],[.20,.275,.275,.245],68,24,AR['at'],AR['f'],1.14); keep('armL',v,q)
v,q,n=paw([(.50,.50,-.72),(.72,.46,-.56),(.94,.33,-.36),(1.07,.235,-.20)],[.37,.37,.30,.235],68,20,HR['at'],HR['f'],1.10); keep('footL',v,q)
# the three frills: petals cut from the sculpt's own outline and cupping, with its embroidery ironed out
def leafgrid(n,m,half,long,mid,thick,ruffle=None):
    """A soft two-sided petal. half(s): half its width; long(t): how far each line of it runs; mid(s,t): how it cups; quads run root to tip."""
    s=np.linspace(0,1,n+1)**.92; t=np.sin(np.linspace(-1,1,m+1)*np.pi/2*.94)/np.sin(np.pi/2*.94); g=np.stack(np.meshgrid(s,t,indexing='ij'),-1); S_,T_=g[...,0],g[...,1]; L_=S_*long(T_); x=L_; y=T_*half(S_,T_); z=mid(S_,T_); th=thick(S_,T_)
    idx=np.arange((n+1)*(m+1)).reshape(n+1,m+1); v=np.concatenate([np.stack([x,y,z+th],-1).reshape(-1,3),np.stack([x,y,z-th],-1).reshape(-1,3)]); o=(n+1)*(m+1); f=[]
    for i in range(n):
        for j in range(m): a,b_,c_,d_=idx[i,j],idx[i+1,j],idx[i+1,j+1],idx[i,j+1]; f.append([a,b_,c_,d_]); f.append([o+d_,o+c_,o+b_,o+a])
    rim=[*idx[:,0],*idx[-1,1:],*idx[::-1,-1][1:],*idx[0,::-1][1:-1]]
    for a,b_ in zip(rim,rim[1:]+rim[:1]): f.append([b_,a,a+o,b_+o])
    st=np.stack([S_,T_],-1).reshape(-1,2); return v,np.array(f),np.r_[st,st]
def scal(u,n,a): return a*(np.abs(np.sin(np.pi*n*u))**.55-.55)        # soft scallops: round bellies, short nips
def frill(k,wide,nsc,amp,turn=0.):      # turn: how far the petal's face is turned outward round its own length, so it shows from his side as well as his front
    p=SS[LAB==NM.index(k)]; c=p.mean(0); d=np.linalg.svd(p-c,full_matrices=False)[2]; X=d[0]*np.sign(d[0]@(c-V(.5,2,0))); N=d[2]*np.sign(d[2][2]); U=np.cross(N,X); F=np.stack([X,U,N],1); l=(p-c)@F; g_=(1 if (np.cos(turn)*N+np.sin(turn)*U)[0]>N[0] else -1)*turn; N,U=np.cos(g_)*N+np.sin(g_)*U,np.cos(g_)*U-np.sin(g_)*N; F=np.stack([X,U,N],1); x0,x1=l[:,0].min()-.26,l[:,0].max()+.05; L=x1-x0
    a=np.linspace(0,1,15); hi,lo=[],[]
    for s in a: q_=l[np.abs(l[:,0]-(x0+s*L))<.05]; hi.append(np.percentile(q_[:,1],99) if len(q_)>5 else np.nan); lo.append(np.percentile(q_[:,1],1) if len(q_)>5 else np.nan)
    hi,lo=np.array(hi),np.array(lo); ok=~np.isnan(hi); cen=np.polyfit(a[ok],((hi+lo)/2)[ok],3); w0=np.nanmax(hi-lo)/2*wide
    half=lambda s,t:w0*(.30+.70*ss(.0,.60,s))*(1-.10*ss(.78,1.1,s))*(1+ss(.20,.45,s)*scal(s*1.0+.02,nsc,amp)*np.abs(t)**3)
    long=lambda t:1-.54*(1-np.sqrt(np.clip(1-(np.abs(t)*.985)**3.0,0,1)))+.50*scal((t+1)/2,3,amp)*(1-np.abs(t)**6)
    # its cupping: a smooth curve through the middle of the sculpted petal
    s_=(l[:,0]-x0)/L; t_=np.clip((l[:,1]-np.polyval(cen,s_))/(w0),-1,1); B=lambda s,t:np.stack([1+0*s,s,s*s,t,t*t],-1); u_=(s_>.18)&(s_<.95); G_=B(s_[u_],t_[u_]); co=np.linalg.solve(G_.T@G_+len(G_)*np.diag([0,0,.004,.004,.004]),G_.T@l[u_,2])
    mid=lambda s,t:B(s,t)@co+.034*ss(.30,.85,s)*(.35+.65*np.abs(t))*np.sin(6.5*(t+.35*s)+s*4)      # and a small ruffle to its edge
    thick=lambda s,t:(.098-.030*s)*np.sqrt(np.clip(1-np.maximum(np.abs(t),ss(.60,1,s))**5*.90,0,1))
    v,f,st=leafgrid(20,18,half,lambda t:L*long(t),mid,thick); v[:,0]+=x0; v[:,1]+=np.polyval(cen,np.clip(st[:,0],0,1)); w=c+v@F.T
    if np.linalg.det(F)<0: f=f[:,::-1]
    root=c+F@V(x0+.16,np.polyval(cen,.14),B(np.array(.14),np.array(0.))@co); tip=c+F@V(x0+L*.56,np.polyval(cen,.56),B(np.array(.56),np.array(0.))@co); keep(k,w,f); 
    def inv(x,y):            # back from the petal laid flat to how far along and across
        t=np.zeros(len(x)); s=np.full(len(x),.5)
        for _ in range(60): s=.5*s+.5*np.clip(x/(L*long(t)),0,1.02); t=.5*t+.5*np.clip((y-np.polyval(cen,s))/half(s,t),-1,1)
        return s,t
    sd=np.linspace(.16,1,60); ac=np.linspace(-1,1,90); out=np.r_[np.c_[sd*L*long(-1.),np.polyval(cen,sd)-half(sd,-1.)],np.c_[L*long(ac),np.polyval(cen,1)+ac*half(1.,ac)],np.c_[sd*L*long(1.),np.polyval(cen,sd)+half(sd,1.)][::-1]]
    def edge(inset,amp_,wave,kind,N=240,part=None):      # the petal's own outline, drawn in from the edge, with the couple's pattern running along it
        from scipy.ndimage import gaussian_filter1d as gf
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(out,axis=0),axis=1))]; u=np.linspace(0,d[-1],N); p=gf(np.stack([np.interp(u,d,out[:,k]) for k in(0,1)],1),6,axis=0,mode='nearest'); g_=np.gradient(p,axis=0); g_/=np.linalg.norm(g_,axis=1,keepdims=True); m_=np.stack([-g_[:,1],g_[:,0]],1); m_*=np.sign((m_*(p.mean(0)-p)).sum()); n_=max(1,round(d[-1]/wave)); ph=u/d[-1]*n_*np.pi
        k=dict(wave=np.sin(2*ph),scallop=1-2*np.abs(np.sin(ph))**.75,line=0*ph)[kind]; p=p+m_*(inset+amp_*k)[:,None]; j_=slice(None) if part is None else (u/d[-1]>=part[0])&(u/d[-1]<=part[1]); p=p[j_]; return inv(p[:,0],p[:,1])
    up_=1 if (F@V(0,1,0))[1]>0 else -1        # which long side is the upper one
    return dict(edge=edge,up=up_,st=st,F=F,c=c,x0=x0,L=L,cen=cen,co=co,w0=w0,root=root,mid=tip,B=B,at=lambda s,t,off=0:(c+np.stack([x0+np.asarray(s)*L*long(np.asarray(t)),np.polyval(cen,s)+np.asarray(t)*half(np.asarray(s),np.asarray(t)),mid(np.asarray(s),np.asarray(t))+np.sign(off)*thick(np.asarray(s),np.asarray(t))+off],-1)@F.T))
FR=[frill('frillT',1.16,3.2,.10,.62),frill('frillM',1.20,3.2,.10,.42),frill('frillB',1.18,3.2,.10,.40)]
# ---------- the tail. One continuous fin grows from his rump, in each of Mars's three ways ----------
RUMP=V(0,.50,-1.20)
m=trimesh.Trimesh(SS,SF[np.isin(LAB[SF],[NM.index('tail')]).all(1)],process=False)
def topof(x,z): o=np.c_[x,np.full(len(x),3.),z+.20]; l,i,_=m.ray.intersects_location(o,np.tile(V(0,-1,0),(len(o),1)),multiple_hits=False); y=np.full(len(x),np.nan); y[i]=l[:,1]; return y
def fan(n,mm,R,spread,root,height,thick,sc,amp):        # quads run out like a fan's ribs
    s=np.linspace(0,1,n+1)**.95; t=np.linspace(-1,1,mm+1); S_,T_=np.meshgrid(s,t,indexing='ij'); A=T_*spread; r=R(T_)*(1+ss(.55,1,S_)*scal((T_+1)/2,sc,amp)); x=T_*root*(1-S_*.3)+np.sin(A)*r*S_; z=-np.cos(A)*r*S_*1.0; h=height(S_,T_,x,z+RUMP[2]); th=thick(S_,T_); top=h; bot=h-2*th
    bot=np.maximum(bot,np.minimum(.012,top-.02)); o=(n+1)*(mm+1); I=np.arange(o).reshape(n+1,mm+1); v=np.concatenate([np.stack([x,top,z+RUMP[2]],-1).reshape(-1,3),np.stack([x,bot,z+RUMP[2]],-1).reshape(-1,3)]); f=[]
    for i in range(n):
        for j in range(mm): a,b_,c_,d_=I[i,j],I[i+1,j],I[i+1,j+1],I[i,j+1]; f.append([a,d_,c_,b_]); f.append([o+b_,o+c_,o+d_,o+a])
    rim=[*I[:,0],*I[-1,1:],*I[::-1,-1][1:],*I[0,::-1][1:-1]]
    for a,b_ in zip(rim,rim[1:]+rim[:1]): f.append([a,b_,b_+o,a+o])
    st=np.stack([S_,T_],-1).reshape(-1,2); return v,np.array(f),np.r_[st,st]
SP=np.radians(67); RT=lambda t:np.interp(np.abs(t),np.linspace(0,1,9),[2.26,2.27,2.25,2.20,2.14,2.00,1.86,1.72,1.52])
def hsweep(S_,T_,x,z):       # the sculpt's pleats, with its loose scraps and stitching ironed away
    h=topof(x.ravel(),z.ravel()).reshape(x.shape); bad=np.isnan(h); ok=~bad; rr=np.c_[S_[ok]*2.2,T_[ok]*1.3]; h[bad]=0; w=ok*1.; G=np.zeros_like(h); from scipy.ndimage import gaussian_filter as gf
    k=lambda a,s:gf(a,s,mode='nearest'); sm=k(h*w,(1.6,.7))/np.maximum(k(w,(1.6,.7)),1e-3); big=k(h*w,(3,5))/np.maximum(k(w,(3,5)),1e-3); e=ss(.70,.98,np.abs(T_)); hh=sm*(1-e)+big*e; hh=(hh+hh[:,::-1])/2
    pl=(.058+.035*ss(.6,.95,S_))*np.cos(np.pi*9*T_)*ss(.2,.7,S_); root=.78-.10*S_; hh=hh+pl; a=ss(.30,.0,S_); hh=hh*(1-a)+root*a; return np.maximum(hh+.05*ss(.6,1,S_)*np.sin(7*T_),.07+.07*ss(-1,1,np.cos(np.pi*9*T_))*ss(.6,.95,S_))
TAIL={}
def tailw(st,links): return st
v,f,st=fan(24,90,RT,SP,.20,hsweep,lambda s,t:np.interp(s,[0,.15,.5,.92,1],[.22,.14,.085,.066,.020])*np.where(np.abs(t)>.985,.5,1),9,.165); keep('sweep',v,f); TAIL['sweep']=dict(st=st,pts=[RUMP,V(0,.52,-1.70),V(0,.45,-2.25),V(0,.34,-2.80)])
RS=lambda t:np.interp(np.abs(t),np.linspace(0,1,9),[1.22,1.22,1.21,1.19,1.15,1.10,1.03,.96,.86])
def hshort(S_,T_,x,z): return .72-.46*ss(.05,1,S_)+.044*np.cos(np.pi*7*T_)*ss(.25,.8,S_)-.10*np.abs(T_)**2*ss(.0,.6,S_)
v,f,st=fan(16,56,RS,np.radians(62),.19,hshort,lambda s,t:np.interp(s,[0,.2,.6,.9,1],[.21,.14,.090,.068,.020])*np.where(np.abs(t)>.985,.5,1),7,.155); keep('short',v,f); TAIL['short']=dict(st=st,pts=[RUMP,V(0,.50,-1.50),V(0,.40,-1.82),V(0,.32,-2.12)])
# carried in an upward curl: the same scalloped fin, gathered narrower, its end rolling over on itself
CC=CubicSpline(np.linspace(0,1,8),[(0,.50,-1.20),(0,.42,-1.60),(0,.52,-2.02),(0,.88,-2.28),(0,1.28,-2.28),(0,1.53,-2.08),(0,1.48,-1.84),(0,1.28,-1.86)])
def curl(n,mm):
    s=np.linspace(0,1,n+1); t=np.linspace(-1,1,mm+1); v=[];P_=CC(s); D_=nrm(CC(s,1)); X=V(1,0,0); N_=np.cross(D_,X); top,bot=[],[]
    for i,a in enumerate(s):
        w=np.interp(a,[0,.12,.35,.6,.8,.93,1],[.20,.32,.60,.60,.44,.28,.13])*(1+.0*t)*(1+ss(.15,.35,a)*scal(a+.01,6,.14)*np.abs(t)**3); th=np.interp(a,[0,.15,.6,1],[.21,.13,.080,.050])*np.sqrt(np.clip(1-np.abs(t)**4*.80,0,1)); cup=.10*np.abs(t)**2*ss(.1,.5,a)+.022*np.cos(np.pi*4*t)*ss(.2,.6,a)
        p=P_[i]+np.outer(t*w,X)+np.outer(-cup,N_[i]); top.append(p+N_[i]*th[:,None]); bot.append(p-N_[i]*th[:,None])
    o=(n+1)*(mm+1); I=np.arange(o).reshape(n+1,mm+1); v=np.concatenate([np.concatenate(top),np.concatenate(bot)]); f=[]
    for i in range(n):
        for j in range(mm): a,b_,c_,d_=I[i,j],I[i+1,j],I[i+1,j+1],I[i,j+1]; f.append([a,b_,c_,d_]); f.append([o+d_,o+c_,o+b_,o+a])
    rim=[*I[:,0],*I[-1,1:],*I[::-1,-1][1:],*I[0,::-1][1:-1]]
    for a,b_ in zip(rim,rim[1:]+rim[:1]): f.append([b_,a,a+o,b_+o])
    S_,T_=np.meshgrid(s,t,indexing='ij'); st=np.stack([S_,T_],-1).reshape(-1,2); return v,np.array(f),np.r_[st,st]
v,f,st=curl(34,20); vol=lambda v,f:np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,1]],v[f[:,2]])).sum()+np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,2]],v[f[:,3]])).sum(); keep('curl',v,f); TAIL['curl']=dict(st=st,pts=[RUMP,*CC([.30,.52,.74])])
# one closed water-lily bud: a plump round pod of soft petals drawn together into a little knob, as all three corrected views have it
BUD=dict(at=V(.75,.86,-.50),H=.58,R=.335)
def bud(n=22,m=64):
    v=[];P=8; a_=np.linspace(0,np.pi,n+1); ys=np.r_[.40-.40*np.cos(a_[:-4]),.87,.935,.985,1.]
    for y in ys:
        body=np.sqrt(max(0,1-((y-.40)/(.405 if y<.40 else .475))**2))**.90; nib=.20*np.sqrt(max(0,1-(max(0,y-.88)/.121)**2)) if y>.70 else 0; r=max(body,nib); sq=ss(.99,.80,y)
        for j in range(m): f=j/m*2*np.pi; x=(f*P/(2*np.pi)+.5)%1; c_=abs(x-.5)*2; R_=BUD['R']*r*(1+(.035*(1-c_**2)-.115*np.exp(-((c_-1)/.20)**2))*sq*ss(.0,.14,y)); v.append((R_*np.cos(f),y*BUD['H'],R_*np.sin(f)))
    v=np.array(v); K=len(ys); lo,hi=v[:m].mean(0),v[-m:].mean(0); V2=np.r_[v[m:(K-1)*m],[lo],[hi]]; q=[[i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m] for i in range(K-3) for j in range(m)]; L0,H0=len(V2)-2,len(V2)-1; last=(K-3)*m
    for j in range(0,m,2): q.append([L0,j,(j+1)%m,(j+2)%m]); q.append([H0,last+(j+2)%m,last+(j+1)%m,last+j])
    return V2,np.array(q)
v,q=bud(); keep('budflat',v,q); by=nrm(V(.30,.90,-.30)); bx=nrm(V(1,0,0)-by*by[0]); bz=np.cross(bx,by); BR=np.stack([bx,by,bz],1); keep('budL',BUD['at']+v@BR.T,q)
for k in list(OUT):
    v,q,h=OUT[k]; t=vol(v-v.mean(0),q)
    if t<0: OUT[k]=(v,q[:,::-1],h); print('turned',k)
if __name__=='__main__':
    import sys; os.makedirs(H+'/work',exist_ok=True); np.savez(H+'/work/pieces.npz',**{k+'_'+n:a for k,(v,q,h) in OUT.items() for n,a in(('v',v),('q',q),('h',h))})
    pal=dict(head=(242,178,186),torso=(238,168,180),armL=(246,188,194),footL=(246,188,194),frillT=(224,120,146),frillM=(230,130,156),frillB=(218,112,140),sweep=(224,124,150),short=(224,124,150),curl=(224,124,150),budL=(152,190,134))
    for tail in('sweep','short','curl'):
        vs,fs,cs,o=[],[],[],0
        for k in [k for k in OUT if k!='budflat' and (k not in TAIL or k==tail)]:
            v,q,h=OUT[k]
            for s in((1,-1) if k not in('head','torso','sweep','short','curl') else (1,)): t=tri(q); vs.append(v*[s,1,1]); fs.append((t if s>0 else t[:,::-1])+o); cs.append(np.tile(pal[k],(len(v),1))); o+=len(v)
        trimesh.Trimesh(np.vstack(vs),np.vstack(fs),vertex_colors=np.c_[np.vstack(cs),np.full(o,255)],process=False).export(H+f'/work/pieces-{tail}.ply')
    print('verts',o)
