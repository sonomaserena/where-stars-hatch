# Godot Web shared engineering controls

Godot 4.7.2 stable, GDScript, single-threaded Web Compatibility and WebGL2. The [results report](../../../../research/phase-3/03-assets/P3-03D-godot.md) links the immutable distributions and documents the first pass, animation import retry and founder session.

## Build or inspect

Use the pinned editor `4.7.2.stable.official.ed1daf0bf`, Python 3.12.14 and the existing official `4.7.2.stable/web_nothreads_release.zip` on Godot's data path. The builder verifies its SHA-256. For a workspace without the ZIP, see the [approved Gate 1 acquisition and verification record](../../../../research/phase-3/02-compatibility/godot-evidence/template-acquisition.txt). Preserve the full notices distributed in the output. The frozen source files stay in the sibling `shared/` directory.

Run from the research checkout root. Use `2731ffb5ac471369f6c178f4918448108a9ba3fe` for the corrected build or `a5d8fc59b951e558b350ff2af663a22574ea332a` for the first pass.

```sh
root=experiments/phase-3/gate-2/godot
source_commit=2731ffb5ac471369f6c178f4918448108a9ba3fe
work=$(mktemp -d)
mkdir "$work/source"
git archive "$source_commit" "$root" experiments/phase-3/gate-2/shared \
  experiments/phase-3/gate-1/godot research/phase-3/03-assets/fixture-manifest.json |
  tar -x -C "$work/source"
python3 "$work/source/$root/build.py" "$source_commit" "$work/project" "$work/export"
python3 "$root/verify_artifact.py" "$work/export"
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$work/export"
```

The staged project contains the frozen GLBs, native import presets and manifest. Open its `project.godot` in Godot to inspect the imported resources. The GDScript scene instantiates both imported PackedScenes, binds the generated AnimationPlayer, and uses native Camera3D, DirectionalLight3D, Environment and StandardMaterial3D. The HTML shell hosts the Godot canvas and exposes review controls and timing estimates. The export includes native imported resources in the PCK. A fresh import generates different IDs in the two native PackedScenes. For exact distribution recovery, fetch the recorded Pages commit and verify the artifact hashes.

From a second terminal, set `work` to the staging directory printed by `echo "$work"` in the build shell, and set `root` to the experiment path above. Use a fresh output directory for each check. The recorded suite used Chromium 156, Playwright for Python 1.62.0 and Pillow 13.0.0.

```sh
python3 "$root/browser_check.py" http://127.0.0.1:8765/ "$work/baseline" baseline
python3 "$root/browser_check.py" http://127.0.0.1:8765/ "$work/diagnostics" diagnostics
python3 "$root/browser_check.py" http://127.0.0.1:8765/ "$work/touch" touch
```

For independent source recovery, repeat the archive extraction into a clean directory, regenerate the static GLB from the extracted recipe, and run the same build with new stage and output directories. Compare both distributions using `verify_artifact.py FIRST SECOND`. The verifier checks each listed file and all PCK entry MD5 values and reports differing files and entries. The archive under [recovery evidence](evidence/recovery/) preserves the alternate imported scene bytes and metadata from clean rebuilds B and D. To inspect native scene IDs, run the recovery probe after import with `godot --headless --path STAGED_PROJECT --script ABSOLUTE_PROBE_PATH -- EXISTING_OUTPUT_DIR tscn` or use `scn` for uncompressed binary.

```sh
python3 "$work/source/experiments/phase-3/gate-2/shared/make_controls.py"
```
