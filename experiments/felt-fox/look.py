"""Closer stills, the sheet beside the model: python3 look.py"""
import os
from shot import run
from PIL import Image
sh=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions','CH-04-hatchling-turnaround-r01.png')).convert('RGB'); r=182
a=run(["FOX.orbit(0,-.12),FOX.show('rest',0,1,0)","FOX.orbit(-.82,-.12),FOX.show('rest',0,1,0)"],w=1100,h=1100)
for i,x in enumerate((257,598)):
    o=Image.new('RGB',(2200,1100)); o.paste(sh.crop((x-r,238-r,x+r,238+r)).resize((1100,1100),3),(0,0)); o.paste(a[i],(1100,0)); o.save(f'dist/z{i}.png')
