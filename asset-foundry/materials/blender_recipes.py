"""Original procedural look-development starting materials. Import in Blender.
No scene changes on import. Bake and inspect before runtime use; no accepted visual claims.
"""
import json
from pathlib import Path
import bpy

LIBRARY = Path(__file__).with_name("library.json")

def linear_rgb(hex_color):
    c = hex_color.lstrip("#")
    if len(c) != 6:
        raise ValueError("Expected #RRGGBB")
    def to_linear(x):
        return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    return tuple(to_linear(int(c[i:i+2], 16)/255.0) for i in (0, 2, 4))

def create_material(recipe_id, name, tint=None):
    """Create a unique editable Principled material without altering other objects.
    Uses Generated coordinates as a preview; replace with calibrated UV/object
    coordinates for production (especially spherical terrain and anisotropic grain).
    """
    if bpy.data.materials.get(name):
        raise ValueError("Material already exists: " + name)
    recipe = json.loads(LIBRARY.read_text(encoding="utf8"))["recipes"][recipe_id]
    color = linear_rgb(tint or recipe["baseColor"])
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    bs = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    bs.inputs["Roughness"].default_value = recipe["roughness"]
    bs.inputs["Metallic"].default_value = recipe["metallic"]
    m.diffuse_color = (*color, 1)
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeVectorMath")
    mapping.operation = "MULTIPLY"
    mapping.inputs[1].default_value = (8, 8, 0.65) if recipe["pattern"] == "grain" else (1, 1, 1)
    links.new(coord.outputs["Generated"], mapping.inputs[0])
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = recipe["noiseScale"]
    noise.inputs["Detail"].default_value = recipe["detail"]
    links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    ramp = nodes.new("ShaderNodeValToRGB")
    amount = recipe["variation"]
    for element, factor in zip(ramp.color_ramp.elements, (1-amount, 1+amount)):
        element.color = (*(min(1, max(0, x*factor)) for x in color), 1)
    links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    height = noise.outputs["Fac"]
    if recipe["pattern"] == "weave":
        waves = []
        for axis in ("X", "Y"):
            wave = nodes.new("ShaderNodeTexWave")
            wave.bands_direction = axis
            wave.inputs["Scale"].default_value = recipe["noiseScale"]
            links.new(coord.outputs["Generated"], wave.inputs["Vector"])
            waves.append(wave)
        combine = nodes.new("ShaderNodeMath")
        combine.operation = "MULTIPLY"
        links.new(waves[0].outputs["Fac"], combine.inputs[0])
        links.new(waves[1].outputs["Fac"], combine.inputs[1])
        height = combine.outputs[0]
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = recipe["bumpStrength"]
    bump.inputs["Distance"].default_value = recipe["bumpDistance"]
    links.new(height, bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bs.inputs["Normal"])
    return m
