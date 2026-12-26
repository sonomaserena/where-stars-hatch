#!/bin/bash
# After make.py and fit.py: the print, the face, the phone's size and the skin. From the repository root: bash experiments/felt-gardener/finish.sh
set -eu
F=experiments/felt-gardener; P=asset-foundry/felt-yarn-character/scripts; W=${WORK:-$(mktemp -d)}
python3 $F/print.py $F/gardener_textured.glb "$W/printed.glb"
python3 $F/face.py $F/gardener.json "$W/printed.glb" "$W/acting.glb"
node $P/slim.mjs "$W/acting.glb" "$W/small.glb"
python3 $P/weld.py "$W/small.glb" $F/gardener.glb
ls -l $F/gardener.glb
