"""Summarize roughness (G) and metallic (B) channels of the source metallic/roughness map. Read-only."""
import struct,json,io,sys
import numpy as np
from PIL import Image
b=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); o=20+jl+8
def img(k):
    bv=j['bufferViews'][j['images'][k]['bufferView']]; return Image.open(io.BytesIO(b[o+bv.get('byteOffset',0):o+bv.get('byteOffset',0)+bv['byteLength']]))
tex=j['textures']; mr=tex[j['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']['index']]['source']
a=np.asarray(img(mr).convert('RGB')).astype(float)/255
for c,n in ((1,'roughness(G)'),(2,'metallic(B)')):
    v=a[...,c].ravel(); print(n,'mean %.3f p5 %.3f p50 %.3f p95 %.3f max %.3f frac>0.1 %.3f'%(v.mean(),*np.percentile(v,[5,50,95]),v.max(),(v>0.1).mean()))
