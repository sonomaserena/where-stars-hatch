"""Builds felt-axolotl.glb: one light mesh, a 28-bone skeleton, painted felt colours, and where her eyes, yarn and stitches go."""
import json,struct,sys
import fast_simplification as fs
from shape import *
BONES=[('root',None,(0,0,0)),('hips','root',(0,.36,-.15)),('chest','hips',(0,.62,.15)),('head','chest',(0,1.00,.42)),
 ('frontUpr.L','chest',(.42,.64,.30)),('frontUpr.R','chest',(-.42,.64,.30)),('frontPaw.L','frontUpr.L',(.305,.18,.57)),('frontPaw.R','frontUpr.R',(-.305,.18,.57)),
 ('hindUpr.L','hips',(.40,.38,.0)),('hindUpr.R','hips',(-.40,.38,.0)),('hindFoot.L','hindUpr.L',(.56,.14,.18)),('hindFoot.R','hindUpr.R',(-.56,.14,.18)),
 ('tail1','hips',(0,.36,-.42)),('tail2','tail1',(.01,.32,-.72)),('tail3','tail2',(.05,.21,-1.02)),('tail4','tail3',(.09,.15,-1.26))]
for sx,S in((1,'L'),(-1,'R')):
    for i,g in enumerate(G):
        b=HC+g['b']; d=g['R'][:,0]; m=V(sx,1,1)
        BONES+=[(f'frill{i+1}.{S}','head',tuple(b*m)),(f'frill{i+1}Tip.{S}',f'frill{i+1}.{S}',tuple((b+d*g['L']*.48)*m))]
IX={b[0]:i for i,b in enumerate(BONES)}
def part(f,lo,hi,h,tris,cut=None):
    v,t,n=mesh(f,lo,hi,h)
    if cut is not None:
        k=v[:,1]<cut; keep=k[t].all(1); m=np.cumsum(k)-1; v,t=v[k],m[t[keep]]
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.9
    return v,t,grad(f,v)
def W(n): return np.zeros((n,len(BONES)))
P=[]   # (verts, tris, normals, colour+ao, zone, weights)
v,t,n=part(head,(-1.45,-.95,-.95),(1.45,.98,1.12),.028,9000); w=W(len(v)); w[:,IX['head']]=1; P.append((v+HC,t,n,np.c_[col_head(v),ao(v+HC,n)],0,w))
v,t,n=part(trunk,(-1.0,-.05,-.8),(1.0,1.4,1.0),.022,6900,1.12)
x,y,z=v.T; a=np.abs(x); m=np.stack([a,y,z],-1)
dt=np.minimum(ell(v,V(0,.52,.16),V(.48,.54,.47)),np.minimum(ell(v,V(0,.40,-.12),V(.56,.41,.50)),ell(v,V(0,.86,.26),V(.46,.34,.38))))
dh=np.minimum(ell(m,V(.40,.38,-.02),V(.36,.38,.42)),ell(m,V(.60,.11,.27),V(.20,.13,.27)))
e=lambda d:np.exp(-np.clip(d,0,1)/.055); wt,wh=e(dt)*1.1,e(dh)*ss(.80,.45,y); s=wt+wh; wt,wh=wt/s,wh/s
w=W(len(v)); ch=ss(.22,.72,y+.35*z); hd=.55*ss(.84,1.08,y)
w[:,IX['chest']]=wt*ch*(1-hd); w[:,IX['head']]=wt*ch*hd; w[:,IX['hips']]=wt*(1-ch)
for S,sd in(('L',x>=0),('R',x<0)):
    q=ss(.32,.13,y)*ss(-.05,.12,z)
    w[:,IX['hindUpr.'+S]]=wh*(1-q)*sd; w[:,IX['hindFoot.'+S]]=wh*q*sd
P.append((v,t,n,np.c_[col_body(v),np.maximum(ao(v,n),.60*(np.minimum(arm(v,1),arm(v,-1))<.10))],1,w))     # (not black where a lifted leg used to be)
for S,sx in(('L',1),('R',-1)):
    lo,hi=(-.05,-.05,-.15),(.85,1.02,.98); v,t,n=part(lambda p:arm(p,sx),lo if sx>0 else (-.85,-.05,-.15),hi if sx>0 else (.05,1.02,.98),.020,2300); y=v[:,1]
    w=W(len(v)); p=ss(.40,.17,y); w[:,IX['frontUpr.'+S]]=1-p; w[:,IX['frontPaw.'+S]]=p; P.append((v,t,n,np.c_[col_arm(v,n,sx),np.maximum(ao(v,n),.66)],1,w))
v,t,n=part(tail,(-.45,-.45,-1.25),(.45,.42,.42),.022,2600); vw=v+TC; w=W(len(v)); z=vw[:,2]
k=[-.18,-.57,-.87,-1.14,-1.45]; w[:,IX['hips']]=ss(k[1]+.22,k[0],z)
for i,b in enumerate(('tail1','tail2','tail3','tail4')):
    u=ss(k[i]+.12,k[i]-.18,z) if i else 1-w[:,IX['hips']]; d=1-ss(k[i+1]+.12,k[i+1]-.18,z) if i<3 else 1; w[:,IX[b]]=u*d
P.append((vw,t,n,np.c_[col_tail(v),np.maximum(ao(vw,n),.62)],2,w))
veins=[]
for i,g in enumerate(G):
    f=g['f']; v,t,n=part(f,(-.2,-.42,-.26),(g['L']+.12,.42,.26),.0215,1900); c=col_gill(v,g); u=v[:,0]/g['L']
    wv=v@g['R'].T+g['b']+HC; nw=n@g['R'].T; A=ao(wv,nw)
    s=np.linspace(0,1,40); r=np.random.default_rng(i+4); ph=r.uniform(0,6)
    yy=.030*np.sin(s*2*np.pi*(2.3+.25*i)+ph)+.013*np.sin(s*2*np.pi*4.1+ph*2)-.03+.05*s*(1 if i<2 else -1)
    for sx,S in((1,'L'),(-1,'R')):
        w=W(len(v)); tip=ss(.30,.72,u); base=.5*ss(.10,-.08,u); w[:,IX['head']]=base; w[:,IX[f'frill{i+1}.{S}']]=(1-base)*(1-tip); w[:,IX[f'frill{i+1}Tip.{S}']]=(1-base)*tip
        P.append((wv*V(sx,1,1),t if sx>0 else t[:,::-1],nw*V(sx,1,1),np.c_[c,A],3,w))
        for sg in(1,-1):
            q=np.c_[.10+s*(g['L']*.74),yy,np.full(40,.22*sg)]
            for _ in range(20): q[:,2]-=sg*np.clip(f(q),-.05,.05)
            q[:,2]+=sg*.010; q[:,2]=np.convolve(np.pad(q[:,2],2,'edge'),np.ones(5)/5,'valid'); veins.append((q@g['R'].T+g['b']+HC)*V(sx,1,1))
o=0; vs=[];ts=[];ns=[];cs=[];zs=[];ws=[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
j=np.argsort(-w,1)[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1)
# ---- faces, seams, yarn: polylines on the surface, in the resting pose ----
def front(f,xy,off,z0=1.3):
    p=np.array([[x,y,z0] for x,y in xy],float)
    for _ in range(70): p[:,2]-=np.clip(f(p),-.05,.05)*.9
    return p+grad(f,p,.012)*off
def proj(f,p,off=0,it=30):
    p=np.array(p,float)
    for _ in range(it): p=p-grad(f,p)*np.clip(f(p),-.1,.1)[:,None]*.9
    return p+grad(f,p,.01)*off
T=[]; R=lambda p:np.round(p,4).tolist()
mx=np.linspace(-1,1,33); ax=np.abs(mx); my=.018-.042*np.sin(np.pi*np.clip(np.minimum(ax,.86)/.95,0,1))**.55+np.maximum(ax-.86,0)*.07
T.append(dict(k='mouth',p=R(front(head,np.c_[mx*.108,my-.138],.007)+HC)))
s=np.linspace(0,1,70); an=np.radians(100-s*82); p=proj(head,np.c_[.012*np.sin(s*17)+.008*np.sin(s*41),1.3*np.sin(an)-.24,1.1*np.cos(an)],0,40); p=p[p[:,1]>.10]; T.append(dict(k='seam',p=R(p+grad(head,p,.02)*.002+HC)))
s=np.linspace(0,1,32); T.append(dict(k='seam',p=R(front(body,np.c_[.010*np.sin(s*13),.80-s*.54],.002))))
for sx in(1,-1):
    s=np.linspace(0,1,20); p=np.c_[sx*np.full(20,.95),.60-.035*s+.008*np.sin(s*20),.16-.34*s]
    for _ in range(40): p[:,0]-=sx*np.clip(body(p),-.05,.05)*.9
    T.append(dict(k='cord',p=R(p+grad(body,p,.02)*.008)))
for c0,l,q in(((.50,.62,.47),.055,1.2),((.55,.40,.40),.05,.5)):
    s=np.linspace(-1,1,7)[:,None]; c1=proj(body,[c0])[0]; nn=grad(body,c1[None])[0]; u=nrm(np.cross(nn,V(0,1,0))); ww=np.cross(nn,u); T.append(dict(k='knot',p=R(proj(body,c1+s*l*(u*np.cos(q)+ww*np.sin(q)),.008))))
for sx in(1,-1):
    for x in(-.05,.05):
        s=np.linspace(0,1,8); T.append(dict(k='toe',p=R(front(body,np.c_[np.full(8,sx*(.305+x)),.045+.075*s],.001,1.05))))
    for x in(-.042,.042):
        s=np.linspace(0,1,8); p=np.c_[np.full(8,.60+x*.9),.045+.065*s,np.full(8,.62)]
        for _ in range(50): p[:,2]-=np.clip(body(p),-.05,.05)*.9
        p=p+grad(body,p,.01)*.001; p[:,0]*=sx; T.append(dict(k='toe',p=R(p)))
for q in veins: T.append(dict(k='vein',p=R(q)))
E=[]
for sx in(1,-1): E.append(dict(p=R(front(head,[(sx*.475,.02)],0)[0]+HC)))
z=(E[0]['p'][2]+E[1]['p'][2])/2
for q in E: q['p'][2]=round(z,4)
# ---- soft patches that follow her head, for eyes and mouth to be drawn on (sag: how far the felt falls away from the eye's flat back) ----
def patch(c0,N,xs,ys):
    U=nrm(V(0,1,0)-N*N[1]); X=np.cross(U,N); g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+g[:,:1]*X+g[:,1:]*U+N*.35
    for _ in range(90): p=p-N*np.clip(head(p),-.04,.04)[:,None]*.9
    return dict(p=R(p+HC),n=R(grad(head,p,.04)),uv=R(g),sag=R((c0-p)@N),nx=len(xs),ny=len(ys))
EYE=patch(np.array(E[0]['p'])-HC,nrm(V(.37,.17,.91)),np.linspace(-.30,.30,31),np.linspace(-.30,.42,37))
MOUTH=patch(V(0,-.120,front(head,[(0,-.120)],0)[0][2]),V(0,0,1.),np.linspace(-.34,.34,29),np.linspace(-.52,.10,27))
# ---- write the GLB ----
bl=b''; bv=[]; ac=[]
def add(a,ct,ty,norm=False,target=34962,mm=False):
    global bl
    while len(bl)%4: bl+=b'\0'
    b=a.tobytes(); bv.append(dict(buffer=0,byteOffset=len(bl),byteLength=len(b),**({'target':target} if target else {}))); bl+=b
    d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
    if norm: d['normalized']=True
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
v32=v.astype('<f4')
at=dict(POSITION=add(v32,5126,'VEC3',mm=True),NORMAL=add(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=add(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=add(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=add(k8.astype('u1'),5121,'VEC4',True),_ZONE=add(zn.astype('<f4'),5126,'SCALAR'))
ii=add(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963)
ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=add(ib,5126,'MAT4',target=None)
nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-axolotl',mesh=0,skin=0))
js=dict(asset=dict(version='2.0',generator='felt axolotl build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,
 meshes=[dict(name='felt-axolotl',primitives=[dict(attributes=at,indices=ii,material=0)])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],extras=dict(threads=T,eyes=E,eye=EYE,mouth=MOUTH,head=HC.tolist(),frills=[dict(b=(g['b']+HC).tolist(),d=g['R'][:,0].tolist(),u=g['R'][:,1].tolist(),n=g['R'][:,2].tolist(),L=g['L']) for g in G]))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-axolotl.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'max weight err',abs(k8.sum(1)-255).max())
