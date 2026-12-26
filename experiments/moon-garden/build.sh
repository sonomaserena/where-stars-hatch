#!/bin/bash
# One offline review file. Same dependency versions and PBR maps as the room.
set -eu
cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-../../game/node_modules}
mkdir -p dist
"$NODE_PATH/.bin/esbuild" main.js --bundle --target=safari15.4 --format=iife --minify --outfile=dist/bundle.js
python3 - <<'PY'
from pathlib import Path
import base64,json
maps = {}
for name in ['mat_felt_body','mat_wood_planks','mat_plaster_clay','mat_metal_muted','mat_wicker_reed','mat_fabric_woven','mat_knit_chunk','mat_wood_painted','mat_moss_terrain','mat_yarn_braid','tex_snow_overlay']:
    for p in Path('../../assets/textures/pbr').glob(name+'_*.jpg'):
        maps[p.name]='data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
post=Path('../../assets/starpost/PRP-023-starpost-r01')
encode=lambda p:base64.b64encode(p.read_bytes()).decode()
maps['starpost']='data:image/jpeg;base64,'+encode(post.with_suffix('.jpg'))
scenery={p.stem:encode(p) for p in Path('../../assets/cottage/garden').glob('cottage*.bin') if 'inside' not in p.name}
scenery['starpost']=encode(post.with_suffix('.glb'))
script='const scenery='+json.dumps(scenery)+';const pictures='+json.dumps(maps)+';\n'+Path('dist/bundle.js').read_text()
Path('dist/index.html').write_text(Path('page.html').read_text().replace('/* bundle */',script))
PY
