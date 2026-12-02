"""Run in a fresh Blender background process with the private master open. Never resaves the master."""
import os
from pathlib import Path
import bpy
out=Path(os.environ['P3_PRIVATE_OUTPUT'])
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
body=next(o for o in rig.children if o.type=='MESH')
for obj in (rig,body.data.shape_keys):
    data=obj.animation_data
    preview=data.nla_tracks.get('Review | four clips')
    if preview: data.nla_tracks.remove(preview)
    for track in data.nla_tracks: track.mute=track.name!='Idle'
bpy.context.scene.frame_set(1)
bpy.context.scene.frame_end=49
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
body.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(out/'hybrid-body.glb'),use_selection=True,
    export_format='GLB',export_animation_mode='NLA_TRACKS',export_force_sampling=True,
    export_morph=True,export_morph_normal=False,export_skins=True,export_rest_position_armature=True)
