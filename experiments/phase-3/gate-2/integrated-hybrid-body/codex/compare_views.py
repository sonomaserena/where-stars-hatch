"""Matched private renders of the reopened native and GLB characters."""
from pathlib import Path
import os,math
import bpy
from mathutils import Vector
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
native=next(o for o in rig.children if o.type=='MESH')
before={o.as_pointer() for o in bpy.data.objects}
bpy.ops.import_scene.gltf(filepath=str(out/'hybrid-body.glb'))
new=[o for o in bpy.data.objects if o.as_pointer() not in before]
ported=next(o for o in new if o.type=='MESH' and o.data.shape_keys)
joint=next(o for o in new if o.type=='ARMATURE')
scene.render.resolution_x,scene.render.resolution_y=320,348
scene.cycles.samples=12
cam=scene.camera
for clip,start,local,target,span,az in [('Greeting',92,20,(0,0,1.26),1.2,16),('Sit',146,37,(0,0,.73),1.90,50)]:
    for obj in (rig,native.data.shape_keys,joint,ported.data.shape_keys):
        data=obj.animation_data
        data.action=None
        for track in data.nla_tracks:
            track.mute=track.name!=clip
        assert any(not tr.mute for tr in data.nla_tracks)
    for obj in bpy.data.collections['Contact fixture | chair'].objects:
        obj.animation_data_clear()
        obj.hide_render=obj.hide_viewport=clip!='Sit'
    scene.frame_set(local)
    a=math.radians(az)
    target=Vector(target)
    cam.location=target+Vector((4*math.sin(a),-4*math.cos(a),.5))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=span
    for label in ('native','reimport'):
        native.hide_render=label!='native'
        ported.hide_render=label!='reimport'
        scene.render.filepath=str(out/(clip+'-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
