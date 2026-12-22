"""Builds felt-bear.glb: one light mesh, a 21-bone skeleton, painted felt colours, and where his eyes, brows, mouth, stitches, marks and ear ornaments go."""
import json,struct
import fast_simplification as fs
from shape import *
toear=lambda l:l@ER.T+EB
BONES=[('root',None,(0,0,0)),('hips','root',(0,.30,-.12)),('trunk','hips',(0,.42,-.04)),('chest','hips',(0,.68,-.02)),('bust','chest',(0,.76,0)),('head','chest',(0,1.02,-.02)),('nose','head',tuple(NOSE)),('tail1','hips',(0,.29,-.62)),('tail2','tail1',tuple(TC))]
for sx,S in((1,'L'),(-1,'R')):
    m=V(sx,1,1); BONES+=[(f'frontUpr.{S}','chest',(.490*sx,.80,.10)),(f'frontPaw.{S}',f'frontUpr.{S}',(.420*sx,.36,.30)),(f'hindUpr.{S}','hips',(.56*sx,.44,-.16)),(f'hindFoot.{S}',f'hindUpr.{S}',(.605*sx,.18,-.02)),
        (f'ear1.{S}','head',tuple(toear(V(-.10,-.36,-.03))*m)),(f'ear2.{S}',f'ear1.{S}',tuple(toear(V(0,-.02,-.02))*m))]
IX={b[0]:i for i,b in enumerate(BONES)}
def part(f,lo,hi,h,tris):
    v,t,n=mesh(f,lo,hi,h)
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.9
    return v,t,grad(f,v)
def W(n): return np.zeros((n,len(BONES)))
# Zones: 0 head, 1 body, 2 pom-pom, 3 ear wool, 4 ear lining, 5 nose, the stalks of the other two tails 6 curl and 7 sweep, 8 muzzle, 9 front legs, 10 hind legs
P=[]   # (verts, tris, normals, colour+shade, zone, weights)
M=V(-1,1,1)
def both(v,t,n,c,z,w):   # w: weights written for the left side; copy to the right
    P.append((v,t,n,c,z,w)); q=np.zeros_like(w)
    for nme,i in IX.items(): q[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
    P.append((v*M,t[:,::-1],n*M,c,z,q))
v,t,n=part(head,(-1.2,.85,-1.15),(1.2,2.7,1.15),.022,11500); w=W(len(v)); w[:,IX['head']]=1
P.append((v,t,n,np.c_[col_head(v,n),ao(v,n,[(head,1),(torso,.8),(limbs,.4),(ears,.6),(muzzle,.35)]).clip(.35)],0,w))
v,t,n=part(muzzle,(-.48,1.05,.40),(.48,1.85,1.2),.014,4200); k=(skull(v)>-.05); t=t[k[t].any(1)]; u=np.unique(t); re=np.zeros(len(v),int); re[u]=np.arange(len(u)); v,n,t=v[u],n[u],re[t]
w=W(len(v)); w[:,IX['head']]=1; P.append((v,t,n,np.c_[col_muzzle(v),ao(v,n,[(muzzle,1),(head,.75),(nose,.5)]).clip(.45)],8,w))
v,t,n=part(nose,NOSE-.18,NOSE+.18,.012,560); w=W(len(v)); w[:,IX['nose']]=1; c=mix(np.tile(C(112,58,30),(len(v),1)),C(158,92,56),ss(-.01,.045,v[:,1]-NOSE[1])); P.append((v,t,n,np.c_[c,np.clip(ao(v,n,[(muzzle,.7)]),.6,1)],5,w))
v,t,n=part(torso,(-1.0,-.32,-1.0),(1.0,1.25,.95),.022,5000); x,y,z=v.T; w=W(len(v)); ch=ss(.34,.80,y)
w[:,IX['bust']]=ch; w[:,IX['trunk']]=1-ch
P.append((v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(torso,1),(head,.7),(limbs,.62),(tail,.4)]),.42)],1,w))
v,t,n=part(arm,(-.05,-.05,-.25),(.85,1.15,.95),.018,3300); y=v[:,1]; w=W(len(v)); k=ss(.60,.24,y-.25*(v[:,2]-.3)); w[:,IX['frontUpr.L']]=1-k; w[:,IX['frontPaw.L']]=k
both(v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(arm,1),(mir(arm),.5),(head,.6),(torso,.75),(leg,.75)]),.34)],9,w)
v,t,n=part(leg,(.15,-.05,-.75),(1.05,.95,.55),.018,3100); y,z=v[:,1],v[:,2]; w=W(len(v)); k=ss(.50,.12,y-.12*(z+.02)); w[:,IX['hindUpr.L']]=1-k; w[:,IX['hindFoot.L']]=k
both(v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(leg,1),(torso,.8),(arm,.8),(head,.5)]),.34)],10,w)
v,t,n=part(tail,TC-.36,TC+.36,.016,3200); w=W(len(v)); w[:,IX['tail2']]=1; P.append((v,t,n,np.c_[col_tail(v),np.maximum(ao(v,n,[(tail,.8),(torso,.5)]),.62)],2,w))
for k,z in(('curl',6),('sweep',7)):
    f,cv=stalk(k); v,t,n=part(f,cv.min(0)-.25,cv.max(0)+.25,.02,1100); s=np.argmin(np.linalg.norm(v[:,None]-cv[None],axis=-1),1)/24; u=ss(.35,.95,s); h=ss(.22,.0,s)
    w=W(len(v)); w[:,IX['hips']]=h; w[:,IX['tail1']]=(1-h)*(1-u); w[:,IX['tail2']]=(1-h)*u; P.append((v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(f,1),(torso,.8)]),.45)],z,w))
def earw(l):     # rooted in the head, with one soft bend across the middle
    w=W(len(l)); u=ss(-.30,.16,l[:,1]); w[:,IX['ear1.L']]=1-u; w[:,IX['ear2.L']]=u; return w
box=((-.66,-.66,-.40),(.66,.66,.26)); v,t,n=part(earcup,*box,.018,4600); wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_ear(wv,v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.52)],3,earw(v))
v,t,n=part(earlining,*box,.018,1100); k=(n[t].mean(1)[:,2]>-.2); t=t[k]; u=np.unique(t); re=np.zeros(len(v),int); re[u]=np.arange(len(u)); v,n,t=v[u],n[u],re[t]; wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_lining(v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.50)],4,earw(v))
o=0; vs,ts,ns,cs,zs,ws=[],[],[],[],[],[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
j=np.argsort(-w,1)[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1)
# ---- threads: lines on the surface, in the resting pose ----
R=lambda p:np.round(p,4).tolist()
def drop(f,q,ax,sgn,it=80,off=.002):     # let points fall onto the felt along one axis
    q=np.array(q,float)
    for _ in range(it): q[:,ax]-=sgn*np.clip(f(q),-.04,.04)*.9
    return q+grad(f,q,.02)*off
def ray(f,o,d,r=1.6):       # walk in from outside along each direction
    d=nrm(np.array(d,float)); p=np.array(o,float)+d*r
    for _ in range(90): p=p-d*np.clip(f(p),-.05,.05)[:,None]*.9
    return p+grad(f,p,.02)*.002
T=[]; rad=np.radians
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
a=rad(np.linspace(17,214,90)); add('seam',ray(head,HC,np.c_[.008*np.sin(a*9),np.sin(a),np.cos(a)]),0)             # above the nose, over the crown, down the back
a=rad(np.linspace(-26,-66,14)); add('seam',ray(head,HC,np.c_[a*0,np.sin(a),np.cos(a)]),0)                          # under the chin
for sx in(1,-1):
    a=rad(np.linspace(22,-52,40)); add('seam',ray(head,HC+V(0,0,-.10),np.c_[sx*np.cos(a),np.sin(a),.02*np.sin(a*8)]),0)    # ear to neck
    for x in(-.078,.070):
        s=np.linspace(0,1,10)
        for f,c0,z0,top,zz,kx in((arm,PAW[0],1.1,.360,9,1),(leg,FOOT[0],.8,.195,10,1)):
            q=np.c_[c0+x*(1-.12*s*s),top-(top-.045)*s,np.full(10,z0)]; add('toe',drop(f,q,2,1,off=.0005)*V(sx,1,1),zz)
    both_=lambda l:np.minimum(earcup(l),earlining(l))
    a=np.linspace(rad(-62),rad(196),120)
    for back in(0,1):                                                                                             # round the rim, front and back
        k=1.10 if not back else 1.10; q=np.c_[RA*k*np.cos(a),RB*k*np.sin(a),np.full(120,-.35 if back else .30)]
        add('seam',toear(drop(earcup,q,2,-1 if back else 1))*V(sx,1,1),3,rim=1)
s=np.linspace(0,1,26); add('seam',drop(torso,np.c_[s*0,.98-.92*s,s*0+1.1],2,1),1,soft=1)
add('seam',drop(torso,np.c_[s*0,.98-.50*s,s*0-1.1],2,-1),1)
# the four Venus patterns, all for his own left ear; his right wears its mirror. The sheet's sample couple has scallops on his left, a sprig on his right
def online(xy,off=.010):
    q=np.c_[xy,np.full(len(xy),.30)]
    for _ in range(60): q[:,2]-=np.clip(both_(q),-.03,.03)*.9
    q[:,2]=np.convolve(np.pad(q[:,2],3,'edge'),np.ones(7)/7,'valid')+off; return toear(q)
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def sew(shape,k,p,**e): VENUS[shape].append(dict(k=k,p=R(p),z=4,**e))
A0,A1,N=rad(176),rad(-50),12; arc=lambda a,r:np.c_[r*np.cos(a)*1.02,r*np.sin(a)]      # round the edge of the lining: a cord, and little loops standing on it
sew('scallops','cord',online(arc(np.linspace(A0,A1,60),.318),.012))
for i in range(N):
    a0=A0+(A1-A0)*i/N; da=(A1-A0)/N; b=np.linspace(0,np.pi,14); sew('scallops','scallop',online(arc(a0+da*(.5-.46*np.cos(b)),.320+.074*np.sin(b)**.75),.010))
b=np.linspace(0,1,40)*2*np.pi; sew('teardrop','cord',online(np.c_[.055+.092*np.sin(b)*np.sin(b/2)**1.3,.155*np.cos(b)+.055],.012),r=.020)       # fire: one open teardrop
stem=lambda s:np.c_[.095-.13*s+.05*np.sin(s*2.2),-.150+.29*s]; s=np.linspace(0,1,14); sew('sprig','stem',online(stem(s),.006))             # earth: a leafy sprig
for s0,dx,dy,l in((1.0,-.10,1,.155),(.62,.95,.55,.155),(.28,1,.02,.155),(.50,-.90,.50,.140)):
    q=stem(np.array([s0]))[0]; d=V(dx,dy)/np.hypot(dx,dy); s=np.linspace(0,1,12); sew('sprig','stem',online(q+d*(.055*s)[:,None],.006)); sew('sprig','leaf',online(q+d*(.030+l*s)[:,None],.012),r=.056)
s=np.linspace(0,1,30); sew('waves','wave',online(np.c_[-.150+.40*s,.030+.075*np.sin(s*5.4-.3)+.05*s+.10*np.clip(s-.8,0,1)],.012),r=.028)                         # water: one slow wave
# ---- Moon marks, on his forehead and cheeks ----
def onface(xy,off=.012): q=np.c_[xy,np.full(len(xy),1.3)]; return drop(head,q,2,1,off=off)
MARKS={}
b=np.linspace(rad(112),rad(368),34); MARKS['crescent']=[dict(k='moon',p=R(onface(np.c_[.004+.118*np.cos(b),2.108+.118*np.sin(b)],.020)),z=0,r=.074)]
s=np.linspace(0,1,14); MARKS['petals']=[dict(k='petal',p=R(onface(np.c_[x+dx*(s-.5),y+l*(s-.5)],.012)),z=0,r=r) for x,y,dx,l,r in((0,2.17,0,.235,.062),(-.175,2.09,-.09,.165,.046),(.175,2.09,.09,.165,.046),(0,1.965,0,-.130,.044))]
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(s-.5)*.034,y+0*s],.004)),z=0,r=.026) for m in(1,-1) for x,y in((m*.50,1.40),(m*.61,1.50),(m*.73,1.42),(m*.60,1.32))]
# ---- face: soft patches that follow his head, for eyes, brows and mouth to be drawn on ----
def patch(f,c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+g[:,:1]*R0+g[:,1:]*U0; N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; p=p+N*.35
    for _ in range(90): p=p-N*np.clip(f(p),-.04,.04)[:,None]*.9
    return dict(p=R(p),n=R(grad(f,p,.04)),uv=R(g),nx=len(xs),ny=len(ys))
EYEAT=(.398,1.690); e0=np.array([[*EYEAT,1.3]])
for _ in range(90): e0[:,2]-=np.clip(face(e0),-.04,.04)*.9
en=nrm(grad(skull,e0,.05)[0]*V(.85,.40,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en)     # +x runs outward on his left
EYE=patch(face,e0[0],er,eu,np.linspace(-.24,.27,25),np.linspace(-.26,.66,45)); MOUTH=patch(face,V(0,1.505,.9),V(1,0,0),V(0,1,0),np.linspace(-.33,.33,31),np.linspace(-.36,.12,33))
# ---- write the GLB ----
bl=b''; bv=[]; ac=[]
def put(a,ct,ty,norm=False,target=34962,mm=False):
    global bl
    while len(bl)%4: bl+=b'\0'
    b=a.tobytes(); bv.append(dict(buffer=0,byteOffset=len(bl),byteLength=len(b),**({'target':target} if target else {}))); bl+=b
    d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
    if norm: d['normalized']=True
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
v32=v.astype('<f4'); assert len(v)<65536
at=dict(POSITION=put(v32,5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'))
ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963)
ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-bear',mesh=0,skin=0))
js=dict(asset=dict(version='2.0',generator='felt bear build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,
 meshes=[dict(name='felt-bear',primitives=[dict(attributes=at,indices=ii,material=0)])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=[BLUSH[0],BLUSH[1]],nose=NOSE.tolist(),muzzle=dict(c=MC.tolist(),r=[.340,.282,.252]),venus=VENUS,marks=MARKS,tails={k:dict(pom=R(P_[2])) for k,P_ in STALKS.items()},ear=dict(b=R(EB),u=R(ER[:,0]),d=R(ER[:,1]),n=R(ER[:,2]))))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-bear.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'json',len(jb),'max weight err',abs(k8.sum(1)-255).max(),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)})
