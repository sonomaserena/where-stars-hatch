"""Two fixed orthographic cameras. Output all native frames at the sequence's 24 fps."""
import os,math
from pathlib import Path
import bpy
from mathutils import Vector
out=Path(os.environ['P3_OUTPUT']);s=bpy.context.scene
mode=os.environ.get('P3_VIEW','close'); close=mode=='close'
cam=s.camera
target=Vector((0,.035,.82))
az=math.radians(59 if close else 30)
cam.location=target+Vector((4*math.sin(az),-4*math.cos(az),.65 if close else 1.2))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=2.18 if close else 4.4
s.render.resolution_x,s.render.resolution_y=(448,480) if close else (375,547)
s.render.resolution_percentage=100
s.render.engine='CYCLES';s.cycles.samples=2
s.cycles.max_bounces=1;s.cycles.use_denoising=False
s.render.use_persistent_data=True
if os.environ.get('P3_WORKBENCH'):
    s.render.engine='BLENDER_WORKBENCH'
    s.display.render_aa='FXAA'
    sh=s.display.shading
    sh.light='STUDIO';sh.color_type='TEXTURE';sh.show_shadows=True
    sh.show_cavity=False;sh.show_object_outline=False
    body=next(o for o in s.objects if o.type=='ARMATURE').children[0]
    mat=body.data.materials[0]
    tex=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image and n.image.name=='Image_0')
    mat.node_tree.nodes.active=tex
s.render.image_settings.file_format='PNG'
s.render.filepath=str(out/mode/'frame-')
if os.environ.get('P3_STILLS'):
    for frame in [1,11,35,59,78,90,99,126,151,161,181,214]:
        s.frame_set(frame)
        s.render.filepath=str(out/mode/f'frame-{frame:04d}.png')
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
