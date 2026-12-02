import bpy, math, os
from mathutils import Vector
from pathlib import Path
D = Path(os.environ["P3_SCRATCH"])
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 4
s.cycles.seed = 11
s.cycles.use_denoising = False
s.view_settings.view_transform = 'AgX'
s.world = bpy.data.worlds.new("Diagnostic world")
s.world.use_nodes = True
bg = s.world.node_tree.nodes.get("Background")
def aim(o, point):
    o.rotation_euler = (Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add()
cam = bpy.context.object
cam.data.type = 'ORTHO'
s.camera = cam
def area(pos, size):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.data.shape = 'DISK'
    o.data.size = size
    aim(o,(0,0,1))
    return o.data
key = area((-2,-3,4),2)
fill = area((2,-1,2),2.5)
rim = area((0,2,3),1.5)
subjects = {}
for name in ('untextured','textured'):
    bpy.ops.import_scene.gltf(filepath=str(D/(name+'.glb')))
    o = next(o for o in bpy.context.selected_objects if o.type=='MESH')
    scale = 1.70 / o.dimensions.z
    o.scale *= scale
    o.location.z += .951981008 * scale
    subjects[name] = o
o = subjects['textured'].copy()
o.data = o.data.copy()
s.collection.objects.link(o)
subjects['brown'] = o
mat = o.data.materials[0].copy()
o.data.materials[0] = mat
socket = next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color']
color_source = socket.links[0].from_socket
for link in list(socket.links):
    mat.node_tree.links.remove(link)
socket.default_value = (.105,.040,.021,1)
if os.getenv('P3_CONTRAST'):
    # Disposable grayscale transfer checks how much of the smile is encoded by albedo.
    grey = mat.node_tree.nodes.new('ShaderNodeRGBToBW')
    ramp = mat.node_tree.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .025
    ramp.color_ramp.elements[0].color = (.006,.003,.002,1)
    ramp.color_ramp.elements[1].position = .30
    ramp.color_ramp.elements[1].color = socket.default_value[:]
    mat.node_tree.links.new(color_source,grey.inputs[0])
    mat.node_tree.links.new(grey.outputs[0],ramp.inputs[0])
    mat.node_tree.links.new(ramp.outputs[0],socket)
views = [('front',0,.85,1.92),('profile',90,.85,1.92),('back',180,.85,1.92),('quarter',35,.85,1.92),('face',0,1.39,.70),('joint',35,.76,.90),('game',0,.85,4.4)]
for name,obj in subjects.items():
    if os.getenv('P3_CONTRAST') and name != 'brown':
        continue
    for subject in subjects.values():
        subject.hide_render = subject != obj
    for light in ('neutral','dusk'):
        dusk = light=='dusk'
        bg.inputs[0].default_value = (.15,.18,.26,1) if dusk else (.36,.36,.36,1)
        bg.inputs[1].default_value = .36 if dusk else .55
        for lamp,energy,color in [(key,105 if dusk else 240,(1,.68,.52) if dusk else (1,1,1)),(fill,38 if dusk else 95,(.48,.57,1) if dusk else (1,1,1)),(rim,85 if dusk else 120,(.64,.68,1) if dusk else (1,1,1))]:
            lamp.energy, lamp.color = energy,color
        for view,deg,z,span in views:
            if os.getenv('P3_DETAIL') and view not in ('face','game','joint'):
                continue
            s.cycles.samples = 32 if os.getenv('P3_DETAIL') else 4
            if os.getenv('P3_CONTRAST') and view not in ('face','game'):
                continue
            a = math.radians(deg)
            cam.location = (4*math.sin(a),-4*math.cos(a),z)
            aim(cam,(0,0,z))
            cam.data.ortho_scale = span
            s.render.resolution_x,s.render.resolution_y = (375,547) if view=='game' else (240,320)
            s.render.filepath = str(D/f"{name}{'-ink' if os.getenv('P3_CONTRAST') else ''}-{light}-{view}.png")
            bpy.ops.render.render(write_still=True)
