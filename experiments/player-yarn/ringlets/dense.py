"""CH-11 loose curls. Retain the two cheek pieces and the brow wisps."""
from first import *
from scipy.ndimage import gaussian_filter1d
from first import build as before
def spiral_lock(o,axis,radius,pitch,rand,under=False):
    length=np.linalg.norm(np.diff(axis,axis=0),axis=1).sum()
    turns=length/pitch
    rings=int(np.ceil(turns*(7.4 if under else 8.8)))+5
    t=np.linspace(0,1,rings)
    g=path(axis,rings)
    T,X,Y=yarn.frames(g)
    ph=rand.uniform(0,6.28)
    a=rand.choice([-1,1])*2*pi*(turns*t+.105*np.sin(10*t+ph)+.11*t**9)+ph
    # Tight coils with changing lean and an off-axis, slightly tucked end.
    R=radius*(1+.21*np.sin(9*t+ph))*np.interp(t,[0,.08,.85,.99,1],[.52,1,1,.63,.57])
    tilt=.76*np.sin(ph+7*t)+.28
    p=g+R[:,None]*(X*np.sin(a[:,None])+(Y-T*tilt[:,None])*np.cos(a[:,None]))
    rad=(.0157+radius*.185)*np.interp(t,[0,.12,.85,.97,1],[.71,1,1,.83,.57])
    # Ease the side and rear contours into a dome.
    x,y,z=p.T
    above=np.clip((y-1.48)/.37,0,1)
    crown=np.clip(1-(x/.4)**2-((z-.01)/.42)**2,0,1)
    y+=.055*above*crown-.012*above*(1-crown)
    y+=np.clip(1.125-y,0,.18)*.28
    x*=1+.062*above-.11*np.clip((1.265-y)/.215,0,1)
    z*=1+.054*above
    o.rope(p,rad,5 if under else 6,rng.uniform(0,wool.LONG))
class BackRing(Piece):
    def rope(self,p,*args,**kwargs):
        c=p.copy(); hem(c,True)
        x,y,z=c.T
        y+=.054*np.clip((x-.32)/.11,0,1)*np.clip((z-.015)/.095,0,1)*np.clip((1.28-y)/.10,0,1)
        try: yarn.frames(c)
        except ValueError:
            args=(np.interp(np.linspace(0,1,len(c)*2),np.linspace(0,1,len(c)),args[0]),*args[1:])
            c=path(gaussian_filter1d(c,.56,axis=0,mode="nearest"),len(c)*2)
        super().rope(c,*args,**kwargs)
def build(name):
    assert name=='curls'
    src,oldguides=before(name)
    o=BackRing();o.iscurl=True
    # Copy original front locks verbatim, preserving vertices, UVs and normals.
    for k in [0,11,34,45]:
        o.way=src.phi[k][0];o.add(src.v[k],src.f[k]-sum(map(len,src.v[:k])),src.uv[k],src.n[k])
    guides=[oldguides[0],oldguides[11]]
    R=np.random.default_rng(114)
    for sign in [-1,1]:
        for i in range(13):
            u=.90+i*.77+R.uniform(-.1,.1)
            q=net(u);q[:,0]*=sign
            q[1:4,1]+=[.019,.032,.02]
            q[0,1]+=.018
            q[1:3,0]*=1.065
            q[3:,[0,2]]*=np.array([1.074,1.055,.934,.804])[:,None]
            q[-1,1]+=R.uniform(-.026,.033)
            # Let neighboring axes bend a little, stagger their roots in depth.
            q[1:-1]+=R.normal(0,.014,(5,3))
            g=path(q,100)
            w=np.degrees(np.arctan2(*q[4,[0,2]]));o.way=w
            guides.append((w,g.copy()));hem(guides[-1][1],True)
            cuts=[R.integers(0,10),R.integers(15,32),R.integers(37,57),R.integers(62,82),100-R.integers(0,6)]
            for k,(a,b) in enumerate(zip(cuts,cuts[1:])):
                line=g[max(0,a-4):min(100,b+3)].copy();t=np.linspace(0,1,len(line))
                T=unit(np.gradient(line,axis=0));N=unit(line-[0,1.42,.02]);S=unit(np.cross(T,N))
                # Vary both the slant of the axis and the direction of the spiral.
                lift=np.interp(t,[0,.38,.79,1],[-.060,R.uniform(-.025,.025),R.uniform(.009,.056),R.uniform(.006,.065)])
                drift=R.uniform(-.048,.048)*np.sin(t*4.8)+np.linspace(-.045,.045,len(t))*R.choice([-1,1])
                line+=N*lift[:,None]+S*drift[:,None]
                line=gaussian_filter1d(line,1.4,axis=0,mode='nearest')
                size=R.uniform(.019,.037)
                spiral_lock(o,line,size,R.uniform(.046,.069),R)
        # Smaller ringlets emerge under the hanging layer and finish at different heights.
        if not hasattr(o,"inset"): o.inset=[]
        start=o.at
        for i in range(14):
            q=net(.37+i*.77);q[:,0]*=sign
            q[1:]-=unit(q[1:]-[0,1.4,.02])*np.array([.025,.019,.026,.037,.066,.105])[:,None]
            q[6,1]=1.041+R.uniform(-.033,.057)
            o.way=np.degrees(np.arctan2(*q[4,[0,2]]))
            p=path(q,75)
            spiral_lock(o,p[R.integers(12,25):],R.uniform(.022,.034),R.uniform(.052,.068),R,True)
            fill=path(q[1:],19)
            fill-=unit(fill-[0,1.4,.02])*.041
            o.rope(fill,np.interp(np.linspace(0,1,19),[0,.5,.82,1],[.037,.068,.066,.033]),6)
        o.inset.append((start,o.at))
    # Break the seam where the two sides meet at the crown.
    for i in range(7):
        z=.236-i*.081
        x=R.uniform(-.035,.035)
        h=1.847-1.6*z*z
        p=path([[x-.062,h-.067,z],[x-.05,h,z+.026],[x+.046,h+.018,z],[x+.086,h-.035,z-.015]],27)
        o.way=180
        spiral_lock(o,p,R.uniform(.023,.034),.061,R)
    # Short curls just behind the parting soften the outline without changing the cheek strands.
    for side in [-1,1]:
        for i in range(3):
            z=.272-i*.072
            q=np.array([[.02,1.699,z],[.083,1.766+i*.03,z+.026],[.176,1.74+i*.036,z+.02]])
            q[:,0]*=side; o.way=side*66.
            spiral_lock(o,path(q,25),.028,.055,R)
    return o,oldguides

if __name__=='__main__':
    H,cap,_,_=head()
    o,guides=build('curls')
    print('full',len(np.vstack(o.f)),flush=True)
    if sys.argv[1]=='grey':
        frames={}
        for yaw in [180,-90,-35,0]:
            frames[yaw]=render(o,yaw,[0,1.41,0],1.43,412,H)
            if yaw==-90: Image.fromarray(np.hstack([np.asarray(i) for i in frames.values()])).save('/tmp/chase.jpg',quality=95)
        Image.fromarray(np.hstack([np.asarray(frames[j]) for j in [-35,0,-90,180]])).save('study/curlsgrey.jpg',quality=95)
    else:
        # Keep the spun tile and honey dye. Scale only the recessed ringlets' baked light.
        shade=np.ones(o.at)
        for start,stop in o.inset:shade[start:stop]=.49
        finish(o,cap,H,sys.argv[1],1150,'curls',joints=3,swing=Swing(guides),long=(.014,.04),lift=.24,curly=1.2,thin=.00065,deep=2.,sink=lambda points:shade)
