"""Builds felt-button.glb: one light mesh of separate felt pieces, a 34-bone skeleton, painted shade, and where his eyes, rope and stitches go."""
import json,struct
import fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from bird import *
BONES=[('root',None,(0,0,0)),('body','root',(0,.36,0)),('neck1','body',(0,1.12,0)),('neck2','neck1',(0,1.36,0)),('head','neck2',(0,1.60,0)),('jaw','head',(0,1.845,.86)),
 ('tuft','head',(.02,2.66,.02)),('tuftTall','tuft',(-.07,2.98,-.03)),('tuftSide','tuft',(.07,2.70,.06)),
 ('tail','body',(0,.86,-1.0)),('tailFan.L','tail',(.06,.86,-1.0)),('tailFan.R','tail',(-.06,.86,-1.0))]
wp=lambda s,w=0.:fromw(V(s,w,float(drape(np.array(s),np.array(w)))+.03))
for sx,k in((1,'L'),(-1,'R')):
    m=V(sx,1,1); BONES+=[(f'wing1.{k}','body',tuple(wp(.10)*m)),(f'wing2.{k}',f'wing1.{k}',tuple(wp(.55)*m)),(f'wing3.{k}',f'wing2.{k}',tuple(wp(1.02)*m)),(f'hem.{k}',f'wing1.{k}',tuple(wp(.62,-.2)*m))]
    for i in range(5): BONES.append((f'f{i+1}.{k}',f'wing1.{k}',tuple(fromw(fpiv(i))*m)))
    BONES+=[(f'foot.{k}','root',(FX*sx,.27,-.03)),(f'toes.{k}',f'foot.{k}',(FX*sx,.085,.10))]
IX={b[0]:i for i,b in enumerate(BONES)}
def biggest(v,t):          # one piece only; crumbs at the thin edges are thrown away
    _,l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(len(v),)*2),directed=False); k=np.bincount(l).argmax(); t=t[l[t[:,0]]==k]; u=np.unique(t); r=np.zeros(len(v),int); r[u]=np.arange(len(u)); return v[u],r[t]
def part(f,lo,hi,h,tris):
    v,t,n=mesh(f,lo,hi,h); v,t=biggest(v,t); v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris); v=v.astype(float)
    for _ in range(4): v=v-grad(f,v)*np.clip(f(v),-.02,.02)[:,None]*.8
    return v,t,grad(f,v,.008)
def W(n): return np.zeros((n,len(BONES)))
def only(n,b): w=W(n); w[:,IX[b]]=1; return w
P=[]; M=V(-1,1,1)          # (verts, tris, normals, colour+shade, zone, weights). Zones: 0 body, 1 wings, tuft and tail, 2 feet, 3 beak wood, 4 inside his beak, 5 opening feathers
def both(v,t,n,c,z,w):     # w is for his left; copy to the right
    P.append((v,t,n,c,z,w)); q=np.zeros_like(w)
    for nme,i in IX.items(): q[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
    P.append((v*M,t[:,::-1],n*M,c,z,q))
# the wing's own axes are mirrored, so its triangles are turned round on the way out
padw=lambda p:pad(tow(p)); footw=lambda p:foot(side(p))
def pads(p):
    q=side(p); r=np.full(p.shape[:-1],.6); m=np.abs(q-V(1.10,1.15,-.1)).max(-1)<1.1
    if m.any(): r[m]=padw(q[m])
    return r
def under(p): l=tow(side(p)); wl,wu=outline(l[...,0]); return (l[...,0]>.03)&(l[...,0]<L-.05)&(l[...,1]<wl*1.02)&(l[...,1]>-wu*1.02)&(l[...,2]>-.6)
# --- colours, as they're seen on the sheet
RUST,DEEP,ROSE=C(192,98,72),C(164,76,58),C(196,100,84); OCHRE,OCHRE2=C(204,138,58),C(150,88,34)
def col_body(p,n):
    c=np.tile(RUST,(len(p),1)); c=mix(c,C(200,108,78),ss(1.7,2.6,p[:,1])*.55); c=mix(c,DEEP,ss(1.3,.35,p[:,1])*.55); return mix(c,C(206,118,88),ss(.1,.8,noise(p*2.6+4))*.28)
def col_wing(p,t=None):
    c=np.tile(ROSE,(len(p),1)); c=mix(c,C(208,118,98),ss(.0,.8,noise(p*3.1+8))*.4); return c if t is None else mix(c,C(168,76,68),ss(.45,0,t)*.55)
v,t,n=part(body,(-1.25,.1,-1.3),(1.25,2.85,1.25),.026,13000); w=W(len(v)); k1,k2,k3=(ss(c-.17,c+.17,v[:,1]) for c in(1.10,1.36,1.62)); w[:,IX['body']]=1-k1; w[:,IX['neck1']]=k1*(1-k2); w[:,IX['neck2']]=k2*(1-k3); w[:,IX['head']]=k3
P.append((v,t,n,np.c_[col_body(v,n),np.maximum(ao(v,n,[(body,1),(pads,.55),(footw,.4)]),.45)],np.where(under(v),.25,0),w))   # .25: under a folded wing, where the wool lies flat
v,t,n=part(pad,(-.08,-.44,-.34),(L+.08,.60,.80),.018,3800); s,wd=v[:,0],v[:,1]; g=fromw(v); w=W(len(v)); a=ss(.36,.72,s); b=ss(.84,1.20,s); hm=ss(.04,-.22,wd)*.85+ss(.30,.04,wd)*.15
for nme,k in(('wing1.L',(1-a)*(1-hm)),('wing2.L',a*(1-b)*(1-hm)),('wing3.L',b*(1-hm)),('hem.L',(1-b)*hm)): w[:,IX[nme]]=k
w[:,IX['wing3.L']]+=b*hm
both(g,t[:,::-1],n@WR.T,np.c_[col_wing(g,np.clip(1-ss(.15,-.02,wd)*.25,0,1)),np.maximum(ao(g,n@WR.T,[(padw,1),(body,.5)]),.5)],1,w)
for i in range(5):
    for row in(0,1):
        f=feather(i,row); o=fpiv(i); e,c=fdir(i); r=.19; ln=FEATH[i][2]*(.52 if row else 1); pts=np.array([o+e*k+c*j for k in(-.05,ln+.03) for j in(-r,r)]); lo=pts.min(0)-V(.02,.02,.13); hi=pts.max(0)+V(.02,.02,.13)
        v,t,n=part(f,lo,hi,.018,420 if row else 620); tt=((v-o)@e)/ln; g=fromw(v); both(g,t[:,::-1],n@WR.T,np.c_[col_wing(g,tt),np.clip(.55+.45*tt,.5,1)],5,only(len(v),f'f{i+1}.L'))
for k,(Q,R,fl,fc) in TUFT.items():
    f,c=plume(Q,R,fl,fc); v,t,n=part(f,c.min(0)-.24,c.max(0)+.24,.016,1500 if k=='tall' else 700); w=W(len(v)); y=v[:,1]
    if k=='tall': q=ss(2.84,3.12,y); w[:,IX['tuftTall']]=q; r=ss(2.55,2.70,y)*(1-q); w[:,IX['tuft']]=r; w[:,IX['head']]=1-q-r
    else: q=ss(2.62,2.80,y); w[:,IX['tuftSide']]=q; w[:,IX['tuft']]=1-q
    P.append((v,t,n,np.c_[mix(col_wing(v),C(150,66,58),ss(2.95,2.62,y)*.5),np.maximum(ao(v,n,[(f,1),(body,.8)]),.5)],1,w))
for k,(Q,R,fl,fc) in TAIL.items():
    f,c=plume(Q,R,fl,fc); v,t,n=part(f,c.min(0)-.24,c.max(0)+.24,.018,900); col=np.c_[mix(col_wing(v),RUST,.45*np.ones(len(v))),np.maximum(ao(v,n,[(f,1),(body,.8)]),.5)]
    if k=='mid': P.append((v,t,n,col,1,only(len(v),'tail')))
    else: both(v,t,n,col,1,only(len(v),'tailFan.L'))
v,t,n=part(foot,(.08,-.02,-.32),(.68,.42,.46),.013,1500); v[:,1]=np.maximum(v[:,1],.004); w=W(len(v)); k=ss(.06,.15,v[:,2]); w[:,IX['toes.L']]=k; w[:,IX['foot.L']]=1-k
c=mix(np.tile(OCHRE,(len(v),1)),OCHRE2,ss(.10,.0,v[:,1])*.7+ss(.10,.32,v[:,1])*.35); both(v,t,n,np.c_[np.clip(c,0,1),np.maximum(ao(v,n,[(foot,1),(body,.7)]),.5)],2,w)
# --- his beak: carved from two wedges, flat facets with softly worn edges
TP,BT,RT,TIP,TIP2=V(0,2.030,.82),V(0,1.672,.85),V(.215,1.838,.80),V(0,1.880,1.205),V(0,1.864,1.180); LT=RT*M; MID=V(0,1.838,.84)
def facet(a,b,c,z,bone,rgb,nn,N=9):
    vs=[];ts=[];ix={}; fn=nrm(np.cross(b-a,c-a)); ctr=(a+b+c)/3
    if fn@(ctr-V(0,1.85,.80))<0 and nn is None or (nn is not None and fn@nn<0): b,c=c,b; fn=-fn
    for i in range(N+1):
        for j in range(N+1-i): ix[i,j]=len(vs); vs.append((i/N,j/N))
    for i in range(N):
        for j in range(N-i):
            ts.append((ix[i,j],ix[i+1,j],ix[i,j+1]))
            if i+j<N-1: ts.append((ix[i+1,j],ix[i+1,j+1],ix[i,j+1]))
    q=np.array(vs); bc=np.c_[1-q.sum(1),q]; p=bc@np.array([a,b,c]); edge=bc.min(1); r=nrm(p-V(0,1.85,.72)); worn=np.exp(-(edge/.055)**2)
    if z==3: p=p-fn*(worn*.007)[:,None]+fn*(.004*noise(p*14))[:,None]
    n=nrm(np.tile(fn,(len(p),1))+(r*(worn*.55)[:,None] if z==3 else 0)); col=mix(np.tile(rgb,(len(p),1)),C(240,178,92),worn*.35) if z==3 else mix(np.tile(rgb,(len(p),1)),C(206,104,90),ss(.13,.07,np.hypot(p[:,0]*1.3,(p[:,2]-.95)))*(1 if bone=='jaw' else 0))
    P.append((p,np.array(ts),n,np.c_[np.clip(col,0,1),.80+.20*ss(.84,1.0,p[:,2])],z,only(len(p),bone)))
WOOD,UNDER=C(222,154,66),C(196,124,48); MAW=C(118,42,34)
facet(TP,LT,TIP,3,'head',WOOD,None); facet(TP,RT,TIP,3,'head',WOOD,None); facet(BT,LT,TIP2,3,'jaw',UNDER,None); facet(BT,RT,TIP2,3,'jaw',UNDER,None)
facet(LT,RT,TIP-V(0,.004,.01),4,'head',MAW,V(0,-1,0)); facet(LT-V(0,.004,0),RT-V(0,.004,0),TIP2-V(0,.002,.006),4,'jaw',MAW,V(0,1,0))
o=0; vs,ts,ns,cs,zs,ws=[],[],[],[],[],[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.broadcast_to(np.array(zn,float),len(v)));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
j=np.argsort(-w,1)[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1)
# --- threads on his left wing; the right wears the mirror
R=lambda p:np.round(p,4).tolist(); TH=[]
def onpad(sw,off):         # the pad's outer face at these places
    q=np.c_[sw,np.full(len(sw),.6)]
    for _ in range(90): q[:,2]-=np.clip(pad(q),-.03,.03)*.8
    return q+grad(pad,q,.02)*off
s=L*(.5-.5*np.cos(np.linspace(.03,1,60)*np.pi)); wl,_=outline(np.minimum(s,L*.999)); s2=np.linspace(L*.996,L*.86,10); _,wu=outline(s2)
rim=np.r_[np.c_[s,wl],np.c_[s2,-wu][1:]]; rim=np.c_[rim,drape(rim[:,0],rim[:,1])+.105]; rl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(rim,axis=0),axis=1))]; q=np.linspace(.02,rl[-1],70); rim=np.stack([np.interp(q,rl,rim[:,i]) for i in range(3)],1)
TH.append(dict(k='rope',p=R(fromw(rim)),z=1))
s=np.linspace(.20*L,.93*L,60); wl,_=outline(s); TH.append(dict(k='dash',p=R(fromw(onpad(np.c_[s,wl*.66-.02],.004))),z=1))
q=np.c_[s,wl*.66-.02,np.full(len(s),-.6)]      # and on the inner face, which shows when he wraps up to sleep
for _ in range(90): q[:,2]+=np.clip(pad(q),-.03,.03)*.8
TH.append(dict(k='dash',p=R(fromw(q+grad(pad,q,.02)*.004)),z=1))
# --- eyes: soft patches that follow his head
def patch(f,c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); p=c0+g[:,:1]*R0+g[:,1:]*U0; N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; p=p+N*.3
    for _ in range(90): p=p-N*np.clip(f(p),-.04,.04)[:,None]*.9
    return dict(p=R(p),n=R(grad(f,p,.05)),uv=R(g),nx=len(xs),ny=len(ys))
e0=np.array([[.405,1.950,1.2]])
for _ in range(90): e0[:,2]-=np.clip(body(e0),-.04,.04)*.9
en=nrm(grad(body,e0,.08)[0]*V(.75,.5,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en); EYE=patch(body,e0[0],er,eu,np.linspace(-.19,.19,23),np.linspace(-.21,.21,25))
# --- write the GLB
bl=b''; bv=[]; ac=[]
def put(a,ct,ty,norm=False,target=34962,mm=False):
    global bl
    while len(bl)%4: bl+=b'\0'
    b=a.tobytes(); bv.append(dict(buffer=0,byteOffset=len(bl),byteLength=len(b),**({'target':target} if target else {}))); bl+=b
    d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
    if norm: d['normalized']=True
    if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
    ac.append(d); return len(ac)-1
at=dict(POSITION=put(v.astype('<f4'),5126,'VEC3',mm=True),NORMAL=put(nrm(n).astype('<f4'),5126,'VEC3'),COLOR_0=put(np.round(np.clip(c,0,1)*255).astype('u1'),5121,'VEC4',True),JOINTS_0=put(j.astype('u1'),5121,'VEC4'),WEIGHTS_0=put(k8.astype('u1'),5121,'VEC4',True),_ZONE=put(zn.astype('<f4'),5126,'SCALAR'))
assert len(v)<65536; ii=put(t.astype('<u2').reshape(-1),5123,'SCALAR',target=34963); ib=np.zeros((len(BONES),16),'<f4')
for i,b in enumerate(BONES): m=np.eye(4); m[:3,3]=-np.array(b[2]); ib[i]=m.T.reshape(-1)
ibm=put(ib,5126,'MAT4',target=None); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='felt-button',mesh=0,skin=0)); bl+=b'\0'*(-len(bl)%4)
js=dict(asset=dict(version='2.0',generator='felt button build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='felt-button',primitives=[dict(attributes=at,indices=ii,material=0)])],
 materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=TH,eye=EYE,eyeAt=R(e0[0]),blush=[.590,1.665],tip=R(TIP),wing=dict(s=R(S),d=R(WR[:,0]),u=R(WR[:,1]),n=R(WR[:,2]),L=float(L)),feathers=[dict(turn=f[1]) for f in FEATH]))
jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open('felt-button.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
print('verts',len(v),'tris',len(t),'bones',len(BONES),'bytes',28+len(jb)+len(bl),'bounds',v.min(0).round(2),v.max(0).round(2))
