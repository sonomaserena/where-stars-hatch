"""The felt axolotl's shape, colours and shading, as distance functions. Used by build_model.py."""
import numpy as np, json, base64
from skimage.measure import marching_cubes
rng=np.random.default_rng(7)
V=lambda *a:np.array(a,float)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r):
    q=(p-c)/r; k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb):
    ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
# value noise
_T=np.random.default_rng(3).random((32,32,32))
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                w=np.abs(1-dx-f[...,0])*np.abs(1-dy-f[...,1])*np.abs(1-dz-f[...,2])
                r=r+w*_T[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]
    return r*2-1
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

# ---------- head : local origin = head centre ----------
HC=V(0,1.56,.60)
def head(p):
    q=p.copy(); y=q[...,1]+.24
    b=np.where(y>0,1.02,.62); a=1.05; c=np.where(q[...,2]>0,.72,.72); e=2.15
    ux,uy,uz=np.abs(q[...,0])/a,np.abs(y)/b,np.abs(q[...,2])/c
    k=(ux**e+uy**e+uz**e)**(1/e)
    g=np.sqrt((ux/a)**2+(uy/b)**2+(uz/c)**2)/np.maximum(np.sqrt(ux**2+uy**2+uz**2),1e-6)
    d=(k-1)/np.maximum(g,1e-3)
    d=smin(d,ell(q,V(0,-.16,.52),V(.40,.27,.28)),.24)
    d=smin(d,ell(np.stack([np.abs(q[...,0]),q[...,1],q[...,2]],-1),V(.60,-.30,.28),V(.36,.29,.34)),.20)          # soft muzzle
    d=smin(d,ell(q,V(0,-.035,.785),V(.085,.045,.05)),.06)         # nose puff
    return d+.014*noise(q*4.2)+.010*noise(q*9+5)+.007*noise(q*15+2)
# ---------- gills ----------
G=[dict(b=V(.70,.44,-.12),d=V(.66,.50,-.44),n=V(.28,.10,.95),L=.86,w=.262,s=1),
   dict(b=V(.90,.09,-.20),d=V(.80,.22,-.60),n=V(.50,.06,.85),L=.88,w=.288,s=2),
   dict(b=V(.89,-.30,-.18),d=V(.74,-.15,-.58),n=V(.50,.02,.85),L=.82,w=.262,s=3)]
def gw(t,w): t=np.clip(t,0,1); return w*np.where(t<.62,.50+.50*np.sin(np.pi/2*t/.62)**1.2,np.clip(1-(np.maximum(t-.62,0)/.40)**2.2,0,1)**.55)
def mkgill(g):
    r=np.random.default_rng(g['s']*11); L,w=g['L'],g['w']; S=[]
    t=.10
    for sgn in(1,-1):
        t=.16+.04*r.random()
        while t<.97:
            S.append((t*L,sgn*gw(t,w)*.86,r.uniform(-.03,.03),r.uniform(.052,.074))); t+=(.080+.028*r.random())/L*(1 if t<.78 else .62)
    S.append((L*.985,0,.0,.055))
    S=np.array(S)
    def f(p):
        t=p[...,0]/L; W=np.maximum(gw(t,w)-.045,.03)
        th=.150*np.clip(1.15-.45*np.abs(t-.45),.3,2)
        x0=np.clip(p[...,0],-.12,L*.92)
        k=np.sqrt((p[...,1]/W)**2+(p[...,2]/th)**2); g2=np.sqrt((p[...,1]/W**2)**2+(p[...,2]/th**2)**2)
        d=k*(k-1)/np.maximum(g2,1e-4)
        d=np.where(np.abs(p[...,0]-x0)>0,np.maximum(d,np.abs(p[...,0]-x0)-.0),d)
        for x,y,z,rr in S: d=smin(d,np.linalg.norm(p-V(x,y,z),axis=-1)-rr,.022)
        q=p+V(g['s']*3.1,0,0)
        return .75*(d+.026*noise(q*9)+.017*noise(q*17))
    return f
for g in G:
    d=nrm(g['d']); n=g['n']; n=nrm(n-d*(n@d)); u=np.cross(n,d); g['R']=np.stack([d,u,n],1); g['f']=mkgill(g)
def gills(p):   # in head space
    r=np.full(p.shape[:-1],9.)
    for sx in(1,-1):
        q=p*V(sx,1,1)
        for g in G:
            l=(q-g['b'])@g['R']; r=np.minimum(r,g['f'](l))
    return r
# ---------- body: the trunk and back feet are one piece; each front leg is its own, so she can lift her paws ----------
def body(p): return np.minimum(trunk(p),np.minimum(arm(p,1),arm(p,-1)))
def lumps(q): return .014*noise(q*4.6+9)+.010*noise(q*10)+.007*noise(q*16+2)
def arm(p,s):
    m=p*V(s,1,1); leg=cap(m,V(.44,.62,.26),V(.32,.17,.55),.290,.200)
    leg=smin(leg,ell(m,V(.305,.135,.62),V(.205,.150,.195)),.08)
    for x,zz in((-.095,.70),(0,.735),(.095,.70)): leg=smin(leg,ell(m,V(.305+x*1.12,.098,zz+.005),V(.078,.098,.084)),.045)
    return np.maximum(leg+lumps(p),-(p[...,1]-.004))
def trunk(p):
    q=p.copy(); m=q*V(1,1,1); a=np.abs(q[...,0]); m=np.stack([a,q[...,1],q[...,2]],-1)
    t=ell(q,V(0,.52,.16),V(.48,.54,.47)); t=smin(t,ell(q,V(0,.40,-.12),V(.56,.41,.50)),.16)
    t=smin(t,ell(q,V(0,.86,.26),V(.46,.34,.38)),.12)
    h=ell(m,V(.40,.38,-.02),V(.36,.38,.42)); d=smin(t,h,.07)
    ft=ell(m,V(.56,.115,.22),V(.155,.115,.22)); c,s=np.cos(.45),np.sin(.45)
    for x in(-.085,0,.085): ft=smin(ft,ell(m,V(.60+x*c,.085,.385-x*s-abs(x)*.35),V(.064,.086,.080)),.04)
    d=smin(d,ft,.03)
    return np.maximum(d+lumps(q),-(q[...,1]-.004))
# ---------- tail : local origin at rump ----------
TC=V(0,.36,-.40)
def tail(p):
    d=np.full(p.shape[:-1],9.); P=[V(0,.02,.05),V(.01,-.03,-.32),V(.05,-.16,-.72),V(.12,-.22,-1.02)]; R=[.35,.29,.20,.095]
    q=p*V(1.18,.92,1)
    for i in range(3): d=smin(d,cap(q,P[i]*V(1.18,.92,1),P[i+1]*V(1.18,.92,1),R[i],R[i+1]),.07)
    d=d+.010*noise(p*5+2)+.006*noise(p*11)
    return np.maximum(d,-(p[...,1]+TC[1]-.004))
def full(p): return np.minimum(np.minimum(np.minimum(head(p-HC),gills(p-HC)),body(p)),tail(p-TC))
def grad(f,p,e=.004):
    return nrm(np.stack([f(p+V(e,0,0))-f(p-V(e,0,0)),f(p+V(0,e,0))-f(p-V(0,e,0)),f(p+V(0,0,e))-f(p-V(0,0,e))],-1))
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    v,t,_,_=marching_cubes(f(g).astype(np.float32),0,spacing=(h,)*3); v=v+np.array(lo)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a); n=grad(f,v)
    if (fn*n[t[:,0]]).sum()<0: t=t[:,::-1]
    return v,t,n
def ao(p,n,f=full):
    o=np.zeros(len(p)); w=0
    dirs=[n]+[nrm(n+.9*np.array(d)) for d in((0,1,0),(0,-.35,1),(1,.2,0),(-1,.2,0))]
    for d in dirs:
        occ=0
        for s,k in((.05,.35),(.12,.35),(.26,.2),(.5,.10)): occ=occ+k*np.clip(1-f(p+d*s+n*.01)/s,0,1)
        o+=occ; w+=1
    o/=w
    gr=np.clip(p[:,1]/.32,0,1); return np.clip(1-o*1.05,0,1)*(.78+.22*gr)
C=lambda *a:np.array(a,float)/255
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
PINK,PALE,CREAM,ROSE,DEEP,LILAC=C(228,161,154),C(247,214,205),C(245,207,190),C(226,150,142),C(205,112,120),C(196,150,156)
def col_head(p):
    x,y,z=p.T; c=mix(np.tile(PINK,(len(p),1)),PALE,ss(.25,.80,y+.30*z)*.9)
    c=mix(c,C(224,152,147),ss(.22,-.50,z)*.80)
    c=mix(c,C(212,144,136),ss(-.35,-.9,noise(p*3.1+4))*.12)
    c=mix(c,CREAM,np.clip(ss(.30,.62,z-.25*np.abs(x)-.15*(y>0)*y)*ss(.45,-.15,y),0,1)*.95)
    c=mix(c,C(250,216,203),ss(-.35,-.7,y)*.8)
    a=np.abs(x); dx,dy=(a-.735)/.165,(y+.265+.10*(a-.73))/.118
    r=np.sqrt(dx*dx+dy*dy)*(1+.16*noise(p*14)); front=ss(.05,.25,z)
    c=mix(c,C(236,160,162),np.exp(-(((a-.76)/.30)**2+((y+.33)/.24)**2))*front*.75)
    c=mix(c,C(228,134,150),ss(1.30,.50,r)*front*.82)
    r=np.sqrt((x/.085)**2+((y+.035)/.048)**2)*(1+.14*noise(p*16)); c=mix(c,C(238,175,196),ss(1.25,.7,r)*(z>.5)*.95)
    return c
def col_body(p):
    x,y,z=p.T; a=np.abs(x); c=np.tile(C(238,186,174),(len(p),1))
    c=mix(c,C(212,130,120),ss(.34,.80,y+.14*noise(p*4))*ss(.15,.34,a+.4*np.maximum(0,.35-z))*.95)
    c=mix(c,C(240,196,182),ss(.62,.30,y)*.7)
    bib=ss(.30,.17,a-.10*ss(.35,.9,y))*ss(.25,.42,z); c=mix(c,C(236,194,176),bib)
    c=mix(c,C(176,120,124),ss(.27,.02,y)*ss(.05,.30,z+.25*(a>.45)))
    return c
def col_arm(p,n,s):     # her front legs: the same felt, with a soft pale sole and little pink pads for when she lifts a paw
    x,y,z=p.T; c=col_body(p); c=mix(c,C(236,184,174),ss(.27,.02,y)*ss(.05,.30,z)*.32); q=np.stack([x*s,0*y,z],1)
    sole=ss(-.35,-.75,n[:,1])*(y<.10); c=mix(c,C(240,192,182),sole*.92)
    d=np.min([np.linalg.norm((q-V(a,0,b))/V(rx,1,rz),axis=1) for a,b,rx,rz in((.305,.575,.095,.075),(.198,.715,.038,.040),(.305,.750,.038,.040),(.412,.715,.038,.040))],0); return mix(c,C(222,128,134),ss(1.12,.78,d)*sole)
def col_tail(p):
    x,y,z=p.T; c=mix(np.tile(C(246,190,180),(len(p),1)),C(252,220,212),ss(-.45,-1.0,z)); return mix(c,C(246,206,195),ss(0,-.22,y)*.5)
def col_gill(p,g):
    t=p[:,0]/g['L']; e=np.abs(p[:,1])/np.maximum(gw(t,g['w']),.05); c=mix(np.tile(C(204,98,108),(len(p),1)),C(222,130,136),ss(.25,1.0,t))
    c=mix(c,C(243,186,182),np.maximum(ss(.62,1.05,e)*ss(.1,.4,t),ss(.82,1.0,t))*.85); c=mix(c,C(186,86,96),ss(.32,-.05,t)*.7)
    return mix(c,C(180,72,84),ss(.0,-.55,noise(p*9+g['s']))*.6)
