"""Visibility check by flat ID renders: body outside / body inside (a hole), garment outside / inside, hair, empty.
Renders many views and frames; writes per-view pixel counts and the ID images. Env: H_OUT (dir), H_REPORT."""
import bpy, os, math, json, numpy as np
from mathutils import Vector
sc=bpy.context.scene; OUT=os.environ['H_OUT']; os.makedirs(OUT,exist_ok=True)
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
for o in sc.objects:
    if o.type=='MESH' and not o.name.startswith(('Felt doll','Sweater |','Trousers |','Hair |')): o.hide_render=True
def flat(name,front,back):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear()
    o=N.new('ShaderNodeOutputMaterial'); g=N.new('ShaderNodeNewGeometry'); mx=N.new('ShaderNodeMixShader')
    a=N.new('ShaderNodeEmission'); a.inputs[0].default_value=(*front,1); b=N.new('ShaderNodeEmission'); b.inputs[0].default_value=(*back,1)
    L.new(g.outputs['Backfacing'],mx.inputs[0]); L.new(a.outputs[0],mx.inputs[1]); L.new(b.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
MB=flat('id body',(1,0,0),(1,1,0)); MG=flat('id garment',(0,1,0),(1,0,1)); MH=flat('id hair',(0,0,1),(0,0,1))
for o in sc.objects:
    if o.type!='MESH': continue
    m=MB if 'Felt doll' in o.name else MG if o.name.startswith(('Sweater','Trousers')) else MH if o.name.startswith('Hair') else None
    if m:
        for i in range(len(o.material_slots)): o.material_slots[i].link='OBJECT'; o.material_slots[i].material=m
sc.world.node_tree.nodes['Background'].inputs[1].default_value=0
sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.cycles.pixel_filter_type='BOX'; sc.cycles.filter_width=.01
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.render.film_transparent=False
sc.render.resolution_x,sc.render.resolution_y=420,620; sc.render.resolution_percentage=100; sc.render.image_settings.file_format='PNG'
cam=sc.camera
def place(az,el,center=.85,span=1.95):
    a=math.radians(az); e=math.radians(el); d=4
    cam.location=(d*math.sin(a)*math.cos(e),-d*math.cos(a)*math.cos(e),center+d*math.sin(e))
    cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.type='ORTHO'; cam.data.ortho_scale=span
CODES={'body':(255,0,0),'hole_into_body':(255,255,0),'garment':(0,255,0),'garment_inside':(255,0,255),'hair':(0,0,255)}
rep={}
for f in (1,70,116,182):
    sc.frame_set(f)
    for az in range(0,360,45):
        for el in (-25,0,30):
            place(az,el); fn=os.path.join(OUT,f'f{f:03d}-a{az:03d}-e{el:+03d}.png'); sc.render.filepath=fn; bpy.ops.render.render(write_still=True)
            im=bpy.data.images.load(fn); px=(np.array(im.pixels[:]).reshape(-1,4)[:,:3]*255+.5).astype(int); bpy.data.images.remove(im)
            rep[os.path.basename(fn)]={k:int(np.all(np.abs(px-np.array(c))<8,axis=1).sum()) for k,c in CODES.items()}
print('VIS',json.dumps({k:sum(v[k] for v in rep.values()) for k in CODES}))
open(os.environ['H_REPORT'],'w').write(json.dumps(rep,indent=1))
