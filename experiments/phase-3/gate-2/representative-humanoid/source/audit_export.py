"""Inventory a pair of clean GLBs, compare binary ranges and embedded image samples."""
from pathlib import Path
import hashlib,json,struct,sys,io
import numpy as np
from PIL import Image
D=Path(__file__).resolve().parents[1]
def read(path):
    raw=Path(path).read_bytes();n=int.from_bytes(raw[12:16],'little')
    return json.loads(raw[20:20+n]),raw[28+n:],{'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}
j,x,a=read(sys.argv[1]);jj,y,b=read(sys.argv[2])
def sl(view):return slice(view.get('byteOffset',0),view.get('byteOffset',0)+view['byteLength'])
drift=[]
for i,v in enumerate(j['bufferViews']):
    ss=sl(v)
    if x[ss]!=y[ss]:
        users=[(m['name'],key) for m in j['meshes'] for p in m['primitives'] for key,ac in p['attributes'].items() if j['accessors'][ac].get('bufferView')==i]
        delta={'view':i,'primitive_attributes':users,'different_bytes':sum(l!=r for l,r in zip(x[ss],y[ss]))}
        if users and all(key=='TANGENT' for _,key in users):
            l,r=[np.frombuffer(s[ss],'<f4') for s in [x,y]];idx=np.flatnonzero(l!=r)
            delta['components']=[[int(k//4),'xyzw'[k%4],float(l[k]),float(r[k])] for k in idx]
        drift.append(delta)
material=next(m for m in j['materials'] if m['name'].startswith('Night almanac'))
pbr=material['pbrMetallicRoughness'];tex={}
for name,texinfo,ch in [('night-almanac',pbr['baseColorTexture'],None),('stitch-normal',material['normalTexture'],None),('wool-roughness',pbr['metallicRoughnessTexture'],1)]:
    im=j['images'][j['textures'][texinfo['index']]['source']];rgb=np.asarray(Image.open(io.BytesIO(x[sl(j['bufferViews'][im['bufferView']])])).convert('RGB'),int)
    inp=np.asarray(Image.open(D/'maps'/(name+'.png')),int);rgb=rgb if ch is None else rgb[:,:,ch]
    tex[name]=dict(embedded=im['name'],size=list(rgb.shape[:2]),max_byte_delta=int(abs(inp-rgb).max()))
inventory={k:len(j[k]) for k in ['meshes','materials','nodes','animations','images','skins']}
inventory.update(triangles=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives']),joints=len(j['skins'][0]['joints']),morph_meshes=sum('targets' in p for m in j['meshes'] for p in m['primitives']))
inventory['clips']={a['name']:dict(seconds=j['accessors'][a['samplers'][0]['input']]['max'][0],path_counts={t:sum(c['target']['path']==t for c in a['channels']) for t in ['translation','scale','rotation','weights']}) for a in j['animations']}
print(json.dumps(dict(first=a,second=b,identical_json=j==jj,drift=drift,inventory=inventory,textures=tex),indent=2))
