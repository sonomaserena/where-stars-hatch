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
    fold=(.011+.010*a)*(.77*np.cos(20*TAU*u)-.23*np.cos(40*TAU*u))
    return polar(u,y,.288+.162*a+fold,.233+.111*a+fold)
def inside(u,t):
    p=skirt(u,.342+0*t)
    return (p-[0,.342,.03])*np.maximum(.002,1-np.maximum(t,0)**1.5)[:,None]+A3(0,.342+.079*np.sin(t*1.57),.03)
def leg(p):
    y=p[:,1]
    thigh=blend(one('Shin.L'),one('Thigh.L'),smooth(.265,.395,y))
    return blend(one('Foot.L'),thigh,smooth(.13,.19,y))
def pairs(m):return [m,flipx(m)]
def bloom(u,y):
    r=Curve([.363,.38,.42,.50,.56],[.072,.122,.141,.14,.04])(y)
    return polar(u,y,r,1.12*r)+[.18,0,0]
outer=panel(skirt,radial,lap,100,16,(.342,.735),7)
lining=panel(inside,lambda p:np.array([0,-1,0]),lap,100,7)
# Close the last tiny ring without collapsing the grid triangles.
rim=len(lining['v'])-101
lining['f']=np.vstack([lining['f'],rim+np.array([[0,i+1,i] for i in range(1,99)])])
lining['c'][:,:3]*=.53
def shin(u,y):
    r=Curve([.112,.17,.23,.31,.39,.44],[.082,.103,.108,.114,.116,.09])(y)
    return polar(u,y,r,r*1.1)+[.18,0,0]
skin=joined(pairs(panel(shin,axis,leg,24,12,(.112,.423))))
def bake(m):
    x,y,z=m['v'].T
    ao=(.72+.28*smooth(.16,.24,y))*(1-.27*smooth(.95,1.08,y))*(1-.19*np.clip((y-.24)*8,0,1)*(y<.46))
    col=np.c_[np.tile([246,201,167],(len(y),1)),np.rint(255*ao)]
    j,w=four(m['W'])
    used,J=np.unique(j,return_inverse=True)
    bones=[dict(name=NAMES[i],ibp=IBM.reshape(22,16)[i].tolist(),back=np.eye(4).ravel().tolist()) for i in used]
    parts={};data=bytearray()
    for k,a,t in [('pos',m['v'],'<f4'),('nor',m['n'],'<f4'),('col',col,'B'),('jnt',J,'B'),('wgt',w,'B'),('idx',m['f'],'<u2'),('flat',((y<.175)|((y>.33)&(y<.5))|(x**2>.64**2)),'B'),('bald',[],'B')]:
        v=np.asarray(a,dtype=t)
        parts[k]=[len(data),v.size];data.extend(v.tobytes());data.extend(bytes(-len(data)%4))
    h=json.dumps(dict(bones=bones,parts=parts),separators=(',',':')).encode()
    h+=b' '*(-len(h)%4)
    (ROOT/'assets/residents/player-outfit-embroidered-cardigan-skin.bin').write_bytes(struct.pack('<I',len(h))+h+data)
bake(skin)

# Kit 4 continuous seam, here sewn directly to interpolated skirt triangles.
WORLD=.30
def cord_line(p, n, r, shade=1., sides=6, closed=False, flat=1., W=None, uvw=None):
    """A thin roll along a path, half sunk. p: points, n: which way is out."""
    p = np.asarray(p, float); k = len(p); d = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    if not closed: d[0], d[-1] = p[1] - p[0], p[-1] - p[-2]
    d = unit(d); b = unit(np.cross(d, n)); nn = np.cross(b, d); t = np.arange(sides + 1) / sides * TAU; r = np.broadcast_to(r, k)[:, None, None]
    o = b[:, None] * np.cos(t)[None, :, None] + nn[:, None] * np.sin(t)[None, :, None] * flat; v = p[:, None] + o * r; nr = unit(b[:, None] * np.cos(t)[None, :, None] + nn[:, None] * np.sin(t)[None, :, None] / flat); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    if closed: v = np.concatenate([v, v[:1]]); nr = np.concatenate([nr, nr[:1]]); L = np.r_[L, L[-1] + np.linalg.norm(p[0] - p[-1])]
    K = len(v); f = grid(sides + 1, K); v, nr = v.reshape(-1, 3), nr.reshape(-1, 3); a = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f if (a * nr[f[:, 0]]).sum() > 0 else f[:, ::-1]
    base = np.concatenate([p, p[:1]]) if closed else p; w = (np.concatenate([W, W[:1]]) if closed else W); sh = np.broadcast_to(shade, K)
    return {'v': v, 'n': nr, 'uv': np.c_[np.tile(t / TAU * .05, K), np.repeat(L, sides + 1)] / WORLD, 'f': f, 'c': np.c_[np.repeat(np.repeat(sh, sides + 1)[:, None], 3, 1), np.ones(K * (sides + 1))], 'W': np.repeat(w, sides + 1, 0), 'grow': np.full(K * (sides + 1), .3)}

# Fitted blouse. Turn the top inward under the chin and fold two points over the placket.
def blouse(u,y):
    h=np.clip((y-.92)/.15,0,1)
    return polar(u,y,.277-.137*h*h,.218-.069*h*h)+A3(0,0,.055*h*h*np.maximum(0,np.cos(TAU*u))**3)
shirt=panel(blouse,radial,top,40,14,(.692,1.07))
def points(u,v):
    y=mix(1.049-.013*u,.943+.067*u+.052*(1-u)**5,v)
    return blouse(.005+.108*u+.023*v,y)+A3(.012*u,.004,.014+.009*np.sin(np.pi*v))
collar=panel(points,radial,top,12,5)
sash=panel(lambda u,y:polar(u,y,.304,.249),radial,top,56,4,(.689,.744),6)
# A single open arc across the back. Ease the front corners upward and
# follow the same pelvis/thigh transition as the skirt below the waist.
def coat(u,v):
    edge=abs(2*u-1)
    y=.575+.047*edge**24+(.483-.047*edge**24)*v
    gap=.046+.042*smooth(.87,1.06,y)+.012*(1-v)**4
    t=gap+u*(1-2*gap)
    a=np.maximum(0,(.73-y)/.388)
    h=smooth(.93,1.07,y)
    roll=.006*np.cos(TAU*32*u)+.004*np.cos(TAU*8*v)
    return polar(t,y,.326+.161*a-.121*h+roll,.272+.114*a-.09*h+roll)
back=panel(coat,radial,lap,64,22,width=6)
back['uv'][:,1]*=.48
def border(u,v):
    p=coat(u*.034,v)
    return p+unit(radial(p))*(.011+.009*np.sin(np.pi*u))[:,None]
lapel=panel(border,radial,lap,5,22,width=.19)
lapel['uv'][:,1]*=.48
X = np.array([.06, .14, .20, .26, .32, .40, .48, .55, .60, .66, .72]); UP = np.array([.050, .068, .082, .096, .108, .116, .117, .113, .109, .106, .103]); DOWN = np.array([.09, .100, .106, .110, .114, .117, .117, .113, .109, .106, .103]); DEEP = np.array([.10, .112, .119, .123, .126, .128, .126, .121, .115, .109, .103]); MID = np.array([.953, .951, .949, .946, .943, .940, .938, .937, .936, .935, .935])
up_, dn_, dp_, md_ = (Curve(X, q, extrapolate=True) for q in (UP, DOWN, DEEP, MID))
def arm_at(u, x, more=0.): t = TAU * u; c, s = np.cos(t), np.sin(t); return A3(x, md_(x) + np.where(c > 0, up_(x) + more, dn_(x) + more) * c, .021 + (dp_(x) + more) * s)
core = lambda p: p - np.c_[p[:, 0], md_(np.abs(p[:, 0])), np.full(len(p), .021)]; SC_ = 34
def hoop(m, nu, a=.26, b=.34): x = m['v'][:, 0]; k = smooth(a, b, x)[:, None]; m['W'] = mix(m['W'], ring_mean(m['W'], nu), k); return m
def sleeveW(p):return follow(p,KNIT)
def sleeve(u,x):return arm_at(u,x,.004*np.cos(12*TAU*u))
arm=hoop(panel(sleeve,core,sleeveW,32,19,(.105,.63),2.5),33)
def roll(u,t):
    a=TAU*t
    return arm_at(u,.618+.053*np.cos(a),.003+.019*np.sin(a)+.003*np.cos(20*TAU*u))
cuff=hoop(panel(roll,lambda p:p-arm_at(np.arctan2(p[:,2]-.021,p[:,1]-.936)/TAU,.618),sleeveW,40,12,width=2.5),41)
cuff['uv'][:,1]*=.23
def turn(u,t):
    return arm_at(u,.64-.04*t,-.008-.08*t)
wrist=hoop(panel(turn,lambda p:A3(1,0,0),sleeveW,28,3,width=2),29)
knit=[back,*pairs(lapel),*pairs(arm),*pairs(cuff),*pairs(wrist)]
rose=[outer,lining,sash,*pairs(panel(bloom,axis,leg,28,8,(.363,.56)))]
ivory=[shirt,*pairs(collar)]
# Barycentric transfer on the exact grid diagonal, before lifting any thread.
def surface(m,nu,nv,u,v):
    x=np.clip(u*nu,0,nu-1e-6)
    z=np.clip(v*nv,0,nv-1e-6)
    i,j=x.astype(int),z.astype(int)
    a,b=x-i,z-j
    d=np.maximum(a+b-1,0)
    ids=(i+j*(nu+1))[:,None]+[0,1,nu+1,nu+2]
    w=np.c_[1-a-b+d,a-d,b-d,d]
    def pull(k):return np.einsum('ij,ijk->ik',w,m[k][ids])
    return pull('v'),unit(pull('n')),pull('W')
coatGrid=back,64,22
skirtGrid=outer,100,16
sleeveGrid=arm,32,19
def stitch(dest,g,u,v,r,lift=.004,sides=4):
    p,n,w=surface(*g,u,v)
    dest.append(cord_line(p+n*lift,n,r,W=w,sides=sides,flat=.82))
# Rolled returns along both sides and across the lower edge.
t=np.linspace(0,1,65)
for v,r in [(0,.017),(1,.015)]:
    stitch(knit,coatGrid,t,t*0+v,r,0,8)
for u in [0,1]:
    stitch(knit,coatGrid,t*0+u,t,.014,.005,7)
cream,olive,wood,honey=[],[],[],[]
def sprig(g,u,v,scale,lean):
    # Distances along and across the knitting, in rest units.
    du,dv=(.75,.525) if g is sleeveGrid else ((2.45,.393) if g is skirtGrid else (1.76,.48))
    def sew(dst,x,y,r):
        stitch(dst,g,u+scale*(x+lean*y)/du,v+scale*y/dv,r*scale,.006,4)
    t=np.linspace(0,1,4)
    sew(olive,t*0,t*.145,.004)
    for i in range(4):
        sew(olive,(-1)**i*.049*t,.017+i*.026+.039*t,.002+.011*np.sin(np.pi*t))
    for a in np.arange(6)*TAU/6:
        sew(cream,.033*np.sin(a)*t,.145+.033*np.cos(a)*t,.002+.008*np.sin(np.pi*t))
    sew(honey,.019*(t-.5),.145+0*t,.009)
for i in range(12):
    sprig(skirtGrid,(i+.5)/12,.08+.055*(i%2),.78,(-1)**i*.28)
for i,u in enumerate([.086,.164,.31,.407,.5,.593,.69,.836,.914]):
    sprig(coatGrid,u,.094+.064*(i%2),1,(-1)**i*.24)
    if i%2==0:sprig(coatGrid,u,.52,.79,-.12)
for u in [.064,.26,.78]:sprig(sleeveGrid,u,.46,.91,.26)
for dst in [cream,olive,honey]:
    dst.extend(flipx(m) for m in dst[-(18 if dst is cream else 15 if dst is olive else 3):])
# Six turned wooden buttons and three small blouse buttons.
def button(g,u,v,s):
    p,n,w=surface(*g,np.array([u]),np.array([v]))
    N=n[0]; C=p[0]+.012*N
    X=unit(np.cross([0,1,0],N));Y=np.cross(N,X)
    def disc(u,v):
        r=s*np.interp(v,np.arange(6),[.002,.027,.03,.026,.019,.001])
        h=s*np.interp(v,np.arange(6),[-.013,-.012,.004,.012,.012,.008])
        return C+h[:,None]*N+r[:,None]*(np.cos(TAU*u)[:,None]*X+np.sin(TAU*u)[:,None]*Y)
    m=panel(disc,lambda p:p-C,lambda p:np.repeat(w,len(p),0),14,5,(0,5))
    m['c'][-30:,:3]*=.52
    wood.append(m)
    P=C+s*(.011*N+np.linspace(-.011,.011,3)[:,None]*X)
    cream.append(cord_line(P,np.tile(N,(3,1)),s*.003,W=np.repeat(w,3,0)))
for v in [.16,.40,.64]:
    for u in [.025,.975]:button(coatGrid,u,v,1)
    button((shirt,40,14),0,.16+.92*v,.46)
purple=[.235,.116,.242]
pink=[.555,.164,.129]
fibres=[strands(m,n,np.array(c),long=.017,lift=.04,stray=.04) for m,n,c in
        [(outer,950,pink),(back,1170,purple),(arm,460,purple)]]
fibres.append(flipx({**fibres[-1],'uv':np.zeros((len(fibres[-1]['v']),2))}))
pieces=[('Heather',joined(knit)),('Blouse',joined(ivory)),('Rose',joined(rose)),('Petals',joined(cream)),('Leaves',joined(olive)),('Buttons',joined(wood)),('Pollen',joined(honey))]
write(sys.argv[1],[('Cardigan',pieces),('Limb shade',[('Shadow',skin)]),('Loose wool',[('Loose',joined(fibres))])],{
    'Heather':('Knit',purple,tile('stocking',5,5,.30,plies=3),{'doubleSided':True}),
    'Blouse':('Cloth felt',[1,.803,.54],None,{'doubleSided':True}),
    'Rose':('Cloth felt',pink,tile('felt',1,1,.30,256),{'doubleSided':True}),
    'Petals':('Thread',[1,.806,.495],None,{}),
    'Leaves':('Thread',[.46,.409,.116],None,{}),
    'Pollen':('Thread',[1,.46,.085],None,{}),
    'Buttons':('Wood',[.68,.324,.09],None,{}),
    'Shadow':('Cloth felt',pink,None,{}),
    'Loose':('Loose wool',(1,1,1),None,{'doubleSided':True})})
