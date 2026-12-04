import bpy, numpy as np
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
sw=bpy.data.objects['Sweater | knit']
for o in (rig,): o.data.pose_position='REST'
sw.modifiers['Knit thickness'].show_viewport=False
dg=bpy.context.evaluated_depsgraph_get(); dg.update()
be=body.evaluated_get(dg); bt=BVHTree.FromObject(be,dg); se=sw.evaluated_get(dg); sm=se.to_mesh()
P=[];S=[];R=[]
for v in sm.vertices:
    p=body.matrix_world.inverted()@(sw.matrix_world@v.co); loc,n,i,d=bt.find_nearest(p)
    s=(p-loc).dot(n); P.append(p[:]); S.append(s*1000)
    # ray test: cast outward along -n... count hits upward to decide inside parity
    hits=0; o=p.copy(); 
    from mathutils import Vector
    dirn=Vector((0,-1,0)) if p.y<0 else Vector((0,1,0))
    while True:
        h=bt.ray_cast(o+dirn*1e-5,dirn)
        if h[0] is None: break
        hits+=1; o=h[0]
    R.append(hits%2)
P=np.array(P);S=np.array(S);R=np.array(R)
print('PROBE nearest-sign inside',(S<0).sum(),'ray-parity inside',R.sum(),'both',((S<0)&(R==1)).sum())
m=S<0
print('PROBE z of nearest-inside: pct',np.percentile(P[m,2],[5,50,95]).round(3),'|x| pct',np.percentile(abs(P[m,0]),[5,50,95]).round(3))
print('PROBE all |x|>.2 share among inside',(abs(P[m,0])>.2).mean().round(3), 'clearance where ray says outside: p1',np.percentile(S[R==0],1).round(2))
