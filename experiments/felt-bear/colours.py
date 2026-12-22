"""His colours beside the sheet's, at the same spots: python3 colours.py"""
import os,numpy as np
from PIL import Image
from shot import run
sh=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions','CH-05-hatchling-turnaround-r01.png')).convert('RGB'); r=168; a=np.asarray(sh.crop((262-r,226-r,262+r,226+r)).resize((900,900),3)).astype(float)
b=np.asarray(run(["BEAR.orbit(0,-.10),BEAR.show('rest',0,1,0)"],w=900,h=900)[0]).astype(float)
for n,x,y in(('forehead',360,250),('forehead side',560,270),('crown',400,175),('temple',190,330),('cheek low',215,490),('chin',330,545),('chin mid',560,545),('shoulder',270,630),('haunch',210,760),('paw top',345,745),('paw low',330,825),('blush',265,430),('muzzle',385,455),('muzzle low',450,485),('belly',440,650),('ear rim',155,120),('lining',690,215)):
    f=lambda m:np.mean(m[y-14:y+15,x-14:x+15].reshape(-1,3),0).astype(int); p,q=f(a),f(b); print(f'{n:14s} sheet {p} his {q} diff {q-p}')
