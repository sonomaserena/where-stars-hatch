"""Compare underlying geometry, paint, landmark motion and clip structure directly in glTF."""
from pathlib import Path
from io import BytesIO
import json,sys,hashlib
import numpy as np
from PIL import Image
from glb_io import Glb
out=Path(sys.argv[1]);ref=Glb(sys.argv[2]);a=Glb(out/'Original.glb')
def xyz(p):return p[:,[0,2,1]]*[1,-1,1]
def att(g,k):return g.values(g.prim['attributes'][k])
def target(g,i):return xyz(g.values(g.prim['targets'][i]['POSITION']))
def metric(p):return np.round(p,5).tolist()
p=xyz(att(a,'POSITION'));x,y,z=p.T
uv=att(a,'TEXCOORD_0')
img=np.asarray(Image.open(BytesIO(a.image('baseColor'))).convert('RGB'))
rgb=img[(uv[:,1]*img.shape[0]).astype(int).clip(0,img.shape[0]-1),(uv[:,0]*img.shape[1]).astype(int).clip(0,img.shape[1]-1)]
dark=(rgb[:,0]<140)&(y<-.15)
blink=target(a,3);smile=target(a,4)
report={'payload':{},'eye':{},'smile':{}}
for side,sign in [('L',1),('R',-1)]:
    eye=dark&(sign*x>.10)&(sign*x<.18)&(z>1.30)&(z<1.435)
    central=eye&(abs(x-sign*.14)<.006)
    aperture=[float(np.ptp((z+w*blink[:,2])[central])*1000) for w in [0,1]]
    corner=dark&(sign*x>.057)&(sign*x<.071)&(z>1.225)&(z<1.251)
    cheek=(abs(x-sign*.103)<.012)&(abs(z-1.264)<.012)&(y<-.19)
    report['eye'][side]={'painted_central_height_mm':aperture,'percent_compacted':100*(1-aperture[1]/aperture[0])}
    report['smile'][side]={'corner_median_delta_xyz_mm':metric(np.median(smile[corner],axis=0)*1000),'cheek_median_delta_xyz_mm':metric(np.median(smile[cheek],axis=0)*1000)}
center=dark&(abs(x)<.009)&(z>1.20)&(z<1.23)
report['smile']['center_median_delta_xyz_mm']=metric(np.median(smile[center],axis=0)*1000)
for tone in ['Original','Medium','Deep']:
    obj=Glb(out/(tone+'.glb'))
    same={k:np.array_equal(att(ref,k),att(obj,k)) for k in ref.prim['attributes']}
    same['indices']=np.array_equal(ref.values(ref.prim['indices']),obj.values(obj.prim['indices']))
    same['bind']=np.array_equal(ref.values(ref.doc['skins'][0]['inverseBindMatrices']),obj.values(obj.doc['skins'][0]['inverseBindMatrices']))
    same['body_morphs']=all(np.array_equal(target(obj,i),target(ref,i)) for i in range(3))
    same['facial_morphs_vs_original_tone']=all(np.array_equal(target(obj,i),target(a,i)) for i in (3,4))
    images={k:hashlib.sha256(obj.image(k)).hexdigest() for k in ('baseColor','metallicRoughness','normal')}
    same_maps={k:obj.image(k)==ref.image(k) for k in images}
    report['payload'][tone]=dict(accepted_arrays_equal=same,accepted_images_equal=same_maps,image_sha256=images,targets=obj.doc['meshes'][0]['extras']['targetNames'],
        joints=len(obj.doc['skins'][0]['joints']),channels=[c['target']['path'] for c in obj.doc['animations'][0]['channels']])
(out/'landmarks.json').write_text(json.dumps(report,indent=2))
