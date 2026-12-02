"""Private disposable knee probe. No scene or rig is saved."""
import bpy, math, os
from pathlib import Path
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Quaternion, Vector
D = Path(os.environ['P3_SCRATCH'])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(D/'untextured.glb'))
o=next(o for o in bpy.context.selected_objects if o.type=='MESH')
bpy.context.view_layer.objects.active=o
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
scale=1.70/o.dimensions.z
for v in o.data.vertices:
    v.co.z+=.951981008
    v.co*=scale
tris=np.array([p.vertices[:] for p in o.data.polygons])
edges=np.array([e.vertices[:] for e in o.data.edges])
vertices=np.array([v.co[:] for v in o.data.vertices])
def ray_pairs(v):
    tree=BVHTree.FromPolygons(v.tolist(),tris.tolist(),all_triangles=True)
    pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not np.intersect1d(tris[i],tris[j]).size]
    if pairs:
        rest_heights=vertices[tris[np.array(pairs).ravel()],2].mean(axis=1)
        print('Crossing triangle rest heights',np.round([rest_heights.min(),rest_heights.max()],3))
    return len(pairs)
def metrics(v):
    e=np.linalg.norm(v[edges[:,1]]-v[edges[:,0]],axis=1)
    a=np.linalg.norm(np.cross(v[tris[:,1]]-v[tris[:,0]],v[tris[:,2]]-v[tris[:,0]]),axis=1)
    return e,a
print('REST BVH pairs',ray_pairs(vertices))
# Single shin rotating around a transverse axis. Identity transform on all other mass.
arm=bpy.data.armatures.new('Disposable hinge')
rig=bpy.data.objects.new('Disposable hinge',arm)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for name,head,tail in [('Fixed',(.165,0,.55),(.165,0,.30)),('Shin',(.165,0,.30),(.165,0,.08))]:
    b=arm.edit_bones.new(name)
    b.head,b.tail=head,tail
    if name=='Shin':
        b.parent=arm.edit_bones['Fixed']
bpy.ops.object.mode_set(mode='OBJECT')
fixed=o.vertex_groups.new(name='Fixed')
shin=o.vertex_groups.new(name='Shin')
for v in o.data.vertices:
    x,y,z=v.co
    t=min(1.,max(0.,(.37-z)/.14)) if x>0 else 0.
    w=t*t*(3-2*t)
    if w>0: shin.add([v.index],w,'REPLACE')
    if w<1: fixed.add([v.index],1-w,'REPLACE')
mod=o.modifiers.new('Diagnostic weights','ARMATURE')
mod.object=rig
base_e,base_a=metrics(vertices)
ev=vertices[edges].mean(axis=1)
fv=vertices[tris].mean(axis=1)
band=lambda v:(v[:,0]>0)&(v[:,2]>.23)&(v[:,2]<.37)
pose=rig.pose.bones['Shin']
axis=arm.bones['Shin'].matrix_local.to_3x3().inverted() @ Vector((1,0,0))
for degrees in (0,45,90):
    pose.rotation_mode='QUATERNION'
    pose.rotation_quaternion=Quaternion(axis,math.radians(degrees))
    for preserve in (False,True):
        mod.use_deform_preserve_volume=preserve
        bpy.context.view_layer.update()
        evobj=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        coords=np.array([v.co[:] for v in evobj.data.vertices])
        e,a=metrics(coords)
        er=(e/base_e)[band(ev)]
        ar=(a/base_a)[band(fv)]
        print('HINGE',degrees,preserve,'band edge ratio p1,p99,max',np.round(np.percentile(er,[1,99,100]),3),'area ratio p1,min',np.round(np.percentile(ar,[1,0]),3),'crossings',ray_pairs(coords),'max rest drift',np.linalg.norm(coords-vertices,axis=1).max())
