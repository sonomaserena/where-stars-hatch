"""Prepare a private, self-contained review scene with a fitted chair and playable action reel."""
import os,json,math
from pathlib import Path
import bpy
from mathutils import Vector
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
scene=bpy.context.scene
body=next(o for o in scene.objects if o.type=='MESH')
rig=body.parent
keys=body.data.shape_keys
seat_top=.250
chair=bpy.data.collections.new('Contact fixture | chair')
scene.collection.children.link(chair)
def material(name,color,roughness):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Roughness'].default_value=roughness
    return m
wood=material('Chair | smoked honey wood',(.21,.095,.044),.66)
pad=material('Chair | muted blue wool',(.077,.18,.19),.88)
def box(name,center,size,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=center)
    o=bpy.context.object
    o.name=name
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for coll in list(o.users_collection): coll.objects.unlink(o)
    chair.objects.link(o)
    o.data.materials.append(mat)
    return o
# A rolled front lip avoids a sharp leading edge behind the knees.
profile=[(.25,.235),(.263,.245),(.28,seat_top),(.53,seat_top)]
section=profile+[(.53,seat_top-.045),(.25,seat_top-.045)]
verts=[(x,y,z) for x in (-.36,.36) for y,z in section]
count=len(section)
faces=[tuple(range(count)),tuple(reversed(range(count,2*count)))]
for k in range(count):
    j=(k+1)%count
    faces.append((k,k+count,j+count,j))
mesh=bpy.data.meshes.new('Seat cushion')
mesh.from_pydata(verts,[],faces)
mesh.update()
cushion=bpy.data.objects.new('Seat cushion',mesh)
chair.objects.link(cushion)
mesh.materials.append(pad)
for x in (-.32,.32):
    for y in (.273,.507):
        box('Chair leg',(x,y,(seat_top-.045)/2),(.045,.042,seat_top-.045),wood)
    box('Chair back upright',(x,.547,(seat_top+.66)/2),(.042,.034,.66-seat_top),wood)
box('Chair backrest',(0,.547,.62),(.68,.034,.115),wood)
# Arrange editable strips sequentially in addition to the original named clip tracks.
# Users can inspect all four actions by pressing Play once, or edit the stashed source actions.
for obj in (rig,keys):
    data=obj.animation_data
    actions={}
    for track in data.nla_tracks:
        actions[track.name]=track.strips[0].action
        track.mute=True
    reel=data.nla_tracks.new()
    reel.name='Review | four clips'
    for name,start in [('Idle',1),('Walk',54),('Greeting',92),('Sit',146)]:
        strip=reel.strips.new(name,start,actions[name])
        strip.extrapolation='NOTHING'
        strip.name=name
for name,start in [('Idle',1),('Walk | travels 0.32 m',54),('Greeting',92),('Sit | fixed chair',146)]:
    scene.timeline_markers.new(name,frame=start)
scene.frame_start,scene.frame_end=1,182
# The chair belongs to the sitting clip; keep the fixture available in the Outliner.
for o in chair.objects:
    for f,hidden in [(1,True),(145,True),(146,False),(182,False)]:
        o.hide_render=hidden
        o.keyframe_insert(data_path='hide_render',frame=f)
        o.hide_viewport=hidden
        o.keyframe_insert(data_path='hide_viewport',frame=f)
scene.frame_set(1)
def aim(o,point): o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(2.1,-4,1.6))
cam=bpy.context.object
cam.name='Review camera'
cam.data.type='ORTHO'
cam.data.ortho_scale=2.12
aim(cam,(0,0,.85))
scene.camera=cam
for pos,power,size in [((-2,-3,3.8),250,2.1),((2,-1,2),115,2.6),((1,2,3),155,1.8)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    light=bpy.context.object
    light.data.energy=power
    light.data.size=size
    aim(light,(0,0,.9))
scene.world=bpy.data.worlds.new('Soft studio')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.27,.31,.34,1)
bg.inputs[1].default_value=.55
bpy.ops.mesh.primitive_plane_add(size=200)
floor=bpy.context.object
floor.name='Review floor'
floor.data.materials.append(material('Studio floor',(.135,.17,.185),.85))
floor.location.z=-.0002
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.use_denoising=False
scene.render.resolution_x=480
scene.render.resolution_y=520
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
rig.show_in_front=False
for label in ('Axial','Left limbs','Right limbs'):
    collection=rig.data.collections.new(label)
    for b in rig.data.bones:
        region='Left limbs' if b.name.endswith('.L') else 'Right limbs' if b.name.endswith('.R') else 'Axial'
        if region==label:
            collection.assign(b)
            b.color.palette={'Axial':'THEME04','Left limbs':'THEME03','Right limbs':'THEME02'}[label]
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.region_3d.view_perspective='CAMERA'
        sp.overlay.show_overlays=False
        sp.shading.color_type='TEXTURE'
info=bpy.data.texts.new('START HERE | editing and recovery')
info.write("""PLAYBACK AND EDITING
Press Play or scrub frames 1–182. Timeline markers identify Idle, Walk, Greeting and Sit. The chair becomes visible at 146. Walk carries forward motion and resets for the next independent clip.
Both the Pose rig and the body Shape Keys have a Review track containing four editable action strips. Edit their underlying actions in the Action Editor. The muted per-clip tracks preserve paired skeletal and morph actions for export. Turn viewport overlays on to view bones, select the Pose rig and use Pose Mode. Material Preview or Rendered view shows the packed original maps.
To re-export the character only, use the build recipe or the supplied re-export script, which omits the preview track, chair, floor and lights and exports the four matching clip names. The two Knee volume shapes and the localized Seat compression shape are keyed along with their respective clips. The original unmodified input remains separately pinned.
""")
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'hybrid-body.blend'))
print('SAVED REVIEW MASTER seat_top',seat_top)
