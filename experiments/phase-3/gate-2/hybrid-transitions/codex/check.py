"""Measure the sequence, real chair and support hull; compare a freshly imported GLB."""
import csv,json,os
from pathlib import Path
import bpy,numpy as np
from scipy.spatial import cKDTree,ConvexHull
from mathutils.bvhtree import BVHTree
out=Path(os.environ['P3_OUTPUT'])
stride=int(os.environ.get('P3_STRIDE','1'))
h=json.loads((out/'fit.json').read_text())['chair_height']
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
def mesh_points(o):
    bpy.context.view_layer.update()
    ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    buf=np.empty(len(ob.data.vertices)*3,'f')
    ob.data.vertices.foreach_get('co',buf)
    return buf.reshape(-1,3)
rest=np.array([i.co[:] for i in body.data.vertices])
v,idx,inv=np.unique(rest,axis=0,return_index=True,return_inverse=True)
tri=inv[np.array([p.vertices[:] for p in body.data.polygons])]
cent=v[tri].mean(1)
edges=np.unique(np.sort(tri[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1),axis=0)
hip_tri=(cent[:,2]>.42)&(cent[:,2]<.64)&(abs(cent[:,0])<.30)
hip_edge=(v[edges,2].mean(1)>.42)&(v[edges,2].mean(1)<.64)&(abs(v[edges,0].mean(1))<.30)
inner=(abs(cent[:,0])<.12)&(cent[:,2]>.38)&(cent[:,2]<.65)
belly=(cent[:,2]>.64)&(cent[:,2]<.86)&(cent[:,1]<-.085)&(abs(cent[:,0])<.235)
thigh=(cent[:,2]>.32)&(cent[:,2]<.49)&(cent[:,1]<-.045)&(abs(cent[:,0])>.06)
def areas(t):return np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)
base_a=areas(v[tri[hip_tri]])
he=edges[hip_edge];base_e=np.linalg.norm(v[he[:,0]]-v[he[:,1]],axis=1)
chair={}
for o in bpy.data.collections['Contact fixture | chair'].objects:
    p=[tuple(o.matrix_world @ j.co) for j in o.data.vertices]
    chair[o.name]=BVHTree.FromPolygons(p,[list(j.vertices) for j in o.data.polygons])
frames=list(range(1,242,stride))
assert frames[-1]==241
cache=np.lib.format.open_memmap(out/'points.npy','w+',dtype='float32',shape=(len(frames),len(v),3))
rows=[]
for pos,f in enumerate(frames):
    scene.frame_set(f);p=mesh_points(body)[idx]
    cache[pos]=p
    tree=BVHTree.FromPolygons(p.tolist(),tri.tolist(),all_triangles=True)
    pairs=np.array([(a,b) for a,b in tree.overlap(tree) if a<b and not np.any(tri[a,:,None]==tri[b,None,:])],dtype=int).reshape(-1,2)
    t=p[tri].astype(float)
    vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2]))
    com=np.einsum('i,ij->j',vol,t.sum(1))/(4*vol.sum())
    contacts={k:tree.overlap(c) for k,c in chair.items()}
    touch=contacts.pop('Seat cushion')
    # Approximate contact support by projected cushion-intersecting body triangle centers,
    # clamped to the seat footprint; soles within 1 mm of floor make the other contacts.
    supports=[p[p[:,2]<.001,:2]]
    if touch:
        touch_pts=t[np.unique([pair[0] for pair in touch])].mean(1)
        supports.append(np.clip(touch_pts[:,:2],[-.36,.25],[.36,.53]))
    eq=ConvexHull(np.vstack(supports)).equations
    margin=-np.max(eq[:,:2]@com[:2]+eq[:,2])
    actual_root=rig.pose.bones['Root'].head
    row=dict(frame=f,root_x=actual_root.x,root_y=actual_root.y,root_z=actual_root.z,com_x=com[0],com_y=com[1],support_margin_mm=1000*margin,
             self_pairs=len(pairs),inner_hip_pairs=int(inner[pairs].any(1).sum()),belly_thigh_pairs=int(((belly[pairs[:,0]]&thigh[pairs[:,1]])|(thigh[pairs[:,0]]&belly[pairs[:,1]])).sum()),
             belly_vertex_gap_mm=1000*cKDTree(p[np.unique(tri[thigh])]).query(p[np.unique(tri[belly])])[0].min(),
             hip_p99=np.percentile(np.linalg.norm(p[he[:,0]]-p[he[:,1]],axis=1)/base_e,99),hip_area_p1=np.percentile(areas(t[hip_tri])/base_a,1),
             seat_pairs=len(touch),hard_chair_pairs=sum(map(len,contacts.values())))
    for s in ('L','R'):
        sole=p[((v[:,0]>0)==(s=='L'))&(v[:,2]<.005)]
        row['sole_z_'+s]=sole[:,2].min()
        row['sole_x_'+s],row['sole_y_'+s]=sole[:,:2].mean(0)
    for i,key in enumerate(list(body.data.shape_keys.key_blocks)[1:]):row['morph_'+str(i)]=key.value
    rows.append(row)
del cache
if stride==1:
    cache=np.load(out/'points.npy',mmap_mode='r')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(out/'sequence.glb'))
    ob=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    imported_basis=np.array([i.co[:] for i in ob.data.vertices])
    dist,m=cKDTree(v).query(imported_basis)
    assert dist.max()<1e-5 and len(np.unique(m))==len(v)
    for i,row in enumerate(rows):
        bpy.context.scene.frame_set(row['frame']);points=mesh_points(ob)
        row['reimport_max_mm']=np.linalg.norm(points-cache[i][m],axis=1).max()*1000
with (out/('samples.csv' if stride==1 else 'probe.csv')).open('w') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
print('CHECK',len(rows),max(r['self_pairs'] for r in rows),max(r['hard_chair_pairs'] for r in rows),min(r['support_margin_mm'] for r in rows))
