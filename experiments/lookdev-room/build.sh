# Writes dist/: index.html for the phone, test.html for pictures. Needs game/node_modules (npm ci in game/).
# The models are only remade when models.mjs changes; FRESH=1 bash build.sh remakes them all.
set -e
cd "$(dirname "$0")"; mkdir -p dist/pbr; R=../..; S=$R/assets/residents
[ models.mjs -nt dist/doll.glb ] || [ -n "$FRESH" ] || [ ! -f dist/mushrooms.glb ] && node models.mjs dist || true; cp $R/assets/textures/pbr/*.jpg dist/pbr/; cp $R/assets/trees/*-trunk.bin dist/; for n in slipper boot chair telescope; do cp $R/assets/nest/$n.glb dist/nest-$n.glb; done; cp paint/doll-face.png paint/doll-knit.jpg dist/
cp $R/assets/doll/h-doll-slim-half-light-packed.glb dist/game-doll.glb; cp $S/mrs-birdsong-r02.glb $S/mrs-birdsong-r02-skin.bin $S/felt-grain.webp $S/draco/draco_decoder_gltf.js $S/draco/draco_decoder_gltf.wasm dist/
NODE_PATH=$R/game/node_modules $R/game/node_modules/.bin/esbuild main.js --bundle ${MIN---minify} --format=esm --target=safari15.4 --supported:top-level-await=true --outfile=dist/b.js --log-level=warning

printf "test.html\n" > dist/.assetsignore
python3 -c "h=open('page.html').read();open('dist/index.html','w').write(h);open('dist/test.html','w').write(h.replace('/*TEST*/','window.__TEST=1'))"
