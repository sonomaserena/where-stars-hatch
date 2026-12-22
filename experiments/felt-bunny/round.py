"""Judge a round: the CH-06 sheet above, the model below, one size. python3 round.py [turn|faces|poses|dark] Build first with build.sh. Writes dist/round-*.png."""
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
what=sys.argv[1] if len(sys.argv)>1 else 'turn'
if what in('turn','dark'):
    im=Image.open(ROOT+'/CH-06-hatchling-turnaround-r01.png').convert('RGB'); r=168
    top=[im.crop((x-r,207-r,x+r,207+r)) for x in(367,748,1100,1409)]
    pre="BUN.layer.back('#8a7a86')," if what=='dark' else ''
    ims=run([f"{pre}BUN.orbit({a},-.13),BUN.show('rest',0,1,0)" for a in(0,-.80,-1.5708,3.1416)],**Q); grid([top,ims],f'round-{what}.png')
if what=='faces':
    im=Image.open(ROOT+'/CH-06-hatchling-expressions-r01.png').convert('RGB'); k=im.width/1269
    P=[('rest',94,269),('happy',394,269),('delighted',694,269),('curious',994,269),('sleepy',94,509),('surprised',394,509),('content',694,509),('affectionate',94,801),('mischievous',394,801),('determined',694,801),('bashful',994,801),('confused',94,1041),('proud',394,1041),('pouty',694,1041)]
    top=[im.crop([int(v*k) for v in(x,y,x+181,y+181)]) for _,x,y in P]
    ims=[m.crop((90,20,810,740)) for m in run([f"BUN.orbit(0,-.13),BUN.show('{n}',.3,1,0)" for n,_,_ in P],**Q)]
    S=400; grid([top[:7],ims[:7],top[7:],ims[7:]],'round-faces.png')
if what=='poses':
    im=Image.open(ROOT+'/CH-06-hatchling-expressions-r01.png').convert('RGB'); k=im.width/1269; g=Image.open(ROOT+'/CH-06-hatchling-turnaround-r01.png').convert('RGB')
    top=[im.crop([int(v*k) for v in(x,1335,x+212,1547)]) for x in(78,378,678,978)]+[g.crop((1345,415,1505,575)),g.crop((1545,415,1730,600))]
    a=run(["BUN.orbit(0,-.05),BUN.show('stretch',1.7,1,0)","BUN.orbit(.35,-.05),BUN.show('mischievous',.3,1,0)","BUN.orbit(.75,-.1),BUN.show('hop',.33)","BUN.orbit(0,-.05),BUN.show('nap',0,1,0)","BUN.orbit(-.9,-.1),BUN.show('hop',.33)","BUN.orbit(.45,-.05),BUN.show('nap',0,1,0)"],**Q)
    b=run([f"BUN.orbit(-1.2,-.1),BUN.show('hop',{s}/1.34)" for s in(.12,.28,.45,.62,.85,1.0)],**Q); S=440; grid([top,a,b],'round-poses.png')
