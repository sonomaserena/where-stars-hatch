"""Render-only reference to the accepted frozen ground; master stays independent."""
from pathlib import Path
import bpy,json
D=Path(__file__).resolve().parents[1]
exec((D/'source/studio.py').read_text())
pre=set(S.objects);bpy.ops.import_scene.gltf(filepath=str(D.parent/'shared/derived/controls.glb'))
for o in set(S.objects)-pre:
    if o.type=='MESH':o.hide_render='CurvedKnitGround' not in o.name
S.objects['Studio sweep'].location.z=-.34
for light in ('neutral','dusk'):capture('game',light,D/'evidence'/('ground-'+light+'.png'))
meta={}
for v in ('front','three-quarter','profile','close','game','clearance','textile'):
    frame_view(v,'neutral');bpy.context.view_layer.update()
    meta[v]=dict(camera_world_matrix=[list(row) for row in S.camera.matrix_world],vertical_span=S.camera.data.ortho_scale)
(D/'evidence/cameras.json').write_text(json.dumps(meta,indent=2)+'\n')
