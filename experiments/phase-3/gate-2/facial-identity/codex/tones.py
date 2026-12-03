"""Author two private sRGB base-color alternatives from the packed original base color."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
source,out=map(Path,sys.argv[1:])
from glb_io import Glb
from io import BytesIO
img=np.asarray(Image.open(BytesIO(Glb(source).image('baseColor')) if source.suffix.lower()=='.glb' else source).convert('RGB'))
def smooth(a,b,x):
    u=np.clip((x-a)/(b-a),0,1)
    return u*u*(3-2*u)
for name,base,ink in [('Medium',(164,106,78),(40,23,17)),('Deep',(99,60,48),(23,13,12))]:
    result=np.empty_like(img)
    for i in range(0,len(img),128):
        p=img[i:i+128].astype('f')
        # Carry warm cheek variation and retain separate dark paint and pale eye glints.
        pigment=smooth(85,202,p[:,:,0])[:,:,None]
        skin=np.asarray(base)*(p/[248,201,145])**1.28
        marks=np.asarray(ink)*np.clip(p/[58,31,14],.3,3)**.70
        tone=marks+(skin-marks)*pigment
        glint=(smooth(165,218,p[:,:,2])*(1-smooth(18,51,p[:,:,0]-p[:,:,2])))[:,:,None]
        mixed=tone+(p*.92-tone)*glint
        result[i:i+128]=np.rint(np.clip(mixed,0,255)).astype('uint8')
    Image.fromarray(result).save(out/(name+'.png'),compress_level=4)
