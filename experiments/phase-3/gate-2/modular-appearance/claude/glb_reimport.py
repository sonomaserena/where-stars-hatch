"""Reimport the GLB into an empty scene, report what came back and render previews of the Review clip.
Env: H_GLB, H_OUT."""
import bpy, os, math, json
from mathutils import Vector
OUT=os.environ['H_OUT']; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=os.environ['H_GLB'])
meshes=[o for o in sc.objects if o.type=='MESH']; arm=[o for o in sc.objects if o.type=='ARMATURE']
rep={'objects':{o.name:{'triangles':sum(len(p.vertices)-2 for p in o.data.polygons),'shape_keys':len(o.data.shape_keys.key_blocks)-1 if o.data.shape_keys else 0,
      'skinned':any(m.type=='ARMATURE' for m in o.modifiers),'parent':o.parent.name if o.parent else None,'parent_bone':o.parent_bone,
      'materials':[m.name for m in o.data.materials],'images':sorted({n.image.name for m in o.data.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image})} for o in meshes},
     'armatures':[(a.name,len(a.data.bones)) for a in arm],'actions':sorted(a.name for a in bpy.data.actions)}
print('REIMPORT',json.dumps(rep))
# play the Review clip on the rig and every shape-key set
def use(anim):
    for o in arm+meshes:
        ad=(o.data.shape_keys if o.type=='MESH' and o.data.shape_keys else o).animation_data
        if not ad: continue
        tr=[t for t in ad.nla_tracks if t.name==anim or any(s.action and s.action.name.startswith(anim) for s in t.strips)]
        acts=[s.action for t in tr for s in t.strips]
        if not acts: acts=[a for a in bpy.data.actions if a.name.startswith(anim) and (a.id_root=='KEY')==(o.type=='MESH')]
        for t in ad.nla_tracks: t.mute=True
        ad.action=acts[0] if acts else None
use('Review')
ra=arm[0].animation_data.action; f0=int(ra.frame_range[0]); print('REVIEW action',ra.name,ra.frame_range[:])
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.36,.36,.36,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.55
for pos,size,energy in [((-2,-3,4),2,240),((2,-1,2),2.5,95),((0,2,3),1.5,120)]:
    l=bpy.data.objects.new('L',bpy.data.lights.new('L','AREA')); sc.collection.objects.link(l); l.location=pos; l.data.size=size; l.data.energy=energy
    l.rotation_euler=(Vector((0,0,1))-l.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); sc.collection.objects.link(cam); sc.camera=cam
sc.render.engine='CYCLES'; sc.cycles.samples=32; sc.cycles.use_denoising=False; sc.view_settings.view_transform='AgX'
def shot(name,frame,az,center=.85,span=1.92,res=(480,560),el=0):
    sc.frame_set(frame+f0-1); a=math.radians(az); e=math.radians(el); d=4
    cam.location=(d*math.sin(a)*math.cos(e),-d*math.cos(a)*math.cos(e),center+d*math.sin(e))
    cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.type='ORTHO'; cam.data.ortho_scale=span
    sc.render.resolution_x,sc.render.resolution_y=res; sc.render.filepath=os.path.join(OUT,name+'.png'); bpy.ops.render.render(write_still=True)
shot('glb-rest-front',1,0); shot('glb-rest-34',1,35); shot('glb-back',1,180); shot('glb-walk',70,35); shot('glb-greet',116,35); shot('glb-sit-hold',182,90)
shot('glb-portrait',1,0,1.30,1.10,(440,440)); shot('glb-underarm-low',116,90,.9,1.2,(440,440),-25)
