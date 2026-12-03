"""Higher-sample close checks for the three decisions most sensitive to fine shading."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
s=bpy.context.scene;_,body=objects()
folder=OUT/'portraits';folder.mkdir(exist_ok=True)
for light in ['neutral','dusk']:
    stage(light,'close');s.cycles.samples=64
    for tone in TONES:
        choose(body,tone)
        for f in [1,12,39]:
            s.frame_set(f);s.render.filepath=str(folder/f'{light}-{tone}-{f}.png')
            bpy.ops.render.render(write_still=True)
