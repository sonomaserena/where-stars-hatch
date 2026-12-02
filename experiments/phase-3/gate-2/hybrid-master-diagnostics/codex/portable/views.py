"""Private matched shaded views from the measured coordinates. No master is saved."""
from pathlib import Path
import os, math
import bpy
import numpy as np
from mathutils import Vector
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=False
scene.world=bpy.data.worlds.new('Fixed ambient')
scene.world.color=(.28,.28,.28)
scene.view_settings.view_transform='AgX'
def aim(o,p): o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for pos,watts in [((2,-3,4),330),((-2,-1,2),120),((1,3,3),150)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    o=bpy.context.object
    o.data.energy=watts
    o.data.size=2
    aim(o,(0,0,.8))
bpy.ops.object.camera_add()
camera=bpy.context.object
camera.data.type='ORTHO'
scene.camera=camera
rest=np.load(out/'arm-1-rest.npy')
faces=np.load(out/'arm-faces.npy')
mesh=bpy.data.meshes.new('Diagnostic surface')
mesh.from_pydata(rest.tolist(),[],faces.tolist())
mesh.update()
body=bpy.data.objects.new('Doll',mesh)
bpy.context.collection.objects.link(body)
for p in mesh.polygons: p.use_smooth=True
bpy.ops.mesh.primitive_uv_sphere_add(radius=.065,location=(.31,-.34,.89))
ball=bpy.context.object
mat=bpy.data.materials.new('Prop')
mat.diffuse_color=(.12,.34,.58,1)
ball.data.materials.append(mat)
def render(name,points,azimuth,target,span,prop=False,game=False):
    mesh.vertices.foreach_set('co',points.astype('float32').ravel())
    mesh.update()
    ball.hide_render=not prop
    a=math.radians(azimuth)
    camera.location=Vector(target)+Vector((3*math.sin(a),-3*math.cos(a),0))
    aim(camera,target)
    camera.data.ortho_scale=span
    scene.render.resolution_x,scene.render.resolution_y=(375,547) if game else (320,288)
    scene.render.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
for name in ('weights','one-corrective'):
    for f in (1,13,19,25):
        points=np.load(out/f'points-{name}-{f}.npy')
        render(f'{name}-side-{f}',points,90,(.16,.085,.29),.76)
    render(name+'-game',np.load(out/f'points-{name}-1.npy'),0,(0,0,.85),4.4,game=True)
for name in ('0-elbow85','1-elbow85','0-lift65','1-lift65','1-reach','1-fitted'):
    render('detail-'+name,np.load(out/('arm-'+name+'.npy')),52,(.20,-.10,.87),.88,prop=name.endswith(('reach','fitted')))
