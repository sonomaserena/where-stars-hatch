#!/bin/bash
# Writes dist/juniper/. The room above supplies the unpackers, the grain and the player.
set -eu
cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-$PWD/../../../game/node_modules}
node check.mjs
out=../dist/juniper; mkdir -p "$out"
"$NODE_PATH/.bin/esbuild" main.js --bundle --target=safari15.4 --supported:top-level-await=true --format=esm --minify --outfile="$out/juniper.js" --log-level=warning
cp ../../felt-juniper/juniper.glb ../../felt-juniper/juniper-props.glb ../../felt-juniper/juniper-skin.bin "$out/" ; cp page.html "$out/index.html"
python3 -c "h=open('page.html').read();[open('$out/'+n+'.html','w').write(h.replace('/*TEST*/','window.__TEST='+v+';')) for n,v in (('test','1'),('bake','\"bake\"'))]"
