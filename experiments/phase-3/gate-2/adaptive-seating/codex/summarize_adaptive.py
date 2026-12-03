"""Summarize native sample geometry, signed clearance, temporal differences and GLB parity."""
import csv,json,sys
from pathlib import Path
import numpy as np
out=Path(sys.argv[1])
def read(file):
    with open(file) as stream:
        return [{k:float(v) if v else None for k,v in row.items()} for row in csv.DictReader(stream)]
def stats(rows):
    root=np.array([[r['root_'+k] for k in 'xyz'] for r in rows])
    vel=np.diff(root,axis=0)*24
    acc=np.diff(vel,axis=0)*24
    return dict(speed_peak_m_s=float(np.linalg.norm(vel,axis=1).max()),
                accel_peak_m_s2=float(np.linalg.norm(acc,axis=1).max()),
                accel_rms_m_s2=float(np.sqrt(np.mean(np.linalg.norm(acc,axis=1)**2))),
                support_margin_min_mm=min(r['support_margin_mm'] for r in rows))
r=read(out/'samples.csv')
ref=read(sys.argv[2])
def spans(indices):
    ranges=[]
    for frame in indices:
        if ranges and frame==ranges[-1][-1]+1:ranges[-1][1]=frame
        else:ranges.append([frame,frame])
    return ranges
def values(key):return [v[key] for v in r if v[key] is not None]
def joints(rows):
    root=np.array([[p['root_'+k] for k in 'xyz'] for p in rows])
    return {str(f):np.round(1000*np.linalg.norm(np.diff(root[f-2:f+1],axis=0),axis=1),6).tolist() for f in [61,97,145,181]}
result={'native_frames':len(r),'rate_fps':24,'movement':{},'hands':{}}
for name,a,b in [('approach',1,61),('sit',61,97),('idle',97,145),('stand',145,181),('depart',181,241)]:
    result['movement'][name]={k:stats(rows[a-1:b]) for k,rows in [('adaptive',r),('accepted_25cm',ref)]}
for side in ['L','R']:
    key='hand_gap_mm_'+side
    result['hands'][side]=dict(within_2mm_frames=spans([int(v['frame']) for v in r if v[key]<=2]),
        idle_gap_mm=[min(v[key] for v in r[96:145]),max(v[key] for v in r[96:145])],
        idle_close_vertex_count=[min(v['hand_near_2mm_'+side] for v in r[96:145]),max(v['hand_near_2mm_'+side] for v in r[96:145])],
        idle_nearest_thigh_normal_z=[min(v['thigh_normal_z_'+side] for v in r[96:145]),max(v['thigh_normal_z_'+side] for v in r[96:145])],
        max_crossing_pairs=max(values('hand_thigh_pairs_'+side)))
result.update(root_join_steps_mm=joints(r),baseline_join_steps_mm=joints(ref),
             max_self_pairs=max(values('self_pairs')), crossing_frames=spans([int(v['frame']) for v in r if v['self_pairs']]),
             max_hard_chair_pairs=max(values('hard_chair_pairs')),min_cushion_gap_mm=min(values('signed_cushion_mm')),
             cushion_contact=spans([int(v['frame']) for v in r if v['seat_pairs']]),
             max_inner_hip_pairs=max(values('inner_hip_pairs')),max_belly_thigh_pairs=max(values('belly_thigh_pairs')),
             min_belly_vertex_gap_mm=min(values('belly_vertex_gap_mm')), hip_area_p1_min=min(values('hip_area_p1')),hip_edge_p99_max=max(values('hip_p99')),
             plant_xy_max_mm=max(max(values('plant_xy_max_mm_'+s)) for s in ['L','R']),plant_floor_max_mm=max(max(values('floor_max_mm_'+s)) for s in ['L','R']),
             negative_support_frames=spans([int(v['frame']) for v in r if v['support_margin_mm']<0]),max_reimport_mm=max(values('reimport_max_mm')),
             max_corrective_step=[float(max(abs(np.diff(values('morph_'+str(i)))))) for i in range(3)])
(out/'summary.json').write_text(json.dumps(result,indent=2)+'\n')
