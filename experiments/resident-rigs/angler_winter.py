"""CH-01 winter fit study. See assets/angler/asset-record.json for the reproduction.
Start after finishing. Never refit the doll or label a vertex from colour.
Coordinates in the packed rig's Y-up bind space, metres, +Z forward.
"""
import json
import struct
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

    def panel(self,grid,repeat=(1,1),reverse=False):
        g = np.asarray(grid)
        h,w,_ = g.shape
        i = np.arange(w*h).reshape(h,w)[:-1,:-1].ravel()
        f = np.vstack([np.c_[i,i+1,i+w],np.c_[i+1,i+w+1,i+w]])
        uv = np.indices((h,w))[::-1].reshape(2,-1).T / [w-1,h-1]*repeat
        self.rows.append((g.reshape(-1,3),f[:,::-1] if reverse else f,uv))

    def cord(self,path,r,n=8):
        p = np.array(path)
        t = unit(np.gradient(p,axis=0))
        side = np.eye(3)[np.argmin(abs(t[0]))]
        grid = []
        for center,d in zip(p,t):
            side = unit(side-d*side.dot(d))
            across = np.cross(d,side)
            grid.append([center + r*(side*cos(a)+across*sin(a)) for a in np.linspace(0,2*pi,n+1)])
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
        pleat = .004*cos(40*a)
        profile = [(.032,-.14),(.003,-.049),(.000,-.014),(.012,.006),
                   (.035,.010),(.112,.009),(.134,.001),(.14,-.021),(.134,-.029)]
        if i<len(profile):
            h,r = profile[i]
            return point(a,base+h,radius+r+pleat)
        t = (i-len(profile)+1)/14*pi/2
        r = (radius-.025+.008*cos(12*a)+.002*cos(40*a))*cos(t)
        y = base+.126+(1.897-base-.126)*sin(t)
        return [r*sin(a),y,r*cos(a)-.056*sin(t)]
    cap.panel([[ring(a,i) for a in np.linspace(-pi,pi,161)] for i in range(23)], (10,3))
    for side in (-1,1):
        def flap(u,t):
            a = side*(1.51+u*(.425-.09*t**4))
            y = (1-t)*(1.412+.20*cos(a))+t*(1.096+.112*u*u)
            r = .443+.009*(1-u*u)-.058*t**3
            return point(a,y,r)
        g = [[flap(u,t) for u in np.linspace(-1,1,21)] for t in np.linspace(0,1,12)]
        cap.panel(g,(1.6,1.6),side>0)
        edge = [row[0] for row in g[:-1]]+g[-1]+[row[-1] for row in g[-2::-1]]
        trim.cord(edge,.016)
        cap.cord([[side*(.395+.058*t+.011*sin(pi*t)),1.105-.069*t,.024+.049*t] for t in np.linspace(0,1,16)],.012)
    def bobble(a,t):
        r = .112+.008*sin(13*a+3*t)*cos(7*t)+.005*cos(17*t)
        return [r*cos(t)*sin(a),1.967+r*sin(t),r*cos(t)*cos(a)-.067]
    cap.panel([[bobble(a,t) for a in np.linspace(0,2*pi,49)] for t in np.linspace(-pi/2,pi/2,25)])
    return cap.finish(3),trim.finish(3)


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
                                   palm=(-.45,-1,.06),local=(.785,.938,.106),grip=grip)
            assert miss < .005, (bend,miss)
        for i in (4,5,6,7,8,9,16,17,18,19):
            k[i,'rotation'] = T[nodes[i]['name']].as_quat()
        k[3,'rotation'] = (T['Head']*Rotation.from_euler('x',nod,degrees=True)).as_quat()
        return k


rest = (.117,.637,.242,.36)
guide = (.109,.648,.245,.52)
beats = [
    (0,rest,rest,2),
    (1,rest,rest,2),
    (1.7,(.098,.631,.254,.62),guide,11),
    (2.8,(.127,.731,.251,.66),guide,9),
    (4.1,(.157,.774,.238,.65),(.087,.672,.257,.55),7),
    (4.7,(.157,.774,.238,.65),(.087,.672,.257,.55),7),
    (6,(.094,.639,.254,.5),guide,10),
    (6.7,rest,rest,5),
    (7.9,rest,rest,-18),
    (9.2,rest,rest,-18),
    (10.5,rest,rest,2)
]


def checkpoint(path):
    """Store posed triangles for Blender. Test base Sit and arm keys plus gaze."""
    lap = Lap()
    hat, edging = bonnet()
    original = {p['material']:decode(p) for mesh in parts[:3] for p in mesh['primitives']}
    lower = original[3][0]
    neck = np.abs(lower['POSITION'][:,0]) < .5
    assert np.all(lower['JOINTS_0'][neck][lower['WEIGHTS_0'][neck]>0] == 3)
    pieces = dict(coat=original[7], cap=hat, trim=edging)
    arrays = {name:f for name,(_,f) in pieces.items()}
    seated = pose()
    for i,keys in enumerate([seated]+[lap.arrange(*b[1:]) for b in beats]):
        for yaw in (0,30,-30,40,-40):
            h = dict(keys)
            h[3,'rotation'] = (Rotation.from_quat(keys[3,'rotation']) *
                               Rotation.from_euler('y',yaw,degrees=True)).as_quat()
            w = world(h)
            assert np.allclose(w[[12,15,30,31,32]], world(seated)[[12,15,30,31,32]])
            for name,(x,_) in pieces.items():
                arrays[f'{i-1}.{yaw}.{name}'] = skin(x,w).astype('f')
    np.savez(path,**arrays)


if __name__ == '__main__':
    import sys
    checkpoint(sys.argv[1])
