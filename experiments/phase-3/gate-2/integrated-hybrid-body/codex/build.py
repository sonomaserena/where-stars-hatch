"""Build a private editable Meshy-derived Blender master. See the experiment report."""
import math
import os
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector, Quaternion
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve

out = Path(os.environ['P3_PRIVATE_OUTPUT'])
src = Path(os.environ['P3_SCRATCH'])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
bpy.ops.import_scene.gltf(filepath=str(src / 'textured.glb'))
body = next(o for o in bpy.context.selected_objects if o.type == 'MESH')
body.name = 'Felt doll | original textured surface'
bpy.context.view_layer.objects.active = body
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
scale = 1.70 / body.dimensions.z
for vert in body.data.vertices:
    vert.co.z += .951981008
    vert.co *= scale
raw = np.array([p.co[:] for p in body.data.vertices])
v, index = np.unique(raw,axis=0,return_inverse=True)
tri = index[np.array([p.vertices[:] for p in body.data.polygons])]
edges = np.unique(np.sort(tri[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1),axis=0)
x,y,z = v.T
n=len(v)
i,j=edges.T
g=coo_matrix((1/np.linalg.norm(v[i]-v[j],axis=1),(i,j)),shape=(n,n)).tocsr()
g=g+g.T
lap=diags(np.asarray(g.sum(axis=1)).ravel())-g

def ramp(u):
    u=np.clip(u,0,1)
    return u*u*(3-2*u)

def surface_field(on,off):
    assert not np.any(on & off)
    free=~(on|off)
    w=on.astype(float)
    w[free]=spsolve(lap[free][:,free].tocsc(),-lap[free][:,on].sum(1).A1)
    return np.clip(w,0,1)

arm=bpy.data.armatures.new('Felt doll skeleton')
rig=bpy.data.objects.new('Felt doll | Pose rig',arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.show_in_front=True
arm.display_type='STICK'
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,head,tail,parent=None):
    b=arm.edit_bones.new(name)
    b.head,b.tail=head,tail
    if parent: b.parent=arm.edit_bones[parent]
bone('Root',(0,0,0),(0,0,.16))
arm.edit_bones['Root'].use_deform=False
bone('Pelvis',(0,0,.52),(0,0,.69),'Root')
bone('Spine',(0,0,.69),(0,0,1.04),'Pelvis')
bone('Head',(0,0,1.07),(0,0,1.55),'Spine')
side_data={}
for side,s in [('L',1),('R',-1)]:
    sh=np.array([s*.21,.025,.91])
    el=np.array([s*.315,.006,.80])
    wr=np.array([s*.41,-.015,.685])
    axis=(wr-sh)/np.linalg.norm(wr-sh)
    flex=np.cross(axis,[0,-1,0])
    flex/=np.linalg.norm(flex)
    side_data[side]=(s,sh,el,axis,flex)
    for name,a,b,parent in [('UpperArm',sh,el,'Spine'),('Forearm',el,wr,'UpperArm.'+side),
        ('Hand',wr,wr+.10*axis,'Forearm.'+side),('Thigh',(s*.165,0,.545),(s*.165,0,.30),'Pelvis'),
        ('Shin',(s*.165,0,.30),(s*.165,0,.12),'Thigh.'+side),('Foot',(s*.165,0,.12),(s*.17,-.15,.065),'Shin.'+side)]:
        bone(name+'.'+side,a,b,parent)
bpy.ops.object.mode_set(mode='OBJECT')
body.parent=rig
mod=body.modifiers.new('Linear skin','ARMATURE')
mod.object=rig
weights={}
low=np.flatnonzero(z<.79)
_,labels=connected_components(g[low][:,low],directed=False)
free_trunk=np.ones(n)
for side,(s,sh,el,axis,flex) in side_data.items():
    sx=s*x
    hand_side=np.zeros(n,dtype=bool)
    hand_side[low]=labels==labels[np.argmax(sx[low])]
    armw=surface_field(hand_side & (z<.73),((z<.765)&~hand_side)|(sx<.12)|(z>1.065))
    along=(v-el)@axis
    fore=np.clip(.5+along/.26,0,1)
    hand=ramp((along-.145)/.085)
    weights['UpperArm.'+side]=armw*(1-fore)
    weights['Forearm.'+side]=armw*fore*(1-hand)
    weights['Hand.'+side]=armw*fore*hand
    # On the connected hip, solve the transition along the surface. Keep fingers and belly separate.
    # Give the medial pelvis a shared bilateral field. The two hips can flex
    # together without pinching a near-rigid midline between them.
    hip_half=.18+.035*np.clip((.04-y)/.20,0,1)
    h=np.clip((.545+hip_half-z)/(2*hip_half),0,1)
    ease=.15
    total_leg=np.where(h<ease,h*h/(2*ease),np.where(h>1-ease,1-ease-(1-h)**2/(2*ease),h-ease/2))/(1-ease)
    split_width=.008+.115*ramp((z-.39)/.23)
    side_share=ramp(.5+sx/(2*split_width))
    arm_labels=[labels[np.argmax(x[low])],labels[np.argmin(x[low])]]
    total_leg[low[np.isin(labels,arm_labels)]]=0
    legw=total_leg*side_share
    free_trunk-=armw+legw
    half=.135+.035*np.clip((y+.08)/.16,0,1)
    q=np.clip((.30+half-z)/(2*half),0,1)
    ease=.15
    knee=np.where(q<ease,q*q/(2*ease),np.where(q>1-ease,1-ease-(1-q)**2/(2*ease),q-ease/2))/(1-ease)
    foot=ramp((.18-z)/.095)
    weights['Thigh.'+side]=legw*(1-knee)
    weights['Shin.'+side]=legw*knee*(1-foot)
    weights['Foot.'+side]=legw*knee*foot
free_trunk=np.maximum(free_trunk,0)
spine=ramp((z-.59)/.28)
head=ramp((z-1.035)/.11)
weights.update(Pelvis=free_trunk*(1-spine),Spine=free_trunk*spine*(1-head),Head=free_trunk*spine*head)
names=list(weights)
W=np.column_stack(list(weights.values()))
# Match four-influence portable evaluation in the editable source.
ordered=np.argsort(W,axis=1)
np.put_along_axis(W,ordered[:,:-4],0,axis=1)
W[W<.0001]=0
W/=W.sum(1)[:,None]
assert np.isfinite(W).all()
for col,name in enumerate(names):
    grp=body.vertex_groups.new(name=name)
    w=W[index,col]
    for vi in np.flatnonzero(w): grp.add([int(vi)],float(w[vi]),'REPLACE')

# Transfer the reversible knee-volume experiment to one editable shape on each leg.
# Only the knee blend contributes. Identity elsewhere; no geometry or UVs replaced.
body.shape_key_add(name='Basis')
for side,(s,*_) in side_data.items():
    w=W[:,names.index('Shin.'+side)]+W[:,names.index('Foot.'+side)]
    pivot=np.array([s*.165,0,.30])
    local=v-pivot
    rad=math.pi/2
    # Normalized dual-quaternion rotation for a single common pivot.
    target=2*np.arctan2(w*math.sin(rad/2),1-w+w*math.cos(rad/2))
    scale2=(1-w)**2+w*w
    a=(np.cos(target)*(1-w)+np.sin(target)*w)/scale2
    b=(np.sin(target)*(1-w)-np.cos(target)*w)/scale2
    delta=np.zeros_like(v)
    delta[:,1]=(a-1)*local[:,1]-b*local[:,2]
    delta[:,2]=b*local[:,1]+(a-1)*local[:,2]
    key=body.shape_key_add(name='Knee volume.'+side)
    key.data.foreach_set('co',(v+delta)[index].astype('float32').ravel())

rig.animation_data_create()
keys=body.data.shape_keys
keys.animation_data_create()
X=(1,0,0)
def quat(axis,degrees):
    return Quaternion(Vector(axis),math.radians(degrees))
def orient(name,q):
    p=rig.pose.bones[name]
    basis=p.bone.matrix_local.to_quaternion()
    p.rotation_quaternion=basis.inverted()@q@basis
def root_location(dy,dz,dx=0):
    p=rig.pose.bones['Root']
    p.location=p.bone.matrix_local.to_3x3().inverted()@Vector((dx,dy,dz))
def leg(side,hip,knee,ankle=None):
    orient('Thigh.'+side,quat(X,hip))
    orient('Shin.'+side,quat(X,knee))
    orient('Foot.'+side,quat(X,-hip-knee if ankle is None else ankle))
    keys.key_blocks['Knee volume.'+side].value=np.clip((knee-45)/45,0,1)
def legs_for_step(t,side,root_y,root_z):
    # Root travels 0.32 m. Each foot has a planted half-cycle and a swing half-cycle.
    first=side=='R'
    u=np.clip(2*t if first else 2*t-1,0,1)
    initial=.08 if first else -.08
    foot_y=initial-.32*ramp(u)
    foot_z=.12+.045*math.sin(math.pi*u)**2
    dy=foot_y-root_y
    down=.545+root_z-foot_z
    l1,l2=.245,.18
    k=math.acos(np.clip((dy*dy+down*down-l1*l1-l2*l2)/(2*l1*l2),-1,1))
    h=math.atan2(dy,down)-math.atan2(l2*math.sin(k),l1+l2*math.cos(k))
    leg(side,math.degrees(h),math.degrees(k))
def pose_at(clip,t):
    for p in rig.pose.bones:
        p.rotation_quaternion=(1,0,0,0)
        p.location=(0,0,0)
    for key in list(keys.key_blocks)[1:]: key.value=0
    phase=2*math.pi*t
    if clip=='Idle':
        orient('Spine',quat(X,1.3*math.sin(phase)))
        orient('Head',quat((0,1,0),1.7*math.sin(phase)))
    if clip=='Walk':
        dy=-.32*t
        dz=-.023-.009*math.cos(2*phase)
        root_location(dy,dz)
        orient('Spine',quat((0,0,1),3*math.sin(phase))@quat((0,1,0),2.2*math.sin(phase)))
        for side,(s,sh,el,axis,flex) in side_data.items():
            legs_for_step(t,side,dy,dz)
            orient('UpperArm.'+side,quat(flex,-s*17*math.cos(phase)))
            orient('Forearm.'+side,quat(flex,12-7*s*math.cos(phase)))
    if clip=='Greeting':
        env=float(ramp(min(1,t/.25,(1-t)/.25)))
        s,sh,el,axis,flex=side_data['L']
        orient('UpperArm.L',quat((0,-1,0),80*env)@quat(flex,12*env))
        orient('Forearm.L',quat((0,-1,0),(34+13*math.sin(phase*3))*env)@quat(flex,24*env))
        orient('Hand.L',quat((0,-1,0),14*math.sin(phase*3)*env))
        orient('Head',quat((0,1,0),-4*env))
    if clip=='Sit':
        u=float(ramp(min(1,t/.78)))
        if 'Seat compression' in keys.key_blocks:
            keys.key_blocks['Seat compression'].value=float(ramp((u-.82)/.18))
        h,k=-74*u,79*u
        hr,kr=math.radians(h),math.radians(k)
        # Compensate the rotated chain to keep both ankle targets fixed in world space.
        root_location(-.245*math.sin(hr)-.18*math.sin(hr+kr),
                      .245*(math.cos(hr)-1)+.18*(math.cos(hr+kr)-1))
        for side,(s,sh,el,axis,flex) in side_data.items():
            leg(side,h,k)
            orient('UpperArm.'+side,quat((0,-s,0),12*u)@quat(flex,24*u))
            orient('Forearm.'+side,quat(flex,39*u))
        orient('Spine',quat(X,-7*u))
        orient('Head',quat(X,4*u))
# A localized rest-space shape gently spreads contact on the 0.25 m cushion.
# Evaluate the terminal pose first, then invert its weighted skeletal rotation.
pose_at('Sit',1.)
bpy.context.view_layer.update()
deformed=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
terminal=np.array([vert.co[:] for vert in deformed.data.vertices])
_,first=np.unique(index,return_index=True)
p=terminal[first]
lip=ramp((p[:,1]-.197)/.053)
support=.94*lip*np.maximum(0,.250-p[:,2])*(v[:,2]>.38)*(v[:,2]<.64)
support*=ramp((v[:,1]-.03)/.08)*ramp((.33-abs(v[:,0]))/.07)
world_delta=np.zeros_like(v)
world_delta[:,2]=support
linear=np.stack([np.array(rig.pose.bones[name].matrix @ arm.bones[name].matrix_local.inverted())[:3,:3] for name in names])
skin_matrix=np.einsum('nb,bij->nij',W,linear)
seat_delta=np.linalg.solve(skin_matrix,world_delta[:,:,None])[:,:,0]
seat_key=body.shape_key_add(name='Seat compression')
seat_key.data.foreach_set('co',(v+seat_delta)[index].astype('float32').ravel())
print('SEAT SHAPE active/max mm',np.count_nonzero(support>1e-6),1000*support.max())
clips={'Idle':49,'Walk':33,'Greeting':49,'Sit':37}
def stash(data,action,name):
    data.action=None
    track=data.nla_tracks.new()
    track.name=name
    track.strips.new(action.name,1,action)
    track.mute=True
for clip,end in clips.items():
    skeleton_action=bpy.data.actions.new(clip+' | skeleton')
    morph_action=bpy.data.actions.new(clip+' | knee shapes')
    rig.animation_data.action=skeleton_action
    keys.animation_data.action=morph_action
    for f in range(1,end+1):
        pose_at(clip,(f-1)/(end-1))
        for p in rig.pose.bones:
            p.keyframe_insert(data_path='rotation_quaternion',frame=f,group=p.name)
        rig.pose.bones['Root'].keyframe_insert(data_path='location',frame=f,group='Root')
        for key in list(keys.key_blocks)[1:]: key.keyframe_insert(data_path='value',frame=f)
    for action in [skeleton_action,morph_action]:
        for fc in action.fcurves:
            for k in fc.keyframe_points: k.interpolation='LINEAR'
    stash(rig.animation_data,skeleton_action,clip)
    stash(keys.animation_data,morph_action,clip)
scene.frame_start,scene.frame_end=1,49
def activate(name):
    for obj in [rig,keys]:
        for track in obj.animation_data.nla_tracks: track.mute=track.name!=name
    scene.frame_set(1)
activate('Idle')
# Pack embedded maps and retain named action pairs for straightforward edit/recovery.
bpy.ops.file.pack_all()
rig['Clips']='Idle, Walk, Greeting, Sit. Solo matching NLA tracks on rig and body shape keys.'
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
body.select_set(True)
bpy.context.view_layer.objects.active=rig
# NLA export discovers muted tracks too. Verify names and playback separately.
bpy.ops.export_scene.gltf(filepath=str(out/'hybrid-body.glb'),use_selection=True,
    export_format='GLB',export_animation_mode='NLA_TRACKS',export_force_sampling=True,
    export_morph=True,export_morph_normal=False,export_skins=True,export_rest_position_armature=True)
# Blender master opens in the neutral pose. Chair will be added after fitting and is excluded from GLB.
activate('Idle')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'hybrid-body.blend'))
print('BUILT',n,len(raw),len(tri),len(arm.bones),np.max((W>0).sum(1)))
