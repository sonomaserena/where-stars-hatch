"""Do his poses hold up? Every movement, in all three tails, sampled through its whole length and on the way in and out of it (D-188). python3 check.py   [name movements to check only those]   TAILS=short checks one tail, so three can run side by side
Numbers are in his own units: half the width of his head is about 1, so he's 3.2 tall. Ground is 0. 'in' means pushed into, and is how deep. These measure the felt underneath, before its wool."""
import json,sys,os,subprocess,numpy as np,trimesh
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); zn=Z['zn'].astype(int); t=Z['t']; V0=Z['v']; sx=V0[:,0]; B=[str(x) for x in Z['bones']]; W=Z['w']; A=lambda *n:W[:,[B.index(x) for x in n]].max(1)
ACT=dict(look=(0,7.9,9),walk=(0,1,17),stand=(0,2,2),tall=(0,3.6,17),nap=(0,4.2,4),hop=(.1,2.4,21),pounce=(0,4.95,34),stretch=(0,5,13),swish=(0,6.2,17),peek=(0,6.4,13),carry=(0,9,19))
FACES='happy delighted curious sleepy startled content affectionate mischievous determined bashful confused proud pouty'.split(); RANGE='reach crouch bowdown side rise turnL turnR flutter'.split()
GO=[('nap','look',0),('walk','look',0),('carry','look',0),('stretch','look',0),('swish','look',0),('pounce','look',0),('tall','look',0),('nap','walk',.3),('walk','nap',0),('carry','walk',.6),('tall','walk',.2)]
M={**ACT,**{m:(2,2,1) for m in FACES+RANGE}}
if sys.argv[1:]: M={k:v for k,v in M.items() if k in sys.argv[1:]}; GO=[g for g in GO if g[0] in M]
def poses(jobs,name):
    f=H+'/work/'+name; subprocess.run(['node',H+'/skin.mjs',json.dumps(jobs),f],check=True,stderr=subprocess.DEVNULL); D=json.load(open(f+'.json')); a=np.fromfile(f+'.bin','f4').reshape(len(D),-1,3).astype(float); os.remove(f+'.bin'); n=len(V0); assert np.isfinite(a).all(),'a pose came out broken'
    for d,x in zip(D,a): d['v']=x[:n]; m=(len(x)-n)//2; d['buds']=[x[n:n+m],x[n+m:]]
    return D
TAILS=os.environ.get('TAILS','curl,short,sweep').split(','); TAG='-'.join(TAILS); jobs=[]
for f in TAILS:
    for m,(a,b,n) in M.items(): jobs+=[((m,f),[f,m,float(s),1]) for s in np.linspace(a,b,n)]
    for m,o,s in GO: jobs+=[((f'{o} to {m}',f),[f,m,0.,k,o,s]) for k in(.15,.3,.5,.7,.85)]
def part(z): f=np.isin(zn[t[:,0]],z); u,i=np.unique(t[f],return_inverse=True); return u,i.reshape(-1,3)
head,tor,brush,ruff=part([0]),part([1]),part([2]),np.where(zn==8)[0]; PAW=[A('frontPaw.'+s)>.95 for s in'LR']; FOOT=[A('hindFoot.'+s)>.95 for s in'LR']; arm=[(zn==9)&(sx*s>0) for s in(1,-1)]; leg=[(zn==10)&(sx*s>0) for s in(1,-1)]
E=np.unique(np.sort(t[:,[0,1,1,2,2,0]].reshape(-1,2),1),axis=0); L0=np.linalg.norm(V0[E[:,0]]-V0[E[:,1]],axis=1); E=E[L0>.02]; L0=L0[L0>.02]
def solid(v,p):
    u,f=p; P=v[u]; n=np.zeros_like(P); tr=P[f]; fn=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]); [np.add.at(n,f[:,i],fn) for i in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; k=cKDTree(P)
    M=trimesh.Trimesh(P,f,process=False)
    def inside(q):
        d,j=k.query(q); r=np.where(((q-P[j])*n[j]).sum(1)<0,d,0); m=np.where(r>.04)[0]
        if len(m): r[m]*=M.ray.contains_points(q[m])
        return r      # how deep each point sits in this piece
    inside.far=lambda q:k.query(q)[0]; return inside
# pieces sewn to others: the edges that must stay buried
h0,t0=solid(V0,head),solid(V0,tor); near=lambda m,p:np.where(m)[0][p(V0[m])>.03]
root={'ears':(near(zn==3,h0),0),'arms':(near(zn==9,t0),1),'thighs':(near(zn==10,t0),1),'brush':(near(zn==2,t0),1)}
RH=V0[ruff]; lip=1.80      # where his mouth is: the ruff must never climb to it
R={}
def measure(d):
    v=d['v']; hd,to,br=solid(v,head),solid(v,tor),solid(v,brush); b=np.concatenate(d['buds']); r={}; M4=np.array(d['bones']['head']).reshape(3,4); A3=M4[:,:3]; rest=np.array([0,1.42,0])
    r['low']=v[:,1].min(); r['tummy']=v[zn==1,1].min(); r['paws']=[v[a,1].min() for a in arm]; r['feet']=[v[a,1].min() for a in leg]; r['brush']=v[zn==2,1].min(); r['head low']=v[zn==0,1].min()
    q=(v[ruff]-[0,d['air'],0]-M4[:,3])@np.linalg.inv(A3).T+rest; out=hd(v[ruff])==0; f=out&(q[:,2]>.5)&(abs(q[:,0])<.45); r['ruff up']=q[f,1].max() if f.any() else 0; r['ruff low']=v[ruff,1].min()
    lp=v[ruff[RH[:,1]<1.0]]; r['bib on paws']=min(float(np.linalg.norm(v[PAW[i]][:,None]-lp[None,::6],axis=2).min()) for i in(0,1))
    fr=(zn==2)&(W[:,B.index('tail1')]<.2); r['brush in head']=hd(v[fr]).max(); r['brush in body']=to(v[fr]).max()
    r['bud in head']=hd(b).max(); r['bud in brush']=br(b).max(); r['bud off']=max(0. if to(x).max()>0 else float(to.far(x).min()) for x in d['buds'])
    P=PAW[0]|PAW[1]; r['paw in head']=hd(v[P]).max(); r['gap']=max(float(np.median(np.where((hd,to)[k](v[i])>0,0,(hd,to)[k].far(v[i])))) for i,k in root.values())
    L=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)/L0; r['pull']=float(np.percentile(L,99.5))
    if d['stone'] and d['held']>.99:
        c,s=np.array(d['stone'][:3]),np.array([.34,.20,.24]); dist=lambda p:np.linalg.norm(p-c,axis=1)*(1-1/np.linalg.norm((p-c)/s,axis=1)); r['pads']=[float(abs(dist(v[PAW[i]])).min()) for i in(0,1)]; r['stone in paws']=float(-dist(v[P]).min()); r['stone to bib']=float(min(dist(v[ruff]).min(),dist(v[zn==1]).min()))
    return r
for i in range(0,len(jobs),60):
    for (k,_),d in zip(jobs[i:i+60],poses([j[1] for j in jobs[i:i+60]],'poses'+TAG)): R.setdefault(k,[]).append(measure(d))
g=lambda l,k,h:float(h(h(np.ravel(r[k])) for r in l if k in r)); lines=[]
for (m,f),l in R.items():
    a=f"{m:15s} {f:5s} paws {g(l,'paws',min):6.3f}..{g(l,'paws',max):5.3f} feet {g(l,'feet',min):6.3f}..{g(l,'feet',max):5.3f} tummy {g(l,'tummy',min):6.3f} head {g(l,'head low',min):6.3f} brush {g(l,'brush',min):6.3f} ruff low {g(l,'ruff low',min):6.3f} up to {g(l,'ruff up',max):.2f} | brush in head {g(l,'brush in head',max):.2f} body {g(l,'brush in body',max):.2f} | bud in head {g(l,'bud in head',max):.2f} brush {g(l,'bud in brush',max):.2f} off {g(l,'bud off',max):.3f} | paw in head {g(l,'paw in head',max):.2f} bib to paw {g(l,'bib on paws',min):.2f} | gap {g(l,'gap',max):.3f} stretched {g(l,'pull',max):.2f}"
    if any('pads' in r for r in l): a+=f" | paw to stone {g(l,'pads',max):.3f} stone in paws {g(l,'stone in paws',max):.3f} stone to bib {g(l,'stone to bib',min):.3f}"
    lines.append(a)
# does a planted paw stay planted? And which paws land first?
SOLE=[(n,np.where(a&p&(V0[:,1]<.03))[0]) for n,a,p in(('front L',arm[0],PAW[0]),('front R',arm[1],PAW[1]),('back L',leg[0],FOOT[0]),('back R',leg[1],FOOT[1]))]
def planted(act,u,move):
    w=[d['v'] for d in poses([[TAILS[0],act,float(x),1] for x in u],act+TAG)]
    for n,i in SOLE:
        c=np.array([x[i].mean(0) for x in w]); c[:,2]+=move*u; low=np.array([x[i,1].min() for x in w]); dn=low<.014; run=[k for k in range(len(u)-1) if dn[k] and dn[k+1]]; slip=sum(float(np.hypot(c[k+1,0]-c[k,0],c[k+1,2]-c[k,2])) for k in run); land=[round(float(u[k]),2) for k in range(1,len(u)) if dn[k] and not dn[k-1]]
        lines.append(f"{act}, {n}: down {len(run)/(len(u)-1):.0%} of the time, slides {slip:.3f} in all, lifts {np.ptp(c[:,1]):.2f}, touches down at {land}")
for a,u,mv in(('walk',np.linspace(0,1,49),.96),('tall',np.linspace(0,3.6,73),.26/.75/3.6),('pounce',np.linspace(2.0,3.6,81),0),('hop',np.linspace(.5,1.6,56),0)):
    if a in M: planted(a,u,mv)
print('\n'.join(lines)); open(H+'/work/check-'+TAG+'.txt','w').write('\n'.join(lines)+'\n')
