#!/bin/bash
# The player's felt, yarn, face and skin, start to finish. From the repository root: bash experiments/felt-player/finish.sh
# Bones and colours come first: experiments/resident-rigs/player_prepare.py, then player_moves.py. Afterwards put the two new hashes in game/build.mjs, and the skin's tone in game/src/core/you.js
set -eu
F=experiments/felt-player; T=asset-foundry/felt-yarn-character; W=${WORK:-$(mktemp -d)}; C=$PWD/$F/player.json; export WORK=$W
python3 $T/scripts/make.py $C; python3 $T/viewer/fit.py $C
python3 experiments/felt-gardener/face.py $C $F/player_textured.glb "$W/acting.glb"          # the Gardener's extra face shapes, on this face
node $T/scripts/slim.mjs "$W/acting.glb" "$W/small.glb"; python3 $T/scripts/weld.py "$W/small.glb" $F/player.glb
python3 $T/scripts/skin.py $C --model $PWD/$F/player.glb --fit --look $F/look.jpg
cp $F/player.glb assets/residents/; python3 $T/scripts/skin.py $C
