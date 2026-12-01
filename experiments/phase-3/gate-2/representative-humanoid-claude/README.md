# Odu: Claude Code's P3-03F-C evaluation character

An original Celestial Folkcraft doll built from an empty Blender 4.3.2 scene by scripts, for founder visual review only. The report is [P3-03F-Claude-humanoid.md](../../../../research/phase-3/03-assets/P3-03F-Claude-humanoid.md) and the rights register is [RIGHTS-AND-PROVENANCE.md](RIGHTS-AND-PROVENANCE.md).

- `master/odu_master.blend` is the authoritative editable master, with textures, actions and copies of the build scripts packed inside. `master/textures/` holds the knit bake source (height) and the maps derived from it. `*_params.json` record every procedural parameter.
- `export/odu_candidate.glb` is the candidate export; `odu_candidate_recipe.json` is its exact exporter settings.
- `scripts/` contains the authoring scripts (`build_appearance.py`, `rig_animate.py`), export and verification (`export_glb.py`, `verify_glb.py`, `compare_masters.py`, `compare_glb_content.py`), evidence rendering (`render_views.py`, `anim_evidence.py`, `knit_diag.py`, `joint_markers.py`, `contact_sheet.py`) and the metered runner `run_blender.sh`. After the master was built, the `beauty` camera in `scripts/render_views.py` was reframed (lens 72 mm). The copy embedded in the master still has the earlier 50 mm lens.
- `renders/` has numbered overview sheets (start with `00_` and `01_`); the `final/`, `checkpoint/`, `poses/`, `knit/` and `animation/` folders (frames plus GIFs); and `iterations/` (look-development frames that drove the corrections).
- `evidence/` holds verification JSON, the machine meter, joint markers, edit-demo readbacks, the build script at checkpoint and `hashes.sha256`.

To rebuild from a clean directory:

```
blender -b --factory-startup --python scripts/build_appearance.py -- out
blender -b out/odu_appearance.blend --factory-startup --python scripts/rig_animate.py -- out
blender -b out/odu_master.blend --factory-startup --python scripts/export_glb.py -- out/odu_candidate.glb
```
