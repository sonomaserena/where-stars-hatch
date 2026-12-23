"""The pond frog's shape as distance functions, measured from the side, front and rear views on WLD-005. Used by build_model.py.
Fifty pixels of the sheet are one unit: it's 4.6 long and 3.2 tall, the ground is y=0, it faces +z, and +x is its own left.
Every leg is separate rounded pieces that overlap, like a jointed sewn toy, so a leg can fold flat or stretch right out without tearing."""
import os,sys
import numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','felt-bunny'))
from shape import V,nrm,smin,ell,cap,noise,ss,side,grad,mesh,ao,C,mix
def smax(a,b,k): return -smin(-a,-b,k)
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def lumps(p,k=1): return k*(.016*noise(p*3+3)+.012*noise(p*7+5))

# ---------- body and head ----------
BELLY=.31                                             # the gap the sheet's clearance panel asks for
TILT=rx(np.radians(-29))                              # his back climbs from rump to brow
EYE,EYE_N=V(.92,2.72,1.16),nrm(V(.50,.12,.86))
def body0(p):
    q=(p-V(0,1.40,-.62))@TILT
    d=ell(q,V(0,0,0),V(1.40,1.0,1.82))
    d=smin(d,ell(p,V(0,1.06,.34),V(1.42,.86,1.0)),.45)       # chest
    d=smin(d,ell(p,V(0,1.72,.94),V(1.28,.80,1.10)),.50)      # throat
    d=smin(d,ell(p,V(0,2.22,1.10),V(1.46,.55,1.17)),.18)     # the broad flat head
    d=smax(d,BELLY-p[...,1],.34)
    return smin(d,np.linalg.norm(side(p)-EYE,axis=-1)-.495,.13)
# where the mouth and the edge of the cream run: along the lip, down behind the elbow, away under the belly
def lip(z): return np.where(z>.60,2.22-.36*(2.25-z),1.626-1.05*(.60-z))
NOSE=V(.21,2.545,2.0)
# raised felt spots: side, height, along, long half, short half, lean
SPOTS=[(.46,2.62,-.52,.27,.19,.5),(-.40,2.62,-.45,.25,.19,-.4),(1.02,2.30,.02,.24,.18,.3),(-1.00,2.32,.18,.25,.19,-.2),(.62,2.35,-1.02,.23,.17,.8),(-.72,2.30,-.98,.25,.18,-.6),(1.22,1.92,-.62,.28,.19,.4),(-1.22,1.90,-.66,.27,.19,-.4),
 (-.34,1.98,-1.62,.28,.23,.1),(.32,1.55,-2.0,.25,.20,-.2),(.20,2.2,-1.35,.20,.15,.6),(1.02,1.88,-1.32,.22,.16,.5),(-1.02,1.86,-1.36,.24,.16,-.5),(.98,2.05,.62,.18,.14,.1),(-1.02,2.05,.66,.18,.14,.1),(1.30,1.70,.0,.17,.14,0),(-1.30,1.72,.05,.16,.14,0),(.10,2.75,.10,.17,.13,.2),(-.78,1.48,-1.92,.15,.12,0),(.86,1.45,-1.90,.14,.11,0)]
def _seat(q):
    q=np.array([q],float)
    for _ in range(80): q=q-grad(body0,q,.01)*np.clip(body0(q),-.05,.05)[:,None]*.9
    return q[0],grad(body0,q,.05)[0]
_S=[]
for x,y,z,a,b,l in SPOTS:
    a,b=a*1.14,b*1.14
    c,n=_seat((x,y,z)); t=nrm(V(np.sin(l),0,np.cos(l))-n*(V(np.sin(l),0,np.cos(l))@n)); _S.append((c,n,t,np.cross(n,t),a,b))
def spot(p):               # how far inside a spot a point is; under 0 is outside
    o=np.full(p.shape[:-1],-1.)
    for c,n,t,u,a,b in _S:
        q=p-c; x,y=q@t,q@u; r=np.sqrt((x/a)**2+(y/b)**2+((q@n)/.35)**2); o=np.maximum(o,(1-r)*min(a,b))
    return o
def body(p):
    s=spot(p); d=body0(p)+lumps(p)*(1-.7*ss(.9,1.5,p[...,2]))-.052*ss(-.012,.075,s)
    x,y,z=p[...,0],p[...,1],p[...,2]; m=(y-lip(z))/.055; return d+.055*np.exp(-m*m)*ss(.55,.9,z)+.03*np.exp(-np.sum(((side(p)-NOSE)/.075)**2,-1))

# ---------- eyes ----------
BEAD,BEAD_R=EYE+EYE_N*.275,.340
def bead(p): return np.linalg.norm(side(p)-BEAD,axis=-1)-BEAD_R
def rim(p):
    q=side(p)-(EYE+EYE_N*.445); h=q@EYE_N; r=np.linalg.norm(q-h[...,None]*EYE_N,axis=-1); return np.sqrt((r-.322)**2+(h*.85)**2)-.070+.006*noise(p*16)

# ---------- hind leg: hip, knee, heel, and a long foot with five webbed toes ----------
HIP,KNEE,HEEL=V(1.18,.84,-1.32),V(1.96,1.02,-.16),V(1.14,.27,-1.62)
def thigh(p): return smin(cap(p,HIP,KNEE,.56,.58),ell((p-(HIP+KNEE)/2)@_along(HIP,KNEE),V(0,0,0),V(.60,.70,1.05)),.12)+lumps(p)
def _along(a,b): f=nrm(b-a); r=nrm(np.cross(V(0,1,0),f)); return np.stack([r,np.cross(f,r),f],1)
def shin(p): return cap(p,KNEE,HEEL,.42,.265)+lumps(p,.8)
YAW=np.radians(31); FD=V(np.sin(YAW),0,np.cos(YAW)); BALL=HEEL+FD*1.06+V(0,-.125,0)
TOES=[(-40,.78),(-20,.92),(0,.98),(20,.93),(40,.78)]
def _dir(yaw,a): a=yaw+np.radians(a); return V(np.sin(a),0,np.cos(a))
def toes(p,at,yaw,T,r,tip,back,k):
    d=np.full(p.shape[:-1],9.)
    for a,l in T:
        e=_dir(yaw,a); s=at-e*back; j=at+e*l*.55+V(0,.035,0); q=at+e*l; q=V(q[0],tip*.92,q[2])
        d=smin(d,smin(smin(cap(p,s,j,r*1.1,r),cap(p,j,q,r,r*.92),.04),np.linalg.norm(p-q,axis=-1)-tip,.05),k)
    return d
def web(p):                # a thin sheet between the toes, scalloped, a little over half their length
    q=p-BALL; a=np.degrees(np.arctan2(q[...,0],q[...,2])-YAW); r=np.hypot(q[...,0],q[...,2]); f=np.abs(((a+40)/20)%1-.5)*2   # 1 on a toe, 0 midway
    return np.maximum(np.maximum(np.abs(p[...,1]-.105)-.036,(r-(.44+.22*f**2))*.8),(np.abs(a)-40)*.012*np.maximum(r,.2))
def hindfoot(p): return smin(smin(cap(p,HEEL,BALL,.262,.165),toes(p,BALL,YAW,TOES,.108,.124,.10,.04),.09),web(p),.03)+lumps(p,.45)
# ---------- front leg and foot: four toes ----------
SHOULDER,ELBOW,WRIST=V(1.18,1.26,.66),V(1.60,.84,.52),V(1.32,.31,1.00)
def foreleg(p): return smin(cap(p,SHOULDER,ELBOW,.40,.315),cap(p,ELBOW,WRIST,.315,.215),.12)+lumps(p,.8)
FYAW=np.radians(8); PALM=V(1.30,.165,1.18); FINGERS=[(-50,.50),(-17,.66),(16,.68),(49,.54)]
def forefoot(p): return smin(smin(cap(p,WRIST,PALM,.215,.17),ell(p,PALM,V(.24,.13,.24)),.10),toes(p,PALM,FYAW,FINGERS,.130,.146,.06,.045),.08)+lumps(p,.45)
def tips(p,at,yaw,T,tip):  # how much of a point is a toe's amber end
    o=np.zeros(p.shape[:-1])
    for a,l in T: e=_dir(yaw,a); q=p-at; s=q@e; w=np.abs(q[...,0]*e[2]-q[...,2]*e[0]); o=np.maximum(o,ss(l*.58,l*1.0,s)*ss(tip*2.2,tip*1.3,w))
    return o
