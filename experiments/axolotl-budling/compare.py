"""The comparison Serena judges: the approved sheet (CH-32) on top, the corrected views in the middle, this build below. python3 compare.py OUT.jpg   (build first)
The three corrected views are the truth where the sheet's own pictures disagree (it draws four frills a side and a doubled tail). He is drawn at one scale across his row, and each corrected view is matched to his height."""
import sys,numpy as np
from shot import *
from PIL import ImageDraw,ImageFont
HERE_=os.path.dirname(os.path.abspath(__file__)); C=660; BG=(251,233,213); INK=(110,62,58)
V=[('Front',0,'rest'),('Three-quarter',-.75,'rest'),('Side',1.5708,'straight'),('Back',3.14159,'zero')]      # front and three-quarter sit as he does, with his fin swung round; side and back hold the corrected views' straight pose
sh=Image.open(HERE_+'/../../concept-art/companions/CH-32-turnaround-r01.png').convert('RGB'); S=[(30,44,366,284),(385,44,728,284),(735,44,1075,284),(1150,44,1462,284)]
SHIFT=[0,0,.95,0]; ims=run([f"AXO.layer.back('#fbe9d5'),AXO.orbit({y},-.12,1.5,1),AXO.show('{m}',0)" for _,y,m in V],1,1600,1100)
def boxof(im,t=26): a=np.asarray(im).astype(int); m=np.abs(a-a[6,6]).sum(-1)>t; y=np.where(m.sum(1)>3)[0]; x=np.where(m.sum(0)>3)[0]; return x.min(),y.min(),x.max()+1,y.max()+1
B=[boxof(m) for m in ims]; K=min((C-26)/(b[2]-b[0]) for b in B); tall=int(max((b[3]-b[1]) for b in B)*K)+30; top=60; r0=C-190
s=Image.new('RGB',(4*C,top+r0+2*(tall+60)),BG); d=ImageDraw.Draw(s); f=ImageFont.load_default(32); g=ImageFont.load_default(24)
def put(im,i,y,h): s.paste(im,(i*C+(C-im.width)//2,y+h-im.height))
for i,(n,*_) in enumerate(V):
    a=sh.crop(S[i]); k=min((C-16)/a.width,(r0-10)/a.height); a=a.resize((round(a.width*k),round(a.height*k)),3); put(a,i,top,r0-10); d.text((i*C+C//2,30),n,INK,font=f,anchor='mm')
    m=ims[i].crop(B[i]); m=m.resize((round(m.width*K),round(m.height*K)),3); put(m,i,top+r0+tall+60+40,tall); hh=m.height
    k={0:'front',2:'side',3:'back'}.get(i); y=top+r0+40
    if k is None: d.text((i*C+C//2,y+tall//2),'(no corrected view from here)',INK,font=g,anchor='mm'); continue
    v=Image.open(f'{HERE_}/views/{k}.png').convert('RGB'); v=v.crop(boxof(v)); q=min(hh/v.height,(C-16)/v.width); put(v.resize((round(v.width*q),round(v.height*q)),3),i,y,tall)
for y,t in((top+6,'The sheet'),(top+r0+20,'Corrected views'),(top+r0+tall+60+20,'This axolotl')): d.text((16,y),t,INK,font=f,anchor='lm')
s.save(sys.argv[1],quality=90)
