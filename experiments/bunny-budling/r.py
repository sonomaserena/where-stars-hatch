"""Quick looks for judging a round: python3 r.py OUT.png 'mode,t,yaw[,pitch[,zoom]]' ...   CLAY=1 takes the wool off; WEAR='{"tail":"short"}' dresses him"""
import sys,json,os
from shot import *
out,*v=sys.argv[1:]; J=[]; clay=os.environ.get('CLAY'); n=int(os.environ.get('COLS',0)) or min(4,len(v)); S=int(os.environ.get('S',460)); W=float(os.environ.get('WIDE',.35))
for x in v:
    m,t,y,*r=x.split(','); p=float(r[0]) if r else 0; z=float(r[1]) if len(r)>1 else 1
    J.append(f"{'BUNNY.layer.fuzz(0),BUNNY.layer.felt(0),' if clay else ''}BUNNY.orbit({y},{p},{W},{z}),BUNNY.show('{m}',{t},1)")
ims=run(J,1,900,900,json.loads(os.environ.get('WEAR','null'))); sheet(ims,n,(0,0,900,900),S,out)
