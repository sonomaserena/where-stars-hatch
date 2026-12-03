import numpy as np
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def surface(x,z):return np.stack([x*0+1,x,z,x*x,x*z,z*z],axis=-1)
def blink_delta(p,remain=.045,bow=.002,flatten=.4):
    x,y,z=p.T
    blink=np.zeros_like(p)
    for sign in [-1,1]:
        cx=.140*sign;dx=x-cx;dz=z-1.369
        w=(1-smooth(.037,.075,np.abs(dx)))*(1-smooth(.061,.091,np.abs(dz)))*(1-smooth(-.18,-.13,y))
        ring=((dx/.052)**2+(dz/.076)**2)
        sample=(ring>1.02)&(ring<1.85)&(y<-.165)
        fit=np.linalg.lstsq(surface(dx[sample],dz[sample]),y[sample],rcond=None)[0]
        line=-.017+bow*np.minimum((dx/.036)**2,1.5)
        dest=line+remain*(dz-line)
        blink[:,2]+=w*(dest-dz)
        blink[:,1]+=w*((surface(dx,dest)-surface(dx,dz))@fit + flatten*(surface(dx,dz)@fit-y))
    return blink
