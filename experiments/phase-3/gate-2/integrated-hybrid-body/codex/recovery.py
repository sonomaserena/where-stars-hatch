"""In-memory edit and packed-texture check on a relocated copy of the private master."""
import bpy, numpy as np
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
assert all(image.packed_file for image in bpy.data.images if image.source=='FILE')
print('PACKED',[(im.name,tuple(im.size),im.packed_file.size) for im in bpy.data.images if im.packed_file])
scene=bpy.context.scene
f=111
scene.frame_set(f)
def points():
    bpy.context.view_layer.update()
    mesh=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    return np.array([vert.co[:] for vert in mesh.vertices])
before=points()
action=bpy.data.actions['Greeting | skeleton']
path='pose.bones["Hand.L"].rotation_quaternion'
curve=next(fc for fc in action.fcurves if fc.data_path==path and fc.array_index==1)
key=next(k for k in curve.keyframe_points if k.co.x==f-92+1)
saved=float(key.co.y)
key.co.y+=.08
curve.update()
action.update_tag()
scene.frame_set(f-1)
scene.frame_set(f)
d=np.linalg.norm(points()-before,axis=1)
assert d.max()>.001
print('EDIT affected / max mm',sum(d>.000001),1000*d.max())
key=next(k for k in curve.keyframe_points if k.co.x==f-92+1)
key.co.y=saved
curve.update()
action.update_tag()
scene.frame_set(f-1)
scene.frame_set(f)
restored=1000*np.linalg.norm(points()-before,axis=1).max()
print('RESTORED max mm',restored)
assert restored<.001
