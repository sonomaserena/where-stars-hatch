"""Original Vesper maquette. Run with Blender from any working directory."""
import bpy, math, random, sys
from mathutils import Vector
from math import sin,cos,pi,sqrt,exp
from pathlib import Path
D=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.unit_settings.system='METRIC'
S.render.fps=24
rng=random.Random(801)
def linear(x):
    x=int(x,16)/255
    return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
def color(h): return tuple(linear(h[i:i+2]) for i in (0,2,4))+(1,)
def mat(name,h,r=.6):
    m=bpy.data.materials.new(name); m.use_nodes=True
    m.diffuse_color=color(h)
    p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=color(h); p.inputs['Roughness'].default_value=r
    return m
skin=mat('Umber • warm ochre','754530'); lip=mat('Rosewood','8b4947')
dark=mat('Deep crease','482729'); hair=mat('Roasted cacao','291b23')
curlm=[mat('Coil '+str(i),h) for i,h in enumerate(['32242a','382831','30222a','3f2c30'])]
ivory=mat('Warm ivory','f4dabe'); iris=mat('Amber brown','77462b',.3); pupil=mat('Espresso','281d28',.28)
glint=mat('Honey glint','fff2cd'); gold=mat('Brass thread','e7ad5b',.35); plummy=mat('Heather binding','71678e'); pants=mat('Moss twill','526b66'); boot=mat('Mulberry boot leather','764940'); sole=mat('Crepe sole','bd8a64')
knit=mat('Night almanac • stranded wool','404979')
def textile():
    tree=knit.node_tree;p=tree.nodes['Principled BSDF']
    for name,socket in [('night-almanac','Base Color'),('wool-roughness','Roughness'),('stitch-normal','Normal')]:
        t=tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(D/'maps'/(name+'.png')))
        if socket!='Base Color':t.image.colorspace_settings.name='Non-Color'
        src=t.outputs['Color']
        if socket=='Normal':
            n=tree.nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.84
            tree.links.new(src,n.inputs['Color']);src=n.outputs['Normal']
        tree.links.new(src,p.inputs[socket]);t.image.pack()
textile()
def obj(name,verts,faces,m,bind):
    data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update()
    o=bpy.data.objects.new(name,data);S.collection.objects.link(o);o.data.materials.append(m);o['bind']=bind
    for f in data.polygons:f.use_smooth=True
    return o
def smooth(o,levels=1):
    mod=o.modifiers.new('Tailored smoothing','SUBSURF');mod.levels=levels
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
def orb(name,loc,scale,m,bind='Head',rot=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.rotation_euler.y=rot;o.data.materials.append(m);o['bind']=bind
    for f in o.data.polygons:f.use_smooth=True
    return o
def loft(name,rows,m,bind,n=40,ribs=0):
    vs=[];fs=[]
    for x,y,z,rx,ry in rows:
        for k in range(n):
            a=2*pi*k/n;fac=1+ribs*cos(a*24)
            vs.append((x+rx*fac*sin(a),y-ry*fac*cos(a),z))
    for j in range(len(rows)-1):
        for k in range(n):
            a=j*n+k;b=j*n+(k+1)%n;fs.append((a,b,b+n,a+n))
    fs += [tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))]
    o=obj(name,vs,fs,m,bind);smooth(o);return o
def tube(name,points,radii,m,bind='Head',sides=8):
    v,f=tube_data(points,radii,sides)
    return obj(name,v,f,m,bind)
def tube_data(points,radii,sides):
    pts=list(map(Vector,points));v=[];f=[];ref=Vector((0,-1,0))
    for j,p in enumerate(pts):
        along=(pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
        if abs(ref.dot(along))>.96:ref=Vector((1,0,0))
        u=(ref-along*ref.dot(along)).normalized();w=along.cross(u);ref=u
        for k in range(sides):
            a=2*pi*k/sides;v.append(p+radii[j]*(u*cos(a)+w*sin(a)))
            if j:
                b=j*sides+k;c=j*sides+(k+1)%sides;f.append((b-sides,c-sides,c,b))
    f += [tuple(reversed(range(sides))),tuple(range(len(v)-sides,len(v)))]
    return v,f
# Face surface drawn as sections and localized cheek, muzzle, bridge and alar volumes.
sections=[(1.225,.012,.035,-.015),(1.245,.116,.14,-.018),(1.28,.199,.202,-.012),(1.33,.263,.243,0),(1.40,.316,.268,.006),(1.49,.343,.285,.016),(1.59,.348,.29,.022),(1.70,.336,.289,.026),(1.80,.308,.263,.026),(1.88,.235,.21,.025),(1.94,.12,.12,.02),(1.957,.012,.015,.02)]
def section(z):
    for i in range(len(sections)-1):
        a,b=sections[i:i+2]
        if z<=b[0]:
            t=(z-a[0])/(b[0]-a[0]);return [a[k]*(1-t)+b[k]*t for k in (1,2,3)]
    return sections[-1][1:]
def relief(x,z):
    def g(cx,cz,w,h):return exp(-((x-cx)/w)**2-((z-cz)/h)**2)
    return .078*g(0,1.51,.046,.112)+.09*g(0,1.482,.061,.036)+.05*g(abs(x),1.481,.065,.028)*exp(-((abs(x)-.060)/.036)**2)+.028*g(abs(x),1.477,.25,.065)+.025*g(0,1.372,.134,.062)-.016*g(abs(x)-.137,1.568,.091,.044)
def fy(x,z):
    rx,ry,cy=section(z);c=sqrt(max(.0001,1-(x/rx)**2))
    return cy-ry*c**.78-relief(x,z)*c**2
vs=[];fs=[];N=112;M=94
for j in range(M+1):
    z=sections[0][0]+(sections[-1][0]-sections[0][0])*j/M
    rx,ry,cy=section(z)
    for i in range(N):
        a=2*pi*i/N;x=rx*sin(a);c=cos(a)
        y=fy(x,z) if c>=0 else cy-ry*c
        vs.append((x,y,z))
        if j:
            b=j*N+i;d=j*N+(i+1)%N;fs.append((b-N,d-N,d,b))
face=obj('Face • carved malar planes and nose',vs,fs,skin,'Head')
def cheek_material():
    # Continuous vertex color glaze on face; swatches blend in linear light.
    m=skin.copy();m.name='Burnished umber • cheek glaze';face.data.materials[0]=m
    att=face.data.color_attributes.new(name='Glaze',type='FLOAT_COLOR',domain='POINT')
    for v,item in zip(face.data.vertices,att.data):
        x,y,z=v.co;t=exp(-((abs(x)-.205)/.093)**2-((z-1.483)/.058)**2)*max(0,min(1,-y*7))
        item.color=tuple(a+(b-a)*t for a,b in zip(color('754530'),color('975546')))
    n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Glaze'
    m.node_tree.links.new(n.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
cheek_material()
def face_line(name,coords,r,m):
    return tube(name,[(x,fy(x,z)-d,z) for x,z,d in coords],r,m)
def strip(name,path,width,material,lift):
    # Tapered bands follow the turned surface, with rounded cross section.
    pts=[];rs=[]
    for i in range(27):
        t=i/26;x,z=path(t);pts.append((x,z,lift));rs.append(.0006+width*sin(pi*t)**.64)
    return face_line(name,pts,rs,material)
for s in (-1,1):
    orb('Pinna',(.33*s,.004,1.493),(.062,.053,.084),skin)
    orb('Ear concha',(.357*s,-.037,1.496),(.029,.013,.049),lip)
    orb('Brass seed stud',(.357*s,-.035,1.439),(.015,.012,.017),gold)
    # Almond inset, bulging toward camera; iris follows local tangent.
    cx=s*.139;cz=1.563
    def eyept(t,side):
        x=s*(.042+.192*t);z=cz+.021*(t-.5)+side*sin(pi*t)**.77*(.044 if side==1 else .031)
        return x,z
    v=[];f=[]
    for j in range(13):
        k=j/12
        for i in range(33):
            t=.001+.998*i/32;x,hi=eyept(t,1);_,lo=eyept(t,-1);z=lo+(hi-lo)*k
            v.append((x,fy(x,z)-.006-.016*sin(pi*k)*sin(pi*t),z))
            if i and j:
                q=len(v)-1;f.append((q-34,q-33,q,q-1)[::s])
    obj('Almond • sclera',v,f,ivory,'Head')
    for name,m,r,dep in [('Limbal ring',pupil,.036,.023),('Iris',iris,.0305,.026),('Pupil',pupil,.019,.029)]:
        x=cx-.004;y=fy(x,cz)-dep;o=orb(name,(x,y,cz),(r,.009,r*1.04),m);o.rotation_euler.z=s*.33
    orb('Catchlight',(cx-.013,fy(cx-.013,cz+.012)-.037,cz+.012),(.007,.006,.007),glint)
    strip('Upper lid • ink',lambda t:eyept(t,1),.007,pupil,.010)
    strip('Lower lash',lambda t:eyept(t,-1),.0037,dark,.007)
    strip('Brush brow',lambda t:(s*(.05+.187*t),1.635+.031*sin(pi*t)+.01*(1-t)),.014,hair,.007)
    strip('Nostril',lambda t:(s*(.031+.038*t),1.466+.005*sin(pi*t)),.0045,dark,.004)
    for dx,dz in [(.175,1.493),(.196,1.501),(.212,1.485),(.231,1.50)]:
        orb('Ochre freckle',(s*dx,fy(s*dx,dz)-.002,dz),(.004,.003,.003),sole)
def mouth(t):
    x=(t-.5)*.19;return x,1.374+.024*(2*t-1)**2
strip('Lower lip',lambda t:(mouth(t)[0],mouth(t)[1]-.008*sin(pi*t)),.011,lip,.009)
strip('Upper lip',lambda t:(mouth(t)[0],mouth(t)[1]+.006*(1-exp(-((t-.5)/.12)**2))),.008,lip,.009)
strip('Smile crease',mouth,.0038,dark,.019)
loft('Neck',[(0,.015,z,x,x*.90) for z,x in [(1.16,.106),(1.21,.117),(1.3,.123),(1.36,.14)]],skin,'Spine')
# Coils: continuous helical locks on an irregular ellipsoidal cap, tighter at the temples.
def scalp(a,t):
    return Vector((.363*sin(t)*sin(a),.033-.32*sin(t)*cos(a),1.687+.308*cos(t)))
def edge(a): return 1.37+.55*(1-cos(a))+.055*sin(3*a+.5)+.035*sin(6*a)
n=72;v=[scalp(0,0)];f=[]
for j in range(1,24):
    for k in range(n):
        a=2*pi*k/n;v.append(scalp(a,edge(a)*j/23))
        b=1+(j-1)*n+k;c=1+(j-1)*n+(k+1)%n
        f.append((0,b,c) if j==1 else (b-n,b,c,c-n))
obj('Fitted hairline',v,f,hair,'Head')
bundles=[([],[]) for _ in curlm]
for j in range(16):
    t0=(j+.42)/16;count=max(5,int(54*sin(t0*1.85)))
    for i in range(count):
        a=(i+.5*(j%2)+rng.uniform(-.24,.24))*2*pi/count;t=edge(a)*(t0+rng.uniform(-.014,.014))
        p=scalp(a,t);normal=Vector((sin(t)*sin(a),-sin(t)*cos(a),cos(t))).normalized()
        u=Vector((cos(a),sin(a),0));w=normal.cross(u)
        phase=rng.random()*6.28;radius=rng.uniform(.012,.023)*(1-.28*t0);length=rng.uniform(.028,.058)*(1.3-.5*t0)
        angle=rng.uniform(0,2*pi);tilt=u*cos(angle)+w*sin(angle);pts=[];rs=[]
        for k in range(24):
            q=k/23;ang=phase+q*2*pi*1.95
            pts.append(p+normal*(q*length-.005)+tilt*q*.025+radius*(u*cos(ang)+w*sin(ang))*(1-.27*q))
            rs.append(.009*(1-.45*q)*min(1,(1.04-q)*9))
        vv,ff=tube_data(pts,rs,6);dest,idx=bundles[rng.randrange(4)];off=len(dest);dest.extend(vv);idx.extend(tuple(off+k for k in poly) for poly in ff)
for i,(v,f) in enumerate(bundles):obj('Twist field '+str(i),v,f,curlm[i],'Head')
# Torso courses and sleeve gussets share boundary vertices.
rows=[(.626,.24,.16),(.632,.258,.172),(.654,.271,.178),(.70,.283,.19),(.77,.29,.195),(.86,.285,.198),(.95,.293,.204),(1.005,.30,.208),(1.045,.304,.21),(1.10,.309,.205),(1.16,.308,.19),(1.208,.287,.169),(1.25,.237,.142),(1.277,.164,.125),(1.287,.129,.115)]
N=64;v=[];f=[];uv=[];sleeve_side=[]
def quad(ids,coords):
    f.append(ids);uv.append(coords)
for j,(z,rx,ry) in enumerate(rows):
    for i in range(N):
        a=(i/N-.5)*2*pi;v.append((rx*sin(a),-ry*cos(a),z))
        sleeve_side.append(0)
    if j:
        for i in range(N):
            if 8<=j<=12 and (10<=i<22 or 42<=i<54):continue
            a=(j-1)*N+i;b=(j-1)*N+(i+1)%N
            yl=(rows[j-1][0]-.626)/.661;yh=(z-.626)/.661
            quad((a,b,b+N,a+N),[(i/N,yl),((i+1)/N,yl),((i+1)/N,yh),(i/N,yh)])
for s in [-1,1]:
    mid=16 if s==-1 else 48;lo=mid-6;hi=mid+6
    ring=[7*N+k for k in range(lo,hi+1)]+[j*N+hi for j in range(8,13)]+[12*N+k for k in range(hi-1,lo-1,-1)]+[j*N+lo for j in range(11,7,-1)]
    angles=[math.atan2((v[k][2]-1.127)/.124,v[k][1]/.116) for k in ring]
    for idx,(x,z,r,ry) in enumerate([(.331,1.128,.122,.119),(.382,1.087,.119,.116),(.427,1.031,.107,.111),(.473,.97,.098,.101),(.497,.938,.095,.099),(.534,.884,.091,.092),(.57,.841,.086,.087),(.59,.814,.081,.081)]):
        nxt=[]
        for a in angles:
            nxt.append(len(v));v.append((s*(x+r*.78*sin(a)),ry*cos(a),z+r*.625*sin(a)));sleeve_side.append(s)
        for k in range(len(ring)):
            q=(k+1)%len(ring);u=k/len(ring)*.31;uu=(k+1)/len(ring)*.31
            quad((ring[q],ring[k],nxt[k],nxt[q]),[(uu,.1+idx*.068),(u,.1+idx*.068),(u,.168+idx*.068),(uu,.168+idx*.068)])
        ring=nxt
sweater=obj('Almanac • seamless raglan pullover',v,f,knit,'Sweater')
uvl=sweater.data.uv_layers.new()
for p,coords in zip(sweater.data.polygons,uv):
    for li,pos in zip(p.loop_indices,coords):uvl.data[li].uv=pos
# Recalculate winding over stitched sleeve boundaries and remove unused gusset vertices.
import bmesh
bm=bmesh.new();bm.from_mesh(sweater.data)
bmesh.ops.delete(bm,geom=[vert for vert in bm.verts if not vert.link_faces],context='VERTS')
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(sweater.data);bm.free();smooth(sweater,2)
def band(name,center,axis,w,h,length,m,bind):
    C=Vector(center);A=Vector(axis).normalized();U=Vector((0,1,0));W=U.cross(A);v=[];f=[];n=144
    for j,(z,scale) in enumerate([(-.50,.91),(-.47,1),(-.37,1.02),(.37,1.02),(.47,1),(.50,.91)]):
        for k in range(n):
            a=2*pi*k/n;rib=scale*(1+.025*cos(a*36))
            v.append(C+A*z*length+rib*(w*W*cos(a)+h*U*sin(a)))
            if j:
                b=j*n+k;c=j*n+(k+1)%n;f.append((b-n,c-n,c,b))
    o=obj(name,v,f,m,bind);return o
band('Collar • fluted welt',(0,0,1.285),(0,0,1),.144,.124,.067,plummy,'Spine')
band('Hem • fluted welt',(0,0,.648),(0,0,1),.266,.181,.062,plummy,'Spine')
def fuse(parts,name,voxel,bind):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    o=parts[0];bpy.context.view_layer.objects.active=o;bpy.ops.object.join();bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.name=name;o.data.remesh_voxel_size=voxel;bpy.ops.object.voxel_remesh()
    mod=o.modifiers.new('Palm smoothing','SMOOTH');mod.factor=.8;mod.iterations=4;bpy.ops.object.modifier_apply(modifier=mod.name)
    for p in o.data.polygons:p.use_smooth=True
    o['bind']=bind;return o
for s,side in [(-1,'R'),(1,'L')]:
    axis=(s*.62,0,-.785)
    band('Cuff.'+side,(s*.59,0,.812),axis,.086,.085,.079,plummy,'Forearm.'+side)
    A=Vector(axis);W=Vector((.785*s,0,.62));C=Vector((.594*s,-.005,.805))
    def handpart(name,offset,r):return orb(name,C+A*offset[0]+W*offset[1]+Vector((0,offset[2],0)),r,skin,'Hand.'+side,-s*.59)
    hand=[handpart('palm',(.085,0,0),(.058,.043,.091))]
    for k in range(4):
        off=(k-1.5)*.027;hand.append(handpart('finger',(.153-.012*abs(k-1),off*1.12,-.008),(.014,.022,.045-.006*abs(k-1))))
    hand.append(handpart('thumb',(.083,-.058,-.013),(.021,.027,.044)))
    fuse(hand,'Open hand.'+side,.0038,'Hand.'+side)
trouser=[orb('Seat',(0,.014,.598),(.237,.164,.168),pants,'Pants')]
for s,side in [(-1,'R'),(1,'L')]:
    trouser.append(loft('Trouser leg',[(s*x,.014,z,rx,ry) for x,z,rx,ry in [(.152,.196,.091,.085),(.153,.23,.092,.094),(.153,.275,.113,.115),(.15,.36,.118,.118),(.142,.432,.128,.128),(.127,.53,.137,.145),(.115,.638,.127,.14)]],pants,'Pants'))
    band('Trouser welt.'+side,(.152*s,.014,.237),(0,0,1),.10,.099,.043,pants,'Shin.'+side)
    for label,low,high,material in [('Sole',.017,.057,sole),('Ankle boot',.047,.25,boot)]:
        bootrows=[(0,1),(.08,1.04),(.30,1.02),(.5,.87),(.73,.72),(1,.72)] if label=='Ankle boot' else [(0,.86),(.1,.99),(.85,1),(1,.96)]
        loft(label+'.'+side,[(s*.154,-.05+.064*t,low+(high-low)*t,.131*r,.188*r) for t,r in bootrows],material,'Foot.'+side)
    for j in range(3):
        z=.125+j*.031
        tube('Boot saddle stitch',[(s*.154+x,-.167+.026*j-.008*cos(x*24),z+.008*cos(x*30)) for x in [-.052,-.026,0,.026,.052]],[.005]*5,sole,'Foot.'+side)
fuse(trouser,'Trousers • joined soft twill',.008,'Pants')
# Paired four-point brass pins nestled into the resident's right temple.
for x,z,r in [(-.268,1.758,.042),(-.299,1.716,.024)]:
    y=-.210;v=[(x,y-.013,z)]+[(x+r*(1 if k%2==0 else .27)*cos(k*pi/4),y+.65*(abs(x+r*cos(k*pi/4))-abs(x)),z+r*(1 if k%2==0 else .27)*sin(k*pi/4)) for k in range(8)]
    obj('Northlight pin',v,[(0,k+1,(k+1)%8+1) for k in range(8)],gold,'Head')
# Appearance checkpoint is deliberately independent of the later action/rig pass.
exec((D/'source'/'studio.py').read_text())
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Vesper.blend'),compress=True)
for view,light in [('close','neutral'),('close','dusk'),('game','neutral'),('game','dusk'),('profile','neutral'),('front','neutral'),('three-quarter','neutral')]:
    capture(view,light,D/'evidence'/'checkpoint'/(view+'-'+light+'.png'))
