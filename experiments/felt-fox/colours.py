"""Its colours beside the sheet's, at the same spots: python3 colours.py"""
import os,numpy as np
from PIL import Image
from shot import run
sh=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions','CH-04-hatchling-turnaround-r01.png')).convert('RGB'); r=182; a=np.asarray(sh.crop((257-r,238-r,257+r,238+r)).resize((900,900),3)).astype(float)
b=np.asarray(run(["FOX.orbit(0,-.12),FOX.show('rest',0,1,0)"],w=900,h=900)[0]).astype(float)
for n,x,y in(('forehead',375,285),('forehead lit',400,240),('lining',215,150),('mask',375,520),('mask low',440,555),('mask brow',285,375),('blush',290,470),('bib',445,620),('leg',385,720),('paw low',395,850)):
    f=lambda m:np.mean(m[y-14:y+15,x-14:x+15].reshape(-1,3),0).astype(int); p,q=f(a),f(b); print(f'{n:14s} sheet {p} fox {q} diff {q-p}')
