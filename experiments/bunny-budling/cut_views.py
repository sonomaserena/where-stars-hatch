"""Cut the approved CH-28 turnaround r01 into clean single views for the sculpt: one scale, one floor, plain background, no floor shadow. Nothing is redrawn.
python3 cut_views.py   (needs opencv-python-headless, numpy)"""
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__)); im=cv2.imread(H+'/../../concept-art/companions/CH-28-turnaround-r01.png')
V=dict(front=(62,388),threequarter=(440,742),side=(794,1046),back=(1136,1476)); TOP,FLOOR,S,K=54,310,344,4
# where his paws and seat meet the floor, marked by hand: the shadow under him is nearly his own colour
SHOE=dict(front=[(62,285),(134,285),(143,297),(160,303),(178,305),(200,306),(222,305),(246,305),(270,305),(290,303),(308,298),(318,287),(388,287)],
 threequarter=[(440,272),(484,276),(500,288),(520,295),(536,300),(560,304),(600,306),(640,306),(680,302),(700,292),(706,280),(742,280)],
 side=[(794,282),(808,290),(828,295),(850,296),(880,302),(920,304),(970,304),(1010,300),(1024,290),(1046,280)],
 back=[(1136,280),(1212,280),(1222,294),(1240,300),(1262,304),(1290,308),(1320,308),(1344,304),(1370,301),(1392,294),(1402,280),(1476,280)])
# the parchment that shows between ear and body, marked by hand on each view at three times its size
AT3=dict(front=(55,50),threequarter=(435,50),side=(790,50),back=(1130,50))
AWAY=dict(front=[[(301,368),(326,398),(300,415),(282,450),(267,490),(270,508),(300,509),(288,517),(255,545),(236,585),(231,625),(240,672),(262,702),(262,760),(30,760),(30,640),(90,646),(140,630),(200,570),(240,490),(275,425)],[(738,372),(765,440),(795,520),(840,590),(890,630),(930,640),(1000,636),(1000,760),(780,760),(777,700),(795,640),(798,600),(786,560),(758,522),(735,509),(766,503),(763,470),(745,435),(715,410),(725,395)]],
 threequarter=[[(338,366),(375,392),(330,412),(312,440),(310,465),(325,486),(357,494),(355,505),(318,525),(290,552),(272,556),(262,548),(285,515),(315,450)],[(40,606),(100,626),(150,625),(165,618),(152,645),(150,680),(165,712),(190,738),(190,770),(0,770),(0,606)],[(766,575),(800,596),(900,600),(900,770),(795,770),(794,700),(786,660),(765,625)]],
 side=[[(0,250),(128,250),(125,340),(132,390),(165,403),(205,400),(200,405),(150,412),(136,440),(150,475),(170,498),(203,503),(200,512),(165,520),(120,515),(70,535),(38,585),(28,630),(40,690),(70,715),(0,720)]],
 back=[[(290,340),(277,420),(235,520),(172,600),(112,642),(30,646),(30,760),(262,760),(265,690),(254,640),(262,580),(290,535),(337,507),(312,470),(296,436),(330,403),(347,391),(308,362)],[(776,340),(790,420),(830,520),(890,595),(945,639),(1040,645),(1040,760),(795,760),(795,690),(806,640),(800,580),(775,535),(725,507),(752,480),(774,436),(740,402),(715,394),(752,366)]])
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float)
for n,(a,b) in V.items():
    cx=(a+b)//2; x0=cx-S//2; y0=FLOOR+17-S; c=im[max(y0,0):y0+S,x0:x0+S]; c=cv2.copyMakeBorder(c,max(0,-y0),0,0,0,cv2.BORDER_REPLICATE) if y0<0 else c; h,w=c.shape[:2]; l=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(float); yy,xx=np.mgrid[:h,:w]; X,Y=xx+x0,yy+y0
    box=(X>=a)&(X<b)&(Y>=TOP)&(Y<FLOOR); chroma=np.hypot(l[...,1]-128,l[...,2]-128); m=np.full((h,w),cv2.GC_BGD,'u1'); m[box]=cv2.GC_PR_BGD
    bg=cv2.GaussianBlur(np.where(box,0,1).astype('f4'),(0,0),25); base=np.array([cv2.GaussianBlur((l[...,i]*~box).astype('f4'),(0,0),25)/np.maximum(bg,1e-3) for i in range(3)]).transpose(1,2,0)      # what the parchment is doing round about here
    far=np.sqrt(((l-base)*[.8,1.2,1.2]).__pow__(2).sum(-1)); m[box&(far>11)]=cv2.GC_PR_FGD; m[box&(far>24)]=cv2.GC_FGD; m[box&(far<5)]=cv2.GC_PR_BGD
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK); k=((m==1)|(m==3)).astype('u1')
    P=[(x-x0,y-y0) for x,y in SHOE[n]]; cv2.fillPoly(k,[np.array(P+[(w,P[-1][1]),(w,h),(0,h),(0,P[0][1])])],0)
    for Q in AWAY[n]: cv2.fillPoly(k,[np.array([(round(u/3+AT3[n][0]-x0),round(v_/3+AT3[n][1]-y0)) for u,v_ in Q])],0)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((3,3),'u1')); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); cs,hh=cv2.findContours(k,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); q=max(cs,key=cv2.contourArea); k2=np.zeros_like(k); cv2.drawContours(k2,[q],-1,1,-1)
    hole=(k2>0)&(k==0); nl,hl,st,_=cv2.connectedComponentsWithStats(hole.astype('u1')); 
    for i in range(1,nl): 
        if st[i,4]>120: k2[hl==i]=0; print('gap kept',n,st[i])
    k=k2; big=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); s=cv2.GaussianBlur(cv2.resize(k.astype('f4'),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC),(0,0),2.5); s=np.clip((s-.4)/.3,0,1)[...,None]
    cv2.imwrite(f'{H}/views/{n}.png',(big*s+250*(1-s)).astype('u1')); print(n,cv2.boundingRect(q),h,w)
