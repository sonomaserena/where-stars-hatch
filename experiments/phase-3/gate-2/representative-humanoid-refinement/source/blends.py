"""Replay the same two six-frame NLA fades in master and reimport track order."""
from pathlib import Path
import bpy,numpy as np,json,csv,gzip
D=Path(__file__).resolve().parents[1];E=D/'evidence'
S=bpy.context.scene
def replay(label):
    exec((D/"source/studio.py").read_text(),globals())
    rig=next(o for o in S.objects if o.type=='ARMATURE')
    ids=[rig]+[o.data.shape_keys for o in S.objects if o.type=='MESH' and o.data.shape_keys]
    keys=next(o.data.shape_keys for o in S.objects if o.type=='MESH' and o.name.startswith('Lower lip'))
    obs={};positions={};rotations={}
    for name,end in [('Greeting',65),('Walk',33)]:
        for id in ids:
            ad=id.animation_data;ad.action=None
            tr=ad.nla_tracks;actions={t.name:t.strips[0].action for t in tr}
            for a in actions.values():a.use_fake_user=True
            for t in list(tr):tr.remove(t)
            for n in ('Idle',name,('Walk' if name=='Greeting' else 'Greeting')):
                t=tr.new();t.name=n;st=t.strips.new(n,13 if n==name else 1,actions[n]);t.mute=n not in ('Idle',name)
                if n=='Idle':st.repeat=3
                if n==name:st.blend_in=6;st.blend_out=6;st.extrapolation='NOTHING'
        states=[];heads=[];rots=[];names=sorted(rig.pose.bones.keys())
        for f in range(1,end+24):
            S.frame_set(f)
            if (name=='Walk' and f in [16,42]) or (name=='Greeting' and f in [16,19,33,39,40,41,42,47,54,69,74,80]):
                capture('clearance','neutral',E/'motion'/f'{label}-blend-{name}-{f}.png')
            heads.append([list(rig.matrix_world@rig.pose.bones[n].head) for n in names])
            rots.append([list((rig.pose.bones[n].matrix@rig.data.bones[n].matrix_local.inverted()).to_quaternion()) for n in names])
            q=[rig.matrix_world@rig.pose.bones[n].head for n in ('Head','Forearm.R','Hand.R','Foot.R','Foot.L')]
            q+=[S.objects['Cuff.R'].evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices[0].co.copy()]
            states.append([*np.asarray(q).ravel(),keys.key_blocks['Greet'].value])
        obs[name]=np.array(states)
        positions[name]=np.asarray(heads);rotations[name]=np.asarray(rots)
    return obs,positions,rotations,names
a,pa,ra,names=replay("master");bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=24
bpy.ops.import_scene.gltf(filepath=str(D/'Vesper.glb'));b,pb,rb,import_names=replay("glb");assert names==import_names
out={}
for name,x in a.items():
    # Cuff vertex order after import may differ. Compare motion relative to rest separately.
    y=b[name];errs=np.linalg.norm((x[:,:15]-y[:,:15]).reshape(-1,5,3),axis=2)
    out[name]={'frames':len(x),'max_joint_delta_m':float(errs.max()),'max_morph_delta':float(abs(x[:,-1]-y[:,-1]).max()),
        'max_master_joint_step_m':float(np.linalg.norm(np.diff(x[:,:15],axis=0).reshape(-1,5,3),axis=2).max()),
        'midpoints':{str(f):{'source_joint_heads_m':x[f-1,:15].reshape(5,3).tolist(),'order':['head','elbow.R','wrist.R','ankle.R','ankle.L'],'morph':x[f-1,-1],'max_joint_delta_m':float(errs[f-1].max())} for f in (16,len(x)-14)}}
(E/'blends.json').write_text(json.dumps(out,indent=2)+'\n')

with gzip.open(E/'transition-frames.csv.gz','wt') as stream:
    w=csv.writer(stream);w.writerow(['clip','frame','joint','src_x','src_y','src_z','glb_x','glb_y','glb_z','src_qw','src_qx','src_qy','src_qz','glb_qw','glb_qx','glb_qy','glb_qz','metres','degrees'])
    for name in a:
        u=ra[name];v=rb[name]
        dot=np.sum(u*v,axis=2)/(np.linalg.norm(u,axis=2)*np.linalg.norm(v,axis=2))
        angle=np.degrees(2*np.arccos(np.clip(abs(dot),0,1)))
        distance=np.linalg.norm(pa[name]-pb[name],axis=2)
        out[name]['all_joint_max_m']=float(distance.max());out[name]['all_joint_max_degrees']=float(angle.max())
        for f in range(len(u)):
            for i,n in enumerate(names):
                w.writerow([name,f+1,n,*pa[name][f,i],*pb[name][f,i],*u[f,i],*v[f,i],distance[f,i],angle[f,i]])
(E/'blends.json').write_text(json.dumps(out,indent=2)+'\n')
