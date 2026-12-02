"""Author a continuous private transition clip on the accepted, unmodified character geometry."""
from pathlib import Path
import math, os, json
import bpy
import numpy as np
from mathutils import Vector, Quaternion

out=Path(os.environ['P3_OUTPUT'])
height=float(os.environ['P3_HEIGHT'])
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
def walk(t,arrival):
    # Both feet begin and end under the hips; fixed world targets through each stance.
    step=min(2,int(3*t)); phase=3*t-step
    direction=1 if arrival else -1
    origin=-.32 if arrival else 0
    feet=np.array([origin,origin],dtype=float)
    moves=[(0,.16),(1,.32),(0,.16)]
    for n,(foot,distance) in enumerate(moves):
        u=ease((phase-.22)/.56) if n==step else float(n<step)
        feet[foot]+=direction*distance*u
    active=moves[step][0]; support=1-active
    sway=(1 if support==0 else -1)*.105*ease(phase/.22)*ease((1-phase)/.22)
    lift=.043*math.sin(pi*ease((phase-.22)/.56))**1.5
    dy=np.mean(feet); dz=-.037*ease(t/.10)*ease((1-t)/.10)
    root(sway,dy,dz)
    for n,side in enumerate(('L','R')):
        down=.425+dz-(lift if n==active else 0)
        down_local=math.hypot(sway,down)
        offset=feet[n]-dy
        k=math.acos(np.clip((offset**2+down_local**2-.245**2-.18**2)/(2*.245*.18),-1,1))
        h=math.atan2(offset,down_local)-math.atan2(.18*math.sin(k),.245+.18*math.cos(k))
        leg(side,math.degrees(h),math.degrees(k),math.degrees(math.atan2(sway,down)))
        arms(side,0,np.clip((feet[n]-dy)*165,-18,18),6*math.sin(pi*t)**2)
    orient('Spine',q((0,1,0),sway*26))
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
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from contact_geometry import cushion_gap
tri=np.array([p.vertices[:] for p in body.data.polygons])
reset()
def fit(h):
    seated(1,h,h+5)
    return cushion_gap(points(),tri,height)
lo,hi=50.,80.
assert fit(lo)>0 and fit(hi)<0
for _ in range(13):
    mid=(lo+hi)/2
    if fit(mid)>-.00025:lo=mid
    else: hi=mid
hmax=(lo+hi)/2
info={'chair_height':height,'hip':hmax,'knee':hmax+5,'fit_gap_mm':fit(hmax)*1000}
print('FIT',info,flush=True)
name='Chair '+str(round(100*height))+' cm'
for obj in (rig,keys):obj.animation_data_create();obj.animation_data.action=bpy.data.actions.new(name+' | '+obj.name)
for f in range(1,242):
    reset()
    if f<=61:walk((f-1)/60,True)
    elif f<=97:
        t=(f-61)/36; seated(ease(t/.78),hmax,hmax+5,anticipate=ease(t/.44)*ease((1-t)/.24))
    elif f<=145:
        t=(f-97)/48; seated(1,hmax,hmax+5,breath=math.sin(2*pi*t)*math.sin(pi*t)**2,gaze=math.sin(2*pi*t)*math.sin(pi*t)**2)
    elif f<=181:
        t=(f-145)/36
        seated(1-ease((t-.22)/.78),hmax,hmax+5,anticipate=ease(t/.30)*ease((1-t)/.5))
    else:walk((f-181)/60,False)
    for p in rig.pose.bones:p.keyframe_insert(data_path='rotation_quaternion',frame=f,group=p.name)
    rig.pose.bones['Root'].keyframe_insert(data_path='location',frame=f)
    for key in list(keys.key_blocks)[1:]:key.keyframe_insert(data_path='value',frame=f)
for obj in (rig,keys):
    data=obj.animation_data;action=data.action
    for fc in action.fcurves:
        for k in fc.keyframe_points:k.interpolation='LINEAR'
    data.action=None;tr=data.nla_tracks.new();tr.name=name;tr.strips.new(name,1,action)
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True);body.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(out/'sequence.glb'),use_selection=True,export_format='GLB',
    export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_morph=True,export_morph_normal=False,export_skins=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'sequence.blend'))
(out/'fit.json').write_text(json.dumps(info))
