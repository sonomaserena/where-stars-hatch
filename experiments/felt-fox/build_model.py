"""Builds felt-fox.glb: one light mesh, a 28-bone skeleton, painted felt colours, and where its eyes, brows, mouth, stitches, marks and ear ornaments go."""
import json,struct
import fast_simplification as fs
from shape import *
toear=lambda l:l@ER.T+EB
BONES=[('root',None,(0,0,0)),('hips','root',(0,.32,-.34)),('trunk','hips',(0,.46,-.30)),('chest','hips',(0,.72,-.02)),('bust','chest',(0,.80,.04)),('bib','bust',(0,1.02,.36)),('head','chest',(0,1.06,-.02)),('nose','head',tuple(NOSE))]
for i,s in enumerate(TJ): BONES.append((f'tail{i+1}',f'tail{i}' if i else 'hips',(0,TR[1],TR[2]-s*LT)))
for sx,S in((1,'L'),(-1,'R')):
    m=V(sx,1,1); BONES+=[(f'frontUpr.{S}','chest',(.300*sx,.84,.22)),(f'frontPaw.{S}',f'frontUpr.{S}',(.240*sx,.36,.31)),(f'hindUpr.{S}','hips',(.42*sx,.46,-.38)),(f'hindFoot.{S}',f'hindUpr.{S}',(.485*sx,.17,-.06)),
        (f'ear1.{S}','head',tuple(toear(V(-.06,-.40,-.08))*m)),(f'ear2.{S}',f'ear1.{S}',tuple(toear(V(.02,-.08,-.06))*m)),(f'ear3.{S}',f'ear2.{S}',tuple(toear(V(.14,.24,-.04))*m))]
IX={b[0]:i for i,b in enumerate(BONES)}
def part(f,lo,hi,h,tris):
    v,t,n=mesh(f,lo,hi,h)
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.9
    return v,t,grad(f,v)
def W(n): return np.zeros((n,len(BONES)))
def keep(v,t,n,k): u=np.unique(t[k]); re=np.zeros(len(v),int); re[u]=np.arange(len(u)); return v[u],re[t[k]],n[u]
# Zones: 0 head, 1 body, 2 tail, 3 ear wool, 4 ear lining, 5 nose, 8 bib, 9 front legs, 10 hind legs
P=[]   # (verts, tris, normals, colour+shade, zone, weights, cut)
M=V(-1,1,1)
def one(v,t,n,c,z,w,cut=None): P.append((v,t,n,c,z,w,np.full(len(v),1.) if cut is None else cut))
def both(v,t,n,c,z,w,cut=None):   # weights written for the left side; copy to the right
    one(v,t,n,c,z,w,cut); q=np.zeros_like(w)
    for nme,i in IX.items(): q[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
    one(v*M,t[:,::-1],n*M,c,z,q,cut)
v,t,n=part(head,(-1.2,.90,-1.05),(1.2,2.65,1.15),.021,12500); w=W(len(v)); w[:,IX['head']]=1
one(v,t,n,np.c_[col_head(v,n),ao(v,n,[(head,1),(torso,.8),(limbs,.4),(ears,.6)]).clip(.35)],0,w,cut_head(v))
v,t,n=part(nose,NOSE-.18,NOSE+.18,.012,560); w=W(len(v)); w[:,IX['nose']]=1; c=mix(np.tile(C(88,48,24),(len(v),1)),C(132,80,48),ss(-.01,.045,v[:,1]-NOSE[1])); one(v,t,n,np.c_[c,np.clip(ao(v,n,[(skull,.7)]),.6,1)],5,w)
v,t,n=part(torso,(-.85,-.20,-1.05),(.85,1.35,.65),.021,4600); y=v[:,1]; w=W(len(v)); ch=ss(.36,.84,y+.35*(v[:,2]+.1)); w[:,IX['bust']]=ch; w[:,IX['trunk']]=1-ch
one(v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(torso,1),(head,.7),(limbs,.36),(bib,.4)]),.50)],1,w)
v,t,n=part(bib,(-.5,.60,-.05),(.5,1.25,.75),.014,2000); w=W(len(v)); k=ss(1.02,.86,v[:,1]); w[:,IX['bust']]=1-k; w[:,IX['bib']]=k
one(v,t,n,np.c_[col_bib(v),np.maximum(ao(v,n,[(bib,1),(head,.8),(torso,.5)]),.45)],8,w)
v,t,n=part(arm,(-.05,-.05,-.12),(.60,1.12,.72),.016,3300); y=v[:,1]; w=W(len(v)); k=ss(.56,.22,y); w[:,IX['frontUpr.L']]=1-k; w[:,IX['frontPaw.L']]=k
both(v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(arm,1),(mir(arm),.6),(head,.6),(torso,.75),(leg,.7),(bib,.5)]),.34)],9,w,cut_arm(v))
v,t,n=part(leg,(.0,-.05,-1.0),(.85,1.0,.32),.018,3200); y,z=v[:,1],v[:,2]; w=W(len(v)); k=ss(-.22,.0,z)*ss(.42,.18,y); w[:,IX['hindUpr.L']]=1-k; w[:,IX['hindFoot.L']]=k
both(v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(leg,1),(torso,.8),(arm,.7),(head,.5)]),.34)],10,w,cut_leg(v))
v,t,n=part(tail,(-.50,TR[1]-.50,TR[2]-LT-.06),(.50,TR[1]+.50,TR[2]+.16),.020,5200); s=tails(v); w=W(len(v)); u=np.interp(s,TJ+[1.],np.arange(TN+1))      # bones hand over softly, so a tight curl stays round
for i in range(TN): w[:,IX[f'tail{i+1}']]=np.exp(-((u-i-.5)/.62)**2)
w[:,IX['hips']]=np.exp(-((u+.5)/.55)**2)*1.2
one(v,t,n,np.c_[col_tail(v),np.maximum(ao(v,n,[(tail,1)]),.6)],2,w,cut_tail(v))
def earw(l):     # rooted in the head, with two soft bends
    w=W(len(l)); y=l[:,1]; a=ss(-.34,.08,y); b=ss(.06,.40,y); w[:,IX['ear1.L']]=1-a; w[:,IX['ear2.L']]=a*(1-b); w[:,IX['ear3.L']]=a*b; return w
box=(tuple(np.r_[OUT.min(0)-.06,-.50]),tuple(np.r_[OUT.max(0)+.06,.16])); v,t,n=part(earcup,*box,.018,5200); wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_ear(wv,v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.50)],3,earw(v))
v,t,n=part(earlining,*box,.016,1700); v,t,n=keep(v,t,n,n[t].mean(1)[:,2]>-.2); wv,nw=toear(v),n@ER.T
both(wv,t,nw,np.c_[col_lining(v),np.maximum(ao(wv,nw,[(ears,1),(head,.7)]),.50)],4,earw(v))
o=0; vs,ts,ns,cs,zs,ws,qs=[],[],[],[],[],[],[]
for v,t,n,c,zn,w,q in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True));qs.append(q); o+=len(v)
v,t,n,c,zn,w,cutv=map(np.concatenate,(vs,ts,ns,cs,zs,ws,qs))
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
a=rad(np.linspace(15,205,90)); add('seam',ray(head,HC,np.c_[.008*np.sin(a*9),np.sin(a),np.cos(a)]),0)      # above the nose, over the crown, down the back
for sx in(1,-1):
    for x in(-.055,.055):
        s=np.linspace(0,1,10)
        for f,c0,z0,top,zz in((arm,.205,.9,.215,9),(leg,.485,.6,.150,10)):
            q=np.c_[c0+x*(1-.10*s*s),top-(top-.035)*s,np.full(10,z0)]; add('toe',drop(f,q,2,1,off=.0005)*V(sx,1,1),zz)
    i=np.arange(len(OUT)); G=nrm(np.c_[np.roll(OUT,-1,0)-np.roll(OUT,1,0),0*i]); G=np.c_[G[:,1],-G[:,0],0*i]; cen=OUT.mean(0); G*=np.sign((G[:,:2]*(OUT-cen)).sum(1))[:,None]   # outward, all round
    d=nrm(G*.80+V(0,0,-.60)); q=np.c_[OUT,0*i]+d*.25
    for _ in range(90): q-=d*np.clip(earcup(q),-.04,.04)[:,None]*.9
    q=(q+d*.002)[3:78]; add('seam',toear(q)*V(sx,1,1),3,rim=1)                                                     # along the outside of the rim
s=np.linspace(0,1,26); add('seam',drop(torso,np.c_[s*0,.98-.62*s,s*0-1.3],2,-1),1)
add('seam',drop(tail,np.c_[s*0,s*0-.5,TR[2]-LT*(.06+.54*s)],1,-1),2)
# the four Venus patterns, all for its own left ear; its right wears the mirror. The sheet's sample couple has a fan of drops on the left, a wave on the right
both_=lambda l:np.minimum(earcup(l),earlining(l))
def online(xy,off=.010):
    q=np.c_[xy,np.full(len(xy),.30)]
    for _ in range(60): q[:,2]-=np.clip(both_(q),-.03,.03)*.9
    q[:,2]=np.convolve(np.pad(q[:,2],3,'edge'),np.ones(7)/7,'valid')+off; return toear(q)
o0=px(334,128); px_=px; px=lambda x,y:o0+(px_(x,y)-o0)*V(.84,.88)+V(-.025,0)      # drawn a little smaller, to clear the rim
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def sew(shape,k,p,**e): VENUS[shape].append(dict(k=k,p=R(p),z=4,**e))
seg=lambda a,b,n=14:a+(b-a)*np.linspace(0,1,n)[:,None]
for a,b,r in(((318,142),(308,124),.044),((324,138),(324,111),.042),((331,141),(349,101),.043),((336,148),(357,126),.044),((339,156),(357,151),.042)): sew('teardrop','drop',online(seg(px(*a),px(*b))),r=r)        # fire: a small fan
sew('waves','wave',online(spline([px(514-x,y) for x,y in((142,129),(149,117),(160,114),(171,120),(181,131),(192,137),(200,137),(206,133))],40,False)),r=.026)                                       # water
CE=px(334,135); stem=lambda s:CE+np.c_[-.12+.18*s+.03*np.sin(s*3),-.22+.40*s]; sew('sprig','stem',online(stem(np.linspace(0,1,16)),.008),r=.014)                                                   # earth
for s0,dx,dy,l in((1.0,.30,1,.15),(.66,-.55,.85,.15),(.62,1,.45,.16),(.32,-.9,.55,.14),(.28,1,.15,.15)):
    q=stem(np.array([s0]))[0]; d=V(dx,dy)/np.hypot(dx,dy); sew('sprig','leaf',online(seg(q+d*.01,q+d*l,12),.010),r=.030)
b=np.linspace(0,np.pi,16)
for cx,cy,r in((-.17,-.05,.085),(0,.02,.105),(.17,-.05,.085)): sew('scallops','stem',online(CE+np.c_[cx-r*np.cos(b),cy+r*np.sin(b)*1.05],.010),r=.018)                                         # air
# ---- Moon marks, on its forehead and cheeks ----
def onface(xy,off=.012): q=np.c_[xy,np.full(len(xy),1.3)]; return drop(head,q,2,1,off=off)
MARKS={}
b=np.linspace(rad(100),rad(362),34); MARKS['crescent']=[dict(k='moon',p=R(onface(np.c_[.012+.120*np.cos(b),2.135+.112*np.sin(b)],.018)),z=0,r=.052)]
s=np.linspace(0,1,14); MARKS['petals']=[dict(k='petal',p=R(onface(np.c_[x+dx*(s-.5),y+l*(s-.5)],.012)),z=0,r=r) for x,y,dx,l,r in((0,2.19,0,.235,.060),(-.175,2.11,-.08,.150,.046),(.175,2.11,.08,.150,.046),(0,1.985,0,-.120,.046))]
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(s-.5)*.034,y+0*s],.004)),z=0,r=.032) for m in(1,-1) for x,y in((m*.40,1.425),(m*.55,1.430),(m*.475,1.340))]
# ---- face: soft patches that follow its head, for eyes, brows and mouth to be drawn on ----
def patch(f,c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+g[:,:1]*R0+g[:,1:]*U0; N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; p=p+N*.35
    for _ in range(90): p=p-N*np.clip(f(p),-.04,.04)[:,None]*.9
    return dict(p=R(p),n=R(grad(f,p,.04)),uv=R(g),nx=len(xs),ny=len(ys))
EYEAT=(.378,1.672); e0=np.array([[*EYEAT,1.3]])
for _ in range(90): e0[:,2]-=np.clip(face(e0),-.04,.04)*.9
en=nrm(grad(skull,e0,.05)[0]*V(.85,.10,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en); eu=nrm(eu+er*.11); er=np.cross(eu,en)     # +x runs outward on its left
EYE=patch(face,e0[0],er,eu,np.linspace(-.24,.27,25),np.linspace(-.26,.50,38)); MOUTH=patch(face,V(0,1.500,.9),V(1,0,0),V(0,1,0),np.linspace(-.33,.33,31),np.linspace(-.38,.12,34))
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
at=dict(POSITION=put(v32,5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'),_CUT=put(np.clip(cutv,-1,1).astype('<f4'),5126,'SCALAR'))
ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963)
ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-fox',mesh=0,skin=0))
js=dict(asset=dict(version='2.0',generator='felt fox build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,
 meshes=[dict(name='felt-fox',primitives=[dict(attributes=at,indices=ii,material=0)])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=[BLUSH[0],BLUSH[1]],nose=NOSE.tolist(),venus=VENUS,marks=MARKS,ear=dict(b=R(EB),u=R(ER[:,0]),d=R(ER[:,1]),n=R(ER[:,2]))))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-fox.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'json',len(jb),'max weight err',abs(k8.sum(1)-255).max(),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)})
