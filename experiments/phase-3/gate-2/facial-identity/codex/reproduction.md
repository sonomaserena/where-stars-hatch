# Private facial identity and expression study

Open **facial-study.blend** in Blender 4.3.2 and play frames 1–73 at 24 fps. The two facial shape keys and the Blink and smile NLA strip are editable. To change appearance, assign Study | Original, Study | Medium or Study | Deep in the body's material slot. The three materials have packed images. The inherited body correctives remain in the mesh. This file contains the facial take. The accepted integrated reference with its body actions remains in the separate custody archive.

In **Review**, each chronological sheet and matching MP4 compares the three appearances side by side in the same lighting and at the same camera distance. Read the sheets from top to bottom. The two portraits sheets use higher-sample native stills for judging the lids, catchlights, mouth corners and cheeks. The optional quarter views examine the original appearance at an oblique angle. Each separate GLB carries the same take and its named material. Measures contains the numeric comparisons, first-blink probe results and edit/reopen check.

## Reproduce privately

Use the accepted Blender 4.3.2 environment, embedded Python 3.13.5 and standalone Python 3.12.14 with NumPy, Pillow and FFmpeg. Set FACE_OUT to a new private directory outside any Git checkout and copy the accepted hybrid-body.blend into it as disposable.blend. Run from the private package directory. When using the repository scripts, replace Recipe in the commands with the path to this codex directory. The accepted GLB is used as a read-only numerical reference by landmarks.py.

    export FACE_OUT=/path/to/fresh/private/study OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
    blender -b "$FACE_OUT/disposable.blend" -t 2 --python-exit-code 1 --python Recipe/base_color.py
    python3 Recipe/tones.py "$FACE_OUT/original-base.jpg" "$FACE_OUT"
    blender -b "$FACE_OUT/disposable.blend" -t 2 --python-exit-code 1 --python Recipe/closure_probe.py
    blender -b "$FACE_OUT/disposable.blend" -t 2 --python-exit-code 1 --python Recipe/build.py
    for script in verify recover look compare portraits; do blender -b "$FACE_OUT/facial-study.blend" -t 2 --python-exit-code 1 --python "Recipe/$script.py"; done
    python3 Recipe/landmarks.py "$FACE_OUT" /private/reference/hybrid-body.glb
    python3 Recipe/pixels.py "$FACE_OUT"
    python3 Recipe/review.py "$FACE_OUT" "$FACE_OUT/Review"
    python3 Recipe/portrait_plates.py "$FACE_OUT" "$FACE_OUT/Review"

The first full-closure probe is retained as a negative result. closure_probe.py tests candidate endpoints without creating extra expressions. look.py renders each distinct pair of weights once. Identical poses reuse identical native renders for the short hold and mirrored return. There is no generated interpolation in the videos. SHA256SUMS covers the files supplied here. Private evaluation and the prior Meshy licensing qualifications apply to all native scenes, maps, GLBs, movies and stills.
