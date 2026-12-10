# Render a GLB (or several, side by side) from front, three-quarter, side and back with Cycles on the CPU.
# blender -b --factory-startup -P turntable.py -- out.png model1.glb [model2.glb ...] [--paint] [--silhouette] [--standard]
#   [--heights=h1,h2] [--views=front,threequarter,side,back] [--res=420]
# Each model is scaled to its own height (or to --heights), sits on the floor, and faces -Y (the camera).
import bpy, sys, math, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]
out, models = argv[0], [a for a in argv[1:] if a.endswith('.glb')]
PAINT = '--paint' in argv
SIL = '--silhouette' in argv   # flat dark shapes on a pale ground: the outline alone (D-028)
heights = [float(x) for x in next((a.split('=')[1] for a in argv if a.startswith('--heights=')), '').split(',') if x] or [1.0] * len(models)
views = next((a.split('=')[1] for a in argv if a.startswith('--views=')), 'front,threequarter,side,back').split(',')
res = int(next((a.split('=')[1] for a in argv if a.startswith('--res=')), '420'))
STANDARD = '--standard' in argv   # Blender's Standard view: the painted colours as they are, to set beside a concept sheet
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.film_transparent = False
if STANDARD: sc.view_settings.view_transform = 'Standard'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.89, 0.82, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0.9
mat = bpy.data.materials.new('clay'); mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Base Color'].default_value = (0.85, 0.55, 0.32, 1); bsdf.inputs['Roughness'].default_value = 0.85
groups = []
for i, path in enumerate(models):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    # (the glTF importer adds a little sphere to draw bones with; it is not part of the model)
    meshes = [o for o in new if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    for o in new:
        if o.type == 'MESH' and o not in meshes: o.hide_render = True
    for m in meshes:
        use = mat
        if PAINT and m.data.color_attributes:   # --paint: the felt colours the game painted in, on the same matte felt
            use = bpy.data.materials.new('felt'); use.use_nodes = True; nt = use.node_tree; b = nt.nodes['Principled BSDF']
            ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = m.data.color_attributes[0].name
            nt.links.new(ca.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.85
        if SIL:
            use = bpy.data.materials.get('ink') or bpy.data.materials.new('ink'); use.use_nodes = True; nt = use.node_tree
            for n in list(nt.nodes):
                if n.type != 'OUTPUT_MATERIAL': nt.nodes.remove(n)
            em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.08, 0.07, 0.1, 1)
            nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
        m.data.materials.clear(); m.data.materials.append(use)
    bpy.context.view_layer.update()
    pts = [m.matrix_world @ v.co for m in meshes for v in m.data.vertices]
    lo = mathutils.Vector([min(p[k] for p in pts) for k in range(3)]); hi = mathutils.Vector([max(p[k] for p in pts) for k in range(3)])
    s = heights[i] / (hi.z - lo.z)
    root = bpy.data.objects.new('root%d' % i, None); fit = bpy.data.objects.new('fit%d' % i, None)
    bpy.context.collection.objects.link(root); bpy.context.collection.objects.link(fit); fit.parent = root
    for o in new:
        if o.parent is None: o.parent = fit
    fit.scale = (s, s, s); fit.location = (-(lo.x + hi.x) / 2 * s, -(lo.y + hi.y) / 2 * s, -lo.z * s)
    groups.append(root)
floor = bpy.data.objects.new('floor', bpy.data.meshes.new('floor')); bpy.context.collection.objects.link(floor)
import bmesh; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=20); bm.to_mesh(floor.data)
fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.9, 0.86, 0.78, 1); floor.data.materials.append(fm)
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); bpy.context.collection.objects.link(sun)
sun.data.energy = 3.2; sun.rotation_euler = (math.radians(50), 0, math.radians(-35)); sun.data.angle = math.radians(8)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 70
span = max(heights) ; n = len(models); gap = span * 1.15
yaw = {'front': 0, 'threequarter': 40, 'side': 90, 'back': 180}
sc.render.resolution_x = int(res * max(1, n * 0.85)); sc.render.resolution_y = res
tiles = []
for vname in views:
    for i, g in enumerate(groups):
        g.location = ((i - (n - 1) / 2) * gap, 0, 0)
        g.rotation_euler = (0, 0, math.radians(yaw[vname]))
    d = span * (3.6 + 1.9 * (n - 1))
    cam.location = (0, -d, span * 0.6); cam.rotation_euler = (math.radians(89), 0, 0)
    p = out.replace('.png', '-%s.png' % vname); sc.render.filepath = p
    bpy.ops.render.render(write_still=True); tiles.append(p)
print('TILES', tiles)
