# Adaptive seating | reproduction and private handback

Start with Review/close-stages.jpg and Review/game-stages.jpg. Read each sheet left to right, top to bottom. The matching close.mp4 and game.mp4 play the entire sequence at the authored 24 fps. Close and gameplay views share frame numbers and timing. The two seated PNGs compare the packed material in native Blender and after importing the continuous GLB.

Open sequence.blend in Blender 4.3.2 and play frames 1–241. The timeline markers locate the five phases. The paired skeletal and corrective actions are editable in the NLA editor. The original integrated rig has a separate accepted file. The inherited in-file notes describe that earlier four-action rig. Here the native file holds the adapted fixture and one interaction. sequence.glb carries the continuous character motion. segments.glb carries Approach, Sit down, Seated idle, Stand and Walk away with a shared world origin. Both exports omit the fixture and staging.

Measurements/summary.json compares this fixture against the accepted low chair. samples.csv contains every native frame, contact measures and continuous reimport error. segmented.json covers the five separate exports in one GLB. held.json is the parameter-only high-chair pose and records its collisions. SHA256SUMS covers the private files in this handback.

## Reproduction

In the private handback the scripts are under Recipe. From a research checkout use this directory in place of Recipe in the commands below. Use the private accepted hybrid-body.blend and its hybrid-body.glb from the integrated trial. Use Blender 4.3.2 (embedded Python 3.13.5), standalone Python 3.12.14 with NumPy and Pillow, Blender's SciPy, and FFmpeg. Use an empty private output directory and keep it outside a Git checkout. The following commands assume the current directory contains Recipe and the shell variables MASTER, ACCEPTED_GLB and REF_CSV point to the accepted native rig, GLB and the accepted 25 cm samples.csv. Supply a separate P3_OUTPUT for the held probe.

    export P3_OUTPUT=/path/to/fresh/private/trial P3_HEIGHT=.25 OPENBLAS_NUM_THREADS=1
    mkdir -p "$P3_OUTPUT"
    blender -b "$MASTER" -t 2 --python-exit-code 1 --python Recipe/build.py
    blender -b "$P3_OUTPUT/sequence.blend" -t 2 --python-exit-code 1 --python Recipe/check.py
    blender -b "$P3_OUTPUT/sequence.blend" -t 2 --python-exit-code 1 --python Recipe/segment.py
    blender -b "$P3_OUTPUT/sequence.blend" -t 2 --python-exit-code 1 --python Recipe/view_parity.py
    python3 Recipe/payload.py "$ACCEPTED_GLB" "$P3_OUTPUT"
    python3 Recipe/summarize_adaptive.py "$P3_OUTPUT" "$REF_CSV"
    for view in close game; do P3_WORKBENCH=1 P3_VIEW=$view blender -b "$P3_OUTPUT/sequence.blend" -t 2 --python-exit-code 1 --python Recipe/preview.py; done
    python3 Recipe/encode.py "$P3_OUTPUT"
    python3 Recipe/sheets.py "$P3_OUTPUT" "$P3_OUTPUT/Review"
    mkdir -p "$P3_OUTPUT/held"
    P3_OUTPUT="$P3_OUTPUT/held" P3_HELD_PROBE=1 P3_HEIGHT=.31 P3_FRONT=.25 P3_DEPTH=.28 blender -b "$MASTER" -t 1 --python-exit-code 1 --python Recipe/build.py

config.py supplies the 35 cm depth, 7.5 cm offset and 12° heading by default. The separate held probe changes furniture dimensions and evaluates frame 121 with the same recipe. The full-rate check creates large transient private vertex arrays used by the segment verifier. Run in the order shown. probe.py provides anatomical masks and a separate optional exploratory pose scan. Private evaluation and the existing licensing qualifications apply.
