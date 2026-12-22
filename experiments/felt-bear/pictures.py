"""The pictures for Serena's phone, tall, with her sheet on the left and him on the right: python3 pictures.py. Build first with build.sh. Writes dist/show-*.jpg."""
import os
from shot import run
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions'); BG=(245,231,218)
T=Image.open(ROOT+'/CH-05-hatchling-turnaround-r01.png').convert('RGB'); E=Image.open(ROOT+'/CH-05-hatchling-expressions-r01.png').convert('RGB'); k=E.width/1527
cut=lambda x,y,w:E.crop([int(v*k) for v in(x,y,x+w,y+w)]); Q=dict(w=900,h=900)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',s)
def tall(pairs,cols,S,out,head=True,names=None):
    H=56 if head else 0; L=34 if names else 0; rows=-(-len(pairs)//cols); o=Image.new('RGB',(cols*2*S+(cols-1)*16,H+rows*(S+L)),BG); d=ImageDraw.Draw(o)
    for c in range(cols):
        if head:
            for i,t in enumerate(('Your sheet','The model')): d.text((c*(2*S+16)+i*S+S/2,H/2),t,font=F(26),fill=(91,63,46),anchor='mm')
    for i,(a,b) in enumerate(pairs):
        x=i%cols*(2*S+16); y=H+i//cols*(S+L); o.paste(a.resize((S,S),3),(x,y)); o.paste(b.resize((S,S),3),(x+S,y))
        if names: d.text((x+S,y+S+L/2),names[i],font=F(20),fill=(91,63,46),anchor='mm')
    o.save('dist/'+out,quality=90); print(out,o.size)
r=168; a=[T.crop((x-r,226-r,x+r,226+r)) for x in(262,610,945,1284)]; b=run([f"BEAR.orbit({y},-.10),BEAR.show('rest',0,1,0)" for y in(0,-.72,-1.5708,3.1416)],**Q); tall(list(zip(a,b)),1,640,'show-1-turn.jpg')
P=[('rest',113,323),('happy',474,323),('delighted',835,323),('curious',1196,323),('sleepy',113,612),('surprised',474,612),('content',835,612),('affectionate',113,963),('mischievous',474,963),('determined',835,963),('bashful',1196,963),('confused',113,1252),('proud',474,1252),('pouty',835,1252)]
b=[m.crop((95,0,805,710)) for m in run([f"BEAR.orbit(0,-.10,0,.93),BEAR.show('{n}',.3,1,0)" for n,_,_ in P],**Q)]
tall([(cut(x,y,218),m) for (_,x,y),m in zip(P,b)],2,330,'show-2-faces.jpg',names=[n.capitalize() if n!='rest' else 'Calm' for n,_,_ in P])
g=lambda x,w:T.crop((x,660-w,x+w,660)); a=[cut(95,1606,255),cut(1177,1606,255),cut(816,1606,255),g(948,175),g(1330,175)]
b=run(["BEAR.orbit(0,-.05),BEAR.show('stretch',2.2)","BEAR.orbit(0,-.05),BEAR.show('belly',.2)","BEAR.orbit(-.62,-.05,.12),BEAR.show('walk',.92)","BEAR.orbit(-.35,-.05,.12),BEAR.show('paw',1.2)","BEAR.orbit(.30,-.05),BEAR.show('nap',0)"],**Q); tall(list(zip(a,b)),1,640,'show-3-poses.jpg')
s=lambda x,y,w:T.crop((x,y,x+w,y+w)); a=[s(20,731,102),s(112,731,102),s(204,731,102),s(297,731,102),s(405,731,98),s(502,731,98),s(600,731,98),s(698,731,98),s(812,731,110),s(922,731,110),s(1030,731,110)]
b=[run(["BEAR.orbit(.35,-.05,0,3.1),BEAR.aim(.78,2.25),BEAR.show('rest',0,1,0)"],wear=dict(left=v),**Q)[0] for v in('teardrop','sprig','scallops','waves')]+[run(["BEAR.orbit(0,-.05,0,1.7),BEAR.aim(0,1.75),BEAR.show('rest',0,1,0)"],wear=dict(mark=v),**Q)[0] for v in('none','freckles','petals','crescent')]+[run(["BEAR.orbit(3.1416,-.05,0,1.35),BEAR.aim(-.12,.65),BEAR.show('rest',0,1,0)"],wear=dict(tail=v),**Q)[0] for v in('short','curl','sweep')]
tall(list(zip(a,b)),2,330,'show-4-charts.jpg',names=['Teardrop','Sprig','Scallops','Wave','Rosy cheeks','Freckles','Petals','Crescent','Short tail','Curl','Sweep'])
