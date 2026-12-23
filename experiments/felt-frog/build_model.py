"""Builds felt-frog.glb: one light mesh of felt pieces, 13 bones, painted shade, and where its joints are for the game's half of the rig."""
import json,struct
import fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import frog as F
import numpy as np
V,nrm=F.V,F.nrm
ss,mix,C,noise,grad,mesh,ao,side=F.ss,F.mix,F.C,F.noise,F.grad,F.mesh,F.ao,F.side
MOSS,OLIVE,OCHRE,CREAM,BEAD=C(0x91,0xAA,0x78),C(0x7C,0x82,0x4D),C(0xD8,0xB2,0x59),C(0xFF,0xF3,0xDF),C(0x3E,0x30,0x2A)     # WLD-005
PIVOT,THROAT=V(0,1.15,-.60),V(0,1.95,1.10)
BONES=[('Root',None,V(0,0,0)),('Body','Root',PIVOT),('Throat','Body',THROAT)]
for m,k in((1,'L'),(-1,'R')):
    M=V(m,1,1); BONES+=[(f'FrontLeg_{k}','Root',F.SHOULDER*M),(f'FrontFoot_{k}','Root',F.WRIST*M),(f'HindLeg_{k}_Hip','Root',F.HIP*M),(f'HindLeg_{k}_Knee',f'HindLeg_{k}_Hip',F.KNEE*M),(f'HindLeg_{k}_Ankle',f'HindLeg_{k}_Knee',F.HEEL*M)]
IX={b[0]:i for i,b in enumerate(BONES)}
def biggest(v,t):
    _,l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(len(v),)*2),directed=False); k=np.bincount(l).argmax(); t=t[l[t[:,0]]==k]; u=np.unique(t); r=np.zeros(len(v),int); r[u]=np.arange(len(u)); return v[u],r[t]
def part(f,lo,hi,h,tris,e=.008):
    v,t,n=mesh(f,lo,hi,h); v,t=biggest(v,t); assert (v.min(0)>np.asarray(lo)+h).all() and (v.max(0)<np.asarray(hi)-h).all(),('cut by its box',lo,hi,v.min(0),v.max(0))
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.8
    return v,t,grad(f,v,e)
def only(n,b): w=np.zeros((n,len(BONES))); w[:,IX[b]]=1; return w
P=[]     # verts, tris, normals, colour and shade, zone, weights, spot. Zones: 0 body, 1 legs, 2 bead eyes, 3 their rims
def both(v,t,n,c,z,b):
    P.append((v,t,n,c,z,only(len(v),b.replace('*','L')),np.full(len(v),-1.))); M=V(-1,1,1); P.append((v*M,t[:,::-1],n*M,c,z,only(len(v),b.replace('*','R')),np.full(len(v),-1.)))
def felt(p,toward=0.): m=np.clip(ss(-.25,1.1,noise(p*1.9+4)+.5*noise(p*4.3+1))*.45+toward,0,1); return mix(np.tile(OLIVE,(len(p),1)),MOSS,m)
legs=[(lambda p:F.thigh(side(p)),.45),(lambda p:F.foreleg(side(p)),.45)]
v,t,n=part(F.body,(-1.75,.15,-2.6),(1.75,3.4,2.5),.030,12500)
w=np.zeros((len(v),len(BONES))); r=np.linalg.norm((v-V(0,1.72,1.72))/V(1.12,.62,.95),axis=1); k=ss(1,.15,r)*ss(.06,-.12,v[:,1]-F.lip(v[:,2])); w[:,IX['Throat']]=k; w[:,IX['Body']]=1-k
P.append((v,t,n,np.c_[mix(felt(v,.10*ss(.6,1.6,v[:,2])),OCHRE,.26*ss(.5,1.5,v[:,2])+.08),np.maximum(ao(v,n,[(F.body,1)]+legs),.42)],0,w,F.spot(v)))
def leg(f,lo,hi,h,tris,bone,toe=None,near=()):
    v,t,n=part(f,lo,hi,h,tris); c=felt(v+7,.12); c=mix(c,OCHRE,ss(.25,.8,noise(v*2.4+11))*.30+.16)
    if toe: c=mix(c,OCHRE,toe(v))
    both(v,t,n,np.c_[c,np.maximum(ao(v,n,[(f,1)]+list(near)),.5)],1,bone)
B=(F.body,.45)
leg(F.thigh,(.3,.0,-2.4),(3.0,2.1,.7),.03,1300,'HindLeg_*_Hip',near=[B])
leg(F.shin,(.6,-.1,-2.1),(2.6,1.8,.45),.03,700,'HindLeg_*_Knee',near=[(F.thigh,.35)])
leg(F.hindfoot,(.6,-.1,-2.1),(2.9,.75,.8),.018,2500,'HindLeg_*_Ankle',lambda p:F.tips(p,F.BALL,F.YAW,F.TOES,.124),[(F.thigh,.3)])
leg(F.foreleg,(.5,.0,-.1),(2.2,1.95,1.5),.028,900,'FrontLeg_*',near=[B])
leg(F.forefoot,(.4,-.1,.55),(2.45,.75,2.3),.017,1900,'FrontFoot_*',lambda p:F.tips(p,F.PALM,F.FYAW,F.FINGERS,.146),[(F.foreleg,.4)])
one=lambda f:(lambda p:np.where(p[...,0]>0,f(p),1.))
c0=F.BEAD; v,t,n=part(one(F.bead),c0-.4,c0+.4,.03,520); n=nrm(v-c0); both(v,t,n,np.c_[np.tile(BEAD,(len(v),1)),np.ones(len(v))],2,'Body')
c0=F.EYE+F.EYE_N*.445; v,t,n=part(one(F.rim),c0-.45,c0+.45,.022,900); both(v,t,n,np.c_[np.tile(OCHRE,(len(v),1)),np.maximum(ao(v,n,[(F.rim,1),(F.bead,.7),(F.body,.4)]),.55)],3,'Body')
o=0; L=[[] for _ in range(7)]
for v,t,n,c,z,w,s in P:
    for l,x in zip(L,(v,t+o,n,c,np.full(len(v),float(z)),w/w.sum(1,keepdims=True),s)): l.append(x)
    o+=len(v)
v,t,n,c,zn,w,sp=map(np.concatenate,L); j=np.argsort(-w,1)[:,:4]; k=np.take_along_axis(w,j,1); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1)
bl=b''; bv=[]; ac=[]
def put(a,ct,ty,norm=False,target=34962,mm=False):
    global bl
    while len(bl)%4: bl+=b'\0'
    b=a.tobytes(); bv.append(dict(buffer=0,byteOffset=len(bl),byteLength=len(b),**({'target':target} if target else {}))); bl+=b
    d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
    if norm: d['normalized']=True
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
at=dict(POSITION=put(v.astype('<f4'),5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'),_SPOT=put(sp.astype('<f4'),5126,'SCALAR'))
assert len(v)<65536; ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963); ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-b[2]; ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); nodes=[]; R=lambda a:np.round(np.asarray(a,float),5).tolist()
for nme,par,pos in BONES:
    d=dict(name=nme,translation=R(pos-(BONES[IX[par]][2] if par else 0))); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-frog',mesh=0,skin=0)); bl+=b'\0'*(-len(bl)%4)
js=dict(asset=dict(version='2.0',generator='felt frog build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='felt-frog',primitives=[dict(attributes=at,indices=ii,material=0)])],
 materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.9))],skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(sheet='WLD-005-anatomy-motion-r01',gold=.42,ball=R(F.BALL),nose=R(F.NOSE),bead=R(F.BEAD),pivot=R(PIVOT)))
jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-frog.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'bounds',v.min(0).round(2),v.max(0).round(2))
