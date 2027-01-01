"""Clay views for judging a round, framed like the sheet: blender -b --python clay.py -- OUT.png FILE.glb|.blend [front side back threequarter top]"""
import bpy,sys,math,mathutils,os
a=sys.argv[sys.argv.index('--')+1:]; out,src,views=a[0],a[1],a[2:] or ['front','threequarter','side','back']
if src.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=src)
else: bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc=bpy.context.scene; ms=[o for o in sc.objects if o.type=='MESH' and not o.hide_render]
for o in ms: print('MESH',o.name,len(o.data.vertices),len(o.data.polygons))
P=[o.matrix_world@v.co for o in ms for v in o.data.vertices]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]
print('BOUNDS',[round(x,3) for x in lo],[round(x,3) for x in hi]); H=hi[2]-lo[2]; mid=mathutils.Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2))
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=H*330/291; sc.camera=cam
sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.show_cavity=True; sh.cavity_type='BOTH'; sh.color_type='SINGLE'; sh.single_color=(.82,.6,.38)
sc.render.resolution_x=sc.render.resolution_y=900; sc.render.film_transparent=False; sc.world=sc.world or bpy.data.worlds.new('W'); sc.world.color=(.96,.94,.92); sc.view_settings.view_transform='Standard'
A=dict(front=0,threequarter=42,side=-90,back=180,left=90,top=0,below=0)
for v in views:
    t=math.radians(A[v]); d=mathutils.Vector((math.sin(t),-math.cos(t),0))
    if v=='top': d=mathutils.Vector((0,-.001,1))
    if v=='below': d=mathutils.Vector((0,-.001,-1))
    cam.location=mid+d*10; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=f'{out[:-4]}-{v}.png'; bpy.ops.render.render(write_still=True)
