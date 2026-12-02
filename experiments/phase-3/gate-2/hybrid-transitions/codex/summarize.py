"""Aggregate recorded pose checks and compare planted soles with the authored world foot targets."""
import csv,json,sys
from pathlib import Path
import numpy as np
from contact_geometry import cushion_gap
out=Path(sys.argv[1])
height=json.loads((out/'fit.json').read_text())['chair_height']
rows=[{k:float(v) for k,v in r.items()} for r in csv.DictReader((out/'samples.csv').open())]
geo=np.load(out/'topology-private.npz');v,t=geo['v'],geo['t']
p=np.load(out/'points.npy',mmap_mode='r')
def ease(x):
    x=np.clip(x,0,1);return x**3*(10+x*(-15+6*x))
def targets(f):
    if 61<=f<=181:return np.zeros(2),[True,True]
    inbound=f<61
    time=(f-1)/60 if inbound else (f-181)/60
    step=min(2,int(3*time));ph=3*time-step
    sign=1 if inbound else -1
    y=np.full(2,-.32 if inbound else 0.)
    fixed=[True,True]
    for n,(foot,move) in enumerate([(0,.16),(1,.32),(0,.16)]):
        u=ease((ph-.22)/.56) if step==n else float(n<step)
        y[foot]+=sign*move*u
        if step==n and .22<ph<.78:fixed[foot]=False
    return y,fixed
slip=0.;floor_err=0.;seat_mins=[]
for i,r in enumerate(rows):
    y,planted=targets(i+1)
    for j,s in enumerate(('L','R')):
        if planted[j]:
            sole=v[((v[:,0]>0)==(s=='L'))&(v[:,2]<.005)]
            drift=np.array([r['sole_x_'+s]-sole[:,0].mean(),r['sole_y_'+s]-sole[:,1].mean()-y[j]])
            slip=max(slip,np.linalg.norm(drift))
            floor_err=max(floor_err,abs(r['sole_z_'+s]-sole[:,2].min()))
    if r['seat_pairs'] or i+1 in [90,91,92,121,151,152]:
        seat_mins.append(cushion_gap(p[i],t,height)*1000)
def span(r,a,b):return [x for x in r if a<=x['frame']<=b]
def phase_stats(rs):
    return dict(min_support_mm=min(r['support_margin_mm'] for r in rs),max_self_pairs=max(r['self_pairs'] for r in rs),
                min_belly_vertex_gap_mm=min(r['belly_vertex_gap_mm'] for r in rs), hip_edge_p99_max=max(r['hip_p99'] for r in rs),
                hip_area_p1_min=min(r['hip_area_p1'] for r in rs),max_hard_chair_pairs=max(r['hard_chair_pairs'] for r in rs))
result={'phases':{name:phase_stats(span(rows,a,b)) for name,a,b in [('approach',1,61),('sit',62,97),('idle',98,145),('stand',146,181),('depart',182,241)]}}
root=np.array([[r['root_'+k] for k in 'xyz'] for r in rows])
morph=np.array([[r['morph_'+str(j)] for j in range(3)] for r in rows])
support=[int(r['frame']) for r in rows if r['seat_pairs']]
result.update(frames=len(rows),first_last_seat_contact=[min(support),max(support)],contact_frames=len(support), max_self_pairs=max(r['self_pairs'] for r in rows),
             min_seat_signed_gap_mm=min(seat_mins),max_stance_xy_error_mm=slip*1000,max_stance_floor_error_mm=floor_err*1000,
             max_reimport_mm=max(r['reimport_max_mm'] for r in rows),max_root_step_mm=np.linalg.norm(np.diff(root,axis=0),axis=1).max()*1000,
             root_boundary_steps_mm={f:(np.linalg.norm(np.diff(root[f-2:f+1],axis=0),axis=1)*1000).tolist() for f in (61,97,145,181)},
             max_morph_weight_steps=np.max(abs(np.diff(morph,axis=0)),axis=0).tolist(),
             boundary_morph_steps={f:float(abs(np.diff(morph[f-2:f+1],axis=0)).max()) for f in (61,97,145,181)},
             max_inner_hip_pairs=max(r['inner_hip_pairs'] for r in rows),max_belly_thigh_pairs=max(r['belly_thigh_pairs'] for r in rows),
             negative_support_frames=[int(r['frame']) for r in rows if r['support_margin_mm']<0])
(out/'summary.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
