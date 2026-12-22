"""Bramble felt materials, for Where Stars Hatch.

Makes ten seamless 1024 x 1024 materials (skin, blush, cap, plaid shirt, apron,
trousers, boots, basswood, and two beards: beard-yarn for strands sculpted as yarn,
as the approved CH-21 sheet has them, and the first combed beard-wool), each with
color, normal, roughness and height maps, plus a preview picture of all nine on lit balls.

To run it:   pip install numpy opencv-python-headless pillow
             python3 make_bramble_felt.py
It also needs a C compiler (gcc). Everything is written beside where you run it:
  tex/maps/                     the texture files
  Bramble felt materials.png    the preview

To change a material, edit its line in the "mats" list below. In order:
  name, four wool colors (red, green, blue), how much of each color,
  number of fibers, fiber length, thickness, curl, unevenness, type
  (type: 0 felt, 1 plaid, 2 combed wool, 3 wood, 4 yarn).
Color strength and softness are set in step 2 ("sa" and "m").
The fuzz around the balls is drawn only in the preview, not in the textures.
"""
import os, subprocess

FELT_C = r'''
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#define N 1024
#define M (N-1)
typedef float f;
static f C[N][N][3],H[N][N];
static uint64_t s;
static f R(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>40)/16777216.f;}
static f G(){f a=0;for(int i=0;i<6;i++)a+=R();return (a-3)/.707f;}
static f L[256][256];
static f nz(f x,f y,int p){ // tileable value noise, period p over tile
  x*=p/(f)N;y*=p/(f)N;int a=floorf(x),b=floorf(y);f u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  #define Q(i,j) L[((a+i)%p+p)%p][((b+j)%p+p)%p]
  return (Q(0,0)*(1-u)+Q(1,0)*u)*(1-v)+(Q(0,1)*(1-u)+Q(1,1)*u)*v;}
static f fbm(f x,f y,int p){return .55f*nz(x,y,p)+.3f*nz(x+91,y+37,p*2)+.15f*nz(x+11,y+63,p*4);}
static void dab(f x,f y,f w,const f*c,f z,f al){
  int r=(int)(w+1.5f);int X=floorf(x),Y=floorf(y);
  for(int j=-r;j<=r;j++)for(int i=-r;i<=r;i++){f dx=X+i-x,dy=Y+j-y,d=sqrtf(dx*dx+dy*dy);f a=w+.5f-d;if(a<=0)continue;if(a>1)a=1;a*=al;
   f*p=C[(Y+j)&M][(X+i)&M];f*h=&H[(Y+j)&M][(X+i)&M];f q=d/(w+.6f);q=q>1?0:sqrtf(1-q*q);
   f sh=.80f+.26f*q;for(int k=0;k<3;k++)p[k]+=a*(c[k]*sh-p[k]);*h+=a*(z+.10f*q-*h);}}
typedef struct{const char*n;f c[4][3];f wt[4];int cnt;f len,wid,curl,var;int mode;}Mat;
static Mat mats[]={
 {"skin",{{152,86,54},{174,107,72},{128,68,42},{192,130,94}},{.6,.22,.13,.05},60000,46,.62,.10,.07,0},
 {"skin-blush",{{158,86,48},{184,82,58},{196,100,72},{202,132,88}},{.25,.45,.25,.05},60000,46,.62,.10,.07,0},
 {"cap-brown",{{116,68,42},{88,49,30},{146,95,63},{172,124,90}},{.55,.25,.15,.05},38000,80,.85,.07,.12,0},
 {"shirt-plaid",{{0}},{1,0,0,0},62000,34,.8,.09,.12,1},
 {"apron-ochre",{{198,126,58},{172,102,42},{218,152,84},{232,178,116}},{.6,.2,.15,.05},56000,50,.68,.08,.08,0},
 {"trousers-moss",{{110,90,50},{84,68,36},{136,116,70},{150,112,58}},{.55,.25,.14,.06},36000,84,.9,.07,.13,0},
 {"boots-russet",{{134,74,37},{102,54,25},{164,98,56},{188,128,82}},{.55,.27,.13,.05},44000,70,.8,.09,.12,0},
 {"beard-wool",{{226,212,192},{206,188,166},{240,230,214},{188,168,146}},{.5,.25,.18,.07},34000,190,1.0,.03,.06,2},
 {"basswood",{{236,200,152},{216,172,120},{246,216,174},{198,152,102}},{.55,.25,.15,.05},30000,240,.8,.004,.05,3},
 {"beard-yarn",{{226,212,192},{206,188,166},{240,230,214},{188,168,146}},{.5,.25,.20,.05},46000,70,.85,.05,.05,4}};
static void plaid(f x,f y,f*c){static const f P[4][3]={{124,60,76},{82,60,76},{112,86,58},{66,59,43}}; // plum, slate, warm olive, charcoal
  int A=(((int)floorf(x)&M)/128)&1,B=(((int)floorf(y)&M)/128)&1;for(int k=0;k<3;k++)c[k]=P[2*B+A][k];}
int main(){for(int m=0;m<10;m++){Mat*t=&mats[m];s=88172645463325252ull+m*7919;for(int i=0;i<256;i++)for(int j=0;j<256;j++)L[i][j]=R();
  for(int y=0;y<N;y++)for(int x=0;x<N;x++){for(int k=0;k<3;k++)C[y][x][k]=t->c[0][k]*.72f;if(t->mode==1){plaid(x,y,C[y][x]);for(int k=0;k<3;k++)C[y][x][k]*=.72f;}H[y][x]=0;}
  for(int i=0;i<t->cnt;i++){f x=R()*N,y=R()*N,a=R()*6.2832f,g=i/(f)t->cnt;
   if(t->mode==2)a=1.5708f+.55f*sinf(6.2832f*(x/N+.35f*sinf(6.2832f*y/N)))+.13f*G();
   if(t->mode==3)a=.0f;
   if(t->mode==4)a=1.5708f+.38f+.22f*G(); // loose wool twisted gently along a sculpted strand
   f u=R();int q=0;f ac=t->wt[0];while(u>ac&&q<3)ac+=t->wt[++q];
   f cl=fbm(x,y,t->mode==2?9:7)-.5f;f c[3];
   if(t->mode==1){plaid(x+G()*5,y+G()*5,c);if(R()<.04f)for(int k=0;k<3;k++)c[k]=c[k]*.7f+42;}else memcpy(c,t->c[q],12);
   f v=1+t->var*G()+.20f*cl;
   if(t->mode==3){f ring=sinf(6.2832f*(6*y/N+.5f*sinf(6.2832f*x/N)+1.2f*nz(x*.25f,y,8)));v=1+.05f*ring+.03f*G();}
   for(int k=0;k<3;k++)c[k]*=v;
   int n=t->len*(.5f+R());f dr=G()*t->curl*.35f,z=.45f*g+.25f*R()+.9f*cl,w=t->wid*(.75f+.5f*R());
   f al=t->mode==3?.35f:.85f;
   for(int e=0;e<n;e++){f tp=e<8?e/8.f:(n-e<8?(n-e)/8.f:1);dab(x,y,w*(.4f+.6f*tp),c,z,al*tp);x+=cosf(a);y+=sinf(a);
     if(t->mode==3)a=.10f*cosf(6.2832f*x/N);else if(t->mode==2)a+=.02f*G()+.12f*(1.5708f+.55f*sinf(6.2832f*(x/N+.35f*sinf(6.2832f*y/N)))-a);else{dr+=G()*t->curl*.12f;dr*=.96f;a+=dr;}}}
  char b[99];sprintf(b,"tex/%s.raw",t->n);FILE*o=fopen(b,"wb");fwrite(C,1,sizeof C,o);fwrite(H,1,sizeof H,o);fclose(o);printf("%s\n",t->n);}}
'''

# Step 1: lay down the fibers one by one
os.makedirs('tex/maps', exist_ok=True)
open('tex/felt.c', 'w').write(FELT_C)
subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', 'tex/felt.c', '-o', 'tex/felt', '-lm'], check=True)
subprocess.run(['./tex/felt'], check=True)

# Step 2: soften, set the colors, and save the texture maps
import numpy as np,cv2,glob,os
for p in sorted(glob.glob('tex/*.raw')):
    n=os.path.basename(p)[:-4];d=np.fromfile(p,'f4');c=d[:3*1024*1024].reshape(1024,1024,3);h=d[3*1024*1024:].reshape(1024,1024)
    w=lambda a,s:cv2.GaussianBlur(np.pad(a,32,mode='wrap'),(0,0),s)[32:-32,32:-32]
    cav=np.clip((h-w(h,6))*1.1,-.35,.2)
    c=np.clip(c*(1+cav[...,None]),0,255)
    m={'basswood':.75,'beard-wool':.4,'beard-yarn':.45}.get(n,.58)
    w3=lambda a,s:np.dstack([w(a[...,i],s) for i in range(3)])
    c=np.clip((1-m)*w3(c,.5)+m*w3(c,3.2),0,255)
    gr=c.mean(2,keepdims=True);sa={'skin-blush':.74,'apron-ochre':.80,'beard-wool':1,'beard-yarn':1,'basswood':.85}.get(n,.86);c=np.clip(gr+(c-gr)*sa,0,255)
    k=w(h,1.1);k=k*.6+w(h,3)*.9;st=3.4 if n!='basswood' else 1.6
    gx=(np.roll(k,-1,1)-np.roll(k,1,1))*st;gy=(np.roll(k,-1,0)-np.roll(k,1,0))*st
    nn=np.dstack([-gx,gy,np.ones_like(gx)]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    h8=(np.clip((h-np.percentile(h,.5))/(np.percentile(h,99.5)-np.percentile(h,.5)),0,1)*255).astype('u1')
    r=(np.clip(.96-.10*(h8/255.),0,1)*255).astype('u1') if n!='basswood' else (165+h8//8).astype('u1')
    cv2.imwrite(f'tex/maps/{n}-color.png',c.astype('u1')[...,::-1]);cv2.imwrite(f'tex/maps/{n}-normal.png',((nn*.5+.5)*255).round().astype('u1')[...,::-1])
    cv2.imwrite(f'tex/maps/{n}-roughness.png',r);cv2.imwrite(f'tex/maps/{n}-height.png',h8)

# Step 3: draw the preview balls
import numpy as np,cv2
rng=np.random.default_rng(4)
order=[('skin','Skin'),('skin-blush','Cheeks and nose'),('beard-yarn','Beard and brows'),('cap-brown','Cap'),('shirt-plaid','Shirt'),('apron-ochre','Apron'),('trousers-moss','Trousers'),('boots-russet','Boots'),('basswood','Basswood block')]
S=640;Rr=235;W=S*3;Ht=S*3+40
bg=np.full((Ht,W,3),(247,233,214),'f4')
yy,xx=np.mgrid[0:S,0:S].astype('f4');cx=S/2;cy=S/2-20
L=np.array([-.5,.62,.62]);L/=np.linalg.norm(L)
sl=lambda a:(a/255.)**2.2
for i,(n,lab) in enumerate(order):
    r0=(i//3)*S;c0=(i%3)*S;R=bg[r0:r0+S,c0:c0+S]
    sh=np.exp(-(((xx-cx-22)/(Rr*.85))**2+((yy-cy-Rr*1.0)/(Rr*.16))**2));R*=1-.34*sh[...,None]*np.array([.75,.95,1.1])
    x=(xx-cx)/Rr;y=-(yy-cy)/Rr;r=np.sqrt(x*x+y*y);ins=r<1
    z=np.sqrt(np.clip(1-r*r,0,1));th=np.arcsin(np.clip(r,0,1));q=np.where(r>1e-4,th/np.maximum(r,1e-4),1)
    k=300.;u=(x*q*k+400)%1024;v=(-y*q*k+400)%1024
    g=lambda s:cv2.remap(cv2.imread(f'tex/maps/{n}-{s}.png')[...,::-1].copy(),u.astype('f4'),v.astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype('f4')
    col=sl(g('color'));t=g('normal')/127.5-1
    N=np.dstack([x,y,z]);T=np.dstack([z,0*z,-x]);T/=np.linalg.norm(T,axis=2,keepdims=True)+1e-5;B=np.cross(N,T)
    P=T*t[...,:1]+B*t[...,1:2]+N*t[...,2:];P/=np.linalg.norm(P,axis=2,keepdims=True)+1e-5
    d=np.clip((P@L+.35)/1.35,0,1)[...,None];fr=(1-z)[...,None]
    hemi=.5+.5*P[...,1:2]
    lit=d*1.05*np.array([1,.95,.86])+.30*(hemi*np.array([1,.96,.9])+(1-hemi)*np.array([.75,.55,.4]))
    o=col*lit
    if n!='basswood': o+=fr**3*(col*.55+.05)*(.4+d)
    o=np.clip(o,0,1)**(1/2.2)*255
    a=np.clip((1-r)*Rr+.5,0,1)[...,None];R[:]=R*(1-a)+o*a
    if n!='basswood': # flyaway fuzz around the edge
        im=np.clip(R,0,255).astype('u1').copy();base=cv2.imread(f'tex/maps/{n}-color.png')[...,::-1].reshape(-1,3)
        lay=im.copy()
        for _ in range(1500 if n!='beard-yarn' else 1000):
            an=rng.uniform(0,2*np.pi);ln=rng.gamma(2.0,1.7);dr=an+rng.normal(0,.9);bend=rng.normal(0,.09)
            px=cx+np.cos(an)*(Rr-2);py=cy+np.sin(an)*(Rr-2);pts=[]
            for _s in range(int(ln)+3):
                pts.append((px*16,py*16));px+=np.cos(dr)*1.2;py+=np.sin(dr)*1.2;dr+=bend
            li=.62+.45*max(0,-np.sin(an)*.75-np.cos(an)*.5)
            c=np.clip(base[rng.integers(len(base))]*li*1.12,0,255)
            cv2.polylines(lay,[np.array(pts,'i4')],False,[int(q) for q in c],1,cv2.LINE_AA,4)
        R[:]=cv2.addWeighted(lay,.5,im,.5,0)
from PIL import Image,ImageDraw,ImageFont
import glob
im=Image.fromarray(np.clip(bg,0,255).astype('u1'));dr=ImageDraw.Draw(im)
F=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Serif-Regular' in f or 'Lora' in f] or glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)
ft=ImageFont.truetype(F[0],34)
for i,(n,l) in enumerate(order): dr.text(((i%3)*S+S/2,(i//3)*S+S-42),l,font=ft,fill=(92,62,44),anchor='mm')
im.save('Bramble felt materials.png')
