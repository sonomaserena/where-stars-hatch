"""Eye and mouth display-code contrast using the P3-03G facial-study regions (pixels.py)."""
import sys, numpy as np
from PIL import Image
def region(a,x,z,rx,rz,close):
    h,w=a.shape[:2]; span=.78 if close else 4.4
    ux=(np.arange(w)+.5-w/2)*span/max(h,w); uz=(h/2-np.arange(h)-.5)*span/max(h,w)+(1.37 if close else .85)
    return a[np.ix_(abs(uz-z)<rz,abs(ux-x)<rx)]
def measure(path):
    a=np.asarray(Image.open(path).convert('RGB'),float); close=a.shape[0]==360
    lum=a@np.array([.2126,.7152,.0722]); pairs=[]
    for s in (-1,1):
        pairs.append((np.median(region(lum,.14*s,1.365,.019,.029,close)),np.median(region(lum,.197*s,1.365,.014,.024,close))))
    eye=np.mean([sk-e for e,sk in pairs]); mouth=np.median(region(lum,0,1.187,.041,.01,close))-np.percentile(region(lum,0,1.230,.065,.025,close),10)
    return np.mean([p[0] for p in pairs]),np.mean([p[1] for p in pairs]),eye,mouth
if __name__=='__main__':
    for p in sys.argv[1:]:
        e,s,c,m=measure(p); print('%-48s eye %5.1f skin %5.1f | eye contrast %5.1f mouth %5.1f'%(p.split('/')[-1],e,s,c,m))
