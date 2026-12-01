"""Matched art checkpoint on either saved master."""
from pathlib import Path
import sys,bpy
D=Path(__file__).resolve().parents[1]
exec((D/'source/studio.py').read_text())
folder=D/'evidence'/sys.argv[-1];folder.mkdir(exist_ok=True)
for name,frame in [('Idle',1),('Greeting',28)]:
    for id in [S.objects['Vesper • rig']]+[o.data.shape_keys for o in S.objects if o.type=='MESH' and o.data.shape_keys]:
        for track in id.animation_data.nla_tracks:track.mute=track.name!=name
    S.frame_set(frame)
    for view,light in ([('front','neutral'),('profile','neutral'),('three-quarter','neutral'),('close','neutral'),('close','dusk'),('game','neutral'),('game','dusk'),('rear','neutral')] if name=='Idle' else [('close','neutral'),('clearance','neutral')]):
        frame_view('three-quarter' if view=='rear' else view,light)
        if view=='rear':
            S.camera.location.y*=-1
            S.camera.rotation_euler=(Vector((0,0,1.02))-S.camera.location).to_track_quat('-Z','Y').to_euler()
        S.render.filepath=str(folder/f'{name}-{view}-{light}.png');bpy.ops.render.render(write_still=True)
