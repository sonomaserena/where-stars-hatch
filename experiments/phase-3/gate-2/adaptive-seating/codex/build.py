"""Bake a chair-relative interaction to ordinary skeletal keys and existing morph channels."""
import sys,os,csv
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from core import *
from config import HEIGHT,FRONT,DEPTH,BACK,OFFSET,YAW,TRAVEL,steps,shift,yaw_matrix
from contact_geometry import cushion_gap
from probe import masks
from arm_fit import first_touch,contact_arm,regions_for_fit
from mathutils.bvhtree import BVHTree

def locomotion(t,arrival):
    feet,lifts,_=steps(t,arrival)
    progress=ease(t)
    yaw=YAW*(1-progress) if arrival else 0.
    center=np.array([OFFSET,-TRAVEL])*(1-progress) if arrival else np.array([0,-TRAVEL*progress])
    center+=yaw_matrix(yaw)@np.array([shift(t),0.])
    orient('Root',q((0,0,1),yaw))
    offsets=[yaw_matrix(-yaw)@(foot-center)-np.array([sign*.165,0.])
             for (foot,_),sign in zip(feet,[1,-1])]
    dz=-.034*ease(t/.17)*ease((1-t)/.17)
    for (dx,dy),lift in zip(offsets,lifts):
        dz=min(dz,math.sqrt(max(.001,.425**2-dx*dx-dy*dy))-.425+lift)
    root(*center,dz)
    for n,side in enumerate(('L','R')):
        dx,dy=offsets[n]
        down=.425+dz-lifts[n]
        d=math.hypot(dx,down)
        knee=math.acos(np.clip((dy*dy+d*d-.245**2-.18**2)/(2*.245*.18),-1,1))
        hip=math.atan2(dy,d)-math.atan2(.18*math.sin(knee),.245+.18*math.cos(knee))
        roll=math.degrees(math.atan2(-dx,down))
        h,k=map(math.degrees,(hip,knee))
        leg(side,h,k,roll)
        orient('Foot.'+side,q((1,0,0),-h-k)@q((0,1,0),-roll)@q((0,0,1),feet[n][1]-yaw))
        arms(side,0,np.clip(dy*140,-18,18),5*math.sin(pi*t)**2)
    orient('Spine',q((0,1,0),shift(t)*24))
    orient('Head',q((0,0,1),-yaw*.22*math.sin(pi*t)))

tri=np.array([p.vertices[:] for p in body.data.polygons])
reset()
def fit(h):
    seated(1,h,h+5)
    return cushion_gap(points(),tri,HEIGHT)
lo,hi=50.,80.
assert fit(lo)>0 and fit(hi)<0
for _ in range(14):
    mid=(lo+hi)/2
    if fit(mid)>-.00025:lo=mid
    else:hi=mid
hip=(lo+hi)/2
info=dict(chair_height=HEIGHT,seat_depth=DEPTH,front=FRONT,back=BACK,hip=hip,knee=hip+5,fit_gap_mm=fit(hip)*1000,start_offset_m=OFFSET,start_yaw_deg=YAW)
regions={side:regions_for_fit(*masks(side),tri) for side in ('L','R')}
def place_hand(side,f,u,pre):
    left=side=='L'
    gain=ease((f-(76 if left else 82))/(15 if left else 16))*ease(((163 if left else 158)-f)/(10 if left else 11))
    swing=20*u
    flex=16*u
    spread=-3*u
    angle=0.
    if gain>1e-6:
        angle,found=first_touch(side,swing,flex,0,regions[side],spread)
        # Unreachable during an early approach or late release: keep the last
        # comfortable elbow bend and fade it with the independent contact envelope.
        if not found:angle=-28.
    contact_arm(side,gain*angle,swing,flex,spread)

name='Adaptive chair interaction'
poses=[]
for f in ([121] if os.environ.get('P3_HELD_PROBE') else range(1,242)):
    reset()
    if f<=61 or f>=181:
        locomotion((f-1)/60 if f<=61 else (f-181)/60,f<=61)
    else:
        if f<=97:
            t=(f-61)/36;u=ease(t/.81);pre=ease(t/.45)*ease((1-t)/.30);breath=0
        elif f<=145:
            t=(f-97)/48;u=1.;pre=0;breath=math.sin(2*pi*t)*math.sin(pi*t)**2
        else:
            t=(f-145)/36;u=1-ease((t-.22)/.78);pre=ease(t/.33)*ease((1-t)/.53);breath=0
        seated(u,hip,hip+5,breath,breath,pre)
        orient("Spine",q((1,0,0),4*u+breath*.45+pre*18)@q((0,1,0),1.8*u))
        for side in regions:place_hand(side,f,u,pre)
    if os.environ.get('P3_HELD_PROBE'):
        from held import record_held
        record_held(body,points(),tri,regions,info,out)
        break
    poses.append(([p.rotation_quaternion.copy() for p in rig.pose.bones],
                  rig.pose.bones['Root'].location.copy(),[k.value for k in list(keys.key_blocks)[1:]]))
if os.environ.get('P3_HELD_PROBE'):
    print('Finished held-pose parameter check',flush=True)
    sys.exit(0)
# Write actions only after fitting, so a depsgraph update during a solve cannot
# evaluate a partially written action over the pose being measured.
for obj in (rig,keys):
    obj.animation_data_create();obj.animation_data.action=bpy.data.actions.new(name+' | '+obj.name)
for f,(rotations,translation,values) in enumerate(poses,1):
    for p,rotation in zip(rig.pose.bones,rotations):
        p.rotation_quaternion=rotation
        p.keyframe_insert(data_path='rotation_quaternion',frame=f,group=p.name)
    rig.pose.bones['Root'].location=translation
    rig.pose.bones['Root'].keyframe_insert(data_path='location',frame=f)
    for key,value in zip(list(keys.key_blocks)[1:],values):
        key.value=value
        key.keyframe_insert(data_path='value',frame=f)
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
(out/'fit.json').write_text(json.dumps(info,indent=2))
