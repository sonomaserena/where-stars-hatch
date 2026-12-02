"""Disposable native linear-skinning arm, matched weight fields, fixed spherical prop."""
import os
from pathlib import Path
import bpy
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve
from mathutils import Vector, Quaternion
from mathutils.bvhtree import BVHTree

out=Path(os.environ['P3_PRIVATE_OUTPUT'])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path(os.environ['P3_SCRATCH'])/'untextured.glb'))
body=next(o for o in bpy.context.selected_objects if o.type=='MESH')
bpy.context.view_layer.objects.active=body
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
scale=1.7/body.dimensions.z
for v in body.data.vertices:
    v.co.z+=.951981008
    v.co*=scale
v=np.array([p.co[:] for p in body.data.vertices])
t=np.array([p.vertices[:] for p in body.data.polygons])
e=np.array([edge.vertices[:] for edge in body.data.edges])
x,y,z=v.T
shoulder=np.array([.21,.025,.91])
elbow=np.array([.315,.006,.80])
wrist=np.array([.41,-.015,.685])
axis=(wrist-shoulder)/np.linalg.norm(wrist-shoulder)
forward_axis=np.cross(axis,[0,-1,0])
forward_axis/=np.linalg.norm(forward_axis)
along=(v-elbow)@axis
size=len(v)
i,j=e.T
length=np.linalg.norm(v[i]-v[j],axis=1)
g=coo_matrix((1/length,(i,j)),shape=(size,size)).tocsr()
g=g+g.T
lap=diags(np.asarray(g.sum(axis=1)).ravel())-g
low=np.where(z<.79)[0]
_,labels=connected_components(g[low][:,low],directed=False)
arm_low=np.zeros(size,bool)
arm_low[low]=labels==labels[np.argmax(x[low])]
assert x[arm_low].min()>.15
def skin_field(broad):
    # Dirichlet seeds respect the rest air gap. Diffuse across surface edges only.
    distal=arm_low & (z<(.73 if broad else .77))
    trunk=((z < (.765 if broad else .79)) & ~arm_low) | (x < (.12 if broad else .17)) | (z > (1.065 if broad else 1.00))
    unknown=~(distal|trunk)
    blend=np.zeros(size)
    blend[distal]=1
    blend[unknown]=spsolve(lap[unknown][:,unknown].tocsc(),-lap[unknown][:,distal].sum(1).A1)
    arm=np.clip(blend,0,1)
    width=.26 if broad else .12
    h=np.clip(.5+along/width,0,1)
    if not broad: h=h*h*(3-2*h)
    return np.stack((1-arm,arm*(1-h),arm*h),axis=1)
armature=bpy.data.armatures.new('Disposable arm')
rig=bpy.data.objects.new('Disposable arm',armature)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for name,head,tail,parent in [('Body',[0,0,.7],[0,0,.95],None),('Upper',shoulder,elbow,'Body'),('Fore',elbow,wrist,'Upper')]:
    bone=armature.edit_bones.new(name)
    bone.head,bone.tail=head,tail
    if parent: bone.parent=armature.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
groups=[body.vertex_groups.new(name=n) for n in ('Body','Upper','Fore')]
modifier=body.modifiers.new('Private linear arm','ARMATURE')
modifier.object=rig
def rotate(name,world_axis,angle):
    bone=rig.pose.bones[name]
    bone.rotation_quaternion=Quaternion(bone.bone.matrix_local.to_3x3().inverted()@Vector(world_axis),np.deg2rad(angle))
def inspect(pts):
    tree=BVHTree.FromPolygons(pts.tolist(),t.tolist(),all_triangles=True)
    pairs=[(a,b) for a,b in tree.overlap(tree) if a<b and not np.intersect1d(t[a],t[b]).size]
    return tree,pairs
def areas(p):
    return np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1)
rest_areas=areas(v)
# A stationary 13 cm ball, in front of the right side of the rendered image.
center=np.array([.31,-.34,.89])
radius=.065
mask_hand=(along[t].mean(1)>.115)&(x[t].mean(1)>.31)&(z[t].mean(1)<.79)&(z[t].mean(1)>.53)
for broad in (False,True):
    field=skin_field(broad)
    for index,row in enumerate(field):
        for group,weight in zip(groups,row):
            group.add([index],float(weight),'REPLACE')
    for name,sh,el in [('rest',0,0),('elbow45',0,45),('elbow85',0,85),('lift35',35,0),('lift65',65,0),('reach',25,65)]:
        rotate('Upper',forward_axis if name=='reach' else (0,-1,0),sh)
        rotate('Fore',forward_axis,el)
        bpy.context.view_layer.update()
        obj=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
        pts=np.array([p.co[:] for p in obj.data.vertices])
        tree,pairs=inspect(pts)
        near,norm,idx,dist=tree.find_nearest(center)
        hand_tree=BVHTree.FromPolygons(pts.tolist(),t[mask_hand].tolist(),all_triangles=True)
        hand_gap=1000*(hand_tree.find_nearest(center)[3]-radius)
        # Negative gap means the surface enters the sphere.
        remaining=BVHTree.FromPolygons(pts.tolist(),t[~mask_hand].tolist(),all_triangles=True)
        other_gap=1000*(remaining.find_nearest(center)[3]-radius)
        ratios=np.linalg.norm(pts[i]-pts[j],axis=1)/length
        ar=areas(pts)/rest_areas
        pivot=shoulder if name.startswith('lift') else elbow
        local_e=np.linalg.norm(v[e].mean(1)-pivot,axis=1)<.145
        local_t=np.linalg.norm(v[t].mean(1)-pivot,axis=1)<.145
        print('ARM',broad,name,'pairs',len(pairs),'p99edge/p1area',np.round([np.percentile(ratios[local_e],99),np.percentile(ar[local_t],1)],3),'hand/other ball gaps mm',np.round([hand_gap,other_gap],1),'head drift mm',1000*np.linalg.norm((pts-v)[z>1.13],axis=1).max())
        np.save(out/f'arm-{int(broad)}-{name}.npy',pts.astype('float32'))
np.save(out/'arm-faces.npy',t)
# Hold the forearm at 65 degrees and fit only shoulder pitch to the stationary sphere.
def reach_at(pitch):
    rotate('Upper',forward_axis,pitch)
    rotate('Fore',forward_axis,65)
    bpy.context.view_layer.update()
    mesh=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    pts=np.array([p.co[:] for p in mesh.vertices])
    hand=BVHTree.FromPolygons(pts.tolist(),t[mask_hand].tolist(),all_triangles=True)
    return pts,hand.find_nearest(center)[3]-radius
lo,hi=0.,25.
assert reach_at(lo)[1]>0 and reach_at(hi)[1]<0
for _ in range(15):
    mid=(lo+hi)/2
    if reach_at(mid)[1]>0: lo=mid
    else: hi=mid
for pitch in np.linspace(0,lo,9):
    pts,gap=reach_at(pitch)
    _,pairs=inspect(pts)
    remaining=BVHTree.FromPolygons(pts.tolist(),t[~mask_hand].tolist(),all_triangles=True)
    print('CONTACT pitch/gap_mm/other_gap_mm/body_pairs',pitch,gap*1000,
          (remaining.find_nearest(center)[3]-radius)*1000,len(pairs))
np.save(out/'arm-1-fitted.npy',pts.astype('float32'))
