import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from scipy.interpolate import PchipInterpolator as Curve
from cloth import *
TAU = 2 * np.pi; A3 = lambda *q: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in q]), -1)
unit = lambda n: n / np.maximum(np.linalg.norm(n, axis=-1), 1e-12)[..., None]
mix = lambda a, b, k: a + (b - a) * k
KNIT, CLOTH = ['Body|Knit'], ['Body|Cloth felt']; SWAP = [NAMES.index(n[:-1] + {'L': 'R', 'R': 'L'}[n[-1]]) if n[-2] == '.' else i for i, n in enumerate(NAMES)]
one = lambda n: np.eye(22)[BONE[n]]
def sheet(fn, us, vs, uv, out, shade=None, e=1e-3, weights=None, nrm=None):
    U, V = np.meshgrid(us, vs); u, v = U.ravel(), V.ravel(); p = fn(u, v); eu, ev = (us[-1] - us[0]) * e, (vs[-1] - vs[0]) * e; n = unit(np.cross(fn(u + eu, v) - fn(u - eu, v), fn(u, v + ev) - fn(u, v - ev))); n = nrm(u, v, p, n) if nrm else n; f = grid(len(us), len(vs))
    a, b, c = (p[f[:, i]] for i in range(3)); g = np.cross(b - a, c - a); mid = (a + b + c) / 3; way = out(mid)
    if (g * way).sum() < 0: f = f[:, ::-1]
    if (n * out(p)).sum() < 0: n = -n
    s = np.ones(len(p)) if shade is None else shade(u, v, p) * np.ones(len(p)); m = {'v': p, 'n': n, 'uv': uv(u, v), 'f': f, 'c': np.c_[np.repeat(np.clip(s, 0, 1)[:, None], 3, 1), np.ones(len(p))], 'grow': np.clip(s, .05, 1) ** 2}
    if weights is not None: m['W'] = weights(p)
    return m
def flipx(m): r = dict(m); r['v'], r['n'] = m['v'] * [-1, 1, 1], m['n'] * [-1, 1, 1]; r['f'] = m['f'][:, ::-1]; r['W'] = m['W'][:, SWAP]; r['uv'] = m['uv'] * [-1, 1]; return r
def joined(ms): n, o = 0, {k: [] for k in ('v', 'n', 'uv', 'W', 'c') if k in ms[0]}; F = []; [([o[k].append(m[k]) for k in o], F.append(m['f'] + sum(len(q['v']) for q in ms[:i]))) for i, m in enumerate(ms)]; return tidy({**{k: np.vstack(v) for k, v in o.items()}, 'f': np.vstack(F)})

# CH-12. Rows around the cloth in CH-10 bind space, +Z front.
def panel(fn,out,weight,nu=36,nv=18,span=(0,1),width=5):
    return sheet(fn,np.linspace(0,1,nu+1),np.linspace(*span,nv+1),
        lambda u,v: np.c_[width*u,v/.30],out,weights=weight)
def radial(p):return (p-[0,0,.03])*[1,0,1]
def axis(p):return (p-[.18,0,.03])*[1,0,1]
def blend(a,b,k):return mix(a,b,k[:,None])
def top(p):
    return blend(one('Pelvis'),one('Spine'),smooth(.60,.82,p[:,1]))
def lap(p):
    x,y,z=p.T
    side=blend(one('Thigh.R'),one('Thigh.L'),smooth(-.15,.15,x))
    # Keep the back over the seat and let the front rise with the knees.
    return blend(top(p),side,(1-smooth(.34,.66,y))*(.43+.57*smooth(-.20,.08,z)))
def polar(t,y,x,z):return A3(x*np.sin(TAU*t),y,.03+z*np.cos(TAU*t))
def skirt(u,y):
    a=(.73-y)/.388
    fold=np.sin(16*TAU*u+.4*np.sin(5*TAU*u))*(.008+.007*a)
    return polar(u,y,.288+.162*a+fold,.233+.111*a+fold)
def inside(u,t):
    p=skirt(u,.342+0*t)
    return (p-[0,.342,.03])*np.maximum(.002,1-np.maximum(t,0)**1.5)[:,None]+A3(0,.342+.079*np.sin(t*1.57),.03)
def bib(u,y):
    return polar(u,y,.284-.01*(y-.73),.226+.005*np.sin((y-.73)*18))
def strap(u,t):
    x=.116+.083*u
    c=np.cos(t*np.pi)
    return A3(x,.826+.243*np.sin(t*np.pi),.03+(.225-.04*u)*np.sign(c)*abs(c)**.61)
def leg(p):
    y=p[:,1]
    thigh=blend(one('Shin.L'),one('Thigh.L'),smooth(.265,.395,y))
    return blend(one('Foot.L'),thigh,smooth(.13,.19,y))
def pairs(m):return [m,flipx(m)]
def bloom(u,y):
    r=Curve([.363,.38,.42,.50,.56],[.072,.122,.141,.14,.04])(y)
    return polar(u,y,r,1.12*r)+[.18,0,0]
outer=panel(skirt,radial,lap,96,22,(.342,.735),7)
lining=panel(inside,lambda p:np.array([0,-1,0]),lap,96,10)
# Close the last tiny ring without collapsing the grid triangles.
rim=len(lining['v'])-97
lining['f']=np.vstack([lining['f'],rim+np.array([[0,i+1,i] for i in range(1,95)])])
lining['c'][:,:3]*=.53
bodice=panel(bib,radial,top,64,8,(.717,.881))
straps=pairs(panel(strap,lambda p:p-[.16,.826,.03],top,8,32,width=.28))
cloth=[outer,lining,bodice,*straps,*pairs(panel(bloom,axis,leg,32,10,(.363,.56)))]
# Roll both edges of the strap back onto its underside.
for m in straps:
    r=m['v'].reshape(-1,9,3)
    r[:,[0,-1]]-=.013*m['n'].reshape(-1,9,3)[:,[0,-1]]
def neck(u,y):
    a=Curve([.795,.895,.961,1.008,1.045,1.09],[.257,.266,.264,.237,.176,.094])(y)
    # Fill below the tilted chin with the same felt as the chest.
    throat=.049*smooth(.927,1.02,y)*np.maximum(0,np.cos(TAU*u))**3
    return polar(u,y,a,.77*a+throat)
def neckW(p):
    return blend(top(p),one('Head'),smooth(.972,1.076,p[:,1]))
def arm(u,x):
    r=Curve([.125,.21,.29,.36,.47,.55,.64,.68,.715],[.03,.099,.108,.10,.091,.094,.09,.089,.053])(x)
    return A3(x,.941+r*np.cos(TAU*u),.019+r*1.09*np.sin(TAU*u))
def armW(p):
    x=p[:,0]
    upper=blend(one('Spine'),one('UpperArm.L'),smooth(.19,.33,x))
    fore=blend(upper,one('Forearm.L'),smooth(.394,.526,x))
    return blend(fore,one('Hand.L'),.69*smooth(.60,.656,x))
def shin(u,y):
    r=Curve([.112,.17,.23,.31,.39,.44],[.082,.103,.108,.114,.116,.09])(y)
    return polar(u,y,r,r*1.1)+[.18,0,0]
anatomy=[panel(neck,radial,neckW,48,16,(.795,1.09)),
    *pairs(panel(arm,lambda p:(p-[0,.941,.019])*[0,1,1],armW,28,32,(.125,.715))),
    *pairs(panel(shin,axis,leg,28,16,(.112,.44)))]
skin=joined(anatomy)
# The shadow is a skinned silhouette. The only colour draw is the packed supplement.
# Undo the hand bake's lowered-arm pose per influence, then continue its
# normals, dye, occlusion and weights over the overlapping wrist rings.
def wrists(m,col):
    raw=(ROOT/'assets/residents/player-scalp-skin.bin').read_bytes()
    n=struct.unpack_from('<I',raw)[0]
    h=json.loads(raw[4:4+n])
    def read(k,t,d):
        o,l=h['parts'][k]
        return np.frombuffer(raw,t,l,4+n+o).reshape(-1,d)
    j=read('jnt','B',4)
    w=read('wgt','B',4).astype(float)
    w/=w.sum(1)[:,None]
    W=np.zeros((len(j),22))
    ids=np.array([BONE[b['name']] for b in h['bones']])
    np.add.at(W,(np.arange(len(j))[:,None],ids[j]),w)
    back=np.array([b['back'] for b in h['bones']]).reshape(-1,4,4)
    transform=np.einsum('ij,ijkl->ikl',w,back[j])
    def rest(k,last):
        return np.einsum('ij,ijk->ik',np.c_[read(k,'f',3),np.full(len(w),last)],transform)[:,:3]
    edge=abs(m['v'][:,0])>.59
    points=m['v'][edge]
    d,i=cKDTree(rest('pos',1)).query(points,6)
    a=1/(.004+d)**2
    a/=a.sum(1)[:,None]
    def sample(v):return np.einsum('ij,ijk->ik',a,v[i])
    strength=smooth(.59,.68,abs(points[:,0]))
    m['W'][edge]=blend(m['W'][edge],sample(W),strength)
    # The recessed cut end under the old cuff carries dark occlusion.
    # Sample the outside of the palm for shading, retaining local weights.
    surface=points.copy()
    surface[:,0]=np.sign(points[:,0])*np.maximum(abs(points[:,0]),.686)
    d,i=cKDTree(rest('pos',1)).query(surface,6)
    a=1/(.004+d)**2
    a/=a.sum(1)[:,None]
    m['n'][edge]=unit(blend(m['n'][edge],sample(rest('nor',0)),strength*.82))
    col[edge]=blend(col[edge],sample(read('col','B',4)),strength)

def bake(m):
    x,y,z=m['v'].T
    ao=(.72+.28*smooth(.16,.24,y))*(1-.27*smooth(.95,1.08,y))*(1-.19*np.clip((y-.24)*8,0,1)*(y<.46))
    col=np.c_[np.tile([246,201,167],(len(y),1)),np.rint(255*ao)]
    wrists(m,col)
    j,w=four(m['W'])
    used,J=np.unique(j,return_inverse=True)
    bones=[dict(name=NAMES[i],ibp=IBM.reshape(22,16)[i].tolist(),back=np.eye(4).ravel().tolist()) for i in used]
    parts={};data=bytearray()
    for k,a,t in [('pos',m['v'],'<f4'),('nor',m['n'],'<f4'),('col',col,'B'),('jnt',J,'B'),('wgt',w,'B'),('idx',m['f'],'<u2'),('flat',((y<.175)|((y>.33)&(y<.5))|(x**2>.64**2)),'B'),('bald',[],'B')]:
        v=np.asarray(a,dtype=t)
        parts[k]=[len(data),v.size];data.extend(v.tobytes());data.extend(bytes(-len(data)%4))
    h=json.dumps(dict(bones=bones,parts=parts),separators=(',',':')).encode()
    h+=b' '*(-len(h)%4)
    (ROOT/'assets/residents/player-outfit-golden-pinafore-skin.bin').write_bytes(struct.pack('<I',len(h))+h+data)
bake(skin)
gold=[1,.485,.095]
loose=strands(outer,2800,np.array(gold),long=.017,lift=.04,stray=.04)
write(sys.argv[1],[('Pinafore',[('Gold',joined(cloth))]),('Limb shade',[('Shadow',skin)]),('Loose wool',[('Loose',loose)])],{
    'Gold':('Cloth felt',gold,tile('felt',1,1,.30,512),{'doubleSided':True}),
    'Shadow':('Cloth felt',gold,None,{}),
    'Loose':('Loose wool',(1,1,1),None,{'doubleSided':True})})
