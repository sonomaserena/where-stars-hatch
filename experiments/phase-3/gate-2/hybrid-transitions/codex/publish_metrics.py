"""Extract aggregate checks for public review. Vertex positions and assets remain private."""
import csv,json,sys
from pathlib import Path
import numpy as np
out=Path(sys.argv[1])
with (out/'frame-checks.csv').open('w') as f:
    writer=csv.writer(f,lineterminator='\n')
    writer.writerow(['chair_cm','frame','self_pairs','inner_hip_pairs','belly_thigh_pairs','hard_chair_pairs','cushion_pairs','support_margin_mm','hip_edge_p99','hip_area_p1','belly_vertex_gap_mm','root_step_mm','max_morph_step','reimport_max_mm'])
    for name in ('low','high'):
        prev_root=None;prev_shape=None
        for r in csv.DictReader((out/name/'samples.csv').open()):
            root=np.array([float(r['root_'+k]) for k in 'xyz'])
            shape=np.array([float(r['morph_'+str(i)]) for i in range(3)])
            vals=[int(float(r[k])) for k in ('frame','self_pairs','inner_hip_pairs','belly_thigh_pairs','hard_chair_pairs','seat_pairs')]
            vals+=[round(float(r[k]),5) for k in ('support_margin_mm','hip_p99','hip_area_p1','belly_vertex_gap_mm')]
            vals+=[0 if prev_root is None else round(1000*np.linalg.norm(root-prev_root),5),0 if prev_shape is None else round(abs(shape-prev_shape).max(),6),round(float(r['reimport_max_mm']),7)]
            writer.writerow([25 if name=='low' else 31,*vals])
            prev_root,prev_shape=root,shape
