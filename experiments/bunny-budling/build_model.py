"""Step 4. Builds bunny-budling.glb: one light skinned mesh on the bunny family's own 23 bones (the Hatchling's names, refitted to lop ears), painted felt colours, baked soft shade, the
line where the pink lining of each ear begins, and where the stitches, plaited rims, ear embroidery, Moon marks, eyes and mouth go. All three tails are in it; the page shows the one her charts give her.
Her two folded buds are one small mesh of their own, hung from the chest. python3 segment.py && python3 pieces.py && python3 build_model.py"""
from scipy.spatial import cKDTree
import json,struct
sys_argv=__import__('sys').argv
from pieces import *
from pieces import _c
OUT=dict(np.load(H+'/work/pieces.npz')); rad=np.radians; R=lambda p:np.round(p,4).tolist(); M=V(-1,1,1)
_T=np.random.default_rng(4).random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): r=r+np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])*_T[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]
    return r*2-1
HM=trimesh.Trimesh(OUT['head_v'],tri(OUT['head_q']),process=False)
def front(x,y): return HM.ray.intersects_location([[x,y,4.]],[[0,0,-1.]],multiple_hits=False)[0][0]
NOSE=front(0,2.065)+V(0,0,.012); POM=V(0,.455,-1.07)
JU=[.06,.30,.54,.76]; EJ=_c(np.array(JU))      # where along each ear it bends
BONES=[('root',None,(0,0,0)),('hips','root',(0,.42,-.35)),('chest','hips',(0,.94,.02)),('head','chest',(0,1.40,.08)),('nose','head',tuple(NOSE)),('tail1','hips',(0,.48,-.70)),('tail2','tail1',tuple(POM))]
for sx,S in((1,'L'),(-1,'R')):
    BONES+=[(f'frontUpr.{S}','chest',(.46*sx,1.06,.26)),(f'frontPaw.{S}',f'frontUpr.{S}',(.34*sx,.40,.93)),(f'hindUpr.{S}','hips',(.62*sx,.55,-.25)),(f'hindFoot.{S}',f'hindUpr.{S}',(.76*sx,.20,.22))]
    for i in range(4): BONES.append((f'ear{i+1}.{S}','head' if i==0 else f'ear{i}.{S}',tuple(EJ[i]*V(sx,1,1))))
IX={b[0]:i for i,b in enumerate(BONES)}; AT={b[0]:np.array(b[2],float) for b in BONES}; assert len(BONES)==23
# ---------- colours ----------
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
COAT,LIGHT,WARM,ROSE=C(248,220,194),C(255,234,212),C(240,202,170),C(244,196,172)
def wool(p): c=np.tile(COAT,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.45); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.5)
def col_body(p): return mix(wool(p),WARM,ss(.50,.0,p[:,1])*.35)
def col_ear(p): return mix(wool(p),ROSE,np.full(len(p),.10))
def col_pom(p): return mix(np.tile(C(255,238,220),(len(p),1)),C(250,224,200),ss(.3,-.6,noise(p*4))*.5)
# ---------- gather the pieces ----------
def W(n): return np.zeros((n,len(BONES)))
P=[]; QN=[]
def add_piece(k,zone,color,weight,both=False,cut=None):
    v,q,n=OUT[k+'_v'],OUT[k+'_q'],OUT[k+'_n']; t=tri(q); c=color(v); w=weight(v); cu=np.full(len(v),1.) if cut is None else cut(v)
    for s in((1,-1) if both else (1,)):
        u=w
        if s<0:
            u=np.zeros_like(w)
            for nme,i in IX.items(): u[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
        QN.append((k[:-1]+('.L' if s>0 else '.R') if both else k,q if s>0 else q[:,::-1])); P.append((v*[s,1,1],t if s>0 else t[:,::-1],n*[s,1,1],c,zone,u,cu))
def keep(k,v,q): q=outward(v,q); OUT[k+'_v'],OUT[k+'_q'],OUT[k+'_n']=v,q,normals(v,tri(q))[0]
def only(b): return lambda p:(lambda w:(w.__setitem__((slice(None),IX[b]),1),w)[1])(W(len(p)))
add_piece('head',0,wool,only('head'))
b,bq_=cube(9); lo=ss(.15,-1,b[:,1]); heart=np.c_[b[:,0]*(1-.62*lo),b[:,1]-.34*np.exp(-(b[:,0]/.34)**2)*ss(.1,.9,b[:,1])-.18*np.exp(-(b[:,0]/.4)**2)*lo,b[:,2]]; keep('nose',NOSE+heart*V(.094,.064,.052),bq_); add_piece('nose',5,lambda p:mix(np.tile(C(238,136,122),(len(p),1)),C(252,172,156),ss(-.02,.05,p[:,1]-NOSE[1])),only('nose'))
def wbody(p): w=W(len(p)); y=p[:,1]; ch=ss(.40,1.00,y+.30*(p[:,2]+.1)); hd=.45*ss(1.22,1.50,y); w[:,IX['chest']]=ch*(1-hd); w[:,IX['head']]=ch*hd; w[:,IX['hips']]=1-ch; return w
add_piece('torso',1,col_body,wbody)
def warm(p): w=W(len(p)); k=ss(.60,.28,p[:,1]+.25*(.8-p[:,2])); h=.30*ss(.95,1.20,p[:,1]); w[:,IX['frontPaw.L']]=k; w[:,IX['frontUpr.L']]=(1-k)*(1-h); w[:,IX['chest']]=(1-k)*h; return w
add_piece('armL',9,col_body,warm,True)
def wleg(p): w=W(len(p)); k=ss(-.02,.36,p[:,2])*ss(.62,.34,p[:,1]); w[:,IX['hindFoot.L']]=k; w[:,IX['hindUpr.L']]=1-k; return w
add_piece('legL',10,col_body,wleg,True)
add_piece('pom',2,col_pom,only('tail2')); add_piece('curl',6,col_pom,only('tail2')); add_piece('plume',7,col_pom,only('tail2'))
def wear_(p):      # four soft bends down its length; only the very root stays with her head
    u=OUT['earL_u']; w=W(len(p)); k=[ss(-.02,.13,u)]+[ss(a-.12,a+.12,u) for a in JU[1:]]; w[:,IX['head']]=1-k[0]
    for i in range(4): w[:,IX[f'ear{i+1}.L']]=np.prod(k[:i+1],0)*((1-k[i+1]) if i<3 else 1)
    return w
add_piece('earL',3,col_ear,wear_,True,lambda p:OUT['earL_cut'])
MESH={k:trimesh.Trimesh(OUT[k+'_v'],tri(OUT[k+'_q']),process=False) for k in('head','torso','armL','legL','earL','pom')}
# ---------- soft shade ----------
o=0; vs,ts,ns,cs,zs,ws,qs=[],[],[],[],[],[],[]
for v,t,n,c,zn,w,q in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True));qs.append(q); o+=len(v)
v,t,n,c,zn,w,cutv=map(np.concatenate,(vs,ts,ns,cs,zs,ws,qs)); n=nrm(n)
lost=np.linalg.norm(n,axis=1)<.5      # where her ear lining narrows to nothing its points share one place and have no direction of their own: take the nearest neighbour's
if lost.any(): n[lost]=n[~lost][cKDTree(v[~lost]).query(v[lost])[1]]
rg=np.random.default_rng(2); K=36; dirs=nrm(rg.normal(size=(K,3))); more=np.isin(zn[t[:,0]],[6,7]); sc=trimesh.Trimesh(v,t[~more],process=False); occ=np.zeros(len(v)); og=v+n*.02
for a in dirs: u=nrm(n+a*.98); loc,ri,_=sc.ray.intersects_location(og,u,multiple_hits=False); dist=np.full(len(og),9.); dist[ri]=np.linalg.norm(loc-og[ri],axis=1); occ+=np.clip(1-dist/.50,0,1)
ao=1-occ/K; L_=lap(t,len(v))
for _ in range(3): ao=.5*ao+.5*(L_@ao)
FLOOR={0:.50,1:.48,2:.62,3:.64,5:.70,6:.93,7:.88,9:.46,10:.46}; ao=np.maximum(np.clip(ao*1.14,0,1),np.array([FLOOR[int(z)] for z in zn])); c=np.c_[c,ao]
j=np.argsort(-w,1,kind='stable')[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1); hol=((L_@v-v)*n).sum(1); hol=hol-L_@(L_@(L_@hol)); hol=L_@hol; gain=np.select([zn==3,zn==2,zn==0],[0.,16.,8.],6.); c[:,:3]=np.where((cutv<0)[:,None]&(zn==3)[:,None],c[:,:3],c[:,:3]*np.clip(1-hol*gain,.62,1.16)[:,None]); j=np.where(k8>0,j,0)
# ---------- threads, in the resting pose ----------
def fall(m,o,d,off=.002,all_=False):
    o=np.array(o,float); d=np.broadcast_to(np.array(d,float),o.shape); l,i,f=m.ray.intersects_location(o,d,multiple_hits=False); p=np.full(o.shape,np.nan); nn=np.zeros(o.shape); p[i]=l; nn[i]=m.face_normals[f]; ok=~np.isnan(p[:,0]); assert not all_ or ok.all(); return (p+nn*off)[ok]
T=[]
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
HC=V(0,2.10,.20); a=rad(np.linspace(20,222,110)); d=nrm(np.c_[.006*np.sin(a*9),np.sin(a),np.cos(a)]); add('seam',fall(MESH['head'],HC+d*2.4,-d),0)
add('seam',fall(MESH['torso'],np.c_[np.zeros(36),np.linspace(1.30,.82,36),np.full(36,-2.4)],(0,0,1)),1)
add('seam',fall(MESH['torso'],np.c_[np.zeros(36),np.linspace(1.28,.16,36),np.full(36,2.4)],(0,0,-1)),1)
def seamline(q):     # evenly smoothed, so stitches don't jump between lumps
    for _ in range(4): q[1:-1]=.5*q[1:-1]+.25*(q[:-2]+q[2:])
    return q
a=rad(np.linspace(8,150,50)); q=seamline(fall(MESH['legL'],np.c_[np.full(50,2.),.44+.40*np.sin(a),-.14+.46*np.cos(a)],(-1,0,0),.003)); [add('seam',q*V(s,1,1),10,soft=1) for s in(1,-1)]      # round each haunch
ELEN=float(np.linalg.norm(np.diff(_c(np.linspace(0,1,200)),axis=0),axis=1).sum())
def onear(u,s,off=.0): u,s=np.asarray(u,float),np.asarray(s,float); return earpoint(u,s,True)+frame(u)[3]*off
def rimrope(off=.050):      # the chunky plaited yarn the sheet sews round the mouth of each lop
    u=np.r_[np.linspace(LO+.012,LI-.0015,90)]; r,f=lining(u); w=width(u); x=np.r_[f*w,(r*w)[::-1]]; y=np.r_[u,u[::-1]]*ELEN; q=np.c_[x,y]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; q=np.stack([np.interp(np.linspace(0,L[-1],110),L,q[:,i]) for i in(0,1)],1)
    for _ in range(6): q[1:-1]=.5*q[1:-1]+.25*(q[:-2]+q[2:])
    g=np.gradient(q,axis=0); g/=np.linalg.norm(g,axis=1,keepdims=True); q=q+np.c_[g[:,1],-g[:,0]]*off; u=np.clip(q[:,1]/ELEN,.02,.995); s=np.clip(q[:,0]/np.maximum(width(u),.05),-.97,.97); return seamline(seamline(onear(u,s,-.006)))
q=rimrope(); print('rope',q[0].round(2),q[len(q)//2].round(2),q[-1].round(2)); [add('rope',q*V(s,1,1),3) for s in(1,-1)]
for nm,z,c0,top in(('armL',9,.345,.21),('legL',10,.775,.20)):
    for x in(-.095,0,.095):
        y=np.linspace(top,.035,12); q=seamline(fall(MESH[nm],np.c_[c0+x*(1+.25*(.2-y)),y,np.full(12,2.)],(0,0,-1),.001)); [add('toe',q*V(s,1,1),z) for s in(1,-1)]
# little running stitches scattered through the wool, tone on tone, as the sheet has all over her
_r2=np.random.default_rng(11)
for nm,z,num in(('head',0,30),('torso',1,16),('armL',9,13),('legL',10,20),('earL',3,34)):
    me=MESH[nm]; pt,fi=trimesh.sample.sample_surface(me,num*14,seed=int(_r2.integers(1e6))); got=[]
    for p_,f_ in zip(pt,fi):
        N_=me.face_normals[f_]
        if nm=='head' and ((p_[2]>.55 and p_[1]<2.50) or p_[1]<1.50 or abs(p_[0])<.12 or N_[1]<-.5): continue
        if nm in('armL','legL','torso') and (p_[1]<.28 or N_[1]<-.3): continue
        if nm=='torso' and (abs(p_[0])<.12 or p_[2]>-.1 or p_[1]>1.2): continue
        if nm=='earL' and OUT['earL_cut'][me.faces[f_]].min()<.13: continue
        if any(np.linalg.norm(p_-g)<.20 for g in got): continue
        got.append(p_); up=nrm(V(0,1,0)-N_*N_[1]+V(.25,0,.1)*_r2.normal()); up=nrm(up-N_*(up@N_)); l=.034; q=p_+np.array([-1,-.4,.4,1])[:,None]*l*up+N_*np.array([-.004,.008,.008,-.004])[:,None]
        for s in((1,-1) if nm[-1]=='L' else (1,)): add('dash',q*V(s,1,1),z)
        if len(got)>=num: break
# the four Venus patterns, in the lining of her own left ear; her right wears the mirror. v runs down the pink from its top, t across it from the back edge (-1) to the front edge (1)
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def online(vt,off=.016): vt=np.asarray(vt,float); u=LO+(LI-LO)*vt[:,0]; r,f=lining(u); return seamline(onear(u,(r+f)/2+vt[:,1]*(f-r)/2,off))
def sew(shape,k_,p,**e): VENUS[shape].append(dict(k=k_,p=R(p),z=3,**e))
seg=lambda a,b,n=14:V(*a)+(V(*b)-V(*a))*np.linspace(0,1,n)[:,None]
for a_,b_,r in(((.36,.22),(.92,-.06),.076),((.38,-.02),(.755,-.60),.066),((.36,.46),(.80,.56),.064)): sew('teardrop','drop',online(seg(a_,b_)),r=r)
from scipy.interpolate import CubicSpline
bb=np.linspace(0,np.pi,18)
for v0,v1,d,o in((.20,.40,.62,-.05),(.40,.60,.72,-.15),(.60,.79,.78,-.25),(.79,.95,.72,-.28)): sew('scallops','stem',online(np.c_[v0+(v1-v0)*(.5-.5*np.cos(bb))+.012*np.sin(bb*2),o+d*np.sin(bb)**.8]),r=.027)
for v0 in(.50,.74): x=np.linspace(-.74,.74,40); sew('waves','wave',online(np.c_[v0+.035*np.sin(x/.74*np.pi*2.0),x]),r=.028)
st_=lambda s:np.c_[.92-.56*s,.10+.20*np.sin(s*2.4)-.05*s]; sew('sprig','stem',online(st_(np.linspace(0,1,20)),.010),r=.015)
for s0,dv,dt in((1.,-.15,.03),(.74,-.11,.50),(.60,-.13,-.48),(.40,-.10,.50),(.26,-.12,-.52)): q=st_(np.array([s0]))[0]; sew('sprig','leaf',online(seg(q,q+V(dv,dt),12),.014),r=.040)
# ---------- Moon marks ----------
onface=lambda xy,off=.010:fall(MESH['head'],np.c_[xy,np.full(len(xy),2.8)],(0,0,-1),off); MARKS={}
b=np.linspace(rad(75),rad(330),34); MARKS['crescent']=[dict(k='moon',p=R(seamline(onface(np.c_[.005+.115*np.cos(b),2.665+.108*np.sin(b)],.020))),z=0,r=.050)]
s=np.linspace(0,1,14); MARKS['spots']=[dict(k='spot',p=R(onface(np.c_[x+(s-.5)*.002,y+l*(s-.5)],.008)),z=0,r=r) for x,y,l,r in((0,2.740,.085,.042),(-.175,2.675,.095,.047),(.175,2.675,.095,.047))]+[dict(k='gem',p=R(onface(np.c_[0*s,2.570+.15*(s-.5)],.008)),z=0,r=.060)]
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(s-.5)*w,y+0*s],.004)),z=0,r=w*.5) for m in(1,-1) for x,y,w in((m*.47,1.955,.040),(m*.60,1.985,.044),(m*.72,1.950,.040),(m*.54,1.875,.036),(m*.66,1.880,.040),(m*.20,2.33,.034),(m*.33,2.52,.032))]
# ---------- face patches ----------
SK=trimesh.Trimesh(taubin(OUT['head_v'],lap(tri(OUT['head_q']),len(OUT['head_v'])),14),tri(OUT['head_q']),process=False)
def patch(c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; l=fall(SK,c0+g[:,:1]*R0+g[:,1:]*U0+N*1.4,-N,0); assert len(l)==len(g),(len(l),len(g)); G=l.reshape(len(ys),len(xs),3); nn=nrm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0))).reshape(-1,3); nn*=np.sign(nn@N)[:,None]; return dict(p=R(G.reshape(-1,3)),n=R(nn),uv=R(g),nx=len(xs),ny=len(ys))
EYEAT=(.46,2.19); e0=fall(SK,[(*EYEAT,2.8)],(0,0,-1),0); near_=np.linalg.norm(SK.vertices-e0,axis=1)<.14; en=nrm(SK.vertex_normals[near_].mean(0)*V(.80,.35,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en); eu=nrm(eu+er*.17); er=np.cross(eu,en)
EYE=patch(e0[0],er,eu,np.linspace(-.27,.27,25),np.linspace(-.28,.40,34)); MOUTH=patch(V(0,1.925,1.3),V(1,0,0),V(0,1,0),np.linspace(-.33,.33,35),np.linspace(-.40,.12,34))
# ---------- the buds: which bones carry the patch each is sewn to ----------
di,ii_=cKDTree(OUT['torso_v']).query(BUDAT,k=6); sw=wbody(OUT['torso_v'][ii_]).mean(0); SEAT=[[int(i),round(float(x),3)] for i,x in enumerate(sw/sw.sum()) if x>.02]; print('bud seat',[(BONES[i][0],x) for i,x in SEAT],'from skin',di[0].round(3))
bfv,bfq=OUT['bud_v'],OUT['bud_q']; bt=tri(bfq); bn=OUT['bud_n']; BUDS=dict(seat=SEAT,at=R(BUDAT),H=BUD['H'],R=BUD['R'])
# ---------- write the GLB ----------
bl=b''; bv=[]; ac=[]
def put(a,ct,ty,norm=False,target=34962,mm=False):
    global bl
    while len(bl)%4: bl+=b'\0'
    b=a.tobytes(); bv.append(dict(buffer=0,byteOffset=len(bl),byteLength=len(b),**({'target':target} if target else {}))); bl+=b
    d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
    if norm: d['normalized']=True
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
v32=v.astype('<f4'); assert len(v)<65536,len(v)
at=dict(POSITION=put(v32,5126,'VEC3',mm=True),NORMAL=put(n.astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'),_CUT=put(np.clip(cutv,-1,1).astype('<f4'),5126,'SCALAR'))
ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963); ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); bud=dict(attributes=dict(POSITION=put(bfv.astype('<f4'),5126,'VEC3',mm=True),NORMAL=put(nrm(bn).astype('<f4'),5126,'VEC3'),TEXCOORD_0=put(OUT['bud_uv'].astype('<f4'),5126,'VEC2')),indices=put(bt.astype('<u2').reshape(-1),5123,'SCALAR',target=34963),material=0); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='bunny-budling',mesh=0,skin=0)); from scipy.spatial.transform import Rotation
for s,S in((1,'L'),(-1,'R')):
    y=BR[:,1]*[s,1,1]; x=nrm(V(s*BR[0,0],BR[1,0],BR[2,0])*s); x=nrm(x-y*(x@y)); r_=np.stack([x,y,np.cross(x,y)],1); nodes[IX['chest']]['children'].append(len(nodes)); nodes.append(dict(name='bud.'+S,mesh=1,translation=R(BUDAT*[s,1,1]-AT['chest']),rotation=[round(float(a),6) for a in Rotation.from_matrix(r_).as_quat()]))
js=dict(asset=dict(version='2.0',generator='bunny budling build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='bunny-budling',primitives=[dict(attributes=at,indices=ii,material=0)]),dict(name='bud',primitives=[bud])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],extras=dict(pom=POM.tolist(),earBends=[R(x) for x in EJ],threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=[.63,1.905],nose=NOSE.tolist(),venus=VENUS,marks=MARKS,buds=BUDS))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open(H+'/bunny-budling.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
oq=np.cumsum([0]+[len(p[0]) for p in P]); np.savez(H+'/work/master.npz',names=[n for n,_ in QN],start=oq,quads=np.concatenate([q+o for (_,q),o in zip(QN,oq)]),nq=[len(q) for _,q in QN],col=c,nor=n,bud=bfv,budq=bfq,budat=np.array([BUDAT]),budrot=BR,cut=cutv)
np.savez(H+'/work/rigged.npz',lining=(zn==3)&(cutv<0),v=v,t=t,w=w,zn=zn,bones=[b[0] for b in BONES],rest=[b[2] for b in BONES],par=[b[1] or '' for b in BONES])
print('points',len(v),'triangles',len(t)+2*len(bt),'(buds',2*len(bt),') bytes',28+len(jb)+len(bl),'json',len(jb),'worst weight error',abs(k8.sum(1)-255).max(),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)})
