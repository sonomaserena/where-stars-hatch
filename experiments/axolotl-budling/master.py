"""The editable master: blender -b -P master.py   (after build_model.py; writes assets/axolotl-budling/axolotl-budling-master.blend)
Every sewn piece as its own clean quad mesh, on the 28 family bones, with its weights, painted wool and zones. Three collections: him as he is built (sitting),
a second copy with his limbs parted so every join can be reached, and the sculpt he was refined from, thinned for reference (the whole one is in meshy/)."""
import bpy,os,sys,lzma,subprocess,tempfile,math
import numpy as np
from mathutils import Matrix,Vector,Euler
H=os.path.dirname(os.path.abspath(bpy.context.space_data.text.filepath if False else __file__)); OUT=H+'/../../assets/axolotl-budling'
M=np.load(H+'/work/master.npz',allow_pickle=True); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); bones=[str(b) for b in Z['bones']]; rest=Z['rest']; up=lambda p:(float(p[0]),-float(p[2]),float(p[1]))     # Blender's up is z
PAR=dict(hips='root',chest='hips',head='chest',tail1='hips',tail2='tail1',tail3='tail2',tail4='tail3')
for s in'LR':
    PAR.update({'frontUpr.'+s:'chest','frontPaw.'+s:'frontUpr.'+s,'hindUpr.'+s:'hips','hindFoot.'+s:'hindUpr.'+s})
    for i in'123': PAR.update({f'frill{i}.{s}':'head',f'frill{i}Tip.{s}':f'frill{i}.{s}'})
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def coll(n): c=bpy.data.collections.new(n); S.collection.children.link(c); return c
mat=bpy.data.materials.new('Felt (painted)'); mat.use_nodes=True; nt=mat.node_tree; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Wool'; nt.links.new(a.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
def rig(c,name):
    d=bpy.data.armatures.new(name); o=bpy.data.objects.new(name,d); c.objects.link(o); bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT')
    for b,p in zip(bones,rest): e=d.edit_bones.new(b); e.head=up(p); e.tail=Vector(up(p))+Vector((0,0,.12)); e.roll=0      # every bone stands straight up, as the game's do: no turn of its own at rest
    for b in bones:
        if b in PAR: d.edit_bones[b].parent=d.edit_bones[PAR[b]]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def dress(c,arm,tag=''):
    v,w,zn,col=Z['v'],Z['w'],Z['zn'],M['col']; qs=np.split(M['quads'],np.cumsum(M['nq'])[:-1])
    for n,a,b,q in zip(M['names'],M['start'][:-1],M['start'][1:],qs):
        n=str(n); me=bpy.data.meshes.new(n+tag); me.from_pydata([up(p) for p in v[a:b]],[],[list(dict.fromkeys(f)) for f in (q-a).tolist()]); me.validate(); me.materials.append(mat); me.shade_smooth()
        ca=me.color_attributes.new('Wool','BYTE_COLOR','POINT'); ca.data.foreach_set('color',col[a:b].astype('f4').reshape(-1)); za=me.attributes.new('zone','INT','POINT'); za.data.foreach_set('value',zn[a:b].astype('i4'))
        o=bpy.data.objects.new(n+tag,me); c.objects.link(o); o.parent=arm
        for i,bn in enumerate(bones):
            k=np.where(w[a:b,i]>.002)[0]
            if len(k):
                g=o.vertex_groups.new(name=bn)
                for j in k: g.add([int(j)],float(w[a+j,i]),'REPLACE')
        m=o.modifiers.new('Bones','ARMATURE'); m.object=arm
        if n in('curl','short'): o.hide_viewport=o.hide_render=True      # Mars's other two tails
    for s,sd in((1,'L'),(-1,'R')):
        p=(M['budat'][0]+M['bud']@M['budrot'].T)*[s,1,1]; me=bpy.data.meshes.new(f'bud.{sd}'+tag); me.from_pydata([up(x) for x in p],[],(M['budq'] if s>0 else M['budq'][:,::-1]).tolist()); me.validate(); me.shade_smooth(); o=bpy.data.objects.new(f'bud.{sd}'+tag,me); c.objects.link(o)
        o.parent=arm; g=o.vertex_groups.new(name='chest'); g.add(list(range(len(p))),1,'REPLACE'); o.modifiers.new('Bones','ARMATURE').object=arm
c1=coll('1 Sitting, as built'); r1=rig(c1,'Axolotl Budling bones'); dress(c1,r1)
c2=coll('2 Limbs parted'); r2=rig(c2,'Axolotl Budling bones, parted'); dress(c2,r2,' (parted)'); r2.location.x=4
for s,m in(('L',1),('R',-1)):
    for b,(x,y,z) in {'frontUpr.'+s:(-.55,0,.75*m),'hindUpr.'+s:(0,.28*m,0)}.items(): pb=r2.pose.bones[b]; pb.rotation_mode='YXZ'; pb.rotation_euler=Euler((x,y,z) ,'YXZ')
with tempfile.TemporaryDirectory() as t:
    f=t+'/model.glb'; open(f,'wb').write(lzma.open(OUT+'/meshy/01a2d0ea-f4f7/model.glb.xz').read()); old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new=[o for o in bpy.data.objects if o not in old]
c3=coll('3 The sculpt (thinned)')
for o in new:
    for c in list(o.users_collection): c.objects.unlink(o)
    c3.objects.link(o)
    if o.type=='MESH': bpy.context.view_layer.objects.active=o; m=o.modifiers.new('Thin','DECIMATE'); m.ratio=.15; o.select_set(True); bpy.ops.object.modifier_apply(modifier='Thin'); o.name='Meshy sculpt 01a2d0ea'
    if o.parent is None: o.location.x-=4; o.scale=[x*1.5 for x in o.scale]
bpy.ops.outliner.orphans_purge(do_recursive=True); p=os.path.abspath(OUT+'/axolotl-budling-master.blend'); bpy.ops.wm.save_as_mainfile(filepath=p,compress=True)
print('MASTER',os.path.getsize(p),len(bpy.data.objects),[(o.name,len(o.data.polygons)) for o in bpy.data.objects if o.type=='MESH'][:6])
