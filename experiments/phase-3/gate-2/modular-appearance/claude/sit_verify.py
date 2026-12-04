import bpy, numpy as np, json
exec(open('sit_fix.py').read().split('# ---- step 1')[0])
def seat_min(p,front=.25,back=.53,width=.36):
    m=(abs(p[:,0])<=width)&(p[:,1]>=front)&(p[:,1]<=back); return float(p[m,2].min())
res={'max_crossings':0,'worst_frame':None}
for f in range(1,183,2):
    sc.frame_set(f); c=metrics(posed()[order])['self_crossings']
    if c>res['max_crossings']: res['max_crossings']=c; res['worst_frame']=f
sc.frame_set(182); P=posed(); mw=np.array(body.matrix_world); W=P@mw[:3,:3].T+mw[:3,3]
res['seat_min_z_mm']=1000*seat_min(W); res['hold']=metrics(P[order]); res['keys']=[k.name for k in kb]
print('VERIFY',json.dumps(res))
