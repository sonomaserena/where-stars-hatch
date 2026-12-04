import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from collections import Counter
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
sw=bpy.data.objects['Sweater | knit']; tr=bpy.data.objects['Trousers | corduroy']
def ev(o):
    mods=[m for m in o.modifiers if m.type=='SOLIDIFY']
    for m in mods: m.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg); m=e.to_mesh()
    X=np.array([(o.matrix_world@v.co)[:] for v in m.vertices]); N=np.array([(o.matrix_world.to_3x3()@v.normal).normalized()[:] for v in m.vertices]); F=[p.vertices[:] for p in m.polygons]; e.to_mesh_clear()
    for m in mods: m.show_viewport=True
    return X,N,F
rig.data.pose_position='REST'
BX,BN,BF=ev(body); SX,SN,SF=ev(sw)
bt=BVHTree.FromPolygons(BX.tolist(),BF)
# buried shell verts and the body verts nearest them
idx=set()
for p in SX:
    loc,n,i,d=bt.find_nearest(Vector(p),.02)
    if loc is not None and (Vector(p)-loc).dot(n)<0 and .80<p[2]<.87: idx.update(BF[i])
idx=np.array(sorted(idx)); print('DBG body verts near buried shell',len(idx))
rig.data.pose_position='POSE'
gn={g.index:g.name for g in body.vertex_groups}
dom=Counter(gn[max(body.data.vertices[i].groups,key=lambda g:g.weight).group] for i in idx); print('DBG dominant bones',dom.most_common(5))
c=Counter(f.vertices.__len__() for f in body.data.polygons); 
def bnd(F):
    cc=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F for i in range(len(f))); s=set()
    for (a,b),k in cc.items():
        if k==1: s.update((a,b))
    return sorted(s)
for f in (1,70,116,165,182):
    sc.frame_set(f); BX,BN,_=ev(body); res=Counter()
    for g in (sw,tr):
        GX,GN,GF=ev(g); t=[]
        for p in GF: t+=[(p[0],p[k],p[k+1]) for k in range(1,len(p)-1)]
        gt=BVHTree.FromPolygons(GX.tolist(),t); kd=cKDTree(GX[bnd(GF)])
        for i in idx:
            p=Vector(BX[i]); n=Vector(BN[i]); r='miss'
            for d,lab in ((n,'out'),(-n,'in')):
                h=gt.ray_cast(p+d*1e-4,d,.030)
                if h[0] is not None:
                    r=lab+('_near_opening' if kd.query(np.array(h[0]))[0]<=.030 else '_ok'); break
            res[g.name[:5]+':'+r]+=1
    print('DBG frame',f,dict(res))
