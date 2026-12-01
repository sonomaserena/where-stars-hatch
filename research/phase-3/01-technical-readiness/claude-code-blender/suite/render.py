import bpy, sys, time, json
src, out, engine, res, samples, frame = sys.argv[sys.argv.index("--")+1:][:6]
bpy.ops.wm.open_mainfile(filepath=src)
sc = bpy.context.scene; sc.render.engine = engine
sc.render.resolution_x = sc.render.resolution_y = int(res); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format='PNG'; sc.render.filepath = out; sc.frame_set(int(frame))
sc.view_settings.view_transform = 'AgX'
# Strip PNG metadata (date, render time, path) so identical pixels give identical bytes.
for p in [p.identifier for p in sc.render.bl_rna.properties if p.identifier.startswith('use_stamp')]:
    setattr(sc.render, p, False)
if engine == 'CYCLES':
    sc.cycles.device='CPU'; sc.cycles.samples=int(samples); sc.cycles.seed=0; sc.cycles.use_denoising=False
elif engine.startswith('BLENDER_EEVEE'):
    sc.eevee.taa_render_samples=int(samples)
t=time.time(); bpy.ops.render.render(write_still=True)
print("RENDER "+json.dumps({"engine":engine,"res":int(res),"samples":int(samples),"frame":int(frame),"seconds":round(time.time()-t,2),"threads":sc.render.threads}))
