import bpy,math
from mathutils import Vector
S=bpy.context.scene
def studio():
    S.render.engine='CYCLES';S.cycles.samples=8;S.cycles.use_denoising=False;S.cycles.max_bounces=3
    S.render.resolution_x=375;S.render.resolution_y=547;S.render.resolution_percentage=100
    S.view_settings.view_transform='AgX'
    S.world=bpy.data.worlds.new('Studio sky');S.world.use_nodes=True
    bpy.ops.object.camera_add();S.camera=bpy.context.object;S.camera.name='Portrait';S.camera.data.type='ORTHO'
    for name,pos,size in [('Window',(-3,-4,5),3.2),('Bounce',(2,-3,2.8),3),('Edge',(2,2.3,3.6),2)]:
        bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.shape='DISK';o.data.size=size
        o.rotation_euler=(Vector((0,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.015));o=bpy.context.object;o.name='Studio sweep'
    m=bpy.data.materials.new('Juniper paper');m.diffuse_color=(.19,.26,.254,1);o.data.materials.append(m)
if 'Portrait' not in bpy.data.objects:studio()
def frame_view(view,light):
    camera=S.camera
    span,z,az,el={'close':(1.02,1.59,9,4),'game':(4.4,1.05,0,15.4),'profile':(2.26,1.02,88,4),'front':(2.26,1.02,0,3),'three-quarter':(2.26,1.02,31,6),'clearance':(2.45,1.08,-24,5),'textile':(.69,.993,0,3)}[view]
    az=math.radians(az);el=math.radians(el);target=Vector((0,0,z))
    camera.location=target+6.223*Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.ortho_scale=span
    dusk=light=='dusk'
    for name,n,d,c in [('Window',365,230,(1,.61,.42)),('Bounce',125,90,(.49,.60,1)),('Edge',290,280,(1,.66,.46))]:
        o=bpy.data.objects[name];o.data.energy=d if dusk else n;o.data.color=c if dusk else (1,.95,.88)
    bg=S.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.37,.47,1,1) if dusk else (1,1,1,1);bg.inputs[1].default_value=.29 if dusk else .28
def capture(view,light,path):
    frame_view(view,light);S.render.filepath=str(path);bpy.ops.render.render(write_still=True)
frame_view('three-quarter','neutral')
