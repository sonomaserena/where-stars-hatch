#!/bin/sh
# Cuts the Green Overalls, packs it, thins it for the phone and prints its fingerprints for game/build.mjs. Run from anywhere.
# Needs NumPy, SciPy, Pillow, opencv-python-headless and, once: (cd game && npm ci && npm i --no-save draco3dgltf @gltf-transform/functions@4) and npm i in asset-foundry/felt-yarn-character/scripts
set -e; cd "$(dirname "$0")/../../.."; name=player-outfit-green-overalls; box=$(mktemp -d)
python3 experiments/player-outfits/green-overalls/make.py "$box/cut.glb"
node experiments/player-yarn/pack.mjs "$box/cut.glb" "assets/residents/$name.glb"
(cd game && node tools/bake-light.mjs $name)
sha256sum assets/residents/$name.glb assets/residents/light/$name.glb assets/residents/light/$name-shade.bin
