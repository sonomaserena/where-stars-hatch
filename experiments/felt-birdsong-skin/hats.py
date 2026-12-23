"""Mrs. Birdsong's spring and summer hats, from CH-02: a rose felt cloche with a cream flower, and a honey straw with a sage
bow. Writes assets/residents/mrs-birdsong-hat-spring.bin and -summer.bin, which game/src/render/felt-skin.js draws in the same wool as her skin.
In her model's own space, standing. data/hair.f32: where her hair and skin are above the chin (x, y, z, 1 for skin)."""
import os,json,struct,hashlib
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
H=os.path.dirname(os.path.abspath(__file__)); hair=np.fromfile(H+'/data/hair.f32','<f4').reshape(-1,4); hair=hair[hair[:,3]<.5][:,:3].astype(float); tree=cKDTree(hair[:,[0,2]]); rng=np.random.default_rng(7)
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
ROSE,ROSE2,CORD,THREAD,CREAM,HONEY,LEAF,STRAW,STRAW2,SAGE=map(rgb,('#cb7d77','#a3525c','#c98f52','#f6dfae','#f7e6c6','#e0a045','#9c965a','#ecc680','#c1904c','#9f9c69'))
u=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9); ease=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
class Hat:
    def __init__(s): s.v,s.n,s.c,s.f,s.k=[],[],[],[],[]; s.at=0
    # c: colour (one or per point). shade: how open to the light, 0..1. wool: how much loose wool grows on it
    def add(s,v,n,f,c,shade=1.,wool=1.):
        k=len(v); s.v.append(v); s.n.append(u(n)); s.c.append(np.c_[np.broadcast_to(c,(k,3)),np.broadcast_to(np.asarray(shade,float)*255,(k,))]); s.f.append(np.asarray(f)+s.at); s.k.append(np.full(len(f),wool)); s.at+=k
def net(P,loop=True):
    """faces and normals of a grid of points [i][j]. j goes round if loop. Outward is left to turn()"""
    m,k=P.shape[:2]; j=np.arange(k if loop else k-1); a=np.arange(m-1)[:,None]*k; q=lambda i,jj:a+i*k+(jj%k); f=np.stack([np.stack([q(0,j),q(1,j),q(0,j+1)],-1),np.stack([q(0,j+1),q(1,j),q(1,j+1)],-1)],2).reshape(-1,3)
    di=np.gradient(P,axis=0); dj=(np.roll(P,-1,1)-np.roll(P,1,1)) if loop else np.gradient(P,axis=1); return f,u(np.cross(di,dj)).reshape(-1,3)
def turn(v,n,f,out):
    n=np.where((n*out).sum(1)[:,None]<0,-n,n); t=v[f]; w=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); b=(w*n[f].mean(1)).sum(1)<0; f=f.copy(); f[b]=f[b][:,::-1]; return n,f
def tube(c,r,Q=6,flat=1.,face=None):
    c=np.array(c,float); t=u(np.gradient(c,axis=0)); up=np.broadcast_to([0,1.,.02] if face is None else face,c.shape); s=u(np.cross(t,up)); up=u(np.cross(s,t)); r=np.broadcast_to(r,len(c)); w=np.linspace(0,2*np.pi,Q,False)
    d=s[:,None]*np.cos(w)[None,:,None]+up[:,None]*np.sin(w)[None,:,None]*flat; v=(c[:,None]+d*r[:,None,None]); n=(s[:,None]*np.cos(w)[None,:,None]*flat+up[:,None]*np.sin(w)[None,:,None]).reshape(-1,3); f,_=net(v); v=v.reshape(-1,3); n,f=turn(v,u(n),f,n); return v,n,f
def blob(c,x,y,z,a,b,h,Q=9,R=5,bend=0.):
    """a soft cushion: half-lengths a along x, b along y, h along z. bend lifts its far end"""
    th=np.linspace(-np.pi/2,np.pi/2,R+2); w=np.linspace(0,2*np.pi,Q,False); X=np.cos(th)[:,None]*np.cos(w)*a; Y=np.cos(th)[:,None]*np.sin(w)*b; Z=np.sin(th)[:,None]*np.ones(Q)*h+bend*(X/a)**2*h
    P=c+X[...,None]*x+Y[...,None]*y+Z[...,None]*z; f,n=net(P); v=P.reshape(-1,3); n,f=turn(v,n,f,v-c); return v,n,f

# ---- how both hats sit: in the hollow between her buns, a little lower at the brow
class Seat:
    def __init__(s,wide,deep,mid,brow,back,top,full,brim,droop,flat=0.):
        s.w,s.d,s.m,s.b,s.k,s.top,s.full,s.brim,s.droop,s.flat=wide,deep,mid,brow,back,top,full,brim,droop,flat
        a=np.linspace(0,2*np.pi,97)[:-1]; s.a=a; s.lift=np.zeros((9,96))
        for i,e in enumerate(np.linspace(0,1,9)):          # wherever her own hair is higher than the brim, the brim rests on it. Not on the buns: those it slips in front of
            p=s.edge0(e,a); L=np.array([np.percentile(hair[q,1],97) if len(q) else 0 for q in tree.query_ball_point(p[:,[0,2]],.03)]); s.lift[i]=np.where(p[:,2]>-.02,np.maximum(0,L+.016-p[:,1]),0)
        s.lift=np.maximum.accumulate(np.maximum(s.lift,0),0)
        s.lift=gaussian_filter1d(gaussian_filter1d(s.lift,5,axis=1,mode='wrap'),1,axis=0)*1.15; print('brim lifted at most',s.lift.max().round(3))
    def base(s,z): return s.b+(s.k-s.b)*(s.m+s.d-z)/(2*s.d)
    def out(s,a): return s.brim*(.62+.38*ease(-.55,.35,np.sin(a)))
    def edge0(s,e,a):
        e=np.asarray(e,float); g=e*s.out(a); x=(s.w+g)*np.cos(a); z=s.m+(s.d+g)*np.sin(a); return np.stack([x,s.base(z)-s.droop*e**1.4*(.50+.35*ease(-.5,.4,np.sin(a))+.75*np.cos(a)**2*ease(-.35,.2,np.sin(a))),z],-1)
    def edge(s,e,a):
        e,a=np.broadcast_arrays(np.asarray(e,float),np.asarray(a,float)); p=s.edge0(e,a); i=np.clip(e,0,1)*8; i0=np.floor(i).astype(int).clip(0,7); r=lambda k:np.interp(np.mod(a,2*np.pi).ravel(),np.r_[s.a,2*np.pi],np.arange(97)).reshape(a.shape)
        j=r(0); j0=np.floor(j).astype(int); g=lambda ii,jj:s.lift[ii,jj%96]; fi,fj=i-i0,j-j0; p=p.copy(); p[...,1]+=(g(i0,j0)*(1-fj)+g(i0,j0+1)*fj)*(1-fi)+(g(i0+1,j0)*(1-fj)+g(i0+1,j0+1)*fj)*fi; return p
    def crown(s,t,a):                                      # t: 0 at the brim, 1 on top
        t,a=np.broadcast_arrays(np.asarray(t,float),np.asarray(a,float)); q=np.clip(t,0,1)*np.pi/2; c=np.cos(q).clip(0)**s.full; b=s.edge(np.zeros_like(a),a); x=s.w*c*np.cos(a); z=s.m+s.d*c*np.sin(a); y=b[...,1]+(s.top-b[...,1])*np.sin(q)**(1+s.flat); return np.stack([x,y,z],-1)
    def on(s,t,a):                                         # a spot on it: where, which way is out, which way is round
        e=.01; p=s.crown(t,a) if t>=0 else s.edge(-t,a); T=lambda q:(s.crown(q,a) if q>=0 else s.edge(-q,a)); d=u(T(t+e)-T(t-e)); r=u((s.crown(t,a+e) if t>=0 else s.edge(-t,a+e))-(s.crown(t,a-e) if t>=0 else s.edge(-t,a-e))); n=u(np.cross(r,d)); n=n if (n*(p-[0,1.7,s.m])).sum()>0 else -n; return p,n,r
SIDE=.86                                                   # where the flower and the bow go: toward her left, as drawn

def spring():
    h=Hat(); s=Seat(.305,.245,.125,1.800,1.858,2.090,.62,.125,.052); a=np.linspace(0,2*np.pi,72,False); mid=np.array([0,1.86,s.m])
    # one shell of thick felt: over the crown, down the brim, round its soft edge and back underneath
    top=[s.crown(t,a) for t in np.r_[.99995,.995,np.linspace(.95,.10,13),.04]]; br=[s.edge(e,a) for e in np.linspace(.06,1,9)]; upn=np.array([0,1.,0]); th=.016
    under=[s.edge(e,a)-upn*th*2 for e in np.linspace(1,0,6)]; o=np.stack([np.cos(a),0*a,np.sin(a)],1); roll=[s.edge(1.,a)+o*th*np.sin(w)+upn*th*(np.cos(w)-1) for w in (.7,1.57,2.44)]; inner=[s.crown(t,a)*[.95,1,1]+[0,-.03,s.m*0] for t in (.12,.4)]
    P=np.array(top+br+roll+under+inner); m=len(P); wob=gaussian_filter1d(gaussian_filter1d(rng.normal(0,1,(m,72)),3,axis=1,mode='wrap'),2,axis=0)*.010; P+=(P-mid)*wob[...,None]
    f,n=net(P); v=P.reshape(-1,3); i=np.repeat(np.arange(m),72); nt=len(top)+len(br); outw=v-mid; outw[(i>=nt+3)]*=-1; outw[(i>=nt+3)&(i<nt+9)]=[0,-1,0]; outw[(i>=len(top))&(i<nt)]=[0,1,0]; n,f=turn(v,n,f,outw)
    sh=np.where(i<len(top),1-.30*np.exp(-((i-len(top))/1.2)**2),np.where(i<nt,.80+.2*ease(len(top),len(top)+3,i),np.where(i<nt+3,.85,.38))); h.add(v,n,f,ROSE*(1+rng.normal(0,.012,(len(v),1))),sh,1.)
    c=s.crown(np.array([.995]),0.)[0]; 
    # the honey cord where the crown meets the brim: two strands twisted
    k=np.linspace(0,2*np.pi,241); p=s.crown(.045,k); o=np.stack([np.cos(k),0*k,np.sin(k)],1); p=p+o*.010
    for g in (0,np.pi): w=k*34+g; q=p+o*(.0062*np.cos(w))[:,None]+upn*(.0062*np.sin(w))[:,None]; h.add(*tube(q,.0076,5,face=o),CORD*1.02,.95,.0)
    # running stitch, cream, near the edge
    N=44
    for j in range(N):
        w=(j+np.linspace(.16,.74,5))/N*2*np.pi+rng.normal(0,.008); q=s.edge(.80,w); q[:,1]+=.0035+.0035*np.sin(np.linspace(0,np.pi,5)); h.add(*tube(q,.0050*np.array([.6,1,1,1,.6]),5),THREAD,1.,0.)
    # the flower and its leaves, lying against the crown over the cord
    C,N_,R=s.on(.26,SIDE); T=u(np.cross(N_,R)); T=T if T[1]>0 else -T; R=np.cross(T,N_)
    for ang,L,W in ((.42,.088,.040),(-.32,.094,.042),(-1.02,.080,.036)):
        x=u(R*np.cos(ang)+T*np.sin(ang)); y=np.cross(N_,x); z=N_; o=C+x*(.070+L*.62)+z*.004; v,n,f=blob(o,x,y,z,L*.72,W,.011,14,5,-.55); e=((v-o)@x)/(L*.72); v+=y*(((v-o)@y)*(-.55*ease(.1,1.,e)))[:,None]; h.add(v,n,f,LEAF*(1+.05*rng.normal()),.95,.9)
        q=np.linspace(-.85,.85,9); h.add(*tube(o+x*(q*L*.72)[:,None]+z*(.0125*(1-.55*q**2)-.006*q**2)[:,None],.0030,5,face=z),LEAF*.72,1.,0.)
    for j in range(6):
        g=j/6*2*np.pi+.26; x=u(R*np.cos(g)+T*np.sin(g)); y=np.cross(N_,x); o=C+x*.056+N_*(.022+.002*(j%2)); v,n,f=blob(o,x,y,N_,.045,.0335,.016,16,6,.25); e=((v-o)@x)/.045; w=((v-o)@y)/.0335; v-=x*(.010*np.exp(-(w/.28)**2)*ease(.55,1.,e))[:,None]; v-=N_*(.006*np.exp(-(w/.20)**2)*ease(-.8,.2,e)*ease(1.1,.4,e)*((v-o)@N_>0))[:,None]
        h.add(v,n,f,CREAM*(1-.10*np.exp(-((e+1)/.5)**2))[:,None],1-.35*ease(-.2,-1.,e),.8)
    h.add(*blob(C+N_*.036,R,T,N_,.023,.023,.014,12,5),HONEY,1.,.5)
    for j in range(9): g=j/9*2*np.pi; h.add(*blob(C+N_*.043+(R*np.cos(g)+T*np.sin(g))*.0155,R,T,N_,.0066,.0066,.006,6,3),HONEY*.90,1.,0.)
    return h,s,'spring'

def summer():
    h=Hat(); s=Seat(.285,.232,.125,1.806,1.862,2.085,.50,.175,.070,.10); mid=np.array([0,1.86,s.m]); upn=np.array([0,1.,0]); a=np.linspace(0,2*np.pi,72,False)
    # the straw behind the plaits, so no light comes through, and the underside
    P=np.array([s.crown(t,a)-(s.crown(t,a)-mid)*.035 for t in (.99995,.97,.75,.6,.45,.3,.15,.05)]+[s.edge(e,a)-upn*.010 for e in np.linspace(.1,.98,7)]+[s.edge(e,a)-upn*.026 for e in np.linspace(.96,0,6)]+[s.crown(.3,a)*[.92,1,1]-[0,.04,0]]); f,n=net(P); v=P.reshape(-1,3); i=np.repeat(np.arange(len(P)),72); w=v-mid; w[i>=15]=[0,-1,0]; w[(i>=8)&(i<15)]=[0,1,0]; n,f=turn(v,n,f,w); h.add(v,n,f,STRAW2*.80,np.where(i<15,.55,.42),0.)
    # rows of plait, sewn round and round: each stitch a fat leaf of straw, slanting one way and then the other
    rows=[('c',t) for t in np.array([1.,.965,.903,.812,.700,.575,.445,.325])]+[('c',.215),('c',.105)]+[('b',e) for e in (.10,.30,.50,.70,.90)]
    for r,(kind,t) in enumerate(rows):
        fn=(lambda w,o=0.:s.crown(np.clip(t+o,0,.999),w)) if kind=='c' else (lambda w,o=0.:s.edge(t+o,w)); ring=fn(np.linspace(0,2*np.pi,200)); L=np.linalg.norm(np.diff(ring,axis=0),axis=1).sum(); N=max(5,int(round(L/.053))); d=1 if r%2 else -1; turn0=rng.uniform(0,1)
        if t==1. and kind=='c': h.add(*blob(s.crown(.999,0.)-upn*.004,np.array([1.,0,0]),np.array([0,0,1.]),upn,.040,.036,.016,12,5),STRAW,1.,0.); continue
        for j in range(N):
            w=(j+turn0+rng.normal(0,.05))/N*2*np.pi; p,nn,ro=s.on(t if kind=='c' else -t,w); ac=np.cross(nn,ro); sl=.50*d; x=u(ro*np.cos(sl)+ac*np.sin(sl)); y=np.cross(nn,x); big=1.12 if (kind,t)==('b',.90) else 1.; wide=.0185 if kind=='b' else .0195
            v,n,f=blob(p+nn*.004,x,y,nn,.0395*big,wide*big*rng.uniform(.94,1.06),.0165*big,8,4); e=((v-p)@nn); h.add(v,n,f,STRAW*(1+rng.normal(0,.035))*(.80+.22*ease(-.004,.014,e))[:,None],.50+.5*ease(-.004,.012,e),.10)
    # the sage ribbon round the crown, with a fold's worth of thickness
    k=np.linspace(0,2*np.pi,97)[:-1]; o=np.stack([np.cos(k),0*k,np.sin(k)],1); P=np.array([s.crown(t,k)+o*g for t,g in ((.03,.010),(.05,.022),(.12,.024),(.19,.023),(.215,.012))]); f,n=net(P); v=P.reshape(-1,3); n,f=turn(v,n,f,np.tile(o,(5,1))); h.add(v,n,f,SAGE,.95,.8)
    C,N_,R=s.on(.13,SIDE); C=C+N_*.030; T=u(np.cross(N_,R)); T=T if T[1]>0 else -T; R=np.cross(T,N_)
    def strip(c,wide,across,col,shade=1.):                  # a ribbon along c, its width lying across, both sides and a little body
        c=np.array(c); t=u(np.gradient(c,axis=0)); y=u(across-(across*t).sum(1)[:,None]*t); z=np.cross(y,t); g=np.array([-1,-.6,0,.6,1,.6,0,-.6]); b=np.array([0,1,1.25,1,0,-1,-1.25,-1])*.0042; P=c[:,None]+y[:,None]*(g[None,:]*np.broadcast_to(wide,len(c))[:,None])[...,None]+z[:,None]*b[None,:,None]; f,n=net(P); v=P.reshape(-1,3); n,f=turn(v,n,f,(y[:,None]*(g*.4)[None,:,None]+z[:,None]*np.sign(b)[None,:,None]).reshape(-1,3)); h.add(v,n,f,col,shade,.8)
    for sg in (-1,1):                                       # two loops
        r=u(R*sg+T*.30); y=u(np.cross(N_,r)); w=np.linspace(.12,2*np.pi-.12,27); X=.098*((1-np.cos(w))/2)**.8; Z=.034*np.sin(w)*(X/.098)**.5; c=C+r*(X+.006)[:,None]+N_*(Z+.014)[:,None]; strip(c,.014+.022*ease(0,.075,X),np.tile(y,(27,1)),SAGE*1.03,np.where(np.sin(w)<0,.78,1.).repeat(8))
    h.add(*blob(C+N_*.016,R,T,N_,.020,.025,.020,12,5),SAGE*.93,1.,.6)
    for fan,end,tone in ((-.30,1.12,1.02),(.20,1.24,.95)):       # two tails: down the crown, out over the brim, and just past its edge
        q=np.linspace(0,1,20); e=np.clip((q-.12)/.88,0,1)*end; aa=SIDE+fan*q**.8+.05*np.sin(q*6); E=np.array([s.edge(min(x,1.),w) for x,w in zip(e,aa)]); o=np.stack([np.cos(aa),0*aa,np.sin(aa)],1); c=E+upn*.036+o*(np.clip(e-1,0,1)*.10)[:,None]-upn*(np.clip(e-1,0,1)**1.3*.55)[:,None]; m=ease(0,.22,q)[:,None]; c=(C+N_*.006)*(1-m)+c*m
        c=np.stack([gaussian_filter1d(c[:,k_],1.1,mode='nearest') for k_ in range(3)],1); strip(c,.014+.017*q,np.stack([-np.sin(aa),0*aa,np.cos(aa)],1),SAGE*tone)
    return h,s,'summer'

LO,STEP=-1.,3.2/65535                                      # places are kept to a twentieth of a millimetre at her size
for h,s,name in (spring(),summer()):
    v,n,c,f,k=(np.concatenate(q) for q in (h.v,h.n,h.c,h.f,h.k)); assert len(v)<65536 and np.isfinite(v).all() and v.min()>LO and v.max()<2.2
    p=s.crown(.80,2.25); head={'season':name,'lo':LO,'step':STEP,'perch':[round(float(p[0]),3),round(float(p[1]-1.165),3),round(float(p[2]+.037),3)],'parts':{}}; parts=[]; at=0
    for key,arr in (('pos',((v-LO)/STEP).round().astype('<u2')),('nor',(n*127).round().astype('i1')),('col',np.clip(c,0,255).round().astype('u1')),('idx',f.astype('<u2')),('wool',np.clip(k*255,0,255).astype('u1'))):
        b=arr.tobytes(); head['parts'][key]=[at,arr.size]; pad=-len(b)%4; parts+=[b,b'\0'*pad]; at+=len(b)+pad
    j=json.dumps(head,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); out=struct.pack('<I',len(j))+j+b''.join(parts); open(H+f'/../../assets/residents/mrs-birdsong-hat-{name}.bin','wb').write(out)
    print(name,len(v),'points',len(f),'triangles; top',v[:,1].max().round(3),'; Button stands at',head['perch'],';',len(out),hashlib.sha256(out).hexdigest())
