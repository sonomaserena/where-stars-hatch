"""Export hair: carry the original sheen tint and roughness (h_finish used a white tint by mistake). Strength folded into colour."""
import bpy
b=bpy.data.materials['Export | Coiled hair'].node_tree.nodes['Principled BSDF']
b.inputs['Sheen Weight'].default_value=1; b.inputs['Sheen Tint'].default_value=(.55*.55,.55*.42,.55*.36,1); b.inputs['Sheen Roughness'].default_value=.35
bpy.ops.wm.save_mainfile(compress=False)
