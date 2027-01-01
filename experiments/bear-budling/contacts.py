"""The places where one sewn piece must stay joined to another, for asset-foundry/rig.mjs: python3 contacts.py > work/contacts.json
Ears to head, muzzle to head, nose to muzzle, each sole's middle bean to its sole, tail to rump, neck to chest. Distances are parts of his height."""
import json,os,sys,numpy as np
from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__)); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); v,z=Z['v'],Z['zn'].astype(int); tall=np.ptp(v[~np.isin(z,(6,7)),1]); out=[]
def join(a,b,side=0,slack=.012):
    i=np.where((z==a)&((v[:,0]*side>0) if side else True))[0]; j=np.where(z==b)[0]; d,k=cKDTree(v[j]).query(v[i]); n=d.argmin()
    for pose in('paw','stretch'): out.append(dict(pose=pose,vertices=[int(i[n]),int(j[k[n]])],maxGap=round(float(d[n]/tall+slack),4)))
for s in(1,-1): join(3,0,s); join(4,3,s); join(11,10,s) if ((z==11)&(v[:,2]>.95)).any() else 0
join(8,0); join(5,8,0,.02); join(2,1,0,.05); join(0,1,0,.06)
print(json.dumps(out))
