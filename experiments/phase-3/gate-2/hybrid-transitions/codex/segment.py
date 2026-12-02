"""Export the same motion as five independent actions with shared boundary poses and world origin."""
import bpy,json,os
import numpy as np
from pathlib import Path
from scipy.spatial import cKDTree
out=Path(os.environ['P3_OUTPUT']);scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
spans=[('Approach',1,61),('Sit down',61,97),('Seated idle',97,145),('Stand',145,181),('Walk away',181,241)]
for obj in (rig,body.data.shape_keys):
    data=obj.animation_data
    source=data.nla_tracks[0].strips[0].action
    data.nla_tracks.remove(data.nla_tracks[0])
    for label,start,end in spans:
        a=bpy.data.actions.new(label+' | '+obj.name)
        for fc in source.fcurves:
            curve=a.fcurves.new(fc.data_path,index=fc.array_index)
            values=[(k.co.x-start+1,k.co.y) for k in fc.keyframe_points if start<=k.co.x<=end]
            assert len(values)==end-start+1
            curve.keyframe_points.add(len(values))
            curve.keyframe_points.foreach_set('co',np.asarray(values,dtype='f').ravel())
            for key in curve.keyframe_points:key.interpolation='LINEAR'
            curve.update()
        tr=data.nla_tracks.new();tr.name=label;tr.strips.new(label,1,a);tr.mute=label!='Approach'
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);body.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(out/'segments.glb'),use_selection=True,export_format='GLB',export_animation_mode='NLA_TRACKS',
                          export_force_sampling=True,export_morph=True,export_morph_normal=False,export_skins=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=str(out/'segments.glb'))
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
basis=np.array([v.co[:] for v in body.data.vertices])
rest=np.load(out/'topology-private.npz')['v']
dist,order=cKDTree(rest).query(basis)
assert dist.max()<1e-5 and np.unique(order).size==len(rest)
reference=np.load(out/'points.npy',mmap_mode='r')
result={};previous=None
for label,start,end in spans:
    for obj in (rig,body.data.shape_keys):
        data=obj.animation_data;data.action=None
        for tr in data.nla_tracks:tr.mute=tr.name!=label
        assert any(not tr.mute for tr in data.nla_tracks)
    worst=0;seam=None
    for f in range(start,end+1):
        scene.frame_set(1+f-start)
        mesh=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        raw=np.empty(len(mesh.vertices)*3,'f');mesh.vertices.foreach_get('co',raw);pts=raw.reshape(-1,3)
        worst=max(worst,float(1000*np.linalg.norm(pts-reference[f-1][order],axis=1).max()))
        if f==start and previous is not None:seam=float(1000*np.linalg.norm(pts-previous,axis=1).max())
        if f==end:previous=pts.copy()
    result[label]={'max_vs_continuous_native_mm':worst,'join_pose_jump_mm':seam,'samples':end-start+1}
(out/'segmented.json').write_text(json.dumps(result,indent=2))
