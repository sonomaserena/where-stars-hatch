"""Painted-feature mask for the P3-03H skin finish.
Usage: python3 feature_mask.py <original base-colour image> <out feature-mask.png>
The input is the unmodified Meshy base-colour texture (private; extracted by the P3-03G facial recipe).
Dark paint (eyes, brows, mouth) and the eye glints become 1; felt skin becomes 0."""
import sys, numpy as np
from PIL import Image
def smooth(a,b,x):
    u=np.clip((x-a)/(b-a),0,1); return u*u*(3-2*u)
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('f')
pig=smooth(85,202,im[:,:,0])
glint=smooth(165,218,im[:,:,2])*(1-smooth(18,51,im[:,:,0]-im[:,:,2]))
feat=np.clip((1-pig)+glint,0,1)
Image.fromarray(np.rint(feat*255).astype('uint8')).resize((2048,2048),Image.BILINEAR).save(sys.argv[2])
