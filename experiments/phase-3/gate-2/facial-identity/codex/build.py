"""Apply two local relative shape keys to a working copy of the accepted master."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from common import *
import numpy as np
rig,body=objects()
keys=body.data.shape_keys
for block in (rig,keys):block.animation_data_clear()
for bone in rig.pose.bones:bone.matrix_basis.identity();bone.location=(0,0,0);bone.rotation_quaternion=(1,0,0,0);bone.scale=(1,1,1)
for key in list(keys.key_blocks)[1:]:key.value=0
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
p=np.array([v.co[:] for v in body.data.vertices]);x,y,z=p.T
def make(name,delta):
    key=body.shape_key_add(name=name,from_mix=False)
    key.data.foreach_set('co',(p+delta).astype('f').ravel())
    return key

# Compress the painted ocular oval toward a gently curved lid line. Carry
# its vertices along a local fitted face surface to suppress the open-eye bump.
from blink import blink_delta
blink=blink_delta(p)
lid=make('Blink | both lids',blink)
# Extend and lift the existing groove while keeping the center of the mouth
# registered; slightly lift the cheek and add soft tissue fullness below the eye.
front=1-smooth(-.21,-.14,y)
ax=np.abs(x)
corner=np.exp(-((ax-.062)/.038)**2-((z-1.242)/.034)**2)
cheek=np.exp(-((ax-.101)/.052)**2-((z-1.265)/.046)**2)
envelope=(1-smooth(.132,.185,ax))*smooth(1.157,1.186,z)*(1-smooth(1.289,1.310,z))*front
smile=np.column_stack((np.sign(x)*(.0034*corner+.0010*cheek)*smooth(0,.029,ax),
                       -.0029*cheek,.0084*corner+.0038*cheek))*envelope[:,None]
joy=make('Smile | corners and cheeks',smile)
mat=body.data.materials[0];mat.name='Study | Original';mat.use_fake_user=True
for tone in TONES[1:]:
    m=mat.copy();m.name='Study | '+tone;m.use_fake_user=True
    socket=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color']
    image=bpy.data.images.load(str(OUT/(tone+'.png')));image.name='Paint | '+tone;image.pack()
    socket.links[0].from_node.image=image
scene=bpy.context.scene;scene.frame_start=1;scene.frame_end=N;scene.render.fps=24
for marker in list(scene.timeline_markers):scene.timeline_markers.remove(marker)
for f,label in [(1,'Rest'),(10,'Close'),(12,'Lids shut'),(17,'Open'),(25,'Smile onset'),(39,'Smile held'),(49,'Release'),(62,'Restored')]:scene.timeline_markers.new(label,frame=f)
for f in range(1,N+1):
    lid.value,joy.value=expression(f)
    for key in [lid,joy]:key.keyframe_insert(data_path='value',frame=f)
action=keys.animation_data.action;action.name='Blink and smile'
for curve in action.fcurves:
    for pt in curve.keyframe_points:pt.interpolation='LINEAR'
keys.animation_data.action=None
track=keys.animation_data.nla_tracks.new();track.name='Blink and smile'
track.strips.new('Blink and smile',1,action)
scene.frame_set(1)
stage('neutral','close')
notes=bpy.data.texts.new('FACIAL STUDY | start here')
notes.write('Play frames 1–73 at 24 fps. The two relative shape keys are independently editable. Their keyed weights share the Blink and smile NLA strip. Choose Study | Original, Medium or Deep in the mesh material slot. All maps are packed. Existing body shapes are retained at zero. This private copy is a facial comparison.')
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True);body.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'facial-study.blend'))
for tone in TONES:
    choose(body,tone)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(tone+'.glb')),use_selection=True,export_format='GLB',
        export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_morph=True,export_morph_normal=True,export_skins=True)
