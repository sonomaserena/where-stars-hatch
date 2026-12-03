"""Stage freshly reimported GLBs in the same scene as the native measurement cameras."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
folder=OUT/'parity';folder.mkdir(exist_ok=True)
for tone in TONES:
    bpy.ops.wm.open_mainfile(filepath=str(OUT/'facial-study.blend'))
    rig,body=objects();s=bpy.context.scene
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(OUT/(tone+'.glb')))
    imported=next(o for o in bpy.data.objects if o not in before and o.type=='MESH' and o.data.shape_keys)
    for light,view in [('neutral','close'),('dusk','game')]:
        stage(light,view);body.hide_render=True;imported.hide_render=False
        for f in [1,12,39]:
            s.frame_set(f);s.render.filepath=str(folder/f'{tone}-{light}-{view}-{f:03}.png')
            bpy.ops.render.render(write_still=True)
bpy.ops.wm.open_mainfile(filepath=str(OUT/'facial-study.blend'))
stage('neutral','close');s=bpy.context.scene;cam=s.camera
target=Vector((0,0,1.37));cam.location=target+Vector((2,-3.4641,0))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
for f in [1,12,39]:
    s.frame_set(f);s.render.filepath=str(folder/f'quarter-{f:03}.png');bpy.ops.render.render(write_still=True)
