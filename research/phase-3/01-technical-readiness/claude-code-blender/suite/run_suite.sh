#!/bin/bash
# Disposable Blender capability suite. Usage: run_suite.sh [OUTDIR]  (default: a new temp dir; never inside the repo)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:-$(mktemp -d -t wsh-blender-suite.XXXX)}"; mkdir -p "$OUT"
B=(blender -b --factory-startup -noaudio); LOG="$OUT/suite.log"; : > "$LOG"
step(){ local name="$1"; shift; local t0=$(date +%s.%N); "$@" >> "$LOG" 2>&1; local rc=$?
  printf '%-22s rc=%s  %6.2fs\n' "$name" "$rc" "$(echo "$(date +%s.%N) - $t0" | bc)" | tee -a "$OUT/steps.txt"; }
step probe        "${B[@]}" --python "$HERE/probe.py"
step build        "${B[@]}" --python "$HERE/build.py"   -- "$OUT/master.blend"
step reopen_edit  "${B[@]}" --python "$HERE/modify.py"  -- "$OUT/master.blend" "$OUT/edited.blend"
step export_glb_a "${B[@]}" --python "$HERE/export.py"  -- "$OUT/master.blend" "$OUT/a.glb" GLB
step export_glb_b "${B[@]}" --python "$HERE/export.py"  -- "$OUT/master.blend" "$OUT/b.glb" GLB
step export_gltf  "${B[@]}" --python "$HERE/export.py"  -- "$OUT/master.blend" "$OUT/sep.gltf" GLTF_SEPARATE
step reimport_cmp "${B[@]}" --python "$HERE/compare.py" -- "$OUT/master.blend" "$OUT/a.glb"
step cycles_512_a "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/cycles_a.png" CYCLES 512 64 12
step cycles_512_b "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/cycles_b.png" CYCLES 512 64 12
step cycles_rest  "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/cycles_rest.png" CYCLES 512 64 1
step cycles_1080  "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/cycles_1080.png" CYCLES 1080 128 12
X=(xvfb-run -a -s "-screen 0 1280x1024x24")
step gl_driver    "${X[@]}" "${B[@]}" --python "$HERE/gpuinfo.py" -- "$OUT/edited.blend"
step eevee_512    "${X[@]}" "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/eevee.png" BLENDER_EEVEE_NEXT 512 64 12
step workbench    "${X[@]}" "${B[@]}" --python "$HERE/render.py"  -- "$OUT/edited.blend" "$OUT/workbench.png" BLENDER_WORKBENCH 512 16 12
step img_compare  "${B[@]}" --python "$HERE/imgcheck.py" -- "$OUT/cycles_a.png" "$OUT/cycles_b.png" "$OUT/eevee.png" "$OUT/cycles_rest.png"
grep -E '^(PROBE|BUILD|MODIFY|COMPARE|RENDER|GPUINFO|IMGCHECK) ' "$LOG" > "$OUT/results.txt"
( cd "$OUT" && sha256sum master.blend edited.blend a.glb b.glb sep.gltf sep.bin cycles_a.png cycles_b.png eevee.png > hashes.txt )
grep -cE 'Traceback' "$LOG" | sed 's/^/tracebacks: /' | tee -a "$OUT/steps.txt"
echo "outputs: $OUT"
