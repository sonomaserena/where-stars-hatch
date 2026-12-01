"""Compare matched evaluated vertices across Blender's master and glTF importer."""
from pathlib import Path
import bpy,numpy as np,json
from mathutils.kdtree import KDTree
D=Path(__file__).resolve().parents[1];E=D/'evidence'
exec((D/'source/studio.py').read_text())
samples={'Idle':[1,13,37],'Greeting':[7,21,28,35,42,57,65],'Walk':[1,9,17,25,33]}
names=['Face • carved malar planes and nose','Cuff.R','Almanac • seamless raglan pullover','Open hand.R','Sole.R','Sole.L','Twist field 0','Brush brow','Lower lip','Trousers • joined soft twill','Sculpted lid.R','Sculpted lid.L','Cross lacing.R','Cross lacing.L']
def snapshot(imported,match=None):
    meshes=[o for o in S.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers)]
    lookup={n:next(o for o in meshes if o.name==n or (S.objects[n].type=='EMPTY' and o.name.startswith(n+'.') and o.data.shape_keys and o.data.shape_keys.name.startswith(n))) for n in names}
    rig=next(o for o in S.objects if o.type=='ARMATURE')
    ids=[rig]+[o.data.shape_keys for o in meshes if o.data.shape_keys]
    for id in ids:id.animation_data.action=None
    face_channels=sorted((o for o in meshes if o.data.shape_keys),key=lambda o:o.data.name)
    def setclip(clip,f):
        for id in ids:
            for t in id.animation_data.nla_tracks:t.mute=t.name!=clip
        S.frame_set(f)
    def coords(o):
        eo=o.evaluated_get(bpy.context.evaluated_depsgraph_get());v=eo.data.vertices
        arr=np.empty(len(v)*3,dtype='f');v.foreach_get('co',arr)
        M=np.array(eo.matrix_world);return arr.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    setclip('Idle',1);bounds=np.vstack([coords(o) for o in meshes]);idx={};basis={}
    weights={}
    for n in names:
        o=lookup[n];pts=coords(o)
        if match:
            kd=KDTree(len(pts))
            for i,p in enumerate(pts):kd.insert(p,i)
            kd.balance();ii=[kd.find(p)[1] for p in match[n]]
        else:ii=np.linspace(0,len(pts)-1,min(len(pts),193),dtype=int)
        idx[n]=ii;basis[n]=pts[ii]
        weights[n]=np.array([[sum(g.weight for g in o.data.vertices[i].groups if o.vertex_groups[g.group].name==b.name) for b in sorted(rig.data.bones,key=lambda b:b.name)] for i in ii])
    tracks={};joints={};morph={};feet=[]
    for clip,frames in samples.items():
        for f in frames:
            setclip(clip,f);tag=f'{clip}-{f}'
            tracks[tag]={n:coords(lookup[n])[idx[n]] for n in names}
            joints[tag]={b.name:list(rig.matrix_world@b.head) for b in rig.pose.bones}
            morph[tag]=[o.data.shape_keys.key_blocks['Greet'].value for o in face_channels]
            if clip=='Walk':feet.append([f,*[float(coords(lookup[n])[:,2].min()) for n in ('Sole.R','Sole.L')]])
            if imported and (clip,f) in [('Greeting',28),('Walk',9),('Idle',1)]:
                capture('clearance','neutral',E/f'reimport-{clip}-{f:02}.png')
    return basis,tracks,joints,morph,weights,dict(meshes=len(meshes),joints=len(rig.data.bones),bounds_m=[bounds.min(0).tolist(),bounds.max(0).tolist()],sole_min_z_m=feet)
basis,src,j1,m1,w1,meta1=snapshot(False)
# Retain only the studio. Reimport in the same coordinates into an empty character stage.
for o in list(S.objects):
    if 'bind' in o or o.type=='ARMATURE':bpy.data.objects.remove(o,do_unlink=True)
for group in [bpy.data.actions,bpy.data.meshes,bpy.data.armatures,bpy.data.shape_keys]:
    for block in list(group):
        if not block.users:group.remove(block)
bpy.ops.import_scene.gltf(filepath=str(D/'Vesper.glb'))
_,dest,j2,m2,w2,meta2=snapshot(True,basis)
err={k:{n:float(np.linalg.norm(src[k][n]-dest[k][n],axis=1).max()) for n in names} for k in src}
results=dict(master=meta1,reimport=meta2,surface_max_m=err,joint_head_max_m={k:max(float(np.linalg.norm(np.array(p)-j2[k][n])) for n,p in j1[k].items()) for k in j1},
    morph_max=max(float(np.max(np.abs(np.array(m1[k])-m2[k]))) for k in m1))
# Bone order may differ on import. Compare by sorted names.
results['maximum_sampled_weight_delta']={n:float(np.max(np.abs(w1[n]-w2[n]))) for n in names}
results['surface_sample_count_per_mesh']={n:len(basis[n]) for n in names}
(E/'parity.json').write_text(json.dumps(results,indent=2)+'\n')
