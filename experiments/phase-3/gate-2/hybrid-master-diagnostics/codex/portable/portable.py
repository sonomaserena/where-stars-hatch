"""Private Blender knee round trip. Run with the preceding knee scripts and source in scratch."""
import os, runpy, json, struct
from pathlib import Path
import bpy
import numpy as np
from mathutils import Quaternion
from mathutils.kdtree import KDTree

out = Path(os.environ['P3_PRIVATE_OUTPUT'])
paint = runpy.run_path(os.environ['P3_PAINT'])
probe = paint['probe']
body, rig, pose = paint['body'], probe['rig'], paint['pose']
vertices, triangles = probe['vertices'], probe['tris']
modifier = paint['modifier']
body.parent = rig
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1,25
frames = (1,7,13,19,25)
def coords(obj):
    bpy.context.view_layer.update()
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    points = np.array([v.co[:] for v in evaluated.data.vertices])
    matrix = np.array(evaluated.matrix_world)
    return points @ matrix[:3,:3].T + matrix[:3,3]

def stats(v):
    e,a = probe['metrics'](v)
    return [probe['ray_pairs'](v), np.percentile((e/probe['base_e'])[paint['edge_band']],99),
            np.percentile((a/probe['base_a'])[paint['face_band']],1)]
for frame, degrees in ((1,0),(13,45),(25,90)):
    pose.rotation_quaternion = Quaternion(probe['axis'], np.deg2rad(degrees))
    pose.keyframe_insert(data_path='rotation_quaternion',frame=frame)
for curve in rig.animation_data.action.fcurves:
    for k in curve.keyframe_points:
        k.interpolation = 'LINEAR'
native = {}
for volume in (False,True):
    modifier.use_deform_preserve_volume = volume
    for frame in frames:
        scene.frame_set(frame)
        native[volume,frame] = coords(body)
modifier.use_deform_preserve_volume = False

def export_check(label):
    scene.frame_set(1)
    path = out/(label+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',
        export_animation_mode='SCENE',export_anim_scene_split_object=False,export_frame_range=True,export_force_sampling=True,
        export_morph=True,export_morph_normal=False,export_skins=True,export_yup=True,
        use_selection=False)
    with path.open('rb') as f:
        f.read(12)
        length,_=struct.unpack('<II',f.read(8))
        doc=json.loads(f.read(length))
    assert len(doc['animations']) == 1
    if label == 'one-corrective':
        assert any(c['target']['path']=='weights' for c in doc['animations'][0]['channels'])
    print('FILE',label,len(doc['skins']),len(doc['animations']),[c['target']['path'] for c in doc['animations'][0]['channels']],doc.get('extensionsRequired',[]))
    # Import into a separate empty scene while preserving the native diagnostic setup.
    fresh=bpy.data.scenes.new('Reimport')
    bpy.context.window.scene=fresh
    bpy.ops.import_scene.gltf(filepath=str(path))
    imported=next(o for o in fresh.objects if o.type=='MESH')
    assert not next(m for m in imported.modifiers if m.type=='ARMATURE').use_deform_preserve_volume
    fresh.frame_set(1)
    rest=coords(imported)
    tree=KDTree(len(vertices))
    for i,v in enumerate(vertices): tree.insert(v,i)
    tree.balance()
    inverse=np.array([tree.find(v)[1] for v in rest])
    distinct,order=np.unique(inverse,return_index=True)
    assert np.array_equal(distinct,np.arange(len(vertices)))
    assert np.max(np.linalg.norm(rest-vertices[inverse],axis=1))<1e-5
    print('CORRESPONDENCE',label,len(vertices),len(rest))
    recovered=inverse[np.array([p.vertices[:] for p in imported.data.polygons])]
    def sorted_faces(t):
        t=np.sort(t,axis=1)
        return t[np.lexsort(t.T)]
    assert np.array_equal(sorted_faces(recovered),sorted_faces(triangles))
    results={}
    for frame in range(1,26):
        fresh.frame_set(frame)
        all_vertices=coords(imported)
        v=all_vertices[order]
        assert np.linalg.norm(all_vertices-v[inverse],axis=1).max()<1e-6
        bpy.context.window.scene=scene
        scene.frame_set(frame)
        expected=coords(body)
        bpy.context.window.scene=fresh
        maximum=lambda ref: np.linalg.norm(v-ref,axis=1).max()*1000
        results[frame]=stats(v)
        if frame not in frames:
            print("SWEEP",label,frame,results[frame])
            continue
        print('ROUNDTRIP',label,frame,results[frame], 'max_mm_vs_native_export_linear_volume',
              maximum(expected),maximum(native[False,frame]),maximum(native[True,frame]))
        np.save(out/f"points-{label}-{frame}.npy",v)
        np.save(out/f'{label}-{frame}.npy',v[triangles[paint['leg']]])
    bpy.context.window.scene=scene
    bpy.data.scenes.remove(fresh)
    return results

control=export_check('weights')
if control[25][2] < .104:
    # One portable shape target. Invert each vertex's weighted linear rotation
    # so a pre-skin morph reproduces the measured native volume position at 90 degrees.
    scene.frame_set(25)
    rotation=np.array(rig.pose.bones['Shin'].matrix @ rig.data.bones['Shin'].matrix_local.inverted())[:3,:3]
    w=paint['new_weights'][:,None,None]
    matrix=(1-w)*np.eye(3)+w*rotation
    delta=native[True,25]-native[False,25]
    correction=np.linalg.solve(matrix,delta[:,:,None])[:,:,0]
    correction[(w[:,0,0]<=0)|(w[:,0,0]>=1)]=0
    print('MORPH affected >1um',sum(np.linalg.norm(correction,axis=1)>1e-6),'max mm',1000*np.linalg.norm(correction,axis=1).max())
    body.shape_key_add(name='Basis')
    key=body.shape_key_add(name='Deep knee')
    key.data.foreach_set('co',(vertices+correction).astype(np.float32).ravel())
    for frame,value in ((1,0),(13,0),(25,1)):
        key.value=value
        key.keyframe_insert(data_path='value',frame=frame)
    for curve in body.data.shape_keys.animation_data.action.fcurves:
        for k in curve.keyframe_points: k.interpolation='LINEAR'
    export_check('one-corrective')
