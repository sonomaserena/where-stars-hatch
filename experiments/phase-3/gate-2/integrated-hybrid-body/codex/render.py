"""Private review stills and movement frames from the saved master."""
import bpy,os,math
from mathutils import Vector
from pathlib import Path
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
scene=bpy.context.scene
cam=scene.camera
def snap(frame,name,az=25,span=2.12,height=.85,target_y=0,pitch=.16):
    scene.frame_set(frame)
    angle=math.radians(az)
    target=Vector((0,target_y,height))
    cam.location=target+Vector((4*math.sin(angle),-4*math.cos(angle),4*pitch))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=span
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
if os.environ.get('WALK_STILL'):
    snap(64,'walk')
elif os.environ.get('MOTION'):
    scene.cycles.samples=4
    scene.render.resolution_x,scene.render.resolution_y=256,280
    for n,(start,end) in enumerate([(1,49),(54,86),(92,140),(146,182)]):
        if os.environ.get('WALK_ONLY') and n!=1: continue
        for i,f in enumerate(range(start,end+1,3)):
            snap(f,f'motion-{n}-{i:02}',az=43 if n==3 else 22)
else:
    snap(1,'rest-front',az=0)
    snap(1,'rest-face',az=14,span=.79,height=1.39)
    snap(64,'walk')
    snap(111,'greeting',az=12)
    snap(182,'sit',az=42,height=.74)
    snap(182,'sit-profile',az=89,height=.75)
    snap(164,'sit-approach',az=89,height=.75)
    snap(182,'sit-contact',az=85,height=.38,span=.91,pitch=.02)
