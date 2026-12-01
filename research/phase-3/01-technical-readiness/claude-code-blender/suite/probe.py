import bpy, sys, json, addon_utils, platform
info = {}
info["blender"] = bpy.app.version_string
info["build_hash"] = bpy.app.build_hash.decode()
info["build_date"] = bpy.app.build_date.decode()
info["python"] = sys.version.split()[0]
info["python_exe"] = sys.executable
for m in addon_utils.modules():
    if m.__name__ == "io_scene_gltf2":
        info["gltf_addon_version"] = ".".join(map(str, m.bl_info["version"]))
        info["gltf_enabled"] = addon_utils.check("io_scene_gltf2")
info["has_gltf_ops"] = hasattr(bpy.ops.import_scene, "gltf") and hasattr(bpy.ops.export_scene, "gltf")
prefs = bpy.context.preferences.addons["cycles"].preferences
devs = {}
for t in ("CUDA","OPTIX","HIP","ONEAPI","METAL"):
    try:
        prefs.compute_device_type = t; prefs.get_devices()
        devs[t] = [d.name for d in prefs.devices if d.type == t]
    except Exception as e: devs[t] = "unsupported: %s" % e
prefs.compute_device_type = "NONE"; prefs.get_devices()
devs["CPU"] = [d.name for d in prefs.devices if d.type == "CPU"]
info["cycles_devices"] = devs
info["render_engines"] = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
info["numpy"] = __import__("numpy").__version__
print("PROBE " + json.dumps(info))
