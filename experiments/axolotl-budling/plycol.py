"""Coloured looks at a mesh: blender -b --python plycol.py -- OUT.png FILE.ply size yaw,pitch ..."""
import bpy,sys,math,mathutils
a=sys.argv[sys.argv.index('--')+1:]; out,src,size=a[0],a[1],float(a[2])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.ply_import(filepath=src,forward_axis='Z',up_axis='Y') if False else bpy.ops.wm.ply_import(filepath=src)
o=bpy.context.selected_objects[0]; sc=bpy.context.scene; me=o.data
P=[v.co for v in me.vertices]; c=mathutils.Vector([(min(p[i] for p in P)+max(p[i] for p in P))/2 for i in range(3)])
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=size; sc.camera=cam
sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='VERTEX'; sh.show_cavity=True; sh.cavity_type='BOTH'
if not me.color_attributes: sh.color_type='SINGLE'; sh.single_color=(.8,.6,.4)
sc.render.resolution_x=sc.render.resolution_y=700; sc.view_settings.view_transform='Standard'
for i,yp in enumerate(a[3:]):
    y,p=[math.radians(float(x)) for x in yp.split(',')]; d=mathutils.Vector((math.sin(y)*math.cos(p),math.sin(p),math.cos(y)*math.cos(p)))
    cam.location=c+d*12; z=d; x=mathutils.Vector((0,1,0)).cross(z).normalized(); u=z.cross(x); cam.rotation_euler=mathutils.Matrix((x,u,z)).transposed().to_euler()
    sc.render.filepath=f'{out[:-4]}-{i}.png'; bpy.ops.render.render(write_still=True)
