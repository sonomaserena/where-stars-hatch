"""Coloured looks at a mesh with a ruler in his own units, one picture of several angles.
python3 look.py OUT.png FILE.ply size view...   where a view is yaw,pitch or yaw,pitch,cx,cy,cz[,size]"""
import sys,subprocess,os,json
H=os.path.dirname(os.path.abspath(__file__))
if 'bpy' not in sys.modules and '--inside' not in sys.argv:
    out,src,size,*vs=sys.argv[1:]; V=[]
    for v in vs:
        a=[float(x) for x in v.split(',')]; V.append(dict(y=a[0],p=a[1],c=a[2:5] or None,s=a[5] if len(a)>5 else float(size)))
    r=subprocess.run(['blender','-b','--python',os.path.abspath(__file__),'--','--inside',os.path.abspath(out),os.path.abspath(src),json.dumps(V)],capture_output=True,text=True); t=r.stdout+r.stderr
    if 'Traceback' in t: print(t[-1500:]); sys.exit(1)
    C=json.loads([l for l in t.splitlines() if l.startswith('CENTRES ')][0][8:]); from PIL import Image,ImageDraw; n=len(V); cols=min(n,4) if n!=4 else 2; S=700; sh=Image.new('RGB',(S*cols,S*-(-n//cols)))
    import math
    for i,(v,c) in enumerate(zip(V,C)):
        im=Image.open(f'{out}.{i}.png').convert('RGB'); os.remove(f'{out}.{i}.png'); d=ImageDraw.Draw(im); k=S/v['s']
        if '--' not in vs and not os.environ.get('NOGRID'):
            yaw=round(v['y'])%360; h={0:('x',1,c[0]),180:('x',-1,c[0]),90:('z',-1,c[2]),270:('z',1,c[2])}.get(yaw) if abs(v['p'])<1 else (('x',1,c[0]) if abs(v['p'])>89 else None); w=(c[1] if abs(v['p'])<1 else -c[2] if v['p']>0 else c[2])
            if h:
                for j in range(-40,41):
                    g=j*.25; X=S/2+(g-h[2])*h[1]*k; Y=S/2-(g-w)*k; col=(255,80,80) if j%4==0 else (120,120,160)
                    if 0<X<S: d.line([(X,0),(X,S if j%4==0 else 8)],fill=col); d.text((X+2,2),f'{g:g}',fill=(0,0,0))
                    if 0<Y<S: d.line([(0,Y),(S if j%4==0 else 8,Y)],fill=col); d.text((2,Y+1),f'{g if abs(v["p"])<1 else (-g if v["p"]>0 else g):g}',fill=(0,0,0))
        sh.paste(im,(i%cols*S,i//cols*S))
    sh.save(out); sys.exit()
import bpy,math,mathutils
a=sys.argv[sys.argv.index('--inside')+1:]; out,src,V=a[0],a[1],json.loads(a[2]); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.ply_import(filepath=src)
o=bpy.context.selected_objects[0]; sc=bpy.context.scene; me=o.data; P=[v.co for v in me.vertices]; c0=[(min(p[i] for p in P)+max(p[i] for p in P))/2 for i in range(3)]
cam=bpy.data.objects.new('C',bpy.data.cameras.new('C')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; sc.camera=cam; sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.show_cavity=True; sh.cavity_type='BOTH'
if me.color_attributes: sh.color_type='VERTEX'
else: sh.color_type='SINGLE'; sh.single_color=(.86,.66,.62)
sc.render.resolution_x=sc.render.resolution_y=700; sc.view_settings.view_transform='Standard'; C=[]
for i,v in enumerate(V):
    c=mathutils.Vector(v['c'] or c0); C.append(list(c)); y,p=math.radians(v['y']),math.radians(max(-89.9,min(89.9,v['p']))); d=mathutils.Vector((math.sin(y)*math.cos(p),math.sin(p),math.cos(y)*math.cos(p))); cam.data.ortho_scale=v['s']
    cam.location=c+d*12; x=mathutils.Vector((0,1,0)).cross(d).normalized(); u=d.cross(x); cam.rotation_euler=mathutils.Matrix((x,u,d)).transposed().to_euler(); sc.render.filepath=f'{out}.{i}.png'; bpy.ops.render.render(write_still=True)
print('CENTRES',json.dumps(C))
