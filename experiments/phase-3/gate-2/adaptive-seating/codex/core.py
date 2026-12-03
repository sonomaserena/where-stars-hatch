"""Author a continuous private transition clip on the accepted, unmodified character geometry."""
from pathlib import Path
import math, os, json
import bpy
import numpy as np
from mathutils import Vector, Quaternion

out=Path(os.environ['P3_OUTPUT'])
from config import HEIGHT as height, FRONT, BACK
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
keys=body.data.shape_keys
# Retain the accepted file externally. The private derivative carries just the experimental clip.
for obj in (rig,keys): obj.animation_data_clear()
chair=bpy.data.collections['Contact fixture | chair']
for o in chair.objects:
    o.animation_data_clear()
    o.hide_viewport=o.hide_render=False
    if o.name.startswith('Chair leg'):
        o.scale.z=(o.dimensions.z+height-.25)/o.dimensions.z
        o.location.z+=(height-.25)/2
    else:
        o.location.z+=height-.25
# Change the lip position and rear independently, preserving the rolled front profile.
for obj in chair.objects:
    if obj.name=='Seat cushion':
        for vertex in obj.data.vertices:
            vertex.co.y+=(BACK-.53 if vertex.co.y>.4 else FRONT-.25)
    else:
        obj.location.y+=(BACK-.53 if obj.location.y>.4 else FRONT-.25)
for m in list(scene.timeline_markers): scene.timeline_markers.remove(m)
for f,label in [(1,'Approach | three backsteps'),(61,'Sit'),(97,'Seated idle'),(145,'Stand'),(181,'Walk away')]:
    scene.timeline_markers.new(label,frame=f)
scene.frame_start,scene.frame_end=1,241
scene.render.fps=24
pi=math.pi
def ease(t):
    t=max(0,min(1,t))
    return t*t*t*(10+t*(-15+6*t))
def q(axis,deg): return Quaternion(Vector(axis),math.radians(deg))
def orient(name,rotation):
    basis=rig.data.bones[name].matrix_local.to_quaternion()
    rig.pose.bones[name].rotation_quaternion=basis.inverted()@rotation@basis
def root(x,y,z):
    rig.pose.bones['Root'].location=rig.data.bones['Root'].matrix_local.to_3x3().inverted()@Vector((x,y,z))
def leg(side,h,k,roll=0):
    orient('Thigh.'+side,q((0,1,0),roll)@q((1,0,0),h))
    orient('Shin.'+side,q((1,0,0),k))
    orient('Foot.'+side,q((1,0,0),-h-k)@q((0,1,0),-roll))
    keys.key_blocks['Knee volume.'+side].value=np.clip((k-45)/45,0,1)
def arms(side,abduct,swing,flex):
    sign=1 if side=='L' else -1
    axis=np.array([sign*.20,-.04,-.225])
    hinge=np.cross(axis,[0,-1,0])
    orient('UpperArm.'+side,q((0,-sign,0),abduct)@q(hinge,swing))
    orient('Forearm.'+side,q(hinge,flex))
def seated(u,hmax,kmax,breath=0,gaze=0,anticipate=0):
    h,k=-hmax*u,kmax*u
    hr,kr=np.deg2rad([h,k])
    root(0,-.245*math.sin(hr)-.18*math.sin(hr+kr),.245*(math.cos(hr)-1)+.18*(math.cos(hr+kr)-1))
    for n,side in enumerate(('L','R')):
        leg(side,h,k)
        arms(side,(4+2*n)*u,(21-3*n)*u+anticipate*5,(18+4*n)*u+breath*.65)
    orient('Spine',q((1,0,0),-8*u+breath*1.15+anticipate*31)@q((0,1,0),1.8*u))
    orient('Head',q((1,0,0),5*u-anticipate*9-breath*.55)@q((0,0,1),gaze*3+u*2.5))
    keys.key_blocks['Seat compression'].value=ease((u-.80)/.20)*min(1,max(.30,1-(height-.25)*8))
def reset():
    for p in rig.pose.bones:
        p.location=(0,0,0); p.rotation_quaternion=(1,0,0,0)
    for k in list(keys.key_blocks)[1:]: k.value=0
def points():
    bpy.context.view_layer.update()
    data=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    a=np.empty(len(data.vertices)*3,'f');data.vertices.foreach_get('co',a);return a.reshape(-1,3)
