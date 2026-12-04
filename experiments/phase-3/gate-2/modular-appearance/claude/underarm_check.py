"""Sweater shell vertices lying inside the skin (nearest body surface on the inner side) at rest, per z band.
After hidden-face removal the skin there should be gone. Env: H_TAG."""
import bpy, os, numpy as np
from mathutils.bvhtree import BVHTree
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE'); body=next(o for o in rig.children if o.type=='MESH' and 'Felt doll' in o.name)
sw=bpy.data.objects['Sweater | knit']; rig.data.pose_position='REST'
for m in sw.modifiers:
    if m.type=='SOLIDIFY': m.show_viewport=False
dg=bpy.context.evaluated_depsgraph_get(); dg.update()
be=body.evaluated_get(dg); bt=BVHTree.FromObject(be,dg); se=sw.evaluated_get(dg); sm=se.to_mesh()
S=[];Z=[]
for v in sm.vertices:
    p=body.matrix_world.inverted()@(sw.matrix_world@v.co); loc,n,i,d=bt.find_nearest(p,.02)
    if loc is None: continue
    S.append((p-loc).dot(n)*1000); Z.append(p.z)
S=np.array(S);Z=np.array(Z); m=S<0; band=(Z>.80)&(Z<.87)
print('UNDERARM',os.environ.get('H_TAG'),'shell verts inside skin',int(m.sum()),'deepest mm',round(float(-S[m].min()),2) if m.any() else 0,
      'in z .80-.87:',int((m&band).sum()),'deeper than 1 mm:',int((S<-1).sum()))
