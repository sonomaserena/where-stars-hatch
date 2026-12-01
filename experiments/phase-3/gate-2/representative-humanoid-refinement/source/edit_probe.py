"""Persist a cuff and greeting-key edit in a disposable copy, verify both after reopen."""
from pathlib import Path
from mathutils import Vector
import bpy,json,sys
path=Path(sys.argv[-1]);assert path.name=='edit-probe.blend'
def locate():
    cuff=bpy.data.objects['Cuff.R'];a=bpy.data.actions['Greeting • body']
    curve=a.fcurves.find('pose.bones["Hand.R"].rotation_quaternion',index=0)
    key=next(k for k in curve.keyframe_points if k.co.x==28)
    return cuff,key
cuff,key=locate();before=list(cuff.data.vertices[0].co);old=key.co.y
center=sum((v.co for v in cuff.data.vertices),Vector())/len(cuff.data.vertices)
axis=Vector((-.62,0,-.785)).normalized()
for v in cuff.data.vertices:
    radial=v.co-center;v.co+=.10*(radial-axis*radial.dot(axis))
key.co.y-=.06
bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(path));cuff,key=locate()
assert abs(key.co.y-old+.06)<1e-6 and (cuff.data.vertices[0].co-Vector(before)).length>.003
print('RECOVERY',json.dumps(dict(cuff_vertex_before=before,cuff_after=list(cuff.data.vertices[0].co),hand_quaternion_w_frame28_before=old,after=key.co.y)))
