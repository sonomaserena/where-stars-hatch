"""The pictures for Serena's phone, tall, with her sheet on the left and the fox on the right: python3 pictures.py. Build first with build.sh. Writes dist/show-*.jpg."""
import os
from shot import run
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions'); BG=(245,231,218)
T=Image.open(ROOT+'/CH-04-hatchling-turnaround-r01.png').convert('RGB'); E=Image.open(ROOT+'/CH-04-hatchling-expressions-r02.png').convert('RGB'); k=E.width/1527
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
r=182; a=[T.crop((x-r,238-r,x+r,238+r)) for x in(257,598,942,1299)]; b=run([f"FOX.orbit({y},-.12),FOX.show('rest',0,1,0)" for y in(0,-.82,-1.5708,3.1416)],**Q); tall(list(zip(a,b)),1,640,'show-1-turn.jpg')
P=[('rest',113,323),('happy',474,323),('delighted',835,323),('curious',1196,323),('sleepy',113,612),('surprised',474,612),('content',835,612),('affectionate',113,963),('mischievous',474,963),('determined',835,963),('bashful',1196,963),('confused',113,1252),('proud',474,1252),('pouty',835,1252)]
b=[m.crop((60,20,840,800)) for m in run([f"FOX.orbit(0,-.12,0,.93),FOX.show('{n}',.3,1,0)" for n,_,_ in P],**Q)]
tall([(cut(x,y,218),m) for (_,x,y),m in zip(P,b)],2,330,'show-2-faces.jpg',names=[n.capitalize() if n!='rest' else 'Calm' for n,_,_ in P])
g=lambda x,w,y=702:T.crop((x,y-w,x+w,y)); a=[cut(95,1606,255),g(965,195),cut(816,1606,255),cut(1177,1606,255),g(1327,195)]
b=run(["FOX.orbit(0,-.05),FOX.show('stretch',1.9)","FOX.orbit(-.5,-.05),FOX.show('curious',1)","FOX.orbit(-.5,-.05,.3),FOX.show('pounce',.72)","FOX.orbit(0,-.05),FOX.show('swish',2.4)","FOX.orbit(0,-.05),FOX.show('nap',0)"],**Q); tall(list(zip(a,b)),1,640,'show-3-poses.jpg')
g=lambda x,y,w:T.crop((x,y,x+w,y+w)); a=[g(12,772,102),g(102,772,102),g(190,772,102),g(280,772,102),g(379,772,98),g(469,772,98),g(559,772,98),g(649,772,98),g(752,765,110),g(842,765,110),g(940,765,110)]
b=[run(["FOX.orbit(.45,-.05,0,2.6),FOX.aim(.66,2.40),FOX.show('rest',0,1,0)"],wear=dict(left=v),**Q)[0] for v in('teardrop','sprig','scallops','waves')]+[run(["FOX.orbit(0,-.05,0,1.7),FOX.aim(0,1.70),FOX.show('rest',0,1,0)"],wear=dict(mark=v),**Q)[0] for v in('none','freckles','petals','crescent')]+[run(["FOX.orbit(2.45,-.05,0,1.0),FOX.show('rest',0,1,0)"],wear=dict(tail=v),**Q)[0] for v in('short','curl','sweep')]
tall(list(zip(a,b)),2,330,'show-4-charts.jpg',names=['Teardrop','Sprig','Scallops','Wave','Rosy cheeks','Freckles','Petals','Crescent','Short tail','Curl','Sweep'])
