"""The felt bunny's shape, colours and shading, as distance functions. Used by build_model.py.
Measured from the CH-06 turnaround: one unit is half her head's width, the ground is y=0, she faces +z, and +x is her own left."""
import numpy as np
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r):
    q=(p-c)/r; k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb):
    ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
_T=np.random.default_rng(3).random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                w=np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])
                r=r+w*_T[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]
    return r*2-1
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def side(p): return np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
def pebble(p,k=1): return k*(.010*noise(p*5+3)+.013*noise(p*10+5)+.009*noise(p*17+2))

# ---------- head: a ball, widest low down, with full cheeks ----------
HC=V(0,1.225,0)
def head(p):
    q=p-HC; x,y,z=q[...,0],q[...,1],q[...,2]
    b=np.where(y>0,.945,.60); e=np.where(y>0,2.25,2.2); a,c=.955,.92
    ux,uy,uz=np.abs(x)/a,np.abs(y)/b,np.abs(z)/c; k=(ux**e+uy**e+uz**e)**(1/e)
    g=np.sqrt((ux/a)**2+(uy/b)**2+(uz/c)**2)/np.maximum(np.sqrt(ux**2+uy**2+uz**2),1e-6)
    d=(k-1)/np.maximum(g,1e-3)
    d=smin(d,ell(side(q),V(.585,-.020,.32),V(.385,.365,.43)),.27)       # cheeks
    d=smin(d,ell(q,V(0,.02,.66),V(.36,.28,.275)),.20)                # muzzle
    face=ss(.35,.75,z)*ss(.95,.55,np.abs(x))                         # calm felt where the eyes and mouth go
    return d+pebble(q,.72)*(1-.85*face)
NOSE=V(0,1.430,.948)
def nose(p):
    q=p-NOSE; return smin(ell(q,V(0,.010,0),V(.098,.052,.055)),ell(q,V(0,-.018,0),V(.062,.052,.055)),.03)

# ---------- body, front legs, back legs: separate pieces, sewn together, so the armpits stay open ----------
def torso(p):
    d=ell(p,V(0,.44,-.34),V(.77,.52,.68)); d=smin(d,ell(p,V(0,.66,-.04),V(.60,.46,.46)),.22)
    d=smin(d,ell(p,V(0,.36,.10),V(.42,.34,.34)),.14)
    return np.maximum(d+pebble(p),-(p[...,1]-.004))
def arm(p):      # her left; mirrored for the right
    d=cap(p,V(.400,.66,.08),V(.222,.17,.34),.232,.198)
    d=smin(d,ell(p,V(.212,.125,.42),V(.206,.135,.190)),.07)
    for x,z in((-.100,.535),(0,.565),(.100,.535)): d=smin(d,ell(p,V(.212+x,.090,z),V(.074,.088,.078)),.035)
    return np.maximum(d+pebble(p,.8),-(p[...,1]-.004))
def leg(p):
    d=ell(p,V(.535,.365,-.33),V(.395,.390,.49))
    d=smin(d,ell(p,V(.595,.120,-.05),V(.200,.128,.25)),.07)
    for x,z in((-.098,.125),(0,.155),(.098,.120)): d=smin(d,ell(p,V(.605+x,.088,z),V(.070,.086,.076)),.035)
    return np.maximum(d+pebble(p,.8),-(p[...,1]-.004))
def mir(f): return lambda p:f(p*V(-1,1,1))
# ---------- tail: a pom-pom made of little tufts ----------
TC=V(0,.36,-1.18)
def _tufts():
    n=46; i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; r=np.random.default_rng(5)
    return np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)*.222+r.normal(0,.010,(n,3)),r.uniform(.066,.088,n)
TP,TR=_tufts()
def tail(p):
    q=p-TC; d=np.linalg.norm(q,axis=-1)-.232
    for c,r in zip(TP,TR): d=smin(d,np.linalg.norm(q-c,axis=-1)-r,.014)
    return np.maximum(d+.006*noise(p*18),-(p[...,1]-.004))
# Mars's other two tails (CH-06): a stalk that curls up, or a long one that sweeps along the ground, each with the pom-pom at its end
STALKS=dict(curl=([V(0,.36,-.86),V(-.10,.38,-1.16),V(-.29,.56,-1.33),V(-.40,.86,-1.33)],[.17,.145,.125,.11],V(-.42,1.00,-1.32)),
            sweep=([V(0,.26,-.84),V(-.16,.20,-1.22),V(-.50,.155,-1.44),V(-.90,.16,-1.42)],[.19,.165,.145,.13],V(-1.08,.285,-1.38)))
def curve(P,n=25):
    t=np.linspace(0,len(P)-1,n); i=np.minimum(t.astype(int),len(P)-2); f=(t-i)[:,None]; g=lambda k:np.array([P[min(max(j,0),len(P)-1)] for j in k]); a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def stalk(k):
    P,R,_=STALKS[k]; C=curve(P); r=np.interp(np.linspace(0,1,25),np.linspace(0,1,len(R)),R)
    def f(p):
        d=np.full(p.shape[:-1],9.)
        for i in range(24): d=smin(d,cap(p,C[i],C[i+1],r[i],r[i+1]),.02)
        return np.maximum(d+pebble(p,.7),-(p[...,1]-.004))
    return f,C
# ---------- ears: a flat felt cup with a rolled wool rim, and a pink lining set inside it ----------
EL,EW,RR=1.27,.455,.094
EB=V(.450,1.89,-.25); _d=nrm(V(.31,1,-.25)); _n=V(.52,0,.86); _n=nrm(_n-_d*(_n@_d)); ER=np.stack([_d,np.cross(_n,_d),_n],1)   # columns: length, width, face
def ew(s,w): s=np.clip(s,0,1); return w*np.where(s<.56,.44+.56*np.sin(np.pi/2*s/.56),np.clip(1-(np.maximum(s-.56,0)/.44)**2.15,0,1)**.5)
def _curve(n=150):
    a=np.linspace(0,1,n); s=1-(1-a)**2; L,w=EL-RR,EW-RR   # closer together near the tip
    up=np.c_[s*L,ew(s,w)]; c=np.r_[up,(up*[1,-1])[::-1][1:]]; seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    t=np.linspace(0,seg[-1],131); return np.c_[np.interp(t,seg,c[:,0]),np.interp(t,seg,c[:,1])],t
RC,RS=_curve()
def rim2(xy):     # signed distance to the rim's centre line in the ear's own plane, and how far along it
    sh=xy.shape[:-1]; q=xy.reshape(-1,2); D=np.full(len(q),9.); S=np.zeros(len(q))
    for i in range(len(RC)-1):
        a,b=RC[i],RC[i+1]; ba=b-a; h=np.clip((q-a)@ba/(ba@ba),0,1); d=np.linalg.norm(q-a-h[:,None]*ba,axis=1); m=d<D; D[m]=d[m]; S[m]=(RS[i]+h*(RS[i+1]-RS[i]))[m]
    ins=(np.abs(q[:,1])<ew(q[:,0]/(EL-RR),EW-RR))&(q[:,0]<EL-RR); return np.where(ins,-D,D).reshape(sh),S.reshape(sh)
def earcup(l):    # in the ear's own space
    d2,s=rim2(l[...,:2]); z=l[...,2]; an=np.arctan2(z+.015,d2)
    rr=RR*(1-.18*ss(.30,-.10,l[...,0]))+.013*np.sin(s*2*np.pi/.150+an*1.6+1.5*noise(l*3))*ss(-.10,.05,z)+.012*noise(l*13)
    rim=np.sqrt(d2**2+(z+.015)**2)-rr
    back=-.095-.055*ss(0,-.26,d2); slab=np.maximum(np.maximum(z+.045,back-z),d2-.01)
    d=smin(rim,slab+pebble(l,.7),.035); d=np.maximum(d,-(l[...,0]+.16)); return d*.85
def earlining(l):
    d2,_=rim2(l[...,:2]); z=l[...,2]; top=-.040+.030*ss(0,-.22,d2)+.008*noise(l*9)+.005*noise(l*17)
    return np.maximum(np.maximum(z-top,-.075-z),np.maximum(d2-.02,-(l[...,0]+.12)))*.85
def ears(p):
    r=np.full(p.shape[:-1],9.); q=side(p); m=np.linalg.norm(q-(EB+ER[:,0]*.62),axis=-1)<1.5
    if m.any(): l=(q[m]-EB)@ER; r[m]=earcup(l)
    return r
def limbs(p): q=side(p); return np.minimum(arm(q),leg(q))
def grad(f,p,e=.004):
    return nrm(np.stack([f(p+V(e,0,0))-f(p-V(e,0,0)),f(p+V(0,e,0))-f(p-V(0,e,0)),f(p+V(0,0,e))-f(p-V(0,0,e))],-1))
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    v,t,_,_=marching_cubes(f(g).astype(np.float32),0,spacing=(h,)*3); v=v+np.array(lo)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a); n=grad(f,v)
    if (fn*n[t[:,0]]).sum()<0: t=t[:,::-1]
    return v,t,n
def ao(p,n,parts):   # parts: (function, how much it counts). Things that move away count for less.
    o=np.zeros(len(p)); dirs=[n]+[nrm(n+.9*np.array(d)) for d in((0,1,0),(0,-.35,1),(1,.2,0),(-1,.2,0))]
    for d in dirs:
        for s,k in((.05,.35),(.12,.35),(.26,.2),(.5,.10)):
            q=p+d*s+n*.01; o+=k*np.clip(1-np.min([1*s-(s-f(q))*w for f,w in parts],0)/s,0,1)
    gr=np.clip(p[:,1]/.32,0,1); return np.clip(1-o/len(dirs)*1.05,0,1)*(.80+.20*gr)
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
PEARL,LIGHT,WARM,TAN=C(250,223,195),C(255,237,214),C(244,209,174),C(230,188,150)
BLUSH=V(.660,1.175)
def wool(p,n):      # her everyday cream, paler on top of the lumps and warmer in the folds
    c=np.tile(PEARL,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.35); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.35)
def col_head(p,n):
    x,y,z=p.T; a=np.abs(x); c=wool(p,n); c=mix(c,LIGHT,ss(.55,.85,z)*ss(1.65,1.25,y)*.75); c=mix(c,WARM,ss(.0,-.8,z)*.15)
    dx,dy=(a-BLUSH[0])/.25,(y-BLUSH[1])/.20; r=np.sqrt(dx*dx+dy*dy)*(1+.13*noise(p*9)); f=ss(.05,.35,z)
    c=mix(c,C(254,200,170),np.exp(-r*r*.62)*f*.75); return mix(c,C(249,163,134),ss(1.15,.20,r)*f*.70)
def col_body(p,n):
    c=wool(p,n); c=mix(c,LIGHT,ss(.15,.40,p[:,2])*ss(.30,.10,np.abs(p[:,0]))*.6); return mix(c,TAN,ss(.16,.0,p[:,1])*.35)
def col_arm(p,n):     # tiny pink pads under each front paw
    c=col_body(p,n); q=p*V(1,0,1); d=np.min([np.linalg.norm((q-V(x,0,z))/V(a,1,b),axis=1) for x,z,a,b in((.222,.385,.085,.070),(.125,.520,.034,.036),(.222,.548,.034,.036),(.319,.520,.034,.036))],0)
    return mix(c,C(244,170,150),ss(1.15,.75,d)*ss(-.55,-.85,n[:,1])*(p[:,1]<.06))
def col_ear(p,l): return mix(wool(p,None),WARM,ss(.28,-.05,l[:,0])*.45)
def col_lining(l):
    c=np.tile(C(246,182,160),(len(l),1)); c=mix(c,C(236,154,134),ss(.45,-.05,l[:,0])*.8); d,_=rim2(l[:,:2]); c=mix(c,C(230,146,126),ss(-.10,-.0,d)*.65)
    return mix(c,C(252,202,182),ss(0,.7,noise(l*5+2))*.4)
def col_tail(p): return mix(np.tile(C(253,236,218),(len(p),1)),C(232,196,164),ss(.268,.220,np.linalg.norm(p-TC,axis=1)))
