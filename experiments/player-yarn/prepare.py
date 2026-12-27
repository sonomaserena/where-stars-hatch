"""Blender background entry point. See README for two-step reproduction."""
from pathlib import Path
import sys

import bpy
import bmesh
import numpy as np
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import yarn


def crossings(v, f):
    tree = BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)
    return [(i, j) for i, j in tree.overlap(tree)
            if i < j and set(f[i]).isdisjoint(f[j])]


def settle(data):
    """Fair only the neighbourhood of crossing triangles on the disposable form."""
    v, f, fixed = data['points'], data['faces'], data['fixed']
    i, j = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]).T
    for _ in range(16):
        hits = crossings(v, f)
        if not hits:
            break
        neighbours = j[np.isin(i, np.unique(f[hits]))]
        move = np.setdiff1d(neighbours, fixed)
        for _ in range(3):
            avg = np.stack([np.bincount(i, weights=w[j])/np.bincount(i) for w in v.T], axis=1)
            v[move] += .45*(avg[move] - v[move])
    if not np.array_equal(v[fixed], data['original'][fixed]):
        raise ValueError('Protected points moved')
    # Convert glTF Y-up, +Z forward to Blender Z-up, -Y forward, with no scaling.
    return v[:, [0, 2, 1]] * [1, -1, 1], f


def verify(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    if any(not e.is_manifold or not e.is_contiguous for e in bm.edges):
        raise ValueError('Open or reversed edges in ' + obj.name)
    if any(not p.is_manifold for p in bm.verts) or bm.calc_volume(signed=True) <= 0:
        raise ValueError('Check topology or winding in ' + obj.name)
    bm.free()
    v = np.array([p.co[:] for p in obj.data.vertices])
    f = np.array([p.vertices[:] for p in obj.data.polygons])
    hits = crossings(v, f)
    if hits:
        raise ValueError(f'{obj.name} has {len(hits)} non-adjacent triangle crossings')
    print(obj.name, len(f), 'triangles, no non-adjacent crossings')


def form(data):
    v, f = settle(data)
    mesh = bpy.data.meshes.new('CH-10 fitting surface')
    mesh.from_pydata(v.tolist(), [], f.tolist())
    mesh.update()
    obj = bpy.data.objects.new('CH-10 fit', mesh)
    bpy.context.collection.objects.link(obj)
    mesh.polygons.foreach_set('use_smooth', [True] * len(f))
    original = len(data['original'])
    # Conservative root area on new faces only. Leave the ear zones and nape for hand fitting.
    x, y, z = v.T
    scalp = np.flatnonzero((np.arange(len(v)) >= original) & (z > 1.16)
                           & ((z > 1.43) | (y > .135)) & (y > -.29))
    for name, ids in [('Scalp', scalp), ('Former seam', data['rim']), ('Protected', data['fixed'])]:
        obj.vertex_groups.new(name=name).add(ids.tolist(), 1., 'REPLACE')
    obj['purpose'] = 'Static fitting reference only. Keep the original rig, neck, face and ears.'
    obj['space'] = 'Bind space. Blender (x,-z,y) from glTF. Head pivot (0,-.03,1.09).'
    verify(obj)
    actual = np.array([mesh.vertices[i].co[:] for i in data['fixed']])
    if not np.array_equal(actual, v[data['fixed']]):
        raise ValueError('Protected point changed in Blender')
    print(len(actual), 'protected points unchanged,', len(scalp), 'scalp vertices')
    return obj


def sample_board():
    # Plain construction samples arranged off to the side. Nothing is placed on the form.
    for row, (kind, pitch) in enumerate([('coil', .033), ('lock', .20), ('braid', .25),
                                         ('twist', .114), ('wave', .22)]):
        z = 1.73 - row*.16
        guide = [(.78, 0, z), (1.40, 0, z)]
        sample = yarn.make(kind.title(), guide, kind, .012, pitch,
                           sides=8, samples=18, variation=.035, seed=23, tip=.8 if kind == 'lock' else 1.)
        verify(sample)
        sample['radius'] = .012
        sample['pitch'] = pitch
        sample['seed'] = 23
        yield sample


def main():
    source, output = (Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:])
    output.mkdir(exist_ok=False)
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError('Use a fresh background Blender process')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with np.load(source) as data:
        head = form(data)
    bpy.context.view_layer.update()
    for origin in [(0, 0, 2.5), (0, 1., 1.45), (.9, 0, 1.57), (-.9, 0, 1.57)]:
        _, normal = yarn.root(head, origin, (0, 0, 1.42))
        if normal.length < .99:
            raise ValueError('Invalid attachment normal')
    try:
        yarn.root(head, (0, -1, 1.35), (0, 0, 1.35))
    except ValueError:
        pass
    else:
        raise ValueError('Face accepted as scalp')
    # Only the static fitting surface goes into the portable geometry reference.
    head.select_set(True)
    bpy.context.view_layer.objects.active = head
    bpy.ops.export_scene.gltf(filepath=str(output / 'fit.glb'), use_selection=True,
                              export_format='GLB', export_yup=True, export_animations=False)
    display = bpy.data.collections.new('Test strands only')
    bpy.context.scene.collection.children.link(display)
    for sample in sample_board():
        display.objects.link(sample)
        bpy.context.collection.objects.unlink(sample)
    # Viewport colours are labels on the Blender fixture only, never export materials.
    for name, colour in [('Clay', (.76, .51, .31)), ('Scalp guide', (.06, .34, .32))]:
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*colour, 1.)
        head.data.materials.append(mat)
    for face in head.data.polygons:
        if all(any(g.group == head.vertex_groups['Scalp'].index for g in head.data.vertices[i].groups)
               for i in face.vertices):
            face.material_index = 1
    strand = bpy.data.materials.new('Sample clay')
    strand.diffuse_color = (.33, .125, .052, 1.)
    for obj in display.objects:
        obj.data.materials.append(strand)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'MATERIAL'
                space.overlay.show_overlays = False
                view = space.region_3d
                view.view_perspective = 'ORTHO'
                view.view_location = (.46, 0., 1.39)
                view.view_distance = 1.65
                view.view_rotation = (2**-.5, 2**-.5, 0., 0.)
    bpy.context.scene.cursor.location = (0, -.03, 1.09)
    bpy.ops.wm.save_as_mainfile(filepath=str(output / 'workbench.blend'), compress=True)


if __name__ == '__main__':
    main()
