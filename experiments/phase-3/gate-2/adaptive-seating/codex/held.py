"""Held-pose sensitivity check with the same offline authoring recipe."""
from mathutils.bvhtree import BVHTree
import numpy as np,json
from config import HEIGHT
from contact_geometry import cushion_gap
def record_held(body,points,tri,regions,info,out):
    pose=dict(info)
    for side,((hand,hfaces),(thigh,tfaces)) in regions.items():
        tree=BVHTree.FromPolygons(points[thigh].tolist(),tfaces,all_triangles=True)
        mitt=BVHTree.FromPolygons(points[hand].tolist(),hfaces,all_triangles=True)
        pose['hand_gap_mm_'+side]=1000*min(min(tree.find_nearest(p)[-1] for p in points[hand]),min(mitt.find_nearest(p)[-1] for p in points[thigh]))
    _,idx,inv=np.unique([v.co[:] for v in body.data.vertices],axis=0,return_index=True,return_inverse=True)
    faces=inv[tri];mesh=BVHTree.FromPolygons(points[idx].tolist(),faces.tolist(),all_triangles=True)
    pairs=[(a,b) for a,b in mesh.overlap(mesh) if a<b and not np.any(faces[a,:,None]==faces[b,None,:])]
    pose['self_pairs']=len(pairs)
    names=[g.name.split('.')[0] for g in body.vertex_groups]
    labels=np.array([names[max(body.data.vertices[i].groups,key=lambda g:g.weight).group] for i in idx])
    triangle_labels=[max(set(l),key=lambda k:(l.count(k),k)) for l in labels[faces].tolist()]
    from collections import Counter
    pose['crossing_region_pairs']=dict(Counter('/'.join(sorted([triangle_labels[a],triangle_labels[b]])) for a,b in pairs))
    pose['held_cushion_gap_mm']=1000*cushion_gap(points,tri,HEIGHT)
    (out/'held.json').write_text(json.dumps(pose,indent=2)+'\n')
