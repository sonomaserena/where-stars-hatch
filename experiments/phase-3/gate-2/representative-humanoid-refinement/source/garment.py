"""Attenuate arm weights on the lower bodice. Preserve the original sleeve/elbow mix."""
import bpy,json
from mathutils import Vector
from pathlib import Path
D=Path(__file__).resolve().parents[1];S=bpy.context.scene
o=next(o for o in S.objects if o.name.startswith('Almanac •'));r=S.objects['Vesper • rig']
def ramp(t):
    t=max(0,min(1,t));return t*t*(3-2*t)
# Probe actual skin influence and displacement of the sidewall at the high wave.
ids=[r]+[q.data.shape_keys for q in S.objects if q.type=='MESH' and q.data.shape_keys]
def inspect():
    for owner in ids:
        for tr in owner.animation_data.nla_tracks:tr.mute=tr.name!='Greeting'
    S.frame_set(28);eo=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    verts=[v for v in o.data.vertices if -.32<v.co.x<-.23 and .73<v.co.z<.96]
    v=max(verts,key=lambda v:abs(eo.data.vertices[v.index].co.x-v.co.x))
    return dict(index=v.index,rest=list(v.co),wave=list(eo.data.vertices[v.index].co),weights={o.vertex_groups[g.group].name:g.weight for g in v.groups})
before=inspect()
for v in o.data.vertices:
    x,y,z=v.co;s=abs(x)
    # Envelope rises towards the underarm and opens laterally along the sleeve.
    keep=1-(1-ramp((s-.308)/.066))*(1-ramp((z-.963)/.175))
    if keep>=1:continue
    lost=0
    for g in list(v.groups):
        group=o.vertex_groups[g.group]
        if group.name.startswith(('Upper.','Forearm.')):
            w=g.weight;lost+=w*(1-keep);group.add([v.index],w*keep,'REPLACE')
    if lost:o.vertex_groups['Spine'].add([v.index],lost,'ADD')
after=inspect()
(D/'evidence/sidewall.json').write_text(json.dumps(dict(original=before,corrected=after),indent=2))
# The local gait adjustment changes only pelvis height. Use actual evaluated sole
# heights, one key per existing authored Walk key. No lateral or fore/aft pinning.
for owner in ids:
    for tr in owner.animation_data.nla_tracks:tr.mute=tr.name!='Walk'
act=bpy.data.actions['Walk • body'];pelvis=r.pose.bones['Pelvis']
local=pelvis.bone.matrix_local.to_quaternion().inverted()@Vector((0,0,1))
curves=[act.fcurves.find(pelvis.path_from_id('location'),index=i) for i in range(3)]
offsets=[]
for frame in range(1,34,4):
    S.frame_set(frame);dep=bpy.context.evaluated_depsgraph_get()
    low=min(v.co.z for n in ['Sole.L','Sole.R'] for v in S.objects[n].evaluated_get(dep).data.vertices)
    offsets.append((frame,.017-low))
for frame,offset in offsets:
    for fc,axis in zip(curves,local):
        k=next(k for k in fc.keyframe_points if k.co.x==frame);k.co.y+=axis*offset;fc.update()
for owner in ids:
    for tr in owner.animation_data.nla_tracks:tr.mute=tr.name!='Idle'
S.frame_set(1);bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Vesper.blend'),compress=True)
