# Writes dist/, the page for Serena's phone, and dist/test.html for the pictures. Needs game/node_modules.
set -e
cd "$(dirname "$0")"; mkdir -p dist; R=../..; V=$R/asset-foundry/felt-yarn-character/viewer
cp $R/assets/residents/mrs-birdsong.glb $R/assets/residents/mrs-birdsong-skin.bin $R/assets/residents/mrs-birdsong-hat-*.bin $V/felt-grain.webp $V/draco/draco_decoder_gltf.js $V/draco/draco_decoder_gltf.wasm dist/; cp $R/assets/hatchlings/hatchling-axolotl-felt.glb dist/axolotl.glb
NODE_PATH=$R/game/node_modules npx --yes esbuild@0.27.0 main.js --bundle ${MIN---minify} --format=esm --target=safari15.4 --supported:top-level-await=true --outfile=dist/b.js --log-level=warning
python3 -c "h=open('page.html').read();open('dist/index.html','w').write(h);open('dist/test.html','w').write(h.replace('/*TEST*/','window.__TEST=1'));open('dist/bake.html','w').write(h.replace('/*TEST*/','window.__TEST=\"bake\"'))"
