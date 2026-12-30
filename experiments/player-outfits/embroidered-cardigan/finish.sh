#!/bin/sh
# Cuts the Embroidered Cardigan, packs it, thins it for the phone and prints its fingerprints for game/build.mjs. Run from anywhere.
# Needs NumPy, SciPy, Pillow, opencv-python-headless and, once: (cd game && npm ci && npm i --no-save draco3dgltf @gltf-transform/functions@4) and npm i in asset-foundry/felt-yarn-character/scripts
set -e; cd "$(dirname "$0")/../../.."; name=player-outfit-embroidered-cardigan; box=$(mktemp -d)
python3 experiments/player-outfits/embroidered-cardigan/make.py "$box/cut.glb"
if [ -n "$CHECK" ]; then cp "$box/cut.glb" "$CHECK"; fi
node experiments/player-yarn/pack.mjs "$box/cut.glb" "assets/residents/$name.glb"
(cd game && node tools/bake-light.mjs $name)
sha256sum assets/residents/$name.glb assets/residents/light/$name.glb assets/residents/light/$name-shade.bin assets/residents/$name-skin.bin assets/residents/light/$name-skin.bin
