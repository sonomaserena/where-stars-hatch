# P3-03H dressed checkpoint scripts (Claude Code)

Report: [P3-03H-claude-checkpoint.md](../../../../../research/phase-3/03-assets/P3-03H-claude-checkpoint.md). Blender 4.3.2; SciPy and Pillow on `PYTHONPATH`.

1. `python3 knit_maps.py <work>` writes the original knit maps. `python3 feature_mask.py <Meshy base-colour image> <work>/feature-mask.png` writes the painted-feature mask.
2. `H_WORK=<work> H_FACE=<facial-study.blend> H_OUT=<out> blender -b <hybrid-body.blend> --python-use-system-env --python h_build.py` writes `h-dressed.blend` and `build-log.json`.
3. `H_OUT=<out> blender -b <out>/h-dressed.blend --python h_render.py` renders the 20 views. Optional settings: `H_BARE=1` for the P3-03G control, `H_COLOR=r,g,b` with `H_TAG` for a colourway.
4. `python3 contrast.py <renders>`, then `blender -b <out>/h-dressed.blend --python motion_check.py`. `inside_probe.py` cross-checks the underarm overlap.

The inputs and outputs are private Meshy derivatives. Keep them outside Git.

## Later rounds (seated refinement, trousers, finishing pass)

Each step reads the previous working copy and writes a new one; none overwrites its input.

5. Seated refinement: `H_KNEE_IT=150 H_LAM=.63 H_MU=-.64 H_ITERS=50 H_DETAIL=0 H_OUT_BLEND=<new> H_REPORT=sit-refinement-v2.json blender -b <in> --python-use-system-env --python sit_fix.py`. `sit_verify.py` (run from this folder) re-counts self-crossings and the seat minimum.
6. Gentler sit: `KS=.72 H_OUT_BLEND=<new> H_REPORT=sit-pose.json blender -b <in> --python sit_pose.py`, then step 5 again on its output.
7. Trousers and garment key transfer: `H_OUT_BLEND=<new> H_REPORT=trousers.json blender -b <in> --python-use-system-env --python h_trousers.py`.
8. Finishing pass, in this order:
   - `H_OUT_BLEND=<new> H_BAKE_DIR=<new>/bakes H_REPORT=finish.json blender -b <in> --python-use-system-env --python h_finish.py` removes skin hidden under the clothes, turns the garments' rim thickness into geometry with every shape key kept, bakes the procedural fabrics and skin roughness into images, and gives the hair a colour attribute.
   - `blender -b <new>.blend --python h_export_fix.py`, then `blender -b <new>.blend --python h_hair_fix.py` fold sheen strength into colour (glTF has no separate sheen weight), restore the hair's warm sheen tint and name each mesh after its object.
   - `H_GLB=<file>.glb blender -b <new>.blend --python h_export.py` writes the game file.
9. Checks: `python3 glb_weight.py <file>.glb glb-weight.json` gives the triangle and byte breakdown. `H_GLB=<file>.glb H_OUT=<dir> blender -b --python glb_reimport.py` reimports into an empty scene and renders the Review clip. `vis_check.py` (flat-colour views, `H_OUT`, `H_REPORT`) on the before and after files, then `python3 vis_diff.py <before> <after> <diff-dir>`, finds holes and newly visible skin. `underarm_check.py` counts sweater points buried in the skin. `poke_check.py` and `underarm_debug.py` are diagnostics described in the report.
