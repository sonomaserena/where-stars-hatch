"""Read the two diagnostic GLBs directly and evaluate their standard skin and morph channels."""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation

D=Path(sys.argv[1])
width={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}
types={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
for label in ('weights','one-corrective'):
    with (D/(label+'.glb')).open('rb') as f:
        f.read(12)
        n,_=struct.unpack('<II',f.read(8))
        doc=json.loads(f.read(n))
        f.read(8)
        binary=f.read()
    def view(index,count,columns,dtype,offset=0):
        desc=doc['bufferViews'][index]
        size=np.dtype(dtype).itemsize
        return np.ndarray((count,columns),dtype,buffer=binary,offset=desc.get('byteOffset',0)+offset,
                          strides=(desc.get('byteStride',size*columns),size))
    def read(index):
        a=doc['accessors'][index]
        cols=width[a['type']]
        dtype=types[a['componentType']]
        if 'bufferView' in a:
            data=view(a['bufferView'],a['count'],cols,dtype,a.get('byteOffset',0))
        else:
            data=np.zeros((a['count'],cols),dtype)
        if 'sparse' in a:
            data=data.copy()
            s=a['sparse']
            i,val=s['indices'],s['values']
            ids=view(i['bufferView'],s['count'],1,types[i['componentType']],i.get('byteOffset',0)).ravel()
            data[ids]=view(val['bufferView'],s['count'],cols,dtype,val.get('byteOffset',0))
        return data
    primitive=doc['meshes'][0]['primitives'][0]
    attr=primitive['attributes']
    p=read(attr['POSITION'])
    joints=read(attr['JOINTS_0'])
    w=read(attr['WEIGHTS_0'])
    assert np.allclose(w.sum(1),1,atol=1e-6)
    skin=doc['skins'][0]
    inverse_bind=read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    clip=doc['animations'][0]
    def gltf_to_blender(v): return v[:,[0,2,1]]*[1,-1,1]
    ref_rest=np.load(D/f'points-{label}-1.npy')
    distance,order=cKDTree(ref_rest).query(gltf_to_blender(p))
    assert distance.max()<1e-5 and np.unique(order).size==len(ref_rest)
    for frame in (1,7,13,19,25):
        time=frame/24
        nodes=[dict(n) for n in doc['nodes']]
        for chan in clip['channels']:
            sampler=clip['samplers'][chan['sampler']]
            times=read(sampler['input']).ravel()
            # These five times are baked keys or held constant tracks.
            k=np.argmin(abs(times-time))
            if not np.isclose(times[k],time):
                assert sampler['interpolation']=='STEP'
                k=max(0,times.searchsorted(time,side='right')-1)
            target=chan['target']
            nodes[target['node']][target['path']]=read(sampler['output'])[k]
        world={}
        def visit(index,parent):
            node=nodes[index]
            m=np.eye(4)
            m[:3,:3]=Rotation.from_quat(node.get('rotation',[0,0,0,1])).as_matrix()@np.diag(node.get('scale',[1,1,1]))
            m[:3,3]=node.get('translation',[0,0,0])
            world[index]=parent@m
            for child in node.get('children',[]): visit(child,world[index])
        for root in doc['scenes'][doc.get('scene',0)]['nodes']: visit(root,np.eye(4))
        posed=p.copy()
        meshnode=next(n for n in nodes if 'mesh' in n)
        if 'targets' in primitive:
            posed+=meshnode['weights'][0]*read(primitive['targets'][0]['POSITION'])
        matrices=np.array([world[i] for i in skin['joints']])@inverse_bind
        blend=np.einsum('nk,nkij->nij',w,matrices[joints])
        result=np.einsum('nij,nj->ni',blend[:,:3,:3],posed)+blend[:,:3,3]
        diff=np.linalg.norm(gltf_to_blender(result)-np.load(D/f'points-{label}-{frame}.npy')[order],axis=1)
        print(label,frame,'max mm direct vs reimport',1000*diff.max())
        assert diff.max()<5e-5
