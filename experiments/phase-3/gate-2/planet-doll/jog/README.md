# P3-04B jog scripts

Run with Blender 4.3.2 (`blender -b <file> --python <script> --python-exit-code 1 -- <args>`) or standalone `python3 -I`, as each header says. The [P3-04B record](../../../../../research/phase-3/04-engine-comparison/P3-04B-jog.md) has the results and hashes.

- `author_jog.py` (Blender): poses the Jog clip on a fresh copy of `h-dressed-finished.blend` and saves a new master.
- `verify_jog.py` (Blender): foot contact, clearance, knee range and loop seam.
- `render_jog.py` (Blender): Cycles review stills of the cycle and of the Walk and Idle blends.
- `sample_clip.py` (Blender): samples a clip into glTF node values; `compare_walk.py` checks it against the frozen Walk.
- `glb_clip.py`, `splice_jog.py` (standalone): add the sampled Jog to a copy of the frozen GLB, keeping every existing byte.

Order: author, verify, render, sample Walk and compare, sample Jog (`-- Jog 1 13 0.25 <out.json>`), splice, then `../light-doll.py` on the result.
