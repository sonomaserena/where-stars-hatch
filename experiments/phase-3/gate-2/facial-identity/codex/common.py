import math,os
from pathlib import Path
import bpy
from mathutils import Vector
OUT=Path(os.environ['FACE_OUT'])
from timeline import TONES,N,expression
def objects():
    rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    return rig,next(o for o in rig.children if o.type=='MESH')
def stage(light,view):
    scene=bpy.context.scene
    for obj in scene.objects:
        if obj.type=='MESH' and obj!=objects()[1]:
            obj.hide_render=True
    cam=scene.camera
    close=view=='close'
    center=1.37 if close else .85
    cam.location=(0,-4,center)
    cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO';cam.data.ortho_scale=.78 if close else 4.4
    scene.render.resolution_x,scene.render.resolution_y=(360,360) if close else (375,547)
    scene.render.resolution_percentage=100
    dusk=light=='dusk'
    bg=scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.15,.18,.26,1) if dusk else (.36,.36,.36,1)
    bg.inputs[1].default_value=.36 if dusk else .55
    for obj,(pos,size,energy,col) in zip(sorted((o for o in scene.objects if o.type=='LIGHT'),key=lambda o:o.name),[
        ((-2,-3,4),2,105 if dusk else 240,(1,.68,.52)),((2,-1,2),2.5,38 if dusk else 95,(.48,.57,1)),((0,2,3),1.5,85 if dusk else 120,(.64,.68,1))]):
        obj.location=pos;obj.rotation_euler=(Vector((0,0,1))-obj.location).to_track_quat('-Z','Y').to_euler()
        obj.data.shape='DISK';obj.data.size=size;obj.data.energy=energy;obj.data.color=col if dusk else (1,1,1)
    scene.render.engine='CYCLES';scene.cycles.samples=int(os.environ.get('FACE_SAMPLES','12'))
    scene.cycles.use_denoising=False;scene.cycles.use_animated_seed=False;scene.cycles.seed=11
    scene.cycles.use_adaptive_sampling=False;scene.cycles.max_bounces=2
    scene.render.use_persistent_data=True;scene.view_settings.view_transform='AgX'
    scene.render.image_settings.file_format='PNG'
def choose(body,tone):
    body.data.materials[0]=bpy.data.materials['Study | '+tone]
