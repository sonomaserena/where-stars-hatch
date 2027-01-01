"""Close clay looks with a ruler: blender -b --python zoom.py -- OUT.png FILE cx cy cz size yaw pitch"""
import bpy,sys,math,mathutils
a=sys.argv[sys.argv.index('--')+1:]; out,src=a[:2]; cx,cy,cz,size,yaw,pitch=map(float,a[2:8])
if src.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=src)
else: bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc=bpy.context.scene; cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=size; sc.camera=cam
c=mathutils.Vector((cx,-cz,cy)); y,p=math.radians(yaw),math.radians(pitch); d=mathutils.Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)))
cam.location=c+d*10; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.show_cavity=True; sh.cavity_type='BOTH'
sc.render.resolution_x=sc.render.resolution_y=800; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
