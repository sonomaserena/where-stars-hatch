import bpy, numpy as np, json
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get()
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
sw=bpy.data.objects['Sweater | knit']; hair=[o for o in sc.objects if o.name.startswith('Hair |')]
def tris(o):
    e=o.evaluated_get(dg); m=e.to_mesh(); m.calc_loop_triangles(); n=len(m.loop_triangles); e.to_mesh_clear(); return n
out={'evaluated_triangles':{o.name:tris(o) for o in [body,sw,*hair,*[o for o in sc.objects if o.name.startswith('Sweater |') and o!=sw]]}}
mods=sw.modifiers['Knit thickness'].show_viewport
for f,label in [(1,'rest'),(70,'walk_mid'),(116,'greet_peak'),(182,'sit')]:
    sc.frame_set(f); dg=bpy.context.evaluated_depsgraph_get()
    sw.modifiers['Knit thickness'].show_viewport=False; dg.update()
    be=body.evaluated_get(dg); bt=BVHTree.FromObject(be,dg); se=sw.evaluated_get(dg); sm=se.to_mesh()
    mw=sw.matrix_world; bw=body.matrix_world.inverted()
    inside=0; d=[]
    for v in sm.vertices:
        p=bw@(mw@v.co); loc,n,i,dist=bt.find_nearest(p)
        if loc is None: continue
        s=(p-loc).dot(n); d.append(s*1000); inside+=s<0
    se.to_mesh_clear(); d=np.array(d)
    # hand-to-hair distance
    hp=[]; 
    for h in hair:
        he=h.evaluated_get(dg); hm=he.to_mesh(); hp+= [h.matrix_world@v.co for v in hm.vertices]; he.to_mesh_clear()
    hb=[rig.matrix_world@rig.pose.bones[b].head for b in ('Hand.L','Hand.R')]
    hd=min(min((p-q).length for p in hp[::7]) for q in hb)
    out[label]={'frame':f,'shell_vertices_inside_body':int(inside),'shell_clearance_p1_mm':float(np.percentile(d,1)),'shell_clearance_min_mm':float(d.min()),'hand_joint_to_hair_min_mm':hd*1000}
sw.modifiers['Knit thickness'].show_viewport=mods
print('MOTION',json.dumps(out))
