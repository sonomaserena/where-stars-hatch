"""Judge a round: CH-07's expression sheet above, the model below. python3 round.py [faces|moves]. Build first with build.sh. Writes dist/round-*.png."""
import sys,os
from shot import run
from PIL import Image
SHEET=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions','CH-07-hatchling-expressions-r01.png'); im=Image.open(SHEET).convert('RGB'); k=im.width/1269
def grid(rows,S,out):
    s=Image.new('RGB',(S*max(map(len,rows)),S*len(rows)),(245,231,218))
    for y,r in enumerate(rows):
        for x,m in enumerate(r): s.paste(m.resize((S,S),3),(x*S,y*S))
    s.save('dist/'+out)
cut=lambda x,y,w:im.crop([int(v*k) for v in(x,y,x+w,y+w)])
if (sys.argv[1:] or ['faces'])[0]=='faces':
    P=[('rest',94,269),('happy',394,269),('delighted',694,269),('curious',994,269),('sleepy',94,509),('surprised',394,509),('content',694,509),('affectionate',94,801),('mischievous',394,801),('determined',694,801),('bashful',994,801),('confused',94,1041),('proud',394,1041),('pouty',694,1041)]
    top=[cut(x,y,181) for _,x,y in P]; ims=[m.crop((60,20,840,800)) for m in run([f"AXO.orbit(0,-.16),AXO.show('{n}',0,9)" for n,_,_ in P],w=900,h=900)]
    grid([top[:7],ims[:7],top[7:],ims[7:]],400,'round-faces.png')
else:
    top=[cut(x,1335,212) for x in(78,378,678,978)]
    a=run(["AXO.orbit(0,-.1),AXO.show('stretch',1.9)","AXO.orbit(0,-.1),AXO.show('rock',.35)","AXO.orbit(-.3,-.1),AXO.show('hop',.31)","AXO.orbit(0,-.1),AXO.show('delighted',.2,9)"],w=900,h=900)
    b=run([f"AXO.orbit(.9,-.08),AXO.show('hop',{t})" for t in(.08,.18,.31,.42,.5,.6)]+[f"AXO.orbit(0,-.1),AXO.show('delighted',.1,{t})" for t in(.08,.2,.3,.45)]+[f"AXO.orbit(0,-.1),AXO.show('stretch',{t})" for t in(.4,.8,1.2,3.2)]+["AXO.orbit(0,-.1),AXO.show('rock',1.05)","AXO.orbit(-.8,-.1),AXO.show('stretch',1.9)"],w=900,h=900)
    grid([top+a,b[:8],b[8:]],300,'round-moves.png')
