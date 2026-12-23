"""Button's shape as distance functions, measured from the CH-03 turnaround views. Used by build_model.py.
200 pixels of a 768-pixel view are one unit: he's 3.5 tall with his tuft, the ground is y=0, he faces +z, and +x is his own left."""
import os,sys
import numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','felt-bunny'))
from shape import V,nrm,smin,ell,cap,noise,ss,side,grad,mesh,ao,C,mix,mir
def fair(F,e=.006):        # turn any "inside is negative" function into something close to a distance
    def f(p):
        a=F(p); g=np.stack([F(p+V(e,0,0))-a,F(p+V(0,e,0))-a,F(p+V(0,0,e))-a],-1)/e
        return np.clip(a/np.maximum(np.linalg.norm(g,axis=-1),.05),-.4,.6)
    return f
def spline(P,n=25):
    P=np.array(P,float); t=np.linspace(0,len(P)-1,n); i=np.minimum(t.astype(int),len(P)-2); f=(t-i)[:,None]; g=lambda k:np.array([P[min(max(j,0),len(P)-1)] for j in k]); a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)

# ---------- body and head: one soft egg, widest low down, no neck ----------
YS=np.array([.17,.20,.27,.35,.54,.80,1.20,1.45,1.70,1.85,2.00,2.15,2.30,2.45,2.60,2.68,2.72])   # height, then half width, front and back
AX=np.array([0,.40,.62,.78,.985,1.075,1.07,1.03,.985,.962,.935,.885,.805,.70,.51,.32,0])
FR=np.array([0,.46,.62,.74,.90,1.0,1.025,1.005,.96,.93,.90,.85,.785,.685,.50,.32,0])
BK=np.array([0,.42,.68,.86,1.02,1.12,1.13,1.08,1.00,.955,.92,.89,.80,.69,.51,.32,0])
def _smooth(a):
    y=np.linspace(YS[0],YS[-1],400); r=np.interp(y,YS,np.array(a)**2); k=np.hanning(31); k/=k.sum(); m=np.pad(r,15,mode='reflect',reflect_type='odd'); return y,np.sqrt(np.clip(np.convolve(m,k,'valid'),0,None))
_Y,_A=_smooth(AX); _,_F=_smooth(FR); _,_B=_smooth(BK)
def egg0(p):
    x,y,z=p[...,0],np.clip(p[...,1],_Y[0]+.004,_Y[-1]-.004),p[...,2]; a=np.interp(y,_Y,_A); d=np.where(z>0,np.interp(y,_Y,_F),np.interp(y,_Y,_B))
    r=np.sqrt((x/np.maximum(a,.02))**2+(z/np.maximum(d,.02))**2); m=np.sqrt(np.maximum(a*d,1e-3)); out=np.maximum(_Y[0]-p[...,1],0)+np.maximum(p[...,1]-_Y[-1],0)
    return (r-1)*m+out*1.5
_egg=fair(egg0,.01)
def body(p):
    x,y,z=p[...,0],p[...,1],p[...,2]; calm=ss(.45,.75,z)*ss(1.45,1.62,y)*ss(2.45,2.2,y)*ss(.85,.6,np.abs(x))
    return _egg(p)+(.011*noise(p*4+3)+.010*noise(p*9+5)+.006*noise(p*17+2))*(1-.8*calm)

# ---------- wings: a plump felt oval with the rope along its front and lower edge, lying on his side ----------
S,T=V(.86,1.68,.46),V(1.36,.70,-.58); L=np.linalg.norm(T-S); _d=(T-S)/L; _u=V(-.55,-.60,.58); _u=nrm(_u-_d*(_u@_d)); _n=np.cross(_u,_d); WR=np.stack([_d,_u,_n],1)   # columns: along, toward the rope, outward
def outline(s):            # how far the oval reaches toward the rope, and away from it
    a=np.clip(s/L,0,1); k=np.where(a<.42,np.sqrt(np.clip(1-((.42-a)/.42)**2,0,1)),np.clip(1-(np.maximum(a-.42,0)/.58)**2.3,0,1)**.62); return .47*k+.02,.33*k+.02
def _drape():              # a gentle curve that follows his side
    P=[];H=[]
    for s in np.linspace(.05,L*.95,14):
        for w in np.linspace(-.30,.42,9):
            h=np.linspace(.5,-.5,201); q=S+_d*s+_u*w+_n*h[:,None]; b=body(q); i=np.argmax(b<.10); near=b.min()<.10
            P.append((s,w)); H.append(max(h[i],-.02) if near else -.02)
    P=np.array(P); M=lambda s,w:np.stack([s*0+1,s,w,s*s,s*w,w*w,s**3],-1); k,*_=np.linalg.lstsq(M(P[:,0],P[:,1]),np.array(H),rcond=None); return lambda s,w:M(np.clip(s,-.1,L+.1),np.clip(w,-.5,.6))@k-.20*np.clip(w,-.5,.1)
drape=_drape()
def tow(p): return (p-S)@WR
def fromw(l): return l@WR.T+S
def pad0(l):
    s,w=l[...,0],l[...,1]; wl,wu=outline(s); q=np.where(w>0,w/wl,-w/wu); h=l[...,2]-drape(s,w)-.055; T_=.120
    return np.sqrt(np.abs(q)**2.4+(h/T_)**2+1e-9)-1+4*np.maximum(-s,0)+4*np.maximum(s-L,0)
_pad=fair(pad0)
def _over(l):              # and never thinner than a layer lying over his side, so the body can't show through
    s,w=l[...,0],l[...,1]; wl,wu=outline(s); q=np.where(w>0,w/wl,-w/wu); k=drape(s,w); return np.maximum(np.maximum(body(fromw(l))-.045,(np.abs(q)-.90)*.30),np.maximum(np.maximum(k-.10-l[...,2],-s+.05),s-L+.05))
def pad(l): return smin(_pad(l),_over(l),.04)+.007*noise(l*8+1)+.005*noise(l*16+4)
# feathers that only show when the wing opens: five long ones that fan from the oval, each with a short one over it
FEATH=[(1.12,6,.92,.150),(.98,27,.94,.155),(.80,48,.86,.155),(.58,68,.74,.150),(.36,86,.60,.140)]   # where along the wing, turn away from its tip, length, half width
def fpiv(i): s=FEATH[i][0]; return V(s,-.02,float(drape(np.array(s),np.array(-.02)))+.05)
def fdir(i): a=np.radians(FEATH[i][1]); return V(np.cos(a),-np.sin(a),0),V(np.sin(a),np.cos(a),0)
def feather(i,row):
    s,_,ln,r=FEATH[i]; o=fpiv(i); e,c=fdir(i)
    if row: ln,r=ln*.52,r*.98
    def F(l):
        q=l-o; t,x,h=(q@e)/ln,q@c,q[...,2]; k=r*np.clip(np.where(t<.62,.55+.45*np.sin(np.pi/2*np.clip(t,0,1)/.62),np.sqrt(np.clip(1-((t-.62)/.38)**2,0,1))),.02,1)
        th=(.085 if row else .050)*(1-.45*np.exp(-(x/.022)**2)); return np.sqrt((x/k)**2+(h/th)**2+1e-9)-1+6*np.maximum(-t-.02,0)+6*np.maximum(t-1,0)
    g=fair(F); return lambda l:g(l)+.004*noise(l*15+i)

# ---------- plumes: his tuft and tail, each a soft tapered roll with a crease down it ----------
def plume(P,R,flat=1.5,face=V(0,0,1),n=15):
    c=spline(P,n); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(R)),R); face=nrm(np.array(face,float))
    def F(p):
        d=np.full(p.shape[:-1],9.)
        for i in range(n-1):
            a,b=c[i],c[i+1]; ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); q=p-a-h[...,None]*ba; k=(q@face)[...,None]
            rr=r[i]+(r[i+1]-r[i])*h; x=np.linalg.norm(q-face*k,axis=-1); d=smin(d,np.linalg.norm(q+face*k*(flat-1),axis=-1)-rr+.045*np.exp(-(x/.026)**2)*ss(.04,.09,rr),.02)
        return d
    g=fair(F); return (lambda p:g(p)+.006*noise(p*11+2)+.004*noise(p*21)),c
# From the front the tall one leans to his left with a small one beside it, and from the side it leans forward with one before it.
TUFT=dict(tall=([V(-.01,2.60,.0),V(-.07,2.86,-.04),V(-.06,3.10,-.02),V(.03,3.32,.06),V(.20,3.48,.17)],[.095,.155,.188,.172,.085],1.18,V(-.5,.2,.8)),
          side=([V(.08,2.60,.03),V(.22,2.78,.05),V(.37,2.92,.09),V(.51,3.04,.14)],[.065,.096,.108,.066],1.1,V(-.3,.3,.9)),
          mid=([V(.03,2.60,.07),V(.07,2.78,.18),V(.13,2.90,.30),V(.18,2.98,.42)],[.060,.084,.094,.060],1.1,V(.9,.3,-.3)))
TAIL=dict(mid=([V(0,.95,-.95),V(0,.76,-1.22),V(0,.54,-1.42),V(0,.34,-1.55)],[.07,.115,.140,.075],1.35,V(0,.8,-.6)),
          left=([V(.08,.95,-.93),V(.24,.77,-1.15),V(.39,.57,-1.29),V(.50,.40,-1.38)],[.06,.105,.128,.070],1.35,V(.25,.8,-.6)))

# ---------- feet: three round toes in front and one behind ----------
FX=.37
def foot(p):
    d=cap(p,V(FX,.34,-.05),V(FX,.11,.0),.060,.066)
    for dx,z,r in((-.150,.255,.070),(0,.340,.074),(.155,.255,.070)): d=smin(d,smin(cap(p,V(FX+dx*.25,.090,.02),V(FX+dx,.072,z-.07),.056,.060),ell(p,V(FX+dx,.074,z),V(r*1.06,r*1.06,r*1.35)),.02),.012)
    return smin(d,cap(p,V(FX,.085,-.02),V(FX,.058,-.20),.056,.054),.03)
