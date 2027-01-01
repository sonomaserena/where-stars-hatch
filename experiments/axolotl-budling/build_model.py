"""Step 3. Builds axolotl-budling.glb: one light skinned mesh on the axolotl family's own 28 bones (the Hatchling's names, refitted), painted felt colours and baked soft
shade, and where the stitches, frill edging, marks, eyes and mouth go. Mars's three fins share tail1 to tail4; the page shows one and moves those four bones to suit.
The two closed lily buds are one small mesh of their own, hung from the chest. python3 segment.py && python3 build_model.py   (it runs pieces.py itself)"""
import json,struct,sys,os
sys.path.insert(1,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','felt-axolotl'))
from pieces import *
from shape import noise
M=V(-1,1,1); rad=np.radians; R=lambda p:np.round(p,4).tolist()
BONES=[('root',None,(0,0,0)),('hips','root',(0,.50,-.72)),('chest','hips',(0,.68,-.06)),('head','chest',(0,1.20,.12))]
for sx,S in((1,'L'),(-1,'R')): BONES+=[(f'frontUpr.{S}','chest',(.42*sx,.88,.28)),(f'frontPaw.{S}',f'frontUpr.{S}',(.51*sx,.36,.66))]
for sx,S in((1,'L'),(-1,'R')): BONES+=[(f'hindUpr.{S}','hips',(.54*sx,.48,-.68)),(f'hindFoot.{S}',f'hindUpr.{S}',(1.0*sx,.30,-.28))]
BONES+=[(f'tail{i+1}','hips' if i==0 else f'tail{i}',tuple(p)) for i,p in enumerate(TAIL['sweep']['pts'])]
for sx,S in((1,'L'),(-1,'R')):
    for i,g in enumerate(FR): BONES+=[(f'frill{i+1}.{S}','head',tuple(g['root']*[sx,1,1])),(f'frill{i+1}Tip.{S}',f'frill{i+1}.{S}',tuple(g['mid']*[sx,1,1]))]
IX={b[0]:i for i,b in enumerate(BONES)}; AT={b[0]:np.array(b[2],float) for b in BONES}; assert len(BONES)==28
# ---------- colours, as the corrected views wear them ----------
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
PINK,PALE,DEEP,CREAM=C(248,174,163),C(254,202,184),C(234,138,136),C(254,221,193)
FRILL,FLIT,FDEEP,EDGE=C(240,138,146),C(248,164,164),C(216,100,120),C(253,190,166)
BLUSH=V(.735,1.80)
def felt(p): c=np.tile(PINK,(len(p),1)); c=mix(c,DEEP,ss(.15,-.9,noise(p*2.6+4))*.30); return mix(c,PALE,ss(.1,.8,noise(p*2.1+9))*.45)
def col_head(p):
    x,y,z=p.T; c=felt(p); c=mix(c,PALE,ss(2.2,2.8,y)*.45); c=mix(c,DEEP,ss(.10,-.45,z)*.25); c=mix(c,CREAM,ss(1.92,1.50,y+.26*np.abs(x)**2)*ss(.0,.55,z)*.82)
    r=np.hypot((np.abs(x)-BLUSH[0])/.27,(y-BLUSH[1])/.20)*(1+.10*noise(p*8)); return mix(c,C(246,128,138),ss(1.25,.25,r)*ss(.05,.35,z)*.44)
def col_body(p): x,y,z=p.T; c=felt(p); c=mix(c,DEEP,ss(.45,.0,y)*.40); return mix(c,PALE,ss(.7,1.2,y)*ss(0,-.4,z)*.35)
def col_limb(p): c=felt(p); c=mix(c,PALE,ss(.42,.10,p[:,1])*.55); return mix(c,C(240,150,150),ss(-.15,-.35,noise(p*5))*.15)
def col_petal(st,fin=0):
    def g(p):
        s,t=st.T; c=np.tile(FRILL,(len(p),1)); c=mix(c,FDEEP,ss(.45,.0,s)*.55); c=mix(c,FLIT,ss(.1,.8,noise(p*3+2))*.5); e=np.maximum(np.abs(t)**2,ss(.40,1,s)); c=mix(c,EDGE,ss(.80,1.0,e)*.60) if not fin else mix(mix(c,C(252,172,164),ss(.35,.9,s)*.7),EDGE,ss(.86,.97,e)*.9)
        if fin: c=mix(c,FDEEP,ss(.15,-1,np.cos(np.pi*fin*t))*ss(.1,.4,s)*ss(1.0,.7,s)*.42)        # the pleats' shaded folds
        return c
    return g
def col_pad(p): return mix(np.tile(C(238,128,140),(len(p),1)),C(250,162,166),ss(0,.7,noise(p*9))*.5)
# ---------- gather the pieces ----------
def W(n): return np.zeros((n,len(BONES)))
P=[]; QN=[]
def add_piece(k,zone,color,weight,both=False):
    v,q,_=OUT[k]; t=tri(q); n,_=normals(v,t); c=color(v); w=weight(v)
    for s in((1,-1) if both else (1,)):
        u=w
        if s<0:
            u=np.zeros_like(w)
            for nme,i in IX.items(): u[:,IX[nme[:-1]+'R'] if nme.endswith('.L') else i]+=w[:,i]
        QN.append((k+('' if s>0 else ' (right)') if both else k,q if s>0 else q[:,::-1])); P.append((v*[s,1,1],t if s>0 else t[:,::-1],n*[s,1,1],c,zone,u))
def lay(**b):
    def g(v): w=W(len(v)); [w.__setitem__((slice(None),IX[k.replace('_','.')]),f(v)) for k,f in b.items()]; return w
    return g
add_piece('head',0,col_head,lay(head=lambda p:np.ones(len(p))))
def wbody(p):
    w=W(len(p)); x,y,z=p.T; ch=ss(-.78,.18,z+.30*(y-.6)); hd=.45*ss(1.02,1.30,y)*ss(-.35,.1,z); w[:,IX['chest']]=ch*(1-hd); w[:,IX['head']]=ch*hd; w[:,IX['hips']]=1-ch; return w
add_piece('torso',1,col_body,wbody)
def wlimb(u,f,a,b,hold,top):        # a limb bends across its ankle, and its very top is sewn to the body
    A,B=AT[u],AT[f]; d=nrm(B-A); L=np.linalg.norm(B-A)
    def g(p): w=W(len(p)); s=(p-A)@d/L; k=ss(a,b,s); k=np.maximum(k,ss(.34,.20,p[:,1])); h=top*ss(.05,-.45,s); w[:,IX[f]]=k; w[:,IX[u]]=(1-k)*(1-h); w[:,IX[hold]]=(1-k)*h; return w
    return g
add_piece('armL',9,col_limb,wlimb('frontUpr.L','frontPaw.L',.62,1.15,'chest',.55),True); add_piece('footL',10,col_limb,wlimb('hindUpr.L','hindFoot.L',.55,1.15,'hips',.55),True)
# rose pads, embroidered under each paw: one broad, four small
for nm,h,big,own in(('armL',AR,1.14,'frontPaw_L'),('footL',HR,1.10,'hindFoot_L')):
    f=V(np.sin(h['f']),0,np.cos(h['f'])); s=np.cross(V(0,1,0),f); T_=trimesh.Trimesh(OUT[nm][0],tri(OUT[nm][1]),process=False)
    for i,(a,b_,ra,rb) in enumerate([(0,-.06,.150,.120)]+[(x*1.0,z+.055,.058,.070) for x,_,z in TOES]):
        b,q=cube(5); o=h['at']+(s*a+f*b_)*big; p=o+(b[:,:1]*ra*s+b[:,2:]*rb*f)*big; l,ri,_=T_.ray.intersects_location(p-V(0,1,0)+V(0,.0,0),np.tile(V(0,1,0),(len(p),1)),multiple_hits=False); y=np.full(len(p),np.nan); y[ri]=l[:,1]; y=np.where(np.isnan(y),np.nanmax(y),y); p[:,1]=y+b[:,1]*.020+.006
        keep(f'pad{i}{nm}',p,q); add_piece(f'pad{i}{nm}',11,col_pad,lay(**{own:lambda p:np.ones(len(p))}),True)
HM=trimesh.Trimesh(OUT['head'][0],tri(OUT['head'][1]),process=False)
for i,g in enumerate(FR):
    k=['frillT','frillM','frillB'][i]; st=g['st']
    def wf(p,st=st,i=i): w=W(len(p)); s=st[:,0]; h=ss(.30,.10,s); t=ss(.36,.78,s); w[:,IX['head']]=h; w[:,IX[f'frill{i+1}.L']]=(1-h)*(1-t); w[:,IX[f'frill{i+1}Tip.L']]=(1-h)*t; return w
    add_piece(k,3,col_petal(st),wf,True)
TZ=dict(sweep=2,short=4,curl=5)
def wtail(name):
    pts=np.array(TAIL[name]['pts']); st=TAIL[name]['st']
    def g(p):
        w=W(len(p))
        if name=='curl': b=[0,.30,.52,.74]; d=st[:,0]; g_=.10
        else: ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; tot=ln[-1]/(.72); d=.55*(pts[0][2]-p[:,2])+.45*st[:,0]*tot; b=ln; g_=.20 if name=='sweep' else .13
        h=ss(.16,.02,st[:,0]); w[:,IX['hips']]=h*.9; r=1-h*.9
        for i in range(4): u=ss(b[i]-g_,b[i]+g_,d) if i else 1; dn=1-ss(b[i+1]-g_,b[i+1]+g_,d) if i<3 else 1; w[:,IX[f'tail{i+1}']]=r*u*dn
        return w
    return g
for k,z in TZ.items(): add_piece(k,z,col_petal(TAIL[k]['st'],dict(sweep=9,short=7,curl=4)[k]),wtail(k))
# ---------- soft shade: how much sky each spot can see past his other pieces ----------
o=0; vs,ts,ns,cs,zs,ws=[],[],[],[],[],[]
for v,t,n,c,zn,w in P: vs.append(v);ts.append(t+o);ns.append(n);cs.append(c);zs.append(np.full(len(v),zn));ws.append(w/w.sum(1,keepdims=True)); o+=len(v)
v,t,n,c,zn,w=map(np.concatenate,(vs,ts,ns,cs,zs,ws))
ao=np.ones(len(v)); rg=np.random.default_rng(2); K=36; dirs=nrm(rg.normal(size=(K,3)))
for group in((0,1,3,9,10,11,2),(4,),(5,)):          # each fin is shaded in its own company
    sel=np.isin(zn,group); use=np.isin(zn,(0,1,3,9,10,11)+(group if group!=(0,1,3,9,10,11,2) else (2,))); body=t[use[t[:,0]]&(zn[t[:,0]]!=2 if len(group)==1 else True)]; sc=trimesh.Trimesh(v,body,process=False); occ=np.zeros(sel.sum()); og=v[sel]+n[sel]*.02
    for a in dirs: u=nrm(n[sel]+a*.98); loc,ri,_=sc.ray.intersects_location(og,u,multiple_hits=False); dist=np.full(len(og),9.); dist[ri]=np.linalg.norm(loc-og[ri],axis=1); occ+=np.clip(1-dist/.55,0,1)
    ao[sel]=1-occ/K
L_=lap(t,len(v))
for _ in range(4): ao=.5*ao+.5*(L_@ao)
FLOOR={0:.50,1:.45,2:.62,3:.58,4:.62,5:.62,9:.50,10:.50,11:.70}; ao=np.maximum(np.clip(ao*1.14,0,1),np.array([FLOOR[int(z)] for z in zn])); c=np.c_[c,ao]
j=np.argsort(-w,1,kind='stable')[:,:4]; k=np.take_along_axis(w,j,1); k/=k.sum(1,keepdims=True); k8=np.round(k*255).astype(int); k8[:,0]+=255-k8.sum(1); j=np.where(k8>0,j,0)
# ---------- threads, in the resting pose ----------
MESH={k:trimesh.Trimesh(OUT[k][0],tri(OUT[k][1]),process=False) for k in('head','torso','armL','footL')}
def fall(m,o,d,off=.002):
    o=np.array(o,float); d=np.broadcast_to(np.array(d,float),o.shape); l,i,f=m.ray.intersects_location(o,d,multiple_hits=False); p=np.full(o.shape,np.nan); nn=np.zeros(o.shape); p[i]=l; nn[i]=m.face_normals[f]; ok=~np.isnan(p[:,0]); return (p+nn*off)[ok]
T=[]
def add(k,p,z,**e): T.append(dict(k=k,p=R(p),z=z,**e))
HC=V(0,2.04,.235); rayin=lambda m,d,c_=HC:fall(m,c_+nrm(np.array(d,float))*2.4,-nrm(np.array(d,float)))
a=rad(np.linspace(14,222,110)); add('seam',rayin(MESH['head'],np.c_[.006*np.sin(a*9),np.sin(a),np.cos(a)]),0)
add('seam',fall(MESH['torso'],np.c_[np.zeros(40),np.linspace(1.30,.66,40)[::1],np.full(40,-2.4)],(0,0,1)),1)
st=lambda k,s,t,up=1:None
def onfin(name,s,t,off=.010):      # a line drawn on a fin's upper face, given as how far along and how far across
    v_,_,_=OUT[name]; st_=TAIL[name]['st']; h=len(v_)//2; from scipy.interpolate import LinearNDInterpolator as I_; n_,_=normals(*(lambda v,q:(v,tri(q)))(OUT[name][0],OUT[name][1])); face=slice(0,h)
    if name not in onfin.c: onfin.c[name]=(I_(st_[face]*[1,1],v_[face]),I_(st_[face],n_[face]))
    q=np.c_[s,t]; p=onfin.c[name][0](q)+onfin.c[name][1](q)*off; return p[~np.isnan(p[:,0])]
onfin.c={}
for nm,ribs,edge in(('sweep',9,.945),('short',7,.935),('curl',6,.90)):
    z=TZ[nm]
    if nm!='curl':
        sl=np.linspace(.13,edge-.035,30); tt=np.linspace(-.955,.955,260); sd_=np.r_[sl,edge-.03*np.abs(tt/.955)**30,sl[::-1]]; td_=np.r_[0*sl-.955,tt,0*sl+.955]; add('edge',onfin(nm,sd_,td_,.018),z)      # one cord, all the way round the scallops
        for i in range(ribs):
            t0=-1+(2*i+1)/ribs; s_=np.linspace(.20,.80 if i%2 else .72,24); add('vein',onfin(nm,s_,t0*(.97+.03*s_)),z)
            for sd in(1,-1): u=np.linspace(0,1,12); add('veinlet',onfin(nm,.46+.24*u,t0+sd*(.62/ribs)*u**.8),z)
        s_=np.linspace(.10,.86,40); add('seam',onfin(nm,s_,0*s_,.006),z)
    else:
        for sd in(1,-1): s_=np.linspace(.14,.97,70); add('edge',onfin(nm,s_,sd*(.86+.05*np.sin(s_*38))),z)
        for t0 in(-.5,0,.5): s_=np.linspace(.16,.90,40); add('vein',onfin(nm,s_,t0+0*s_),z)
add('bib',fall(MESH['torso'],np.c_[np.zeros(30),np.linspace(1.12,.20,30),np.full(30,2.4)],(0,0,-1),.001),1)
# toes: a thread between each, and a little wave of cream across every wrist
for nm,h,big,z in(('armL',AR,1.14,9),('footL',HR,1.10,10)):
    f=V(np.sin(h['f']),0,np.cos(h['f'])); s=np.cross(V(0,1,0),f); m_=MESH[nm]
    for x in(-.162,0,.162):
        y=np.linspace(.285,.05,12); p=h['at']+s*(x*big)+f*1.2; p=np.c_[np.full(12,p[0]),y*big,np.full(12,p[2])]; q=fall(m_,p,-f,.001)
        for sx in(1,-1): add('toe',q*V(sx,1,1),z)
    an=np.linspace(-1.25,1.25,60); ang=V(0,.50 if z==9 else .47,0); cen=h['at']+f*(-.10 if z==9 else -.14); d=(np.sin(an)[:,None]*s+np.cos(an)[:,None]*f); o_=cen+d*1.3+np.c_[0*an,ang[1]+.016*np.sin(an*14)-.055*np.cos(an),0*an]; q=fall(m_,o_,-d,.006)
    for sx in(1,-1): add('cuff',q*V(sx,1,1),z)
# the frills' edging, Venus by Venus, on his own left; his right wears the mirror. Both faces are sewn
VENUS=dict(scallops=[],teardrop=[],sprig=[],waves=[])
def online(g,s,t,sd,off=.010): return g['at'](np.asarray(s,float),np.asarray(t,float),sd*off)
for i,g in enumerate(FR):
    for sd in(1,-1):
        def sew(sh,k_,s,t,**e): VENUS[sh].append(dict(k=k_,p=R(online(g,s,t,sd)),z=3,i=i,**e))
        if sd>0:      # the face turned to you wears one loose line along a side and round the tip, as the corrected front view has it: waves along the top, scallops hung below
            a_=(.40,.99); b_=(.01,.60); u_=g['up']
            sew('waves','wave',*g['edge'](.155,.045,.50,'wave',part=a_ if u_>0 else b_),r=.032); sew('scallops','wave',*g['edge'](.140,.060,.33,'scallop',part=(b_ if u_>0 else a_) if i else (a_ if u_>0 else b_)),r=.032)
        else: sew('waves','wave',*g['edge'](.095,.030,.44,'wave'),r=.027); sew('scallops','wave',*g['edge'](.095,.040,.33,'scallop'),r=.027)
        for sh in('teardrop','sprig'): sew(sh,'wave',*g['edge'](.055,0,.2,'line'),r=.017)
        vt=[(0,.24,.82,0)]+[(x,a0,a1,x) for x in(.34,-.34) for a0,a1 in((.34,.62),(.52,.78))]
        x=np.linspace(0,1,16)
        for sh in('waves','scallops','teardrop'): sew(sh,'vein',.24+.56*x,0*x); [sew(sh,'veinlet',a0+.20*x,q_*x**.85) for q_ in(.52,-.52) for a0 in(.34,.52)]
        for s0,t0,l in((.46,-.42,.17),(.62,.0,.19),(.46,.42,.17)): sew('teardrop','drop',s0+l*x,t0*(1+.1*x),r=.040)
        sew('sprig','stem',.28+.50*x,.06*np.sin(x*3),r=.017)
        for a0,q_ in((.36,.46),(.36,-.46),(.52,.46),(.52,-.46),(.70,.0)): sew('sprig','leaf',a0+.15*x,q_*(.18+.82*x) if q_ else 0*x,r=.040)
# ---------- pearls on his back, and the Moon's marks ----------
rg=np.random.default_rng(9); PEARL=[]; cand=[]
while len(PEARL)<30:
    back=rg.random()<.45; o_=V(rg.uniform(-.70,.70),rg.uniform(.62,1.22) if not back else rg.uniform(1.75,2.72),-3.); q=fall(MESH['head' if back else 'torso'],[o_],(0,0,1),.004)
    if len(q) and abs(q[0][0])>.09 and all(np.linalg.norm(q[0]-x)>.20 for x,_ in PEARL) and not(.25<abs(q[0][0])<.95 and .9<q[0][1]<1.6 and not back): PEARL.append((q[0],0 if back else 1))
for p,z in PEARL: d=V(.012,0,0); add('pearl',np.linspace(p-d,p+d,6),z,r=round(float(rg.uniform(.021,.032)),4))
onface=lambda xy,off=.010:fall(MESH['head'],np.c_[xy,np.full(len(xy),2.8)],(0,0,-1),off); MARKS={}
b=np.linspace(rad(112),rad(368),34); MY=2.50; MARKS['crescent']=[dict(k='moon',p=R(onface(np.c_[.004+.125*np.cos(b),MY+.115*np.sin(b)],.022)),z=0,r=.072)]
MARKS['petals']=[dict(k='petal',p=R(onface(np.c_[x+np.linspace(-.5,.5,14)*.11,np.full(14,y)],.010)),z=0,r=r) for x,y,r in((0,2.56,.062),(-.19,2.50,.050),(.19,2.50,.050),(0,2.39,.038))]
MARKS['freckles']=[dict(k='freckle',p=R(onface(np.c_[x+(np.linspace(0,1,14)-.5)*.050,np.full(14,y)],.006)),z=0,r=.037) for m in(1,-1) for x,y in((m*.765,1.875),(m*.885,1.835),(m*.665,1.765),(m*.790,1.715))]
MARKS['blush']=[]
# ---------- face: soft patches that follow his head ----------
SK=trimesh.Trimesh(taubin(OUT['head'][0],lap(tri(OUT['head'][1]),len(OUT['head'][0])),10),tri(OUT['head'][1]),process=False)
def patch(c0,R0,U0,xs,ys):
    g=np.stack(np.meshgrid(xs,ys,indexing='xy'),-1).reshape(-1,2); N=nrm(np.cross(R0,U0)); N=N if N[2]>0 else -N; l=fall(SK,c0+g[:,:1]*R0+g[:,1:]*U0+N*1.4,-N,0); assert len(l)==len(g),(len(l),len(g)); G=l.reshape(len(ys),len(xs),3); nn=nrm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0))).reshape(-1,3); nn*=np.sign(nn@N)[:,None]; return dict(p=R(G.reshape(-1,3)),n=R(nn),uv=R(g),nx=len(xs),ny=len(ys))
EYEAT=(.54,2.06); e0=fall(SK,[(*EYEAT,2.8)],(0,0,-1),0); near=np.linalg.norm(SK.vertices-e0,axis=1)<.18; en=nrm(SK.vertex_normals[near].mean(0)*V(.80,.40,1)); eu=nrm(V(0,1,0)-en*en[1]); er=np.cross(eu,en)
EYE=patch(e0[0],er,eu,np.linspace(-.28,.28,27),np.linspace(-.30,.40,33)); MOUTH=patch(V(0,1.855,.9),V(1,0,0),V(0,1,0),np.linspace(-.33,.33,35),np.linspace(-.36,.12,31))
# ---------- each bud's crescents, in the bud's own space, turned in toward each other ----------
BM=trimesh.Trimesh(OUT['budflat'][0],tri(OUT['budflat'][1]),process=False); cb=np.linspace(rad(62),rad(298),30); CRES=[]
def budframe(s): y=BR[:,1]*[s,1,1]; x=nrm(V(1,0,0)-y*y[0]); return np.stack([x,y,np.cross(x,y)],1)
for s in(1,-1):      # his own left bud, then his right. Each wears one behind and one in front, so a moon shows whichever way he faces
    both=[]
    for dx,dz in((.05,-1.),(.62,.85)):
        F_=budframe(s).T; look_=nrm(F_@nrm(V(dx*s,.16,dz))); ru=nrm(F_@V(0,1,0)-look_*(look_@(F_@V(0,1,0)))); rr=F_@V(1,0,0); rr=nrm(rr-look_*(rr@look_)-ru*(rr@ru)); q=np.c_[-s*.105*np.cos(cb),.125*np.sin(cb)]
        o_=V(0,BUD['H']*.42,0)+q[:,:1]*rr+q[:,1:]*ru+look_*1.2; p_=fall(BM,o_,-look_,0); dp=p_@look_; from scipy.ndimage import gaussian_filter1d as gf1,maximum_filter1d as mx1; both.append(R(p_+(gf1(mx1(dp,11,mode='nearest'),3,mode='nearest')-dp+.006)[:,None]*look_))        # lies over the petals' creases, as one piece of gold
    CRES.append(both)
def seat(s):      # the patch of his back each bud is sewn to, and which bones move it, so a bud goes where its patch goes
    a_=BUD['at']*[s,1,1]; i_=np.where(zn==1)[0]; d_=np.linalg.norm(v[i_]-a_,axis=1); k_=np.argsort(d_)[:24]; w_=w[i_[k_]].mean(0); o_=np.argsort(-w_)[:4]; o_=o_[w_[o_]>.01]; return [[int(b_),round(float(w_[b_]/w_[o_].sum()),4)] for b_ in o_]
BUDS=dict(seat=[seat(1),seat(-1)],at=R(BUD['at']),q=None,H=BUD['H'],R=BUD['R'],up=R(BR[:,1]),crescent=CRES)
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
ibm=put(ib,5126,'MAT4',target=None); bfv,bfq,_=OUT['budflat']; bt=tri(bfq); bn,_=normals(bfv,bt)
bud=dict(attributes=dict(POSITION=put(bfv.astype('<f4'),5126,'VEC3',mm=True),NORMAL=put(nrm(bn).astype('<f4'),5126,'VEC3')),indices=put(bt.astype('<u2').reshape(-1),5123,'SCALAR',target=34963),material=0); nodes=[]
for nme,par,pos in BONES:
    pp=np.array(BONES[IX[par]][2]) if par else np.zeros(3); d=dict(name=nme,translation=np.round(np.array(pos)-pp,6).tolist()); ch=[i for i,b in enumerate(BONES) if b[1]==nme]
    if ch: d['children']=ch
    nodes.append(d)
nodes.append(dict(name='axolotl-budling',mesh=0,skin=0)); from scipy.spatial.transform import Rotation
for s,S in((1,'L'),(-1,'R')):
    y=BR[:,1]*[s,1,1]; x=nrm(V(1,0,0)-y*y[0]); r_=np.stack([x,y,np.cross(x,y)],1); nodes[IX['chest']]['children'].append(len(nodes)); nodes.append(dict(name='bud.'+S,mesh=1,translation=R(BUD['at']*[s,1,1]-AT['chest']),rotation=[round(float(a),6) for a in Rotation.from_matrix(r_).as_quat()]))
js=dict(asset=dict(version='2.0',generator='axolotl budling build_model.py'),scene=0,scenes=[dict(nodes=[0,len(BONES)])],nodes=nodes,meshes=[dict(name='axolotl-budling',primitives=[dict(attributes=at,indices=ii,material=0)]),dict(name='bud',primitives=[bud])],materials=[dict(name='Velvet felt',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=1))],
 skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibm,skeleton=0)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bl))],
 extras=dict(threads=T,eye=EYE,mouth=MOUTH,eyeAt=R(e0[0]),blush=BLUSH.tolist(),venus=VENUS,marks=MARKS,tails={k:dict(zone=TZ[k],bones=[R(p) for p in TAIL[k]['pts']]) for k in TZ},buds=BUDS,soles=dict(hand=[float(AR['at'][0]),float(AR['at'][2])],foot=[float(HR['at'][0]),float(HR['at'][2])])))
while len(bl)%4: bl+=b'\0'
js['buffers'][0]['byteLength']=len(bl); jb=json.dumps(js,separators=(',',':')).encode(); jb+=b' '*(-len(jb)%4)
open(H+'/axolotl-budling.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(jb)+len(bl))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(bl),b'BIN\0')+bl)
oq=np.cumsum([0]+[len(p[0]) for p in P]); np.savez(H+'/work/master.npz',names=[n for n,_ in QN],start=oq,quads=np.concatenate([q+o for (_,q),o in zip(QN,oq)]),nq=[len(q) for _,q in QN],col=c,nor=n,bud=bfv,budq=bfq,budat=np.array([BUD['at']]),budrot=BR)
np.savez(H+'/work/rigged.npz',v=v,t=t,w=w,zn=zn,bones=[b[0] for b in BONES],rest=[b[2] for b in BONES],tails=json.dumps(js['extras']['tails']))
print('verts',len(v),'tris',len(t),'bytes',28+len(jb)+len(bl),'json',len(jb),{int(z):int((zn[t[:,0]]==z).sum()) for z in np.unique(zn)})
