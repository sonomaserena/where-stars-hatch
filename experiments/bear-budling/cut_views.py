"""Cut the approved CH-30 turnaround into clean single views for the sculpt: one scale, one floor, plain background, no label or floor shadow.
Nothing is redrawn. python3 experiments/bear-budling/cut_views.py   Needs opencv-python-headless, numpy, pillow."""
import cv2,numpy as np,os
HERE=os.path.dirname(os.path.abspath(__file__)); SRC=os.path.join(HERE,'../../concept-art/companions/CH-30-turnaround-r01.png')
im=cv2.imread(SRC)
# x range of each figure on the sheet; all stand on the same floor line
V=dict(front=(98,352),threequarter=(452,720),side=(818,1072),back=(1170,1440)); TOP,FLOOR,S,K=60,357,330,4
# marked by hand on the sheet, in its own pixels: spots the outline finder loses against the parchment, and where each figure meets the floor
KEEP=dict(front=[[(290,230),(303,226.5),(315,227),(325,231),(335,240),(342,250),(340,254),(330,262),(318,266.5),(308,267),(303,255),(296,245)]],
 side=[[(1035,160),(1045,162),(1050,163),(1056,168),(1057,175),(1056,190),(1054,200),(1050,210),(1040,210)]],
 threequarter=[[(486,167),(480,172),(478,178),(477,185),(477,195),(481,205),(490,210),(500,200),(500,166)],[(520,233),(511,231),(502,236),(494,248),(499,257),(505,250)]])
DROP=dict(front=[[(309,268),(327,266),(328,274),(312,270)],[(137,268),(142,266),(153,268),(140,276)]])
LAND=dict(front=[(98,330),(122,332),(128,338),(140,346),(148,351),(160,354.5),(170,355),(182,353),(200,351),(225,350),(250,351),(268,353),(280,355),(300,355.5),(312,353),(322,347),(332,340),(340,333),(352,330)],
 side=[(818,340),(835,340),(845,345),(860,349),(880,352),(900,355),(960,356),(1000,355),(1020,350),(1035,349),(1045,345),(1052,338),(1072,334)],
 threequarter=[(452,335),(470,345),(480,350),(492,353),(505,351),(530,350),(550,354),(565,355),(600,354),(640,352),(655,347),(668,340),(690,340),(720,338)],
 back=[(1170,330),(1190,340),(1200,348),(1225,353),(1300,355),(1320,356),(1390,353),(1410,347),(1422,338),(1440,330)])
for n,(a,b) in V.items():
    x0=(a+b)//2-S//2; y0=FLOOR+8-S; x0=max(0,x0)
    c=im[y0:y0+S,x0:x0+S]; h,w=c.shape[:2]
    m=np.full((h,w),cv2.GC_BGD,np.uint8); ya,yb=TOP-y0,FLOOR-y0; m[ya:yb,a-x0:b-x0]=cv2.GC_PR_FGD
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV); sat=hsv[...,1]; val=hsv[...,2]
    m[(sat<62)&(val>225)&(m==cv2.GC_PR_FGD)]=cv2.GC_PR_BGD           # parchment-like
    lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(int)
    m[(sat>110)&(m!=cv2.GC_BGD)]=cv2.GC_FGD                           # honey wool
    yy=np.mgrid[:h,:w][0]; m[(yy>FLOOR-22-y0)&(lab[...,2]-128<1.35*(lab[...,1]-128))&(lab[...,0]>90)]=cv2.GC_BGD   # the pink floor shadow
    m[(val<110)&(m==cv2.GC_PR_FGD)&(yy<FLOOR-40-y0)]=cv2.GC_FGD         # nose, eyes, mouth
    bg,fg=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(c,m,None,bg,fg,8,cv2.GC_INIT_WITH_MASK)
    k=((m==1)|(m==3)).astype(np.uint8); nc,l,st,_=cv2.connectedComponentsWithStats(k); k=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    inv=1-k; nc,l,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)                  # fill anything enclosed: belly, muzzle, soles
    for i in range(1,nc):
        x,y,ww,hh,_a=st[i]
        if x>0 and y>0 and x+ww<w and y+hh<h: k[l==i]=1
    k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    def area(P): q=np.zeros((h*8,w*8),np.uint8); cv2.fillPoly(q,[np.round((np.array(P)-(x0,y0))*8).astype(np.int32)],1); return cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA)>0
    for P in KEEP.get(n,[]): k[area(P)]=1
    for P in DROP.get(n,[]): k[area(P)]=0
    k[area(LAND[n]+[(LAND[n][-1][0],400),(LAND[n][0][0],400)])]=0
    big=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); ms=cv2.GaussianBlur(cv2.resize(k.astype(np.float32),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),2.5); ms=np.clip((ms-.35)/.3,0,1)[...,None]
    cv2.imwrite(os.path.join(HERE,'views',n+'.png'),(big*ms+np.array([250,250,250])*(1-ms)).astype(np.uint8))
