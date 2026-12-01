"""From a clean copy of the saved master. Write to the directory supplied after --."""
import bpy,sys
from pathlib import Path
out=Path(sys.argv[-1])
# Confirm the newly baked PNG inputs agree byte-for-byte with the packed master.
for im in bpy.data.images:
    if im.packed_file:
        path=out.parent/'maps'/Path(im.filepath).name
        assert im.packed_file.data==path.read_bytes(), im.name
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if 'bind' in o or o.type=='ARMATURE':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,
    export_tangents=True,export_apply=False,export_morph=True,export_skins=True,
    export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_frame_step=1,
    export_anim_slide_to_zero=True,export_optimize_animation_size=False)
