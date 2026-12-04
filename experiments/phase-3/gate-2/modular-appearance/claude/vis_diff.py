"""Pixel diff of two vis_check runs. Usage: vis_diff.py before_dir after_dir [diff_png_dir]"""
import numpy as np, glob, os, sys
from PIL import Image
from collections import Counter
C={(255,0,0):'body',(255,255,0):'hole',(0,255,0):'garment',(255,0,255):'g_in',(0,0,255):'hair'}
def lab(a):
    out=np.full(a.shape[:2],'bg',dtype=object)
    for c,n in C.items(): out[np.all(np.abs(a.astype(int)-c)<8,axis=2)]=n
    return out
tot=Counter(); per=[]
for fb in sorted(glob.glob(sys.argv[1]+'/*.png')):
    fa=os.path.join(sys.argv[2],os.path.basename(fb)); a=lab(np.array(Image.open(fb))[...,:3]); b=lab(np.array(Image.open(fa))[...,:3])
    d=a!=b; c=Counter(zip(a[d],b[d])); tot+=c; per.append((int(d.sum()),os.path.basename(fb),dict(c.most_common(4))))
    if len(sys.argv)>3 and d.sum():
        os.makedirs(sys.argv[3],exist_ok=True); im=np.array(Image.open(fa))[...,:3]//3; im[d]=[255,255,255]
        Image.fromarray(im.astype('uint8')).save(os.path.join(sys.argv[3],os.path.basename(fb)))
print('TOTAL',tot.most_common(10))
for p in sorted(per,reverse=True)[:10]: print(p)
