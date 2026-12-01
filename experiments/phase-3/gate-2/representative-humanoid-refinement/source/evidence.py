"""Capture the editable master and its NLA transition schedule, in a disposable session."""
from pathlib import Path
import bpy,json
D=Path(__file__).resolve().parents[1]
exec((D/'source/studio.py').read_text())
E=D/'evidence';R=S.objects['Vesper • rig']
ids=[R]+[o.data.shape_keys for o in S.objects if o.type=='MESH' and o.data.shape_keys]
def clip(name,frame):
    for id in ids:
        for t in id.animation_data.nla_tracks:t.mute=t.name!=name
    S.frame_set(frame)
if __name__=='__main__':
    markers=[]
    def sample(name,frame):
        clip(name,frame)
        markers.append(dict(clip=name,frame=frame,seconds=(frame-1)/24,
            head_or_tail_m={n:list(R.pose.bones[n].tail) for n in ('Hand.R','Forearm.R','Head','Foot.R','Foot.L')},
            greet=ids[1].key_blocks['Greet'].value))
    for name,frames in [('Idle',[1,13,37]),('Greeting',[7,21,28,35,42,57,65]),('Walk',[1,9,17,25,33])]:
        for f in frames:
            sample(name,f);capture('clearance','neutral',E/'motion'/f'{name}-{f:02}.png')
    (E/'markers.json').write_text(json.dumps(markers,indent=2)+'\n')
    for view,lamp in [('close','neutral'),('close','dusk'),('game','neutral'),('game','dusk'),('front','neutral'),('profile','neutral'),('three-quarter','neutral')]:
        clip('Idle',1);capture(view,lamp,E/(view+'-'+lamp+'.png'))
    clip('Greeting',28)
    for view in ['close','game','front','textile']:capture(view,'neutral',E/('greet-'+view+'.png'))
    clip('Idle',1)
    tree=bpy.data.materials['Night almanac • stranded wool'].node_tree;p=tree.nodes['Principled BSDF']
    for label in ['baseline','Normal','Roughness']:
        if label!='baseline':
            socket=p.inputs[label];link=socket.links[0];src=link.from_socket;tree.links.remove(link)
            if label=='Roughness':socket.default_value=.8
        capture('textile','neutral',E/('knit-'+label+'.png'))
        if label!='baseline':tree.links.new(src,socket)
    # Six-frame crossfades. Idle always underneath, repeated across the whole sequence.
    for name,end in [('Greeting',65),('Walk',33)]:
        for id in ids:
            for tr in id.animation_data.nla_tracks:
                tr.mute=tr.name not in ['Idle',name];strip=tr.strips[0]
                if tr.name=='Idle':strip.repeat=3
                if tr.name==name:
                    strip.frame_start=13;strip.frame_end=12+end
                    strip.blend_in=6;strip.blend_out=6;strip.extrapolation='NOTHING'
        for f in [16,end+9]:
            S.frame_set(f);capture('clearance','neutral',E/'motion'/f'blend-{name}-{f}.png')
        # Consecutive frames, 24 fps. Include pre-roll and return to idle.
        S.render.resolution_percentage=55;S.cycles.samples=3
        for f in range(1,end+24):
            S.frame_set(f);capture('clearance','neutral',Path('/tmp')/('p3gseq-'+name)/f'{f:03}.png')
        S.render.resolution_percentage=100;S.cycles.samples=8
