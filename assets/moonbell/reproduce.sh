#!/bin/bash
# Rebuild the Moonbell pilot and regenerate its evidence, from the repository root:
#   bash assets/moonbell/reproduce.sh            # masters, GLBs, checks, renders, comparison, PlayCanvas preview
#   bash assets/moonbell/reproduce.sh --quick    # masters, GLBs and checks only (about a minute)
# Needs Blender 4.3 on PATH, `npm ci` in game/, Playwright with Chromium (for the preview) and ffmpeg (for the films).
set -euo pipefail
M=assets/moonbell; E=$M/evidence; B="blender -b --python-exit-code 1"
quiet() { grep -vE "UNDICI|trace-warnings" || true; }
mkdir -p "$E"

echo "== build: three checkpoint masters (geometry, animation, materials)"
blender -b --factory-startup --python-exit-code 1 --python $M/build_moonbell.py -- $M | grep -E "MOONBELL_BUILD_OK"
echo "== clearance gate, every frame of every clip"
$B $M/moonbell-03-materials.blend --python $M/check_clearance.py -- $E/clearance.json --step 1 | grep -E "^failures"
echo "== Foundry Blender inspection"
$B $M/moonbell-03-materials.blend --python asset-foundry/validators/inspect_blend.py -- $E/inspect-blend.json \
  --expect-object CupA --expect-object CupB --expect-object PearlA --expect-object PearlB --expect-object MoonbellRig \
  --expect-bone Root --expect-bone StemA1 --expect-bone HeadA --expect-bone HeadB --expect-bone SepalB_2 > /dev/null
sed -i "s#\"$(pwd)/#\"#" $E/inspect-blend.json          # keep the report free of machine paths
echo "== export from the master (in memory, never saved) and pack per D-063"
$B $M/moonbell-03-materials.blend --python $M/export_glb.py -- $M/moonbell.glb | grep -E "EXPORT_OK"
node game/tools/pack-model.mjs $M/moonbell.glb $M/moonbell-packed.glb 2>&1 | quiet
echo "== GLB checks"
node asset-foundry/validate.mjs glb $M/moonbell.glb > $E/validate-raw.json 2> >(quiet)
node asset-foundry/validate.mjs glb $M/moonbell-packed.glb > $E/validate-packed.json 2> >(quiet)
node $M/inspect_glb.mjs $M/moonbell.glb $M/moonbell-packed.glb 2> >(quiet) > $E/inspect-glb.txt
node $M/check_packed.mjs $M/moonbell.glb $M/moonbell-packed.glb --json $E/check-packed.json 2>&1 | quiet | tail -1
[ "${1:-}" = "--quick" ] && exit 0

echo "== Blender stills: material views (closed, open, light off) and clay"
$B $M/moonbell-03-materials.blend --python $M/render_views.py -- $E/renders --size 480 --samples 48 | grep RENDER_VIEWS_OK
$B $M/moonbell-03-materials.blend --python $M/render_views.py -- $E/clay --clay --size 480 --samples 32 --states closed,open | grep RENDER_VIEWS_OK
echo "== concept beside render"
python3 $M/compare_concept.py
echo "== PlayCanvas preview: raw vs packed, views, glow, films, phone scale (SwiftShader emulation, not a device)"
node $M/preview/run-preview.mjs $M/moonbell.glb $M/moonbell-packed.glb $E/preview 2>&1 | quiet | tail -1
echo "REPRODUCE_OK"
