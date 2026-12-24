"""Extends the two repainted page-2 scenes upward with sky from their first versions, so they fit the tall frames."""
from PIL import Image
import numpy as np
from scipy import ndimage as N
import pathlib
I=str(pathlib.Path(__file__).resolve().parents[1]/'intake/COL-024')+'/'
def stack(top,bot,over,out):
    """top over bottom, joined across `over` rows with a wide blend for colour and a narrow one for detail"""
    a=np.asarray(top).astype(float); b=np.asarray(bot).astype(float); w=b.shape[1]; H=a.shape[0]+b.shape[0]-over; y=a.shape[0]-over
    A=np.zeros((H,w,3)); B=np.zeros((H,w,3)); A[:a.shape[0]]=a; A[a.shape[0]:]=a[-1:]; B[y:]=b; B[:y]=b[:1]
    la=N.gaussian_filter(A,(18,18,0)); lb=N.gaussian_filter(B,(18,18,0)); r=np.arange(H)[:,None,None]; t=np.clip((r-y)/over,0,1); m=t*t*(3-2*t)
    rng=np.random.default_rng(4); wob=N.gaussian_filter(rng.normal(0,1,(H,w)),16); wob=wob/abs(wob).max()*over*.32; e=np.clip((r[...,0]+wob-(y+over*.5))/(over*.16)+.5,0,1)[...,None]
    o=la*(1-m)+lb*m+(A-la)*(1-e)+(B-lb)*e; im=Image.fromarray(np.clip(o,0,255).astype('uint8')); im.save(I+out+'.png'); print(out,im.size,round(im.width/im.height,3))
day=Image.open(I+'day.png').convert('RGB'); path=Image.open(I+'path.png').convert('RGB')

def tone(t,b,x0,x1):
    """pull each row of the borrowed sky to the colour it will meet"""
    a=np.asarray(t).astype(float); med=N.gaussian_filter1d(np.median(a[:,x0:x1],1),9,axis=0); goal=np.median(np.asarray(b).astype(float)[2:26,x0:x1].reshape(-1,3),0)
    k=np.linspace(0,1,len(a))[:,None]; g=(med[:12].mean(0)*(1-k)+goal*k); g=np.minimum(g,med*1.15)
    return Image.fromarray(np.clip(a*(g/med)[:,None,:],0,255).astype('uint8'))
b=Image.open(I+'moonbell.png').convert('RGB').crop((36,0,1008,1536)); b=b.resize((760,round(1536*760/(972*.96))),3); need=round(760/.442)-b.height; ov=110
rows=300; s=(need+ov)/rows; t=day.crop((1389,2,1389+round(760/s)+1,2+rows)).resize((round((round(760/s)+1)*s),need+ov),3).crop((0,0,760,need+ov)); 
a=np.asarray(t).astype(float); hi=a-N.gaussian_filter(a,(14,14,0)); q=np.asarray(b).astype(float); goal=np.median(q[20:70,440:570].reshape(-1,3),0); up=np.median(a[150:200,620:740].reshape(-1,3),0); h=a.shape[0]
yy,xx=np.mgrid[0:h,0:760]; sm=lambda v,l,u:(lambda z:z*z*(3-2*z))(np.clip((v-l)/(u-l),0,1)); f=(sm(xx-(yy-250)*-.12,470,560)*sm(yy,250,380))[...,None]; k=sm(yy,200,h-60)[...,None]
a=a*(1-f)+(up*(1-k)+goal*k+hi*.8)*f; t=Image.fromarray(np.clip(a,0,255).astype('uint8')); stack(t,b,ov,'night')
b=Image.open(I+'behind.png').convert('RGB').crop((52,0,836,1536)); b=b.resize((760,1536),3); need=round(760/.442)-1536; ov=100
t=path.crop((1386,12,2034,150)).resize((760,need+ov),3); stack(tone(t,b,330,740),b,ov,'dusk')
# two leaf tips were left hanging from nothing at the join: sky over them
a=np.asarray(Image.open(I+'night.png')).astype(float); H,W,_=a.shape; yy,xx=np.mgrid[0:H,0:W]
m=((xx>540)&(xx<742)&(yy>492)&(yy<571)).astype(float); m=N.gaussian_filter(m,3.2)[...,None]
hole=((xx>526)&(xx<756)&(yy>478)&(yy<585)).astype(float); ok=1-hole; ok[:,:440]=0; ok[:430]=0; ok[640:]=0
lum=a.sum(2); ok*=(lum<np.percentile(lum[440:620,440:530],80))  # sky only, no leaves or stars
f=lambda s_:(N.gaussian_filter(a*ok[...,None],(s_,s_,0))+1e-9)/(N.gaussian_filter(ok,s_)[...,None]+1e-11)
base=f(45); m=N.gaussian_filter(((xx>536)&(xx<748)&(yy>488)&(yy<574)).astype(float),7)[...,None]
til=N.gaussian_filter(np.random.default_rng(9).normal(0,1,(H,W)),1.1)[...,None]*11
Image.fromarray(np.clip(a*(1-m)+(base+til)*m,0,255).astype('uint8')).save(I+'night.png')
