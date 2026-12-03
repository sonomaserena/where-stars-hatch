"""Read uncompressed numeric and embedded image payloads in the pinned study GLBs."""
import json,struct
import numpy as np
class Glb:
    def __init__(self,path):
        with open(path,'rb') as f:
            assert f.read(4)==b'glTF'
            f.read(8);n,kind=struct.unpack('<II',f.read(8));self.doc=json.loads(f.read(n))
            f.read(8);self.buf=f.read()
        self.prim=self.doc['meshes'][0]['primitives'][0]
    def view(self,i):
        v=self.doc['bufferViews'][i];off=v.get('byteOffset',0)
        return memoryview(self.buf)[off:off+v['byteLength']]
    def values(self,i):
        a=self.doc['accessors'][i]
        dtype=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        shape=(a['count'],width)
        result=np.zeros(shape,dtype)
        if 'bufferView' in a:
            j=a['bufferView'];stride=self.doc['bufferViews'][j].get('byteStride',dtype.itemsize*width)
            result[:]=np.ndarray(shape,dtype,buffer=self.view(j),offset=a.get('byteOffset',0),strides=(stride,dtype.itemsize))
        if 'sparse' in a:
            sp=a['sparse'];ids=sp['indices'];val=sp['values']
            ids=np.frombuffer(self.view(ids['bufferView']),{5121:'u1',5123:'<u2',5125:'<u4'}[ids['componentType']],count=sp['count'],offset=ids.get('byteOffset',0))
            result[ids]=np.frombuffer(self.view(val['bufferView']),dtype,count=len(ids)*width,offset=val.get('byteOffset',0)).reshape(-1,width)
        return result
    def image(self,kind):
        mat=self.doc['materials'][self.prim['material']]
        tex=(mat['normalTexture'] if kind=='normal' else mat['pbrMetallicRoughness'][kind+'Texture'])
        idx=self.doc['textures'][tex['index']]['source']
        return self.view(self.doc['images'][idx]['bufferView']).tobytes()
