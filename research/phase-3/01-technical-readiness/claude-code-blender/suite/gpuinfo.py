# Report the OpenGL driver Blender gets (needs a display; run under xvfb-run).
import bpy, gpu, json, sys
src = sys.argv[sys.argv.index("--")+1]
bpy.ops.wm.open_mainfile(filepath=src)
sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sc.render.resolution_x = sc.render.resolution_y = 32
bpy.ops.render.render()
print("GPUINFO "+json.dumps({"backend":gpu.platform.backend_type_get(),"vendor":gpu.platform.vendor_get(),"renderer":gpu.platform.renderer_get(),"version":gpu.platform.version_get()}))
