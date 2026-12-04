# P3-03H dressed checkpoint scripts (Claude Code)

Report: [P3-03H-claude-checkpoint.md](../../../../../research/phase-3/03-assets/P3-03H-claude-checkpoint.md). Blender 4.3.2; SciPy and Pillow on `PYTHONPATH`.

1. `python3 knit_maps.py <work>` writes the original knit maps. `python3 feature_mask.py <Meshy base-colour image> <work>/feature-mask.png` writes the painted-feature mask.
2. `H_WORK=<work> H_FACE=<facial-study.blend> H_OUT=<out> blender -b <hybrid-body.blend> --python-use-system-env --python h_build.py` writes `h-dressed.blend` and `build-log.json`.
3. `H_OUT=<out> blender -b <out>/h-dressed.blend --python h_render.py` renders the 20 views. Optional settings: `H_BARE=1` for the P3-03G control, `H_COLOR=r,g,b` with `H_TAG` for a colourway.
4. `python3 contrast.py <renders>`, then `blender -b <out>/h-dressed.blend --python motion_check.py`. `inside_probe.py` cross-checks the underarm overlap.

The inputs and outputs are private Meshy derivatives. Keep them outside Git.
