"""Insert a shadowed understrand beneath the approved wave geometry."""
from recast import *
p=Path('prior/rawwaves.glb').read_bytes()
ln=struct.unpack_from('<I',p,12)[0]
doc=json.loads(p[20:20+ln]); blob=p[28+ln:]
def view(i):
    x=doc['bufferViews'][i]; start=x.get('byteOffset',0)
    return blob[start:start+x['byteLength']]
r=Piece()
for s in (-1,1):
    q=np.array([[.01,1.772,0],[.095,1.8,0],[.186,1.785,0],[.263,1.751,0],[.313,1.697,0],[.346,1.63,0]])
    q[:,0]*=s
    r.rope(path(q,17),np.interp(np.arange(17),[0,3,11,16],[.018,.037,.037,.019]),8)
# Two slivers visible only at an oblique angle between the roots.
r.rope(path([[.163,1.776,.212],[.22,1.784,.212],[.265,1.755,.193]],9),.015,7)
r.rope(path([[.17,1.669,.212],[.218,1.681,.212],[.254,1.648,.2]],9),.016,7)
# Last pinholes on the left in the three-quarter close-up, behind the outer locks.
r.rope(path([[-.352,1.66,.05],[-.416,1.61,.05],[-.439,1.55,.05]],13),.032,8)
r.rope(path([[-.409,1.71,-.09],[-.442,1.674,-.08],[-.456,1.635,-.075]],9),.018,7)
n=r.at
extra=[(np.vstack(r.v)-BONE).astype('<f4'),np.vstack(r.n).astype('<f4'),np.tile([10,10,10,255],(n,1)).astype('u1'),np.vstack(r.uv).astype('<f4'),np.zeros((n,4),'u1'),np.tile([255,0,0,0],(n,1)).astype('u1'),(np.vstack(r.f).ravel()+doc['accessors'][0]['count']).astype('<u4')]
b=bytearray()
for i,v in enumerate(doc['bufferViews']):
    raw=view(i)
    if i<len(extra):
        acc=doc['accessors'][i]; assert acc['bufferView']==i
        acc['count']+=len(extra[i]); raw+=extra[i].tobytes()
    b.extend(bytes(-len(b)%4));v.update(byteOffset=len(b),byteLength=len(raw));b.extend(raw)
b.extend(bytes(-len(b)%4));doc['buffers'][0]['byteLength']=len(b)
j=json.dumps(doc,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
Path('study/rawwaves.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(b)+len(j),len(j),0x4e4f534a)+j+struct.pack('<II',len(b),0x004e4942)+b)
