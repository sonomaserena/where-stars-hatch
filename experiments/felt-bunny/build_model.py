"""Builds felt-bunny.glb: one light mesh, a 23-bone skeleton, painted felt colours, and where her eyes, mouth, stitches and ear ornaments go."""
import json,struct
import fast_simplification as fs
from shape import *
ebone=[EB+ER[:,0]*EL*k for k in(.03,.30,.52,.74)]
BONES=[('root',None,(0,0,0)),('hips','root',(0,.30,-.40)),('chest','hips',(0,.52,-.12)),('head','chest',(0,.86,-.06)),('nose','head',tuple(NOSE)),('tail1','hips',(0,.36,-.92)),('tail2','tail1',tuple(TC))]
for sx,S in((1,'L'),(-1,'R')):
    m=V(sx,1,1); BONES+=[(f'frontUpr.{S}','chest',(.385*sx,.68,.10)),(f'frontPaw.{S}',f'frontUpr.{S}',(.285*sx,.32,.27)),(f'hindUpr.{S}','hips',(.42*sx,.42,-.42)),(f'hindFoot.{S}',f'hindUpr.{S}',(.56*sx,.12,-.16))]
    for i in range(4): BONES.append((f'ear{i+1}.{S}','head' if i==0 else f'ear{i}.{S}',tuple(ebone[i]*m)))
IX={b[0]:i for i,b in enumerate(BONES)}
def part(f,lo,hi,h,tris,cut=None):
    v,t,n=mesh(f,lo,hi,h)
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.9
    return v,t,grad(f,v)
def W(n): return np.zeros((n,len(BONES)))
P=[]   # (verts, tris, normals, colour+shade, zone, weights). Zones: 0 head, 1 body and legs, 2 pom-pom, 3 ear wool, 4 ear lining, 5 nose, and the stalks of the other two tails: 6 curl, 7 sweep
M=V(-1,1,1); HARD=[(head,1),(torso,1)]
def both(v,t,n,c,z,w):   # w: weights written for the left side; copy to the right
    P.append((v,t,n,c,z,w)); q=np.zeros_like(w)
    for nme,i in IX.items(): q[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
    P.append((v*M,t[:,::-1],n*M,c,z,q))
v,t,n=part(head,(-1.2,.45,-1.1),(1.2,2.4,1.2),.022,12500); w=W(len(v)); w[:,IX['head']]=1
P.append((v,t,n,np.c_[col_head(v,n),ao(v,n,[(head,1),(torso,.8),(limbs,.5),(ears,.55)]).clip(.35)],0,w))
v,t,n=part(nose,NOSE-.16,NOSE+.16,.012,420); w=W(len(v)); w[:,IX['nose']]=1; c=mix(np.tile(C(240,150,134),(len(v),1)),C(255,190,172),ss(-.02,.05,v[:,1]-NOSE[1])); P.append((v,t,n,np.c_[c,np.clip(ao(v,n,[(head,.7)]),.6,1)],5,w))
v,t,n=part(torso,(-1.0,-.05,-1.15),(1.0,1.25,.7),.022,5200); x,y,z=v.T; w=W(len(v)); ch=ss(.30,.78,y+.40*(z+.30)); hd=.6*ss(.80,1.02,y)*ss(-.65,-.2,z)
w[:,IX['chest']]=ch*(1-hd); w[:,IX['head']]=ch*hd; w[:,IX['hips']]=1-ch
P.append((v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(torso,1),(head,.7),(limbs,.45),(tail,.4)]),.50)],1,w))
v,t,n=part(arm,(-.1,-.05,-.2),(.8,1.05,.8),.018,2600); y=v[:,1]; w=W(len(v)); a=0*y; k=ss(.42,.22,y); w[:,IX['chest']]=a; w[:,IX['frontUpr.L']]=(1-a)*(1-k); w[:,IX['frontPaw.L']]=(1-a)*k
both(v,t,n,np.c_[col_arm(v,n),np.maximum(ao(v,n,[(arm,1),(mir(arm),.6),(head,.6),(torso,.40),(leg,.35)]),.66)],1,w)
v,t,n=part(leg,(.05,-.05,-.9),(1.05,.85,.45),.018,2900); y,z=v[:,1],v[:,2]; w=W(len(v)); k=ss(.26,.12,y)*ss(-.30,-.08,z); w[:,IX['hindUpr.L']]=1-k; w[:,IX['hindFoot.L']]=k
both(v,t,n,np.c_[col_body(v,n),ao(v,n,[(leg,1),(torso,.8),(arm,.4),(head,.5)])],1,w)
v,t,n=part(tail,TC-.38,TC+.38,.017,3000); w=W(len(v)); w[:,IX['tail2']]=1; P.append((v,t,n,np.c_[col_tail(v),np.maximum(ao(v,n,[(tail,1),(torso,.8)]),.35)],2,w))
for k,z in(('curl',6),('sweep',7)):
    f,cv=stalk(k); v,t,n=part(f,cv.min(0)-.25,cv.max(0)+.25,.02,1100); s=np.argmin(np.linalg.norm(v[:,None]-cv[None],axis=-1),1)/24; u=ss(.35,.95,s); h=ss(.22,.0,s)
    w=W(len(v)); w[:,IX['hips']]=h; w[:,IX['tail1']]=(1-h)*(1-u); w[:,IX['tail2']]=(1-h)*u; P.append((v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(f,1),(torso,.8)]),.45)],z,w))
def earw(x):     # four soft bends along the length, rooted in the head
    w=W(len(x)); k=[EL*q for q in(.03,.30,.52,.74)]; u=[ss(q-.15,q+.15,x) for q in k]; u[0]=ss(-.12,.05,x); w[:,IX['head']]=1-u[0]
    for i in range(4): w[:,IX[f'ear{i+1}.L']]=(np.prod([u[j] for j in range(i+1)],0))*((1-u[i+1]) if i<3 else 1)
    return w
def toear(l): return l@ER.T+EB
box=((-.18,-.57,-.22),(EL+.10,.57,.16)); v,t,n=part(earcup,*box,.017,4200); wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_ear(wv,v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.52)],3,earw(v[:,0]))
v,t,n=part(earlining,*box,.018,1500); k=(n[t].mean(1)[:,2]>-.2); t=t[k]; u=np.unique(t); re=np.zeros(len(v),int); re[u]=np.arange(len(u)); v,n,t=v[u],n[u],re[t]; wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_lining(v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.42)],4,earw(v[:,0]))
o=0; vs,ts,ns,cs,zs,ws=[],[],[],[],[],[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
j=np.argsort(-w,1)[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1)
# ---- threads: lines on the surface, in the resting pose ----
R=lambda p:np.round(p,4).tolist()
def proj(f,p,off=0,it=60):
    p=np.array(p,float)
    for _ in range(it): p=p-grad(f,p)*np.clip(f(p),-.08,.08)[:,None]*.9
    return p+grad(f,p,.02)*off
def ray(f,o,d,r=1.6):       # walk in from outside along each direction
    d=nrm(np.array(d,float)); p=np.array(o,float)+d*r
    for _ in range(90): p=p-d*np.clip(f(p),-.05,.05)[:,None]*.9
    return p+grad(f,p,.02)*.002
T=[]; rad=np.radians
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
a=rad(np.linspace(26,208,80)); add('seam',ray(head,HC,np.c_[.010*np.sin(a*9),np.sin(a),np.cos(a)]),0)             # nose, over the crown, down the back
a=rad(np.linspace(-24,-62,18)); add('seam',ray(head,HC,np.c_[a*0,np.sin(a),np.cos(a)]),0)                           # under the chin
for sx in(1,-1):
    a=rad(np.linspace(38,-40,40)); add('seam',ray(head,HC+V(0,0,-.26),np.c_[sx*np.cos(a),np.sin(a),.02*np.sin(a*8)]),0)    # ear to neck
    a=rad(np.linspace(2,168,46)); q=np.c_[np.full(46,1.1),.34+.300*np.sin(a),-.35+.40*np.cos(a)]                     # round the thigh
    for _ in range(80): q[:,0]-=np.clip(leg(q),-.04,.04)*.9
    q=q+grad(leg,q,.02)*.002; add('seam',q*V(sx,1,1),1)
    for x in(-.050,.050):
        s=np.linspace(0,1,8)
        for f,cx,z0,top in((arm,.222,1.0,.155),(leg,.605,.7,.15)):
            q=np.c_[np.full(8,cx+x),.045+(top-.045)*s,np.full(8,z0)]
            for _ in range(60): q[:,2]-=np.clip(f(q),-.04,.04)*.9
            q=q+grad(f,q,.012)*.001; add('toe',q*V(sx,1,1),1)
    s=np.linspace(.09,.91,110)*RS[-1]; q=np.c_[np.interp(s,RS,RC[:,0]),np.interp(s,RS,RC[:,1])]; q=np.c_[q*[1,.93],np.full(110,-.3)]     # round the back of the ear
    for _ in range(70): q[:,2]+=np.clip(earcup(q),-.03,.03)*.9
    q=q+grad(earcup,q,.02)*.002; add('seam',toear(q)*V(sx,1,1),3,back=1)
a=rad(np.linspace(118,176,36)); add('seam',ray(torso,V(0,.44,-.33),np.c_[a*0,np.sin(a),np.cos(a)]),1)
s=np.linspace(0,1,26); q=np.c_[s*0,.66-.46*s,s*0+1]
for _ in range(80): q[:,2]-=np.clip(torso(q),-.04,.04)*.9
add('seam',q+grad(torso,q,.02)*.002,1)
# the four Venus patterns, all for her own left ear; her right wears its mirror. The sheet's sample couple has teardrops on her left, scallops on her right
def online(xy,off=.010):
    q=np.c_[xy,np.full(len(xy),.2)]
    for _ in range(60): q[:,2]-=np.clip(earlining(q),-.03,.03)*.9
    q[:,2]=np.convolve(np.pad(q[:,2],3,'edge'),np.ones(7)/7,'valid')+off; return toear(q)
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def sew(shape,k,p,**e): VENUS[shape].append(dict(k=k,p=R(p),z=4,**e))
def outer(s,ins): return ew(s/(EL-RR),EW-RR)-ins
OUT=np.sign(ER[0,1])
for i in range(5):      # u points to the ear's outer edge on her left, so mirrored it's the outer edge on her right too
    s0,s1=.20+.165*i,.20+.165*(i+1); a=np.linspace(0,np.pi,14); b=np.linspace(0,1,14); s=s0+(s1-s0)*b; e=outer(s,.050); q=np.c_[s,OUT*(e-.125*np.sin(a)**.7)]
    sew('scallops','scallop',online(q))
for x0,y0,x1,y1,r in((.64,-.01,.95,-.03,.066),(.60,.075,.84,.185,.058),(.47,.095,.63,.255,.050),(.52,-.06,.76,-.165,.054)):
    s=np.linspace(0,1,14); q=np.c_[x0+(x1-x0)*s,(y0+(y1-y0)*s)*OUT*-1]; sew('teardrop','drop',online(q,.012),r=r)
s=np.linspace(0,1,10); sew('teardrop','stem',online(np.c_[.22+.36*s,(.02*s)*-OUT],.006))
s=np.linspace(0,1,30); y=lambda x:.07*np.sin((x-.1)*3.2)-.05; sew('sprig','stem',online(np.c_[.12+.72*s,y(.12+.72*s)*OUT],.006))     # earth: a leafy sprig
for x,sd,l in((.24,-1,.17),(.33,1,.17),(.47,-1,.18),(.56,1,.17),(.71,-1,.15),(.76,1,.15),(.83,0,.16)):
    s=np.linspace(0,1,12); sew('sprig','leaf',online(np.c_[x+l*(.72 if sd else 1)*s,(y(x)+(sd*l*.92*s**.85 if sd else .05*s))*OUT],.010),r=.040)
s=np.linspace(0,1,24); sew('waves','wave',online(np.c_[.42+.40*(s+.16*np.sin(2*np.pi*s))+.03*np.sin(np.pi*s),(-.21+.43*s)*OUT],.012),r=.030)     # water: one slow wave
# ---- face: soft patches that follow her head, for eyes and mouth to be drawn on ----
def patch(f,c0,R0,U0,xs,ys,smooth):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+g[:,:1]*R0+g[:,1:]*U0; N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; p=p+N*.35
    for _ in range(90): p=p-N*np.clip(f(p),-.04,.04)[:,None]*.9
    return dict(p=R(p),n=R(grad(f,p,.04)),uv=R(g),nx=len(xs),ny=len(ys))
e0=np.array([[.380,1.515,1.3]])
for _ in range(90): e0[:,2]-=np.clip(head(e0),-.04,.04)*.9
en=nrm(grad(head,e0,.05)[0]*V(.80,.45,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en)     # +x runs outward on her left
EYE=patch(head,e0[0],er,eu,np.linspace(-.27,.27,25),np.linspace(-.25,.33,27),1)
MOUTH=patch(head,V(0,1.315,.9),V(1,0,0),V(0,1,0),np.linspace(-.30,.30,27),np.linspace(-.46,.12,27),1)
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
v32=v.astype('<f4')
at=dict(POSITION=put(v32,5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'))
ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963)
ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-bunny',mesh=0,skin=0))
js=dict(asset=dict(version='2.0',generator='felt bunny build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,
 meshes=[dict(name='felt-bunny',primitives=[dict(attributes=at,indices=ii,material=0)])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=[BLUSH[0],BLUSH[1]],nose=NOSE.tolist(),venus=VENUS,tails={k:dict(pom=R(P_[2])) for k,P_ in STALKS.items()},ear=dict(b=R(EB),d=R(ER[:,0]),u=R(ER[:,1]),n=R(ER[:,2]),L=EL)))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-bunny.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'json',len(jb),'max weight err',abs(k8.sum(1)-255).max())
