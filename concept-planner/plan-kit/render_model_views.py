import bpy, sys, math, mathutils
argv=sys.argv[sys.argv.index('--')+1:]; glb,out=argv
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
pts=[o.matrix_world@mathutils.Vector(c) for o in objs for c in o.bound_box]
mn=mathutils.Vector((min(p.x for p in pts),min(p.y for p in pts),min(p.z for p in pts)))
mx=mathutils.Vector((max(p.x for p in pts),max(p.y for p in pts),max(p.z for p in pts)))
c=(mn+mx)/2; size=max(mx-mn)
print('DIMS',tuple(round(v,3) for v in (mx-mn)))
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; sc.cycles.use_denoising=False
m=bpy.data.materials.new('clay'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0.85,0.78,0.7,1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=0.8
for o in objs:
  o.data.materials.clear(); o.data.materials.append(m)
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sun.data.energy=3; sun.rotation_euler=(0.7,0.2,-0.6); sc.collection.objects.link(sun)
sc.render.resolution_x=600; sc.render.resolution_y=600; sc.render.film_transparent=False
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(0.95,0.92,0.86,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=0.8
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=size*1.25
import os
# figure forward axis: glTF imports Y-up -> Blender Z-up, front usually -Y
views={'front':(0,-1),'three-quarter':(-0.7071,-0.7071),'side':(-1,0),'back':(0,1)}
for name,(x,y) in views.items():
  d=mathutils.Vector((x,y,0.15)).normalized()
  cam.location=c+d*size*3
  cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
  sc.render.filepath=f'{out}-{name}.png'; bpy.ops.render.render(write_still=True)
