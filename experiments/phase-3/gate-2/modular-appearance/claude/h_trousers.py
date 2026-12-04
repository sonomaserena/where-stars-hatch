"""P3-03H trousers: original soft corduroy trousers grown from the body (waist under the sweater, turn-ups above
the feet), skinned with the body's weights, plus transfer of every body shape key (seat, knee, sit corrective)
onto all garments so the clothes follow the body's correctives. Works on a copy; saves to H_OUT_BLEND.
Env: H_OUT_BLEND, H_REPORT."""
import bpy, os, math, json, numpy as np
from collections import defaultdict
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
me=body.data; kb=me.shape_keys.key_blocks
def smooth(a,b,x):
    t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
P=np.array([d.co[:] for d in kb['Basis'].data]); NV=len(P)
rig.data.pose_position='REST'
bpy.context.view_layer.update()
NRM=np.array([v.normal[:] for v in me.vertices])
gnames=[g.name for g in body.vertex_groups]
Wt=np.zeros((NV,len(gnames)))
for v in me.vertices:
    for g in v.groups: Wt[v.index,g.group]=g.weight
dom=np.array(gnames,dtype=object)[Wt.argmax(1)]
tris=[tuple(p.vertices) for p in me.polygons]
bvh=BVHTree.FromPolygons([tuple(map(float,p)) for p in P],tris)
log={}
WAIST,CUFFZ=.640,.190
log['foot_dominant_max_z']=float(P[dom.astype(str)=='Foot.L',2].max())
region=np.isin(dom,['Pelvis','Spine','Thigh.L','Thigh.R','Shin.L','Shin.R'])&(P[:,2]>=CUFFZ)&(P[:,2]<=WAIST)
_,first,weld=np.unique(np.round(P,9),axis=0,return_index=True,return_inverse=True); weld=first[weld.ravel()]
polys=[]; seen=set()
for p in me.polygons:
    vs=[int(weld[v]) for v in p.vertices]
    if region[vs].all() and len(set(vs))==len(vs):
        key=tuple(sorted(vs))
        if key not in seen: seen.add(key); polys.append(vs)
par={}
def f(x):
    while par.setdefault(x,x)!=x: par[x]=par[par[x]]; x=par[x]
    return x
for vs in polys:
    for v in vs[1:]: par[f(vs[0])]=f(v)
comp=defaultdict(int)
for vs in polys: comp[f(vs[0])]+=1
keep=max(comp,key=comp.get); polys=[vs for vs in polys if f(vs[0])==keep]
src=np.array(sorted({v for vs in polys for v in vs})); remap={v:i for i,v in enumerate(src)}
faces=[[remap[v] for v in vs] for vs in polys]
Q=P[src]; Nq=NRM[src]
ecnt=defaultdict(int)
for fc in faces:
    for i in range(len(fc)): ecnt[tuple(sorted((fc[i],fc[(i+1)%len(fc)])))]+=1
boundary=np.zeros(len(Q),bool)
for (a,b),c in ecnt.items():
    if c==1: boundary[a]=boundary[b]=True
# ease: roomy legs, snug waist zone tucked under the sweater, slight fullness above the turn-ups
z=Q[:,2]
ease=.0065+(.0030-.0065)*smooth(.55,.60,z)+.002*(1-smooth(CUFFZ+.01,CUFFZ+.08,z))
X=Q+Nq*ease[:,None]
waist_b=boundary&(z>.45); cuff_b=boundary&(z<.35)
X[waist_b,2]=WAIST; X[cuff_b,2]=CUFFZ
nb=defaultdict(set)
for fc in faces:
    for i in range(len(fc)): nb[fc[i]].add(fc[i-1]); nb[fc[i]].add(fc[(i+1)%len(fc)])
nbl=[np.array(sorted(nb[i])) for i in range(len(Q))]
for it in range(8):
    for lam in (.5,-.53):
        avg=np.array([X[n].mean(0) for n in nbl]); X=np.where(boundary[:,None],X,X+lam*(avg-X))
pushed=0
for i in range(len(X)):
    loc,nrm,_,dist=bvh.find_nearest(Vector(X[i])); need=.0025 if z[i]>.56 else .0045
    if (Vector(X[i])-loc).dot(nrm)<need: X[i]=np.array(loc+nrm*need); pushed+=1
log['trousers']={'vertices':int(len(X)),'faces':len(faces),'clearance_pushes':pushed,'waist_vertices':int(waist_b.sum()),'cuff_vertices':int(cuff_b.sum()),'waist_z':WAIST,'cuff_z':CUFFZ}
tm=bpy.data.meshes.new('Trousers | corduroy'); tm.from_pydata(X.tolist(),[],faces); tm.update()
tr=bpy.data.objects.new('Trousers | corduroy',tm); sc.collection.objects.link(tr)
for p in tm.polygons: p.use_smooth=True
# UVs in metres: around each leg's axis below the crotch, around the body axis above it; v runs up the leg
uvl=tm.uv_layers.new(name='Cord')
for poly in tm.polygons:
    vs=list(poly.vertices); q=Q[vs]; leg=np.abs(q[:,0]).mean()>.06
    cx=np.sign(q[:,0].mean())*.165 if leg else 0.; R=.10 if leg else .25
    ang=np.arctan2(q[:,0]-cx,-q[:,1])
    if ang.max()-ang.min()>math.pi: ang=np.where(ang<0,ang+2*math.pi,ang)
    for li,u,vv in zip(poly.loop_indices,ang*R,q[:,2]): uvl.data[li].uv=(float(u),float(vv))
def skin(obj,rows):
    for n in gnames: obj.vertex_groups.new(name=n)
    for i,row in enumerate(rows):
        for gi in np.nonzero(row>1e-6)[0]: obj.vertex_groups[gi].add([i],float(row[gi]),'REPLACE')
    m=obj.modifiers.new('Linear skin','ARMATURE'); m.object=rig
FOOT=[i for i,n in enumerate(gnames) if n.startswith('Foot')]
SHIN={'L':gnames.index('Shin.L'),'R':gnames.index('Shin.R')}
def no_feet(rows,xs=None):
    rows=np.array(rows,float).copy(); rows[:,FOOT]=0
    if xs is not None:                                  # each trouser leg follows its own leg only
        for side,other in (('L','R'),('R','L')):
            m=(np.asarray(xs)*(1 if side=='L' else -1))>.03
            for nm in (f'Thigh.{other}',f'Shin.{other}'): rows[m,gnames.index(nm)]=0
    empty=rows.sum(1)<1e-6
    if empty.any():                                    # points that only followed a foot now follow the shin
        for i in np.nonzero(empty)[0]: rows[i,SHIN['L' if xs[i]>0 else 'R']]=1
    return rows/rows.sum(1,keepdims=True)
TW=no_feet(Wt[src],Q[:,0])
for nm in ('Thigh.L','Thigh.R'): TW[:,gnames.index(nm)]*=smooth(.235,.275,Q[:,2])   # below the knee the cloth follows the shin
TW/=TW.sum(1,keepdims=True)
_E=np.array(sorted({tuple(sorted((fc[i],fc[(i+1)%len(fc)]))) for fc in faces for i in range(len(fc))}))
for _ in range(3):                                      # light weight smoothing over the cloth removes isolated outliers
    acc=np.zeros_like(TW); cnt=np.zeros(len(TW)); np.add.at(acc,_E[:,0],TW[_E[:,1]]); np.add.at(acc,_E[:,1],TW[_E[:,0]])
    np.add.at(cnt,_E[:,0],1); np.add.at(cnt,_E[:,1],1); TW=.5*TW+.5*acc/cnt[:,None]
skin(tr,TW)
log['trouser_points_moved_from_foot_to_shin']=int((np.array(Wt[src])[:,[i for i in range(len(gnames)) if i not in FOOT]].sum(1)<1e-6).sum())
sol=tr.modifiers.new('Cord thickness','SOLIDIFY'); sol.thickness=.005; sol.offset=-1; sol.use_rim=True; sol.use_rim_only=True
# rolled turn-ups at the two cuffs
verts=[];fcs=[];wts=[];RS=10;rr=.0105;base=0
for s in (1,-1):
    ring=np.nonzero(cuff_b&(np.sign(Q[:,0])==s))[0]
    ring=ring[np.argsort(np.arctan2(Q[ring,0]-s*.165,-Q[ring,1]))]; C=X[ring]; nC=len(C)
    for i in range(nC):
        out=Nq[ring[i]].copy(); out[2]=0; out/=np.linalg.norm(out); up=np.array([0,0,1.])
        c=C[i]+out*(rr*.55)+up*(rr*.35)
        for k in range(RS):
            a=2*math.pi*k/RS; verts.append(c+rr*(math.cos(a)*out+math.sin(a)*up)); wts.append(TW[ring[i]])
    for i in range(nC):
        j=(i+1)%nC
        for k in range(RS): fcs.append([base+i*RS+k,base+j*RS+k,base+j*RS+(k+1)%RS,base+i*RS+(k+1)%RS])
    base+=nC*RS
cm=bpy.data.meshes.new('Trousers | turn-ups'); cm.from_pydata([list(map(float,v)) for v in verts],[],fcs); cm.update()
cu=bpy.data.objects.new('Trousers | turn-ups',cm); sc.collection.objects.link(cu)
for p in cm.polygons: p.use_smooth=True
cuv=cm.uv_layers.new(name='Cord')
for poly in cm.polygons:
    for li,vi in zip(poly.loop_indices,poly.vertices):
        i,k=divmod(vi,RS); cuv.data[li].uv=(float(i*.006),float(k/RS*2*math.pi*rr))
skin(cu,np.array(wts))
log['turn_up_triangles']=len(fcs)*2
# corduroy material: navy, vertical wales with soft sheen
mat=bpy.data.materials.new('H | Corduroy trousers'); mat.use_nodes=True; N=mat.node_tree.nodes; L=mat.node_tree.links
b=N['Principled BSDF']; uv=N.new('ShaderNodeUVMap'); uv.uv_map='Cord'; sep=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['UV'],sep.inputs[0])
def M(op,a,bb=None):
    n=N.new('ShaderNodeMath'); n.operation=op
    for k,x in enumerate((a,bb)):
        if x is None: continue
        if isinstance(x,(int,float)): n.inputs[k].default_value=x
        else: L.new(x,n.inputs[k])
    return n.outputs[0]
WALE=.0042
ridge=M('POWER',M('ABSOLUTE',M('SINE',M('MULTIPLY',sep.outputs['X'],math.pi/WALE))),.6)
noise=N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=900; noise.inputs['Detail'].default_value=4; L.new(uv.outputs['UV'],noise.inputs['Vector'])
h=M('ADD',ridge,M('MULTIPLY',noise.outputs['Fac'],.25))
bump=N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.28; bump.inputs['Distance'].default_value=.0015; L.new(h,bump.inputs['Height']); L.new(bump.outputs['Normal'],b.inputs['Normal'])
col=N.new('ShaderNodeMix'); col.name='Main colour'; col.data_type='RGBA'; col.inputs['A'].default_value=(.017,.022,.055,1); col.inputs['B'].default_value=(.026,.034,.082,1)
L.new(ridge,col.inputs['Factor']); L.new(col.outputs['Result'],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=.82; b.inputs['Sheen Weight'].default_value=.7; b.inputs['Sheen Roughness'].default_value=.45; b.inputs['Sheen Tint'].default_value=(.55,.62,.9,1)
b.inputs['Specular IOR Level'].default_value=.3
tm.materials.append(mat); cm.materials.append(mat)
for o in (tr,cu):
    mw=o.matrix_world.copy(); o.parent=rig; o.matrix_world=mw
rig.data.pose_position='POSE'; bpy.context.view_layer.update()
# ---- transfer every body shape key onto every garment (barycentric on the nearest body triangle at rest)
D={k.name:np.array([d.co[:] for d in k.data])-P for k in kb[1:]}
src_tracks=me.shape_keys.animation_data.nla_tracks
garments=[o for o in sc.objects if o.type=='MESH' and o.name.startswith(('Sweater |','Trousers |'))]
SHELL={'Sweater | rolled collar':'Sweater | knit','Trousers | turn-ups':'Trousers | corduroy'}
garments.sort(key=lambda o: o.name in SHELL)          # shells first; trims then follow their own shell
def bary(bt,TP,TT,p):
    loc,nrm,fi,d=bt.find_nearest(Vector(p)); t=TT[fi]; a,bb,c=(TP[j] for j in t); l=np.array(loc)
    v0,v1,v2=bb-a,c-a,l-a; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; den=d00*d11-d01*d01
    w1=(d11*d20-d01*d21)/den; w2=(d00*d21-d01*d20)/den; return t,(1-w1-w2,w1,w2),d
def skin_rows(obj):
    n=len(obj.data.vertices); W=np.zeros((n,len(gnames))); gi={g.index:gnames.index(g.name) for g in obj.vertex_groups}
    for v in obj.data.vertices:
        for g in v.groups: W[v.index,gi[g.group]]=g.weight
    return W
def sit_push(g,need=.004,frame=182):
    """At the seated hold, push trouser points that sit inside or too close to the body out to `need`,
    smooth the push over the cloth, and bake it into the garment's sit key in rest space."""
    sc.frame_set(frame); dg=bpy.context.evaluated_depsgraph_get()
    mods=[m for m in g.modifiers if m.type=='SOLIDIFY']
    for m in mods: m.show_viewport=False
    dg.update(); be=body.evaluated_get(dg); bt=BVHTree.FromObject(be,dg); ge=g.evaluated_get(dg); gm=ge.to_mesh()
    X=np.array([v.co[:] for v in gm.vertices]); ge.to_mesh_clear()
    push=np.zeros_like(X); bad=0
    for i,p in enumerate(X):
        loc,nrm,_,d=bt.find_nearest(Vector(p)); sd=(Vector(p)-loc).dot(nrm)
        if sd<need: push[i]=np.array(nrm)*(need-sd); bad+=1
    for _ in range(3):                                   # spread so the cloth lifts smoothly, never less than needed
        acc=np.zeros_like(push); cnt=np.zeros(len(push))
        for a_,b_ in TE: acc[a_]+=push[b_]; acc[b_]+=push[a_]; cnt[a_]+=1; cnt[b_]+=1
        avg=acc/np.maximum(cnt,1)[:,None]
        push=np.where((np.linalg.norm(avg,axis=1)>np.linalg.norm(push,axis=1))[:,None],avg,push)
    zr=np.array([v.co[2] for v in g.data.vertices]); push*=smooth(CUFFZ+.025,CUFFZ+.07,zr)[:,None]   # cuffs may rest on the feet
    A=np.array(g.matrix_world.inverted()@rig.matrix_world); B={}
    for pb in rig.pose.bones:
        if pb.bone.use_deform: B[pb.name]=A@np.array(pb.matrix@pb.bone.matrix_local.inverted())@np.linalg.inv(A)
    W=skin_rows(g); M=np.zeros((len(X),3,3))
    for j,nm in enumerate(gnames):
        if nm in B and W[:,j].any(): M+=W[:,j,None,None]*B[nm][:3,:3]
    rest_d=np.einsum('nij,nj->ni',np.linalg.inv(M),push)
    k=g.data.shape_keys.key_blocks['Sit | relaxed hips and knees']
    co=np.array([d.co[:] for d in k.data])+rest_d; k.data.foreach_set('co',co.ravel())
    shellD[g.name]['Sit | relaxed hips and knees']=shellD[g.name]['Sit | relaxed hips and knees']+rest_d
    for m in mods: m.show_viewport=True
    return {'points_pushed':bad,'max_push_mm':float(1000*np.linalg.norm(push,axis=1).max())}
xfer={}; shellD={}
TE=np.array(sorted({tuple(sorted((p.vertices[i],p.vertices[(i+1)%len(p.vertices)]))) for p in tm.polygons for i in range(len(p.vertices))}))
for g in garments:
    G=np.array([v.co[:] for v in g.data.vertices])
    if g.name in SHELL:
        sh=bpy.data.objects[SHELL[g.name]]; TP=np.array([v.co[:] for v in sh.data.vertices])
        TT=[tuple(p.vertices) for p in sh.data.polygons]; tri_l=[]
        for t in TT: tri_l+= [(t[0],t[i],t[i+1]) for i in range(1,len(t)-1)]
        bt=BVHTree.FromPolygons(TP.tolist(),tri_l); TT=tri_l; DD=shellD[sh.name]
    else:
        TP,TT,bt,DD=P,tris,bvh,D
    idx=np.zeros((len(G),3),int); bc=np.zeros((len(G),3)); dist=np.zeros(len(G))
    for i,p in enumerate(G): idx[i],bc[i],dist[i]=bary(bt,TP,TT,p)
    if not g.data.shape_keys: g.shape_key_add(name='Basis',from_mix=False)
    shellD[g.name]={}
    for k in kb[1:]:
        delta=(DD[k.name][idx]*bc[:,:,None]).sum(1)
        if g.name=='Trousers | corduroy':                 # even out the transferred bend along the cloth
            for _ in range(4):
                acc=np.zeros_like(delta); cnt=np.zeros(len(delta))
                for a_,b_ in TE: acc[a_]+=delta[b_]; acc[b_]+=delta[a_]; cnt[a_]+=1; cnt[b_]+=1
                delta=.5*delta+.5*acc/np.maximum(cnt,1)[:,None]
        shellD[g.name][k.name]=delta
        gk=g.shape_key_add(name=k.name,from_mix=False); gk.data.foreach_set('co',(G+delta).ravel()); gk.value=0; gk.mute=k.mute
    ad=g.data.shape_keys.animation_data_create()
    for t in src_tracks:
        nt=ad.nla_tracks.new(); nt.name=t.name
        for s_ in t.strips:
            ns=nt.strips.new(s_.name,int(s_.frame_start),s_.action)
            for a in ('frame_end','action_frame_start','action_frame_end','scale','repeat','blend_type','extrapolation','blend_in','blend_out','mute'):
                try: setattr(ns,a,getattr(s_,a))
                except Exception: pass
        nt.mute=t.mute
    if g.name=='Trousers | corduroy': log['sit_clearance_corrective']=sit_push(g)
    xfer[g.name]={'vertices':len(G),'source':SHELL.get(g.name,'body'),'nearest_mm_p99':float(np.percentile(dist,99)*1000)}
log['garment_key_transfer']=xfer
# ---- checks: garment clearance from the body at sample frames (shell only, no thickness)
def clearance(obj,frame):
    sc.frame_set(frame); dg=bpy.context.evaluated_depsgraph_get()
    mods=[m for m in obj.modifiers if m.type=='SOLIDIFY']
    for m in mods: m.show_viewport=False
    dg.update(); be=body.evaluated_get(dg); bt=BVHTree.FromObject(be,dg); ge=obj.evaluated_get(dg); gm=ge.to_mesh()
    inv=body.matrix_world.inverted(); mw=obj.matrix_world; s=[]
    for v in gm.vertices:
        p=inv@(mw@v.co); loc,n,i,d=bt.find_nearest(p); s.append((p-loc).dot(n)*1000)
    ge.to_mesh_clear()
    for m in mods: m.show_viewport=True
    s=np.array(s); global last_s; last_s=s; return {'inside':int((s<0).sum()),'p1_mm':round(float(np.percentile(s,1)),2),'min_mm':round(float(s.min()),2)}
chk={}
for o in (tr,bpy.data.objects['Sweater | knit']):
    chk[o.name]={lab:clearance(o,f) for lab,f in (('rest',1),('walk_mid',70),('greet_peak',116),('sit_mid',165),('sit',182))}
log['clearance']=chk
sc.frame_set(182); _=clearance(tr,182); G=np.array([v.co[:] for v in tr.data.vertices]); ins=last_s<0
sc.frame_set(70); _=clearance(tr,70); ins=last_s<0
log['trousers_inside_at_walk70_rest_coords']={'z_pct':np.percentile(G[ins,2],[5,50,95]).round(3).tolist(),'absx_pct':np.percentile(abs(G[ins,0]),[5,50,95]).round(3).tolist(),'y_pct':np.percentile(G[ins,1],[5,50,95]).round(3).tolist()} if ins.any() else {}
sc.frame_set(182); _=clearance(tr,182); ins=last_s<0
log['trousers_inside_at_sit_rest_coords']={'z_pct':np.percentile(G[ins,2],[5,50,95]).round(3).tolist(),'y_pct':np.percentile(G[ins,1],[5,50,95]).round(3).tolist(),'absx_pct':np.percentile(abs(G[ins,0]),[5,50,95]).round(3).tolist()} if ins.any() else {}
print('TROUSERS',json.dumps(log))
if os.environ.get('H_REPORT'): open(os.environ['H_REPORT'],'w').write(json.dumps(log,indent=1))
if os.environ.get('H_OUT_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['H_OUT_BLEND'],compress=False)
