"""Judge a round: the CH-04 sheets above, the model below, one size. python3 round.py [turn|dark|faces|poses|moves] Build first with build.sh. Writes dist/round-*.png."""
import sys,os
from shot import run
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','concept-art','companions')
S=560; Q=dict(w=900,h=900)
def grid(rows,out):
    s=Image.new('RGB',(S*max(map(len,rows)),S*len(rows)),(245,231,218))
    for y,r in enumerate(rows):
        for x,m in enumerate(r): s.paste(m.resize((S,S),3),(x*S,y*S))
    s.save('dist/'+out)
sheet=Image.open(ROOT+'/CH-04-hatchling-turnaround-r01.png').convert('RGB'); expr=Image.open(ROOT+'/CH-04-hatchling-expressions-r02.png').convert('RGB'); k=expr.width/1527
cut=lambda x,y,w:expr.crop([int(v*k) for v in(x,y,x+w,y+w)])
what=sys.argv[1] if len(sys.argv)>1 else 'turn'
if what in('turn','dark','plain'):
    r=182; top=[sheet.crop((x-r,238-r,x+r,238+r)) for x in(257,598,942,1299)]
    pre=dict(dark="FOX.layer.back('#6d7a86'),",plain="FOX.layer.fuzz(false),FOX.layer.felt(false),").get(what,'')
    grid([top,run([f"{pre}FOX.orbit({a},-.12),FOX.show('rest',0,1,0)" for a in(0,-.82,-1.5708,3.1416)],**Q)],f'round-{what}.png')
if what=='faces':
    P=[('rest',113,323),('happy',474,323),('delighted',835,323),('curious',1196,323),('sleepy',113,612),('surprised',474,612),('content',835,612),('affectionate',113,963),('mischievous',474,963),('determined',835,963),('bashful',1196,963),('confused',113,1252),('proud',474,1252),('pouty',835,1252)]
    top=[cut(x,y,218) for _,x,y in P]; ims=run([f"FOX.orbit(0,-.12),FOX.show('{n}',.3,1,0)" for n,_,_ in P],**Q)
    S=400; grid([top[:7],ims[:7],top[7:],ims[7:]],'round-faces.png')
if what=='poses':
    g=lambda x,w,y=702:sheet.crop((x,y-w,x+w,y)); top=[cut(x,1606,255) for x in(95,455,816,1177)]+[g(965,195),g(1130,195),g(1327,195)]
    a=run(["FOX.orbit(0,-.05),FOX.show('stretch',1.9)","FOX.orbit(0,-.05),FOX.show('curious',1)","FOX.orbit(-.5,-.05),FOX.show('pounce',.72)","FOX.orbit(-.6,-.05),FOX.show('swish',1.4)","FOX.orbit(-.5,-.05),FOX.show('curious',1)","FOX.orbit(.5,-.05),FOX.show('pounce',1.2)","FOX.orbit(0,-.05),FOX.show('nap',0)"],**Q)
    c=run(["FOX.orbit(0,-.05),FOX.show('walk',.10)","FOX.orbit(-.75,-.05),FOX.show('walk',.10)","FOX.orbit(-1.5708,-.05),FOX.show('walk',.35)","FOX.orbit(3.1416,-.05),FOX.show('walk',.60)","FOX.orbit(-1.5708,-.05),FOX.show('pounce',.72)","FOX.orbit(.7,-.05),FOX.show('nap',0)","FOX.orbit(0,.5),FOX.show('nap',0)"],**Q); S=440; grid([top,a,c],'round-poses.png')
if what=='moves':
    a=run([f"FOX.orbit(1.25,-.05,.35),FOX.show('hop',{t})" for t in(.0,.40,.60,.72,.84,.98,1.10,1.35)]+[f"FOX.orbit(-1.5708,-.05),FOX.show('walk',{t})" for t in(0,.125,.25,.375,.5,.625,.75,.875)]+[f"FOX.orbit(-1.1,-.05),FOX.show('pounce',{t})" for t in(.4,.9,2.05,2.17,2.30,2.45,2.62,3.0)]+[f"FOX.orbit(0,-.05),FOX.show('swish',{t})" for t in(.7,1.1,1.6,1.9,2.2,2.7,3.1,4.6)],**Q); S=330; grid([a[i:i+8] for i in range(0,32,8)],'round-moves.png')
if what=='wear':     # the sheet's small panels: ear ornaments, Moon marks and tails
    g=lambda x,y,w,h=None:sheet.crop((x,y,x+w,y+(h or w)))
    top=[g(12,772,102),g(102,772,102),g(190,772,102),g(280,772,102),g(379,772,98),g(469,772,98),g(559,772,98),g(649,772,98),g(752,765,110),g(842,765,110),g(940,765,110)]
    a=[run(["FOX.orbit(.45,-.05,0,2.6),FOX.aim(.66,2.40),FOX.show('rest',0,1,0)"],wear=dict(left=v),**Q)[0] for v in('teardrop','sprig','scallops','waves')]
    a+=[run(["FOX.orbit(0,-.05,0,1.7),FOX.aim(0,1.70),FOX.show('rest',0,1,0)"],wear=dict(mark=v),**Q)[0] for v in('none','freckles','petals','crescent')]
    a+=[run(["FOX.orbit(3.1416,-.05,0,1.0),FOX.show('rest',0,1,0)"],wear=dict(tail=v),**Q)[0] for v in('short','curl','sweep')]; S=300; grid([top,a],'round-wear.png')
