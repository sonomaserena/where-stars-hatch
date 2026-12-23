#!/bin/bash
# fetch.sh <folder> <short task id> <model url> [prop | head | bust]: keep the sculpt, slice it and draw its clay sheet (evidence/clay-<id>.jpg)
set -e; d=assets/$1/meshy/$2; mkdir -p $d assets/$1/evidence
curl -sSfL -m 100 -o $d/model.glb "$3"; sha256sum $d/model.glb
python3 experiments/resident-sculpts/gaps.py $d/model.glb | sed 's/np.float64(\([^)]*\))/\1/g' > $d/gaps.txt &
blender -b --factory-startup -t 2 -P experiments/resident-sculpts/clay.py -- $d/model.glb assets/$1/evidence/clay-$2.jpg $4 2>&1 | grep -E "REPORT|Error"; wait; cat $d/gaps.txt
