#!/usr/bin/env bash
# Run from the refinement directory. Destination must be fresh.
set -eu
out=$(mktemp -d)
for run in a b; do
  dir="$out/$run"
  mkdir -p "$dir/source" "$dir/maps"
  cp Vesper.blend "$dir/"
  cp source/{bake,export,align_clip}.py "$dir/source/"
  (cd "$dir"
   python source/bake.py
   blender -b Vesper.blend -t 1 --python-exit-code 2 -P source/export.py -- "$dir/Vesper.glb" > export.log
   sha256sum Vesper.glb > native.sha256
   python source/align_clip.py Vesper.glb > aligned-channels.txt)
done
python source/audit_export.py "$out/a/Vesper.glb" "$out/b/Vesper.glb" > evidence/export-audit.json
cp "$out/a/Vesper.glb" Vesper.glb
blender -b "$out/b/Vesper.blend" -t 1 --python-exit-code 2 -P source/edit_probe.py -- "$out/b/edit-probe.blend" > "$out/probe.log"
rg '^RECOVERY ' "$out/probe.log" | cut -d' ' -f2- > evidence/edit.json
for run in a b; do
  cat "$out/$run/native.sha256" "$out/$run/aligned-channels.txt"
done > evidence/export-steps.txt
printf '%s\n' "$out"
