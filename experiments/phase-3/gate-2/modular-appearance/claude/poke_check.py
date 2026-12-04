"""Visible skin poke-through: body points sitting OUTSIDE a garment shell they are otherwise under
(nearest shell point within 30 mm and at least 30 mm from any garment opening, signed side outside), at the review frames. Env: H_REPORT."""
import bpy, os, json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
shells=[bpy.data.objects[n] for n in ('Sweater | knit','Trousers | corduroy')]
def ev(o):
    for m in o.modifiers:
        if m.type=='SOLIDIFY': m.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg); m=e.to_mesh()
    X=[o.matrix_world@v.co for v in m.vertices]; F=[p.vertices[:] for p in m.polygons]; e.to_mesh_clear(); return X,F
from collections import Counter
from scipy.spatial import cKDTree
def bnd(F):
    c=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F for i in range(len(f))); s=set()
    for (a,b),k in c.items():
        if k==1: s.update((a,b))
    return sorted(s)
out={}
for f in (1,62,70,78,100,116,130,165,182):
    sc.frame_set(f); BX,_=ev(body); res={}
    for g in shells:
        GX,GF=ev(g); bt=BVHTree.FromPolygons(GX,GF); kd=cKDTree(np.array([GX[i][:] for i in bnd(GF)]))
        n=0; depth=[]; zs=[]
        for p in BX:
            loc,nr,i,d=bt.find_nearest(p,.030)
            if loc is None or kd.query(np.array(loc[:]))[0]<.030: continue
            s=(p-loc).dot(nr)
            if s>0.0005: n+=1; depth.append(s*1000); zs.append(p.z)
        res[g.name]={'points_outside':n,'max_mm':round(max(depth),1) if depth else 0,'z_p50':round(float(np.median(zs)),3) if zs else None}
    out[f]=res
print('POKE',json.dumps(out))
if os.environ.get('H_REPORT'): open(os.environ['H_REPORT'],'w').write(json.dumps(out,indent=1))
