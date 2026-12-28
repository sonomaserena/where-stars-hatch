from hair import *
from scipy.interpolate import CubicSpline
from PIL import Image
pi=np.pi

def path(q,n):
    q=np.array(q); arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    return CubicSpline(arc,q)(np.linspace(0,arc[-1],n))

def lock(out,curve,sign,curls,seed=0,fac=1.,inner=False):
    rand=np.random.default_rng(seed)
    L=np.linalg.norm(np.diff(curve,axis=0),axis=1).sum()
    turns=L/rand.uniform(.103,.147)
    n=int(np.ceil(turns*(9 if inner else 13)))+8 if curls else (36 if inner else 55)
    t=np.linspace(0,1,n); g=path(curve,n)
    # Local axes travel with the lock. One follows the scalp, one points out.
    T=unit(np.gradient(g,axis=0)); normal=unit(g-[0,1.4,.025])
    x=unit(np.cross(T,normal))*sign; y=unit(np.cross(x,T))*sign
    def shape(a):return np.interp(t,*zip(*a))
    if curls:
        a=2*pi*(turns*t+.122*np.sin(t*11+seed)+rand.uniform(0,1)+.22*t**14)
        R=fac*shape([(0,.005),(.12,.033),(.4,.04),(.86,.042),(.97,.033),(1,.021)])
        w=fac*shape([(0,.012),(.1,.023),(.55,.023),(.9,.019),(1,.013)])
        if seed%3==1: a=-a
        R *= 1+.084*np.sin(9*t+seed)
        a[:8] *= 1.
        p=g+R[:,None]*(x*np.sin(a[:,None])+(y*.95-T*(.91+.24*np.sin(8*t+seed))[:,None])*np.cos(a[:,None]))
        # Finish on a tighter turn facing out
        v=unit(p[-1]-p[-2]); z=unit(np.cross(y[-1],v))
        h=np.linspace(0,4.15,11)[1:,None]
        p=np.vstack((p,p[-1]+.024*(np.sin(h)*v+(1-np.cos(h))*z)))
        w=np.r_[w,np.linspace(w[-1],.009,10)]
        out.rope(p,w,6 if inner else 8,rng.uniform(0,wool.LONG))
    else:
        A=shape([(0,0),(.16,.005),(.39,.034),(.68,.041),(.94,.044),(1,.036)])*fac
        a=2*pi*((3.43+.18*np.cos(seed*.76))*t**1.21-.18+.12*np.sin(seed*1.25))
        c=g+A[:,None]*(x*np.sin(a[:,None])+y*.77*np.cos(a[:,None]))
        j=-6
        v=unit(c[j]-c[j-1]); z=unit(np.cross(v,y[j]))*sign
        if v[0]*sign < 0: z=-z
        z=unit(z*.72+y[j]*.69)
        h=np.linspace(0,3.48,11)[1:,None]
        c=np.vstack((c[:j+1],c[j]+.037*(np.sin(h)*v+(1-np.cos(h))*z)))
        y=np.vstack([y[:j+1],np.tile(y[j],(10,1))]); n=len(c); t=np.linspace(0,1,n)
        B=unit(np.cross(unit(np.gradient(c,axis=0)),y))*sign
        r=shape([(0,.014),(.14,.025),(.74,.025),(.84,.016),(1,.010)])*fac
        for j in ([-.55,.55] if inner else [-1,0,1]):
            p=c+r[:,None]*(B*1.53*j+y*.55*(1-abs(j)))
            from scipy.ndimage import gaussian_filter1d
            p=gaussian_filter1d(p,1.48 if inner else .91,axis=0,mode="nearest")
            out.rope(p,r*(1 if j==0 else .94),6 if inner else 8,rng.uniform(0,wool.LONG))
    return g

def front():
    return path([[-.005,1.692,.276],[-.084,1.768,.293],[-.187,1.695,.311],[-.298,1.54,.319],[-.374,1.34,.286],[-.398,1.155,.25],[-.402,1.035,.237]],80)

def render(out,yaw,at,scale,size=500,body=None):
    v,f,n=[np.vstack(q) for q in (out.v,out.f,out.n)]
    split=len(f)
    if body is not None:
        f=np.vstack([f,body.faces+len(v)]);v=np.vstack([v,body.vertices]); n=np.vstack([n,body.vertex_normals])
    m=trimesh.Trimesh(v,f,process=False)
    ray=trimesh.ray.ray_pyembree.RayMeshIntersector(m)
    a=np.radians(yaw); eye=np.array([np.sin(a),0,np.cos(a)]); right=np.array([np.cos(a),0,-np.sin(a)])
    h,w=size if isinstance(size,tuple) else (size,size)
    yy,xx=np.mgrid[0:h,0:w]
    O=at+eye*3+((xx.ravel()-w/2)*scale/h)[:,None]*right+((h/2-yy.ravel())*scale/h)[:,None]*[0,1,0]
    loc,idx,face=ray.intersects_location(O,np.broadcast_to(-eye,O.shape).copy(),multiple_hits=False)
    bc=trimesh.triangles.points_to_barycentric(v[f[face]],loc); N=unit((bc[:,:,None]*n[f[face]]).sum(1))
    R=np.random.default_rng(7); ao=np.zeros(len(v)); total=ao.copy()
    for d in unit(R.normal(size=(18,3))):
        u=n@d; j=np.where(u>0)[0]; total[j]+=u[j]; ao[j]+=u[j]*~ray.intersects_any(v[j]+.001*n[j],np.tile(d,(len(j),1)))
    ao=(ao/np.maximum(total,.001))[f[face]]; oc=(ao*bc).sum(1)
    value=(.30+.70*np.clip(N@unit(eye*.83-right*.5+[0,.97,0]),0,1))*(.20+.8*oc**.68)
    col=np.full(h*w,245,'u1'); col[idx]=(np.where(face<split,213,240)*value**.77).astype('u1')
    return Image.fromarray(col.reshape(h,w))

if __name__=='__main__':
    for name in ['curls','waves']:
        out=Piece();lock(out,front(),-1,name=='curls')
        render(out,-35,[-.267,1.38,.277],.908,(760,520)).save('/tmp/'+name+'one.png')
