# Export the candidate GLB from an untouched Odu master (nothing is saved back to the master).
# usage: blender -b odu_master.blend --python export_glb.py -- <out.glb>
import bpy, sys, os, json
out = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
RECIPE = dict(
    export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
    export_texcoords=True, export_normals=True, export_tangents=True,
    export_vertex_color='ACTIVE', export_all_vertex_colors=False,
    export_materials='EXPORT', export_image_format='AUTO',
    export_skins=True, export_all_influences=False, export_def_bones=False,
    export_morph=True, export_morph_normal=True, export_morph_tangent=False, export_morph_animation=True,
    export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_frame_step=1,
    export_optimize_animation_size=False, export_anim_slide_to_zero=False, export_reset_pose_bones=True,
    export_current_frame=False, export_extras=False, export_cameras=False, export_lights=False,
)
SELECT = ["Odu_Rig", "Odu_Body", "Odu_Pullover", "Odu_FeltStar", "Odu_Hair", "Odu_Eye_L", "Odu_Eye_R", "Odu_Lashes_L", "Odu_Lashes_R"]
sc = bpy.context.scene
for o in sc.objects: o.select_set(o.name in SELECT)
bpy.context.view_layer.objects.active = bpy.data.objects["Odu_Rig"]
arm = bpy.data.objects["Odu_Rig"]
arm.animation_data.action = None
for tr in arm.animation_data.nla_tracks: tr.mute = False          # tracks are muted in the master for viewing
sk = bpy.data.objects["Odu_Body"].data.shape_keys
for tr in sk.animation_data.nla_tracks: tr.mute = False
sk.animation_data.action = None
for kb in sk.key_blocks[1:]: kb.value = 0.0
sc.frame_set(1)
bpy.ops.export_scene.gltf(filepath=out, **RECIPE)
json.dump({"blender": bpy.app.version_string, "build_hash": bpy.app.build_hash.decode(),
           "gltf_addon": "4.3.47", "selected_objects": SELECT, "settings": RECIPE,
           "units": "metres, +Y up (glTF), character faces +Z",
           "notes": "NLA tracks Idle, Greeting, Walk exported as one animation each; shape-key track 'Greeting' merges into Greeting. Modifiers: only Armature (skin) present, so export_apply is not needed. Tangents MikkTSpace as computed by the exporter; normal maps OpenGL +Y."},
          open(os.path.splitext(out)[0] + "_recipe.json", "w"), indent=1)
print("EXPORTED", out, os.path.getsize(out))
