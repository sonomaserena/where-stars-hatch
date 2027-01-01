#!/bin/sh
# Cuts the Angler's winter things, packs them and prints the fingerprint for game/build.mjs. PYTHON: one with what the asset record lists.
# Once: npm i in asset-foundry/felt-yarn-character/scripts
set -e; cd "$(dirname "$0")/../.."; box=$(mktemp -d)
${PYTHON:-python3} experiments/resident-rigs/angler_winter.py export "$box/cut.glb"
node experiments/player-yarn/pack.mjs "$box/cut.glb" assets/residents/light/angler-winter.glb
sha256sum assets/residents/light/angler-winter.glb
