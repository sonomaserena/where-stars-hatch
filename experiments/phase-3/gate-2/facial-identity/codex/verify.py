"""Reopen the packed file, test editable keys, inspect geometry and reimport each take."""
import sys,json,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
from mathutils.bvhtree import BVHTree
import numpy as np
from scipy.spatial import cKDTree
rig,body=objects();s=bpy.context.scene
keys=body.data.shape_keys
def coords(data):
    a=np.empty(len(data)*3,'f');data.foreach_get('co',a);return a.reshape(-1,3)
def evaluated(o):
    bpy.context.view_layer.update()
    obj=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return coords(obj.data.vertices)
basis=coords(keys.key_blocks[0].data)
v,idx,inv=np.unique(basis,axis=0,return_index=True,return_inverse=True)
tri=inv[np.array([p.vertices[:] for p in body.data.polygons])]
face=(v[:,2]>1.15)&(v[:,2]<1.50)&(v[:,1]<-.14)
def areas(p):
    t=p[tri];return np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)
ref_area=areas(v)
source_delta=[coords(key.data)-basis for key in list(keys.key_blocks)[-2:]]
results={'basis_records':len(basis),'physical_positions':len(v),'triangles':len(tri),'materials':{},'samples':{},'reimport':{},'edit':{}}
for tone in TONES:
    choose(body,tone)
    images=[n.image for n in body.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
    assert all(im.packed_file for im in images)
    results['materials'][tone]=[{'dimensions':im.size[:],'sha256':hashlib.sha256(im.packed_file.data).hexdigest()} for im in images]
choose(body,'Original')
native=[]
for f in range(1,N+1):
    s.frame_set(f);p=evaluated(body)[idx];native.append(p.copy())
    blink,smile=expression(f);expected=v+blink*source_delta[0][idx]+smile*source_delta[1][idx]
    assert abs(expected-p).max()<2e-6,(f,abs(expected-p).max())
    label=f'{blink:.7f}/{smile:.7f}'
    if label in results['samples']:continue
    tree=BVHTree.FromPolygons(p.tolist(),tri.tolist(),all_triangles=True)
    pairs=[(a,b) for a,b in tree.overlap(tree) if a<b and not np.any(tri[a,:,None]==tri[b,None,:])]
    moved=np.linalg.norm(p-v,axis=1)>1e-6
    affected=moved[tri].any(1)
    ratios=areas(p)[affected]/ref_area[affected]
    results['samples'][label]=dict(frame=f,crossings=len(pairs),moved_positions=int(moved.sum()),p1_area=float(np.percentile(ratios,1)) if len(ratios) else 1.,
                                   max_travel_mm=float(1000*np.linalg.norm(p-v,axis=1).max()),outside_face_max_mm=float(1000*np.linalg.norm(p[~face]-v[~face],axis=1).max()))
    if pairs:print('CROSS',f,len(pairs),v[tri[np.unique(pairs)]].mean(axis=(0,1)),flush=True)
# Exercise each slider independently with the take muted, then restore it exactly.
s.frame_set(1)
for tr in keys.animation_data.nla_tracks:tr.mute=True
for key in list(keys.key_blocks)[-2:]:
    key.value=.5;p=evaluated(body)[idx];key.value=0.;back=evaluated(body)[idx]
    results['edit'][key.name]={'half_weight_max_mm':float(np.linalg.norm(p-v,axis=1).max()*1000),
                              'restore_max_mm':float(np.linalg.norm(back-native[0],axis=1).max()*1000)}
for tone in TONES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(OUT/(tone+'.glb')))
    scene=bpy.context.scene;o=next(o for o in scene.objects if o.type=='MESH')
    b=coords(o.data.shape_keys.key_blocks[0].data)
    dist,order=cKDTree(v).query(b);assert dist.max()<1e-5 and len(np.unique(order))==len(v)
    errors=[];weight_errors=[]
    for f,p in enumerate(native,1):
        scene.frame_set(f)
        actual=evaluated(o)
        errors.append(float(np.linalg.norm(actual-p[order],axis=1).max()*1000))
        w=[key.value for key in list(o.data.shape_keys.key_blocks)[-2:]]
        weight_errors.append(float(abs(np.array(w)-expression(f)).max()))
    results['reimport'][tone]=dict(frames=len(errors),max_mm=max(errors),weights_max_abs=max(weight_errors),worst_frame=int(np.argmax(errors))+1,frames_mm=errors)
(OUT/'verification.json').write_text(json.dumps(results,indent=2))
