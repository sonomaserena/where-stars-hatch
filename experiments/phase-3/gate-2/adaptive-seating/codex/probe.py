from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from core import *
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
rest=np.array([v.co[:] for v in body.data.vertices])
faces=np.array([p.vertices[:] for p in body.data.polygons])
def weights(name):
    idx=body.vertex_groups[name].index
    return np.array([next((g.weight for g in v.groups if g.group==idx),0) for v in body.data.vertices])
def masks(side):
    sign=1 if side=='L' else -1
    hand=np.flatnonzero(weights('Hand.'+side)>.45)
    thigh=(sign*rest[:,0]>.055)&(sign*rest[:,0]<.32)&(rest[:,2]>.31)&(rest[:,2]<.52)&(weights('Thigh.'+side)>.35)
    return hand,faces[thigh[faces].all(1)]
if __name__=='__main__':
    h=71.
    reset();seated(1,h,h+5)
    hand,thigh=masks('L')
    p=points();tree=BVHTree.FromPolygons(p.tolist(),thigh.tolist(),all_triangles=True)
    for swing in [5,15,25,35]:
        for add in [-15,-25,-35,-45,-55]:
            arms('L',add,swing,12)
            p=points()
            vals=[]
            for j in hand[::3]:
                a,n,i,d=tree.find_nearest(p[j]); vals.append((d if n.dot(Vector(p[j])-a)>0 else -d,j,a))
            d,j,a=min(vals,key=lambda x:x[0])
            print('ARM',swing,add,round(d*1000,1),[round(k,3) for k in a],flush=True)
