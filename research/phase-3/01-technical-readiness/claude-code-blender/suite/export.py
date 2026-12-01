import bpy, sys
src, dst, fmt = sys.argv[sys.argv.index("--")+1:][:3]
bpy.ops.wm.open_mainfile(filepath=src)
bpy.ops.export_scene.gltf(filepath=dst, export_format=fmt, export_yup=True, export_apply=False,
  export_skins=True, export_morph=True, export_animations=True, export_force_sampling=True, export_animation_mode='ACTIVE_ACTIONS',
  export_image_format='AUTO', export_tangents=True)
print("EXPORT ok", dst)
