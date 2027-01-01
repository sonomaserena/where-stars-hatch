"""Do her poses hold up? Every movement, in all three tails, sampled through its whole length and on the way in and out of it (D-188). python3 check.py   [name movements to check only those]   TAILS=short checks one tail, so three can run side by side
Numbers are in her own units: half the width of her head is about 1, so she's 3 tall. Ground is 0. 'in' means pushed into, and is how deep. These measure the felt underneath, before its wool."""
import json,sys,os,subprocess,numpy as np,trimesh
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); zn=Z['zn'].astype(int); t=Z['t']; V0=Z['v']; sx=V0[:,0]; B=[str(x) for x in Z['bones']]; W=Z['w']; A=lambda *n:W[:,[B.index(x) for x in n]].max(1)
ACT=dict(look=(0,7.9,9),hop=(0,1.62,28),nap=(0,4.2,4),loaf=(0,7.9,6),stretch=(0,5.2,15),twitch=(0,6.4,19),peek=(0,6.4,13),stand=(0,2,2),tall=(0,4,17),carry=(0,10,25))
FACES='happy delighted curious sleepy startled content affectionate mischievous determined bashful confused proud pouty'.split(); RANGE='reach crouch side rise turnL turnR foldL foldR droop outL tiltL tiltR flutter'.split()
GO=[('nap','look',0),('loaf','look',0),('hop','look',0),('carry','look',0),('stretch','look',0),('twitch','look',0),('tall','look',0),('hop','nap',0),('nap','stretch',2.),('loaf','nap',0),('nap','hop',0)]
M={**ACT,**{m:(2,2,1) for m in FACES+RANGE}}
if sys.argv[1:]: M={k:v for k,v in M.items() if k in sys.argv[1:]}; GO=[g for g in GO if g[0] in M]
def poses(jobs,name):
    f=H+'/work/'+name; subprocess.run(['node',H+'/skin.mjs',json.dumps(jobs),f],check=True,stderr=subprocess.DEVNULL); D=json.load(open(f+'.json')); a=np.fromfile(f+'.bin','f4').reshape(len(D),-1,3).astype(float); os.remove(f+'.bin'); n=len(V0); assert np.isfinite(a).all(),'a pose came out broken'
    for d,x in zip(D,a): d['v']=x[:n]; m=(len(x)-n)//2; d['buds']=[x[n:n+m],x[n+m:]]
    return D
TAILS=os.environ.get('TAILS','short,curl,sweep').split(','); TAG='-'.join(TAILS); jobs=[]
for f in TAILS:
    for m,(a,b,n) in M.items(): jobs+=[((m,f),[f,m,float(s),1]) for s in np.linspace(a,b,n)]
    for m,o,s in GO: jobs+=[((f'{o} to {m}',f),[f,m,0.,k,o,s]) for k in(.15,.3,.5,.7,.85)]
def part(z,m=None): f=np.isin(zn[t[:,0]],z); f=f if m is None else f&m[t[:,0]]; u,i=np.unique(t[f],return_inverse=True); return u,i.reshape(-1,3)
head,tor=part([0]),part([1]); ARM=[part([9],sx*s>0) for s in(1,-1)]; LEG=[part([10],sx*s>0) for s in(1,-1)]; EAR=[part([3],sx*s>0) for s in(1,-1)]; POM=dict(short=[2],curl=[2,6],sweep=[2,7]); PAW=[A('frontPaw.'+s)>.95 for s in'LR']; FOOT=[A('hindFoot.'+s)>.95 for s in'LR']
LOOSE=[np.where((zn==3)&(sx*s>0)&(W[:,B.index('head')]<.01)&(A('ear1.'+k)<.75))[0] for s,k in((1,'L'),(-1,'R'))]      # her ears, past the part that is sewn down
E=np.unique(np.sort(t[:,[0,1,1,2,2,0]].reshape(-1,2),1),axis=0); L0=np.linalg.norm(V0[E[:,0]]-V0[E[:,1]],axis=1); E=E[L0>.03]; L0=L0[L0>.03]
def solid(v,p):
    u,f=p; P=v[u]; n=np.zeros_like(P); tr=P[f]; fn=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]); [np.add.at(n,f[:,i],fn) for i in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; k=cKDTree(P); M=trimesh.Trimesh(P,f,process=False)
    def inside(q):
        d,j=k.query(q); r=np.where(((q-P[j])*n[j]).sum(1)<0,d,0); m=np.where(r>.03)[0]
        if len(m): r[m]*=M.ray.contains_points(q[m])
        return r      # how deep each point sits in this piece
    inside.far=lambda q:k.query(q)[0]; return inside
h0,t0=solid(V0,head),solid(V0,tor); near=lambda m,p:np.where(m)[0][p(V0[m])>.03]
root={'ears':(near(zn==3,h0),0),'arms':(near(zn==9,t0),1),'thighs':(near(zn==10,t0),1)}      # the edges that must stay buried
R={}
def measure(d,tl):
    v=d['v']; hd,to=solid(v,head),solid(v,tor); ar,lg=[solid(v,p) for p in ARM],[solid(v,p) for p in LEG]; b=np.concatenate(d['buds']); r={}; pom=np.isin(zn,POM[tl])
    r['low']=v[~np.isin(zn,[6,7])|pom,1].min(); r['tummy']=v[zn==1,1].min(); r['paws']=[v[p[0],1].min() for p in ARM]; r['feet']=[v[p[0],1].min() for p in LEG]; r['pom']=v[pom,1].min(); r['head low']=v[zn==0,1].min(); r['ears low']=min(v[l,1].min() for l in LOOSE)
    e=[v[l] for l in LOOSE]; r['ear in cheek']=max(hd(x).max() for x in e); r['ear in body']=max(to(x).max() for x in e); r['ear in arm']=max(a(x).max() for x in e for a in ar); r['ear in leg']=max(a(x).max() for x in e for a in lg); r['ear to bud']=min(float(cKDTree(v[EAR[i][0]]).query(d['buds'][i][::3])[0].min()) for i in(0,1))
    es=[solid(v,p) for p in EAR]; r['bud in ear']=max(s(x).max() for s in es for x in d['buds']); r['bud in head']=hd(b).max(); r['bud off']=max(0. if to(x).max()>0 else float(to.far(x).min()) for x in d['buds'])
    P=PAW[0]|PAW[1]; r['paw in head']=hd(v[P]).max(); r['ear to paw']=min(float(cKDTree(v[P]).query(x[::3])[0].min()) for x in e); r['gap']=max(float(np.median(np.where((hd,to)[k](v[i])>0,0,(hd,to)[k].far(v[i])))) for i,k in root.values())
    L=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)/L0; r['pull']=float(np.percentile(L,99.5))
    if d['stone'] and d['held']>.99:
        c,s=np.array(d['stone'][:3]),np.array([.34,.20,.24]); dist=lambda p:np.linalg.norm(p-c,axis=1)*(1-1/np.linalg.norm((p-c)/s,axis=1)); r['pads']=[float(abs(dist(v[PAW[i]])).min()) for i in(0,1)]; r['stone in paws']=float(-dist(v[P]).min()); r['stone to body']=float(dist(v[(zn==1)|(zn==0)]).min()); r['stone to ears']=float(min(dist(x).min() for x in e))
    return r
for i in range(0,len(jobs),40):
    for (k,_),d in zip(jobs[i:i+40],poses([j[1] for j in jobs[i:i+40]],'poses'+TAG)): R.setdefault(k,[]).append(measure(d,k[1]))
g=lambda l,k,h:float(h(h(np.ravel(r[k])) for r in l if k in r)); lines=[]
for (m,f),l in R.items():
    a=f"{m:16s} {f:5s} paws {g(l,'paws',min):6.3f}..{g(l,'paws',max):5.3f} feet {g(l,'feet',min):6.3f}..{g(l,'feet',max):5.3f} tummy {g(l,'tummy',min):6.3f} head {g(l,'head low',min):6.3f} pom {g(l,'pom',min):6.3f} ears {g(l,'ears low',min):6.3f} | ear in cheek {g(l,'ear in cheek',max):.2f} body {g(l,'ear in body',max):.2f} arm {g(l,'ear in arm',max):.2f} leg {g(l,'ear in leg',max):.2f} to paw {g(l,'ear to paw',min):.2f} | bud in head {g(l,'bud in head',max):.2f} ear {g(l,'bud in ear',max):.2f} to ear {g(l,'ear to bud',min):.2f} off {g(l,'bud off',max):.3f} | paw in head {g(l,'paw in head',max):.2f} | gap {g(l,'gap',max):.3f} stretched {g(l,'pull',max):.2f}"
    if any('pads' in r for r in l): a+=f" | paw to stone {g(l,'pads',max):.3f} stone in paws {g(l,'stone in paws',max):.3f} to body {g(l,'stone to body',min):.3f} to ears {g(l,'stone to ears',min):.2f}"
    lines.append(a)
# does a planted paw stay planted? And which paws land first?
SOLE=[(n,np.where(a&p&(V0[:,1]<.03))[0]) for n,a,p in(('front L',(zn==9)&(sx>0),PAW[0]),('front R',(zn==9)&(sx<0),PAW[1]),('back L',(zn==10)&(sx>0),FOOT[0]),('back R',(zn==10)&(sx<0),FOOT[1]))]
def travel(a,u): return np.array(json.loads(subprocess.run(['node','--input-type=module','-e',f"import * as M from '{H}/pose.js';console.log(JSON.stringify({json.dumps(list(map(float,u)))}.map(u=>{'M.HOPS(u/M.HOP)' if a=='hop' else 'M.CARRYGO(u)' if a=='carry' else 'u*'+str(.24/.75/4)})))"],capture_output=True,text=True,check=True).stdout))
def planted(act,u):
    w=[d['v'] for d in poses([[TAILS[0],act,float(x),1] for x in u],act+TAG)]; go=travel(act,u)
    for n,i in SOLE:
        c=np.array([x[i].mean(0) for x in w]); c[:,2]+=go; low=np.array([x[i,1].min() for x in w]); dn=low<.014; run=[k for k in range(len(u)-1) if dn[k] and dn[k+1]]; slip=sum(float(np.hypot(c[k+1,0]-c[k,0],c[k+1,2]-c[k,2])) for k in run); up=[round(float(u[k]),2) for k in range(1,len(u)) if dn[k-1] and not dn[k]]; land=[round(float(u[k]),2) for k in range(1,len(u)) if dn[k] and not dn[k-1]]
        lines.append(f"{act}, {n}: down {len(run)/(len(u)-1):.0%} of the time, slides {slip:.3f} in all, lifts {np.ptp(c[:,1]):.2f}, leaves at {up}, touches down at {land}, comes {c[-1,2]-c[0,2]:.2f} forward")
for a,u in(('hop',np.linspace(0,1.62,82)),('tall',np.linspace(0,4,81)),('carry',np.linspace(2.3,7.1,97))):
    if a in M and 'short' in TAILS: planted(a,u)
if 'hop' in M and 'short' in TAILS:      # when her ears come to rest: the last moment either tip is more than a fortieth of a unit from where it ends
    u=np.linspace(.84,1.62,79); w=[d['v'] for d in poses([['short','hop',float(x),1] for x in u],'ears')]; hi=[np.argmin(np.linalg.norm(V0-np.array([s*1.70,.55,0]),axis=1)) for s in(1,-1)]
    for s,i in zip('LR',hi): p=np.array([x[i] for x in w]); d=np.linalg.norm(p-p[-1],axis=1); k=np.where(d>.06)[0]; lines.append(f"hop, ear {s}: tip is {d[0]:.2f} from home as her forepaws land at .84, and home by {u[k[-1]+1] if len(k) else u[0]:.2f}")
print('\n'.join(lines)); open(H+'/work/check-'+TAG+'.txt','w').write('\n'.join(lines)+'\n')
