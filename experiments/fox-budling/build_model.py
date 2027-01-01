"""Step 4. Builds fox-budling.glb: one light skinned mesh on the fox family's own 28 bones (the Hatchling's names, refitted), painted felt colours, baked soft shade, the
cut lines of his second felt (cream mask, ear linings and brush tip, cocoa socks), and where the stitches, ear embroidery, Moon marks, eyes and mouth go.
His two folded buds are one small mesh of their own, hung from the chest. python3 segment.py && python3 pieces.py && python3 build_model.py"""
import json,struct
sys_argv=__import__('sys').argv
from pieces import *
OUT=dict(np.load(H+'/work/pieces.npz')); rad=np.radians; R=lambda p:np.round(p,4).tolist(); M=V(-1,1,1)
_T=np.random.default_rng(4).random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): r=r+np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])*_T[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]
    return r*2-1
NOSE=V(0,1.970,1.000)
BONES=[('root',None,(0,0,0)),('hips','root',(0,.42,-.42)),('trunk','hips',(0,.62,-.34)),('chest','hips',(0,.98,-.02)),('bust','chest',(0,1.06,.05)),('bib','bust',(0,1.27,.46)),('head','chest',(0,1.42,.0)),('nose','head',tuple(NOSE))]
for i,s in enumerate(TJ): BONES.append((f'tail{i+1}',f'tail{i}' if i else 'hips',(0,TR[1],TR[2]-s*LT)))
for sx,S in((1,'L'),(-1,'R')):
    BONES+=[(f'frontUpr.{S}','chest',(.29*sx,1.00,.16)),(f'frontPaw.{S}',f'frontUpr.{S}',(.25*sx,.34,.47)),(f'hindUpr.{S}','hips',(.48*sx,.56,-.30)),(f'hindFoot.{S}',f'hindUpr.{S}',(.56*sx,.18,.06)),
        (f'ear1.{S}','head',(.56*sx,2.16,-.30)),(f'ear2.{S}',f'ear1.{S}',(.64*sx,2.46,-.34)),(f'ear3.{S}',f'ear2.{S}',(.72*sx,2.80,-.37))]
IX={b[0]:i for i,b in enumerate(BONES)}; AT={b[0]:np.array(b[2],float) for b in BONES}; assert len(BONES)==28
# ---------- colours ----------
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
COAT,LIGHT,WARM,EMBER=C(244,124,42),C(253,148,66),C(226,104,30),C(188,80,22)
def wool(p): c=np.tile(COAT,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.45); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.45)
def col_head(p): x,y,z=p.T; c=mix(wool(p),EMBER,ss(1.85,1.45,y)*ss(.1,-.5,z)*.40); return mix(c,EMBER,ss(.80,1.05,np.abs(x))*ss(.3,-.2,z)*.35)
def col_body(p): return mix(wool(p),EMBER,ss(.55,.0,p[:,1])*.40)
def col_tail(p): return mix(wool(p),EMBER,ss(.50,.02,tails(p))*.45)
def col_ear(p): return mix(mix(wool(p),WARM,np.full(len(p),.6)),EMBER,np.clip(ss(2.6,2.0,p[:,1])*.35+ss(.0,-.06,cut_ear(p,OUT['earL_n'])*-1)*ss(-.45,-.30,p[:,2])*.45,0,1))
def col_ruff(p): c=np.tile(C(253,219,174),(len(p),1)); c=mix(c,C(243,190,136),ss(1.20,1.36,p[:,1])*.55); return mix(c,C(255,232,198),ss(0,.8,noise(p*6))*.5)
# ---------- where the second felt starts: cut<0 ----------
_PH=[0,6,12,18,24,31,40,50,60,72,84,94,102]; _TOP=[1.94,1.94,1.97,2.05,2.13,2.18,2.16,2.07,1.97,1.87,1.79,1.70,1.60]
_YY=[1.25,1.38,1.45,1.52,1.58,1.65,1.72,1.80,1.90]; _FM=[50,70,84,94,88,100,90,96,92]
def smooth(x,X,Y,w): return sum(np.interp(x+k*w,X,Y)*g for k,g in((-1,.25),(0,.5),(1,.25)))
def cut_head(p): f=np.degrees(np.arctan2(np.abs(p[:,0]),p[:,2]+.02)); return np.maximum(p[:,1]-smooth(f,_PH,_TOP,4.5),np.radians(f-smooth(p[:,1],_YY,_FM,.022))*.9)
CUP=gaussian_filter(np.repeat(np.array([(.37,2.60),(.54,2.81),(.70,2.95),(.82,2.97),(.905,2.78),(.935,2.45),(.90,2.18),(.82,2.02),(.62,2.05),(.42,2.35)]),8,0),(5,0),mode='wrap')
def within(q): a,b=CUP,np.roll(CUP,-1,0); x,y=q[:,:1],q[:,1:]; c=((a[:,1]>y)!=(b[:,1]>y))&(x<(b[:,0]-a[:,0])*(y-a[:,1])/(b[:,1]-a[:,1]+1e-12)+a[:,0]); return c.sum(1)%2==1
def cut_ear(p,n):
    d=cKDTree(np.vstack([CUP+(np.roll(CUP,-1,0)-CUP)*k/4 for k in range(4)])).query(p[:,:2])[0]; d=np.where(within(p[:,:2]),-d,d); return np.maximum(d-.03,(.05-n[:,2])*.3)
tooth=lambda a:np.abs((a/(2*np.pi))%1-.5)*2
def cut_tail(p): s=tails(p); a=np.arctan2(p[:,0],p[:,1]-TR[1]); return (.575-.17*tooth(a*4+.6)-.025*tooth(a*9+2)-s)*LT*.5
def sock(h): return lambda p:p[:,1]-h-.045*np.sin(np.arctan2(p[:,0]-.3,p[:,2]-.45)*6+1)*.6-.02*noise(p*11)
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
def ball(n=5):      # a cube blown round, so it is all quads
    g=np.tan(np.linspace(-1,1,n+1)*np.pi/4); vs,qs,o=[],[],0
    for a in range(3):
        for s in(1,-1):
            A,B=np.meshgrid(g,g,indexing='ij'); p=np.zeros((n+1,n+1,3)); p[...,a]=s; p[...,(a+1)%3]=A; p[...,(a+2)%3]=B; vs.append(p.reshape(-1,3)); i=np.arange((n+1)**2).reshape(n+1,n+1); q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); qs.append((q if s>0 else q[:,::-1])+o); o+=(n+1)**2
    v=nrm(np.vstack(vs)); u,f,inv=np.unique(np.round(v,5),axis=0,return_index=True,return_inverse=True); return v[f],inv.reshape(-1)[np.vstack(qs)]
add_piece('head',0,col_head,only('head'),cut=cut_head)
b,bq_=ball(8); k=ss(.25,-.9,b[:,1]); keep('nose',NOSE+b*V(.112,.066,.072)*np.c_[1-.34*k,1+0*k,1-.10*k]-np.c_[0*k,.012*k,0*k],bq_); add_piece('nose',5,lambda p:mix(np.tile(C(92,48,27),(len(p),1)),C(138,82,52),ss(-.01,.05,p[:,1]-NOSE[1])),only('nose'))
def wbody(p): w=W(len(p)); y=p[:,1]; ch=ss(.52,1.08,y+.35*(p[:,2]+.1)); hd=.30*ss(1.30,1.55,y); w[:,IX['bust']]=ch*(1-hd); w[:,IX['head']]=ch*hd; w[:,IX['trunk']]=1-ch; return w
add_piece('torso',1,col_body,wbody)
FRONT={0:1,1:1,2:.55,8:.6,9:1}      # which leaves of the ruff swing with the bib; the rest stay with his shoulders
def wruff(p): w=W(len(p)); y=p[:,1]; fr=np.array([FRONT.get(int(i),0) for i in OUT['ruff_i']]); k=ss(1.25,.95,y)*fr; hd=.35*ss(1.30,1.41,y); w[:,IX['bib']]=k; w[:,IX['bust']]=(1-k)*(1-hd); w[:,IX['head']]=(1-k)*hd; return w
add_piece('ruff',8,col_ruff,wruff)
def warm(p): w=W(len(p)); y=p[:,1]; k=ss(.58,.24,y); h=.35*ss(.86,1.10,y); w[:,IX['frontPaw.L']]=k; w[:,IX['frontUpr.L']]=(1-k)*(1-h); w[:,IX['bust']]=(1-k)*h; return w
add_piece('armL',9,col_body,warm,True,sock(.335))
def wleg(p): w=W(len(p)); k=ss(-.16,.12,p[:,2])*ss(.50,.20,p[:,1]); w[:,IX['hindFoot.L']]=k; w[:,IX['hindUpr.L']]=1-k; return w
add_piece('legL',10,col_body,wleg,True,lambda p:np.maximum(sock(.30)(p),(.06-p[:,2])*.8))
def wtail(p):
    w=W(len(p)); u=np.interp(tails(p),TJ+[1.],np.arange(TN+1))
    for i in range(TN): w[:,IX[f'tail{i+1}']]=np.exp(-((u-i-.5)/.62)**2)
    w[:,IX['hips']]=np.exp(-((u+.5)/.55)**2)*1.2; return w
add_piece('tail',2,col_tail,wtail,cut=cut_tail)
def wear_(p): w=W(len(p)); y=p[:,1]; a=ss(2.20,2.58,y); b=ss(2.58,2.98,y); r=.6*ss(2.22,1.95,y); w[:,IX['head']]=(1-a)*r; w[:,IX['ear1.L']]=(1-a)*(1-r); w[:,IX['ear2.L']]=a*(1-b); w[:,IX['ear3.L']]=a*b; return w
add_piece('earL',3,col_ear,wear_,True,lambda p:cut_ear(p,OUT['earL_n']))
MESH={k:trimesh.Trimesh(OUT[k+'_v'],tri(OUT[k+'_q']),process=False) for k in('head','torso','armL','legL','earL','tail','ruff')}
# cocoa pads and cream toe beans, felted under each paw
SOLE={}
for nm,own_ in(('armL','frontPaw.L'),('legL','hindFoot.L')):
    v=OUT[nm+'_v']; f=v[(v[:,1]<.10)&(v[:,2]>(.20 if nm=='armL' else .0))]; c0,z0,z1=(f[:,0].min()+f[:,0].max())/2,f[:,2].min(),f[:,2].max(); wd=(f[:,0].max()-f[:,0].min())/2; SOLE[nm]=(float(c0),float(z0),float(z1)); b,q=ball(3)
    for i,(x,z,rx,rz) in enumerate([(0,z1-.285,.115,.090)]+[(a*wd,z1-.135-.045*abs(a),.040,.048) for a in(-.62,-.21,.21,.62)]):
        p=V(c0+x,0,z)+b*V(rx,1,rz); l,ri,_=MESH[nm].ray.intersects_location(p*V(1,0,1)-V(0,1,0),np.tile(V(0,1,0),(len(p),1)),multiple_hits=False); y=np.full(len(p),np.nan); y[ri]=l[:,1]; y=np.where(np.isnan(y),np.nanmin(y),y); p[:,1]=y+b[:,1]*.016+.004
        keep(f'pad{i}{nm}',p,q); add_piece(f'pad{i}{nm}',11,lambda p,i=i:np.tile(C(150,92,62) if i==0 else C(250,208,166),(len(p),1)),only(own_),True)
# ---------- soft shade ----------
o=0; vs,ts,ns,cs,zs,ws,qs=[],[],[],[],[],[],[]
for v,t,n,c,zn,w,q in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True));qs.append(q); o+=len(v)
v,t,n,c,zn,w,cutv=map(np.concatenate,(vs,ts,ns,cs,zs,ws,qs)); n=nrm(n)
rg=np.random.default_rng(2); K=36; dirs=nrm(rg.normal(size=(K,3))); sc=trimesh.Trimesh(v,t,process=False); occ=np.zeros(len(v)); og=v+n*.02
for a in dirs: u=nrm(n+a*.98); loc,ri,_=sc.ray.intersects_location(og,u,multiple_hits=False); dist=np.full(len(og),9.); dist[ri]=np.linalg.norm(loc-og[ri],axis=1); occ+=np.clip(1-dist/.50,0,1)
ao=1-occ/K; L_=lap(t,len(v))
for _ in range(3): ao=.5*ao+.5*(L_@ao)
FLOOR={0:.42,1:.45,2:.60,3:.48,5:.62,8:.50,9:.42,10:.42,11:.75}; ao=np.maximum(np.clip(ao*1.14,0,1),np.array([FLOOR[int(z)] for z in zn])); c=np.c_[c,ao]
j=np.argsort(-w,1,kind='stable')[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1); hol=((L_@v-v)*n).sum(1); hol=hol-L_@(L_@(L_@hol)); hol=L_@hol; gain=np.select([zn==3,zn==8,zn==0],[34.,24.,10.],8.); c[:,:3]=np.where((cutv<0)[:,None]&(zn==3)[:,None],c[:,:3],c[:,:3]*np.clip(1-hol*gain,.62,1.16)[:,None]); j=np.where(k8>0,j,0)
# ---------- threads, in the resting pose ----------
def fall(m,o,d,off=.002,all_=False):
    o=np.array(o,float); d=np.broadcast_to(np.array(d,float),o.shape); l,i,f=m.ray.intersects_location(o,d,multiple_hits=False); p=np.full(o.shape,np.nan); nn=np.zeros(o.shape); p[i]=l; nn[i]=m.face_normals[f]; ok=~np.isnan(p[:,0]); assert not all_ or ok.all(); return (p+nn*off)[ok]
T=[]
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
HC=V(0,1.95,-.02); a=rad(np.linspace(20,214,110)); d=nrm(np.c_[.006*np.sin(a*9),np.sin(a),np.cos(a)]); add('seam',fall(MESH['head'],HC+d*2.4,-d),0)
add('seam',fall(MESH['torso'],np.c_[np.zeros(36),np.linspace(1.12,.55,36),np.full(36,-2.4)],(0,0,1)),1)
add('seam',fall(MESH['tail'],np.c_[np.zeros(36),np.full(36,2.),TR[2]-LT*np.linspace(.05,.46,36)],(0,-1,0)),2)
def seamline(q):     # evenly smoothed, so stitches don't jump between lumps
    for _ in range(4): q[1:-1]=.5*q[1:-1]+.25*(q[:-2]+q[2:])
    return q
an=rad(np.linspace(-58,118,70)); ec=V(.68,2.60,-.30); d=np.c_[np.cos(an),np.sin(an)*1.0,0*an]; q=seamline(fall(MESH['earL'],ec+d*1.5,-d,.004)); [add('seam',q*V(s,1,1),3,rim=1) for s in(1,-1)]        # down the outside of each ear's rim
def rimrope(off=.088):      # the chunky plied yarn the sheet sews round the mouth of each ear
    g=CUP-np.roll(CUP,1,0); nn=nrm(np.c_[-g[:,1],g[:,0]]); nn*=np.sign((nn*(CUP-CUP.mean(0))).sum(1).sum()); q=CUP+nn*off; q=np.roll(q,-int(np.argmin(np.hypot(q[:,0]-.66,q[:,1]-1.95))),0); q=q[6:-8]; q=q[np.argsort(np.arange(len(q)))]
    return seamline(seamline(fall(MESH['earL'],np.c_[q,np.full(len(q),1.5)],(0,0,-1),.0)))
q=rimrope(); print('rope',q[0].round(2),q[len(q)//2].round(2),q[-1].round(2)); [add('rope',q*V(s,1,1),3) for s in(1,-1)]
if 0:
  for s in(1,-1): x=np.linspace(-.5,.5,8); add('tick',fall(MESH['head'],np.c_[s*(.40+x*.085),2.345-x*.035-.03*x*x,np.full(8,2.8)],(0,0,-1),.004),0)            # the two little brow stitches the sheet gives him
for nm,z in(('armL',9),('legL',10)):
    c0,z0,z1=SOLE[nm]; wd=.17
    for x in(-.085,0,.085):
        y=np.linspace(.20,.03,12); q=fall(MESH[nm],np.c_[c0+x*(1+.25*(.2-y)),y,np.full(12,2.)],(0,0,-1),.001); [add('toe',q*V(s,1,1),z) for s in(1,-1)]
# the four Venus patterns, in the lining of his own left ear; his right wears the mirror
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[]); SM=trimesh.Trimesh(taubin(OUT['earL_v'],lap(tri(OUT['earL_q']),len(OUT['earL_v'])),25),tri(OUT['earL_q']),process=False)
def online(xy,off=.014): xy=np.asarray(xy,float); q=fall(SM,np.c_[xy,np.full(len(xy),1.5)],(0,0,-1),0,True); return seamline(q)+V(0,0,off)
def sew(shape,k_,p,**e): VENUS[shape].append(dict(k=k_,p=R(p),z=3,**e))
seg=lambda a,b,n=14:V(*a)+(V(*b)-V(*a))*np.linspace(0,1,n)[:,None]
for a_,b_,r in(((.620,2.58),(.700,2.84),.042),((.560,2.58),(.535,2.75),.034),((.680,2.55),(.830,2.70),.040),((.710,2.47),(.850,2.50),.032),((.545,2.50),(.470,2.60),.028)): sew('teardrop','drop',online(seg(a_,b_)),r=r)
from scipy.interpolate import CubicSpline
WV=np.array([(.875,2.60),(.845,2.71),(.785,2.755),(.715,2.715),(.645,2.625),(.570,2.575),(.495,2.60)]); sew('waves','wave',online(CubicSpline(np.arange(7),WV)(np.linspace(0,6,44))),r=.026)
st_=lambda s:np.c_[.60+.13*s+.03*np.sin(s*3),2.36+.46*s]; sew('sprig','stem',online(st_(np.linspace(0,1,16)),.010),r=.014)
for s0,dx,dy,l in((1.0,.30,1,.13),(.66,-.55,.85,.14),(.62,1,.45,.14),(.32,-.9,.75,.11),(.28,1,.15,.13)): q=st_(np.array([s0]))[0]; d=V(dx,dy)/np.hypot(dx,dy); sew('sprig','leaf',online(seg(q+d*.01,q+d*l,12),.012),r=.030)
bb=np.linspace(0,np.pi,16)
for cx,cy,r in((.555,2.55,.078),(.700,2.63,.090),(.840,2.53,.068)): sew('scallops','stem',online(np.c_[cx-r*np.cos(bb),cy+r*np.sin(bb)*1.05],.012),r=.018)
# ---------- Moon marks ----------
onface=lambda xy,off=.010:fall(MESH['head'],np.c_[xy,np.full(len(xy),2.8)],(0,0,-1),off); MARKS={}
b=np.linspace(rad(105),rad(366),34); MARKS['crescent']=[dict(k='moon',p=R(seamline(onface(np.c_[-.005+.120*np.cos(b),2.425+.108*np.sin(b)],.022))),z=0,r=.056)]
s=np.linspace(0,1,14); MARKS['petals']=[dict(k='petal',p=R(onface(np.c_[x+dx*(s-.5),y+l*(s-.5)],.012)),z=0,r=r) for x,y,dx,l,r in((0,2.47,0,.200,.058),(-.165,2.43,-.08,.140,.044),(.165,2.43,.08,.140,.044),(0,2.29,0,-.110,.042))]
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(s-.5)*.036,y+0*s],.004)),z=0,r=.032) for m in(1,-1) for x,y in((m*.50,1.745),(m*.66,1.755),(m*.58,1.655))]
# ---------- face patches ----------
SK=trimesh.Trimesh(taubin(OUT['head_v'],lap(tri(OUT['head_q']),len(OUT['head_v'])),14),tri(OUT['head_q']),process=False)
def patch(c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; l=fall(SK,c0+g[:,:1]*R0+g[:,1:]*U0+N*1.4,-N,0); assert len(l)==len(g),(len(l),len(g)); G=l.reshape(len(ys),len(xs),3); nn=nrm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0))).reshape(-1,3); nn*=np.sign(nn@N)[:,None]; return dict(p=R(G.reshape(-1,3)),n=R(nn),uv=R(g),nx=len(xs),ny=len(ys))
EYEAT=(.395,1.985); e0=fall(SK,[(*EYEAT,2.8)],(0,0,-1),0); near_=np.linalg.norm(SK.vertices-e0,axis=1)<.14; en=nrm(SK.vertex_normals[near_].mean(0)*V(.85,.35,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en); eu=nrm(eu+er*.08); er=np.cross(eu,en)
EYE=patch(e0[0],er,eu,np.linspace(-.24,.27,25),np.linspace(-.26,.46,37)); MOUTH=patch(V(0,1.865,.9),V(1,0,0),V(0,1,0),np.linspace(-.33,.33,35),np.linspace(-.40,.12,34))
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
nodes.append(dict(name='fox-budling',mesh=0,skin=0)); from scipy.spatial.transform import Rotation
for s,S in((1,'L'),(-1,'R')):
    y=BR[:,1]*[s,1,1]; x=nrm(V(s*BR[0,0],BR[1,0],BR[2,0])*s); x=nrm(x-y*(x@y)); r_=np.stack([x,y,np.cross(x,y)],1); nodes[IX['chest']]['children'].append(len(nodes)); nodes.append(dict(name='bud.'+S,mesh=1,translation=R(BUDAT*[s,1,1]-AT['chest']),rotation=[round(float(a),6) for a in Rotation.from_matrix(r_).as_quat()]))
js=dict(asset=dict(version='2.0',generator='fox budling build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='fox-budling',primitives=[dict(attributes=at,indices=ii,material=0)]),dict(name='bud',primitives=[bud])],materials=[dict(name='Felt coat',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=[.63,1.775],nose=NOSE.tolist(),venus=VENUS,marks=MARKS,buds=BUDS,soles=SOLE))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open(H+'/fox-budling.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
oq=np.cumsum([0]+[len(p[0]) for p in P]); np.savez(H+'/work/master.npz',names=[n for n,_ in QN],start=oq,quads=np.concatenate([q+o for (_,q),o in zip(QN,oq)]),nq=[len(q) for _,q in QN],col=c,nor=n,bud=bfv,budq=bfq,budat=np.array([BUDAT]),budrot=BR,cut=cutv)
np.savez(H+'/work/rigged.npz',v=v,t=t,w=w,zn=zn,bones=[b[0] for b in BONES],rest=[b[2] for b in BONES],par=[b[1] or '' for b in BONES])
print('points',len(v),'triangles',len(t)+2*len(bt),'(buds',2*len(bt),') bytes',28+len(jb)+len(bl),'json',len(jb),'worst weight error',abs(k8.sum(1)-255).max(),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)},SOLE)
