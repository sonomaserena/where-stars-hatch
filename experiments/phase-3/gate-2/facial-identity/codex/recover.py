"""Save an edit on a separate relocated file and prove it survives another reopen."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
import numpy as np
dest=OUT/'recovery-test';dest.mkdir(exist_ok=True)
def sample():
    rig,b=objects();s=bpy.context.scene;s.frame_set(42)
    ob=b.evaluated_get(bpy.context.evaluated_depsgraph_get())
    buf=np.empty(len(ob.data.vertices)*3,'f');ob.data.vertices.foreach_get('co',buf)
    return buf.reshape(-1,3)
def key_at_peak():
    _,b=objects()
    action=b.data.shape_keys.animation_data.nla_tracks[0].strips[0].action
    curve=next(fc for fc in action.fcurves if 'Smile |' in fc.data_path)
    return next(k for k in curve.keyframe_points if k.co.x==42)
reference=sample()
key_at_peak().co.y=.6
bpy.context.preferences.filepaths.save_version=0
file=dest/'temporary-edit.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(file))
bpy.ops.wm.open_mainfile(filepath=str(file))
edited=sample()
assert abs(key_at_peak().co.y-.6)<1e-5
key_at_peak().co.y=1
restored=sample()
dist=np.linalg.norm(edited-reference,axis=1)*1000
res={'key_frame':42,'saved_weight':.6,'edit_max_mm':float(dist.max()),'edit_vertex_records_over_1um':int((dist>.001).sum()),'restored_vs_reference_mm':float(np.linalg.norm(restored-reference,axis=1).max()*1000)}
print(res)
assert dist.max()>1 and res['restored_vs_reference_mm']<.001
(OUT/'recovery.json').write_text(json.dumps(res,indent=2))
