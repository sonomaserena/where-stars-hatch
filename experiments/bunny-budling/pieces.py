"""Step 3. One sewn piece at a time. Each is the sculpt's own surface where it can be seen, closed in a soft round where it can't, so every joint stays open:
head, body and pom-pom are laid again as even quads from the sculpt's own distances; two front legs and two hind legs are cut from it and remeshed (QuadriFlow).
Her left half is used and mirrored, so she comes out even. The sculpted ears are one lump with her cheeks, so each lop is laid by hand along the sculpt's own line, width and sweep:
one padded flap, closed at the crown and opening on its pink lining as it falls, sewn on only at its root. The sculpt grew four buds; she has one folded bud a side, made by hand.
python3 segment.py && python3 pieces.py -> work/pieces.npz, work/pieces.ply"""
import sys,subprocess
if 'bpy' in sys.modules or '--quads' in sys.argv:
    import bpy,numpy as np
    a=sys.argv[sys.argv.index('--quads')+1:]; d=np.load(a[0]); bpy.ops.wm.read_factory_settings(use_empty=True); k=a[1]; v,f=d[k+'_v'],d[k+'_f']; me=bpy.data.meshes.new(k); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-7); bmesh.ops.triangulate(b,faces=b.faces); print('QF',k,'loose seams',sum(not e.is_manifold for e in b.edges)); b.to_mesh(me); o=bpy.data.objects.new(k,me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); m=o.modifiers.new('r','DECIMATE'); m.ratio=.6; bpy.ops.object.modifier_apply(modifier='r')
    r=bpy.ops.object.quadriflow_remesh(mode='FACES',target_faces=int(d[k+'_n']),use_preserve_sharp=False,use_mesh_symmetry=False,seed=1); m=o.data; fs=[list(p.vertices) for p in m.polygons]; print('QF',k,r,len(fs),sum(len(x)!=4 for x in fs)); np.savez(a[0].replace('dense',k+'-quads'),v=np.array([x.co[:] for x in m.vertices]),q=np.array([x if len(x)==4 else x+[x[-1]] for x in fs])); sys.exit()
from segment import *
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
import fast_simplification as fs
D=np.load(H+'/work/parts.npz',allow_pickle=True); SV,SF,LAB,NM=D['v'],D['f'],D['lab'],list(D['names'])
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r): q=(p-np.array(c))/np.array(r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb): a,b=V(*a),V(*b); ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def tri(q): return np.r_[q[:,[0,1,2]],q[:,[0,2,3]]]
_N,_=normals(SV,SF); _r=np.random.default_rng(3); _w=np.full((1,3),1/3); PT=np.concatenate([SV]+[(SV[SF]*w[None,:,None]).sum(1) for w in _w]); PN=np.concatenate([_N]+[nrm((_N[SF]*w[None,:,None]).sum(1)) for w in _w]); PL=np.concatenate([LAB]+[np.where((LAB[SF]==LAB[SF[:,:1]]).all(1),LAB[SF[:,0]],-1)]); ALLT=cKDTree(PT)
TR_={}
def near(names): 
    k=tuple(names)
    if k not in TR_: TR_[k]=cKDTree(PT[np.isin(PL,[NM.index(n) for n in names])])
    return TR_[k]
def solid(p): d,i=ALLT.query(p,k=4,workers=-1); w=1/np.maximum(d,1e-4); s=(np.einsum('ijk,ijk->ij',p[:,None]-PT[i],PN[i])*w).sum(1)/w.sum(1); far=d[:,0]; return np.where(far>.04,np.sign(s)*far,s)
def own(p,mine,rest): a=near(mine).query(p,workers=-1)[0]; b=near(rest).query(p,workers=-1)[0]; return (a-b)/2
REST=lambda *m:[n for n in NM if n not in m]
def grid(lo,hi,h): ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1); return g,g.reshape(-1,3)
DENSE={}
def piece(k,lo,hi,h,quads,fn,blur=1.1,twin=False,floor=True):
    fold=lambda p:np.c_[np.sqrt(p[:,0]**2+.0006),p[:,1:]] if twin else p
    cg,cp=grid(lo,np.array(hi)+4*h,4*h); c=fn(fold(cp)).reshape(cg.shape[:-1]); g,p=grid(lo,hi,h)       # a coarse look first, then the detail only close to the surface
    from scipy.ndimage import map_coordinates
    d=map_coordinates(c,((p-np.array(lo))/(4*h)).T,order=1,mode='nearest'); i=np.abs(d)<7.5*h; d[i]=fn(fold(p[i]))
    if floor: d=smax(d,.004-p[:,1],.03)
    d=gaussian_filter(d.reshape(g.shape[:-1]),blur); v,t,_,_=marching_cubes(d.astype('f4'),0,spacing=(h,)*3,allow_degenerate=False); v=v+np.array(lo)
    m=trimesh.Trimesh(v,t,process=False); b=m.split(only_watertight=False); m=max(b,key=lambda x:len(x.faces)) if len(b)>1 else m; v,t=np.array(m.vertices),np.array(m.faces); vol=np.einsum('ij,ij->i',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]])).sum(); t=t if vol>0 else t[:,::-1]
    DENSE[k]=(v,t,quads); print(f'{k:6s} dense {len(t)}',v.min(0).round(2),v.max(0).round(2),flush=True)
# ---------- what each piece is ----------
def cube(n):      # a cube blown round, so it is all quads
    g=np.tan(np.linspace(-1,1,n+1)*np.pi/4); vs,qs,o=[],[],0
    for a in range(3):
        for s in(1,-1):
            A,B=np.meshgrid(g,g,indexing='ij'); p=np.zeros((n+1,n+1,3)); p[...,a]=s; p[...,(a+1)%3]=A; p[...,(a+2)%3]=B; vs.append(p.reshape(-1,3)); i=np.arange((n+1)**2).reshape(n+1,n+1); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); qs.append((q if s>0 else q[:,::-1])+o); o+=(n+1)**2
    v=nrm(np.vstack(vs)); u,f,inv=np.unique(np.round(v,5),axis=0,return_index=True,return_inverse=True); return v[f],inv.reshape(-1)[np.vstack(qs)]
def round_(c,pts,n,prior=None,hold=.02,soft=1.,cut=None):
    """A round piece, felt from its middle: how far out the sculpt's own points lie each way, and the smoothest sheet across whatever was hidden. prior(d) is where the surface ought to be where nothing is known."""
    from scipy.sparse import eye,diags as dg
    from scipy.sparse.linalg import spsolve
    u,q=cube(n); u[np.abs(u[:,0])<1e-6,0]=0; p=np.vstack([pts,pts*[-1,1,1]])-c; r=np.linalg.norm(p,axis=1); d=p/r[:,None]; T=cKDTree(d); sp=np.pi/2/n
    dist,i=T.query(u,k=24); w=np.exp(-(dist/(.55*sp))**2)*(dist<1.6*sp); known=w.sum(1)>.35; val=np.where(known,(r[i]*w).sum(1)/np.maximum(w.sum(1),1e-9),0)
    L=lap(tri(q),len(u))-eye(len(u)); A=(L.T@L)*40*soft; pr=np.array([prior(x) for x in u]) if prior else val.mean()*np.ones(len(u)); wt=np.where(known,1.,hold if prior else 0.); x=spsolve((A+dg(wt)).tocsc(),wt*np.where(known,val,pr)); x=.5*(x+x[cKDTree(u).query(u*[-1,1,1])[1]])
    print('   round',len(q),'quads; seen',f'{known.mean():.0%}'); return u*x[:,None]+c,q
_lab=lambda *k:np.isin(LAB,[NM.index(x) for x in k])
def rellipse(c,r):     # how far out an ellipsoid lies along d
    r=np.array(r,float); return lambda d:1/np.linalg.norm(d/r)
def headmesh():
    p=SV[_lab('head')]; p=p[~((np.abs(p[:,0])>.33)&(p[:,1]>2.72)&(np.abs(p[:,2]-.1)<.55))]; p=p[p[:,1]>1.40]; ear=near(['earL','earR']).query(p)[0]; p=p[ear>.07]; p=p[~((np.abs(p[:,0])<.13)&((p[:,2]<.75)|(p[:,1]>2.5)))]; c=V(0,2.12,.30); v,q=round_(c,p,34,hold=0.)
    d=v-c; az=np.degrees(np.arctan2(np.abs(d[:,0]),d[:,2])); el=np.degrees(np.arcsin(d[:,1]/np.linalg.norm(d,axis=1))); k=.085*np.exp(-((az-40)/17)**2-((el+12)/24)**2); return c+d*(1+k)[:,None],q      # the sculpt's face comes to a prow seen from above; the sheet's three-quarter view is rounder
def torsomesh():
    p=SV[_lab('torsoL','torsoR')]; d=near(['armL','armR','legL','legR','budL','budR','head','tail']).query(p)[0]; p=p[(d>.09)&(p[:,1]>.10)]; c=V(0,.72,-.10)
    def prior(d):      # a pear: a full seat, narrowing to a neck that goes up inside his head
        from math import sqrt
        t=np.linspace(.02,1.3,90); x=c+d*t[:,None]; q=smin(ell(x,(0,.52,-.12),(.88,.53,.69)),smin(ell(x,(0,.94,.20),(.68,.54,.66)),cap(x,(0,1.2,.05),(0,1.52,.10),.42,.34),.15),.2); k=np.argmax(q>0) or 89; return t[k]
    v,q=round_(c,p,22,prior,hold=.5,soft=.6); v[:,1]=smax(v[:,1],.03,.06); return v,q
def pommesh():      # as round and as big as the sculpt's pom, worked all over in little popcorn loops, as the sheet has it
    u,q=cube(27); i=np.arange(96)+.5; ph=np.arccos(1-2*i/96); th=np.pi*(1+5**.5)*i; B=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); B=nrm(B+np.random.default_rng(5).normal(size=B.shape)*.035); d=np.sort(np.arccos(np.clip(u@B.T,-1,1)),1); k=np.sqrt(np.clip(1-(d[:,0]/.245)**2,0,1))
    r=.355+.095*k; v=V(0,.455,-1.07)+u*r[:,None]*V(1.06,1.,.98); v[:,1]=smax(v[:,1],.012,.03); return v,q
# ---- an ear: her own left. Along it: where its middle runs, half its width, which way its lining looks (0 straight out to her side, 90 straight ahead), and how padded it is ----
EU=[0,.09,.20,.33,.46,.59,.72,.85,1.]
EC=[(.30,2.72,.10),(.58,2.785,.11),(.865,2.60,.10),(1.10,2.25,.08),(1.285,1.86,.06),(1.42,1.52,.04),(1.535,1.18,.02),(1.63,.86,.00),(1.71,.52,-.02)]
EW=[.20,.30,.39,.470,.525,.545,.525,.45,.10]; EQ=[0,4,14,29,39,44,46,47,47]; ETB=[.13,.16,.17,.165,.155,.145,.135,.12,.05]; ETF=[.11,.14,.15,.140,.130,.120,.110,.10,.05]
LO,LI=(.255,.915)                                     # where along it the pink starts and ends
from scipy.interpolate import PchipInterpolator as Pc,CubicSpline
_c=CubicSpline(EU,np.array(EC)); _w,_q,_tb,_tf=(Pc(EU,a) for a in(EW,EQ,ETB,ETF))
def width(u): u=np.asarray(u,float); return _w(np.minimum(u,.85))*np.sqrt(np.clip(1-np.clip((u-.80)/.20,0,1)**2.2,0,1))
def frame(u):       # where the ear is at u, which way it runs, across it (toward its front edge) and out of its lining
    u=np.atleast_1d(u); a=nrm(_c(u,1)); q=np.radians(_q(u)); n0=nrm(np.stack([-a[:,1],a[:,0],0*q],-1)); z=np.cross(a,n0); n=n0*np.cos(q)[:,None]+z*np.sin(q)[:,None]; return _c(u),a,np.cross(a,n),n      # its lining looks up where it leaves her crown and rolls outward as it falls
def lining(u):      # the pink, across the ear: from its rear edge to its front edge, -1..1
    k=np.clip((u-LO)/.40,0,1)**.85; k=k*k*(3-2*k)*.5+k*.5; e=np.sqrt(np.clip(1-np.clip((u-(LI-.17))/.17,0,1)**2.4,0,1)); f=.80-.03*ss(.3,.6,u); r=f-.10-(f-.10+.66)*k; m=(f+r)/2; return m+(r-m)*e,m+(f-m)*e
def earpoint(u,s,top,pink=None):   # a point of her ear: u along, s across, on its lining side (top) or its back
    u,s=np.asarray(u,float),np.asarray(s,float); c,a,S,N=frame(u.reshape(-1)); sh=u.shape; w=width(u).reshape(-1); s_=s.reshape(-1); k=np.sqrt(np.clip(1-s_*s_,0,1)); tb,tf=_tb(u).reshape(-1)*np.clip(w/.30,0,1)**.6,_tf(u).reshape(-1)*np.clip(w/.30,0,1)**.6
    if top:
        r,f=lining(u.reshape(-1)); d=np.minimum(s_-r,f-s_)*w; dip=ss(0,.085,d)*ss(LO,LO+.08,u.reshape(-1))*ss(LI+.01,LI-.05,u.reshape(-1)); h=tf*k**.62*(1+.12*np.exp(-((d+.05)/.05)**2)); h=h*(1-dip)+(.018-.02*k)*dip
    else: h=-tb*k**.75
    cup=.10*w*s_*s_       # both edges come round a little toward the lining
    return (c+S*(s_*w)[:,None]+N*(h+cup)[:,None]).reshape(*sh,3)
def earmesh(nu=44,nb=9,nl=12,nf=5,nk=18):
    u=1-(1-np.linspace(0,1,nu+1))**1.12; u=np.clip(u,0,.9985); r,f=lining(u); ease=lambda n:np.linspace(0,1,n+1)
    top=np.concatenate([-1+(r[:,None]+1)*np.sin(ease(nb)*np.pi/2)[None]**1. if False else -1+(r[:,None]+1)*(1-np.cos(ease(nb)*np.pi/2))[None]*1.0,r[:,None]+(f-r)[:,None]*(.5-.5*np.cos(ease(nl)*np.pi))[None][:,1:],f[:,None]+(1-f)[:,None]*np.sin(ease(nf)*np.pi/2)[None][:,1:]],1)
    bot=np.cos(ease(nk)*np.pi)[None].repeat(nu+1,0)[:,1:-1]; U=lambda s:np.repeat(u[:,None],s.shape[1],1); ring=np.concatenate([earpoint(U(top),top,True),earpoint(U(bot),bot,False)],1); m=ring.shape[1]; v=ring.reshape(-1,3)
    s=np.concatenate([top,bot],1); cut=np.full(ring.shape[:2],1.); w=width(u)[:,None]; cut[:,:top.shape[1]]=-np.minimum(top-r[:,None],f[:,None]-top)*w; lim=np.minimum(u-LO,LI-u)[:,None]*2.4; cut[:,:top.shape[1]]=np.maximum(cut[:,:top.shape[1]],-lim)
    q=[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(nu) for j in range(m)]
    for i,ord_ in((0,1),(nu,-1)):       # close each end
        o=len(v); v=np.vstack([v,ring[i].mean(0)]); q+=[[i*m+(j+1)%m,i*m+j,o,o][::1] if ord_>0 else [i*m+j,i*m+(j+1)%m,o,o] for j in range(m)]
    au=np.r_[np.repeat(u,m),0,1]; q=outward(v,np.array(q)); return v,q,np.r_[cut.reshape(-1),1,1],au,np.r_[s.reshape(-1),0,0]
def shell(top,bot):          # two sheets of felt with a shared edge
    nu,nw=top.shape[0]-1,top.shape[1]-1; A=(nu+1)*(nw+1); idb=lambda i,j:i*(nw+1)+j if j in(0,nw) else A+i*(nw-1)+j-1; vv=np.r_[top.reshape(-1,3),bot[:,1:-1].reshape(-1,3)]; it=lambda i,j:i*(nw+1)+j
    q=[[it(i,j),it(i+1,j),it(i+1,j+1),it(i,j+1)] for i in range(nu) for j in range(nw)]+[[idb(i,j),idb(i,j+1),idb(i+1,j+1),idb(i+1,j)] for i in range(nu) for j in range(nw)]
    for i,s_ in((0,1),(nu,-1)): q+=[[it(i,j),it(i,j+1),idb(i,j+1),idb(i,j)][::s_] for j in range(nw)]
    return vv,np.array(q)
def outward(v,q): c=v[tri(q)]-v.mean(0); return q if np.einsum('ij,ij->i',c[:,0],np.cross(c[:,1],c[:,2])).sum()>0 else q[:,::-1]
def f_arm(p): d=smax(solid(p),own(p,['armL'],REST('armL')),.04); d=smax(d,.012-p[:,0],.02); up=cap(p,(.395,.62,.74),(.46,1.06,.24),.305,.30); d=smin(d,up,.06); k=ss(.60,.95,p[:,1]+.25*(.6-p[:,2])); d=d*(1-k)+up*k; return smax(d,np.minimum(cap(p,(.35,.24,.98),(.41,.72,.72),.40,.38),cap(p,(.41,.72,.72),(.45,1.06,.26),.38,.33)),.05)
def f_leg(p): d=smax(solid(p),own(p,['legL'],REST('legL')),.04); d=smin(d,ell(p,(.66,.48,-.18),(.40,.44,.50)),.12); return smax(d,smin(ell(p,(.68,.50,-.16),(.48,.53,.63)),cap(p,(.74,.20,.05),(.78,.20,.58),.27,.28),.12),.05)
# one folded bud, standing on y: plump felt petals wrapped round each other and not yet open, an almond with one soft point, as CH-28 draws it
BUD=dict(H=.80,R=.235,flat=.74); PETAL=[(1.57,.90,1.02,.0,0),(4.71,.90,1.02,.0,0),(0,1.0,.98,.040,0),(3.1416,1.0,.98,.040,0)]      # which way it faces, how high, half width round the bud, how far out it lies, flare. The last two are the broad ones: one looks back, one looks ahead
UVS=[]
def budmesh(nu=18,nw=14):
    UVS.clear(); uv=UVS
    body=lambda y:BUD['R']*np.interp(y,[0,.05,.12,.24,.38,.50,.64,.78,.90,.97,1],[.16,.30,.56,.86,1.,.98,.84,.58,.28,.10,.02]); vs,qs,o=[],[],0; r0=gaussian_filter(body(np.linspace(0,1,201)),4); r0[-6:]*=np.linspace(1,.35,6)
    for i,(c0,y1,w,lay,fl) in enumerate(PETAL):
        u=np.linspace(0,1,nu+1); W=np.cos(np.linspace(0,np.pi,nw+1))[::-1]; U,W=np.meshgrid(u,W,indexing='ij'); hp=np.interp(U,[0,.10,.28,.45,.62,.78,.90,1],[1.3,1.45,1.52,1.52,1.46,1.30,.95,.35])*w; Y=U*y1; r=np.interp(Y,np.linspace(0,1,201),r0)
        a=c0+W*hp; k=np.sqrt(np.clip(1-W*W,0,1)); arc=np.abs(W)*hp*r; tp=1-.7*ss(.7,1,U); out=r+lay*tp*np.clip(U*6,.3,1)+.016*k**.6*tp+.006*np.exp(-((np.abs(W)-.90)/.07)**2)*ss(.05,.2,U)*tp; inn=np.maximum(out-.018*tp-.022*tp*k*np.clip(r/BUD['R'],0,1),.002)
        P=lambda R_:np.stack([R_*np.cos(a)*BUD['flat'],Y*BUD['H'],R_*np.sin(a)],-1); v,q=shell(P(out),P(inn)); q=outward(v,q); vs.append(v); qs.append(q+o); o+=len(v); g=np.stack([W*hp*r+(0 if i>1 else 9),Y*BUD['H']],-1); uv+=[g.reshape(-1,2),g[:,1:-1].reshape(-1,2)]
    m=10; t=np.arange(m)/m*2*np.pi; pr=[(.001,-.035),(.034,-.03),(.048,.0),(.045,.04),(.03,.07)]; v=np.array([[r*np.cos(x),y,r*np.sin(x)] for r,y in pr for x in t]); q=np.array([[k*m+j,(k+1)*m+j,(k+1)*m+(j+1)%m,k*m+(j+1)%m] for k in range(len(pr)-1) for j in range(m)]); vs.append(v); qs.append(outward(v,q)+o); uv.append(np.full((len(v),2),9.))      # the little knot it's sewn on by
    return np.vstack(vs),np.vstack(qs)
BUDAT=V(.25,1.18,-.43); by=nrm(V(.80,-.03,.14)); bx=nrm(V(-.10,.30,-1)); bx=nrm(bx-by*(bx@by)); bz=np.cross(bx,by); BR=np.stack([bx,by,bz],1)
# the other two tails the charts can give her: a lock of wool curling up out of the pom, and a long combed plume
def lock(path,r,nu=26,m=12,wave=.0):
    c=CubicSpline(np.linspace(0,1,len(path)),np.array(path,float)); u=np.linspace(0,1,nu+1); C=c(u); T=nrm(c(u,1)); N=V(1,0,0)-T*T[:,:1]; 
    if np.linalg.norm(N,axis=1).min()<.3: N=np.cross(T,V(0,0,1))
    N=nrm(N); B=np.cross(T,N); R_=np.interp(u,np.linspace(0,1,len(r)),r); t=np.arange(m)/m*2*np.pi; rr=R_[:,None]*(1+wave*np.sin(t*4+u[:,None]*5)); v=(C[:,None]+rr[...,None]*(np.cos(t)[None,:,None]*N[:,None]+np.sin(t)[None,:,None]*B[:,None])).reshape(-1,3)
    q=[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(nu) for j in range(m)]; o=len(v); v=np.vstack([v,C[0],C[-1]]); q+=[[(j+1)%m,j,o,o] for j in range(m)]+[[nu*m+j,nu*m+(j+1)%m,o+1,o+1] for j in range(m)]; return v,outward(v,np.array(q))
def curlmesh(): return lock([(.02,.34,-1.16),(-.24,.48,-1.23),(-.40,.72,-1.22),(-.39,.98,-1.20),(-.23,1.14,-1.19),(-.06,1.07,-1.19),(-.06,.94,-1.20),(-.15,.93,-1.21)],[.20,.24,.225,.19,.155,.12,.085,.03],40,16,.075)
def plumemesh():
    vs,qs,o=[],[],0
    for a,(dx,dy,l,r) in enumerate([(0,0,1.,.20),(.05,.13,.90,.17),(-.02,-.12,.94,.17),(.10,.22,.72,.13),(-.08,.05,1.07,.15),(.0,-.20,.78,.13)]):
        L=l; p=[(0+dx*.3,.45+dy*.5,-1.05),(-.22*L+dx*.3,.56+dy*.9,-1.24),(-.50*L,.50+dy*1.0,-1.33),(-.78*L,.33+dy*.8,-1.34),(-1.00*L,.20+dy*.45,-1.30),(-1.16*L,.26+dy*.2,-1.24)]; v,q=lock(p,[r*.9,r*1.15,r*1.1,r*.9,r*.6,.02],24,12,.09); v[:,1]=np.maximum(v[:,1],.02); vs.append(v); qs.append(q+o); o+=len(v)
    return np.vstack(vs),np.vstack(qs)
if __name__=='__main__':
    only=sys.argv[1:]
    J=dict(armL=lambda:piece('armL',(-.05,-.03,-.15),(.95,1.45,1.42),.0135,2300,f_arm),legL=lambda:piece('legL',(.12,-.03,-.90),(1.22,1.12,.92),.0145,2500,f_leg))
    for k,g in J.items(): g() if not only or k in only else None
    P=H+'/work/dense.npz'; R=[]
    if DENSE: np.savez(P,**{k+'_'+n:a for k,(v,t,q) in DENSE.items() for n,a in(('v',v),('f',t),('n',q))}); R=[subprocess.Popen(['blender','-b','--python',os.path.abspath(__file__),'--','--quads',P,k],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for k in DENSE]
    for r in R: o=r.communicate()[0]; print('\n'.join(l for l in o.splitlines() if 'QF' in l or 'Error' in l))
    OUT=dict(np.load(H+'/work/pieces.npz')) if only and os.path.exists(H+'/work/pieces.npz') else {}
    for k,(dv,dt,_) in DENSE.items():
        z=np.load(f'{H}/work/{k}-quads.npz'); v,q=z['v'],z['q']; dn,_=normals(dv,dt); L=lap(tri(q),len(v)); M=trimesh.Trimesh(dv,dt,process=False); T=cKDTree(dv)
        for it in range(3): v=v+.35*(L@v-v) if it<2 else v; v=trimesh.proximity.closest_point(M,v)[0]
        d,i=T.query(v,k=6); n=nrm((dn[i]*(1/np.maximum(d,1e-3))[...,None]).sum(1)); fn=normals(v,tri(q))[1]
        if (fn*n[tri(q)[:,0]]).sum()<0: q=q[:,::-1]
        OUT.update({k+'_v':v,k+'_q':q,k+'_n':n})
    def keep(k,v,q,**e): q=outward(v,q); OUT.update({k+'_v':v,k+'_q':q,k+'_n':normals(v,tri(q))[0],**{k+'_'+a:b for a,b in e.items()}})
    keep('head',*headmesh()); keep('torso',*torsomesh()); keep('pom',*pommesh()); ev,eq,ec,eu,es=earmesh(); keep('earL',ev,eq,cut=ec,u=eu,s=es); keep('curl',*curlmesh()); keep('plume',*plumemesh())
    bv,bq=budmesh(); keep('bud',bv,bq,uv=np.vstack(UVS)); np.savez(H+'/work/pieces.npz',**OUT)
    for k in('head','torso','armL','legL','pom','earL','curl','plume','bud'): q=OUT[k+'_q']; e=np.sort(np.concatenate([q[:,[a,b]] for a,b in((0,1),(1,2),(2,3),(3,0))]),1); _,c=np.unique(e[e[:,0]!=e[:,1]],axis=0,return_counts=True); print(f'{k:6s} quads {len(q)} points {len(OUT[k+"_v"])} open edges {(c==1).sum()} bad {(c>2).sum()}')
    pal=dict(head=(240,214,186),torso=(226,196,166),earL=(236,206,176),armL=(246,222,196),legL=(232,202,172),pom=(252,238,220)); 
    if os.environ.get('TAIL'): pal[os.environ['TAIL']]=(252,238,220)
    vs,fa,cs,o=[],[],[],0
    for k in pal:
        for s in((1,-1) if k[-1]=='L' else (1,)): v,t=OUT[k+'_v'],tri(OUT[k+'_q']); vs.append(v*[s,1,1]); fa.append((t if s>0 else t[:,::-1])+o); c=np.tile(pal[k],(len(v),1)); c[OUT['earL_cut']<0 if k=='earL' else slice(0,0)]=(232,150,140); cs.append(c); o+=len(v)
    for s in(1,-1): v=BUDAT+OUT['bud_v']@BR.T; t=tri(OUT['bud_q']); t=t if np.linalg.det(BR)*s>0 else t[:,::-1]; vs.append(v*[s,1,1]); fa.append(t+o); cs.append(np.tile((246,160,130) if s>0 else (173,148,214),(len(v),1))); o+=len(v)
    trimesh.Trimesh(np.vstack(vs),np.vstack(fa),vertex_colors=np.c_[np.vstack(cs),np.full(o,255)],process=False).export(H+'/work/pieces.ply'); print('points',o)
