"""The company in the sky (SKY-003-overview-r01): floats the ten painted figures whole on one parchment, and draws their
outlines at the sizes used in the sky, beside the little planet. Only the paper colour is evened out, and Venus is softened from gold to cream.
Usage, from the repository root: python3 studio-agent/jobs/SKY-003-overview-r01.lineup.py PAINTINGS_DIR OUT_DIR (needs Pillow, numpy, scipy)."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as N
SRC,OUT=(a.rstrip('/')+'/' for a in sys.argv[1:3]); os.makedirs(OUT,exist_ok=True)
# painting, member number, width of the whole figure in the frame, height of its middle in the frame, width in the sky, label
F=[('saturn',1,.93,.42,300,'Saturn'),('jupiter',2,.93,.57,300,'Jupiter'),('uranus',3,.60,.37,72,'Uranus'),('neptune',4,.60,.61,58,'Neptune'),
('mars',5,.56,.43,62,'Mars'),('venus',6,.68,.60,84,'Venus'),('mercury-pluto',7,.48,.46,44,'Mercury\nand Pluto'),('moon',8,.88,.55,146,'The Moon'),
('astronaut',9,None,None,112,'The\nastronaut'),('stars',10,.92,.45,140,'The two\nstars')]
GAPS={'saturn':1,'uranus':1,'jupiter':1,'moon':.47} # only these have real gaps, and the Moon's are up by the washing
W,H=640,1744; PAPER=np.array([254,240,218.])
def load(n):
    n0=n
    a=np.asarray(Image.open(SRC+n+'.png').convert('RGB')).astype(float); h,w=a.shape[:2]; y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j]
    X=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1); e=np.zeros((h,w),bool); e[:30]=e[-30:]=True; e[:,:30]=e[:,-30:]=True; m=np.zeros((h,w),bool)
    for _ in range(3): # the painted paper is slightly uneven: fit it, and even it out
        k=e&~m if _==0 else ~N.binary_dilation(m,iterations=12); k=k&(np.arange(h)[:,None]%3==0); p=np.linalg.lstsq(X[k],a[k],rcond=None)[0]; bg=X@p
        d=np.abs(N.gaussian_filter(a-bg,(1.2,1.2,0))).max(2); m=N.binary_opening(d>(6 if n0=='saturn' else 13),iterations=1)
    if n0=='moon': y,x=np.mgrid[:h,:w]; m|=(x-476)**2+(y-850)**2<368**2 # its pale edge is nearly the paper's own colour
    if n0=='saturn': m=N.binary_closing(np.pad(m,20),iterations=11)[20:-20,20:-20] # lace reads as one band
    l,c=N.label(m); s=N.sum(m,l,range(1,c+1)); m=np.isin(l,1+np.where(s>400)[0]); holes=N.binary_fill_holes(m)&~m; l,c=N.label(N.binary_opening(holes,iterations=2))
    f=N.binary_fill_holes(m); open_=np.zeros_like(m)
    for i,q in enumerate(N.find_objects(l),1): # real gaps, inside Saturn's ring, round Uranus's thread and behind the washing, stay open
        g=l[q]==i
        if q[0].stop<h*GAPS.get(n0,0)+1 and g.sum()>(1800 if n0=='saturn' else 500) and d[q][g].mean()<6: open_[q]|=g
    return a*PAPER/bg, f&~N.binary_dilation(open_,iterations=2)
def venus(a,m): # gold satin to cream satin, leaving her stitched eyes and pink cheeks alone
    r,g,b=a[...,0],a[...,1],a[...,2]; sat=(r-b)/np.maximum(r,1); gold=np.clip((g-b)/np.maximum(r-b,1)*1.9-.55,0,1)*np.clip(sat*4,0,1)*(r>120)
    w=N.gaussian_filter(gold*m,1.5)[...,None]*.85; lum=a.mean(2,keepdims=True); cream=lum*np.array([1.085,1.015,.90])*1.12; return np.clip(a*(1-w)+cream*w,0,255)
def frame(n,i,fw,cy,a,m):
    r=np.random.default_rng(30+i); base=Image.fromarray(np.clip(PAPER+N.gaussian_filter(r.normal(0,1,(H,W)),1.1)[...,None]*2.5,0,255).astype('uint8')); ys,xs=np.where(m)
    if fw is None: k=.92*W/(xs.max()-xs.min()); x0=W/2-(xs.min()+xs.max())/2*k; y0=0 # the tether runs in from the top edge
    else: k=fw*W/(xs.max()-xs.min()); x0=W/2-(xs.min()+xs.max())/2*k; y0=cy*H-(ys.min()+ys.max())/2*k
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((round(a.shape[1]*k),round(a.shape[0]*k)),Image.LANCZOS); al=N.gaussian_filter(N.binary_dilation(m,iterations=9).astype(float),4) # a soft margin keeps every loose fibre
    al=Image.fromarray((np.clip(al,0,1)*255).astype('uint8')).resize(im.size,Image.LANCZOS); base.paste(im,(round(x0),round(y0)),al); base.save(OUT+f'member-{i}.png'); print(n,'scale',round(k,2))
def planet(): # the little planet's own outline, from the phone view
    a=N.gaussian_filter(np.asarray(Image.open(SRC+'phone.png').convert('RGB')).astype(float),(1,1,0)); m=np.maximum(a[...,0],a[...,1])-a[...,2]>6; m[:int(.295*len(m))]=False
    m=N.binary_opening(N.binary_closing(m,iterations=3),iterations=2); l,c=N.label(m); m=N.binary_fill_holes(l==1+np.argmax(N.sum(m,l,range(1,c+1)))); return N.binary_opening(m,iterations=2)
def crop(m): ys,xs=np.where(m); return m[ys.min():ys.max()+1,xs.min():xs.max()+1]
def outlines(ms):
    w,h=2272,752; r=np.random.default_rng(31); im=Image.fromarray(np.clip(np.array([252,238,214])+N.gaussian_filter(r.normal(0,1,(h,w)),1.1)[...,None]*3,0,255).astype('uint8')); d=ImageDraw.Draw(im)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',28); line=350; items=[]; k=.98
    for (n,i,_,_,s,lab),m in zip(F,ms):
        if n=='astronaut': m=m.copy(); m[:int(m.shape[0]*.625)]=False
        m=crop(m); items.append((lab,m,s*k/m.shape[1],(91,70,60)))
    p=crop(planet()); items.append(('The little planet',p,480*k/p.shape[1],(150,90,110)))
    tw=lambda s:max(d.textlength(t,font=f) for t in s.split('\n')); ws=[max(m.shape[1]*q,tw(l)) for l,m,q,_ in items]; gap=(w-70-sum(ws))/(len(ws)-1); print('gap',round(gap)); x=35
    d.line((30,line,w-30,line),fill=(206,172,150),width=2)
    for (lab,m,q,col),s in zip(items,ws):
        i=Image.fromarray((m*255).astype('uint8')).resize((max(1,round(m.shape[1]*q)),max(1,round(m.shape[0]*q))),Image.LANCZOS); im.paste(Image.new('RGB',i.size,col),(round(x+s/2-i.width/2),round(line-i.height/2)),i)
        d.multiline_text((x+s/2,h-86),lab,font=f,fill=(91,70,60),anchor='ma',align='center',spacing=2); x+=s+gap
    im.save(OUT+'silhouettes.png')
def phone(): # the tall phone picture, whole, on parchment
    w,h=1278,908; r=np.random.default_rng(32); b=Image.fromarray(np.clip(PAPER+N.gaussian_filter(r.normal(0,1,(h,w)),1.1)[...,None]*2.5,0,255).astype('uint8')); im=Image.open(SRC+'phone.png').convert('RGB'); q=h-36; im=im.resize((round(im.width*q/im.height),q),Image.LANCZOS)
    m=Image.new('L',(im.width*2,im.height*2),0); ImageDraw.Draw(m).rounded_rectangle((0,0,im.width*2-1,im.height*2-1),64,fill=255); b.paste(im,((w-im.width)//2,18),m.resize(im.size)); b.save(OUT+'distance.png')
ms=[]
for n,i,fw,cy,_,_ in F:
    a,m=load(n); a=venus(a,m) if n=='venus' else a; frame(n,i,fw,cy,a,m); ms.append(m)
outlines(ms); phone()
