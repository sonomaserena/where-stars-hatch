"""Do his poses hold up? Every movement, for all three fins, sampled through its whole length and on the way in and out of it (D-188). python3 check.py   [name movements to check only those]   FINS=short checks one fin, so three can run side by side
Numbers are in his own units: half the width of his head is 1, so he's about 3.2 tall. Ground is 0. 'in' means pushed into, and is how deep."""
import json,sys,os,subprocess,numpy as np,trimesh
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); zn=Z['zn'].astype(int); t=Z['t']; V0=Z['v']; sx=V0[:,0]; B=[str(x) for x in Z['bones']]; W=Z['w']
M=dict(look=(0,8.4,9),walk=(0,1,17),stand=(0,2,2),nap=(0,3.9,4),stretch=(0,5,11),wiggle=(0,1.5,9),flare=(0,4.6,12),peek=(0,7,13),paddle=(0,6.4,17),shore=(0,7.2,15),carry=(0,9,19),
 **{m:(2,2,1) for m in 'happy delighted curious sleepy startled content affectionate mischievous determined bashful confused proud pouty reach crouch bow side rise turnL hop'.split()})
GO=[('nap','look',0),('walk','look',0),('carry','look',0),('stretch','look',0),('paddle','look',0),('shore','look',0),('nap','walk',.3),('walk','nap',0),('carry','walk',.6)]
if sys.argv[1:]: M={k:v for k,v in M.items() if k in sys.argv[1:]}; GO=[g for g in GO if g[0] in M]
def poses(jobs,name):
    f=H+'/work/'+name; subprocess.run(['node',H+'/skin.mjs',json.dumps(jobs),f],check=True,stderr=subprocess.DEVNULL); D=json.load(open(f+'.json')); a=np.fromfile(f+'.bin','f4').reshape(len(D),-1,3).astype(float); os.remove(f+'.bin'); n=len(V0); assert np.isfinite(a).all(),'a pose came out broken'
    for d,x in zip(D,a): d['v']=x[:n]; m=(len(x)-n)//2; d['buds']=[x[n:n+m],x[n+m:]]
    return D
FIN={k:v for k,v in dict(sweep=2,short=4,curl=5).items() if k in os.environ.get('FINS','sweep,short,curl')}; TAG='-'.join(FIN); jobs=[]
for f in FIN:
    for m,(a,b,n) in M.items(): jobs+=[(m,[f,m,float(s),1]) for s in np.linspace(a,b,n)]
    for m,o,s in GO: jobs+=[(f'{o} to {m}',[f,m,0.,k,o,s]) for k in(.15,.3,.5,.7,.85)]
D=poses([j[1] for j in jobs],'poses'+TAG)
def part(z,keep=None): f=np.isin(zn[t[:,0]],z); u,i=np.unique(t[f],return_inverse=True); return u,i.reshape(-1,3)
head,tor,fr=part([0]),part([1]),{s:None for s in(1,-1)}
E=np.unique(np.sort(t[:,[0,1,1,2,2,0]].reshape(-1,2),1),axis=0); L0=np.linalg.norm(V0[E[:,0]]-V0[E[:,1]],axis=1); E=E[L0>.02]; L0=L0[L0>.02]
paw=W[:,[B.index('frontPaw.L'),B.index('frontPaw.R')]].max(1)>.95; foot=W[:,[B.index('hindFoot.L'),B.index('hindFoot.R')]].max(1)>.95
def inside(v,p,q,near=.4):     # how deep the points q sit in a closed piece
    u,f=p; P=v[u]; n=np.zeros_like(P); tr=P[f]; fn=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]); [np.add.at(n,f[:,i],fn) for i in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; d,k=cKDTree(P).query(q); s=((q-P[k])*n[k]).sum(1); return np.where(s<0,d,0)
# pieces sewn to others: the roots that must stay buried
root=dict(frill=(np.where((zn==3)&(W[:,B.index('head')]>.9))[0],head),arm=(np.where((zn==9)&(V0[:,1]>.98))[0],tor),thigh=(np.where((zn==10)&(V0[:,2]<-.70)&(np.abs(sx)<.45))[0],tor))
R={}
for (name,(f,*_)),d in zip(jobs,D):
    v=d['v']; z=FIN[f]; fin=np.where(zn==z)[0]; free=fin[V0[fin,2]<-1.55] if f!='curl' else fin[V0[fin,2]<-1.6]; bd=d['buds']; r={}
    hide=~np.isin(zn,[x for x in(2,4,5) if x!=z]); r['low']=v[hide,1].min(); r['belly']=v[zn==1,1].min(); r['paws']=[v[(zn==9)&(sx*s>0),1].min() for s in(1,-1)]; r['feet']=[v[(zn==10)&(sx*s>0),1].min() for s in(1,-1)]; r['fin']=v[fin,1].min()
    r['fin in body']=max(inside(v,tor,v[free]).max(),inside(v,head,v[free]).max()); b=np.concatenate(bd); r['bud in head']=inside(v,head,b).max(); r['bud in fin']=float((cKDTree(v[fin]).query(b)[0]<.02).mean())
    r['bud off']=[float(cKDTree(np.r_[v[tor[0]],v[zn==9]]).query(x)[0].min()) if inside(v,tor,x).max()==0 else 0. for x in bd]; r['bud sunk']=[float(inside(v,tor,x).max()) for x in bd]      # are the buds still sewn on?
    r['paw in head']=inside(v,head,v[paw]).max(); r['gap']=max(float(np.percentile(np.where(inside(v,p,v[i])>0,0,cKDTree(v[p[0]]).query(v[i])[0]),50)) for i,p in root.values())
    e=hide[E[:,0]]; L=np.linalg.norm(v[E[e,0]]-v[E[e,1]],axis=1); r['pull']=float(np.percentile(L/L0[e],99.5))
    if d['stone'] and d['held']>.99:
        c,s=np.array(d['stone'][:3]),np.array([.40,.22,.27]); q=(v[zn==11]-c)/s; k=np.linalg.norm(q,axis=1); r['pad to stone']=max(float(np.abs(np.linalg.norm((v[(zn==9)&paw&(sx*g>0)]-c),axis=1)*(1-1/np.linalg.norm((v[(zn==9)&paw&(sx*g>0)]-c)/s,axis=1))).min()) for g in(1,-1)); a=(v[(zn==9)|(zn==1)]-c)/s; ka=np.linalg.norm(a,axis=1); r['stone in him']=float((np.maximum(1-ka,0)*.22).max()); T=(v[zn==1]-c)/s; kt=np.linalg.norm(T,axis=1); r['stone to tummy']=float((np.linalg.norm(v[zn==1]-c,axis=1)*(1-1/kt)).min())
    R.setdefault((name,f),[]).append((r,v))
g=lambda l,k,h:float(h(h(np.ravel(r[k])) for r,_ in l if k in r)); lines=[]
for (m,f),l in R.items():
    a=f"{m:16s} {f:5s} tummy {g(l,'belly',min):6.3f}  paws {g(l,'paws',min):6.3f}..{g(l,'paws',max):5.3f}  feet {g(l,'feet',min):6.3f}..{g(l,'feet',max):5.3f}  fin low {g(l,'fin',min):6.3f}  fin in body {g(l,'fin in body',max):.3f}  bud in head {g(l,'bud in head',max):.3f}  bud off him {g(l,'bud off',max):.3f} sewn in {g(l,'bud sunk',min):.3f}..{g(l,'bud sunk',max):.3f}  bud touching fin {g(l,'bud in fin',max):.2f}  paw in head {g(l,'paw in head',max):.3f}  gap {g(l,'gap',max):.3f}  stretched {g(l,'pull',max):.2f}"
    if any('pad to stone' in r for r,_ in l): a+=f"  | paw to stone {g(l,'pad to stone',max):.3f}  tummy to stone {g(l,'stone to tummy',min):.3f}..{g(l,'stone to tummy',max):.3f}  stone pushed in {g(l,'stone in him',max):.3f}"
    lines.append(a)
# does a paw slide while it carries him? The ground moves back under him by one stride each round
if 'walk' in M and 'sweep' in FIN:
    from itertools import product
    u=np.linspace(0,1,49); w=[d['v'] for d in poses([['sweep','walk',float(x),1] for x in u],'walk'+TAG)]
    for z,s in product((9,10),(1,-1)):
        i=np.where((zn==z)&(sx*s>0)&(V0[:,1]<.02)&(paw|foot))[0]; c=np.array([x[i].mean(0) for x in w]); dn=c[:,1]<c[:,1].min()+.004; run=[k for k in range(48) if dn[k] and dn[k+1]]; slip=sum(float(np.hypot(c[k+1,0]-c[k,0],c[k+1,2]-c[k,2]+.50*(u[1]-u[0]))) for k in run)
        lines.append(f"walking, {'front' if z==9 else 'back'} paw {'L' if s>0 else 'R'}: on the ground {len(run)/48:.0%} of the time, slides {slip:.4f} in all ({slip/.50:.1%} of a stride), lifts {np.ptp(c[:,1]):.3f}")
print('\n'.join(lines)); open(H+'/work/check-'+TAG+'.txt','w').write('\n'.join(lines)+'\n')
