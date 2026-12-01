# P3-03G · Vesper refinement and interchange recovery

**Return for founder review.** Vesper’s raised sweater now follows the sleeve without pulling the lower sidewall into a spike. The reconstructed Walk fades pass the predeclared joint and rotation tolerances in Blender. The facial, hair and clothing refinements are visible at close range. Their artistic sufficiency remains a founder judgment. Foot drift persists. The GLB is archived as a diagnostic candidate. Gate 2 remains open.

![Revised Vesper, dusk portrait and peak Greeting](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/review.jpg)

[Editable final master](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/Vesper.blend) · [Diagnostic GLB](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/Vesper.glb) · [Qualified F closeout](P3-03F-qualified-closeout.md) · [Experiment, scripts and evidence](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/)

## Controlled baseline

**Observed.** Recovered the [immutable F master and experiment](https://github.com/sonomaserena/where-stars-hatch/tree/4f207052bc3161663705cb2c20a96ac03ad8b594/experiments/phase-3/gate-2/representative-humanoid), verified its checksum manifest, saved and reopened a disposable cuff and action-key edit, and rendered the original using its saved Cycles studio. Source-relative scripts and images were confined to the new directory. The original verification script reproduced the Walk entry and exit discrepancies of 0.754927 m and 0.758797 m. The original peak wave again showed a pointed wedge below the right arm. Matched camera scale, orthographic framing, neutral and dusk lighting, palette, exposure and 24 fps were retained. A supplementary rear three-quarter view exposes the nape. Tool versions match F. [Baseline captures, rotation probe and audits](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/baseline/)

## Artistic checkpoint

**Observed.** Before changing garment weights, the recovered master received a narrower eye opening, skin-colored upper lid surfaces, a softer brow arc and slightly fuller cheek planes. The result reads as more relaxed in the front portrait while keeping the original skin colors, broad nose, mouth and greeting expression. Neighboring coils now sweep in small groups with varying extension and orientation. Knit yoke and star pins remain recognizable. Fuller trouser legs gather above the ankles and crossed laces sit on the boot uppers. The original hand stays visible above the cuff. Its fingers still merge visually at gameplay distance. The skull profile and body proportions remain close to F.

**Deviation / artistic judgment pending.** The eye rim still reads as graphic linework and the gaze can appear fixed. The crown is less even up close, but the overall hair mass still reads as a compact cap, especially from the rear. The changes are subtle at 4.4 m. An aggressive simplification of the coils would have changed the subject being tested. These edits apply to Vesper alone. Her complexion, features, hair, clothing and proportions define no standard for other residents.

The contact sheet places F above the art checkpoint. Individual frames include front, profile, three-quarter, rear, face, gameplay and Greeting under the documented presets. [Matched original](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/baseline/) · [Matched visual checkpoint](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/art/) · [Final matched renders](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/refined/)

![Matched close, full, rear and expression views](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/art-comparison.jpg)

## Raised-sleeve investigation

**Observed and corrected under the tested poses.** In the original mesh the peak wave moved a sidewall vertex at z=0.794 m from x=−0.287 m to −0.495 m. That vertex carried 40.15% right forearm and 5.75% upper-arm influence. Its position on the lower torso had fallen inside the original coordinate-based sleeve weighting formula. The correction transfers the unwanted influence to the spine below the armhole and tapers back into the existing blend across the gusset. The test held rest geometry, topology, armature, pose and cuff binding fixed. The maximum absolute lateral movement in the measured lower-sidewall region fell from 207 mm to 18 mm, including the intended movement from the spine.

At anticipation, lift, both wave extremes and return, the sleeve keeps its volume, hand and cuff together. A compact crease remains beneath the armpit. The pointed lower fold disappears in the master and after reimport. Consecutive frames and paired transition captures show no obvious separation or new clipping in the tested view. Exhaustive clearance under arbitrary poses remains unmeasured. [Weight and displacement probe](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/sidewall.json) · [Consecutive cuff frames](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/cuff-consecutive.jpg) · [Complete source Greeting](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/motion/Greeting.webp)

The five frames below show the original wedge, revised master, revised reimport, and the matched source/imported Walk entry midpoint.

![Matched garment and Walk checks](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/correction-review.jpg)

## Walk transition diagnosis

**Observed causal mechanism for this reproduction.** At Walk entry the exported left-thigh quaternion occupied the opposite hemisphere from the same node in Idle. The reimported local left-thigh Walk quaternion likewise had negative W near −0.981 while Idle had positive W near 1. A quaternion and its negative represent the same isolated rotation. Their components differ when treated as values to blend across actions. That distinction explains why individual poses could pass while the reconstructed NLA fade produced a leg flip.

A controlled test changed just the sign of all four components at each of the 33 left-thigh Walk samples in the existing F GLB. No joint, inverse bind, rest matrix, other channel, interpolation mode, sampling time, track order or blend duration changed. The original measurement fell to 0.0000281 m over the whole Walk sequence. This identifies cross-clip sign choice as sufficient to trigger and remove the observed discrepancy in this Blender pipeline. Internal responsibility among library implementations and behavior in other consumers remain **inconclusive**. [Local and encoded quaternion samples](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/baseline/rotation.json) · [Single-variable replay](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/baseline/sign-only.json)

**Export accommodation.** The revised recipe chooses each exported rotation stream’s hemisphere relative to its node’s rest quaternion. Only Walk / Thigh.L required a sign change. Both actions and both six-frame fades remain independently editable and replayable. This is an explicit post-export compatibility step. The native exporter continues to emit its original sign convention. [Implementation](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/source/align_clip.py)

**Observed parity.** Limits recorded before correction were 0.0001 m position, 0.05° rest-compensated rotation, and 0.0001 morph or skin weight. These exceed the original successful micrometre-scale numerical errors while remaining visually negligible at the matched camera. Ordered NLA strips start the overlay at timeline frame 13 with six-frame, 0.25 s entry and exit fades. All 15 joint heads and deformation rotations were compared at every frame, in the same world basis. The source and imported mouth weights agree throughout.

| Sequence | Frames | Entry / exit midpoint max of original five markers | Maximum across all joints and frames | Maximum rotation |
| --- | ---: | ---: | ---: | ---: |
| Idle → Greeting → Idle | 88 | 0.0024 / 0.0030 mm | 0.0107 mm | 0.00173° |
| Idle → Walk → Idle | 56 | 0.0195 / 0.0281 mm | 0.0281 mm | 0.01278° |

[Frame-by-frame CSV with source and imported transforms](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/transition-frames.csv.gz) · [Transition summaries](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/blends.json) · [Master and reimport frames](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/motion/)

## Contact, complexity and regression

**Observed improvement with residual deviation.** The original f9 passing sole reached z=0.00299 m against a floor at 0.015 m. Across all 33 frames the deepest original penetration was 15.90 mm. A small vertical adjustment at the nine existing Walk pelvis keys brings the lower sole to z=0.017 m at those keys. Maximum penetration over the revised cycle is 1.71 mm between keys. Lower-sole fore–aft center excursion on the right support portion remains 176 mm in both masters. This in-place gait has no foot lock or travel-speed compensation. [Before](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/gait-baseline.json) · [After](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/gait-final.json) · [Walk sequence](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/motion/Walk.webp)

| Stored asset measurement | F | G |
| --- | ---: | ---: |
| Triangles | 345,132 | 347,676 |
| Character meshes | 64 | 68 |
| Joints / materials | 15 / 19 | 15 / 19 |
| Morph inventory | 14 meshes × 1 Greet target | 14 meshes × 1 Greet target |
| Embedded images | 3 × 1024² | 3 × 1024² |
| Packed master, bytes | 5,995,684 | 6,082,432 |
| GLB, bytes | 12,642,688 | 12,720,288 |

**Observed.** Four coil fields account for 165,856 triangles, about 48% of the revised total. The added surfaces are two fitted lids and two boot-lacing meshes. Geometry counts establish a substantial cost concentration in the hair. Runtime throughput, draw calls and suitability for a resident population remain untested.

**Observed recovery and regression.** Clean-directory recovery, saved/reopened cuff and rotation-key edits, and byte comparison of baked and packed PNGs succeeded. All three exported image channels match the original raster samples. The normal-off and constant-roughness diagnostic captures retain the expected distinction at textile scale. Across 15 sampled Idle, Greeting and Walk poses, maximum joint-head error was 0.00131 mm. Maximum surface error was 0.00356 mm for 193 points on each of 14 surfaces, including the new lids and laces. Maximum sampled skin-weight delta was 0.0000325. All 14 sampled facial-channel values agreed at those times. Rest bounds matched to 0.0003 mm. These are Blender authoring and reimport results. [Pose and geometry audit](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/parity.json) · [Packed materials and binary inventory](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/export-audit.json) · [Disposable edit](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/edit.json)

**Observed byte reproduction in this run.** Two fresh F exports both matched the archived F run B. Comparison against the delivered F run A reproduced the four changed bytes at sweater tangent 8174. The historical fluctuation’s internal cause remains **inconclusive**. Two clean G exports using one Blender thread were byte-identical both before and after quaternion alignment. This establishes exact reproduction for these two runs. It does not isolate thread count as the cause of F’s historical drift. Archived diagnostic SHA-256 is `b5180fd085190fddb85d07896dd4d1beb06d015f1872a57307019e57bf25eef6`. [F tangent localization](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/baseline/archived-vs-recovered.json) · [G native export digests](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/evidence/export-steps.txt)

**Founder decision.** Accept or return this visual refinement and the bounded Blender technical recovery. The diagnostic candidate is available for that review. Any cross-engine comparison, further resident design or production decision requires separate authorization. Gate 2 remains open. [Recovery commands](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/RECOVERY.md) · [Provenance](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/PROVENANCE.md) · [Investigation and resource ledger](../../../experiments/phase-3/gate-2/representative-humanoid-refinement/LOG.md)
