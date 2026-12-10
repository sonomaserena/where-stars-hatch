"""Small Blender authoring helpers. Import in a controlled Blender session.
No automatic scene changes on import. Not a replacement for artist-led topology.
"""
import bpy
from mathutils import Vector

def mesh_component(name, vertices, faces, collection):
    """Create an independent, named editable mesh; no implicit union or remesh."""
    if bpy.data.objects.get(name) or bpy.data.meshes.get(name):
        raise ValueError("Name already in use: " + name)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    if mesh.validate(verbose=False):
        bpy.data.meshes.remove(mesh)
        raise ValueError("Invalid input mesh: " + name)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    return obj

def set_pivot(obj, world_point):
    """Change mesh pivot without changing world-space vertex positions; unrigged, single-user mesh only."""
    if obj.type != "MESH" or obj.data.users != 1 or obj.parent or obj.animation_data or obj.modifiers or obj.data.shape_keys or obj.constraints:
        raise ValueError("Pivot helper requires an isolated unrigged single-user mesh")
    old = obj.matrix_world.copy()
    new = old.copy()
    new.translation = Vector(world_point)
    obj.data.transform(new.inverted() @ old)
    obj.matrix_world = new
    obj.data.update()
