import numpy as np
from config import FRONT, BACK

def cushion_gap(p,faces,height):
    # Exact minimum body z minus piecewise-linear cushion top over each slab.
    a=p[faces]; best=2.
    for ya,yb,za,zb in [(FRONT,FRONT+.013,-.015,-.005),(FRONT+.013,FRONT+.03,-.005,0),(FRONT+.03,BACK,0,0)]:
        z=a[:,:,2]-(height+za+(a[:,:,1]-ya)*(zb-za)/(yb-ya))
        inside=(abs(a[:,:,0])<=.36)&(a[:,:,1]>=ya)&(a[:,:,1]<=yb)
        if inside.any():best=min(best,z[inside].min())
        mask=(z.min(1)<best)&(a[:,:,1].max(1)>=ya)&(a[:,:,1].min(1)<=yb)&(a[:,:,0].max(1)>=-.36)&(a[:,:,0].min(1)<=.36)
        for face,values in zip(a[mask],z[mask]):
            poly=[(pt[0],pt[1],value) for pt,value in zip(face,values)]
            for axis,sign,bound in [(0,1,-.36),(0,-1,.36),(1,1,ya),(1,-1,yb)]:
                nxt=[]
                for start,end in zip(poly,poly[1:]+poly[:1]):
                    da=sign*(start[axis]-bound); db=sign*(end[axis]-bound)
                    if da>=0:nxt.append(start)
                    if (da>=0)!=(db>=0):nxt.append(tuple(s+da/(da-db)*(e-s) for s,e in zip(start,end)))
                poly=nxt
            if poly:best=min(best,min(q[2] for q in poly))
    return float(best)
