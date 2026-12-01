"""Local edits on the recovered P3-03F master; keep its material palette, rig and actions."""
import bpy,math,random
from mathutils import Vector
from math import exp,sin,cos,pi
from pathlib import Path
D=Path(__file__).resolve().parents[1];S=bpy.context.scene;rig=S.objects['Vesper • rig']
bpy.context.preferences.filepaths.save_version=0
def deform(o,fn):
    for v in o.data.vertices:v.co=fn(v.co.copy())
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks:
            for pt in k.data:pt.co=fn(pt.co.copy())
def eye(v):
    s=1 if v.x>0 else -1
    t=min(1,max(0,(abs(v.x)-.04)/.196))
    axis=1.563+.021*(t-.5)
    v.z=axis+(v.z-axis)*.83-.006*sin(pi*t)
    return v
for o in list(S.objects):
    n=o.name
    if n.startswith(('Almond','Upper lid','Lower lash','Iris','Limbal','Pupil','Catchlight')):deform(o,eye)
    if n.startswith('Brush brow'):
        def brow(v):
            t=(abs(v.x)-.05)/.187
            v.z-=.007+.010*sin(pi*t);v.y+=.002;return v
        deform(o,brow)
    if n.startswith(('Face •','Ochre freckle')):
        def cheek(v):
            if v.y<0:v.y-=.009*exp(-((abs(v.x)-.20)/.08)**2-((v.z-1.46)/.043)**2)
            return v
        deform(o,cheek)
    if n.startswith('Twist field'):
        # Correlate locks into loosely swept sections and break up the even perimeter.
        rng=random.Random(361+int(n[-1]));verts=o.data.vertices
        for start in range(0,len(verts),144):
            lock=[verts[i] for i in range(start,start+144)]
            root=sum((v.co for v in lock[:6]),Vector())/6
            normal=Vector((root.x,(root.y-.033)*1.15,(root.z-1.687)*1.18)).normalized()
            along=Vector((-normal.y,normal.x,.05)).normalized()
            phase=17*root.x+8*root.z+13*root.y
            scale=.89+.20*sin(phase)+rng.uniform(-.13,.17)
            tilt=.018*sin(phase)+rng.uniform(-.013,.014)
            for i,v in enumerate(lock):
                t=(i//6)/23;offset=v.co-root
                v.co=root+offset*(1+(scale-1)*t)+along*(tilt*t+.007*sin(phase*1.7))+normal*(.009*sin(phase*1.6)*t)
    if n.startswith('Trousers •'):
        for v in o.data.vertices:
            x,y,z=v.co;cx=.15*(1 if x>0 else -1)
            fac=1+.09*exp(-((z-.34)/.068)**2)-.065*exp(-((z-.276-.14*y)/.012)**2)
            v.co.x=cx+(x-cx)*fac;v.co.y=.014+(y-.014)*fac
def patch(name,vs,faces,mat,bone):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update()
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);me.materials.append(bpy.data.materials[mat])
    for p in me.polygons:p.use_smooth=True
    o['bind']=bone;o.parent=rig;g=o.vertex_groups.new(name=bone);g.add(list(range(len(vs))),1,'REPLACE')
    mod=o.modifiers.new('Binding','ARMATURE');mod.object=rig
face=next(o for o in S.objects if o.name.startswith('Face •'))
def surface(x,z):
    hit,p,_,_=face.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));assert hit
    return p.y
for s,side in [(-1,'R'),(1,'L')]:
    # Upper eyelid emerging from the cheek plane over the existing ink margin.
    vs=[];fs=[]
    for i in range(41):
        t=.001+.998*i/40;x=s*(.042+.192*t)
        z=eye(Vector((x,0,1.563+.021*(t-.5)+.044*sin(pi*t)**.77))).z
        for j in range(7):
            q=j/6;zz=z+.002+.021*q*sin(pi*t)**.7
            y=surface(x,zz)-(.006+.010*sin(pi*q))*(1-q)*sin(pi*t)
            vs.append((x,y,zz))
            if i and j:
                k=len(vs)-1;fs.append((k-8,k-1,k,k-7)[::s])
    patch('Sculpted lid.'+side,vs,fs,'Umber • warm ochre','Head')
    # Brass lace eyelets and diagonal laces follow the actual finished leather surface.
    boot=S.objects['Ankle boot.'+side]
    def sy(x,z):
        ok,p,_,_=boot.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));return p.y if ok else -.1
    vs=[];fs=[]
    for row in range(3):
        for sign in (-1,1):
            for i in range(12):
                t=i/11;x=s*.154+sign*.041*(2*t-1);z=.137+.024*row+.016*t
                c=Vector((x,sy(x,z)-.004,z))
                for k in range(6):
                    a=2*pi*k/6;vs.append(c+Vector((0,.004*cos(a),.004*sin(a))))
                    if i:
                        b=len(vs)-1;d=b+1 if k<5 else b-5;fs.append((b-6,d-6,d,b))
    patch('Cross lacing.'+side,vs,fs,'Crepe sole','Foot.'+side)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'art-checkpoint.blend'),compress=True)
