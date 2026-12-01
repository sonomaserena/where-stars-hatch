# Recover Vesper G

Open **Vesper.blend** for the final editable candidate. **art-checkpoint.blend** is the pre-weighting checkpoint. Both include the rig, editable coil meshes, painted face colors, mesh shape keys, editable NLA actions and packed textures. Recover in a disposable checkout of the branch. Start in the refinement experiment directory. The sibling representative-humanoid directory supplies the immutable F input. Use the installed Blender 4.3.2 with bundled glTF add-on 4.3.47.

```sh
sha256sum --quiet -c SHA256SUMS
(cd ../representative-humanoid && sha256sum --quiet -c SHA256SUMS)
bash source/recover.sh
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/verify.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/blends.py
```

recover.sh creates two independent temporary directories, copies the untouched master and scripts, regenerates all three map files, verifies each packed PNG against its bake, exports twice, aligns clip signs, compares bytes and writes the first candidate to Vesper.glb in the disposable checkout. Its last line gives the clean work directory. The edit probe saves and reopens a separate master after increasing cuff radius by 10% and changing a hand rotation key. Source/edit_probe.py and evidence/edit.json record the actual values. The exporter's optional Draco library is unused. Blender's package build hash reports Unknown. External Python 3.12.14, NumPy 2.3.5 and Pillow 13.0.0 generate the maps and operate on the GLB. Blender embeds Python 3.13.5. Rendering uses CPU Cycles, AgX, two threads and disabled denoising. See source/studio.py for exact camera and lighting conditions.

The clean export uses one Blender thread. It selects only the rig and 68 bind-tagged meshes. Geometry modifiers were applied before the F master was saved. Armature and morph evaluation remain editable. Metres, glTF +Y up, character forward +Z, authored normals, four-component tangents, UVs, four skin influences, PNG data textures and 24 fps one-frame NLA sampling follow F. Source/export.py contains the actual options. The subsequent Python step, source/align_clip.py, chooses each stream’s first-sample quaternion hemisphere relative to that node’s rest quaternion. For these files only Walk / Thigh.L is changed. All 33 keys are multiplied by −1, uniformly. Identical sample orientations, sampler times, within-action motion and NLA fade policy are preserved. The operation is for this asset’s dense float VEC4 rotation streams. Raw native and final digests are archived separately.

To reproduce the original fault isolation, copy the original F master, GLB, source/blends.py and source/studio.py into a fresh directory with the same structure, create evidence/motion, and run the original blends.py with that master. Save the resulting evidence directory. Run the G align_clip.py on that **disposable copy** of the F GLB and repeat the original replay. The G rotation_probe.py reads the master, candidate and source-relative evidence paths, so copy it into the disposable source directory before running it against that experiment. evidence/baseline preserves the original and sign-only measurements.

To reconstruct the G master in a disposable checkout, keep the sibling F source tree and run the following from this directory. These commands replace only the disposable G outputs.

```sh
blender -b ../representative-humanoid/Vesper.blend -t 2 --python-exit-code 2 -P source/art.py
blender -b art-checkpoint.blend -t 2 --python-exit-code 2 -P source/checkpoint.py -- art
blender -b art-checkpoint.blend -t 2 --python-exit-code 2 -P source/garment.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/checkpoint.py -- refined
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/evidence.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/portrait.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/gait.py -- gait-final.json
```

Preview one action by enabling its named NLA track on the rig and the facial shape-key owners, as in evidence.py. Master sequences are rendered to /tmp/p3gseq-Greeting and /tmp/p3gseq-Walk and encoded using FFmpeg 7.1.5 at 24 fps, libwebp_anim, quality 82, loop 0. blends.py reconstructs ordered tracks separately on the native and reimported rig, with a 6-frame ramp on both ends. Its gzipped CSV records all joint heads in metres and rest-compensated deformation rotations (w,x,y,z) frame by frame. Rotation error is the shortest unsigned angle in degrees. Source/verify.py instead compares independent clips and surfaces using bind-pose nearest vertices.
