"""Small yarn primitives in Blender coordinates. All lengths are in model units.
No head layout, colour, materials, rig or hairstyle. Accept any smooth sampled guide.
"""
from math import pi
import numpy as np


def unit(a):
    length = np.linalg.norm(a, axis=-1, keepdims=True)
    if np.any(length < 1e-9) or not np.isfinite(length).all():
        raise ValueError('Check for coincident points or a reversing tangent')
    return a / length


def frames(points):
    """Parallel transport prevents the cross-section flipping at inflections."""
    tangent = unit(np.gradient(points, axis=0))
    normal = np.empty_like(tangent)
    start = np.eye(3)[np.argmin(abs(tangent[0]))]
    normal[0] = unit(np.cross(tangent[0], start))
    for k in range(1, len(points)):
        a, b = tangent[k-1:k+1]
        mid = unit(a + b)
        if np.dot(a, b) < 0:
            raise ValueError('Smooth or sample the bend more densely')
        normal[k] = normal[k-1] - 2 * np.dot(mid, normal[k-1]) * mid
    return tangent, normal, np.cross(tangent, normal)


def strands(guide, kind, radius, pitch, *, handed=1, phase=0., samples=24,
            seed=0, variation=0.):
    """Return one or more centre lines. Pitch is guide length per complete cycle."""
    guides = {'coil': 1, 'lock': 1, 'twist': 2, 'braid': 3, 'wave': 1}
    if kind not in guides or handed not in (-1, 1) or not 0 <= variation <= .15:
        raise ValueError('Use a known strand, handedness ±1 and variation 0 to .15')
    if radius <= 0 or pitch <= 0 or samples < 8:
        raise ValueError('Use positive radius and pitch and at least 8 samples')
    p = np.asarray(guide, float)
    if p.ndim != 2 or p.shape[1] != 3 or len(p) < 2 or not np.isfinite(p).all():
        raise ValueError('Supply a finite, open 3D path')
    step = np.linalg.norm(np.diff(p, axis=0), axis=1)
    if min(step) < 1e-8:
        raise ValueError('Remove duplicate guide points')
    distance = np.r_[0, step.cumsum()]
    s = np.linspace(0, distance[-1], max(3, int(np.ceil(distance[-1]/pitch*samples)) + 1))
    path = np.stack([np.interp(s, distance, v) for v in p.T], axis=1)
    _, x, y = frames(path)
    # Vary the envelope slowly. Keep the phase relationship of the plies intact.
    offset = np.random.default_rng(seed).uniform(0, 2*pi)
    theta = handed * 2*pi*s/pitch + phase
    width = radius * (1 + variation * np.sin(.63*theta + offset))
    result = []
    for i in range(guides[kind]):
        t = theta + 2*pi*i / guides[kind]
        if kind == 'lock':
            result.append(path)
            continue
        if kind == 'braid':
            # A figure eight. The centre strand alternates over and under its neighbours.
            u, v = 1.95*np.sin(t), 1.5*np.sin(2*t)
        elif kind == 'wave':
            u, v = 1.6*np.sin(t), 0.
        else:
            a = 1.8 if kind == 'coil' else 1.06
            u, v = a*np.cos(t), a*np.sin(t)
        result.append(path + width[:, None] * (u[:, None]*x + np.asarray(v)[..., None]*y))
    return result


def tube(path, radius, sides=8, tip=1.):
    """Closed manifold tube with rounded ends. Tip is the final relative radius."""
    if sides < 5 or radius <= 0 or not 0 < tip <= 1:
        raise ValueError('Use at least five sides, positive radius and tip in (0,1]')
    p = np.asarray(path, float)
    tangent, x, y = frames(p)
    radii = np.linspace(radius, radius*tip, len(p))
    angle = np.arange(sides) * (2*pi/sides)
    radial = np.cos(angle)[:, None]*x[:, None] + np.sin(angle)[:, None]*y[:, None]
    rings = p[:, None] + radii[:, None, None]*radial
    ends = tangent[[0,-1]] * np.array([[-radius], [radius*tip]])
    caps = p[[0,-1], None] + (ends[:, None] + radii[[0,-1], None, None]*radial[[0,-1]]) / np.sqrt(2)
    vertices = np.vstack([caps[0], rings.reshape(-1, 3), caps[1], p[[0,-1]] + ends])
    a = np.arange(len(vertices) - sides - 2)
    b = np.where(a % sides == sides-1, a + 1 - sides, a + 1)
    faces = np.vstack([np.c_[a, b, a+sides], np.c_[b, b+sides, a+sides],
                       np.c_[b[:sides], a[:sides], np.full(sides, len(vertices)-2)],
                       np.c_[a[-sides:]+sides, b[-sides:]+sides, np.full(sides, len(vertices)-1)]])
    return vertices, faces


def make(name, guide, kind, radius, pitch, *, sides=8, tip=1., **options):
    """In Blender, add one object with separate plies and return it."""
    import bpy
    vertices, triangles = [], []
    for line in strands(guide, kind, radius, pitch, **options):
        v, f = tube(line, radius, sides, tip)
        triangles.extend((f + len(vertices)).tolist())
        vertices.extend(v.tolist())
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], triangles)
    mesh.update()
    mesh.polygons.foreach_set('use_smooth', [True] * len(triangles))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def root(form, origin, toward, lift=0.):
    """First hit in the fitting object's local space. Reject face, ear and neck hits."""
    from mathutils import Vector
    hit, point, normal, face = form.ray_cast(Vector(origin), Vector(toward) - Vector(origin))
    zone = form.vertex_groups['Scalp'].index
    if not hit or any(not any(g.group == zone for g in form.data.vertices[i].groups)
                      for i in form.data.polygons[face].vertices):
        raise ValueError('Guide missed the scalp or hit the protected perimeter')
    return point + lift*normal, normal
