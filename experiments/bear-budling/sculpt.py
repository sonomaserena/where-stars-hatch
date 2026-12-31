"""Run from this directory with Blender in background mode. +Z up, -Y forward."""
import bpy as b, math, sys, json, struct
import numpy as np
from mathutils import Vector
from pathlib import Path

rev=sys.argv[-1]
assert rev in ('a','b')
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.use_denoising=False
scene.render.resolution_x=scene.render.resolution_y=302
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.world=b.data.worlds.new('Fill')
scene.world.color=(.38,)*3
b.ops.object.camera_add()
cam=scene.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=.775*302/286
b.ops.object.light_add(type='AREA')
light=b.context.object
light.data.energy=75
light.data.shape='DISK'
light.data.size=2
def view(i,tag):
    a=i*math.pi/2
    for o,p in [(cam,(0,-3,0)),(light,(-1,-1,1.7))]:
        x,y,z=p
        v=Vector((x*math.cos(a)+y*math.sin(a),y*math.cos(a)-x*math.sin(a),z))
        o.location=v+Vector((0,0,.386))
        o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(Path(tag+str(i)+'.png').resolve())
    b.ops.render.render(write_still=True)

def save(tag):
    path=Path(tag+'.blend').resolve()
    if path.exists(): raise FileExistsError(path)
    b.ops.wm.save_as_mainfile(filepath=str(path),compress=True)

def clay(name,x,h,d,w,t,l,roll=0,pitch=0):
    b.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=(x,-d,h))
    o=b.context.object
    o.name=name
    for v in o.data.vertices:
        X,Y,Z=v.co
        if name=='Dome':
            X*=1-.17*Z
            Y*=1-.12*Z
            if Z<0: Z*=1.12-.12*Z*Z
        if name.startswith('Cup') and Y<0:
            Y+=.52*max(0,1-1.85*(X*X+Z*Z))**2
        if name.startswith('Bud'):
            Z*=1-.34*X*np.sign(x)
        v.co=(w*X/2,l*Y/2,t*Z/2)
    o.rotation_euler=(pitch,roll,0)
    b.ops.object.shade_smooth()
    return o

clay('Dome',0,.542,.026,.524,.383,.462)
clay('Seat',0,.174,-.014,.469,.344,.429)
clay('Bib',0,.158,.174,.208,.235,.086)
clay('Muzzle',0,.451,.25,.185,.123,.086)
clay('Nose',0,.471,.294,.063,.039,.034)
clay('Pom',0,.094,-.248,.175,.175,.175)
if rev=="b":
    clay("Collar",0,.345,.012,.316,.156,.31)
arms=[]
for s in [-1,1]:
    clay('Cup',s*.2055,.6505,-.05,.249,.249,.137,s*.25)
    clay('Eye pin',s*.1105,.498,.238,.037,.052,.022)
    clay('Haunch',s*.176,.118,.009,.262,.233,.365)
    clay('Foot',s*.17,.099,.178,.194,.198,.19)
    clay('Pad',s*.17,.092,.258,.141,.155,.048)
    arms.append(clay('Arm',s*.164,.231,.105,.134,.217,.15,-s*.21))
    clay('Bud',s*.12,.291,-.198,.187,.112,.068,s*.34)
    if rev=="b":
        cup,eye,hip,foot,pad,arm,bud=list(scene.objects)[-7:]
        cup.rotation_euler.z=s*.49
        cup.scale.y=1.31
        eye.location.z=.505
        eye.location.y=-.245
        arm.location=(s*.142,-.182,.219)
        arm.scale=(.87,1,1.24)
        arm.rotation_euler=(.41,s*.28,0)
        hip.scale=(1.07,1.12,1.09)
        hip.location.z=.127
        bud.location=(s*.15,.181,.296)
        bud.rotation_euler.z=-s*.75
        bud.scale=(1.27,1.14,1)
        pad.scale=(1.04,1.25,1.05)
        pad.location.y=-.254
        foot.location.y=-.173
        foot.scale.y=1.13
if rev=="b":
    b.data.objects["Dome"].scale.y=1.065
    b.data.objects["Muzzle"].location.y=-.252
    b.data.objects["Seat"].scale.z=1.02
for i in range(3): view(i,rev)
save(rev)
for o in arms:
    s=np.sign(o.location.x)
    o.location=(s*.268,-.075,.269)
    o.rotation_euler.y=-s*1.16
view(0,rev+'-open')
save(rev+'-open')

# Read accepted raw rest surface, plain tail, with seat clamped at pad plane.
if rev=='a':
    for o in list(scene.objects):
        if o.type=='MESH': b.data.objects.remove(o,do_unlink=True)
    glb=Path('../../assets/hatchlings/hatchling-bear-felt.glb').read_bytes()
    end=20+struct.unpack_from('<I',glb,12)[0]
    j=json.loads(glb[20:end])
    def read(i,dt,n):
        a=j['accessors'][i]
        offset=end+8+j['bufferViews'][a['bufferView']]['byteOffset']
        return np.frombuffer(glb,dt,a['count']*n,offset).reshape(-1,n)
    p=read(0,'<f4',3).copy()
    p[:,1]=np.maximum(p[:,1]-.004,0)
    p[:,2]*=-1
    f=read(j['meshes'][0]['primitives'][0]['indices'],'<u2',1).reshape(-1,3)
    f=f[~np.isin(read(5,'<f4',1).flatten()[f[:,0]],[6,7])]
    m=b.data.meshes.new('CH05')
    m.from_pydata((p[:,[0,2,1]]*(.62/2.8122)).tolist(),[],f.tolist())
    scene.collection.objects.link(b.data.objects.new('baseline',m))
    for i in range(3): view(i,'h')
