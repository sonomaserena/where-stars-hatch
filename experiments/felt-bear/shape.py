"""The felt bear's shape, colours and shading, as distance functions. Used by build_model.py.
Measured from the CH-05 turnaround: one unit is half his head's width, the ground is y=0, he faces +z, and +x is his own left."""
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
def egg(q,a,up,dn,c,cb,eu,ed):      # a ball with its own height above and below, depth front and back, and roundness
    x,y,z=q[...,0],q[...,1],q[...,2]; m=ss(-.22,.22,y); b=np.where(y>0,up,dn); e=ed+(eu-ed)*m; c=cb+(c-cb)*ss(-.3,.3,z)
    ux,uy,uz=np.abs(x)/a,np.abs(y)/b,np.abs(z)/c; k=(ux**e+uy**e+uz**e)**(1/e)
    return (k-1)/np.maximum(np.sqrt((ux/a)**2+(uy/b)**2+(uz/c)**2)/np.maximum(np.sqrt(ux**2+uy**2+uz**2),1e-6),1e-3)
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
def lumps(p,k=1): return k*(.010*noise(p*4+3)+.020*noise(p*8+5)+.012*noise(p*14+2))     # fat soft locks, so the outline is knobbly
def floor(d,p,k=.05): return smax(d,.004-p[...,1],k)                                    # soft felt, flattened where it sits

# ---------- head: a big ball, widest low down, sitting right on the body ----------
HC=V(0,1.55,0)
def skull(p):
    q=p-HC; d=egg(q,.965,.945,.560,.925,.945,2.10,2.12)
    return smin(d,ell(side(q),V(.610,-.035,.28),V(.385,.340,.46)),.25)                   # low full cheeks
def head(p):
    q=p-HC; face=ss(.45,.80,q[...,2])*ss(.80,.45,np.abs(q[...,0]))*ss(.62,.40,q[...,1])  # calmer felt where the eyes go
    return skull(p)+lumps(q)*(1-.80*face)
# ---------- the muzzle: a short soft bump of smooth felt, sewn on ----------
MC=V(0,1.455,.775)
def bump(p): return egg(p-MC,.340,.282,.252,.335,.300,2.05,2.0)
def muzzle(p):       # the bump, blended onto a thin round patch that follows his face, so its edge is an oval from every side
    z=np.maximum(p[...,2],.25); u,v=p[...,0]/z/.362,(p[...,1]-1.458)/z; v=v/np.where(v>0,.285,.312); cone=(np.hypot(u,v)-1)*.27
    return smax(smin(bump(p),skull(p)-.012,.07),np.maximum(cone,.45-p[...,2]),.018)+.004*noise(p*9)
NOSE=V(0,1.615,1.062)
def nose(p):
    q=p-NOSE; return smin(ell(q,V(0,.012,0),V(.100,.048,.060)),ell(q,V(0,-.014,.002),V(.078,.050,.060)),.03)
def face(p): return smin(skull(p),bump(p),.05)

# ---------- body, front legs, hind legs: separate pieces, sewn together, so every joint stays open ----------
def torso(p):
    d=ell(p,V(0,.44,-.045),V(.800,.62,.765)); d=smin(d,ell(p,V(0,.76,.01),V(.64,.36,.60)),.20)
    return d+lumps(p)          # his bottom stays round under the ground, for when he gets up or lies down; the shader flattens it while he sits
PAW=V(.340,.262,.500)
def arm(p):      # his left; mirrored for the right
    d=cap(p,V(.525,.80,.06),V(.470,.36,.26),.235,.205)
    d=smin(d,ell(p,PAW,V(.324,.276,.330)),.024)
    for x,z in((-.155,.655),(0,.712),(.155,.655)): d=smin(d,ell(p,V(PAW[0]+x,.135,z),V(.104,.122,.112)),.05)
    return floor(d+lumps(p,.75),p)
FOOT=V(.625,.145,.035)
def leg(p):
    d=ell(p,V(.600,.420,-.130),V(.345,.425,.420))
    d=smin(d,ell(p,FOOT,V(.215,.150,.265)),.07)
    for x,z in((-.108,.205),(0,.240),(.108,.200)): d=smin(d,ell(p,V(FOOT[0]+x,.100,z),V(.078,.092,.085)),.045)
    return floor(d+lumps(p,.85),p)
def mir(f): return lambda p:f(p*V(-1,1,1))
# ---------- tail: a pom-pom made of little tufts ----------
TC=V(0,.300,-.850)
def _tufts():
    n=52; i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; r=np.random.default_rng(5)
    return np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)*.205+r.normal(0,.008,(n,3)),r.uniform(.060,.074,n)
TP,TR=_tufts()
def tail(p):
    q=p-TC; d=np.linalg.norm(q,axis=-1)-.215
    for c,r in zip(TP,TR): d=smin(d,np.linalg.norm(q-c,axis=-1)-r,.012)
    return np.maximum(d+.004*noise(p*18),-(p[...,1]-.004))
# Mars's other two tails (CH-05): a stalk that curls up, or a long one that sweeps along the ground, each with the pom-pom at its end
STALKS=dict(curl=([V(0,.28,-.62),V(.20,.26,-.90),V(.33,.45,-1.08),V(.14,.64,-1.12)],[.150,.135,.125,.115],V(-.10,.82,-1.10)),
            sweep=([V(0,.25,-.60),V(-.10,.22,-.90),V(-.36,.175,-1.05),V(-.60,.175,-1.03)],[.170,.155,.140,.13],V(-.78,.285,-1.00)))
def curve(P,n=25):
    t=np.linspace(0,len(P)-1,n); i=np.minimum(t.astype(int),len(P)-2); f=(t-i)[:,None]; g=lambda k:np.array([P[min(max(j,0),len(P)-1)] for j in k]); a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def stalk(k):
    P,R,_=STALKS[k]; C=curve(P); r=np.interp(np.linspace(0,1,25),np.linspace(0,1,len(R)),R)
    def f(p):
        d=np.full(p.shape[:-1],9.)
        for i in range(24): d=smin(d,cap(p,C[i],C[i+1],r[i],r[i+1]),.02)
        return np.maximum(d+lumps(p,.7),-(p[...,1]-.004))
    return f,C
# ---------- ears: a thick round cushion with a plump rolled rim, and a rust-rose lining set inside it ----------
RA,RB,TUBE=.430,.422,.124       # the rim's centre line (across, up), and how plump the roll is
EB=V(.725,2.270,-.20); _n=nrm(V(.43,.05,.90)); _u=nrm(V(.10,1,-.06)); _u=nrm(_u-_n*(_u@_n)); ER=np.stack([np.cross(_u,_n),_u,_n],1)   # columns: outward, up, face
def ring(l):      # signed distance to the rim's centre line, in the ear's own plane, and the angle round it
    x,y=l[...,0],l[...,1]; k0=np.hypot(x/RA,y/RB); k1=np.hypot(x/RA**2,y/RB**2); return k0*(k0-1)/np.maximum(k1,1e-6),np.arctan2(y,x)
def earcup(l):
    d2,a=ring(l); z=l[...,2]; an=np.arctan2(z,d2)
    rr=TUBE*(1+.030*noise(l*4+1))+.0120*np.sin(a*17+an*.9+2.2*noise(l*3))*ss(-.10,.06,z)+.012*noise(l*9)+.006*noise(l*16)
    rim=np.sqrt(d2**2+z**2)-rr; back=-.140-.150*ss(0,-.34,d2); slab=np.maximum(np.maximum(z+.045,back-z),d2-.01)
    return smin(rim,slab+lumps(l,.8),.05)*.9
def earlining(l):
    d2,_=ring(l); z=l[...,2]; top=.026+.040*ss(0,-.24,d2)+.007*noise(l*7)+.004*noise(l*15)
    return np.maximum(np.maximum(z-top,-.075-z),d2-.02)*.9
def ears(p):
    r=np.full(p.shape[:-1],9.); q=side(p); m=np.linalg.norm(q-EB,axis=-1)<1.1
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
    return np.clip(1-o/len(dirs)*1.05,0,1)      # the ground's own shade is added as he moves, in the shader
# ---------- colour: honey, measured from the sheet ----------
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
HONEY,LIGHT,WARM,TOAST=C(242,160,80),C(252,180,100),C(228,140,60),C(198,112,42)
CREAM,CREAMLIT,CREAMLOW=C(252,216,172),C(255,228,190),C(240,188,134)
BLUSH=V(.615,1.480)
def wool(p):         # paler on top of the lumps, deeper in the folds
    c=np.tile(HONEY,(len(p),1)); c=mix(c,WARM,ss(.1,-.9,noise(p*3.1+4))*.40); return mix(c,LIGHT,ss(.1,.8,noise(p*2.3+9))*.45)
def col_head(p,n):
    x,y,z=p.T; a=np.abs(x); c=wool(p); c=mix(c,LIGHT,ss(1.75,2.35,y)*.55); c=mix(c,WARM,ss(1.55,1.05,y)*.55)
    dx,dy=(a-BLUSH[0])/.215,(y-BLUSH[1])/.165; r=np.sqrt(dx*dx+dy*dy)*(1+.12*noise(p*8)); f=ss(.05,.35,z)
    return mix(c,C(248,128,88),ss(1.20,.30,r)*f*.82)
def col_body(p,n):
    c=wool(p); return mix(c,TOAST,ss(.30,.0,p[:,1])*.35)
def col_muzzle(p): c=np.tile(CREAM,(len(p),1)); c=mix(c,CREAMLIT,ss(1.42,1.62,p[:,1])*.6); return mix(c,CREAMLOW,ss(1.40,1.20,p[:,1])*.45)
def col_ear(p,l): return mix(wool(p),LIGHT,ss(.0,.45,l[:,1])*.35)
def col_lining(l):
    c=np.tile(C(228,132,84),(len(l),1)); d,_=ring(l); c=mix(c,C(192,98,54),ss(-.12,-.0,d)*.55); c=mix(c,C(196,102,58),ss(.05,-.40,l[:,1])*.55)
    return mix(c,C(240,154,104),ss(0,.7,noise(l*5+2))*.35)
def col_tail(p): return mix(np.tile(C(255,234,204),(len(p),1)),C(222,164,108),ss(.248,.205,np.linalg.norm(p-TC,axis=1)))
