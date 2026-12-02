"""Inspect the saved review reel at native frame rate, including the actual chair boxes."""
import json,os
from pathlib import Path
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
rest=np.array([p.co[:] for p in body.data.vertices])
v,first,index=np.unique(rest,axis=0,return_index=True,return_inverse=True)
tri=index[np.array([p.vertices[:] for p in body.data.polygons])]
centers=v[tri].mean(1)
belly=(centers[:,2]>.64)&(centers[:,2]<.86)&(centers[:,1]<-.085)&(abs(centers[:,0])<.235)
thigh=(centers[:,2]>.32)&(centers[:,2]<.49)&(centers[:,1]<-.045)&(abs(centers[:,0])>.06)
def current():
    ob=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    a=np.empty(len(rest)*3,dtype='f')
    ob.data.vertices.foreach_get('co',a)
    return a.reshape(-1,3)[first]
def collision(p):
    return BVHTree.FromPolygons(p.tolist(),tri.tolist(),all_triangles=True)
result={}
for name,start,end in [('Idle',1,49),('Walk',54,86),('Greeting',92,140),('Sit',146,182)]:
    worst=0
    contacts=[]
    fork=[]
    for frame in range(start,end+1):
        scene.frame_set(frame);p=current()
        tree=collision(p)
        pairs=sum(1 for i,j in tree.overlap(tree) if i<j and not np.any(tri[i,:,None]==tri[j,None,:]))
        fork.append(pairs)
        if name=='Sit':
            pairs_by_fixture={}
            for o in bpy.data.collections['Contact fixture | chair'].objects:
                assert not o.hide_viewport and not o.hide_render
                verts=[tuple(o.matrix_world @ vert.co) for vert in o.data.vertices]
                box=BVHTree.FromPolygons(verts,[list(poly.vertices) for poly in o.data.polygons])
                pairs_by_fixture[o.name]=len(tree.overlap(box))
            contacts.append(pairs_by_fixture)
    result[name]={'self_pairs':fork}
    if name=='Sit':
        result[name]['chair_pairs']=contacts
        b=BVHTree.FromPolygons(p.tolist(),tri[belly].tolist(),all_triangles=True)
        t=BVHTree.FromPolygons(p.tolist(),tri[thigh].tolist(),all_triangles=True)
        result[name]['terminal_belly_thigh_vertex_to_surface_mm']=1000*min(min(t.find_nearest(q)[3] for q in p[np.unique(tri[belly])]),min(b.find_nearest(q)[3] for q in p[np.unique(tri[thigh])]))
        for j,sgn in enumerate([1,-1]):
            sole=(v[:,2]<.005)&(sgn*v[:,0]>0)
            result[name]['sole_max_xyz_drift_mm_'+str(j)]=np.abs(p[sole]-v[sole]).max(0).tolist()
            result[name]['sole_max_xyz_drift_mm_'+str(j)]=[1000*k for k in result[name]['sole_max_xyz_drift_mm_'+str(j)]]
    print(name,max(fork),flush=True)
(out/'reel-check.json').write_text(json.dumps(result,indent=2))
