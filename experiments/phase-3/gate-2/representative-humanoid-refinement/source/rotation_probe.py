"""Compare glTF node quaternions with Blender reconstruction in action-local coordinates."""
import bpy,sys,json,numpy as np
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def readrig():
    r=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    out={}
    for t in r.animation_data.nla_tracks:
        a=t.strips[0].action;out[t.name]={}
        for n in ['Pelvis','Thigh.R','Thigh.L','Shin.L','Foot.L']:
            b=r.pose.bones[n];path=b.path_from_id('rotation_quaternion')
            curves=[a.fcurves.find(path,index=k) for k in range(4)]
            if all(curves):out[t.name][n]=[[round(c.evaluate(f),7) for c in curves] for f in [1,4,24,30]]
    return out
src=readrig()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(D/'Vesper.glb'))
imp=readrig()
b=(D/'Vesper.glb').read_bytes();size=int.from_bytes(b[12:16],'little');j=json.loads(b[20:20+size]);buf=b[28+size:]
def values(idx):
    ac=j['accessors'][idx];v=j['bufferViews'][ac['bufferView']];off=v.get('byteOffset',0)+ac.get('byteOffset',0)
    return np.frombuffer(buf,'<f4',count=4*ac['count'],offset=off).reshape(-1,4)
raw={}
for a in j['animations']:
    for c in a['channels']:
        t=c['target']
        if t['path']=='rotation' and j['nodes'][t['node']]['name']=='Thigh.L':
            arr=values(a['samplers'][c['sampler']]['output']);raw[a['name']]=arr[[0,3,23,29]].tolist()
(D/'evidence'/sys.argv[-1]).write_text(json.dumps(dict(master_wxyz=src,import_wxyz=imp,glb_thigh_L_xyzw=raw),indent=1))
