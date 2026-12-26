#!/bin/bash
# Writes dist/gardener/. The room above supplies the unpackers, the grain and the player.
set -eu
cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-$PWD/../../../game/node_modules}
node check.mjs
out=../dist/gardener; mkdir -p "$out"
"$NODE_PATH/.bin/esbuild" main.js --bundle --target=safari15.4 --supported:top-level-await=true --format=esm --minify --outfile="$out/gardener.js" --log-level=warning
cp ../../felt-gardener/gardener.glb ../../felt-gardener/gardener-skin.bin "$out/" ; cp page.html "$out/index.html"
python3 -c "h=open('page.html').read();[open('$out/'+n+'.html','w').write(h.replace('/*TEST*/','window.__TEST='+v+';')) for n,v in (('test','1'),('bake','\"bake\"'))]"
