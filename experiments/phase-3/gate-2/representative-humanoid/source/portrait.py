"""Additional higher-sample founder contact sheet inputs under the frozen studio lights."""
from pathlib import Path
import bpy
D=Path(__file__).resolve().parents[1]
exec((D/'source/studio.py').read_text())
S.render.resolution_x=540;S.render.resolution_y=640;S.cycles.samples=40
for name,view,light,f in [('portrait','close','dusk',1),('wave','clearance','neutral',28)]:
    for id in [S.objects['Vesper • rig']]+[o.data.shape_keys for o in S.objects if o.type=='MESH' and o.data.shape_keys]:
        for t in id.animation_data.nla_tracks:t.mute=t.name!=('Idle' if f==1 else 'Greeting')
    S.frame_set(f);frame_view(view,light)
    if name=='portrait':S.camera.data.ortho_scale=1.14
    S.render.filepath=str(D/'evidence'/(name+'.png'));bpy.ops.render.render(write_still=True)
