"""The felt fox's shape, colours and shading, as distance functions. Used by build_model.py.
Measured from the CH-04 turnaround: one unit is half its head's width (112 pixels on the sheet), the ground is y=0, it faces +z, and +x is its own left."""
import numpy as np
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r):
    q=(p-c)/r; k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def egg(q,a,up,dn,c,cb,eu,ed):      # a ball with its own height above and below, depth front and back, and roundness
    x,y,z=q[...,0],q[...,1],q[...,2]; m=ss(-.22,.22,y); b=np.where(y>0,up,dn); e=ed+(eu-ed)*m; c=cb+(c-cb)*ss(-.3,.3,z)
    ux,uy,uz=np.abs(x)/a,np.abs(y)/b,np.abs(z)/c; k=(ux**e+uy**e+uz**e)**(1/e)
    return (k-1)/np.maximum(np.sqrt((ux/a)**2+(uy/b)**2+(uz/c)**2)/np.maximum(np.sqrt(ux**2+uy**2+uz**2),1e-6),1e-3)
def cap(p,a,b,ra,rb):
    ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
_T=np.random.default_rng(4).random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                w=np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])
                r=r+w*_T[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]
    return r*2-1
def side(p): return np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
def lumps(p,k=1): return k*(.007*noise(p*4+3)+.011*noise(p*9+5)+.009*noise(p*16+2))    # finer and tighter than the bear's
def floor(d,p,k=.05): return smax(d,.004-p[...,1],k)

# ---------- head: a wide low-cheeked heart, domed on top, nearly flat under the chin ----------
HC=V(0,1.48,.045)
TUFTS=[([V(.74,1.66,.24),V(.970,1.635,.02),V(1.130,1.760,-.14)],[.175,.140,.045]),([V(.76,1.38,.14),V(.935,1.385,-.03),V(1.050,1.485,-.14)],[.155,.115,.040])]   # two little flicks of wool on each cheek
def tufts(q):
    d=np.full(q.shape[:-1],9.)
    for P,R in TUFTS:
        for i in range(2): d=smin(d,cap(q,P[i],P[i+1],R[i],R[i+1]),.05)
    return d
def skull(p):
    q=p-HC; q=q-np.stack([0*q[...,0],0*q[...,0],.10*ss(0,1.,q[...,1])],-1)
    d=egg(q,.985,1.0,.435,.895,.880,1.96,2.22)
    return smin(d,ell(p,V(0,1.480,.775),V(.34,.205,.275)),.16)              # the small soft point of its muzzle
def head(p):
    q=p-HC; face=ss(.40,.75,q[...,2])*ss(.85,.45,np.abs(q[...,0]))*ss(.62,.36,q[...,1])
    return smin(skull(p),tufts(side(p)),.055)+lumps(q)*(1-.80*face)
NOSE=V(0,1.615,1.030)
def nose(p):
    q=p-NOSE; return smin(ell(q,V(0,.014,0),V(.104,.050,.062)),ell(q,V(0,-.016,.002),V(.074,.050,.058)),.03)
face=skull
# where the cream starts. Everywhere, cut<0 is the second felt: cream mask, cocoa socks, cream tail tip
_PH=[0,6,12,18,24,31,40,50,62,74,86,96,102]; _TOP=[1.590,1.592,1.635,1.745,1.880,1.925,1.890,1.815,1.715,1.625,1.545,1.500,1.420]
_YY=[.95,1.08,1.20,1.275,1.345,1.40,1.475,1.53,1.60]; _FM=[42,68,87,95,86,84,99,94,90]
def smooth(x,X,Y,w): return sum(np.interp(x+k*w,X,Y)*g for k,g in((-1,.25),(0,.5),(1,.25)))
def cut_head(p):
    f=np.degrees(np.arctan2(np.abs(p[:,0]),p[:,2]+.02)); return np.maximum(p[:,1]-smooth(f,_PH,_TOP,4.5),np.radians(f-smooth(p[:,1],_YY,_FM,.022))*.9)

# ---------- body, front legs, hind legs: separate pieces, sewn together, so every joint stays open ----------
def body(p): return smin(ell(p,V(0,.45,-.34),V(.660,.530,.570)),ell(p,V(0,.80,.06),V(.585,.43,.43)),.26)
def torso(p): return body(p)+lumps(p)
def arm(p):      # its left; mirrored for the right
    d=cap(p,V(.295,.84,.235),V(.232,.30,.335),.215,.190); d=smin(d,ell(p,V(.200,.150,.400),V(.198,.162,.195)),.03)
    for x,z in((-.108,.500),(0,.535),(.108,.500)): d=smin(d,ell(p,V(.200+x,.108,z),V(.070,.100,.080)),.030)
    return floor(d+lumps(p,.75),p)
def leg(p):
    d=ell(p,V(.415,.415,-.400),V(.360,.450,.530)); d=smin(d,ell(p,V(.485,.118,.030),V(.150,.120,.200)),.05)
    for x,z in((-.080,.150),(0,.180),(.080,.150)): d=smin(d,ell(p,V(.485+x,.085,z),V(.056,.078,.066)),.028)
    return floor(d+lumps(p,.85),p)
def cut_arm(p): return p[:,1]-(.300-.45*np.clip(.36-p[:,2],0,1))
def cut_leg(p): return np.maximum(p[:,1]-.225,-(p[:,2]+.125))
def mir(f): return lambda p:f(p*V(-1,1,1))
# ---------- bib: a flap of smooth cream felt under the chin ----------
def bib(p):
    x,y=p[...,0],p[...,1]; t=ss(1.05,.72,y); s=body(p)-(.045+.050*t); th=.060+.034*t
    o=np.hypot(x/.372,(y-1.06)/np.where(y>1.06,.10,.345)); o=(o-1)*.33
    return smax(smax(np.abs(s)-th,o,.055),.05-p[...,2],.03)+.003*noise(p*9)
# ---------- tail: a full brush, built straight out behind so its bones can curl it, sweep it or wrap it round ----------
TR=V(0,.33,-.74); LT=1.30
_RS=[0,.10,.25,.42,.58,.72,.84,.93,.98,1.]; _RR=[.150,.205,.300,.362,.380,.350,.268,.160,.080,.030]
TN=6; TJ=[0,.17,.34,.51,.67,.83]     # where along it each bone starts
def tails(p): return (TR[2]-p[...,2])/LT
def tail(p):
    s=tails(p); r=np.interp(np.clip(s,0,1),_RS,_RR); q=np.hypot(p[...,0],p[...,1]-TR[1]); d=(q-r)*.86
    d=np.maximum(d,np.maximum(-s*LT-.12,(s-1.0)*LT)); return smax(d,(s-1.005)*LT,.02)+lumps(p,1.1)
def cut_tail(p):     # the cream comes down in soft flames
    a=np.arctan2(p[:,0],p[:,1]-TR[1]); return (.475+.040*np.sin(a*5+.6)+.022*np.sin(a*9+2)-tails(p))*LT
# ---------- ears: deep pointed cups with a plump rolled rim, and a cream lining set inside ----------
TUBE=.088; EB=V(.60,2.36,-.045)
_n=nrm(V(.34,-.02,.94)); _u=nrm(V(0,1,-.10)); _u=nrm(_u-_n*(_u@_n)); ER=np.stack([np.cross(_u,_n),_u,_n],1)      # columns: outward, up, face
px=lambda x,y:V(((x-257)/112-EB[0])/ER[0,0],(411-y)/112-EB[1])      # a point on the sheet's front view, laid in its own left ear
def spline(P,n,closed=True):
    P=np.array(P); m=len(P); t=np.linspace(0,m if closed else m-1,n,endpoint=not closed); i=np.minimum(t.astype(int),m-1 if closed else m-2); f=(t-i)[:,None]
    g=(lambda k:P[k%m]) if closed else (lambda k:P[np.clip(k,0,m-1)]); a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
OUT=spline([px(*q) for q in((262,140),(283,115),(302,97),(321,82),(337,71.5),(352,67),(367,74),(376,98),(381,128),(380,158),(374,182),(360,212),(330,222),(292,190))],96)
_A,_B=OUT,np.roll(OUT,-1,0); _AB=_B-_A; _L2=(_AB**2).sum(1); _S0=np.r_[0,np.cumsum(np.sqrt(_L2))]; EARLEN=_S0[-1]
def ring(l):      # signed distance to the middle of the rim, in the ear's own plane, and how far round it
    sh=l.shape[:-1]; q=l[...,:2].reshape(-1,2); D=np.full(len(q),1e9); S=np.zeros(len(q)); W=np.zeros(len(q),bool)
    for i in range(len(OUT)):
        a,b,e=_A[i],_B[i],_AB[i]; w=q-a; t=np.clip((w@e)/_L2[i],0,1); d=((w-t[:,None]*e)**2).sum(1); k=d<D; D[k]=d[k]; S[k]=_S0[i]+t[k]*np.sqrt(_L2[i])
        c=(a[1]<=q[:,1])!=(b[1]<=q[:,1])
        if a[1]!=b[1]: W^=c&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/(b[1]-a[1])+a[0])
    return (np.sqrt(D)*np.where(W,-1,1)+TUBE).reshape(sh),S.reshape(sh)
def earcup(l):
    d2,s=ring(l); z=l[...,2]; an=np.arctan2(z,d2)
    rr=TUBE*(1+.04*noise(l*4+1))+.0080*np.sin(s*2*np.pi/.150+an*1.7+2.2*noise(l*3))*ss(-.10,.05,z)+.007*noise(l*14)      # rolled like a cord
    rim=np.sqrt(d2**2+z**2)-rr; back=-.10-.19*ss(0,-.20,d2)-.15*np.clip(1-((l[...,0]-.02)/.50)**2-((l[...,1]+.05)/.62)**2,0,1); slab=np.maximum(np.maximum(z+.055,back-z),d2-.01)
    return smin(rim,slab+lumps(l,.9),.06)*.85
def earlining(l):
    d2,_=ring(l); z=l[...,2]; top=.012+.014*ss(0,-.2,d2)+.016*noise(l*V(6,4.5,1)+7)+.006*noise(l*13)
    return np.maximum(np.maximum(z-top,-.085-z),d2-.015)*.85
def ears(p):
    r=np.full(p.shape[:-1],9.); q=side(p); m=np.linalg.norm(q-EB,axis=-1)<1.15
    if m.any(): r[m]=earcup((q[m]-EB)@ER)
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
    return np.clip(1-o/len(dirs)*1.05,0,1)
# ---------- colour: burnt orange, measured from the sheet ----------
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
COAT,LIGHT,WARM,EMBER=C(243,120,38),C(253,140,56),C(224,102,26),C(184,80,18)
BLUSH=V(.600,1.475)
def wool(p):
    c=np.tile(COAT,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.45); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.45)
def col_head(p,n):
    y,z=p[:,1],p[:,2]; c=wool(p); c=mix(c,LIGHT,ss(1.75,2.35,y)*ss(-.3,.5,z)*.60); return mix(c,EMBER,ss(1.70,1.10,y)*ss(.3,-.5,z)*.50)
def col_body(p,n): return mix(wool(p),EMBER,ss(.42,.0,p[:,1])*.45)
def col_tail(p): s=tails(p); return mix(wool(p),EMBER,ss(.55,.05,s)*.45)
def col_ear(p,l): return mix(mix(wool(p),WARM,np.full(len(p),.45)),EMBER,ss(.15,-.55,l[:,1])*.50)
def col_lining(l): c=np.tile(C(252,205,156),(len(l),1)); d,_=ring(l); c=mix(c,C(236,158,96),ss(-.10,.0,d)*.55); return mix(c,C(240,170,108),ss(.10,-.60,l[:,1])*.65)
def col_bib(p): c=np.tile(C(252,212,164),(len(p),1)); return mix(c,C(240,178,120),ss(.95,1.06,p[:,1])*.6)
