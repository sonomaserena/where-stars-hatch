"""Export-side corrections on the finished copy: glTF carries sheen strength only through its colour, so fold
the sheen weight into the tint; give each exported mesh its object's name. Saves in place (a copy, never a master)."""
import bpy
for m in bpy.data.materials:
    if not m.name.startswith('Export |'): continue
    b=m.node_tree.nodes['Principled BSDF']; w=b.inputs['Sheen Weight'].default_value
    if w>0 and w<1:
        t=b.inputs['Sheen Tint'].default_value; b.inputs['Sheen Tint'].default_value=(t[0]*w,t[1]*w,t[2]*w,1); b.inputs['Sheen Weight'].default_value=1
    print('MAT',m.name,round(w,3),[round(x,3) for x in b.inputs['Sheen Tint'].default_value[:3]])
for me in [me for me in bpy.data.meshes if me.users==0]: bpy.data.meshes.remove(me)
for o in bpy.data.objects:
    if o.type=='MESH' and o.name.startswith(('Felt doll','Sweater |','Trousers |','Hair |')): o.data.name=o.name
bpy.ops.wm.save_mainfile(compress=False)
