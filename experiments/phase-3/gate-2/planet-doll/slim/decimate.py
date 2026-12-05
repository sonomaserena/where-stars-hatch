# Issue #7: make a slimmer candidate of the doll on a copy of the master, by collapsing edges.
#   blender -b <copy of h-dressed-jog.blend> --python decimate.py --python-exit-code 1 -- <out.blend> <plan.json>
# plan.json: {"ratios": {mesh name: ratio}, "face_keep": f}. The ratio is the share of triangles kept.
# The edit-mode collapse keeps the meshes' shape keys, skin weights and UVs (Blender interpolates them along
# each collapse), so the rig, the clips and the knee shapes work unchanged. The face is protected: inside
# the face region the collapse is weighted down by face_keep (0 = no protection, 1 = never collapse).
# Only geometry changes: no bone, weight paint, material or texture is edited by hand.
import bpy, bmesh, json, sys
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
out, plan = args[0], json.load(open(args[1]))
FACE_CENTER, FACE_RADIUS = Vector((0.0, -0.33, 1.30)), 0.28   # front of the head: the frontmost head vertex is at (0, -0.347, 1.31)

def tris(me):
    return sum(len(p.vertices) - 2 for p in me.polygons)

report = {}
for name, ratio in plan['ratios'].items():
    o = bpy.data.objects[name]
    bpy.ops.object.mode_set(mode='OBJECT') if bpy.context.object and bpy.context.object.mode != 'OBJECT' else None
    for x in bpy.context.selected_objects: x.select_set(False)
    o.hide_set(False); o.select_set(True); bpy.context.view_layer.objects.active = o
    before = tris(o.data)
    vg = None
    if name.startswith('Felt doll') and plan.get('face_keep', 0) > 0:
        # protection weights, read by the operator (with invert) as "how much to protect":
        # * the face: 1 in the face region falling to 0 at its edge (eyes, lids, smile, painted features);
        # * the body under the clothes (skin weighted to protect_bones): thinning it lets skin poke through
        #   the trousers and sweater, and it holds few triangles anyway.
        vg = o.vertex_groups.new(name='slim | protection')
        mw = o.matrix_world
        groups = {g.index: g.name for g in o.vertex_groups}
        covered = set(plan.get('protect_bones', []))
        for v in o.data.vertices:
            d = ((mw @ v.co) - FACE_CENTER).length
            w = min(1.0, max(0.0, 1.0 - d / FACE_RADIUS) * 1.6)
            w = max(w, min(1.0, sum(g.weight for g in v.groups if groups.get(g.group) in covered)))
            if w > 0: vg.add([v.index], w, 'REPLACE')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    kw = dict(ratio=ratio, use_symmetry=False, use_vertex_group=vg is not None)
    if vg is not None:
        o.vertex_groups.active_index = vg.index
        kw.update(vertex_group_factor=plan['face_keep'] * 10, invert_vertex_group=True)
    bpy.ops.mesh.decimate(**kw)
    bpy.ops.object.mode_set(mode='OBJECT')
    if vg is not None: o.vertex_groups.remove(vg)
    report[name] = (before, tris(o.data), len(o.data.vertices),
                    len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0)
    print('DECIMATED %s: %d -> %d triangles, %d vertices, %d shape keys' % ((name,) + report[name]), flush=True)
bpy.ops.wm.save_as_mainfile(filepath=out, compress=False)
print('SAVED', out, json.dumps(report))
