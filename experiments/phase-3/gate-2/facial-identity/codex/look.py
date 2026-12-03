"""Matched native renders for every unique facial pose, using its actual frame time."""
from pathlib import Path
import sys,os
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
rig,body=objects();s=bpy.context.scene
for tone in TONES:
    choose(body,tone)
    for light in ('neutral','dusk'):
        for view in ['close','game']:
            if os.environ.get('PROOF') and (light,view)!=('neutral','close'):continue
            stage(light,view);folder=OUT/'frames'/tone/light/view;folder.mkdir(parents=True,exist_ok=True)
            seen=set()
            for f in range(1,N+1):
                weights=expression(f)
                if weights in seen:continue
                seen.add(weights)
                if os.environ.get('PROOF') and f not in [1,12,39]:continue
                dst=folder/f'{f:03}.png'
                if dst.exists():continue
                s.frame_set(f);s.render.filepath=str(dst);bpy.ops.render.render(write_still=True)
