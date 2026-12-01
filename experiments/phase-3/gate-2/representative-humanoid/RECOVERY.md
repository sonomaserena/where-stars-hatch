# Recover and inspect Vesper

Use Blender 4.3.2 with its bundled glTF 4.3.47 exporter. From this experiment directory, open Vesper.blend. The three textile images are packed. Idle is enabled on load. In the NLA editor the rig and facial shape-key datablocks each have named tracks. For a synchronized preview enable the same track on each owner, as shown in source/evidence.py. The rig owns the skeletal keys. Shape-key actions drive Greet. The studio camera, sweep and lights are separate objects.

Verify the archive and export twice into new directories with the following commands. The master is the input to each clean export. The bake reconstructs each packed input and the export script checks every packed PNG byte before exporting.

```bash
sha256sum -c SHA256SUMS
recovery_dir="$(mktemp -d)"
for run in a b; do
  mkdir -p "$recovery_dir/$run"/{source,maps}
  cp Vesper.blend "$recovery_dir/$run/"
  cp source/{bake,export}.py "$recovery_dir/$run/source/"
  (
    cd "$recovery_dir/$run" || exit 1
    python source/bake.py &&
    blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/export.py -- "$PWD/Vesper.glb"
  ) || exit 1
done
python source/audit_export.py "$recovery_dir"/{a,b}/Vesper.glb
blender -b "$recovery_dir/b/Vesper.blend" -t 2 --python-exit-code 2 -P source/edit_probe.py -- "$recovery_dir/b/edit-probe.blend"
```

The selected objects are the rig and all 64 character meshes tagged with bind. The source uses metres, right-handed Blender Z-up and character forward −Y. The GLB uses glTF +Y up and character forward +Z. Smoothing and remesh are applied in the master. The exporter keeps the armature and morphs, authored normals, UVs, four-component tangents with handedness, up to four influences, and the selected materials' embedded images. Joint and morph animations are sampled every frame at 24 fps. Same-named NLA tracks merge into each clip and slide to time zero. Compression and optimization of animation keys are disabled. The exporter reported an unavailable optional Draco library during startup. The GLB uses ordinary uncompressed geometry. Exact options are in [export.py](source/export.py).

To inspect the delivered candidate, run these commands in a disposable experiment copy. They write derived evidence. Each process starts by reopening the saved master.

```bash
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/verify.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/blends.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/evidence.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/control_view.py
blender -b Vesper.blend -t 2 --python-exit-code 2 -P source/portrait.py
for clip in Greeting Walk; do
  ffmpeg -framerate 24 -i "/tmp/p3seq-$clip/%03d.png" -c:v libwebp_anim -quality 78 -loop 0 -y "evidence/motion/$clip-transition.webp"
done
```

The optional ground capture expects the sibling shared directory from this repository. To reconstruct the procedural starting geometry separately, use another fresh copy of the experiment, run python source/bake.py, then blender -b -P source/build.py followed by blender -b Vesper.blend -P source/rig.py. These commands replace the master **in that copy**. The saved master is the recovery authority. Identical bytes from a full geometry reconstruction have not been established.

Clean reopen and the disposable edit passed. Two exports agreed on all JSON, embedded images, skinning, positions, morph and animation bytes. Four binary bytes differ, confined to two components of one sweater tangent. The exporter’s last decimal of tangent precision changed. The exact triggering implementation detail was not isolated. The two hashes, vertex and component deltas are in [the binary audit](evidence/export-audit.json). The delivered file is run A. A later engine comparison requires a new founder decision after the blend failure documented in the [report](../../../../research/phase-3/03-assets/P3-03F-humanoid.md).
