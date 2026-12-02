"""Measure the saved master and a clean GLB reimport at matched clip frames."""
import json, os
from pathlib import Path
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree

out=Path(os.environ['P3_PRIVATE_OUTPUT'])
def actors():
    rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    body=next(o for o in bpy.context.scene.objects if o.type=='MESH' and o.modifiers.get('Linear skin'))
    return rig,body
def select_clip(rig,body,clip):
    for obj in (rig,body.data.shape_keys):
        data=obj.animation_data
        data.action=None
        for track in data.nla_tracks:
            track.mute=track.name!=clip
        assert any(not tr.mute for tr in data.nla_tracks),[tr.name for tr in data.nla_tracks]
def points(body):
    bpy.context.view_layer.update()
    obj=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    p=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    obj.data.vertices.foreach_get('co',p)
    mat=np.array(obj.matrix_world)
    return p.reshape(-1,3)@mat[:3,:3].T+mat[:3,3]
clips={'Idle':49,'Walk':33,'Greeting':49,'Sit':37}
rig,body=actors()
rest=np.array([v.co[:] for v in body.data.vertices])
v,order,index=np.unique(rest,axis=0,return_index=True,return_inverse=True)
tri=index[np.array([p.vertices[:] for p in body.data.polygons])]
region=v[tri].mean(1)
edges=np.unique(np.sort(tri[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1),axis=0)
edge0=np.linalg.norm(v[edges[:,1]]-v[edges[:,0]],axis=1)
area=lambda p:np.linalg.norm(np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]),axis=1)
area0=area(v)
bands={'knee':(.23,.37),'hip':(.42,.64)}
def crossing(p):
    tree=BVHTree.FromPolygons(p.tolist(),tri.tolist(),all_triangles=True)
    pairs=np.array([(i,j) for i,j in tree.overlap(tree) if i<j and not np.any(tri[i,:,None]==tri[j,None,:])],dtype=int).reshape(-1,2)
    if len(pairs):
        bins=lambda a: np.select([a[:,2]<.43,(a[:,2]<.62)&(abs(a[:,0])<.30),(a[:,2]<1.04)&(abs(a[:,0])<.24),a[:,2]>1.055],['leg','hip','torso','head'],default='arm')
        aa,bb=(bins(region[pairs[:,k]]) for k in [0,1])
        keys,counts=np.unique(['-'.join(sorted(pair)) for pair in zip(aa,bb)],return_counts=True)
        return len(pairs),dict(zip(keys,counts.tolist()))
    return 0,{}
# Seat footprint. Clip triangles to its four vertical planes before measuring minimum z.
def seat_min(p,front=.25,back=.53):
    a=p[tri]
    width=.36
    inside=(abs(a[:,:,0])<=width)&(a[:,:,1]>=front)&(a[:,:,1]<=back)
    best=float(a[:,:,2][inside].min()) if inside.any() else 2.
    candidates=(a[:,:,2].min(1)<best)&(a[:,:,1].max(1)>=front)&(a[:,:,1].min(1)<=back)&(a[:,:,0].max(1)>=-width)&(a[:,:,0].min(1)<=width)
    for face in a[candidates]:
        poly=list(face)
        for axis,sign,bound in [(0,1,-width),(0,-1,width),(1,1,front),(1,-1,back)]:
            new=[]
            for start,end in zip(poly,poly[1:]+poly[:1]):
                d0=sign*(start[axis]-bound); d1=sign*(end[axis]-bound)
                if d0>=0: new.append(start)
                if (d0>=0)!=(d1>=0): new.append(start+d0/(d0-d1)*(end-start))
            poly=new
        if poly: best=min(best,min(q[2] for q in poly))
    return best
results={}
native={}
for clip,end in clips.items():
    select_clip(rig,body,clip)
    frames=list(range(1,end+1,4))
    if clip=='Sit': frames=list(range(1,end+1))
    results[clip]={}
    for frame in frames:
        bpy.context.scene.frame_set(frame)
        p=points(body)[order]
        native[clip,frame]=p.astype('float32')
        pairs,categories=crossing(p)
        vals={'crossings':pairs,'locations':categories}
        for side,sgn in [('L',1),('R',-1)]:
            sole=(v[:,0]*sgn>0)&(v[:,2]<.005)
            vals['sole_'+side]=[round(float(q),6) for q in (p[sole,1].mean()-v[sole,1].mean(),p[sole,2].min())]
        if clip=='Sit':
            vals['seat_min']=seat_min(p)
            profile=[(.25,.235),(.263,.245),(.28,.25),(.53,.25)]
            gaps=[]
            for (ya,za),(yb,zb) in zip(profile,profile[1:]):
                relative=p.copy()
                relative[:,2]-=za+(p[:,1]-ya)*(zb-za)/(yb-ya)
                gaps.append(seat_min(relative,ya,yb))
            vals['cushion_gap_mm']=1000*min(gaps)
            er=np.linalg.norm(p[edges[:,1]]-p[edges[:,0]],axis=1)/edge0
            ar=area(p)/area0
            for name,(lo,hi) in bands.items():
                mask_e=(v[edges,2].mean(1)>lo)&(v[edges,2].mean(1)<hi)
                mask_t=(region[:,2]>lo)&(region[:,2]<hi)
                vals[name]=[float(np.percentile(er[mask_e],99)),float(np.percentile(ar[mask_t],1))]
            # Exposed front upper thighs versus anterior belly, excluding connected groin.
            thigh=(region[:,2]>.32)&(region[:,2]<.49)&(region[:,1]<-.045)&(abs(region[:,0])>.06)
            belly=(region[:,2]>.64)&(region[:,2]<.86)&(region[:,1]<-.085)&(abs(region[:,0])<.235)
            thigh_tree=BVHTree.FromPolygons(p.tolist(),tri[thigh].tolist(),all_triangles=True)
            belly_tree=BVHTree.FromPolygons(p.tolist(),tri[belly].tolist(),all_triangles=True)
            vals['belly_thigh_crossings']=len(belly_tree.overlap(thigh_tree))
            vals['belly_thigh_vertex_gap']=float(cKDTree(p[np.unique(tri[thigh])]).query(p[np.unique(tri[belly])])[0].min())
        results[clip][str(frame)]=vals
    print('NATIVE',clip,'peak',max(x['crossings'] for x in results[clip].values()),'end',vals,flush=True)
(out/'native.json').write_text(json.dumps(results,indent=2))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(out/'hybrid-body.glb'))
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
body=next(o for o in bpy.context.scene.objects if o.type=='MESH')
# Importer activates its first action separately. Unassign it and choose matching NLA tracks.
print('IMPORTED',[(o.name,[tr.name for tr in o.animation_data.nla_tracks]) for o in [rig,body.data.shape_keys]],flush=True)
r=np.array([vert.co[:] for vert in body.data.vertices])
dist,mapping=cKDTree(v).query(r)
assert dist.max()<2e-6 and np.unique(mapping).size==len(v),(dist.max(),len(v),np.unique(mapping).size)
for clip in clips:
    select_clip(rig,body,clip)
    for frame,record in results[clip].items():
        f=int(frame);bpy.context.scene.frame_set(f)
        p=points(body)
        record['reimport_max_mm']=float(1000*np.linalg.norm(p-native[clip,f][mapping],axis=1).max())
    print('PARITY',clip,max(m['reimport_max_mm'] for m in results[clip].values()),flush=True)
(out/'verification.json').write_text(json.dumps(results,indent=2))
