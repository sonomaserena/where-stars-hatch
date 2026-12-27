#!/bin/bash
# After make.py and fit.py: the stitches and colours, the face, the phone's size and the skin. From the repository root: bash experiments/felt-juniper/finish.sh
set -eu
F=experiments/felt-juniper; P=asset-foundry/felt-yarn-character/scripts; W=${WORK:-$(mktemp -d)}
python3 $F/clips.py assets/juniper/rigged/CH-20-juniper-rigged-r01.glb $F/juniper_textured.glb "$W/moving.glb"
python3 $F/print.py "$W/moving.glb" "$W/printed.glb"
python3 $F/face.py $F/juniper.json "$W/printed.glb" "$W/acting.glb"
sed "s/'Body colour': \[1024, 82\]/'Body colour': [2048, 74]/" $P/slim.mjs > $P/.slim-juniper.mjs; trap 'rm -f $P/.slim-juniper.mjs' EXIT          # the knitting is all colour, so it keeps the full picture
node $P/.slim-juniper.mjs "$W/acting.glb" "$W/small.glb"
python3 $P/weld.py "$W/small.glb" $F/juniper.glb
ls -l $F/juniper.glb
