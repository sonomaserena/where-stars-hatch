"""CH-01 in winter: beanie, scarf and mittens cut to the finished doll, and the quiet movements with the line in their lap.
  python angler_winter.py /tmp/winter.npz          poses everything for angler_winter_check.py
  python angler_winter.py export /tmp/cut.glb      then experiments/resident-rigs/angler_winter.sh packs it for the game
See assets/angler/asset-record.json for what it needs.
Start after finishing. Never refit the doll or label a vertex from colour.
Coordinates in the packed rig's Y-up bind space, metres, +Z forward.
"""
import json
import struct
import subprocess
from pathlib import Path
from math import sin, cos, pi
import numpy as np
import DracoPy
from scipy.spatial.transform import Rotation

folder = Path('assets/residents/light')
source = (folder / 'angler.glb').read_bytes()
size = struct.unpack_from('<I', source, 12)[0]
doc = json.loads(source[20:20+size])
binary = bytearray(source[28+size:])
nodes = doc['nodes']
parts = doc['meshes']
bones = doc['skins'][0]['joints']
assert [nodes[i]['name'] for i in (3,28,29)] == ['Head','Ribbon.L','Ribbon.R']


def accessor(i):
    r = doc['accessors'][i]
    view = doc['bufferViews'][r['bufferView']]
    assert r['componentType'] == 5126 and 'byteStride' not in view
    width = {'MAT4':16, 'VEC3':3, 'VEC4':4, 'SCALAR':1}[r['type']]
    return np.frombuffer(binary, '<f', r['count']*width,
                         view.get('byteOffset',0)+r.get('byteOffset',0)).copy().reshape(-1,width)


def decode(p):
    e = p['extensions']['KHR_draco_mesh_compression']
    v = doc['bufferViews'][e['bufferView']]
    offset = v['byteOffset']
    mesh = DracoPy.decode(bytes(binary[offset:offset+v['byteLength']]))
    attrs = {k:mesh.get_attribute_by_unique_id(i)['data'] for k,i in e['attributes'].items()}
    if 'JOINTS_0' in attrs:
        j,w = attrs['JOINTS_0'],attrs['WEIGHTS_0']
        assert j.max() < len(bones) and np.all(w.sum(1)==255)
        if p['material'] in (0,2,4):
            assert np.all(j[w>0]==3)
    return attrs,mesh.faces


def pose(clip='Sit', frame=-1):
    result = {}
    animation = next(a for a in doc['animations'] if a['name']==clip)
    for c in animation['channels']:
        target = c['target']
        s = animation['samplers'][c['sampler']]
        result[target['node'],target['path']] = accessor(s['output'])[frame]
    return result


inverse = accessor(doc['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
def world(keys):
    transforms = np.zeros((len(nodes),4,4))
    def joint(i,parent):
        n = nodes[i]
        m = np.eye(4)
        m[:3,3] = keys.get((i,'translation'),n.get('translation',[0,0,0]))
        m[:3,:3] = Rotation.from_quat(keys.get((i,'rotation'),n.get('rotation',[0,0,0,1]))).as_matrix()
        transforms[i] = parent @ m
        for child in n.get('children',[]): joint(child,transforms[i])
    joint(0,np.eye(4))
    return transforms


def skin(x, transforms):
    matrices = (transforms[bones] @ inverse)[x['JOINTS_0']]
    mixed = np.einsum('ijkl,ij->ikl', matrices, x['WEIGHTS_0']/255)
    return np.einsum('ijk,ik->ij',mixed[:,:3,:3],x['POSITION']) + mixed[:,:3,3]


def unit(v):
    return v / np.maximum(1e-10,np.linalg.norm(v,axis=-1,keepdims=True))


class Fabric:
    def __init__(self):
        self.rows = []

    def panel(self,grid,repeat=(1,1),reverse=False,rows=None):
        g = np.asarray(grid)
        h,w,_ = g.shape
        i = np.arange(w*h).reshape(h,w)[:-1,:-1].ravel()
        f = np.vstack([np.c_[i,i+1,i+w],np.c_[i+1,i+w+1,i+w]])
        uv = np.indices((h,w))[::-1].reshape(2,-1).T / [w-1,h-1]*repeat
        if rows is not None: uv[:,1] = np.repeat(rows,w)
        self.rows.append((g.reshape(-1,3),f[:,::-1] if reverse else f,uv))

    def cord(self,path,r,n=8,swell=0,cap=False):
        p = np.array(path)
        t = unit(np.gradient(p,axis=0))
        side = np.eye(3)[np.argmin(abs(t[0]))]
        grid = []
        for i,(center,d) in enumerate(zip(p,t)):
            side = unit(side-d*side.dot(d))
            across = np.cross(d,side)
            k = r+swell*(-1)**i
            grid.append([center + k*(side*cos(a)+across*sin(a)) for a in np.linspace(0,2*pi,n+1)])
        if cap: grid = [np.tile(p[0],(n+1,1))]+grid+[np.tile(p[-1]+t[-1]*r*.6,(n+1,1))]
        self.panel(grid,(.5,len(path)/10))

    def finish(self,joint):
        verts,faces,uv = zip(*self.rows)
        v = np.vstack(verts)
        f = np.vstack([t+s for t,s in zip(faces,np.cumsum([0]+list(map(len,verts))))])
        a,b,c = v[f].transpose(1,0,2)
        _,index = np.unique(v.round(6),axis=0,return_inverse=True)
        normals = np.zeros_like(v)
        np.add.at(normals,index.reshape(-1)[f],np.cross(b-a,c-a)[:,None])
        return dict(POSITION=v,NORMAL=unit(normals[index.reshape(-1)]),TEXCOORD_0=np.vstack(uv),
                    JOINTS_0=np.tile([joint,0,0,0],(len(v),1)),
                    WEIGHTS_0=np.tile([255,0,0,0],(len(v),1))), f


STITCH, ROW = .0465, .034        # one knitted column and one row, in metres
def bonnet():
    # The straw/curl seam slopes from 1.67 at the forehead to 1.206 at the nape.
    # Turn the lower edge in under the curls. No scalp repair needed under the crown.
    cap,trim = Fabric(),Fabric()
    def point(a,y,r):
        return [r*sin(a), y, r*cos(a)]
    def ring(a,i):
        c = cos(a)
        base = 1.372+.206*c+.015*c*c
        radius = .451-.026*c-.019*c*c
        pleat = .005*cos(32*a)
        profile = [(.032,-.14),(.003,-.049),(.000,-.014),(.012,.006),
                   (.035,.010),(.112,.009),(.134,.001),(.14,-.021),(.134,-.029)]
        if i<len(profile):
            h,r = profile[i]
            return point(a,base+h,radius+r+pleat)
        t = (i-len(profile)+1)/14*pi/2
        r = (radius-.025+.008*cos(12*a)+.003*cos(32*a))*cos(t)
        y = base+.126+(1.897-base-.126)*sin(t)
        return [r*sin(a),y,r*cos(a)-.056*sin(t)]
    g = np.array([[ring(a,i) for a in np.linspace(-pi,pi,193)] for i in range(23)])
    up = np.r_[0,np.cumsum(np.linalg.norm(np.diff(g,axis=0),axis=2).mean(1))]
    cap.panel(g,(16,1),rows=up/(4*ROW))
    for side in (-1,1):
        def flap(u,t):
            a = side*(1.51+u*(.425-.09*t**4))
            y = (1-t)*(1.412+.20*cos(a))+t*(1.096+.112*u*u)
            r = .443+.009*(1-u*u)-.058*t**3
            return point(a,y,r)
        g = [[flap(u,t) for u in np.linspace(-1,1,21)] for t in np.linspace(0,1,12)]
        cap.panel(g,(2,2.2),side>0)
        edge = [row[0] for row in g[:-1]]+g[-1]+[row[-1] for row in g[-2::-1]]
        # braid: a cord that swells once for every crossing
        trim.cord(resample(edge,64),.0155,swell=.0025)
        # The tie leaves the tip and falls back and out, behind the shoulder. Forward of the tip the raised
        # sleeve comes up to meet it on a turn; behind, the same height has 70 to 90 mm clear.
        tie = [point(side*(1.51+.47*sin(t*pi/2)),1.108-.108*t**1.5,.386+.082*sin(t*pi/2)) for t in np.linspace(0,1,15)]
        cap.cord(tie,.0115,swell=.002)
        cap.cord([tie[-1],point(side*1.982,.990,.469),point(side*1.984,.980,.470)],.0165,cap=True)
    def bobble(a,t):
        r = .100+.007*sin(13*a+3*t)*cos(7*t)+.005*cos(17*t)
        return [r*cos(t)*sin(a),1.957+r*sin(t),r*cos(t)*cos(a)-.067]
    cap.panel([[bobble(a,t) for a in np.linspace(0,2*pi,49)] for t in np.linspace(-pi/2,pi/2,25)],(4,2))
    return cap.finish(3),trim.finish(3)


def resample(path,n):
    p = np.array(path,float); d = np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    return np.stack([np.interp(np.linspace(0,d[-1],n),d,p[:,k]) for k in range(3)],1)


def surfaces():
    return {p['material']:decode(p) for mesh in parts[:3] for p in mesh['primitives']}


def muffler(body):
    """Two soft rolls round the collar and one fringed end on the chest. All on the Spine bone, like the collar under it."""
    wool = Fabric()
    under = np.vstack([body[m][0]['POSITION'] for m in (5,7)]+[body[3][0]['POSITION']])
    under = under[np.abs(under[:,0])<.25]          # the collar, not the sleeves
    a_ = np.arctan2(under[:,0],under[:,2]-.03); r_ = np.hypot(under[:,0],under[:,2]-.03)
    turns = np.linspace(-pi,pi,97)
    def roll(height,out,thick,tall):
        y = height(turns); r = []
        for a,h in zip(turns,y):
            near = (np.abs(np.angle(np.exp(1j*(a_-a))))<.13)&(np.abs(under[:,1]-h)<tall*.7)
            r.append(r_[near].max())
        q = np.exp(-np.arange(-7,8)**2/18.); r = np.convolve(np.r_[r[-8:-1],r,r[1:8]],q/q.sum(),'valid'); r = np.maximum(r,.15)+out
        grid = []
        for b in np.linspace(0,2*pi,17):
            k = 1+.035*np.cos(6*b)
            grid.append(np.c_[(r+thick*k*cos(b))*np.sin(turns),y+tall*k*sin(b),(r+thick*k*cos(b))*np.cos(turns)+.03])
        wool.panel(grid,(9,1.5))
    s2 = lambda a: np.sin(a)**2
    roll(lambda a: 1.018+.040*s2(a)+.014*(1-np.cos(a)),.026,.036,.039)
    roll(lambda a: 1.062+.030*s2(a)+.014*(1-np.cos(a))+.014*np.sin(a),.028,.034,.033)
    # the end: out from under the crossing on their right, down over the open coat
    front = np.vstack([body[m][0]['POSITION'] for m in (5,7,8)])
    def fall(x,y):
        q = front[(np.abs(front[:,0]-x)<.03)&(np.abs(front[:,1]-y)<.03)&(front[:,2]>0)]
        return q[:,2].max()
    ys = np.linspace(1.045,.880,13); mid = -.066-.012*np.linspace(0,1,13)
    lie = np.array([max(fall(m+dx,y) for dx in (-.05,-.025,0,.025,.05)) for m,y in zip(mid,ys)])
    lie = np.convolve(np.r_[lie[0],lie[0],lie,lie[-1],lie[-1]],np.ones(5)/5,'valid')
    lie = np.maximum(lie,np.convolve(np.r_[lie[0],lie,lie[-1]],np.ones(3)/3,'valid'))+.026
    half = .060+.010*np.linspace(0,1,13); ring = np.linspace(0,2*pi,21)
    grid = [[[m+w*np.sign(cos(b))*abs(cos(b))**.55,y,z+.017*np.sign(sin(b))*abs(sin(b))**.8+.0028*cos(4*pi*cos(b))*(sin(b)>0)] for b in ring] for m,w,y,z in zip(mid,half,ys,lie)]
    wool.panel(grid,(1.5,1.6),True)
    wool.panel([grid[-1],np.tile(np.mean(grid[-1],0),(21,1))],(.2,.1),True)
    for k in np.linspace(-1,1,7):
        x = mid[-1]+.060*k
        wool.cord([[x,ys[-1]+.008,lie[-1]],[x+.002*k,ys[-1]-.012,lie[-1]+.002],[x+.004*k,ys[-1]-.032,lie[-1]-.001],[x+.006*k,ys[-1]-.050,lie[-1]-.003]],.0082,cap=True)
    return wool.finish(2)


def mittens(body):
    """Their own hands a little fatter, with the finger creases knitted over. The same points, so the same bones: no new grip to learn."""
    x,f = body[3]; p,n = x['POSITION'],x['NORMAL']/np.maximum(1e-9,np.linalg.norm(x['NORMAL'],axis=1,keepdims=True))
    dominant = x['JOINTS_0'][np.arange(len(p)),x['WEIGHTS_0'].argmax(1)]
    f = f[(np.abs(p[f][:,:,0])>.5).all(1)]
    _,first,back = np.unique(p.round(5),axis=0,return_index=True,return_inverse=True); back = back.reshape(-1); g = back[f]
    g = g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
    P = p[first].astype(float); N = np.zeros_like(P); np.add.at(N,back,n); N = unit(N)
    use = np.zeros(len(P),bool); use[g] = True
    edge = np.vstack([g[:,[0,1]],g[:,[1,2]],g[:,[2,0]]]); edge = np.vstack([edge,edge[:,::-1]])
    count = np.maximum(1,np.bincount(edge[:,0],minlength=len(P)))[:,None]
    def even(q,k):
        for _ in range(k):
            m = np.zeros_like(q); np.add.at(m,edge[:,0],q[edge[:,1]]); q = np.where(use[:,None],q*.4+m/count*.6,q)
        return q
    N = unit(even(N,4)); Q = P+N*.015; Q = even(Q,2)
    # smoothing shrinks: anywhere it came nearer than 9 mm to the hand goes back out
    for _ in range(3):
        short = .0105-((Q-P)*N).sum(1); Q += N*np.maximum(0,short)[:,None]; Q = even(Q,1)
    short = .009-((Q-P)*N).sum(1); Q += N*np.maximum(0,short)[:,None]
    j,w = x['JOINTS_0'][first],x['WEIGHTS_0'][first]
    thumb = (np.where(np.isin(j,[bones.index(18),bones.index(19)]),w,0).sum(1)>127)
    out = dict(POSITION=[],UV=[],J=[],W=[],F=[]); at = 0
    for side in (1,-1):
        for isthumb in (False,True):
            t = g[(np.sign(Q[g[:,0],0])==side)&((thumb[g].sum(1)>=2)==isthumb)]; q = Q[t]
            if isthumb: c = q.reshape(-1,3).mean(0); d = unit(np.linalg.svd(q.reshape(-1,3)-c)[2][0]); size = 1.
            else: c = np.array([side*.72,.935,.10]); d = np.array([side*1.,0,0]); size = 2.
            e1 = unit(np.cross(d,[0,1,.2])); e2 = np.cross(d,e1); r = q-c
            u = np.arctan2(r@e1,r@e2)/(2*pi); u = np.where(u-u[:,:1]>.5,u-1,np.where(u-u[:,:1]<-.5,u+1,u))*size
            out['POSITION'].append(q.reshape(-1,3)); out['UV'].append(np.c_[u.ravel(),(r@d).ravel()/(4*ROW*.8)])
            out['J'].append(j[t.ravel()]); out['W'].append(w[t.ravel()]); out['F'].append(np.arange(t.size).reshape(-1,3)+at); at += t.size
    v = np.vstack(out['POSITION']); uv = np.vstack(out['UV']); J = np.vstack(out['J']); W = np.vstack(out['W']); F = np.vstack(out['F'])
    key,keep,inv = np.unique(np.c_[v.round(5),uv.round(4)],axis=0,return_index=True,return_inverse=True); F = inv.reshape(-1)[F]
    v,uv,J,W = v[keep],uv[keep],J[keep],W[keep]
    hands = smooth_normals(v,F); mesh = dict(POSITION=v,NORMAL=hands,TEXCOORD_0=uv,JOINTS_0=J,WEIGHTS_0=W),F
    # the ribbed wrist: a soft band just outside the sleeve, on the Hand bone with the wrist under it
    made = [mesh]
    for side,bone in ((1,6),(-1,9)):
        band = Fabric(); near = Q[use&(np.sign(Q[:,0])==side)&(np.abs(np.abs(Q[:,0])-.700)<.016)]
        cy,cz = (near[:,1].min()+near[:,1].max())/2,(near[:,2].min()+near[:,2].max())/2; ry,rz = np.ptp(near[:,1])/2,np.ptp(near[:,2])/2
        rows = [(.668,-.012),(.668,.001),(.674,.007),(.690,.009),(.702,.007),(.709,.000),(.709,-.012)]
        grid = [[[side*X,cy+(ry+o+.0022*cos(24*a))*cos(a),cz+(rz+o+.0022*cos(24*a))*sin(a)] for a in np.linspace(0,2*pi,97)] for X,o in rows]
        band.panel(grid,(3,.5),side<0); made.append(band.finish(bones.index(bone)))
    return merge(made)


def smooth_normals(v,f):
    a,b,c = v[f].transpose(1,0,2); _,index = np.unique(v.round(5),axis=0,return_inverse=True); index = index.reshape(-1)
    n = np.zeros_like(v); np.add.at(n,index[f],np.cross(b-a,c-a)[:,None]); return unit(n[index])


def merge(list_):
    at = np.cumsum([0]+[len(m['POSITION']) for m,_ in list_])
    return {k:np.vstack([m[k] for m,_ in list_]) for k in list_[0][0]},np.vstack([f+o for (_,f),o in zip(list_,at)])


# Reuse the Angler's IK and finger/thumbnail turns without running fit or colour.
import rig
from move import Mover
class Lap(Mover):
    def __init__(self):
        self.r = rig.Rig(json.loads(Path(__file__).with_name('angler.json').read_text()))
        assert np.allclose(self.r.IB,inverse,atol=1e-6)

    def arrange(self,right,left,nod):
        k = pose()
        T = {nodes[i]['name']:Rotation.from_quat(q) for (i,p),q in k.items() if p=='rotation'}
        for side,(x,y,z,grip) in zip(('.R','.L'),(right,left)):
            s = 1 if side=='.L' else -1
            bend,miss = self.reach(T,k[0,'translation'],side,(s*x,y,z),
                                   palm=(-.45*s,-1,.06),local=(.785,.938,.106),grip=grip)
            assert miss < .005, (bend,miss)
        for i in (4,5,6,7,8,9,16,17,18,19):
            k[i,'rotation'] = T[nodes[i]['name']].as_quat()
        k[3,'rotation'] = (T['Head']*Rotation.from_euler('x',nod,degrees=True)).as_quat()
        return k


rest = (.152,.617,.299,.36)
guide = (.138,.620,.294,.52)
# seconds, right hand, left hand (out, up, forward, grip), nod, look toward their left
beats = [
    (0,rest,rest,3,0),
    (1.2,rest,rest,3,0),
    (2.1,(.126,.618,.302,.62),guide,9,-3),          # gather
    (3.3,(.118,.690,.305,.66),guide,8,-4),          # guide: the strand comes up with the right hand
    (4.6,(.158,.768,.302,.65),(.126,.630,.296,.55),6,-5),
    (5.2,(.158,.768,.302,.65),(.126,.630,.296,.55),6,-5),
    (6.6,(.130,.618,.302,.5),guide,9,-2),          # lay down
    (7.4,rest,rest,5,0),
    (8.8,rest,rest,-16,7),          # look up
    (10.2,rest,rest,-16,8),
    (11.6,rest,rest,3,0),
    (12,rest,rest,3,0)
]
FPS = 12


def slerp(a,b,t):
    """Between two sets of keys, every bone at once."""
    keys = sorted(a); flat = [k for k in keys if k[1]=='rotation']; out = {}
    qa,qb = (np.array([m[k] for k in flat],float) for m in (a,b)); qb = np.where((qa*qb).sum(1,keepdims=True)<0,-qb,qb)
    d = np.clip((qa*qb).sum(1),-1,1); o = np.arccos(d); so = np.maximum(np.sin(o),1e-9)
    near = o<1e-4; x = np.where(near,1-t,np.sin((1-t)*o)/so); y = np.where(near,t,np.sin(t*o)/so); q = unit(qa*x[:,None]+qb*y[:,None])
    out = dict(zip(flat,q)); out.update({k:np.asarray(a[k],float)*(1-t)+np.asarray(b[k],float)*t for k in keys if k[1]!='rotation'}); return out


def clips():
    """Lap: the whole quiet round, a loop. LapRest: its first moment, held, for talk, company and Reduced Motion.
    LapRoom: the accepted shuffle along the bench, with the right hand staying on the line instead of on a rod."""
    lap = Lap(); held = []
    for _,right,left,nod,look in beats:
        k = lap.arrange(right,left,nod); k[3,'rotation'] = (Rotation.from_quat(k[3,'rotation'])*Rotation.from_euler('y',look,degrees=True)).as_quat(); held.append(k)
    times = [b[0] for b in beats]; ease = lambda t: t*t*(3-2*t); frames = []
    for t in np.arange(0,times[-1]+1e-6,1/FPS):
        i = min(np.searchsorted(times,t,'right')-1,len(times)-2); frames.append(slerp(held[i],held[i+1],ease((t-times[i])/(times[i+1]-times[i]))))
    made = {'Lap':(np.arange(len(frames))/FPS,frames),'LapRest':(np.array([0,1.]),[held[0]]*2)}
    animation = next(a for a in doc['animations'] if a['name']=='MakeRoom'); tracks = {}
    for c in animation['channels']:
        q = animation['samplers'][c['sampler']]; tracks[c['target']['node'],c['target']['path']] = accessor(q['input']).ravel(),accessor(q['output'])
    end = max(t[-1] for t,_ in tracks.values()); frames = []; still = world(held[0])[1]; hand = still[:3,:3].T@(np.array([-rest[0],*rest[1:3]])-still[:3,3]); stamps = np.linspace(0,end,round(end*FPS)+1)
    for t in stamps:
        k = {}
        for key,(x,y) in tracks.items():
            i = int(np.clip(np.searchsorted(x,t,'right')-1,0,max(0,len(x)-2)))
            if len(x)==1: k[key] = y[0]; continue
            u = np.clip((t-x[i])/(x[i+1]-x[i]),0,1); q = y[i+1] if key[1]!='rotation' or y[i]@y[i+1]>=0 else -y[i+1]; v = y[i]*(1-u)+q*u; k[key] = unit(v) if key[1]=='rotation' else v
        W = world(k)[1]; T = {nodes[i]['name']:Rotation.from_quat(q) for (i,path),q in k.items() if path=='rotation'}
        bend,miss = lap.reach(T,k[0,'translation'],'.R',W[:3,:3]@(hand+[-.008,.058,.040])+W[:3,3],palm=(.45,-1,.06),local=(.785,.938,.106),grip=rest[3]); assert miss<.005,(t,miss)
        for i in (7,8,9,17,19): k[i,'rotation'] = T[nodes[i]['name']].as_quat()
        if t<.85:          # the left mitten starts from the line too, and goes from there to the plank
            arm = (4,5,6,16,18); u = t/.85; u = u*u*(3-2*u); near = slerp({(i,'rotation'):held[0][i,'rotation'] for i in arm},{(i,'rotation'):k[i,'rotation'] for i in arm},u); k.update(near)
            P = Rotation.from_matrix(world(k)[2][:3,:3]); out = Rotation.from_euler('yz',[22*sin(pi*u),12*sin(pi*u)],degrees=True)          # out round the front of the coat, not through it
            k[4,'rotation'] = (P.inv()*out*P*Rotation.from_quat(k[4,'rotation'])).as_quat()
        frames.append(k)
    made['LapRoom'] = stamps,frames
    # Look Closer's wave, with the raised arm held further out so the sleeve stays off the flap
    wave = next(a for a in doc['animations'] if a['name']=='Greeting'); q = {(c['target']['node'],c['target']['path']):wave['samplers'][c['sampler']] for c in wave['channels']}
    at = accessor(q[4,'rotation']['input']).ravel(); end = at[-1]; frames = []
    for i,t in enumerate(at):
        k = pose('Greeting',i) if all(len(accessor(x['output']))==len(at) for x in q.values()) else {key:accessor(x['output'])[int(np.argmin(abs(accessor(x['input']).ravel()-t)))] for key,x in q.items()}
        W = world(k)
        for side,(up,fore) in {1:(4,5),-1:(7,8)}.items():
            high = np.clip((W[fore][1,3]-.80)/.16,0,1); high = high*high*(3-2*high)
            if high>0:
                P = Rotation.from_matrix(W[2][:3,:3]); k[up,'rotation'] = (P.inv()*Rotation.from_euler('z',-side*WAVE*high,degrees=True)*P*Rotation.from_quat(k[up,'rotation'])).as_quat()
        frames.append(k)
    made['Wave'] = at,frames
    return made


WAVE = 29


def holds(w):
    """Where the game's line is held, from the posed bones."""
    out = {}; still = world({})
    for s in 'LR':
        i = next(k for k,n in enumerate(nodes) if n['name']==HOLDS['pinch'][s]['bone']); hold = HOLDS['pinch'][s]['p']
        out[s] = (w[i]@inverse[bones.index(i)]@np.r_[hold,1])[:3].tolist()
    return dict(out,pelvis=(w[1][:3,3]-HOLDS['pelvis']).round(6).tolist())
LINES = Path(__file__).with_name('angler_line.mjs')
HOLDS = json.loads(subprocess.run(['node',LINES,'holds'],check=True,capture_output=True,text=True).stdout)


def yawed(keys,yaw):
    h = dict(keys); h[3,'rotation'] = (Rotation.from_quat(keys[3,'rotation'])*Rotation.from_euler('y',yaw,degrees=True)).as_quat(); return h


def moments(made):
    """What has to clear: the accepted Sit, every beat and the ways between, changes of mind halfway, and the shuffle; each with the head turned."""
    seated = pose(); out = {'Sit':seated}; rest_ = made['LapRest'][1][0]; lap = made['Lap'][1]
    for t in np.arange(0,12,.5): out[f'Lap {t:.1f}'] = lap[round(t*FPS)]
    for t in (2.5,4,5,6,9.5): out[f'stopped {t:.1f}'] = slerp(lap[round(t*FPS)],rest_,.5)
    at,room = made['LapRoom']
    for t in np.arange(0,at[-1],.4): out[f'LapRoom {t:.1f}'] = room[int(np.argmin(abs(at-t)))]
    for i in (0,12,24): out[f'Idle {i}'] = pose('Idle',i)
    at,wave = made['Wave']
    for i in np.linspace(0,len(at)-1,9).astype(int): out[f'Wave {i}'] = wave[i]
    return out


def checkpoint(path):
    """Store posed triangles for Blender: the winter pieces and what they must stay out of."""
    original = surfaces(); hat,edging = bonnet(); made = clips()
    lower = original[3][0]
    neck = np.abs(lower['POSITION'][:,0]) < .5
    assert np.all(lower['JOINTS_0'][neck][lower['WEIGHTS_0'][neck]>0] == 3)
    threads,stitched = original[8]; on = threads['JOINTS_0'][np.arange(len(threads['POSITION'])),threads['WEIGHTS_0'].argmax(1)]
    stitched = stitched[~np.isin(on[stitched],[5,8]).any(1)]          # a sleeve's own stitches go where the sleeve goes
    pieces = dict(coat=original[7],jumper=original[5],shoes=(threads,stitched),face=original[0],curls=original[2],nape=original[4],
                  cap=hat,trim=edging,scarf=muffler(original),mittens=mittens(original))
    arrays = {name:f for name,(_,f) in pieces.items()}
    seated = world(pose()); held = {}
    for name,keys in moments(made).items():
        for yaw in ((0,) if name.split()[0] in ('LapRoom','Idle','Wave') else (0,20,40,-20,-40)):
            w = world(yawed(keys,yaw))
            if name.split()[0] in ('Sit','Lap','stopped'):
                # seat, both feet and the bones that push the trousers up from the bench never move
                assert np.allclose(w[[1,10,11,12,13,14,15,30,31,32]],seated[[1,10,11,12,13,14,15,30,31,32]],atol=2e-6),name
            for part,(x,_) in pieces.items():
                arrays[f'{name}.{yaw}.{part}'] = skin(x,w).astype('f')
            if name.split()[0] in ('Lap','stopped','LapRoom'): held[f'{name}.{yaw}'] = holds(w)
    drawn = json.loads(subprocess.run(['node',LINES],input=json.dumps(list(held.values())),check=True,capture_output=True,text=True).stdout)
    arrays['line'] = np.array(drawn['faces']).reshape(-1,3)
    for name,p in zip(held,drawn['points']): arrays[name+'.line'] = np.array(p,'f').reshape(-1,3)
    np.savez(path,**arrays)


# ---------- the file
linear = lambda *c: [((x/255+.055)/1.055)**2.4 for x in c]
SAGE,TEAL,CREAM = linear(126,146,112),linear(88,132,126),linear(232,208,166)
rng = np.random.default_rng(214)


def knitted(heather):
    """One repeating square, four stitches by four rows: colour, relief and shade. The wardrobe's own stitch and fibres, with the stitch
    itself in the relief as well, because a hat of modelled stitches would weigh more than its wearer."""
    from PIL import Image
    S = 512; Y,X = np.mgrid[0:S,0:S]; u,v = (X+.5)/S*4,(1-(Y+.5)/S)*4
    h,_,a,along = cloth.stocking(u,v); leg = cloth.stocking(np.mod(u,4),np.mod(v,4))[1]
    right = np.mod(u,1)>.5; lie = np.where(right,cloth.hairs(S,5200,S*.05,8,slant=-1.18),cloth.hairs(S,5200,S*.05,9,slant=np.pi+1.18))
    ply = np.cos((a*3+along*2.1)*np.pi); strand = cloth.noise(S,1.4,4,3)*.5+cloth.noise(S,3,3,4)*.3
    col = (.80+.05*strand+.14*lie+.05*ply)*(.58+.42*cloth.smooth(0,.62,h)); col = np.repeat(col[:,:,None],3,2)
    drift = cloth.noise(S,16,22,11); fleck = cloth.hairs(S,500,S*.05,12)[:,:,None]
    col = col*(1+heather*(drift[:,:,None]*np.array([.16,.01,-.13])+(fleck>.3)*np.array([.10,.02,-.12])))
    high = h*.0095+(strand*.16+lie*.38+ply*.40)*.0016; step = 4*STITCH/S
    gx = (np.roll(high,-1,1)-np.roll(high,1,1))/(2*step); gy = (np.roll(high,-1,0)-np.roll(high,1,0))/(2*step)
    n = np.dstack([-gx,gy,np.ones((S,S))]); n[:,:,:2] = np.clip(n[:,:,:2],-1.1,1.1); n = unit(n)
    pic = lambda q: Image.fromarray(np.uint8(np.round(np.clip(q,0,1)*255))); ao = np.repeat((.30+.70*cloth.smooth(.04,.74,h))[:,:,None],3,2)
    return pic(col),pic(n*.5+.5),pic(ao).resize((S//2,S//2),3)


def wisps(mesh,count,colour,long=.034,wide=.0012):
    """Loose wool on the knitting, as on everything else they wear. Five points to a fibre, on the bones of the spot it grows from."""
    x,f = mesh; p,n = x['POSITION'],x['NORMAL']; a,b,c = p[f].transpose(1,0,2); area = np.linalg.norm(np.cross(b-a,c-a),axis=1)
    t = f[rng.choice(len(f),count,p=area/area.sum())]; q = rng.random((count,2)); q = np.where(q.sum(1,keepdims=True)>1,1-q,q); q = np.c_[1-q.sum(1),q]
    at = np.einsum('ij,ijk->ik',q,p[t]); up = unit(np.einsum('ij,ijk->ik',q,n[t])); near = t[np.arange(count),q.argmax(1)]
    d = rng.normal(size=(count,3)); d = unit(d-up*(d*up).sum(1,keepdims=True)); s = np.cross(up,d); L = long*rng.uniform(.6,1.45,count)[:,None]; stray = rng.random(count)<.14
    lift = np.where(stray,rng.uniform(.35,.9,count),.1*rng.uniform(.3,1.6,count))[:,None]; bend = (rng.uniform(-1,1,count)*np.where(stray,2.2,.9))[:,None]
    spot = lambda k: at+up*.0014+d*L*k+up*L*lift*np.sin(k*2.2)+s*L*bend*k*k*.5; w = s*wide*rng.uniform(.6,1.3,count)[:,None]/2
    v = np.stack([spot(0)-w,spot(0)+w,spot(.55)-w*.8,spot(.55)+w*.8,spot(1.)],1).reshape(-1,3); k = np.arange(count)[:,None]*5
    tint = np.clip(np.array(colour)*rng.uniform(1.0,1.55,(count,1)),0,1)
    faces = np.stack([k+[0,1,2],k+[1,3,2],k+[2,3,4]],1).reshape(-1,3)
    return dict(POSITION=v,NORMAL=np.repeat(up,5,0),COLOR_0=np.repeat(np.c_[tint,np.ones(count)],5,0),JOINTS_0=np.repeat(x['JOINTS_0'][near],5,0),WEIGHTS_0=np.repeat(x['WEIGHTS_0'][near],5,0)),faces


def old_wool(body):
    """The loose wool they already have, without what lay on the straw, its ribbon, or curls the beanie now covers."""
    x,f = body[9]; p = x['POSITION']; _,same = np.unique(p.round(6),axis=0,return_inverse=True); same = same.reshape(-1)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    g = same[f]; n = same.max()+1; _,piece = connected_components(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(n,n)),directed=False); piece = piece[same]
    count = np.bincount(piece); middle = np.stack([np.bincount(piece,p[:,k])/np.maximum(1,count) for k in range(3)],1)
    from scipy.spatial import cKDTree
    spots = np.vstack([body[m][0]['POSITION'] for m in range(9)]); cloth_of = np.concatenate([np.full(len(body[m][0]['POSITION']),m) for m in range(9)])
    of = cloth_of[cKDTree(spots).query(middle)[1]]; c = np.cos(np.arctan2(middle[:,0],middle[:,2]))
    keep = ~np.isin(of,[1,6])&~((of==3)&(np.abs(middle[:,0])>.5))&~((middle[:,1]>1.372+.206*c+.015*c*c-.02)&np.isin(of,[0,2]))
    f = f[keep[piece[f[:,0]]]]; used,f = np.unique(f,return_inverse=True); f = f.reshape(-1,3)
    color = x['COLOR_0']; color = color/255. if color.max()>1.5 else color; color = color if color.shape[1]==4 else np.c_[color,np.ones(len(color))]
    return dict(POSITION=p[used],NORMAL=x['NORMAL'][used],COLOR_0=color[used],JOINTS_0=x['JOINTS_0'][used],WEIGHTS_0=x['WEIGHTS_0'][used]),f


def export(path):
    """The winter things alone, on a copy of the bones they already have, with the three movements. angler.glb is only read."""
    global cloth
    import io, sys
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'player-outfits')); import cloth
    body = {p['material']:decode(p) for mesh in parts[:3] for p in mesh['primitives']}; hat,edging = bonnet(); scarf,mitts = muffler(body),mittens(body); made = clips()
    grown = [old_wool(body),wisps(hat,1500,SAGE),wisps(edging,220,CREAM),wisps(scarf,620,TEAL),wisps(mitts,420,TEAL)]
    soft = merge(grown); blob,views,acc,images = bytearray(),[],[],[]
    def view(b,target=None):
        blob.extend(b'\0'*(-len(blob)%4)); views.append({'buffer':0,'byteOffset':len(blob),'byteLength':len(b),**({'target':target} if target else {})}); blob.extend(b); return len(views)-1
    def put(a,kind,comp,target=None,norm=False,box=False):
        a = np.ascontiguousarray(a); acc.append({'bufferView':view(a.tobytes(),target),'componentType':comp,'count':len(a),'type':kind,**({'normalized':True} if norm else {}),**({'min':np.atleast_1d(a.min(0)).tolist(),'max':np.atleast_1d(a.max(0)).tolist()} if box else {})}); return len(acc)-1
    def picture(im,name): b = io.BytesIO(); im.save(b,'PNG'); images.append({'name':name,'mimeType':'image/png','bufferView':view(b.getvalue())}); return len(images)-1
    colour,relief,shade = knitted(1.); plain = knitted(.35)[0]; pic = [picture(*q) for q in ((colour,'Heather'),(plain,'Wool'),(relief,'Stitches'),(shade,'Shade'))]
    def yarn(name,dye,k): return {'name':name,'pbrMetallicRoughness':{'baseColorFactor':[*map(float,dye),1.],'metallicFactor':0,'baseColorTexture':{'index':pic[k]}},'normalTexture':{'index':pic[2]},'occlusionTexture':{'index':pic[3]}}
    mats = [yarn('Knit',SAGE,0),yarn('Ribbing',TEAL,1),yarn('Hair yarn',CREAM,1),{'name':'Loose wool','doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0}}]
    meshes = []
    for name,mat,(x,f) in (('Beanie',0,hat),('Braid',2,edging),('Scarf',1,scarf),('Mittens',1,mitts),('Winter wool',3,soft)):
        a = {'POSITION':put(x['POSITION'].astype('<f4'),'VEC3',5126,34962,box=True),'NORMAL':put(unit(x['NORMAL']).astype('<f4'),'VEC3',5126,34962)}
        if 'TEXCOORD_0' in x: a['TEXCOORD_0'] = put(np.c_[x['TEXCOORD_0'][:,0],1-x['TEXCOORD_0'][:,1]].astype('<f4'),'VEC2',5126,34962)
        if 'COLOR_0' in x: a['COLOR_0'] = put(np.round(np.clip(x['COLOR_0'],0,1)*255).astype('u1'),'VEC4',5121,34962,True)
        w = x['WEIGHTS_0'].astype('u1'); assert np.all(w.astype(int).sum(1)==255); j = np.where(w>0,x['JOINTS_0'],0).astype('u1')
        a['JOINTS_0'] = put(j,'VEC4',5121,34962); a['WEIGHTS_0'] = put(w,'VEC4',5121,34962,True)
        meshes.append({'name':name,'primitives':[{'attributes':a,'indices':put(f.astype('<u4').ravel(),'SCALAR',5125,34963),'material':mat}]})
    # the same bones in the same order, under the same names, so the movements find them
    order = {n:i for i,n in enumerate(bones)}; out = [{k:v for k,v in nodes[i].items() if k in ('name','translation','rotation','scale')} for i in bones]
    for i,n in zip(bones,out):
        below = [order[c] for c in nodes[i].get('children',[]) if c in order]
        if below: n['children'] = below
    for k,m in enumerate(meshes): out.append({'name':m['name'],'mesh':k,'skin':0})
    top = nodes[next(i for i,n in enumerate(nodes) if 0 in n.get('children',[]))]; assert not set(top)&{'translation','rotation','scale','matrix'}
    out.append({'name':top['name'],'children':[0,*range(len(bones),len(out))]}); animations = []
    for name,(t,frames) in made.items():
        A = {'name':name,'samplers':[],'channels':[]}; when = put(np.asarray(t,'<f4'),'SCALAR',5126,box=True); still = put(np.array([t[0],t[-1]],'<f4'),'SCALAR',5126,box=True)
        for key in sorted(frames[0]):
            q = np.array([fr[key] for fr in frames],float)
            if key[1]=='rotation':
                for i in range(1,len(q)):
                    if q[i]@q[i-1]<0: q[i] = -q[i]
            held = np.ptp(q,axis=0).max()<1e-6
            A['samplers'].append({'input':still if held else when,'output':put((q[[0,-1]] if held else q).astype('<f4'),'VEC4' if key[1]=='rotation' else 'VEC3',5126),'interpolation':'LINEAR'})
            A['channels'].append({'sampler':len(A['samplers'])-1,'target':{'node':order[key[0]],'path':key[1]}})
        animations.append(A)
    G = {'asset':{'version':'2.0','generator':'experiments/resident-rigs/angler_winter.py'},'scene':0,'scenes':[{'nodes':[len(out)-1]}],'nodes':out,'meshes':meshes,
         'skins':[{'joints':list(range(len(bones))),'inverseBindMatrices':put(accessor(doc['skins'][0]['inverseBindMatrices']).astype('<f4'),'MAT4',5126),'skeleton':0}],
         'materials':mats,'images':images,'textures':[{'source':i,'sampler':0} for i in range(len(images))],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],
         'animations':animations,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':0}]}
    blob.extend(b'\0'*(-len(blob)%4)); G['buffers'][0]['byteLength'] = len(blob); js = json.dumps(G,separators=(',',':')).encode(); js += b' '*(-len(js)%4)
    Path(path).write_bytes(struct.pack('<III',0x46546C67,2,28+len(js)+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob)
    print(path,{m['name']:acc[m['primitives'][0]['indices']]['count']//3 for m in meshes},'triangles,',{n:round(float(t[-1]),2) for n,(t,_) in made.items()},'seconds')


if __name__ == '__main__':
    import sys
    if sys.argv[1]=='export': export(sys.argv[2])
    else: checkpoint(sys.argv[1])
