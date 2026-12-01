#!/bin/bash
# Disposable Blender capability suite. Usage: run_suite.sh [OUTDIR] (empty directory outside Git)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)" || exit 1
OUT="${1:-$(mktemp -d -t wsh-blender-suite.XXXX)}"
[[ -n "$OUT" ]] && mkdir -p "$OUT" || exit 1
if [[ -n "$(ls -A -- "$OUT")" ]]; then
  echo "Refusing nonempty output directory: $OUT" >&2; exit 1
fi
OUT="$(cd "$OUT" && pwd)" || exit 1
B=(blender -b --factory-startup -noaudio --python-exit-code 1)
LOG="$OUT/suite.log"; : > "$LOG" || exit 1
: > "$OUT/steps.txt" || exit 1
failed=0
step(){
  local name="$1"; shift
  local t0 t1 rc
  t0=$(date +%s%3N)
  "$@" >> "$LOG" 2>&1; rc=$?
  t1=$(date +%s%3N)
  printf '%-22s rc=%s  %s ms\n' "$name" "$rc" "$((t1-t0))" | tee -a "$OUT/steps.txt" || failed=1
  if (( rc != 0 )); then failed=1; fi
}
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
grep -E '^(PROBE|BUILD|MODIFY|COMPARE|RENDER|GPUINFO|IMGCHECK) ' "$LOG" > "$OUT/results.txt" || failed=1
for marker in PROBE BUILD MODIFY COMPARE RENDER GPUINFO IMGCHECK; do
  if ! grep -q "^$marker " "$OUT/results.txt"; then
    echo "missing result marker: $marker" | tee -a "$OUT/steps.txt"; failed=1
  fi
done
( cd "$OUT" && sha256sum master.blend edited.blend a.glb b.glb sep.gltf sep.bin cycles_a.png cycles_b.png cycles_rest.png cycles_1080.png eevee.png workbench.png > hashes.txt ) || failed=1
if grep -qE 'Traceback' "$LOG"; then
  echo "Python traceback detected" | tee -a "$OUT/steps.txt"; failed=1
fi
printf 'suite command/output status: %s\n' "$([[ $failed == 0 ]] && echo PASS || echo FAIL)" | tee -a "$OUT/steps.txt" || failed=1
echo "outputs: $OUT"
exit "$failed"
