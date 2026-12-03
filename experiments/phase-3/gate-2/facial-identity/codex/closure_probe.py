"""Screen alternate terminal closures on the actual triangle surface."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
from blink import blink_delta
from mathutils.bvhtree import BVHTree
import numpy as np
_,body=objects()
p,inv=np.unique([v.co[:] for v in body.data.vertices],axis=0,return_inverse=True)
tri=inv[np.array([f.vertices[:] for f in body.data.polygons])]
mask=(p[tri,2].mean(1)>1.22)&(p[tri,2].mean(1)<1.54)&(p[tri,1].mean(1)<-.12)
tri=tri[mask];out=[]
for remain,bow,flat in [(r,b,1.) for r in [.045,.055,.065,.08,.10,.12] for b in [.0045,.002,0.]]+[(.045,.002,f) for f in [0.,.4,.8]]:
    d=blink_delta(p,remain,bow,flat);end=p+d
    tree=BVHTree.FromPolygons(end.tolist(),tri.tolist(),all_triangles=True)
    pairs=[(a,b) for a,b in tree.overlap(tree) if a<b and not np.any(tri[a,:,None]==tri[b,None,:])]
    print('PROBE',remain,bow,flat,len(pairs),flush=True)
    out.append([remain,bow,flat,len(pairs)])
(OUT/'closure-probe.json').write_text(json.dumps(out))
