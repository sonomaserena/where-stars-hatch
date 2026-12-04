"""P3-03H finishing pass on a copy of the dressed working file:
A. remove body faces that stay hidden under the clothes in every sampled pose (fixes the underarm overlap);
B. turn the garments' rim-only thickness into real geometry, carrying every shape key;
C. bake procedural materials into images the glTF exporter can carry (skin roughness, knit, corduroy);
D. hair colour as a vertex colour attribute.
Env: H_OUT_BLEND, H_BAKE_DIR, H_REPORT."""
import bpy, bmesh, os, json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene; OUTD=os.environ['H_BAKE_DIR']; os.makedirs(OUTD,exist_ok=True)
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
me=body.data; log={}
shells=[bpy.data.objects[n] for n in ('Sweater | knit','Trousers | corduroy')]
trims=[bpy.data.objects[n] for n in ('Sweater | rolled collar','Trousers | turn-ups')]
garments=shells+trims
# ---------- A. hidden body faces ----------
basis=np.array([d.co[:] for d in me.shape_keys.key_blocks['Basis'].data])
_,order,index=np.unique(basis,axis=0,return_index=True,return_inverse=True); index=index.ravel(); nw=len(order)
def evaluated(o,no_solidify=True):
    mods=[m for m in o.modifiers if m.type=='SOLIDIFY']
    for m in mods: m.show_viewport=not no_solidify
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg); m=e.to_mesh()
    X=np.array([(o.matrix_world@v.co)[:] for v in m.vertices]); N=np.array([(o.matrix_world.to_3x3()@v.normal).normalized()[:] for v in m.vertices])
    F=[tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear()
    for m_ in mods: m_.show_viewport=True
    return X,N,F
def boundary_of(F,n):
    from collections import Counter
    c=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F for i in range(len(f)))
    b=np.zeros(n,bool)
    for (a,b_),k in c.items():
        if k==1: b[a]=b[b_]=True
    return b
covered=np.ones(nw,bool); FR=(1,70,116,165,182); per_frame={}
for f in FR:
    sc.frame_set(f)
    BX,BN,_=evaluated(body)
    BX=BX[order]; BN=BN[order]
    hit=np.zeros(nw,bool)
    for g in shells:
        GX,GN,GF=evaluated(g); tri=[]
        for p in GF: tri+= [(p[0],p[i],p[i+1]) for i in range(1,len(p)-1)]
        bt=BVHTree.FromPolygons(GX.tolist(),tri)
        bnd=GX[boundary_of(GF,len(GX))]
        from scipy.spatial import cKDTree
        kd=cKDTree(bnd)
        for i in np.nonzero(~hit)[0]:
            p=Vector(BX[i]); n=Vector(BN[i])
            for d in (n,-n):
                h=bt.ray_cast(p+d*1e-4,d,.030)
                if h[0] is not None and kd.query(np.array(h[0]))[0]>.030: hit[i]=True; break
            else:
                # grazing contact (armpit): a garment surface within 12 mm, away from any opening, also hides the skin
                h=bt.find_nearest(p,.012)
                if h[0] is not None and kd.query(np.array(h[0]))[0]>.030: hit[i]=True
    per_frame[f]=int(hit.sum()); covered&=hit
# erode the covered set by two rings so nothing near an opening is removed
tri_w=index[np.array([p.vertices[:] for p in me.polygons])]
E=np.unique(np.sort(tri_w[:,[0,1,1,2,2,0]].reshape(-1,2),axis=1),axis=0)
for _ in range(2):
    bad=~covered; nb=np.zeros(nw,bool); nb[E[bad[E[:,0]],1]]=True; nb[E[bad[E[:,1]],0]]=True; covered&=~nb
face_hidden=covered[tri_w].all(1)
log['hidden_body']={'covered_positions_by_frame':per_frame,'covered_all_frames':int(covered.sum()),'faces_removed':int(face_hidden.sum())}
bpy.context.view_layer.objects.active=body
for o in sc.objects: o.select_set(o==body)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
sel=face_hidden.astype(bool); me.polygons.foreach_set('select',sel)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='FACE'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(); bpy.ops.object.mode_set(mode='OBJECT')
log['body_after']={'vertices':len(me.vertices),'triangles':len(me.polygons),'keys':[k.name for k in me.shape_keys.key_blocks]}
# ---------- B. bake the rim thickness into each garment, keeping every key ----------
def realize(g):
    kb=g.data.shape_keys.key_blocks; arm=[m for m in g.modifiers if m.type=='ARMATURE']
    for m in arm: m.show_viewport=False
    vals={k.name:(k.value,k.mute) for k in kb}; ad=g.data.shape_keys.animation_data; tracks=[]
    for t in ad.nla_tracks: tracks.append((t.name,t.mute,[(s.name,s.frame_start,s.action) for s in t.strips]))
    for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
    for k in kb: k.value=0; k.mute=False
    dg=bpy.context.evaluated_depsgraph_get(); dg.update()
    newm=bpy.data.meshes.new_from_object(g.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    cos={}
    for k in kb[1:]:
        k.value=1; dg.update(); e=g.evaluated_get(dg); m=e.to_mesh(); cos[k.name]=np.array([v.co[:] for v in m.vertices]); e.to_mesh_clear(); k.value=0
    old=g.data; g.data=newm; newm.name=old.name
    for m in [m for m in g.modifiers if m.type=='SOLIDIFY']: g.modifiers.remove(m)
    g.shape_key_add(name='Basis',from_mix=False)
    for nm,c in cos.items():
        k=g.shape_key_add(name=nm,from_mix=False); k.data.foreach_set('co',c.ravel()); k.mute=vals[nm][1]
    ad=g.data.shape_keys.animation_data_create()
    for name,mute,strips in tracks:
        nt=ad.nla_tracks.new(); nt.name=name
        for sn,fs,a in strips: nt.strips.new(sn,int(fs),a)
        nt.mute=mute
    for m in arm: m.show_viewport=True
    return {'vertices':len(newm.vertices),'triangles':sum(len(p.vertices)-2 for p in newm.polygons),'keys':len(cos)}
log['garments']={g.name:realize(g) for g in garments}
# ---------- C. bakes ----------
sc.render.engine='CYCLES'; sc.cycles.samples=4; sc.cycles.use_denoising=False; sc.cycles.device='CPU'
rig.data.pose_position='REST'
for o in garments+[body]:
    for k in o.data.shape_keys.key_blocks: k.value=0
def new_img(name,res,noncolor):
    im=bpy.data.images.new(name,res,res,alpha=False,float_buffer=False); im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB'; return im
def bake(o,kind,img,uvname):
    for m in o.data.materials:
        n=m.node_tree.nodes; t=n.new('ShaderNodeTexImage'); t.image=img; t.name='BAKE'; n.active=t
    o.data.uv_layers.active=o.data.uv_layers[uvname]
    for x in sc.objects: x.select_set(x==o)
    bpy.context.view_layer.objects.active=o
    kw=dict(type=kind,margin=8,use_clear=True)
    if kind=='DIFFUSE': sc.render.bake.use_pass_direct=False; sc.render.bake.use_pass_indirect=False; sc.render.bake.use_pass_color=True
    if kind=='NORMAL': sc.render.bake.normal_space='TANGENT'
    bpy.ops.object.bake(**kw)
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['BAKE'])
    img.filepath_raw=os.path.join(OUTD,img.name+'.png'); img.file_format='PNG'; img.save(); img.pack()
def export_material(name,base,rough,normal,uvname,spec=.4,sheen=0.,sheen_tint=(1,1,1,1),sheen_rough=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    uv=N.new('ShaderNodeUVMap'); uv.uv_map=uvname
    def tex(img):
        t=N.new('ShaderNodeTexImage'); t.image=img; L.new(uv.outputs['UV'],t.inputs['Vector']); return t
    if isinstance(base,bpy.types.Image): L.new(tex(base).outputs['Color'],b.inputs['Base Color'])
    if rough is not None:
        t=tex(rough); L.new(t.outputs['Color'],b.inputs['Roughness'])
    if normal is not None:
        t=tex(normal); nm=N.new('ShaderNodeNormalMap'); nm.uv_map=uvname; L.new(t.outputs['Color'],nm.inputs['Color']); L.new(nm.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Metallic'].default_value=0; b.inputs['Specular IOR Level'].default_value=spec
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Tint'].default_value=sheen_tint; b.inputs['Sheen Roughness'].default_value=sheen_rough
    return m
bakes={}
# skin: paint and normal map are already images; bake only the mixed roughness
skin=me.materials[0]; skin_uv=me.uv_layers.active.name
r=new_img('skin-roughness',2048,True); bake(body,'ROUGHNESS',r,skin_uv)
paint=next(n.image for n in skin.node_tree.nodes if n.type=='TEX_IMAGE' and n.image and n.image.name.startswith('Paint'))
nimg=next(n for n in skin.node_tree.nodes if n.type=='NORMAL_MAP')
nimg=nimg.inputs['Color'].links[0].from_node.image
em=export_material('Export | Deep skin',paint,r,nimg,skin_uv,spec=.42,sheen=.12,sheen_tint=(.78,.52,.40,1),sheen_rough=.6)
me.materials[0]=em; bakes['skin']=['skin-roughness 2048 (paint and normal map reused)']
for g,res in ((bpy.data.objects['Sweater | knit'],2048),(bpy.data.objects['Trousers | corduroy'],2048),(bpy.data.objects['Sweater | rolled collar'],512),(bpy.data.objects['Trousers | turn-ups'],512)):
    for o in sc.objects: o.select_set(o==g)
    bpy.context.view_layer.objects.active=g
    keep=g.data.uv_layers.active.name
    bu=g.data.uv_layers.new(name='Bake'); g.data.uv_layers.active=bu
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    tag=g.name.split('| ')[1].replace(' ','-')
    c=new_img(f'{tag}-colour',res,False); ro=new_img(f'{tag}-roughness',res,True); no=new_img(f'{tag}-normal',res,True)
    src_mat=g.data.materials[0]
    sheen=src_mat.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value
    tint=tuple(src_mat.node_tree.nodes['Principled BSDF'].inputs['Sheen Tint'].default_value)
    bake(g,'DIFFUSE',c,'Bake'); bake(g,'ROUGHNESS',ro,'Bake'); bake(g,'NORMAL',no,'Bake')
    g.data.materials[0]=export_material('Export | '+src_mat.name.split('| ')[1]+' | '+tag,c,ro,no,'Bake',spec=.3,sheen=sheen,sheen_tint=tint)
    g.data.uv_layers.remove(g.data.uv_layers[keep])
    bakes[g.name]=[f'{tag} colour/roughness/normal {res}']
log['bakes']=bakes
# ---------- D. hair colour as vertex colour ----------
hm=bpy.data.materials['H | Coiled hair']; hb=hm.node_tree.nodes['Principled BSDF']
base=np.array([.020,.011,.008])
hx=bpy.data.materials.new('Export | Coiled hair'); hx.use_nodes=True; N=hx.node_tree.nodes; L=hx.node_tree.links; b=N['Principled BSDF']
ca=N.new('ShaderNodeVertexColor'); ca.layer_name='Col'; L.new(ca.outputs['Color'],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=hb.inputs['Roughness'].default_value; b.inputs['Sheen Weight'].default_value=hb.inputs['Sheen Weight'].default_value
b.inputs['Specular IOR Level'].default_value=hb.inputs['Specular IOR Level'].default_value
for o in [o for o in sc.objects if o.name.startswith('Hair |')]:
    t=np.array([d.value for d in o.data.attributes['tone'].data]); col=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
    col.data.foreach_set('color',np.column_stack([np.outer(t,base),np.ones(len(t))]).astype('f').ravel()); o.data.materials[0]=hx
rig.data.pose_position='POSE'
log['triangles']={o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in [body]+garments+[o for o in sc.objects if o.name.startswith('Hair |')]}
log['triangles_total']=sum(log['triangles'].values())
print('FINISH',json.dumps(log))
if os.environ.get('H_REPORT'): open(os.environ['H_REPORT'],'w').write(json.dumps(log,indent=1))
bpy.ops.wm.save_as_mainfile(filepath=os.environ['H_OUT_BLEND'],compress=False)
