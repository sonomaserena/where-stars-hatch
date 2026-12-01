"""Align entire sampled glTF quaternion streams to the node rest hemisphere.
A uniform sign flip preserves all rotations and within-clip interpolation.
"""
import json,sys,struct
from pathlib import Path
import numpy as np
p=Path(sys.argv[1]);data=bytearray(p.read_bytes())
n=struct.unpack_from('<I',data,12)[0];doc=json.loads(data[20:20+n])
for act in doc['animations']:
    for channel in act['channels']:
        target=channel['target']
        if target['path']!='rotation':continue
        node=doc['nodes'][target['node']];sam=act['samplers'][channel['sampler']]
        ac=doc['accessors'][sam['output']];view=doc['bufferViews'][ac['bufferView']]
        assert ac['componentType']==5126 and ac['type']=='VEC4' and 'byteStride' not in view
        arr=np.frombuffer(data,'<f4',4*ac['count'],28+n+view.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,4)
        if np.dot(arr[0],node.get('rotation',[0,0,0,1]))<0:
            arr*=-1
            print(act['name'],node['name'])
p.write_bytes(data)
