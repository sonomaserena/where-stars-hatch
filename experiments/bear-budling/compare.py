"""The comparison Serena judges: the approved sheet (CH-30) above, this build below, four views at one size. python3 compare.py OUT.jpg   (build first)"""
import sys
from shot import *
from PIL import ImageDraw,ImageFont
V=[('front','Front',0),('threequarter','Three-quarter',.75),('side','Side',-1.5708),('back','Back',3.14159)]; C=620; art=Image.open(os.path.dirname(os.path.abspath(__file__))+'/../../concept-art/companions/CH-30-turnaround-r01.png').convert('RGB')
ims=run([f"BEAR.layer.back('#fbe9d5'),BEAR.orbit({y},-.12,0,.86),BEAR.show('zero',0)" for _,_,y in V],1,1000,1000)
X=dict(front=(79,362),threequarter=(429,712),side=(801,1084),back=(1164,1447)); s=Image.new('RGB',(4*C,2*C+120),(251,233,213)); d=ImageDraw.Draw(s); f=ImageFont.load_default(34)
for i,((k,n,_),m) in enumerate(zip(V,ims)):
    a=art.crop((X[k][0],66,X[k][1],366)); w=int(a.width*C/a.height); s.paste(a.resize((w,C),3),(i*C+(C-w)//2,60)); s.paste(m.crop((30,45,970,985)).resize((C,C),3),(i*C,60+C+40)); d.text((i*C+C//2,30),n,(91,63,46),font=f,anchor='mm')
d.text((20,30),'The sheet',(91,63,46),font=f,anchor='lm'); d.text((20,60+C+20),'This bear',(91,63,46),font=f,anchor='lm'); s.save(sys.argv[1],quality=90)
