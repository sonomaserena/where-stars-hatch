"""Matched native beauty frames and signed seat-clearance measurements for private review."""
import os,math,json
from pathlib import Path
import bpy,numpy as np
from mathutils import Vector
from scipy.spatial import cKDTree
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from contact_geometry import cushion_gap
out=Path(os.environ['P3_OUTPUT'])
base=os.environ.get('P3_BASE')=='1'
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
v,first,inv=np.unique(np.array([v.co[:] for v in body.data.vertices]),axis=0,return_index=True,return_inverse=True)
tri=inv[np.array([f.vertices[:] for f in body.data.polygons])]
cam=scene.camera
cam.data.ortho_scale=1.92
target=Vector((0,.09,.76))
cam.location=target+Vector((3.8,-2.2,.64));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x,scene.render.resolution_y=360,400
scene.cycles.samples=10;scene.cycles.use_denoising=False
height=.25 if base else json.loads((out/'fit.json').read_text())['chair_height']
sections=[('accepted sit',182)] if base else [('touchdown',91),('rest',121),('rise',157)]
if not base:np.savez(out/'topology-private.npz',v=v,t=tri)
values={}
for label,frame in sections:
    scene.frame_set(frame)
    ob=body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    p=np.array([v.co[:] for v in ob.data.vertices])[first]
    side=(v[:,0]>.32)&(v[:,2]>.53)&(v[:,2]<.70)
    thigh=(v[:,0]>.065)&(v[:,0]<.30)&(v[:,2]<.50)&(v[:,2]>.35)
    gap=cKDTree(p[thigh]).query(p[side])[0].min()
    values[label]={'seat_gap_mm':1000*cushion_gap(p,tri,height),'hand_region_to_thigh_vertices_mm':1000*gap,'hand_mean_z':float(p[side,2].mean())}
    scene.render.filepath=str(out/(label+'.png'))
    bpy.ops.render.render(write_still=True)
(out/'pose-review.json').write_text(json.dumps(values,indent=2))
