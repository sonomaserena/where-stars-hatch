"""Ready the lantern, stone and mushrooms for the room: smaller pictures, the lantern's glass set apart so it can glow, feet at zero
(the lantern hangs instead, from the inside top of its ring).   python3 experiments/tree-sculpts/props.py"""
import trimesh, numpy as np, io
from PIL import Image
for name, task, out, size, tall in (('lantern', '01a2a89e-64c7', 'PRP-008-lantern-r01', 1024, 15000), ('stone', '01a2a89e-7a7f', 'NAT-001-stone-r01', 1024, 0), ('mushrooms', '01a2a89e-8d7a', 'BOT-025-mushrooms-r01', 1024, 0)):
    m = trimesh.load(f'assets/{name}/meshy/{task}/model.glb', force='mesh'); mat = m.visual.material; b = io.BytesIO(); mat.baseColorTexture.convert('RGB').resize((size, size), 3).save(b, 'JPEG', quality=88); pic = Image.open(b)
    c, n = m.triangles_center, m.face_normals; m.vertices[:, 1] -= .86 if name == 'lantern' else m.bounds[0][1]; glass = np.zeros(len(c), bool)
    if name == 'lantern':
        for a, o in ((0, 2), (2, 0)): glass |= (np.abs(c[:, o]) < .335) & (np.abs(c[:, a]) > .36) & (np.abs(c[:, a]) < .455) & (c[:, 1] > -.775) & (c[:, 1] < -.075)
    s = trimesh.Scene()
    for part, pick in (('Body', ~glass), ('Glass', glass)):
        if pick.any(): q = m.submesh([np.nonzero(pick)[0]], append=True); q.visual.material = trimesh.visual.material.PBRMaterial(name=part, baseColorTexture=pic, metallicFactor=0, roughnessFactor=.9); s.add_geometry(q, node_name=part, geom_name=part)
    f = f'assets/{name}/{out}.glb'; open(f, 'wb').write(s.export(file_type='glb')); print(f, int(glass.sum()), len(m.faces), round(len(open(f, 'rb').read()) / 1e6, 2), 'MB')
