"""The passing folk (CH-36-overview-r01): sets the eight painted passers-by at one scale on one ground line, and draws
their outlines beside the player and Mrs. Birdsong. The paintings are laid down whole on parchment, never cut or repainted.
Usage, from the repository root: python3 studio-agent/jobs/CH-36-overview-r01.lineup.py PAINTINGS_DIR OUT_DIR (needs Pillow, numpy, scipy)."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as N
SRC,OUT=(a.rstrip('/')+'/' for a in sys.argv[1:3]); os.makedirs(OUT,exist_ok=True)
# painting: file, label, height beside the player (plan section 3), top of the person's own head or hat, lowest point on the ground, in painting pixels.
# The wheelchair user is a Round doll sitting down, so their seated height is by eye: head and body match the other Round doll.
P=[('member-1-ladder','Ladder',1.15,212,1452),('member-2-hatboxes','Hatboxes',.95,334,1479),('member-3-goose','Goose',.80,191,1419),
('member-4-cello','Cello',1.15,215,1458),('member-5-rug','Rug',.80,84,952),('member-6-turnip','Turnip',.65,169,1362),
('member-7-tree','Small tree',.80,605,1437),('member-8-lamp','Lamp',1.15,226,1454)]
W,H=720,1526; U=800; GROUND=H-190; PAPER=np.array([254,232,199.])
def load(f): return Image.open(SRC+f+'.png').convert('RGB')
def edge(a): return np.concatenate([a[:12].reshape(-1,3),a[:,:12].reshape(-1,3),a[:,-12:].reshape(-1,3)])
def mask(im,foot):
    a=np.asarray(im).astype(float); h=a.shape[0]; d=np.abs(N.gaussian_filter(a,(1.5,1.5,0))-np.median(edge(a),0)).max(2)
    ink=(d>11)&~((np.arange(h)[:,None]>foot-h*.05)&(N.gaussian_filter(a.mean(2),2)>150)) # the soft shadow under the feet isn't part of the person
    m=N.binary_closing(np.pad(ink,8),iterations=2)[8:-8,8:-8]; full=N.binary_fill_holes(m); l,n=N.label(N.binary_opening(full&(d<8),iterations=2))
    for i,q in enumerate(N.find_objects(l),1): # gaps that really are parchment, between rungs and spokes, stay open
        if (l[q]==i).sum()>220: full&=~N.binary_dilation(l==i,iterations=2)
    l,n=N.label(N.binary_opening(full,iterations=1)); return l==1+np.argmax(N.sum(l>0,l,range(1,n+1)))
def lineup():
    r=np.random.default_rng(36)
    for f,_,u,top,foot in P:
        im=load(f); k=U*u/(foot-top); m=mask(im,foot); a=np.asarray(im).astype(float); im=Image.fromarray(np.clip(a*PAPER/np.median(edge(a),0),0,255).astype('uint8')) # one parchment colour for all eight
        im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); a=np.asarray(im).astype(float)
        bg=PAPER; xs=np.where(m.any(0))[0]*k; cx=(xs[0]+xs[-1])/2
        c=np.clip(bg[None,None]+N.gaussian_filter(r.normal(0,1,(H,W)),1.1)[...,None]*3,0,255); base=Image.fromarray(c.astype('uint8'))
        e=np.minimum.outer(np.minimum(np.arange(im.height),np.arange(im.height)[::-1]),np.full(im.width,9999)); e=np.minimum(e,np.minimum(np.arange(im.width),np.arange(im.width)[::-1])[None])
        base.paste(im,(round(W/2-cx),round(GROUND-foot*k)),Image.fromarray((np.clip(e/22,0,1)*255).astype('uint8')))
        base.save(OUT+f+'.png'); print(f,'scale',round(k,2),'width in frame',round((xs[-1]-xs[0])/W,2))
def approved(path,box): # a front view lifted from an approved sheet, as in COL-024-overview-r01.lineup.py
    x,y,w,h=box; p=14; im=Image.open(path).convert('RGB').crop((x-p,y-p,x+w+p,y+h+p)).resize(((w+2*p)*3,(h+2*p)*3),Image.LANCZOS); a=np.asarray(im).astype(float)
    d=np.abs(N.gaussian_filter(a,(2,2,0))-np.median(edge(a),0)).max(2); m=N.binary_fill_holes(N.binary_closing(d>34,iterations=4)); yy=np.arange(a.shape[0])[:,None]
    m&=~((yy>a.shape[0]-3*p-66)&(d<95)&(a.mean(2)>150)); gap=N.binary_opening((d<18)&(yy>a.shape[0]*.7),iterations=2); l,n=N.label(gap)
    for i,q in enumerate(N.find_objects(l),1):
        if q[1].start>p*4.5 and q[1].stop<a.shape[1]-p*4.5 and q[0].stop>a.shape[0]*.88: m&=l!=i
    l,n=N.label(N.binary_opening(m,iterations=2)); return l==1+np.argmax(N.sum(l>0,l,range(1,n+1)))
def crop(m): ys,xs=np.where(m); return m[ys.min():ys.max()+1,xs.min():xs.max()+1]
def outlines():
    w,h=2272,752; r=np.random.default_rng(11); g=N.gaussian_filter(r.normal(0,1,(h,w)),1.1)*3
    im=Image.fromarray(np.clip(np.array([252,238,214])[None,None]+g[...,None],0,255).astype('uint8')); d=ImageDraw.Draw(im)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',31); ground=h-150; shapes=[] # NAME-cut.png beside a painting is a cleaner cutout, used for the goose's cream scarf
    for n,lab,ht,top,foot in P: m=mask(load(n),foot); c=SRC+n+'-cut.png'; m=np.asarray(Image.open(c).getchannel('A'))>110 if os.path.exists(c) else m; m[foot:]=False; m=crop(m); shapes.append((lab,m,ht/(foot-top),(91,70,60)))
    for lab,path,box,col in (('You','concept-art/wardrobe/CH-10-identity-turnaround-r01.png',(160,108,233,350),(150,90,110)),('Mrs. Birdsong','concept-art/characters/CH-02-identity-turnaround-r01.png',(165,442,199,308),(91,70,60))):
        m=crop(approved(path,box)); shapes.append((lab,m,1/m.shape[0],col))
    def fit(u): # stand each person as near the last as their outlines allow, never touching
        out=[]; right=np.full(h,35.-20)
        for lab,m,k,col in shapes:
            i=Image.fromarray((m*255).astype('uint8')).resize((round(m.shape[1]*u*k),round(m.shape[0]*u*k)),Image.LANCZOS); b=np.asarray(i)>100; rows=np.where(b.any(1))[0]; left=b.argmax(1); end=b.shape[1]-b[:,::-1].argmax(1); y0=ground-i.height
            near=N.maximum_filter1d(right,41); x=max(35 if not out else out[-1][2]+out[-1][1].width*.45,(near[y0+rows]-left[rows]).max()+20); right[y0+rows]=np.maximum(right[y0+rows],x+end[rows]); out.append((lab,i,x,col))
        return out,right.max()
    u=460
    while fit(u)[1]>w-35: u-=3
    items,e=fit(u); extra=(w-35-e)/(len(items)-1); print('player height',u)
    for x in range(30,w-30,26): d.line((x,ground-u,x+12,ground-u),fill=(206,172,150),width=2)
    d.line((30,ground,w-30,ground),fill=(110,80,68),width=4)
    for n,(lab,i,x,col) in enumerate(items): x=round(x+extra*n); im.paste(Image.new('RGB',i.size,col),(x,ground-i.height),i); d.text((min(x+i.width/2,w-140),ground+16),lab,font=f,fill=(91,70,60),anchor='ma')
    im.save(OUT+'outlines.png')
lineup(); outlines()
