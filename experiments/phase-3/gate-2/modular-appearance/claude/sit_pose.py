"""P3-03H gentler seated pose: scale the Sit clip's knee bend, ease the thigh just enough to keep the soles
on the floor, and keep each foot's world pitch unchanged. Works on a copy; saves to H_OUT_BLEND.
Env: KS (share of the original knee bend kept, default .72), H_OUT_BLEND, H_REPORT."""
import bpy, os, math, json, numpy as np
from mathutils import Quaternion
KS=float(os.environ.get('KS','.72')); HOLD=182
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
act=bpy.data.actions['Sit | skeleton']; ka=bpy.data.actions['Sit | knee shapes']
def curves(bone): return [act.fcurves.find(f'pose.bones["{bone}"].rotation_quaternion',index=i) for i in range(4)]
orig={b:[[kp.co[1] for kp in c.keyframe_points] for c in curves(b)] for s in 'LR' for b in (f'Thigh.{s}',f'Shin.{s}',f'Foot.{s}')}
korig={nm:[kp.co[1] for kp in ka.fcurves.find(f'key_blocks["{nm}"].value').keyframe_points] for nm in ('Knee volume.L','Knee volume.R')}
def qat(b,k): return Quaternion([orig[b][i][k] for i in range(4)])
def angle(q): return 2*math.acos(max(-1,min(1,abs(q.w))))
nk=len(orig['Thigh.L'][0]); hold_t=angle(qat('Thigh.L',nk-1))
def write(b,k,q):
    for i,c in enumerate(curves(b)):
        kp=c.keyframe_points[k]; kp.co[1]=q[i]; kp.handle_left[1]=q[i]; kp.handle_right[1]=q[i]
def apply(delta):
    for s in 'LR':
        for k in range(nk):
            qt,qs,qf=qat(f'Thigh.{s}',k),qat(f'Shin.{s}',k),qat(f'Foot.{s}',k)
            ds=angle(qs)*(1-KS)                       # knee bend removed at this key
            dt=delta*angle(qt)/hold_t                 # thigh eased in proportion to its flexion
            write(f'Shin.{s}',k,Quaternion((1,0,0,0)).slerp(qs,KS))
            write(f'Thigh.{s}',k,Quaternion((1,0,0),dt)@qt)
            write(f'Foot.{s}',k,Quaternion((1,0,0),ds-dt)@qf)
    for nm,vals in korig.items():
        for kp,v in zip(ka.fcurves.find(f'key_blocks["{nm}"].value').keyframe_points,vals):
            kp.co[1]=v*KS; kp.handle_left[1]=v*KS; kp.handle_right[1]=v*KS
    sc.frame_set(HOLD); dg=bpy.context.evaluated_depsgraph_get(); e=body.evaluated_get(dg); m=e.to_mesh()
    z=min((body.matrix_world@v.co).z for v in m.vertices); e.to_mesh_clear(); return z
# secant search for the thigh easing that puts the lowest sole point at 0.3 mm
d0,d1=0.0,math.radians(1.0); z0,z1=apply(d0),apply(d1); hist=[(0.0,z0),(math.degrees(d1),z1)]
for _ in range(6):
    if abs(z1-.0003)<.0002 or z1==z0: break
    d0,d1,z0=d1,d1+(.0003-z1)*(d1-d0)/(z1-z0),z1; z1=apply(d1); hist.append((math.degrees(d1),z1))
sole={}
for f in range(146,183):
    sc.frame_set(f); dg=bpy.context.evaluated_depsgraph_get(); e=body.evaluated_get(dg); m=e.to_mesh()
    sole[f]=min((body.matrix_world@v.co).z for v in m.vertices); e.to_mesh_clear()
rep={'knee_bend_kept':KS,'thigh_ease_deg':math.degrees(d1),'search':hist,'sole_min_mm_by_frame':{f:1000*z for f,z in sole.items()},
     'hold_knee_deg':[math.degrees(angle(Quaternion([c.keyframe_points[-1].co[1] for c in curves('Shin.L')]))),math.degrees(angle(qat('Shin.L',nk-1)))]}
print('SITPOSE',json.dumps({k:v for k,v in rep.items() if k!='sole_min_mm_by_frame'}),'sole range mm',round(min(sole.values())*1000,2),round(max(sole.values())*1000,2))
if os.environ.get('H_REPORT'): open(os.environ['H_REPORT'],'w').write(json.dumps(rep,indent=1))
if os.environ.get('H_OUT_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['H_OUT_BLEND'],compress=False)
