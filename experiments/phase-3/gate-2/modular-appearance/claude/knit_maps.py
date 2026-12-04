"""Generate original tileable knit maps (stockinette, 2x2 rib, cavity) and a knitted star motif. Standalone Python + NumPy + Pillow."""
import sys, numpy as np
from PIL import Image
out=sys.argv[1]
SW,RH,PX=9.0,7.5,0.15            # stitch width, row height (mm), mm per pixel
W,H=int(4*SW/PX),int(5*RH/PX)      # tile: 4 stitches x 5 rows
y,x=np.mgrid[0:H,0:W]*PX
def leg(cx,cy,ang,L=8.6,Wd=4.1):
    best=np.zeros((H,W))
    for ox in (-4*SW,0,4*SW):
        for oy in (-5*RH,0,5*RH):
            dx=x-(cx+ox); dy=y-(cy+oy); c,s=np.cos(ang),np.sin(ang)
            u=( c*dx+s*dy)/(L/2); v=(-s*dx+c*dy)/(Wd/2)
            d=u*u+v*v; best=np.maximum(best,np.clip(1-d,0,1)**1.3)
    return best
def stockinette(cols):
    h=np.zeros((H,W))
    for c in cols:
        for r in range(5):
            cx=(c+.5)*SW; cy=(r+.5)*RH
            h=np.maximum(h,leg(cx-2.0,cy,np.radians(90-24)))
            h=np.maximum(h,leg(cx+2.0,cy,np.radians(90+24)))
    return h
knit=stockinette(range(4))
rib=stockinette([0,1])*1.0
purl=np.zeros((H,W))
for c in (2,3):
    for r in range(5):
        for k in (0,1):
            cx=(c+.5)*SW; cy=(r+.25+.5*k)*RH
            purl=np.maximum(purl,leg(cx,cy,0,L=7,Wd=3)*.45)
rib=np.maximum(rib,purl)
def normal(h,strength=2.2):
    gy,gx=np.gradient(h*strength)
    n=np.dstack([-gx,gy,np.ones_like(h)])   # image rows run downward: +gy flips to OpenGL +Y
    n/=np.linalg.norm(n,axis=2,keepdims=True)
    return Image.fromarray(np.rint((n*.5+.5)*255).astype('uint8'))
normal(knit).save(f'{out}/knit-stockinette-normal.png'); normal(rib).save(f'{out}/knit-rib-normal.png')
for name,h in (('stockinette',knit),('rib',rib)):
    Image.fromarray(np.rint((.62+.38*h)*255).astype('uint8')).save(f'{out}/knit-{name}-cavity.png')
star=["...X...",
      "...X...",
      "XXXXXXX",
      ".XXXXX.",
      ".XX.XX.",
      "X.....X"]
m=np.zeros((10,11),'uint8'); m[0,:]=255; m[9,:]=255          # border rows, then a gap row each side
for r,row in enumerate(star):
    for c,ch in enumerate(row):
        if ch=='X': m[2+r,2+c]=255
Image.fromarray(m).save(f'{out}/knit-star-motif.png')
print('tile px',W,H)
