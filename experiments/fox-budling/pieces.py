"""Step 3. One sewn piece at a time. Each is the sculpt's own surface where it can be seen, closed in a soft round where it can't, so every joint stays open:
head, two ears, body, ruff, two front legs, two hind legs. His left half is used and mirrored, so he comes out even. The brush is made straight, for its six bones to
curl, tuck or sweep, and there is one folded bud a side (the sculpt grew two). QuadriFlow then lays even quads over each, and they are settled back onto the full-detail surface.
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
def piece(k,lo,hi,h,quads,fn,blur=.6,twin=False,floor=True):
    fold=lambda p:np.c_[np.sqrt(p[:,0]**2+.0006),p[:,1:]] if twin else p
    cg,cp=grid(lo,np.array(hi)+4*h,4*h); c=fn(fold(cp)).reshape(cg.shape[:-1]); g,p=grid(lo,hi,h)       # a coarse look first, then the detail only close to the surface
    from scipy.ndimage import map_coordinates
    d=map_coordinates(c,((p-np.array(lo))/(4*h)).T,order=1,mode='nearest'); i=np.abs(d)<7.5*h; d[i]=fn(fold(p[i]))
    if floor: d=smax(d,.004-p[:,1],.03)
    d=gaussian_filter(d.reshape(g.shape[:-1]),blur); v,t,_,_=marching_cubes(d.astype('f4'),0,spacing=(h,)*3,allow_degenerate=False); v=v+np.array(lo)
    m=trimesh.Trimesh(v,t,process=False); b=m.split(only_watertight=False); m=max(b,key=lambda x:len(x.faces)) if len(b)>1 else m; v,t=np.array(m.vertices),np.array(m.faces); vol=np.einsum('ij,ij->i',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]])).sum(); t=t if vol>0 else t[:,::-1]
    DENSE[k]=(v,t,quads); print(f'{k:6s} dense {len(t)}',v.min(0).round(2),v.max(0).round(2),flush=True)
# ---------- what each piece is ----------
def f_head(p):
    d=smax(solid(p),own(p,['head'],REST('head')),.05); d=smin(d,ell(p,(0,1.96,-.02),(.80,.62,.80)),.10)
    for a,b,r in((V(.84,1.83,-.04),V(1.17,1.87,-.16),.16),(V(.80,1.68,.06),V(1.11,1.62,-.02),.13)): x=p*[1,1,1]; x[:,0]=np.abs(x[:,0]); d=smin(d,cap(x,a,b,r,.034),.08)      # two pointed tufts to each cheek
    return d
def f_torso(p):
    d=smax(solid(p),own(p,['torsoL','torsoR'],REST('torsoL','torsoR')),.05); c=smin(ell(p,(0,.56,-.26),(.64,.55,.49)),ell(p,(0,1.00,.06),(.52,.45,.46)),.25); c=smin(c,cap(p,(0,1.1,.0),(0,1.36,.0),.36,.26),.12); return smax(smax(smin(d,c,.10),c-.055,.06),-.745-p[:,2],.06)      # no more belly than he needs: nothing hangs between his legs when he stands
# the ruff is cream leaves of felt laid over each other round a narrow collar, where the sheet has them: (where it is sewn, where its point falls, which way it faces, half width, how far it bows out)
LEAF=[((0,1.28,.47),(0,.50,.66),(0,.1,1),.235,.13),                                                          # the long one at the bottom of the bib
 ((.18,1.28,.46),(.29,.69,.66),(.24,.1,1),.205,.13),((.36,1.27,.36),(.50,.88,.52),(.6,.1,.8),.175,.12),          # the tier beneath
 ((.48,1.26,-.10),(.77,.79,-.12),(1,.35,-.05),.20,.08),((.43,1.27,-.34),(.53,.90,-.60),(.7,.35,-.7),.18,.07),    # over the shoulder, under the bud
 ((.15,1.34,-.40),(.28,.99,-.72),(.28,.35,-1),.185,.06),((0,1.35,-.40),(0,.94,-.78),(0,.35,-1),.20,.09),          # down the back of the neck
 ((.45,1.34,.12),(.72,1.00,.20),(1,.3,.16),.19,.08),                                                            # the upper tier, from the side to the middle
 ((.27,1.35,.39),(.43,.97,.68),(.52,.15,.95),.20,.13),((0,1.37,.46),(0,.90,.80),(0,.15,1),.235,.145)]
def leaf(a,p,n,hw,bow,nu=14,nw=10,th=.046):
    a,p,n=V(*a),V(*p),nrm(V(*n)); d=p-a; ln=np.linalg.norm(d); t=d/ln; n=nrm(n-t*(n@t)); sd=np.cross(n,t); u=np.linspace(0,1,nu+1); w=np.cos(np.linspace(0,np.pi,nw+1))[::-1]; U,W=np.meshgrid(u,w,indexing='ij')
    hp=np.interp(u,[0,.15,.3,.45,.58,.70,.80,.88,.95,1],[.58,.77,.92,1.,.98,.90,.74,.54,.30,.03]); hp=gaussian_filter(hp,.5,mode='nearest')[:,None]*hw; up=(bow*np.sin(np.pi*np.clip(u,0,1)**.85))[:,None]; c=a+U[...,None]*d+up[...,None]*n
    k=np.sqrt(np.clip(1-W*W,0,1)); tk=th*np.clip(hp/hw*1.5,.25,1)*k; rb=np.exp(-(W*hp/.020)**2)*ss(0,.15,U)*ss(1.,.8,U); vein=np.cos((U*ln-np.abs(W)*hp*.9)/.085*2*np.pi)*np.clip(np.abs(W)*3,0,1)*k*k; cup=-.28*hp*W*W       # a midrib groove, faint veins, edges turned a little down
    return shell(c+(W*hp)[...,None]*sd+(tk-.016*rb+.0035*vein+cup)[...,None]*n,c+(W*hp)[...,None]*sd+(-.75*tk+cup)[...,None]*n)
def shell(top,bot):          # two sheets of felt with a shared edge
    nu,nw=top.shape[0]-1,top.shape[1]-1; A=(nu+1)*(nw+1); idb=lambda i,j:i*(nw+1)+j if j in(0,nw) else A+i*(nw-1)+j-1; vv=np.r_[top.reshape(-1,3),bot[:,1:-1].reshape(-1,3)]; it=lambda i,j:i*(nw+1)+j
    q=[[it(i,j),it(i+1,j),it(i+1,j+1),it(i,j+1)] for i in range(nu) for j in range(nw)]+[[idb(i,j),idb(i,j+1),idb(i+1,j+1),idb(i+1,j)] for i in range(nu) for j in range(nw)]
    for i,s_ in((0,1),(nu,-1)): q+=[[it(i,j),it(i,j+1),idb(i,j+1),idb(i,j)][::s_] for j in range(nw)]
    return vv,np.array(q)
def outward(v,q): c=v[tri(q)]-v.mean(0); return q if np.einsum('ij,ij->i',c[:,0],np.cross(c[:,1],c[:,2])).sum()>0 else q[:,::-1]
def ruffmesh():
    vs,qs,ids,o=[],[],[],0
    def add(v,q,i):
        nonlocal o
        q=outward(v,q); vs.append(v); qs.append(q+o); ids.append(np.full(len(v),i)); o+=len(v)
    for i,(a,p,n,w,b) in enumerate(LEAF):
        for s_ in((1,-1) if p[0] else (1,)): add(*leaf([a[0]*s_,*a[1:]],[p[0]*s_,*p[1:]],[n[0]*s_,*n[1:]],w,b),i)
    m=40; th=np.arange(m)/m*2*np.pi; pr=[(.40,1.40),(.46,1.41),(.505,1.37),(.54,1.27),(.55,1.19),(.49,1.17),(.40,1.20)]; K=len(pr); v=np.array([[r*np.sin(t),y,r*np.cos(t)*1.0+.0] for r,y in pr for t in th]); q=np.array([[k*m+j,k*m+(j+1)%m,((k+1)%K)*m+(j+1)%m,((k+1)%K)*m+j] for k in range(K) for j in range(m)])
    q=q if np.einsum('ij,ij->',normals(v,tri(q))[0][2*m:3*m],v[2*m:3*m]*[1,0,1])>0 else q[:,::-1]; vs.append(v); qs.append(q+o); ids.append(np.full(len(v),99)); return np.vstack(vs),np.vstack(qs),np.concatenate(ids)
def f_ear(p): d=smax(solid(p),own(p,['earL'],REST('earL')),.03); return smin(d,ell(p,(.66,2.22,-.38),(.25,.26,.17)),.10)
def f_arm(p): d=smax(solid(p),own(p,['armL'],REST('armL')),.04); d=smax(d,.005-p[:,0],.02); d=smin(d,cap(p,(.26,.55,.42),(.29,.98,.13),.185,.165),.12); return smax(d,np.minimum(cap(p,(.235,.16,.44),(.28,.60,.33),.25,.245),cap(p,(.28,.60,.33),(.29,.98,.13),.245,.19)),.05)
def f_leg(p): d=smax(solid(p),own(p,['legL'],REST('legL')),.04); d=smin(d,ell(p,(.50,.42,-.22),(.29,.38,.42)),.12); return smax(d,smin(ell(p,(.53,.47,-.19),(.37,.49,.50)),cap(p,(.56,.13,-.02),(.56,.13,.25),.20,.22),.12),.05)
# the brush, straight out behind: as plump as the sculpt's, which is .56 through the thick of it, narrowing to one soft point
TR=V(0,.34,-.62); LT=1.62; TN=6; TJ=[0,.17,.34,.51,.67,.83]; _RS=[0,.08,.20,.36,.52,.66,.78,.88,.95,.985,1.]; _RR=[.17,.24,.365,.475,.525,.490,.385,.250,.130,.065,.025]
def tails(p): return (TR[2]-p[...,2])/LT
def f_tail(p):
    from scipy.interpolate import PchipInterpolator as Pc
    s=tails(p); a=np.arctan2(p[:,0],p[:,1]-TR[1]); r=Pc(_RS,_RR)(np.clip(s,0,1)); r=r*(1+.030*np.sin(a*5+s*5.)*ss(.25,.5,s)*ss(1.,.85,s)+.018*np.sin(a*9-s*7)*ss(.2,.4,s)*ss(1,.9,s)); q=np.hypot(p[:,0],p[:,1]-TR[1]); d=(q-r)*.82; return smax(np.maximum(d,-s*LT-.14),(s-1.005)*LT,.02)
# one folded bud, standing on y: plump felt petals wrapped round each other and not yet open, their points just parting, each with a midrib and veins
BUD=dict(H=.74,R=.190); PETAL=[(.2,1.0,1.0,0,.10),(2.3,.97,1.0,0,.10),(4.4,.99,1.0,0,.10),(1.25,.90,1.02,.030,.16),(3.35,.86,1.02,.032,.20),(5.45,.90,1.02,.034,.16),(.35,.66,.80,.064,.10),(2.9,.62,.78,.066,.10)]      # which way it faces, how high, half width round the bud, how far out it lies, how its point flares
UVS=[]
def budmesh(nu=15,nw=12):
    UVS.clear(); uv=UVS      # uv: how far from the petal's middle rib, and how far up it, for its sewn veins
    body=lambda y:BUD['R']*np.interp(y,[0,.06,.15,.28,.40,.55,.70,.84,.94,1],[.30,.52,.80,.98,1.,.92,.72,.44,.20,.05]); vs,qs,ids,o=[],[],[],0
    for i,(c0,y1,w,lay,fl) in enumerate(PETAL):
        u=np.linspace(0,1,nu+1); W=np.cos(np.linspace(0,np.pi,nw+1))[::-1]; U,W=np.meshgrid(u,W,indexing='ij'); hp=np.interp(U,[0,.12,.28,.45,.6,.75,.87,.95,1],[.75,.95,1.1,1.1,1.0,.80,.52,.25,.02])*w; Y=U*y1; r0=gaussian_filter(body(np.linspace(0,1,201)),4); r=np.interp(Y,np.linspace(0,1,201),r0)
        a=c0+W*hp*np.minimum(1.,.55+.45*r/BUD['R']+.0)*1.05; k=np.sqrt(np.clip(1-W*W,0,1)); arc=np.abs(W)*hp*r; rb=np.exp(-(arc/.016)**2)*ss(.02,.15,U)*ss(1,.85,U); vein=np.cos((Y*BUD['H']-arc*.8)/.062*2*np.pi)*k*k*np.clip(np.abs(W)*4,0,1); f=fl*.10*np.clip(U-.62,0,1)**1.6*1.9
        tp=1-.75*ss(.55,1,U); out=r+lay*tp*np.clip(U*6,.3,1)*np.clip(r/BUD['R']*1.6,.3,1)+f*(i>2)+.024*k*tp-.017*rb+.010*np.clip(1-np.abs(np.abs(W)-.86)/.14,0,1)*ss(.1,.3,U); inn=out-.020*tp-.030*tp*k*np.clip(r/BUD['R'],0,1); inn=np.maximum(inn,.002)
        P=lambda R_:np.stack([R_*np.cos(a)*1.06,Y*BUD['H'],R_*np.sin(a)*.96],-1); v,q=shell(P(out),P(inn)); q=outward(v,q); vs.append(v); qs.append(q+o); ids.append(np.full(len(v),i)); o+=len(v); g=np.stack([W*hp*r,Y*BUD['H']],-1); uv+=[g.reshape(-1,2),g[:,1:-1].reshape(-1,2)]
    m=14; t=np.arange(m)/m*2*np.pi; pr=[(0.001,.03),(.09,.05),(.125,.2),(.13,.35),(.095,.47),(.05,.56),(.018,.615),(0.001,.632)]; v=np.array([[r*np.cos(x),y,r*np.sin(x)] for r,y in pr for x in t]); q=np.array([[k*m+j,(k+1)*m+j,(k+1)*m+(j+1)%m,k*m+(j+1)%m] for k in range(len(pr)-1) for j in range(m)]); vs.append(v); qs.append(outward(v,q)+o); uv.append(np.full((len(v),2),9.))      # the folded heart
    return np.vstack(vs),np.vstack(qs)
BUDAT=V(.48,1.10,-.10); by=nrm(V(.74,.24,-.62)); bx=nrm(V(.1,.1,1)-by*(V(.1,.1,1)@by)); bz=np.cross(bx,by); BR=np.stack([bx,by,bz],1)
if __name__=='__main__':
    only=sys.argv[1:]
    J=dict(head=lambda:piece('head',(-1.25,1.15,-1.0),(1.25,2.75,1.2),.020,7000,f_head,twin=True),torso=lambda:piece('torso',(-.95,-.05,-1.0),(.95,1.75,.75),.022,1500,f_torso,twin=True),
     earL=lambda:piece('earL',(-.05,1.85,-.85),(1.15,3.30,.15),.0145,3000,f_ear,blur=.8),
     armL=lambda:piece('armL',(-.1,-.03,-.15),(.70,1.30,.85),.0145,1500,f_arm),legL=lambda:piece('legL',(.1,-.03,-.85),(.98,.98,.60),.0155,1500,f_leg),tail=lambda:piece('tail',(-.62,TR[1]-.62,TR[2]-LT-.05),(.62,TR[1]+.62,TR[2]+.18),.020,2600,f_tail,floor=False))
    for k,g in J.items(): g() if not only or k in only else None
    P=H+'/work/dense.npz'; np.savez(P,**{k+'_'+n:a for k,(v,t,q) in DENSE.items() for n,a in(('v',v),('f',t),('n',q))}); R=[subprocess.Popen(['blender','-b','--python',os.path.abspath(__file__),'--','--quads',P,k],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for k in DENSE]; 
    for r in R: o=r.communicate()[0]; print('\n'.join(l for l in o.splitlines() if 'QF' in l or 'Error' in l))
    OUT=dict(np.load(H+'/work/pieces.npz')) if only and os.path.exists(H+'/work/pieces.npz') else {}
    for k,(dv,dt,_) in DENSE.items():
        z=np.load(f'{H}/work/{k}-quads.npz'); v,q=z['v'],z['q']; dn,_=normals(dv,dt); L=lap(tri(q),len(v)); M=trimesh.Trimesh(dv,dt,process=False); T=cKDTree(dv)
        for it in range(3): v=v+.35*(L@v-v) if it<2 else v; v=trimesh.proximity.closest_point(M,v)[0] if len(v)<9000 else dv[T.query(v)[1]]
        d,i=T.query(v,k=6); n=nrm((dn[i]*(1/np.maximum(d,1e-3))[...,None]).sum(1)); fn=normals(v,tri(q))[1]
        if (fn*n[tri(q)[:,0]]).sum()<0: q=q[:,::-1]
        OUT.update({k+'_v':v,k+'_q':q,k+'_n':n}); e=np.sort(np.concatenate([q[:,[a,b]] for a,b in((0,1),(1,2),(2,3),(3,0))]),1); _,c=np.unique(e[e[:,0]!=e[:,1]],axis=0,return_counts=True); print(f'{k:6s} quads {len(q)} points {len(v)} open edges {(c==1).sum()} bad {(c>2).sum()}')
    rv,rq,ri=ruffmesh(); OUT.update(ruff_v=rv,ruff_q=rq,ruff_n=normals(rv,tri(rq))[0],ruff_i=ri); print('ruff quads',len(rq))
    bv,bq=budmesh(); bn,_=normals(bv,tri(bq)); print('bud quads',len(bq)); OUT.update(bud_v=bv,bud_q=bq,bud_n=bn,bud_uv=np.vstack(UVS)); np.savez(H+'/work/pieces.npz',**OUT)
    pal=dict(head=(236,140,70),torso=(226,126,60),ruff=(250,222,184),earL=(214,112,52),armL=(240,150,80),legL=(240,150,80),tail=(232,132,64)); vs,fa,cs,o=[],[],[],0
    for k in pal:
        for s in((1,-1) if k[-1]=='L' else (1,)): v,t=OUT[k+'_v'],tri(OUT[k+'_q']); vs.append(v*[s,1,1]); fa.append((t if s>0 else t[:,::-1])+o); cs.append(np.tile(pal[k],(len(v),1))); o+=len(v)
    for s in(1,-1): v=BUDAT+bv@BR.T; t=tri(bq); t=t if np.linalg.det(BR)*s>0 else t[:,::-1]; vs.append(v*[s,1,1]); fa.append(t+o); cs.append(np.tile((246,150,130) if s>0 else (250,214,110),(len(v),1))); o+=len(v)
    trimesh.Trimesh(np.vstack(vs),np.vstack(fa),vertex_colors=np.c_[np.vstack(cs),np.full(o,255)],process=False).export(H+'/work/pieces.ply'); print('points',o)
