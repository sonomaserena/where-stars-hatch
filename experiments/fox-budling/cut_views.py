"""Cut the approved CH-34 turnaround r01 into clean single views for the sculpt: one scale, one floor, plain background, no floor shadow. Nothing is redrawn.
In the front view the brush is lifted off: that picture lays it at his right hip, while side, three-quarter and back run it straight behind, and a sculptor shown both would make a muddle.
python3 cut_views.py   (needs opencv-python-headless, numpy)"""
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__)); im=cv2.imread(H+'/../../concept-art/companions/CH-34-turnaround-r01.png')
V=dict(front=(140,374),threequarter=(434,730),side=(790,1092),back=(1188,1422)); TOP,FLOOR,S,K=77,393,340,4
# the front view's brush: everything left of this line, which runs outside his right cheek, butter bud, and hip
CUT=[(60,200),(160,225),(168,243),(164,256),(160,263),(163,274),(172,282),(180,287),(188,300),(184,318),(177,335),(175,360),(177,378),(183,392),(60,400)]
# the cream tip, marked by hand: pale wool on pale parchment
TIP=dict(threequarter=[(437,320),(440,300),(447,275),(456,260),(467,248),(480,239),(492,233),(503,231),(511,232),(515,235),(511,246),(514,256),(522,264),(535,271),(550,280),(550,330),(450,350),(441,335)],
 side=[(795,310),(799,295),(803,278),(812,262),(825,248),(840,237),(852,232),(864,230),(871,232),(876,235),(872,246),(873,254),(882,263),(896,272),(905,282),(905,330),(805,350),(798,332)])
AWAY=dict(threequarter=[(514,236),(522,244),(530,266),(536,270),(522,264),(513,254),(512,246)],side=[(878,234),(890,248),(896,264),(900,268),(896,271),(882,262),(874,254),(873,246)])
SHOE=dict(front=[(150,380),(183,388),(200,391),(333,391),(345,384),(374,380)],threequarter=[(434,355),(452,366),(468,378),(485,384),(505,387),(540,387),(560,388),(600,391),(700,391),(708,384),(730,380)],side=[(790,350),(806,362),(820,374),(835,382),(855,387),(905,387),(940,391),(1040,390),(1052,383),(1092,380)],back=[(1188,372),(1215,383),(1240,388),(1270,393),(1330,393),(1360,388),(1390,383),(1422,372)])
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float)
for n,(a,b) in V.items():
    cx=(a+b)//2; x0=cx-S//2; y0=FLOOR+10-S; c=im[y0:y0+S,x0:x0+S]; l=lab[y0:y0+S,x0:x0+S]; h,w=c.shape[:2]; yy,xx=np.mgrid[:h,:w]; X,Y=xx+x0,yy+y0
    bg=np.array([240,132,152.]); m=np.full((h,w),cv2.GC_BGD,'u1'); box=(X>=a)&(X<b)&(Y>=(TOP if n in TIP else 62))&(Y<FLOOR); m[box]=cv2.GC_PR_BGD
    chroma=l[...,2]-128; m[box&(chroma>42)&(l[...,1]>146)]=cv2.GC_FGD; m[box&(l[...,0]<120)]=cv2.GC_FGD
    g=cv2.GaussianBlur(l[...,0].astype('f4'),(0,0),1.2); edge=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1)); m[box&(edge>34)&(m==cv2.GC_PR_BGD)]=cv2.GC_PR_FGD
    shade=(Y>FLOOR-26)&(l[...,0]>150)&(chroma<40); m[shade]=cv2.GC_BGD
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); k=((m==1)|(m==3)).astype('u1'); k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    if n in TIP:
        for P,z in((TIP[n],1),(AWAY[n],0)): cv2.fillPoly(k,[np.array([(x-x0,y-y0) for x,y in P])],z)
    if n=='front': cv2.fillPoly(k,[np.array([(x-x0,y-y0) for x,y in CUT])],0)
    P=[(x-x0,y-y0) for x,y in SHOE[n]]; cv2.fillPoly(k,[np.array(P+[(w,P[-1][1]),(w,h),(0,h),(0,P[0][1])])],0)
    cs,_=cv2.findContours(k,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); q=max(cs,key=cv2.contourArea); k[:]=0; cv2.drawContours(k,[q],-1,1,-1); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),'u1'))
    big=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); s=cv2.GaussianBlur(cv2.resize(k.astype('f4'),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),2.5); s=np.clip((s-.4)/.3,0,1)[...,None]
    cv2.imwrite(f'{H}/views/{n}.png',(big*s+250*(1-s)).astype('u1')); print(n,cv2.boundingRect(q))
