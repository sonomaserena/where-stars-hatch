"""Render P3-03H checkpoint views with the P3-03G cameras and neutral/dusk lights.
Env: H_OUT (dressed blend dir), H_VIEWS (comma list or 'all'), H_SAMPLES, H_BARE=1 renders the undressed P3-03G Deep control."""
import bpy, os, math, json
from mathutils import Vector
OUT=os.environ['H_OUT']; R=os.path.join(OUT,'renders'); os.makedirs(R,exist_ok=True)
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
dressed=[o for o in sc.objects if o.name.startswith(('Hair |','Sweater |','Trousers |'))]
chair=[o for o in sc.objects if o.users_collection and o.users_collection[0].name=='Contact fixture | chair']
floor=sc.objects.get('Review floor')
bare=os.environ.get('H_BARE')=='1'
if bare: body.data.materials[0]=bpy.data.materials['Study | Deep']
keys=body.data.shape_keys.key_blocks
TAG=os.environ.get('H_TAG','')
if os.environ.get('H_COLOR'):
    bpy.data.materials['H | Knit sweater'].node_tree.nodes['Main colour'].inputs['A'].default_value=(*map(float,os.environ['H_COLOR'].split(',')),1)
def light(kind):
    dusk=kind=='dusk'; bg=sc.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.15,.18,.26,1) if dusk else (.36,.36,.36,1); bg.inputs[1].default_value=.36 if dusk else .55
    for obj,(pos,size,energy,col) in zip(sorted((o for o in sc.objects if o.type=='LIGHT'),key=lambda o:o.name),[
        ((-2,-3,4),2,105 if dusk else 240,(1,.68,.52)),((2,-1,2),2.5,38 if dusk else 95,(.48,.57,1)),((0,2,3),1.5,85 if dusk else 120,(.64,.68,1))]):
        obj.location=pos; obj.rotation_euler=(Vector((0,0,1))-obj.location).to_track_quat('-Z','Y').to_euler()
        obj.data.shape='DISK'; obj.data.size=size; obj.data.energy=energy; obj.data.color=col if dusk else (1,1,1)
def camera(center,span,res,azimuth=0,elev=0):
    cam=sc.camera; a=math.radians(azimuth); e=math.radians(elev); d=4
    cam.location=(d*math.sin(a)*math.cos(e),-d*math.cos(a)*math.cos(e),center+d*math.sin(e))
    cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'; cam.data.ortho_scale=span; sc.render.resolution_x,sc.render.resolution_y=res; sc.render.resolution_percentage=100
sc.render.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('H_SAMPLES','32')); sc.cycles.use_denoising=False
sc.cycles.use_animated_seed=False; sc.cycles.seed=11; sc.cycles.use_adaptive_sampling=False; sc.cycles.max_bounces=4
sc.render.use_persistent_data=True; sc.view_settings.view_transform='AgX'; sc.render.image_settings.file_format='PNG'
def pose(kind):
    # rest: frame 1 of the review reel with the body clips; facial sliders set directly
    for k in keys:
        if k.name.startswith(('Blink','Smile')): k.value=0
    f={'rest':1,'greet':int(os.environ.get('H_GREET','116')),'sit':182}[kind if kind in ('greet','sit') else 'rest']
    sc.frame_set(f)
    if kind=='blink': keys['Blink | both lids'].value=1
    if kind=='smile': keys['Smile | corners and cheeks'].value=1
VIEWS={
 'face':      (1.37,.78,(360,360),0,0),
 'portrait':  (1.30,1.10,(440,440),0,0),
 'portrait34':(1.30,1.10,(440,440),35,0),
 'full':      (.85,1.92,(480,560),0,0),
 'full34':    (.85,1.92,(480,560),35,0),
 'profile':   (.85,1.92,(480,560),90,0),
 'back':      (.85,1.92,(480,560),180,0),
 'back34':    (.95,1.40,(440,480),150,0),
 'game':      (.85,4.4,(375,547),0,0),
 'game34':    (.85,4.4,(375,547),30,0),
}
JOBS=[('face','neutral','rest'),('face','dusk','rest'),('game','neutral','rest'),('game','dusk','rest'),('game34','dusk','rest'),
      ('portrait','neutral','rest'),('portrait','dusk','rest'),('portrait34','neutral','rest'),('portrait','dusk','blink'),('portrait','dusk','smile'),
      ('full','neutral','rest'),('full34','neutral','rest'),('profile','neutral','rest'),('back','neutral','rest'),('back34','neutral','rest'),('full','dusk','rest'),
      ('full34','neutral','greet'),('full34','neutral','sit'),('full','neutral','greet'),('profile','neutral','sit')]
want=os.environ.get('H_VIEWS','all')
if want!='all': JOBS=[j for j in JOBS if f'{j[0]}-{j[1]}-{j[2]}' in want.split(',')]
for view,lt,ps in JOBS:
    light(lt); camera(*VIEWS[view]); pose(ps)
    for o in dressed: o.hide_render=bare
    for o in chair: o.hide_render=(ps!='sit')
    if floor: floor.hide_render=view.startswith(('face','portrait','game'))
    sc.render.filepath=os.path.join(R,('bare-' if bare else '')+TAG+f'{view}-{lt}-{ps}.png'); bpy.ops.render.render(write_still=True)
print('RENDERED',len(JOBS))
