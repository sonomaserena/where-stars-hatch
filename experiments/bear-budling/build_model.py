"""Step 3. Builds bear-budling.glb: one light skinned mesh on the bear family's own 21 bones, his painted felt colours and baked soft shade,
and where his eyes, brows, mouth, stitches, marks and ear patterns go. The two buds are one small leaf of their own, hung from the chest.
python3 segment.py && python3 build_model.py   (it runs pieces.py itself)"""
import json,struct,sys,os
sys.path.insert(1,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','felt-bear'))
from pieces import *
from shape import noise,lumps
OFF=V(0,0,0); M=V(-1,1,1)
toear=lambda l:l@ER.T+EC
NOSE=V(0,1.762,1.085); TC=V(.004,.325,-.930)
BONES=[('root',None,(0,0,0)),('hips','root',(0,.42,-.22)),('trunk','hips',(0,.56,-.10)),('chest','hips',(0,.88,-.08)),('bust','chest',(0,.95,-.05)),('head','chest',(0,1.17,-.06)),('nose','head',tuple(NOSE)),('tail1','hips',(0,.34,-.64)),('tail2','tail1',tuple(TC))]
for sx,S in((1,'L'),(-1,'R')):
    m=V(sx,1,1); BONES+=[(f'frontUpr.{S}','chest',(.43*sx,.94,.08)),(f'frontPaw.{S}',f'frontUpr.{S}',(.47*sx,.47,.57)),(f'hindUpr.{S}','hips',(.50*sx,.44,-.26)),(f'hindFoot.{S}',f'hindUpr.{S}',(.735*sx,.42,.46)),
        (f'ear1.{S}','head',tuple(toear(V(-.16,-.33,-.12))*m)),(f'ear2.{S}',f'ear1.{S}',tuple(toear(V(0,0,-.10))*m))]
IX={b[0]:i for i,b in enumerate(BONES)}
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
HONEY,LIGHT,WARM,TOAST=C(240,146,54),C(255,172,80),C(222,122,38),C(188,96,30)
CREAM,CREAMLIT,CREAMLOW=C(250,216,176),C(255,229,194),C(236,186,134); BLUSH=V(.588,1.612)
def wool(p): c=np.tile(HONEY,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.40); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.45)
def col_head(p):
    x,y,z=p.T; c=wool(p); c=mix(c,LIGHT,ss(1.95,2.55,y)*.50); c=mix(c,WARM,ss(1.65,1.15,y)*.60); r=np.hypot((np.abs(x)-BLUSH[0])/.235,(y-BLUSH[1])/.160)*(1+.12*noise(p*8)); return mix(c,C(246,116,82),ss(1.20,.30,r)*ss(.05,.35,z)*.84)
def col_body(p): return mix(wool(p),TOAST,ss(.34,.0,p[:,1])*.35)
def col_muzzle(p): c=np.tile(CREAM,(len(p),1)); c=mix(c,CREAMLIT,ss(1.56,1.78,p[:,1])*.6); return mix(c,CREAMLOW,ss(1.52,1.32,p[:,1])*.45)
def col_lining(l): r=np.hypot(l[:,0],l[:,1]); c=np.tile(C(214,112,82),(len(l),1)); c=mix(c,C(176,80,54),ss(.19,.29,r)*.6); return mix(c,C(228,136,104),ss(0,.7,noise(l*5+2))*.35)
def col_bean(p): return mix(np.tile(C(222,110,76),(len(p),1)),C(238,142,106),ss(0,.7,noise(p*9))*.5)
# ---------- gather the pieces ----------
def W(n): return np.zeros((n,len(BONES)))
P=[]; QN=[]
def add_piece(k,zone,color,weight,both=False,v=None):
    v0,q,has=OUT[k]; v=v0 if v is None else v; t=tri(q); n,_=normals(v,t); c=color(v); w=weight(v)
    for s in((1,-1) if both else (1,)):
        u=w
        if s<0:
            u=np.zeros_like(w)
            for nme,i in IX.items(): u[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
        QN.append((k+('' if s>0 else ' (right)') if both else k,q if s>0 else q[:,::-1])); P.append((v*[s,1,1],t if s>0 else t[:,::-1],n*[s,1,1],c,zone,u))
def one(b): return lambda v:(lambda w:(w.__setitem__((slice(None),IX[b]),1),w)[1])(W(len(v)))
def two(a,b,f):
    def g(v): w=W(len(v)); k=f(v); w[:,IX[a]]=1-k; w[:,IX[b]]=k; return w
    return g
v,q,h=OUT['head']; n,_=normals(v,tri(q)); face=(v[:,2]>.25)&(v[:,1]<2.5); v=v+n*(lumps(v)*np.where(h|face,0,.8))[:,None]; add_piece('head',0,col_head,one('head'),v=v)
add_piece('muzzle',8,col_muzzle,one('head')); add_piece('nose',5,lambda p:mix(np.tile(C(96,46,24),(len(p),1)),C(150,84,50),ss(.0,.05,p[:,1]-NOSE[1])),one('nose'))
v,q,h=OUT['torso']; n,_=normals(v,tri(q)); v=v+n*(lumps(v)*np.where(h,0,.9))[:,None]; TOR=v
add_piece('torso',1,col_body,two('trunk','bust',lambda p:ss(.48,.98,p[:,1])),v=v)
bend=lambda p:ss(.16,-.16,((p-V(.47,.47,.57))@nrm(V(.10,.62,-.78))))          # across the elbow, on the slant the arm runs
add_piece('armL',9,col_body,two('frontUpr.L','frontPaw.L',bend),True); add_piece('legL',10,col_body,two('hindUpr.L','hindFoot.L',lambda p:ss(.14,.78,p[:,2])),True)
for i in range(4): add_piece(f'bean{i}L',11,col_bean,one('hindFoot.L'),True); add_piece(f'palm{i}L',11,col_bean,one('frontPaw.L'),True)
earz=two('ear1.L','ear2.L',lambda p:ss(-.30,.14,((p-EC)@ER)[:,1]-.25*((p-EC)@ER)[:,0]*-1))
HM=trimesh.Trimesh(OUT['head'][0],tri(OUT['head'][1]),process=False)
def earw(p): w=earz(p); k=ss(-.13,.0,trimesh.proximity.signed_distance(HM,p))[:,None]; w=w*(1-k); w[:,IX['head']]+=k[:,0]; return w      # where an ear is sewn in, it holds to his head and bends just above the seam
add_piece('earL',3,lambda p:mix(wool(p),LIGHT,ss(.0,.45,((p-EC)@ER)[:,1])*.35),earw,True); add_piece('liningL',4,lambda p:col_lining((p-EC)@ER),earw,True)
add_piece('tail',2,lambda p:mix(np.tile(C(255,226,196),(len(p),1)),C(232,184,132),ss(.285,.215,np.linalg.norm(p-TC,axis=1))),one('tail2'))
# Mars's other two tails: a honey stalk that curls up to the pom-pom, and a long cream plume (CH-30)
def stalk(k,pts,R,nr,col,pom):
    v,q,n=tube(pts,R,16,nr); cv=np.array(pts,float); s=np.clip(((v-cv[0])@(cv[-1]-cv[0]))/((cv[-1]-cv[0])@(cv[-1]-cv[0])),0,1); v=v+n*((lumps(v,.9) if k=='curl' else .05*noise(v*7)+.03*noise(v*13)))[:,None]; OUT[k]=(v,q,np.zeros(len(v),bool))
    def w(p): h=ss(.20,.0,s); u=ss(.30,.9,s); w=W(len(p)); w[:,IX['hips']]=h; w[:,IX['tail1']]=(1-h)*(1-u); w[:,IX['tail2']]=(1-h)*u; return w
    add_piece(k,6 if k=='curl' else 7,col,w); return [round(float(x),4) for x in pom]
TAILS=dict(curl=dict(pom=stalk('curl',[(0,.36,-.62),(.10,.36,-.90),(.17,.56,-1.06),(.05,.74,-1.05)],[.13,.125,.115,.11],12,col_body,(-.02,.86,-1.0))),
 sweep=dict(pom=stalk('sweep',[(0,.34,-.62),(-.06,.26,-.94),(.22,.20,-1.08),(.50,.27,-1.05),(.66,.46,-.98)],[.15,.235,.245,.175,.045],18,lambda p:mix(np.tile(C(255,236,208),(len(p),1)),C(238,196,148),ss(.1,-.7,noise(p*6))),(-.06,.27,-.94))))
# ---------- soft shade: how much sky each spot can see past his other pieces ----------
o=0; vs,ts,ns,cs,zs,ws=[],[],[],[],[],[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
T0=t[~np.isin(zn[t[:,0]],(6,7))]; scene=trimesh.Trimesh(v,T0,process=False); rg=np.random.default_rng(2); K=40; d=nrm(rg.normal(size=(K,3))); occ=np.zeros(len(v)); tot=np.zeros(len(v))
for a in d:
    u=n+a*.98; u=nrm(u); w_=1.; og=v+n*.02; loc,ri,_=scene.ray.intersects_location(og,u,multiple_hits=False); dist=np.full(len(v),9.); dist[ri]=np.linalg.norm(loc-og[ri],axis=1); occ+=np.clip(1-dist/.55,0,1); tot+=1
ao=1-occ/tot; L_=lap(t,len(v)); 
for _ in range(4): ao=.5*ao+.5*(L_@ao)
FLOOR={0:.40,8:.50,5:.62,1:.40,9:.36,10:.36,11:.62,3:.50,4:.52,2:.62,6:.5,7:.6}; ao=np.maximum(np.clip(ao*1.12,0,1),np.array([FLOOR[int(z)] for z in zn])); c=np.c_[c,ao]
j=np.argsort(-w,1,kind='stable')[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1); j=np.where(k8>0,j,0)
# ---------- threads, in the resting pose ----------
R=lambda p:np.round(p,4).tolist()
def soft(name,k=25,v=None): vv,q,_=OUT[name]; vv=vv if v is None else v; return trimesh.Trimesh(taubin(vv,lap(tri(q),len(vv)),k),tri(q),process=False)
MESH={k:trimesh.Trimesh(OUT[k][0],tri(OUT[k][1]),process=False) for k in('head','muzzle','armL','legL','earL','liningL')}; MESH['torso']=trimesh.Trimesh(TOR,tri(OUT['torso'][1]),process=False)
def fall(m,o,d,off=.002):        # let points land on the felt along a direction
    o=np.array(o,float); d=np.broadcast_to(np.array(d,float),o.shape); ms=m if isinstance(m,list) else [m]; best=np.full(len(o),1e9); p=np.full(o.shape,np.nan); nn=np.zeros(o.shape)
    for q in ms:
        l,i,f=q.ray.intersects_location(o,d,multiple_hits=False); s=np.linalg.norm(l-o[i],axis=1); k=s<best[i]; best[i[k]]=s[k]; p[i[k]]=l[k]; nn[i[k]]=q.face_normals[f[k]]
    ok=~np.isnan(p[:,0]); return (p+nn*off)[ok]
T=[]; rad=np.radians
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
HC=V(0,1.76,-.02); rayin=lambda m,d,c=HC:fall(m,c+nrm(np.array(d,float))*2.2,-nrm(np.array(d,float)))
a=rad(np.linspace(17,226,90)); add('seam',rayin(MESH['head'],np.c_[.008*np.sin(a*9),np.sin(a),np.cos(a)]),0)            # up his forehead, over the crown, down the back
a=rad(np.linspace(-29,-62,12)); add('seam',rayin(MESH['head'],np.c_[a*0,np.sin(a),np.cos(a)]),0)
add('seam',fall(MESH['torso'],np.c_[np.zeros(24),np.linspace(1.10,.62,24),np.full(24,-2.)],(0,0,1)),1)                    # and on down his back to the tail
for sx in(1,-1):
    a=rad(np.linspace(14,-50,36)); add('seam',rayin(MESH['head'],np.c_[sx*np.cos(a),np.sin(a),.10+.10*np.sin(-a*1.6)]),0)   # ear to neck
    b=np.linspace(0,2*np.pi,90); q=np.c_[SOLE[0]+(SR[0]+.030)*np.cos(b),SOLE[1]+(SR[1]+.030)*np.sin(b),np.full(90,2.)]; q=q[q[:,1]>.055]; i=np.argmax(np.diff(q[:,0])**2+np.diff(q[:,1])**2)+1; add('seam',fall(MESH['legL'],np.roll(q,-i,0),(0,0,-1))*V(sx,1,1),10,dot=1)       # round each sole
    for x in(-.062,.052): s=np.linspace(0,1,10); add('toe',fall(MESH['armL'],np.c_[.275+x*(1-.25*s*s),.335-.255*s,np.full(10,2.)],(0,0,-1),.0005)*V(sx,1,1),9)
    a=np.linspace(rad(-70),rad(205),120); add('seam',fall(MESH['earL'],toear(np.c_[.336*np.cos(a),.342*np.sin(a),np.full(120,.5)]),-EN)*V(sx,1,1),3,rim=1,dot=1)
# the stitched edge of his cream front
def bib(y): return .360*np.sqrt(np.maximum(0,1-((y-.90)/.36)**2)) if y>.90 else .360*(1-min(1,(.90-y)/.68)**1.9)
for sx in(1,-1): y=np.linspace(1.17,.30,50); add('seam',fall(MESH['torso'],np.c_[[sx*(bib(a)+.012) for a in y],y,np.full(50,2.)],(0,0,-1),.010),1,dot=1)
# the four Venus patterns, for his own left ear; the right wears the mirror
Q=.90
def online(xy,off=.010):
    xy=np.array(xy)*Q; p=fall([MESH['liningL'],MESH['earL']],toear(np.c_[xy,np.full(len(xy),.5)]),-EN,0); l=(p-EC)@ER; l[:,2]=np.convolve(np.pad(l[:,2],3,'edge'),np.ones(7)/7,'valid')+off; return toear(l)
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def sew(shape,k,p,**e): VENUS[shape].append(dict(k=k,p=R(p),z=4,**e))
A0,A1,N_=rad(190),rad(-62),13; arc=lambda a,r:np.c_[r*np.cos(a)*1.02,r*np.sin(a)]
sew('scallops','cord',online(arc(np.linspace(A0,A1,60),.242),.012))
for i in range(N_): a0=A0+(A1-A0)*i/N_; da=(A1-A0)/N_; b=np.linspace(0,np.pi,14); sew('scallops','scallop',online(arc(a0+da*(.5-.46*np.cos(b)),.244+.066*np.sin(b)**.75),.010))
b=np.linspace(0,1,40)*2*np.pi
for dx,dy,g,l in((-.085,-.02,.35,.15),(.0,.04,.12,.19),(.095,.0,-.12,.15)): s=np.linspace(0,1,14); sew('teardrop','leaf',online(np.c_[dx+g*.5*(s-.5)*l*2,dy-.10+l*1.25*(1-s)],.012),r=.030)      # three falling drops (CH-30)
stem=lambda s:np.c_[.03-.05*s+.04*np.sin(s*2.2),-.205+.33*s]; s=np.linspace(0,1,14); sew('sprig','stem',online(stem(s),.008),r=.0175)
for s0,dx,dy,l in((1.0,-.12,1,.095),(.66,.80,.72,.15),(.30,1,.22,.15),(.46,-.85,.62,.16),(.20,-.95,.15,.13)):
    q_=stem(np.array([s0]))[0]; d_=V(dx,dy)/np.hypot(dx,dy); s=np.linspace(0,1,12); sew('sprig','stem',online(q_+d_*(l*.62*s)[:,None],.008),r=.0155); sew('sprig','leaf',online(q_+d_*(l*.50+.100*s)[:,None],.014),r=.036)
for y0 in(.085,-.055): s=np.linspace(0,1,30); sew('waves','wave',online(np.c_[-.185+.37*s,y0+.030*np.sin(s*11)-.0*s],.012),r=.020)            # two slow waves
# ---------- Moon marks ----------
hs=[soft('head',30),soft('muzzle',5)]; onface=lambda xy,off=.012:fall(hs[0],np.c_[xy,np.full(len(xy),2.5)],(0,0,-1),off)
MARKS={}; MY=2.315; b=np.linspace(rad(112),rad(368),34); MARKS['crescent']=[dict(k='moon',p=R(onface(np.c_[.004+.118*np.cos(b),MY+.108*np.sin(b)],.024)),z=0,r=.074)]
MARKS['petals']=[dict(k='petal',p=R(onface(np.c_[x+np.linspace(-.5,.5,14)*.10,np.full(14,y)],.012)),z=0,r=r) for x,y,r in((0,2.335,.060),(-.165,2.29,.050),(.165,2.29,.050),(0,2.175,.040))]     # crown spots: round, as CH-30 draws them
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(np.linspace(0,1,14)-.5)*.034,np.full(14,y)],.004)),z=0,r=.024) for m in(1,-1) for x,y in((m*.47,1.56),(m*.57,1.645),(m*.69,1.60),(m*.58,1.49),(m*.70,1.49))]
# ---------- face: soft patches that follow his head ----------
EYEAT=(.385,1.853); skl=[soft('head',60)]
def patch(ms,c0,R0,U0,xs,ys,k=1.):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+k*(g[:,:1]*R0+g[:,1:]*U0); N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; l=fall(ms,p+N*1.2,-N,0); assert len(l)==len(p),(len(l),len(p)); nx,ny=len(xs),len(ys); G=l.reshape(ny,nx,3)
    for _ in range(6):                                  # iron it, along its own facing only
        h=(G@N); s=np.pad(h,1,'edge'); s=(s[:-2,1:-1]+s[2:,1:-1]+s[1:-1,:-2]+s[1:-1,2:])/4; G=G+((.5*(s-h))[...,None]*N)
    nn=nrm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0))).reshape(-1,3); nn*=np.sign(nn@N)[:,None]; return dict(p=R(G.reshape(-1,3)),n=R(nn),uv=R(g),nx=nx,ny=ny)
e0=fall(skl,[(*EYEAT,2.5)],(0,0,-1),0); near=np.linalg.norm(skl[0].vertices-e0,axis=1)<.16; en=nrm(skl[0].vertex_normals[near].mean(0)*V(.80,.40,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en)
EYE=patch(skl,e0[0],er,eu,np.linspace(-.24,.27,25),np.linspace(-.26,.60,45)); MOUTH=patch(hs,V(0,1.632,.9),V(1,0,0),V(0,1,0),np.linspace(-.255,.255,31),np.linspace(-.255,.10,33),1.05)
BUDS=dict(at=R(BUD['at']),x=R(BR[:,0]),y=R(BR[:,1]),z=R(BR[:,2]),L=BUD['L'],W=BUD['W'],T=BUD['T'],K=BUD['K'])
# ---------- seen through a lens, his feet loom and his head shrinks: bring both back to the drawing ----------
NECK=V(0,1.17,-.06); HS=1.05
def big(p): return NECK+(np.asarray(p,float)-NECK)*HS
def tuck(p): p=np.array(p,float); p[...,0]*=1-.065*ss(.10,1.05,p[...,2]); return p
MZ=V(0,1.60,0); v=v.copy(); v[zn==8]=(v[zn==8]-MZ)*[.94,.94,1]+MZ       # his muzzle a touch smaller, as drawn
v[(zn==11)&(v[:,1]<.12)&(v[:,2]<.95)]+=[0,.014,0]       # his palm beans sit in the felt, so none of them shows while the paw is down
hd=np.isin(zn,(0,3,4,5,8)); lg=(zn==10)|((zn==11)&(v[:,2]>.95)); v=v.copy(); v[hd]=big(v[hd]); v[lg]=tuck(v[lg])
for i,(a_,p_,q_) in enumerate(BONES):
    if a_[:3] in('nos','ear'): BONES[i]=(a_,p_,tuple(big(q_)))
    if a_[:4]=='hind': BONES[i]=(a_,p_,tuple(tuck(q_)))
for t_ in T+[m for L__ in (*VENUS.values(),*MARKS.values()) for m in L__]:
    if t_['z'] in(0,3,4): t_['p']=R(big(t_['p']))
    if t_['z']==10: t_['p']=R(tuck(t_['p']))
for E__ in(EYE,MOUTH): E__['p']=R(big(E__['p']))
e0=big(e0); NOSE=big(NOSE); BLUSH=big(V(*BLUSH,.35))[:2]; EC=big(EC); SX_=float(tuck([SOLE[0],SOLE[1],1.05])[0]); SOLE=(SX_,SOLE[1])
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
at=dict(POSITION=put(v32,5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'))
ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963); ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None)
bfv,bfq,_=OUT['budflat']; bt=tri(bfq); bn,_=normals(bfv,bt)
if ((np.cross(bfv[bt[:,1]]-bfv[bt[:,0]],bfv[bt[:,2]]-bfv[bt[:,0]])*bfv[bt].mean(1)*[0,0,1]).sum()<0): bt=bt[:,::-1]; bn=-bn
bud=dict(attributes=dict(POSITION=put(bfv.astype('<f4'),5126,'VEC3',mm=True),NORMAL=put(nrm(bn).astype('<f4'),5126,'VEC3')),indices=put(bt.astype('<u2').reshape(-1),5123,'SCALAR',target=34963),material=0)
nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='bear-budling',mesh=0,skin=0)); from scipy.spatial.transform import Rotation
for s,S in((1,'L'),(-1,'R')):           # the leaf is the same both sides; his right one is turned over, so nothing is mirrored inside out
    x,z_=BR[:,0]*[s,1,1],BR[:,2]*[s,1,1]; r_=np.stack([x,np.cross(z_,x),z_],1); nodes[IX['chest']]['children'].append(len(nodes)); nodes.append(dict(name='bud.'+S,mesh=1,translation=R(BUD['at']*[s,1,1]-np.array(BONES[IX['chest']][2])),rotation=[round(float(a),6) for a in Rotation.from_matrix(r_).as_quat()]))
js=dict(asset=dict(version='2.0',generator='bear budling build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='bear-budling',primitives=[dict(attributes=at,indices=ii,material=0)]),dict(name='bud',primitives=[bud])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=BLUSH.tolist(),nose=NOSE.tolist(),muzzle=dict(c=R(big([0,1.60,.80]))),venus=VENUS,marks=MARKS,tails=TAILS,buds=BUDS,sole=[*SOLE,*SR],palm=[*PALM,*PR2],ear=dict(b=R(EC),u=R(ER[:,0]),d=R(ER[:,1]),n=R(ER[:,2]))))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open(H+'/bear-budling.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
oq=np.cumsum([0]+[len(p[0]) for p in P]); np.savez(H+'/work/master.npz',names=[n for n,_ in QN],start=oq,quads=np.concatenate([q+o for (_,q),o in zip(QN,oq)]),nq=[len(q) for _,q in QN],col=c,nor=n,bud=bfv,budq=bfq,budat=np.array([BUD['at']]),budrot=BR)
np.savez(H+'/work/rigged.npz',v=v,t=t,w=w,zn=zn,bones=[b[0] for b in BONES],rest=[b[2] for b in BONES])
print('verts',len(v),'tris',len(t),'bytes',28+len(jb)+len(bl),'json',len(jb),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)})
