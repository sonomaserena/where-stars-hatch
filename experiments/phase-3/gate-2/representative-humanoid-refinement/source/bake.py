"""Sample an original repeating stockinette height field and a 72-column stranded yoke."""
from pathlib import Path
import numpy as np
from PIL import Image
maps=Path(__file__).resolve().parents[1]/'maps'
N=1024
v,u=np.mgrid[0:N,0:N]/N
u=u+.5/N
v=1-v-.5/N
x=u*72
y=v*32
i=np.floor(x).astype(int)
j=np.floor(y).astype(int)
a=x%1-.5
b=(y-.86*np.abs(a))%1-.5
yarn=np.exp(-((b/.25)**2+(np.maximum(np.abs(a)-.37,0)/.12)**2))
twist=np.cos(2*np.pi*(x*4+y*2))*yarn
height=yarn+.09*twist
dy,dx=np.gradient(height)
normal=np.stack([-dx*1.3,dy*1.3,np.ones_like(dx)],axis=-1)
normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
def write(name,arr):
    Image.fromarray(np.uint8(np.clip(arr,0,1)*255+.5)).save(maps/(name+'.png'))
write('stitch-normal',normal*.5+.5)
write('wool-roughness',.76+.14*yarn-.045*twist)
# One large eight-rayed star alternating with a small lozenge and ladder bands.
star=['....x....','.x..x..x.','..x.x.x..','...xxx...','xxxxxxxxx','...xxx...','..x.x.x..','.x..x..x.','....x....']
pattern=np.zeros_like(i)
p=i%18
for row,line in enumerate(star):
    for col,ch in enumerate(line):
        if ch=='x': pattern[(j==18+row)&(p==col)]=1
pattern[(abs(p-13)+abs(j-22)<=2)]=2
for row in [2,14,29]:
    pattern[(j==row)&(i%2==0)]=2
pattern[((j==16)|(j==27))&(i%4<2)]=1
palette=np.array([[60,74,122],[255,205,132],[180,178,214]])/255
write('night-almanac',palette[pattern]*(.88+.12*yarn[:,:,None]))
