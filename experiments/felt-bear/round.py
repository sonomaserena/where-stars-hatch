"""Judge a round: the CH-05 sheets above, the model below, one size. python3 round.py [turn|dark|faces|poses|moves] Build first with build.sh. Writes dist/round-*.png."""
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
sheet=Image.open(ROOT+'/CH-05-hatchling-turnaround-r01.png').convert('RGB'); expr=Image.open(ROOT+'/CH-05-hatchling-expressions-r01.png').convert('RGB'); k=expr.width/1527
cut=lambda x,y,w:expr.crop([int(v*k) for v in(x,y,x+w,y+w)])
what=sys.argv[1] if len(sys.argv)>1 else 'turn'
if what in('turn','dark','plain'):
    r=168; top=[sheet.crop((x-r,226-r,x+r,226+r)) for x in(262,610,945,1284)]
    pre=dict(dark="BEAR.layer.back('#6d7a86'),",plain="BEAR.layer.fuzz(false),BEAR.layer.felt(false),").get(what,'')
    grid([top,run([f"{pre}BEAR.orbit({a},-.10),BEAR.show('rest',0,1,0)" for a in(0,-.72,-1.5708,3.1416)],**Q)],f'round-{what}.png')
if what=='faces':
    P=[('rest',113,323),('happy',474,323),('delighted',835,323),('curious',1196,323),('sleepy',113,612),('surprised',474,612),('content',835,612),('affectionate',113,963),('mischievous',474,963),('determined',835,963),('bashful',1196,963),('confused',113,1252),('proud',474,1252),('pouty',835,1252)]
    top=[cut(x,y,218) for _,x,y in P]; ims=[m.crop((110,10,790,690)) for m in run([f"BEAR.orbit(0,-.10),BEAR.show('{n}',.3,1,0)" for n,_,_ in P],**Q)]
    S=400; grid([top[:7],ims[:7],top[7:],ims[7:]],'round-faces.png')
if what=='poses':
    g=lambda x,w:sheet.crop((x,660-w,x+w,660)); top=[cut(x,1606,255) for x in(95,455,816,1177)]+[g(948,175),g(1125,185),g(1330,175)]
    a=run(["BEAR.orbit(0,-.05),BEAR.show('stretch',2.2)","BEAR.orbit(.25,-.05),BEAR.show('paw',1.2)","BEAR.orbit(-.75,-.05),BEAR.show('walk',.10)","BEAR.orbit(0,-.05),BEAR.show('belly',.2)","BEAR.orbit(-.35,-.05),BEAR.show('paw',.55)","BEAR.orbit(.75,-.05),BEAR.show('walk',.40)","BEAR.orbit(0,-.05),BEAR.show('nap',0)"],**Q); S=440; c=run(["BEAR.orbit(0,-.05),BEAR.show('walk',.10)","BEAR.orbit(-1.5708,-.05),BEAR.show('walk',.10)","BEAR.orbit(1.5708,-.05),BEAR.show('walk',.40)","BEAR.orbit(-1.2,-.05),BEAR.show('belly',.2)","BEAR.orbit(-1.2,-.05),BEAR.show('paw',1.2)","BEAR.orbit(.7,-.05),BEAR.show('nap',0)","BEAR.orbit(-.8,-.05),BEAR.show('nap',0)"],**Q); grid([top,a,c],'round-poses.png')
if what=='moves':
    a=run([f"BEAR.orbit(-.6,-.05),BEAR.show('hop',{t})" for t in(.0,.45,.78,.88,1.08,1.28,1.48,1.9)]+[f"BEAR.orbit(-1.5708,-.05),BEAR.show('walk',{t})" for t in(0,.125,.25,.375,.5,.625,.75,.875)]+[f"BEAR.orbit(0,-.05),BEAR.show('stretch',{t})" for t in(.4,.9,1.4,3.6)]+[f"BEAR.orbit(.4,-.05),BEAR.show('pat',{t})" for t in(.2,.4,.6,.8)],**Q); S=330; grid([a[:8],a[8:16],a[16:]],'round-moves.png')
if what=='nap':
    a=run([f"BEAR.orbit({y},{e}),BEAR.show('nap',0)" for y,e in((0,-.05),(.5,-.05),(-.5,-.05),(0,.35))]+[f"BEAR.orbit(-.75,-.05),BEAR.show('walk',{t})" for t in(0,.25,.5,.75)]+[f"BEAR.orbit(-1.5708,-.12),BEAR.show('walk',{t})" for t in(0,.125,.25,.375)],**Q); S=500; grid([a[:4],a[4:8],a[8:]],'round-nap.png')
if what=='wear':     # the sheet's small panels: ear ornaments, Moon marks and tails
    import shot
    g=lambda x,y,w,h=None:sheet.crop((x,y,x+w,y+(h or w)))
    top=[g(20,731,102),g(112,731,102),g(204,731,102),g(297,731,102),g(405,731,98),g(502,731,98),g(600,731,98),g(698,731,98),g(812,731,110),g(922,731,110),g(1030,731,110)]
    a=[run(["BEAR.orbit(.35,-.05,0,3.1),BEAR.aim(.78,2.25),BEAR.show('rest',0,1,0)"],wear=dict(left=v),**Q)[0] for v in('teardrop','sprig','scallops','waves')]
    a+=[run(["BEAR.orbit(0,-.05,0,1.7),BEAR.aim(0,1.75),BEAR.show('rest',0,1,0)"],wear=dict(mark=v),**Q)[0] for v in('none','freckles','petals','crescent')]
    a+=[run(["BEAR.orbit(3.1416,-.05,0,1.5),BEAR.aim(0,.65),BEAR.show('rest',0,1,0)"],wear=dict(tail=v),**Q)[0] for v in('short','curl','sweep')]; S=300; grid([top,a],'round-wear.png')
