from recast import *
from scipy.interpolate import PchipInterpolator
# columns from front hairline to nape; each row runs down from part
P=np.array([
[[.005,1.692,.276],[.084,1.768,.293],[.187,1.695,.311],[.298,1.54,.319],[.374,1.34,.286],[.398,1.155,.25],[.402,1.035,.237]],
[[.008,1.775,.102],[.161,1.841,.127],[.316,1.76,.149],[.453,1.556,.163],[.523,1.34,.158],[.55,1.155,.123],[.54,1.032,.101]],
[[.009,1.768,-.114],[.183,1.818,-.126],[.335,1.725,-.14],[.464,1.55,-.156],[.532,1.34,-.164],[.554,1.155,-.173],[.542,1.025,-.175]],
[[.013,1.699,-.258],[.152,1.739,-.299],[.267,1.677,-.342],[.327,1.537,-.389],[.377,1.34,-.411],[.406,1.155,-.434],[.393,1.038,-.433]],
[[.012,1.603,-.305],[.0,1.647,-.37],[.0,1.593,-.415],[.0,1.51,-.47],[.0,1.34,-.516],[.0,1.155,-.543],[.0,1.05,-.532]]])
net=PchipInterpolator([0,2,4.6,7.3,10.5],P)
def hem(v,iscurl):
    x,y,z=v.T
    if iscurl:
        nape=np.clip((-z-.17)/.14,0,1)*np.clip((1.23-y)/.18,0,1)*np.clip((.38-abs(x))/.15,0,1)
        z-=.067*nape
        y+=.028*nape
    s=np.clip((x-.18)/.18,0,1)*np.clip((z+.12)/.19,0,1)
    # Tilt back from the cheek. Keep each cross section round.
    y+=np.maximum((1.29 if iscurl else 1.355)-y,0)*s*(.43 if iscurl else .56)
    z-=.088*s*np.clip((1.6-y)/.25,0,1)
    x+=.027*s*np.clip((1.6-y)/.25,0,1)
class Ring(Piece):
    def rope(self,p,*args,**kwargs):
        c=p.copy()
        hem(c,self.iscurl)
        super().rope(c,*args,**kwargs)
def build(name):
    iscurl=name=='curls'; ropes=Ring(); ropes.iscurl=iscurl; guides=[]; rand=np.random.default_rng(361)
    for side in [-1,1]:
        for i in range(11):
            q=net(i); s=rand.uniform(.92,1.115) if i else 1
            if iscurl:
                q[0,1]-=.014; q[1,1]-=.028
                q[1,0]*=.74
                q[2:,2]+=.014*(i<2)
                q[3:,[0,2]]*=1.028
                if i in (2,5,8,10): q[2:5,[0,2]]*=1.045
                if i==0: q[0,2]-=.013; q[0,1]+=.014; q[1,1]+=.021
            if i and side==1: q[0,0]-=.01
            if i:
                q[1:4,1]+=rand.uniform(-.017,.019)
                q[4:,0::2]*=rand.uniform(.982,1.032)
                q[4:,1]+=rand.uniform(-.03,.04)*np.array([.12,.54,1])
            if not iscurl:
                if i==0:
                    q[0]=[.0,1.681,.231]
                    q[1]=[.084,1.751,.274]
                    q[2]=[.178,1.695,.305]
                if i>7: q[4:,1]+=.029
                q[1:,[0,2]]*=.99
                q[4:,1]-=np.array([.01,.041,.081])
            q[:,0]*=side
            if i:
                q[4:,[0,2]]*=np.array([[1.012],[.98],[.855]])
                q[1:4,1]+=.025 if i%2 else .008
                q[1:5,[0,2]]*=1.025 if i%2 else .99
                q[5:,1]+=rand.uniform(-.036,.044)
            way=np.degrees(np.arctan2(*q[4,[0,2]]))
            ropes.way=way
            guide=lock(ropes,path(q,80),side,iscurl,(i+(11 if side==1 else 0)),s)
            guides.append((way,guide))
        if iscurl:
            # A shorter, finer ringlet grows from each side of the part
            p=np.array([[.016,1.692,.266],[.092,1.75,.324],[.174,1.701,.359],[.233,1.59,.386],[.273,1.493,.371]])
            p[:,0]*=side; p[-1,1]+=.065*(side==1)
            ropes.way=side*55
            lock(ropes,path(p,55),side,True,195+side,.72)
        # A separate tier grows close to the skull in the hollows between locks
        for i in range(11):
            q=net(i+.44)
            q[:,0]*=side
            q[1:] -= unit(q[1:]-[0,1.40,.02])*np.array([.065,.067,.062,.077,.117,.14])[:,None]
            q[6,1]=1.055+rand.uniform(-.026,.047)
            q[5,1]=1.17
            ropes.way=np.degrees(np.arctan2(*q[4,[0,2]]))
            if iscurl:
                lock(ropes,path(q[1:],72),side,True,90+i+13*side,1.03,True)
            else:
                q[1:,1]+=.024
                q[5:,1]+=.034
                q[2:,[0,2]]*=1.035
                if i==0: q[4:,1]+=[.04,.058,.075]
                lock(ropes,path(q[1:],66),side,False,92+i+11*side,.89,True)
                q[5:,1]+=.014
            g=path(q[1:],19)
            g[5:,[0,2]]*=.92 if iscurl else .966
            ropes.rope(g,np.interp(np.linspace(0,1,len(g)),[0,.35,.65,.91,1],[.043,.071,.082,.07 if iscurl else .062,.04 if iscurl else .032]),7)
    for way,g in guides: hem(g,iscurl)
    return ropes,guides
if __name__=='__main__':
    import time
    H,cap,_,_=head()
    name=sys.argv[1]
    o,guides=build(name)
    print(name,len(np.vstack(o.f)),flush=True)
    if sys.argv[2]=='grey':
        frames=[render(o,yaw,[0,1.41,0],1.43,412,H) for yaw in [-35,0,-90,180]]
        Image.fromarray(np.hstack([np.asarray(i) for i in frames])).save('/tmp/'+name+'grey.jpg',quality=94)
    else:
        finish(o,cap,H,sys.argv[2],1400,name,swing=Swing(guides),long=(.014,.04),lift=.24,curly=1.2,thin=.00065,deep=2.)
