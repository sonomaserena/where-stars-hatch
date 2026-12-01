"""Open appearance master, soften nasal projection, bind, author clips and facial poses."""
from pathlib import Path
import bpy,math
from math import sin,cos,pi,exp
from mathutils import Vector,Quaternion
D=Path(__file__).resolve().parents[1]
S=bpy.context.scene
S.render.fps=24
bpy.context.preferences.filepaths.save_version=0
chars=[o for o in S.objects if 'bind' in o]
# Local correction acts on carved nose and matching nostril creases only.
for o in chars:
    if o.name.startswith(('Face •','Nostril')):
        for v in o.data.vertices:
            x,y,z=v.co
            if y<-.21:v.co.y+=.074*exp(-(x/.073)**2-((z-1.486)/.055)**2)
for o in chars:
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# Facial shapes on matching surfaces carry separate editable morph channels in glTF.
morphs=[]
for o in chars:
    if not o.name.startswith(('Face •','Brush brow','Upper lip','Lower lip','Smile crease','Ochre freckle')):continue
    o.shape_key_add(name='Basis');key=o.shape_key_add(name='Greet')
    for pt in key.data:
        x,y,z=pt.co
        if y>=0:continue
        if o.name.startswith('Brush brow'):
            pt.co.z+=(.024 if x<0 else .014)*exp(-((abs(x)-.118)/.10)**2)
        else:
            w=exp(-((abs(x)-.093)/.076)**2-((z-1.39)/.056)**2)
            pt.co.x+=(1 if x>0 else -1)*.017*w;pt.co.z+=.026*w
            pt.co.y-=.012*exp(-((abs(x)-.18)/.08)**2-((z-1.47)/.048)**2)
    morphs.append(o)
ad=bpy.data.armatures.new('Vesper skeleton');rig=bpy.data.objects.new('Vesper • rig',ad);S.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
def bone(name,head,tail,parent=None):
    b=ad.edit_bones.new(name);b.head=head;b.tail=tail
    if parent:b.parent=ad.edit_bones[parent]
bone('Pelvis',(0,0,.54),(0,0,.73));bone('Spine',(0,0,.73),(0,0,1.25),'Pelvis');bone('Head',(0,0,1.25),(0,0,1.86),'Spine')
for s,side in [(-1,'R'),(1,'L')]:
    sh=(s*.255,0,1.17);el=(s*.463,0,.987);wr=(s*.59,0,.81)
    bone('Upper.'+side,sh,el,'Spine');bone('Forearm.'+side,el,wr,'Upper.'+side);bone('Hand.'+side,wr,(s*.70,-.012,.65),'Forearm.'+side)
    hip=(s*.127,0,.59);kn=(s*.146,-.009,.39);ank=(s*.154,0,.21)
    bone('Thigh.'+side,hip,kn,'Pelvis');bone('Shin.'+side,kn,ank,'Thigh.'+side);bone('Foot.'+side,ank,(s*.154,-.153,.06),'Shin.'+side)
bpy.ops.object.mode_set(mode='OBJECT')
def ramp(t):
    t=max(0,min(1,t));return t*t*(3-2*t)
for o in chars:
    tag=o['bind'];side='R' if sum(v.co.x for v in o.data.vertices)<0 else 'L'
    groups={}
    def weight(name,idx,value):
        if value<.00001:return
        if name not in groups:groups[name]=o.vertex_groups.new(name=name)
        groups[name].add([idx],value,'REPLACE')
    if tag in ['Sweater','Pants']:
        for v in o.data.vertices:
            x,y,z=v.co;side='R' if x<0 else 'L';x=abs(x)
            if tag=='Sweater':
                # Sleeve centerline, with broad support across the gusset.
                arm=ramp((x-.217)/.14)*ramp((z-.68)/.14)
                fore=arm*ramp(((x-.463)*.62-(z-.987)*.78+.075)/.15)
                names=['Spine','Upper.'+side,'Forearm.'+side];ws=[1-arm,arm-fore,fore]
            else:
                leg=ramp((.63-z)/.16);shin=leg*ramp((.458-z)/.136)
                names=['Pelvis','Thigh.'+side,'Shin.'+side];ws=[1-leg,leg-shin,shin]
            for name,w in zip(names,ws):weight(name,v.index,w)
    else:
        g=o.vertex_groups.new(name=tag);g.add(list(range(len(o.data.vertices))),1,'REPLACE')
    o.parent=rig;mod=o.modifiers.new('Vesper binding','ARMATURE');mod.object=rig
def rot(name,axis,deg,frame):
    p=rig.pose.bones[name];basis=p.bone.matrix_local.to_quaternion()
    p.rotation_quaternion=basis.inverted()@Quaternion(Vector(axis),math.radians(deg))@basis
    p.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=name)
def move(x,z,frame):
    p=rig.pose.bones['Pelvis'];p.location=p.bone.matrix_local.to_quaternion().inverted()@Vector((x,0,z))
    p.keyframe_insert(data_path='location',frame=frame,group='Pelvis')
def stash(id,name,action):
    a=id.animation_data;action.use_fake_user=True
    t=a.nla_tracks.new();t.name=name;t.strips.new(name,1,action);t.mute=True;a.action=None
def pose_defaults():
    for p in rig.pose.bones:p.rotation_quaternion=Quaternion();p.location=(0,0,0)
X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
for clip,end in [('Idle',49),('Greeting',65),('Walk',33)]:
    rig.animation_data_create();act=bpy.data.actions.new(clip+' • body');rig.animation_data.action=act
    pose_defaults()
    frames={'Idle':[1,13,25,37,49],'Greeting':[1,7,13,21,28,35,42,49,57,65],'Walk':[1,5,9,13,17,21,25,29,33]}[clip]
    for i,frame in enumerate(frames):
        phase=(frame-1)/(end-1)*2*pi
        angles={b.name:(Y,0) for b in ad.bones}
        if clip=='Idle':
            move(.012*sin(phase),.004*(1-cos(phase)),frame)
            angles.update({'Spine':(Y,1.9*sin(phase)),'Head':(Z,3*sin(phase)),'Upper.R':(X,2*sin(phase))})
        elif clip=='Greeting':
            lift=[0,-7,14,56,64,60,64,54,17,0][i]
            bend=[0,4,24,56,65,43,66,53,18,0][i]
            wrist=[0,0,-3,3,14,-16,14,0,-3,0][i]
            turn=[0,-8,-12,-10,-7,-6,-7,-6,-3,0][i]
            angles.update({'Upper.R':(Y,lift),'Forearm.R':(Y,bend),'Hand.R':(Y,wrist),'Head':(Z,turn),'Spine':(Y,-lift*.044),'Upper.L':(X,-lift*.09)})
            move(.018*lift/64,-.006*(1-cos(phase)),frame)
        else:
            move(.018*sin(phase),-.008*(1-cos(2*phase)),frame)
            for sign,side in [(1,'R'),(-1,'L')]:
                ph=phase+(0 if sign==1 else pi);th=-23*cos(ph);knee=6+24*max(0,-sin(ph))
                angles.update({'Thigh.'+side:(X,th),'Shin.'+side:(X,knee),'Foot.'+side:(X,-th-knee+7*cos(ph)),'Upper.'+side:(X,16*cos(ph)),'Forearm.'+side:(X,-5-5*cos(ph))})
            angles['Spine']=(Z,3*cos(phase));angles['Head']=(Z,-2*cos(phase))
        for name,(axis,d) in angles.items():rot(name,axis,d,frame)
    for fc in act.fcurves:
        for k in fc.keyframe_points:k.handle_left_type=k.handle_right_type='AUTO_CLAMPED'
    stash(rig,clip,act)
    for o in morphs:
        keys=o.data.shape_keys;keys.animation_data_create();a=bpy.data.actions.new(clip+' • '+o.name);keys.animation_data.action=a
        for f,value in ([(1,0),(7,.22),(16,.88),(24,1),(49,.92),(57,.47),(65,0)] if clip=='Greeting' else [(1,0),(end,0)]):
            k=keys.key_blocks['Greet'];k.value=value;k.keyframe_insert(data_path='value',frame=f)
        stash(keys,clip,a);keys.key_blocks['Greet'].value=0
pose_defaults()
# Tracks start muted except Idle. Recovery/export scripts use their names.
for id in [rig]+[o.data.shape_keys for o in morphs]:
    for t in id.animation_data.nla_tracks:t.mute=t.name!='Idle'
S.frame_end=65;S.frame_set(1)
rig.show_in_front=True
for o in S.objects:o.select_set(False)
rig.select_set(True);bpy.context.view_layer.objects.active=rig
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Vesper.blend'),compress=True)
