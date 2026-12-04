"""P3-03H seated-body refinement: a delta-mush corrective baked as one shape key for the Sit clip,
plus an optional review-chair placement offset. Works on a copy of the dressed file.
Env: H_IN (dressed blend), H_OUT_BLEND, H_ITERS (default 12), H_REPORT (json path), H_CHAIR_DY (m, default 0)."""
import bpy, os, json, numpy as np
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
me=body.data; keys=me.shape_keys; kb=keys.key_blocks
HOLD=182; SIT=range(146,183)
n=len(me.vertices)
basis=np.array([v.co[:] for v in kb['Basis'].data])
w_unique,order,index=np.unique(basis,axis=0,return_index=True,return_inverse=True)   # weld map
tri=index[np.array([p.vertices[:] for p in me.polygons])]
nw=len(w_unique)
# uniform adjacency on welded positions
e=np.unique(np.sort(tri[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1),axis=0)
deg=np.bincount(e.ravel(),minlength=nw).astype('f8')
def lap(x):
    acc=np.zeros_like(x); np.add.at(acc,e[:,0],x[e[:,1]]); np.add.at(acc,e[:,1],x[e[:,0]])
    return acc/deg[:,None]-x
LAM,MU=float(os.environ.get('H_LAM','.5')),float(os.environ.get('H_MU','-.53'))
def taubin(x,it,lam=None,mu=None):
    lam=LAM if lam is None else lam; mu=MU if mu is None else mu; x=x.copy()
    for _ in range(it): x=x+lam*lap(x); x=x+mu*lap(x)
    return x
def blur(s,it):
    for _ in range(it):
        acc=np.zeros_like(s); np.add.at(acc,e[:,0],s[e[:,1]]); np.add.at(acc,e[:,1],s[e[:,0]]); s=.5*s+.5*acc/deg
    return s
def posed():
    dg=bpy.context.evaluated_depsgraph_get(); ob=body.evaluated_get(dg)
    p=np.empty(n*3); ob.data.vertices.foreach_get('co',p); return p.reshape(-1,3)
def keyed_rest():
    r=basis.copy()
    for k in kb[1:]:
        if k.value and not k.mute: r+=k.value*(np.array([d.co[:] for d in k.data])-basis)
    return r
def skin_mats():
    # per-record linear blend matrices in the body's object space (armature modifier, linear, normalized)
    A=np.array(body.matrix_world.inverted()@rig.matrix_world)
    B={}
    for pb in rig.pose.bones:
        if pb.bone.use_deform: B[pb.name]=A@np.array(pb.matrix@pb.bone.matrix_local.inverted())@np.linalg.inv(A)
    M=np.zeros((n,4,4)); W=np.zeros(n)
    gname={g.index:g.name for g in body.vertex_groups}
    for v in me.vertices:
        for g in v.groups:
            nm=gname[g.group]
            if nm in B and g.weight>0: M[v.index]+=g.weight*B[nm]; W[v.index]+=g.weight
    return M/np.maximum(W,1e-9)[:,None,None]
area=lambda p:np.linalg.norm(np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]),axis=1)
def metrics(pw):
    tree=BVHTree.FromPolygons(pw.tolist(),tri.tolist(),all_triangles=True)
    pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not np.any(tri[i,:,None]==tri[j,None,:])]
    ar=area(pw)/area0; reg=w_unique[tri].mean(1)
    out={'self_crossings':len(pairs)}; global last_pairs; last_pairs=pairs
    for nm,(lo,hi) in {'knee':(.23,.37),'hip':(.42,.64)}.items():
        m=(reg[:,2]>lo)&(reg[:,2]<hi); out[nm+'_area_p1']=float(np.percentile(ar[m],1))
    return out
def chair_pairs(pw,dy):
    out={}
    for o in [o for o in sc.objects if o.users_collection and o.users_collection[0].name=='Contact fixture | chair']:
        mw=np.array(o.matrix_world); cv=np.array([v.co[:] for v in o.data.vertices])@mw[:3,:3].T+mw[:3,3]; cv[:,1]+=dy
        ct=BVHTree.FromPolygons(cv.tolist(),[p.vertices[:] for p in o.data.polygons])
        bw=np.array(body.matrix_world); pwW=pw@bw[:3,:3].T+bw[:3,3]
        bt=BVHTree.FromPolygons(pwW.tolist(),tri.tolist(),all_triangles=True)
        k='cushion' if 'cushion' in o.name.lower() else 'other'; out[k]=out.get(k,0)+len(bt.overlap(ct))
    return out
area0=area(w_unique)
# ---- step 1: smooth the ripples out of the existing knee-volume correctives (new candidate keys; the master is untouched)
def all_frames_crossings():
    res={}
    for f in list(range(1,141,4))+list(range(146,183,3))+[182]:
        sc.frame_set(f); res[f]=metrics(posed()[order])['self_crossings']
    return res
KIT=int(os.environ.get('H_KNEE_IT','0')); knee_rep={}
if KIT:
    knee_rep['before']=all_frames_crossings()
    for nm in ('Knee volume.L','Knee volume.R'):
        k=kb[nm]; D=(np.array([d.co[:] for d in k.data])-basis)[order]
        Ds=D.copy()
        for _ in range(KIT): Ds=Ds+.5*lap(Ds)
        knee_rep[nm]={'max_mm':[float(1000*np.linalg.norm(D,axis=1).max()),float(1000*np.linalg.norm(Ds,axis=1).max())],
                      'sum_m':[float(np.linalg.norm(D,axis=1).sum()),float(np.linalg.norm(Ds,axis=1).sum())]}
        k.data.foreach_set('co',(basis+Ds[index]).ravel())
    me.update(); knee_rep['after']=all_frames_crossings()
# ---- build the corrective at the seated hold
sc.frame_set(HOLD)
P=posed(); R=keyed_rest(); M=skin_mats()
fit=np.abs(np.einsum('nij,nj->ni',M[:,:3,:3],R)+M[:,:3,3]-P).max()
Pw=P[order]; Rw=R[order]; Mw=M[order,:3,:3]
it=int(os.environ.get('H_ITERS','12'))
detail=Rw-taubin(Rw,it)
DET=float(os.environ.get('H_DETAIL','1'))  # share of the sculpted surface detail restored inside the mask
corr=taubin(Pw,it)+DET*np.einsum('nij,nj->ni',Mw,detail)
# mask: where the seated surface is compressed or stretched, softened, legs and hips only
ar_v=np.zeros(nw); cnt=np.zeros(nw); lr=np.abs(np.log(np.maximum(area(Pw)/area0,1e-6)))
for k in range(3): np.add.at(ar_v,tri[:,k],lr); np.add.at(cnt,tri[:,k],1)
strain=np.clip((ar_v/np.maximum(cnt,1)-.12)/.30,0,1)
mask=np.clip(blur(strain,6)*1.6,0,1)
# whole thighs as well: their sculpted ridges catch grazing light once the thighs lie flat
gi={g.index:g.name for g in body.vertex_groups}; tw=np.zeros(n)
for v in me.vertices:
    for g in v.groups:
        if gi[g.group].startswith(('Thigh','Shin')): tw[v.index]+=g.weight
mask=np.maximum(mask,np.clip(blur(tw[order],4)*1.3,0,1)*float(os.environ.get('H_THIGHS','1')))
z=w_unique[:,2]; mask*=np.clip((.74-z)/.06,0,1)*np.clip((z-.10)/.05,0,1)
# keep the seat-contact patch exactly as the accepted seating work left it
mwb=np.array(body.matrix_world); PW=Pw@mwb[:3,:3].T+mwb[:3,3]
contact=((PW[:,2]<.275)&(abs(PW[:,0])<=.36)&(PW[:,1]>=.22)&(PW[:,1]<=.53)).astype(float)
mask=mask*(1-np.clip(blur(contact,6)*4,0,1))
inv=np.linalg.inv(Mw)
CHECK=(160,165,170,175,182)
before={f:None for f in (146,155)+CHECK}
for f in before: sc.frame_set(f); before[f]=metrics(posed()[order])
newk=body.shape_key_add(name='Sit | relaxed hips and knees',from_mix=False)
# drive by hip flexion through the Sit clip only (Walk and Greeting never receive it)
act=bpy.data.actions['Sit | knee shapes']; sk=bpy.data.actions['Sit | skeleton']
fc=[sk.fcurves.find('pose.bones["Thigh.L"].rotation_quaternion',index=i) for i in range(4)]
F=range(int(sk.frame_range[0]),int(sk.frame_range[1])+1)
ang=np.array([2*np.degrees(np.arccos(min(1,abs(fc[0].evaluate(f))))) for f in F]); val=np.clip(ang/ang.max(),0,1)**1.5
dst=act.fcurves.new('key_blocks["Sit | relaxed hips and knees"].value')
for f,v in zip(F,val): dst.keyframe_points.insert(f,float(v)).interpolation='LINEAR'
protect=np.zeros(nw); rounds=[]
for rnd in range(6):
    m=mask*(1-protect)
    delta_rest=np.einsum('nij,nj->ni',inv,m[:,None]*(corr-Pw))[index]
    newk.data.foreach_set('co',(basis+delta_rest).ravel()); me.update()
    hit=set(); counts={}
    for f in CHECK:
        sc.frame_set(f); r=metrics(posed()[order]); counts[f]=r['self_crossings']
        for i,j in last_pairs: hit.update(tri[i]); hit.update(tri[j])
    rounds.append(counts)
    if not hit: break
    h=np.zeros(nw); h[list(hit)]=1; protect=np.maximum(protect,np.clip(blur(h,8)*12,0,1))
delta_posed=m[:,None]*(corr-Pw)
dy=float(os.environ.get('H_CHAIR_DY','0'))
after={}
for f in before: sc.frame_set(f); after[f]=metrics(posed()[order])
sc.frame_set(HOLD); Ph=posed()
chairs={str(d):chair_pairs(Ph,d) for d in (0,-.03,-.05,-.07)}
if dy:
    for o in [o for o in sc.objects if o.users_collection and o.users_collection[0].name=='Contact fixture | chair']: o.delta_location[1]+=dy
rep={'knee_smoothing':{'iterations':KIT,**knee_rep},'lam_mu':[LAM,MU],'detail_restored':DET,'protection_rounds':rounds,'protected_positions':int((protect>.5).sum()),'skin_fit_max_m':float(fit),'iterations':it,'masked_positions':int((m>.05).sum()),'max_correction_mm':float(1000*np.linalg.norm(delta_posed,axis=1).max()),
     'p99_correction_mm':float(1000*np.percentile(np.linalg.norm(delta_posed,axis=1)[m>.05],99)),
     'before':{str(k):v for k,v in before.items()},'after':{str(k):v for k,v in after.items()},'chair_pairs_at_hold_by_dy':chairs,'chair_dy_applied':dy}
print('SITFIX',json.dumps(rep))
if os.environ.get('H_REPORT'): open(os.environ['H_REPORT'],'w').write(json.dumps(rep,indent=1))
if os.environ.get('H_NO_SIT')=='1': me.shape_keys.key_blocks['Sit | relaxed hips and knees'].mute=True
if os.environ.get('H_OUT_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['H_OUT_BLEND'],compress=False)
