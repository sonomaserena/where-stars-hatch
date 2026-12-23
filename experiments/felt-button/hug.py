"""Works out how each wing wraps round his front without sinking into it. Prints the turns and shift that button.js keeps as HUG."""
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bird import *
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
wp=lambda s,w=0.:fromw(V(s,w,float(drape(np.array(s),np.array(w)))+.03))
b1,b2,b3=wp(.10),wp(.55),wp(1.02); d0,u0,n0=WR.T
g=np.array([(s,w) for s in np.linspace(.15,1.5,10) for w in(-.26,0,.2,.38)]); P=np.array([fromw(V(s,w*min(1,outline(np.array(s))[0]/.40),float(drape(np.array(s),np.array(w)))+.055)) for s,w in g]); s=g[:,0]; a=ss(.36,.72,s)[:,None]; b=ss(.84,1.20,s)[:,None]
def place(q,P=P,a=a,b=b):
    R1=Ro.from_rotvec(q[:3]).as_matrix(); R2=Ro.from_rotvec(u0*q[6]+d0*q[8]).as_matrix(); R3=Ro.from_rotvec(u0*q[7]+d0*q[9]).as_matrix(); t=q[3:6]
    f1=lambda p:(p-b1)@R1.T+b1+t; f2=lambda p:f1((p-b2)@R2.T+b2); f3=lambda p:f2((p-b3)@R3.T+b3); return f1(P)*(1-a)+f2(P)*a*(1-b)+f3(P)*b
tip=np.where((g[:,0]>1.49)&(g[:,1]==0))[0][0]; up=np.where(g[:,1]==-.26)[0]; dn=np.where(g[:,1]==.38)[0]
def res(q):
    p=place(q); h=np.clip(body(p),-.3,.5)-(.235-.25*ss(.34,.12,s)); return np.r_[np.where(h<0,h*5,h*1.5),(p[tip]-V(.10,1.02,1.12))*V(4,2,0),np.maximum(p[dn,1]-p[up,1]+.42,0)*2,(p[0,1]-1.35)*.5,np.maximum(q[6:8]-.75,0)*1.5,q[3:6]*.25,q[8:]*.15]
def frame(d,u): d=nrm(np.array(d,float)); u=np.array(u,float); u=nrm(u-d*(u@d)); return np.stack([d,u,np.cross(u,d)],1)
best=None
for d in((-.1,-.4,.9),(.1,-.3,.95),(0,-.6,.8),(.3,-.4,.85)):
    R=frame(d,(-.1,-.9,-.4))@WR.T; x=np.r_[Ro.from_matrix(R).as_rotvec(),.1,-.2,0,.8,.7,0,0]; r=least_squares(res,x,max_nfev=80); print(d,r.cost.round(3),r.x.round(3))
    if best is None or r.cost<best.cost: best=r
q=best.x; p=place(q); h=body(p); print('at the shoulder',h[:4].round(2)); h=h[8:]; print('clear min/max',h.min().round(3),h.max().round(3),'tip',p[tip].round(2)); print('quat',Ro.from_rotvec(q[:3]).as_quat().round(4).tolist(),'q2',Ro.from_rotvec(u0*q[6]+d0*q[8]).as_quat().round(4).tolist(),'q3',Ro.from_rotvec(u0*q[7]+d0*q[9]).as_quat().round(4).tolist(),'shift',q[3:6].round(3).tolist())
