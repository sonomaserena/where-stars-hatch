# Issue #7: slimming the doll

Scripts for the slimmer-doll candidates. Results, hashes and limits are in the [P3-04D record](../../../../../research/phase-3/04-engine-comparison/P3-04D-slimmer-doll.md).

- `visibility.py` (Blender): finds triangles never seen in any clip from any camera. Run once in quick mode; only about a tenth of the doll is hidden, so it was not used to cut anything.
- `decimate.py` (Blender): thins each mesh by edge collapse on a copy of the master, with the face protected. Shape keys, skin weights and UVs come through. `plan-half.json` and `plan-third.json` are the two plans tried.
- `h_export.py` (Blender): the recorded P3-03H export, which reproduces the frozen doll byte for byte.
- `transplant.py` (standalone): moves the candidate's meshes into a copy of `h-doll-jog.glb`, keeping every clip, the bind matrices and every image byte-identical.
- `render_compare.py` (Blender): phone-sized Cycles renders for side-by-side comparison.

Order: copy `assets/doll/h-dressed-jog.blend`, run `decimate.py` with a plan, export with `h_export.py` (`H_GLB=<out.glb>`), run `transplant.py`, then `../light-doll.py`.
