"""Lays his long fin over his paws for the nap. Turns the fin's four bones until it covers both, rests on the ground and pushes into nothing: python3 drape.py, then put its last line into DRAPE in pose.js"""
import json,subprocess,sys,numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
from scipy.optimize import least_squares
sys.path.insert(0,'.'); Z=np.load('work/rigged.npz',allow_pickle=True); zn=Z['zn'].astype(int); w=Z['w']; B=[str(x) for x in Z['bones']]; tri=Z['t']
subprocess.run(['node','skin.mjs','[["sweep","nap",0,1]]','work/n'],check=True,stderr=subprocess.DEVNULL); D=json.load(open('work/n.json'))[0]; V=np.fromfile('work/n.bin','f4').astype(float).reshape(-1,3)[:len(zn)]
H=np.array(D['bones']['hips']).reshape(3,4)
body=~np.isin(zn,[2,4,5]); tb=tri[body[tri].all(1)]; n=np.zeros_like(V); f=V[tb]; fn=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]); [np.add.at(n,tb[:,i],fn) for i in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
I=np.where(body)[0]; T=cKDTree(V[I]); P=np.c_[V[I]]; N=n[I]
fin=np.where(zn==2)[0][::5]; r=Z['v'][fin]; W=w[fin][:,[B.index(f'tail{i}') for i in(1,2,3,4)]]; Wh=w[fin][:,B.index('hips')]; c=np.array([[0,.5,-1.2],[0,.52,-1.7],[0,.45,-2.25],[0,.34,-2.8]]); hip=np.array([0,.5,-.72])
HR,Ht=H[:,:3],H[:,3]
GA,LO=.58,1.12
def go(x):        # x: how far each bone turns round him (4), the fin's lean, its rise, how far bones 2 to 4 dip (3), and a small shift where it's sewn on (3)
    ya,ro,pi_,di,mv=x[:4],x[4],x[5],x[6:9],x[9:12]; R=HR; o=Ht+HR@(c[0]-hip+mv); out=((r-hip)@HR.T+Ht)*Wh[:,None]; ax=np.array([np.sin(ro),np.cos(ro),0])
    A=R@(Ro.from_rotvec([0,ya[0],0])*Ro.from_rotvec([pi_,0,0])*Ro.from_rotvec([0,0,ro])).as_matrix()@np.diag([GA,1,LO])
    for i in range(4):
        if i: o=o+A@(c[i]-c[i-1]); A=A@(Ro.from_rotvec(ax*ya[i])*Ro.from_rotvec([di[i-1],0,0])).as_matrix()
        out=out+((r-c[i])@A.T+o)*W[:,i:i+1]
    return out
# the backs of both paws, where the blanket should lie
ar=np.where((zn==9)&(n[:,1]>.55)&(V[:,1]<.62))[0]; cov=V[ar][::max(1,len(ar)//60)]; print('paw tops',cov.min(0),cov.max(0)); cov=cov[(cov[:,2]>np.percentile(cov[:,2],15))&(cov[:,2]<np.percentile(cov[:,2],75))]
free=W.sum(1)*(1-np.exp(-np.linalg.norm(r-c[0],axis=1)/.25)); chin=V[zn==0][:,1].min(); hz=V[zn==0][:,2].max(); print('chin',chin,'face front',hz)
def E(x):
    p=go(x); d,k=T.query(p); s=((p-P[k])*N[k]).sum(1); s=np.where(d<.25,s,d); e=[np.minimum(s-.035,0)*6*(free>.5),np.minimum(p[:,1]-.01,0)*4,np.maximum(p[:,1]-.62,0)*(p[:,0]<.75)*(p[:,2]>.4)*3]
    u,_=cKDTree(p).query(cov); e+=[np.maximum(u-.07,0)*8]; e+=[(p[:,1])*.10, np.maximum(p[:,2]-2.25,0)*.8]
    e+=[x[:4]*.5,np.maximum(np.abs(x[:4])-1.1,0)*6,[x[4]*.3,max(0,abs(x[4])-.7)*8],x[5:9]*.6,np.maximum(np.abs(x[5:9])-.45,0)*6,np.maximum(np.abs(x[9:12])-.14,0)*25]; return np.concatenate([np.ravel(q) for q in e])
best=None
GA,LO=.62,.92
for roll in(.1,.5):
  for y in(-.9,-1.4):
    for k in(-.3,-.5):
      s=least_squares(E,np.r_[y,1.3*k,k,.3*k,roll,0,0,0,0,0,0,0],max_nfev=40); print(roll,y,k,round(s.cost,3)); best=s if best is None or s.cost<best.cost else best
x=best.x; p=go(x); d,k=T.query(p); s=((p-P[k])*N[k]).sum(1); s=np.where(d<.25,s,d); u,_=cKDTree(p).query(cov); print('deepest',s[free>.5].min(),'floor',p[:,1].min(),'cover',np.percentile(u,[50,90]),'box',p.min(0),p.max(0)); print(json.dumps([round(float(v),3) for v in x]))
