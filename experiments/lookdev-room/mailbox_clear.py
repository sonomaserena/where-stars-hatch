# How far the Starpost's door and flag dig into its box as they swing, in millimetres. 0.0 is clear.
#   python3 experiments/lookdev-room/mailbox_clear.py
import trimesh, numpy as np
import pathlib; s=trimesh.load(pathlib.Path(__file__).resolve().parents[2]/'assets/starpost/PRP-023-starpost-r01.glb'); G={}
for n in s.graph.nodes_geometry: T,g=s.graph[n]; m=s.geometry[g].copy(); G[n]=(m,T[:3,3])
print({k:len(m.faces) for k,(m,_) in G.items()}, sum(len(m.faces) for m,_ in G.values()))
box=trimesh.Trimesh(G['box'][0].vertices.round(5),G['box'][0].faces); box.merge_vertices(merge_norm=True,merge_tex=True); parts=box.split(only_watertight=False); body=max(parts,key=lambda p:len(p.faces)); print('body watertight',body.is_watertight,len(body.faces))
pq=trimesh.proximity.ProximityQuery(body)
def deep(names,R):
    w=0
    for n in names:
        m,t=G[n]; v=trimesh.transform_points(m.vertices,R)+t; q=v[::4]; d=pq.signed_distance(q); w=max(w,d.max())
    return round(float(w)*1000,1)
for a in (0,20,55,90,110): print('door',a,'deepest mm',deep(['door','star'],trimesh.transformations.rotation_matrix(np.radians(a),[0,1,0])))
for a in (0,-30,-60,-90): print('flag',a,'deepest mm',deep(['pole','pennant'],trimesh.transformations.rotation_matrix(np.radians(a),[1,0,0])))
