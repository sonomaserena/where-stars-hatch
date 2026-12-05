# Copied unchanged from P3-03H (commit afa3fa55, experiments/phase-3/gate-2/modular-appearance/claude/h_export.py).
# Run on h-dressed-finished.blend it reproduces the frozen h-doll.glb byte for byte (checked December 5, 2026).
"""P3-03H: export the finished doll as one GLB (rig, body, garments, hair; no chair or floor).
Env: H_GLB."""
import bpy, os
sc=bpy.context.scene
keep=lambda o:o.type=='ARMATURE' or o.name.startswith(('Felt doll','Sweater |','Trousers |','Hair |'))
for o in sc.objects: o.hide_set(False); o.select_set(keep(o))
sc.frame_set(1)
bpy.ops.export_scene.gltf(filepath=os.environ['H_GLB'],use_selection=True,export_format='GLB',
    export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_morph=True,export_morph_normal=False,
    export_skins=True,export_rest_position_armature=True,export_apply=False,export_yup=True)
print('EXPORTED',os.path.getsize(os.environ['H_GLB']))
