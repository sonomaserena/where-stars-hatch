"""The comparison Serena judges: the approved sheet (CH-28) on top, this build below, at the same height and from the same side. python3 compare.py OUT.jpg   (build first)"""
import sys,numpy as np
from shot import *
from PIL import ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__)); C=660; BG=(251,236,216); INK=(106,59,32)
V=[('Front',0,'front'),('Three-quarter',-.55,'threequarter'),('Side',-1.5708,'side'),('Back',3.14159,'back')]
ims=run([f"BUNNY.layer.back('#fbecd8'),BUNNY.orbit({y},.04,1.0,1),BUNNY.show('rest',0)" for _,y,_ in V],1,1500,1200)
def boxof(im,t=34): a=np.asarray(im).astype(int); m=np.abs(a-a[6,6]).sum(-1)>t; y=np.where(m.sum(1)>6)[0]; x=np.where(m.sum(0)>6)[0]; return x.min(),y.min(),x.max()+1,y.max()+1
T=640; s=Image.new('RGB',(4*C,2*T+150),BG); d=ImageDraw.Draw(s); f=ImageFont.load_default(32); K=None
for i,(n,_,k) in enumerate(V):
    a=Image.open(f'{H}/views/{k}.png').convert('RGB'); a=a.crop(boxof(a)); q=min(T/a.height,(C-16)/a.width); a=a.resize((round(a.width*q),round(a.height*q)),3); s.paste(a,(i*C+(C-a.width)//2,60+T-a.height))
    m=ims[i].crop(boxof(ims[i])); q=min(T/m.height,(C-16)/m.width); m=m.resize((round(m.width*q),round(m.height*q)),3); s.paste(m,(i*C+(C-m.width)//2,130+2*T-m.height)); d.text((i*C+C//2,28),n,INK,font=f,anchor='mm')
for y,t in((28,'The sheet'),(95+T,'This bunny')): d.text((16,y),t,INK,font=f,anchor='lm')
s.save(sys.argv[1],quality=90)
