"""Prepare the three corrected CH-32 helper views for the sculpt: one scale, one floor line, plain background, no floor shadow.
Nothing is redrawn. In the front view his tail is lifted off: that picture sweeps it out to one side, while the side and back pictures run it straight behind,
and a sculptor shown both would make a muddle of them. Its whole shape is still in the other two.   python3 cut_views.py   (needs opencv-python-headless, numpy)"""
import cv2,numpy as np,os
H=os.path.dirname(os.path.abspath(__file__)); SRC=H+'/../../research/google-flow/CH-32-axolotl-budling-uploads/'
# crown and floor of each figure (the crown of the head, not the frills), and the middle of the crop, in the picture's own pixels
V=dict(front=(312,790,864),side=(360,786,930),back=(268,690,800)); K=478; S=1240; BG=(216,237,253)
# the front view's tail: everything left of this line, which runs just outside his own right frill, bud, hip and hind foot
CUT=[(300,470),(598,470),(598,535),(600,560),(622,579),(650,580),(664,590),(664,625),(674,648),(668,662),(660,674),(654,690),(644,712),(630,730),(627,765),(634,782),(645,792),(300,820)]
for n,(top,floor,cx) in V.items():
    im=cv2.imread(SRC+n+'.png'); lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float); yy=np.mgrid[:im.shape[0],:im.shape[1]][0]
    far=np.linalg.norm(lab-np.median(lab[:120].reshape(-1,3),0),axis=2); low=yy>(floor if n!='back' else 660)-38            # near the floor a soft shadow isn't him: there it has to be pink
    fg=((far>11)&(~low|(lab[...,1]>=141)|((lab[...,1]>=136.5)&(lab[...,2]>=154)))).astype('u1')
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),'u1')); fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    if n=='front': cv2.fillPoly(fg,[np.array(CUT)],0)
    c,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=cv2.contourArea); m=np.zeros_like(fg); cv2.drawContours(m,[c],-1,1,-1)     # outline only, so the cream front is inside it
    k=K/(floor-top); a=cv2.GaussianBlur(m.astype('f4'),(0,0),1.0)[...,None]; out=im*a+np.array(BG)*(1-a)
    M=np.array([[k*1.25,0,S/2-cx*k*1.25],[0,k*1.25,S-250-floor*k*1.25]]); out=cv2.warpAffine(out.astype('f4'),M,(S,S),flags=cv2.INTER_CUBIC,borderValue=BG)
    cv2.imwrite(f'{H}/views/{n}.png',np.clip(out,0,255).astype('u1')); print(n,round(k,3),cv2.boundingRect(c))
