# Writes dist/: index.html for the phone, test.html for pictures. Needs game/node_modules (npm ci in game/).
# The models are only remade when models.mjs changes; FRESH=1 bash build.sh remakes them all.
set -e
cd "$(dirname "$0")"; mkdir -p dist/pbr; R=../..; S=$R/assets/residents
[ models.mjs -nt dist/doll.glb ] || [ -n "$FRESH" ] || [ ! -f dist/boulder.glb ] && node models.mjs dist || true; cp $R/assets/textures/pbr/*.jpg dist/pbr/; cp $R/assets/trees/*-trunk.bin dist/; cp $R/assets/nest/garden/* $R/assets/trees/garden/grove-*.bin dist/; cp paint/doll-face.png paint/doll-knit.jpg dist/; cp $R/assets/starpost/PRP-023-starpost-r01.glb dist/starpost.glb; cp $R/assets/starpost/PRP-023-starpost-r01.jpg dist/starpost.jpg
cp $R/assets/doll/h-doll-slim-half-light-packed.glb dist/game-doll.glb; cp $S/mrs-birdsong-r02.glb $S/mrs-birdsong-r02-skin.bin $S/felt-grain.webp $S/draco/draco_decoder_gltf.js $S/draco/draco_decoder_gltf.wasm dist/
export NODE_PATH=${NODE_PATH:-$PWD/$R/game/node_modules}
"$NODE_PATH/.bin/esbuild" main.js --bundle ${MIN---minify} --format=esm --target=safari15.4 --supported:top-level-await=true --outfile=dist/b.js --log-level=warning

printf "test.html\nbake.html\n" > dist/.assetsignore

bash moon-garden/check.sh
bash moon-garden/build.sh
bash gardener/build.sh
bash juniper/build.sh
(cd characters && npm ci --ignore-scripts --no-audit --no-fund && python3 build.py)
convert "$R/concept-art/branding/BRD-001-wordmark-r01.png" -crop 900x480+510+126 +repage -resize 600 -strip -quality 82 dist/title.jpg
python3 directory.py
node --test characters/preview.test.mjs directory.test.mjs
