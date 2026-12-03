"""Render a matched transfer pose after clip reimport, with the private chair and lights held fixed."""
import os,math
from pathlib import Path
import bpy
from mathutils import Vector
out=Path(os.environ['P3_OUTPUT'])
s=bpy.context.scene
native=next(o for o in s.objects if o.type=='ARMATURE').children[0]
before={o.as_pointer() for o in bpy.data.objects}
bpy.ops.import_scene.gltf(filepath=str(out/'sequence.glb'))
port=next(o for o in bpy.data.objects if o.as_pointer() not in before and o.type=='MESH' and o.data.shape_keys)
target=Vector((0,.07,.76));cam=s.camera
cam.location=target+Vector((3.3,-2.1,.64))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=1.94
s.render.resolution_x,s.render.resolution_y=300,324
s.cycles.samples=8;s.cycles.use_denoising=False
s.frame_set(155)
for name in ('native','reimport'):
    native.hide_render=name!='native';port.hide_render=name=='native'
    s.render.filepath=str(out/(name+'-transfer.png'))
    bpy.ops.render.render(write_still=True)
