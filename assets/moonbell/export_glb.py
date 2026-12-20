"""Export the Moonbell runtime GLB from a disposable copy of the master (the master file is never saved).

    blender -b MASTER.blend --python-exit-code 1 --python assets/moonbell/export_glb.py -- OUT.glb

In memory only: joins the parts into four meshes, so the plant draws in four calls instead of twenty-seven:
    MoonbellPlant   every felt part that only follows bones (stems, leaves, veins, sepals, receptacles, soil)
    CupA, CupB      the two cups, each with its four opening morphs (their weights animate separately)
    MoonbellPearls  both pearls, on Moonbell_Pearl, the one material whose emission the game turns off
Exports skin, morphs with normals, the active vertex colour (Col, as COLOR_0) and one glTF animation per NLA track
(Opening, Closing, Sway), sampled every frame. Y up.
"""
import sys
import bpy

out = sys.argv[sys.argv.index("--") + 1]
sc = bpy.context.scene
objs = {o.name: o for o in sc.objects if o.type == "MESH"}

def join(names, into):
    with bpy.context.temp_override(active_object=objs[names[0]], selected_editable_objects=[objs[n] for n in names]):
        bpy.ops.object.join()
    objs[names[0]].name = into
    objs[names[0]].data.name = into

plant = [n for n in objs if not n.startswith(("Cup", "Pearl"))]
join(sorted(plant, key=lambda n: (n != "Trunk", n)), "MoonbellPlant")
join(["PearlA", "PearlB"], "MoonbellPearls")

bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", export_yup=True, export_apply=False,
    export_texcoords=True, export_normals=True, export_tangents=False,
    export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_materials="EXPORT", export_image_format="NONE",
    export_skins=True, export_all_influences=False, export_def_bones=False,
    export_morph=True, export_morph_normal=True, export_morph_tangent=False,
    export_animations=True, export_animation_mode="NLA_TRACKS", export_force_sampling=True, export_frame_step=1,
    export_optimize_animation_size=False, export_anim_slide_to_zero=False,
    export_extras=False, export_cameras=False, export_lights=False,
)
print("EXPORT_OK", out)
