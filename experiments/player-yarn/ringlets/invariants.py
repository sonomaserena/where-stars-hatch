from pathlib import Path
import json,struct
def raw(k):
 p=Path(k+'/rawwaves.glb').read_bytes(); n=struct.unpack_from('<I',p,12)[0]; j=json.loads(p[20:20+n]);return j,[p[28+n+v.get('byteOffset',0):28+n+v.get('byteOffset',0)+v['byteLength']] for v in j['bufferViews']]
a,b=raw('prior');c,d=raw('study')
for k in ['materials','textures','nodes','skins','images','samplers','meshes']:assert a[k]==c[k]
assert all(x==y[:len(x)] for x,y in zip(b,d,strict=True)) and b[7:]==d[7:]
print('Verified all original geometry, materials, skinning, textures and rig. Extra triangles', (c['accessors'][6]['count']-a['accessors'][6]['count'])//3)
