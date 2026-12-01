import bpy,numpy as np,json,sys
from pathlib import Path
D=Path(__file__).resolve().parents[1];S=bpy.context.scene
r=S.objects['Vesper • rig']
for t in r.animation_data.nla_tracks:t.mute=t.name!='Walk'
frames=[]
for f in range(1,34):
    S.frame_set(f);entry={'frame':f}
    for side in ['R','L']:
        o=S.objects['Sole.'+side].evaluated_get(bpy.context.evaluated_depsgraph_get())
        xyz=np.array([list(o.matrix_world@v.co) for v in o.data.vertices])
        entry[side]=[float(xyz[:,2].min()),*xyz.mean(0)[:2]]
    frames.append(entry)
(D/'evidence'/sys.argv[-1]).write_text(json.dumps(frames,indent=1))
