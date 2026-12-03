"""Fit separate forearm rotations against the two measured mesh regions in Blender."""
from mathutils.bvhtree import BVHTree
from core import points,orient,q,np
def contact_arm(side,angle,swing,flex,spread):
    sign=1 if side=="L" else -1
    axis=np.array([sign*.20,-.04,-.225])
    hinge=np.cross(axis,[0,-1,0])
    orient("UpperArm."+side,q((0,-sign,0),spread)@q(hinge,swing))
    orient("Forearm."+side,q((0,-sign,0),angle)@q(hinge,flex))

def compact(patches):
    vertices,local=np.unique(patches,return_inverse=True)
    return vertices,local.reshape(-1,3).tolist()

def regions_for_fit(hand_vertices,thigh_faces,body_faces):
    hand_faces=body_faces[np.isin(body_faces,hand_vertices).all(1)]
    return compact(hand_faces),compact(thigh_faces)

def first_touch(side,swing,flex,travel,region,spread,gap=.00085):
    (hand,hand_faces),(thigh,thigh_faces)=region
    contact_arm(side,travel,swing,flex,spread)
    thigh_points=points()[thigh]
    tree=BVHTree.FromPolygons(thigh_points.tolist(),thigh_faces,all_triangles=True)
    def distance(angle):
        contact_arm(side,angle,swing,flex,spread)
        hand_points=points()[hand]
        mitt=BVHTree.FromPolygons(hand_points.tolist(),hand_faces,all_triangles=True)
        if mitt.overlap(tree):return 0.
        return min(min(tree.find_nearest(pt)[-1] for pt in hand_points),
                   min(mitt.find_nearest(pt)[-1] for pt in thigh_points))
    outer=travel
    for inner in range(-6,-76,-3):
        if distance(inner)<=gap:
            for _ in range(8):
                mid=(inner+outer)/2
                if distance(mid)<gap:inner=mid
                else:outer=mid
            return outer,True
        outer=inner
    return outer,False
