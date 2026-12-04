"""P3-03H private build: deeper brown felt skin with the original facial controls, one original knit
sweater and one original tightly coiled hairstyle, on a disposable copy of the (regenerated) integrated master.
Run: blender -b <hybrid-body.blend> --python-use-system-env --python h_build.py
Env: H_WORK (maps, masks, helpers), H_FACE (facial-study.blend), H_OUT (new private output directory)."""
import bpy, bmesh, os, sys, math, json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
WORK=os.environ['H_WORK']; FACE=os.environ['H_FACE']; OUT=os.environ['H_OUT']
sys.path.insert(0,WORK)
from hskin import deep_skin, eye_uv_mask
rng=np.random.default_rng(3)
log={}
def smooth(a,b,x):
    t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)

rig=next(o for o in bpy.data.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
assert all(abs(body.matrix_world[i][j]-(i==j))<1e-9 for i in range(4) for j in range(4))
me=body.data
P=np.array([v.co[:] for v in me.vertices]); NV=len(P)
NRM=np.array([v.normal[:] for v in me.vertices])
before={'verts':NV,'polys':len(me.polygons),'keys':[k.name for k in me.shape_keys.key_blocks],
        'rig_tracks':[t.name for t in rig.animation_data.nla_tracks]}

# ---------- 1. Original facial controls from the facial study (same vertex order) ----------
with bpy.data.libraries.load(FACE) as (src,dst):
    dst.meshes=list(src.meshes); dst.materials=['Study | Deep']; dst.actions=['Blink and smile']
fmesh=next(m for m in dst.meshes if m and m.shape_keys and 'Blink | both lids' in m.shape_keys.key_blocks)
fb=np.array([v.co[:] for v in fmesh.shape_keys.key_blocks['Basis'].data])
assert fb.shape==P.shape; log['face_basis_max_diff_m']=float(np.abs(fb-P).max())
for name in ('Blink | both lids','Smile | corners and cheeks'):
    d=np.array([v.co[:] for v in fmesh.shape_keys.key_blocks[name].data])-fb
    k=body.shape_key_add(name=name,from_mix=False); k.data.foreach_set('co',(P+d).astype('f').ravel()); k.value=0
    log[name]={'moved':int((np.linalg.norm(d,axis=1)>1e-6).sum()),'max_mm':float(np.linalg.norm(d,axis=1).max()*1000)}
ka=me.shape_keys.animation_data
tr=ka.nla_tracks.new(); tr.name='Face | Blink and smile'; tr.strips.new('Blink and smile',1,bpy.data.actions['Blink and smile']); tr.mute=True
for m in dst.meshes:
    if m and m!=me and m.users==0: bpy.data.meshes.remove(m)

# ---------- 2. Deeper brown felt skin, unchanged paint ----------
eye_png=eye_uv_mask(body,os.path.join(OUT,'eye-uv-mask.png'))
bpy.data.materials['Study | Deep'].use_fake_user=True  # keep the P3-03G control material for comparison renders
skin=deep_skin(bpy.data.materials['Study | Deep'],os.path.join(WORK,'feature-mask.png'),eye_png)
me.materials[0]=skin

# ---------- shared skinning data ----------
gnames=[g.name for g in body.vertex_groups]
Wt=np.zeros((NV,len(gnames)))
for v in me.vertices:
    for g in v.groups: Wt[v.index,g.group]=g.weight
dom=np.array(gnames,dtype=object)[Wt.argmax(1)]
bvh=BVHTree.FromPolygons([tuple(map(float,p)) for p in P],[tuple(p.vertices) for p in me.polygons])
def copy_weights(obj,src_idx,weights=None):
    for n in gnames: obj.vertex_groups.new(name=n)
    n=len(weights) if weights is not None else len(src_idx)
    for i in range(n):
        row=Wt[src_idx[i]] if weights is None else weights[i]
        for gi in np.nonzero(row>1e-6)[0]: obj.vertex_groups[gi].add([i],float(row[gi]),'REPLACE')
    mod=obj.modifiers.new('Linear skin','ARMATURE'); mod.object=rig
def bind_to_rig(obj,bone=None):
    rig.data.pose_position='REST'; bpy.context.view_layer.update()
    mw=obj.matrix_world.copy(); obj.parent=rig
    if bone: obj.parent_type='BONE'; obj.parent_bone=bone
    bpy.context.view_layer.update(); obj.matrix_world=mw
    rig.data.pose_position='POSE'; bpy.context.view_layer.update()
def image(path,noncolor=True,interp='Linear'):
    im=bpy.data.images.load(path); im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB'; im.pack(); return im

# ---------- 3. Original knit sweater (offset body shell, same skin weights) ----------
theta=np.arctan2(P[:,0],-P[:,1])                     # 0 at the front (-Y)
HEM=0.575
collar=1.040-0.030*np.clip(np.cos(theta),0,1)**2
arm_axes={}
for side in 'LR':
    a=Vector(rig.data.bones['UpperArm.'+side].head_local); b=Vector(rig.data.bones['Hand.'+side].head_local)
    arm_axes[side]=(np.array(a),np.array(b-a)/ (b-a).length,(b-a).length)
t_arm=np.zeros(NV); side_of=np.where(P[:,0]>0,'L','R')
for s,(a,ax,L) in arm_axes.items():
    m=side_of==s; t_arm[m]=(P[m]-a)@ax
CUFF={s:L-0.012 for s,(a,ax,L) in arm_axes.items()}
torso=np.isin(dom,['Spine','Pelvis'])&(P[:,2]>=HEM)&(P[:,2]<=collar)
sleeve=np.isin(dom,['UpperArm.L','Forearm.L','UpperArm.R','Forearm.R'])&(t_arm<=np.vectorize(CUFF.get)(side_of))
region=torso|sleeve
_,first,weld=np.unique(np.round(P,9),axis=0,return_index=True,return_inverse=True); weld=first[weld.ravel()]   # UV seams split the body; join coincident vertices
class _Poly:
    def __init__(s,vs): s.vertices=vs
polys=[]
for p in me.polygons:
    vs=[int(weld[v]) for v in p.vertices]
    if region[vs].all() and len(set(vs))==len(vs): polys.append(_Poly(vs))
seen_f=set(); polys=[p for p in polys if not (tuple(sorted(p.vertices)) in seen_f or seen_f.add(tuple(sorted(p.vertices))))]
# largest connected component
from collections import defaultdict
par={}
def f(x):
    while par.setdefault(x,x)!=x: par[x]=par[par[x]]; x=par[x]
    return x
for p in polys:
    vs=list(p.vertices)
    for v in vs[1:]: par[f(vs[0])]=f(v)
comp=defaultdict(int)
for p in polys: comp[f(p.vertices[0])]+=1
keep=max(comp,key=comp.get); polys=[p for p in polys if f(p.vertices[0])==keep]
src=sorted({v for p in polys for v in p.vertices}); remap={v:i for i,v in enumerate(src)}; src=np.array(src)
Q=P[src]; Nq=NRM[src]; th=theta[src]; tq=t_arm[src]; sd=side_of[src]; is_sl=sleeve[src]&~torso[src]
# distance to openings (rib bands) and ease profile
d_hem=np.where(is_sl,9,Q[:,2]-HEM); d_col=np.where(is_sl,9,collar[src]-Q[:,2])
d_cuf=np.where(is_sl,np.vectorize(CUFF.get)(sd)-tq,9)
rib=np.maximum.reduce([1-smooth(.030,.036,d_hem),1-smooth(.020,.026,d_col),1-smooth(.026,.032,d_cuf)])
ease=np.where(is_sl,.0085,.0105)
blouse=np.where(is_sl,smooth(.030,.05,d_cuf)*(1-smooth(.05,.11,d_cuf)),smooth(.030,.05,d_hem)*(1-smooth(.06,.13,d_hem)))
off=ease*(1-rib)+.0055*rib+.0045*blouse
X=Q+Nq*off[:,None]
# snap the openings to clean lines before relaxing the shell
_e=defaultdict(int)
for p_ in polys:
    vs=list(p_.vertices)
    for i in range(len(vs)): _e[tuple(sorted((remap[vs[i]],remap[vs[(i+1)%len(vs)]])))]+=1
_b=np.zeros(len(Q),bool)
for (a,b),cnt in _e.items():
    if cnt==1: _b[a]=_b[b]=True
for i in np.nonzero(_b)[0]:
    if is_sl[i]:
        a,ax,L=arm_axes[sd[i]]; X[i]+=ax*(CUFF[sd[i]]-tq[i])
    elif Q[i,2]<.7: X[i,2]=HEM-.003
    else: X[i,2]=1.040-0.030*max(math.cos(th[i]),0)**2
# relax the shell (softens sculpt detail, keeps openings), then restore minimum clearance
faces=[[remap[v] for v in p.vertices] for p in polys]
nb=defaultdict(set)
for fc in faces:
    for i in range(len(fc)): nb[fc[i]].add(fc[i-1]); nb[fc[i]].add(fc[(i+1)%len(fc)])
edges_cnt=defaultdict(int)
for fc in faces:
    for i in range(len(fc)): edges_cnt[tuple(sorted((fc[i],fc[(i+1)%len(fc)])))]+=1
boundary=np.zeros(len(Q),bool)
for (a,b),c in edges_cnt.items():
    if c==1: boundary[a]=boundary[b]=True
nbl=[np.array(sorted(nb[i])) for i in range(len(Q))]
for it in range(6):   # Taubin smoothing: softens sculpt detail without shrinking the shell
    for lam in (.5,-.53):
        avg=np.array([X[n].mean(0) for n in nbl]); X=np.where(boundary[:,None],X,X+lam*(avg-X))
pushed=0
for i in range(len(X)):
    loc,nrm,_,dist=bvh.find_nearest(Vector(X[i]))
    sgn=(Vector(X[i])-loc).dot(nrm)
    need=.004 if rib[i]>.5 else .006
    if sgn<need: X[i]=np.array(loc+nrm*need); pushed+=1
log['sweater_clearance_pushes']=pushed
sm=bpy.data.meshes.new('Sweater | knit'); sm.from_pydata(X.tolist(),[],faces); sm.update()
sw=bpy.data.objects.new('Sweater | knit',sm); bpy.context.scene.collection.objects.link(sw)
for p in sm.polygons: p.use_smooth=True
# knit UVs in metres: torso around the vertical axis, sleeves around the arm axis
uvl=sm.uv_layers.new(name='Knit')
sl_theta=np.zeros(len(Q))
for s,(a,ax,L) in arm_axes.items():
    m=(sd==s)&is_sl; r=Q[m]-a; r-= np.outer(r@ax,ax)
    up=np.array([0,0,1.]); up=up-ax*(up@ax); up/=np.linalg.norm(up); side=np.cross(ax,up)
    sl_theta[m]=np.arctan2(r@side,r@up)
for poly in sm.polygons:
    vs=list(poly.vertices); sleeve_face=is_sl[vs].sum()*2>len(vs)
    ang=np.where(sleeve_face,sl_theta[vs],th[vs]); R=.075 if sleeve_face else .30
    if ang.max()-ang.min()>math.pi: ang=np.where(ang<0,ang+2*math.pi,ang)
    v=-tq[vs] if sleeve_face else Q[vs,2]
    for li,u,vv in zip(poly.loop_indices,ang*R,v): uvl.data[li].uv=(float(u),float(vv))
at=sm.attributes.new('rib','FLOAT','POINT'); at.data.foreach_set('value',rib.astype('f'))
copy_weights(sw,src)
sol=sw.modifiers.new('Knit thickness','SOLIDIFY'); sol.thickness=.006; sol.offset=-1; sol.use_rim=True; sol.use_rim_only=True
# rolled crew collar following the neckline
bnd=np.nonzero(boundary)[0]
col_v=bnd[(~is_sl[bnd])&(Q[bnd,2]>.9)]
hem_v=bnd[(~is_sl[bnd])&(Q[bnd,2]<.7)]
log['sweater_openings']={'collar_vertices':int(len(col_v)),'hem_vertices':int(len(hem_v)),'cuff_vertices':int(len(bnd)-len(col_v)-len(hem_v))}
col_ring=list(col_v[np.argsort(th[col_v])])
C=X[col_ring]; nC=len(C); RS=12; rr=.0105
verts=[];fcs=[];wts=[];uvs=[]
centre=np.array([0,.0,1.0])
for i in range(nC):
    p=C[i]; tng=C[(i+1)%nC]-C[i-1]; tng/=np.linalg.norm(tng)
    outw=Nq[col_ring[i]]; outw=outw-tng*(outw@tng); outw/=np.linalg.norm(outw)
    upv=np.cross(tng,outw)
    if upv[2]<0: upv=-upv
    c=p+outw*(rr*.55)+upv*(rr*.45)
    for k in range(RS):
        a=2*math.pi*k/RS; verts.append(c+rr*(math.cos(a)*outw+math.sin(a)*upv)); wts.append(Wt[src[col_ring[i]]])
for i in range(nC):
    j=(i+1)%nC
    for k in range(RS):
        fcs.append([i*RS+k,j*RS+k,j*RS+(k+1)%RS,i*RS+(k+1)%RS])
cm=bpy.data.meshes.new('Sweater | rolled collar'); cm.from_pydata([list(map(float,v)) for v in verts],[],fcs); cm.update()
co=bpy.data.objects.new('Sweater | rolled collar',cm); bpy.context.scene.collection.objects.link(co)
for p in cm.polygons: p.use_smooth=True
cuv=cm.uv_layers.new(name='Knit'); arc=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.vstack([C,C[:1]]),axis=0),axis=1))])
for poly in cm.polygons:
    for li,vi in zip(poly.loop_indices,poly.vertices):
        i,k=divmod(vi,RS); cuv.data[li].uv=(float(arc[i]),float(k/RS*2*math.pi*rr*2))
ca=cm.attributes.new('rib','FLOAT','POINT'); ca.data.foreach_set('value',np.ones(len(verts),'f'))
copy_weights(co,None,weights=np.array(wts))
# knit material: rust body, cream ribs and a knitted star band across the chest
def knit_material():
    m=bpy.data.materials.new('H | Knit sweater'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links
    b=N['Principled BSDF']; uv=N.new('ShaderNodeUVMap'); uv.uv_map='Knit'
    def tex(name,scale,noncolor=True,interp='Linear'):
        mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; L.new(uv.outputs['UV'],mp.inputs['Vector'])
        t=N.new('ShaderNodeTexImage'); t.image=image(os.path.join(WORK,name),noncolor); t.interpolation=interp
        L.new(mp.outputs['Vector'],t.inputs['Vector']); return t,mp
    s=(1/.036,1/.0375,1)
    kn,_=tex('knit-stockinette-normal.png',s); rn,_=tex('knit-rib-normal.png',s)
    kc,_=tex('knit-stockinette-cavity.png',s); rc,_=tex('knit-rib-cavity.png',s)
    V0=round(.855/.0075)*.0075
    mo,mp=tex('knit-star-motif.png',(1/.099,1/.075,1),interp='Closest'); mp.inputs['Location'].default_value=(0,-V0/.075,0)
    sepuv=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['UV'],sepuv.inputs[0])
    g1=N.new('ShaderNodeMath'); g1.operation='GREATER_THAN'; g1.inputs[1].default_value=V0; L.new(sepuv.outputs['Y'],g1.inputs[0])
    g2=N.new('ShaderNodeMath'); g2.operation='LESS_THAN'; g2.inputs[1].default_value=V0+.075; L.new(sepuv.outputs['Y'],g2.inputs[0])
    band=N.new('ShaderNodeMath'); band.operation='MULTIPLY'; L.new(g1.outputs[0],band.inputs[0]); L.new(g2.outputs[0],band.inputs[1])
    motif=N.new('ShaderNodeMath'); motif.operation='MULTIPLY'; L.new(band.outputs[0],motif.inputs[0]); L.new(mo.outputs['Color'],motif.inputs[1])
    def M(op,a,b=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for k,x in enumerate((a,b)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[k].default_value=x
            else: L.new(x,n.inputs[k])
        return n.outputs[0]
    u=sepuv.outputs['X']; v=sepuv.outputs['Y']
    cosu=M('MAXIMUM',M('COSINE',M('DIVIDE',u,.30)),0.)
    col_z=M('SUBTRACT',1.040,M('MULTIPLY',.030,M('MULTIPLY',cosu,cosu)))
    is_torso=M('GREATER_THAN',v,.45)
    torso_rib=M('MAXIMUM',M('LESS_THAN',v,HEM+.034),M('GREATER_THAN',v,M('SUBTRACT',col_z,.022)))
    sleeve_rib=M('LESS_THAN',v,-(min(CUFF.values())-.030))
    ribv=M('ADD',M('MULTIPLY',is_torso,torso_rib),M('MULTIPLY',M('SUBTRACT',1.,is_torso),sleeve_rib))
    ribA=N.new('ShaderNodeAttribute'); ribA.attribute_name='rib'
    ribT=N.new('ShaderNodeMath'); ribT.operation='MAXIMUM'; L.new(ribv,ribT.inputs[0]); L.new(M('GREATER_THAN',ribA.outputs['Fac'],.99),ribT.inputs[1])
    cream=N.new('ShaderNodeMath'); cream.operation='MAXIMUM'; L.new(ribT.outputs[0],cream.inputs[0]); L.new(M('MULTIPLY',motif.outputs[0],M('MULTIPLY',is_torso,M('GREATER_THAN',M('ABSOLUTE',M('COSINE',M('DIVIDE',u,.30))),.55))),cream.inputs[1])
    col=N.new('ShaderNodeMix'); col.name='Main colour'; col.data_type='RGBA'; col.inputs['A'].default_value=(.075,.16,.07,1); col.inputs['B'].default_value=(.80,.70,.52,1)
    L.new(cream.outputs[0],col.inputs['Factor'])
    cav=N.new('ShaderNodeMix'); cav.data_type='RGBA'; L.new(ribT.outputs[0],cav.inputs['Factor']); L.new(kc.outputs['Color'],cav.inputs['A']); L.new(rc.outputs['Color'],cav.inputs['B'])
    mul=N.new('ShaderNodeMix'); mul.data_type='RGBA'; mul.blend_type='MULTIPLY'; mul.inputs['Factor'].default_value=1
    L.new(col.outputs['Result'],mul.inputs['A']); L.new(cav.outputs['Result'],mul.inputs['B']); L.new(mul.outputs['Result'],b.inputs['Base Color'])
    nm=N.new('ShaderNodeMix'); nm.data_type='RGBA'; L.new(ribT.outputs[0],nm.inputs['Factor']); L.new(kn.outputs['Color'],nm.inputs['A']); L.new(rn.outputs['Color'],nm.inputs['B'])
    nmap=N.new('ShaderNodeNormalMap'); nmap.uv_map='Knit'; nmap.inputs['Strength'].default_value=1.0
    L.new(nm.outputs['Result'],nmap.inputs['Color']); L.new(nmap.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.3
    b.inputs['Sheen Weight'].default_value=.6; b.inputs['Sheen Roughness'].default_value=.5; b.inputs['Sheen Tint'].default_value=(.9,.85,.8,1)
    return m
km=knit_material(); sm.materials.append(km); cm.materials.append(km)
bind_to_rig(sw); bind_to_rig(co)
log['sweater']={'shell_vertices':len(X),'shell_triangles':int(sum(len(p.vertices)-2 for p in sm.polygons)),
    'collar_triangles':len(fcs)*2,'torso_vertices':int((~is_sl).sum()),'sleeve_vertices':int(is_sl.sum()),
    'hem_z_m':HEM,'min_clearance_mm':[4,6]}

# ---------- 4. Original tightly coiled hairstyle (rigid on the Head bone) ----------
c=np.array([0,.025,1.41])
H_deg=np.array([0,35,60,80,95,115,140,165,180]); H_z=np.array([1.575,1.56,1.52,1.455,1.41,1.36,1.29,1.235,1.22])
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1.0)
D=np.array([v.co[:] for v in bm.verts]); D/=np.linalg.norm(D,axis=1,keepdims=True)
S=np.zeros_like(D); ok=np.zeros(len(D),bool)
for i,d in enumerate(D):
    hit,nrm,_,_=bvh.ray_cast(Vector(c),Vector(d))
    if hit: S[i]=hit; ok[i]=True
phi=np.degrees(np.abs(np.arctan2(S[:,0],-(S[:,1]-c[1]))))
above=S[:,2]-np.interp(phi,H_deg,H_z)
inreg=ok&(above>-.002)
e=smooth(0,.035,above)
T=(.026+.046*smooth(1.40,1.68,S[:,2]))*(1+.10*smooth(.0,.2,S[:,1]-c[1]))
O=S+D*(.003+T*e)[:,None]
tri=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
keepf=[t for t in tri if inreg[t].all()]
used=sorted({i for t in keepf for i in t}); rmap={v:i for i,v in enumerate(used)}
hm=bpy.data.meshes.new('Hair | coiled mass'); hm.from_pydata(O[used].tolist(),[],[[rmap[i] for i in t] for t in keepf]); hm.update()
for p in hm.polygons: p.use_smooth=True
tone=hm.attributes.new('tone','FLOAT','POINT'); tone.data.foreach_set('value',np.ones(len(used),'f'))
hair=bpy.data.objects.new('Hair | coiled mass',hm); bpy.context.scene.collection.objects.link(hair)
# coil clusters scattered over the mass, smaller and sparser toward the hairline
Ou=O[used]; Du=D[used]; eu=e[used]
tris=np.array([[rmap[i] for i in t] for t in keepf]); A=np.linalg.norm(np.cross(Ou[tris[:,1]]-Ou[tris[:,0]],Ou[tris[:,2]]-Ou[tris[:,0]]),axis=1)/2
pick=rng.choice(len(tris),size=14000,p=A/A.sum()); bc=rng.dirichlet((1,1,1),size=14000)
cand=(Ou[tris[pick]]*bc[:,:,None]).sum(1); cn=(Du[tris[pick]]*bc[:,:,None]).sum(1); ce=(eu[tris[pick]]*bc).sum(1)
placed=[]; grid=defaultdict(list); cell=.021
for i in range(14000):
    if ce[i]<.02: continue
    sp=.017*(.55+.45*ce[i]); key=tuple((cand[i]//cell).astype(int))
    near=[j for dx in (-1,0,1) for dy in (-1,0,1) for dz in (-1,0,1) for j in grid[(key[0]+dx,key[1]+dy,key[2]+dz)]]
    if any(np.linalg.norm(cand[j]-cand[i])<sp for j in near): continue
    grid[key].append(i); placed.append(i)
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=int(os.environ.get('H_CLUSTER_SUBDIV','1')),radius=1.0)
U=np.array([v.co[:] for v in bm.verts]); U/=np.linalg.norm(U,axis=1,keepdims=True); UT=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
cv=[];cf=[];ct=[]
for j,i in enumerate(placed):
    n=cn[i]/np.linalg.norm(cn[i]); r=(.0085+.0055*rng.random())*(.45+.55*ce[i])
    w=rng.normal(size=(4,3)); ph=rng.random(4)*6.28
    lump=1+.20*np.sum([np.sin(U@w[k]*2.2+ph[k]) for k in range(4)],axis=0)/2
    t1=np.cross(n,[0,0,1.]) if abs(n[2])<.9 else np.cross(n,[1.,0,0]); t1/=np.linalg.norm(t1); t2=np.cross(n,t1)
    loc=U*lump[:,None]*r; loc=loc[:,0:1]*t1+loc[:,1:2]*t2+loc[:,2:3]*n*.62
    base=len(cv); cv.extend((cand[i]-n*r*.12+loc).tolist()); cf.extend([[base+a for a in f] for f in UT]); ct.extend([.85+.3*rng.random()]*len(U))
km2=bpy.data.meshes.new('Hair | coil clusters'); km2.from_pydata(cv,[],cf); km2.update()
for p in km2.polygons: p.use_smooth=True
t2a=km2.attributes.new('tone','FLOAT','POINT'); t2a.data.foreach_set('value',np.array(ct,'f'))
coils=bpy.data.objects.new('Hair | coil clusters',km2); bpy.context.scene.collection.objects.link(coils)
def hair_material():
    m=bpy.data.materials.new('H | Coiled hair'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    at=N.new('ShaderNodeAttribute'); at.attribute_name='tone'
    col=N.new('ShaderNodeMix'); col.data_type='RGBA'; col.blend_type='MULTIPLY'; col.inputs['Factor'].default_value=1
    col.inputs['A'].default_value=(.020,.011,.008,1); L.new(at.outputs['Color'],col.inputs['B']); L.new(col.outputs['Result'],b.inputs['Base Color'])
    tc=N.new('ShaderNodeTexCoord'); vo=N.new('ShaderNodeTexVoronoi'); vo.feature='F1'; vo.inputs['Scale'].default_value=230
    L.new(tc.outputs['Object'],vo.inputs['Vector'])
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=420; L.new(tc.outputs['Object'],no.inputs['Vector'])
    add=N.new('ShaderNodeMath'); add.operation='ADD'; L.new(vo.outputs['Distance'],add.inputs[0]); L.new(no.outputs['Fac'],add.inputs[1])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.002; bp.invert=True
    L.new(add.outputs[0],bp.inputs['Height']); L.new(bp.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.62; b.inputs['Specular IOR Level'].default_value=.3
    b.inputs['Sheen Weight'].default_value=.55; b.inputs['Sheen Roughness'].default_value=.35; b.inputs['Sheen Tint'].default_value=(.55,.42,.36,1)
    return m
hmat=hair_material(); hm.materials.append(hmat); km2.materials.append(hmat)
bind_to_rig(hair,'Head'); bind_to_rig(coils,'Head')
log['hair']={'mass_triangles':len(keepf),'clusters':len(placed),'cluster_triangles':len(cf),
             'total_triangles':len(keepf)+len(cf),'hairline_deg':H_deg.tolist(),'hairline_z_m':H_z.tolist()}

# ---------- 5. Preservation checks and save ----------
after={'verts':len(me.vertices),'polys':len(me.polygons),'keys':[k.name for k in me.shape_keys.key_blocks],
       'rig_tracks':[t.name for t in rig.animation_data.nla_tracks]}
P2=np.array([v.co[:] for v in me.vertices])
log['body_rest_max_change_m']=float(np.abs(P2-P).max()); log['before']=before; log['after']=after
log['body_triangles']=int(sum(len(p.vertices)-2 for p in me.polygons))
for o in (hair,coils,sw,co): o.data.name=o.name
txt=bpy.data.texts.new('H | START HERE'); txt.write('Private P3-03H checkpoint. Body, rig, four body actions and correctives unchanged. '
 'Face | Blink and smile is a muted NLA track on the shape keys; unmute or set the two facial sliders to preview. '
 'Hair objects are rigidly parented to the Head bone; the sweater shell and rolled collar reuse the body skin weights. '
 'Skin uses the P3-03G Deep paint with a felt finish and satin painted eyes.')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'h-dressed.blend'))
json.dump(log,open(os.path.join(OUT,'build-log.json'),'w'),indent=1)
print('HBUILD',json.dumps(log))
