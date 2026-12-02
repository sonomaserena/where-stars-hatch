# P3-03G — Portable knee, arm articulation and prop contact

**Founder handback, 2 December 2026.** Keep the original body as the editable shape reference. The tested path is broad regional weights, standard linear skinning, and a single animated morph for deep knee flexion. It preserved the rest silhouette, passed the qualified knee gate through GLB export/reimport, and carried the intended deformation in an independent glTF calculation. The original body still folds into itself at 90°. Disposable arm tests support trying weights and motion fitting before changing topology. No production master was built.

The founder accepted the single-knee experiment with its qualifications and authorized private portability verification, one targeted portable correction if needed, then disposable elbow/shoulder and seated or prop contact tests as capacity permitted. Limits were 30 assistant minutes, 15 active-machine minutes, zero incremental spending and zero Meshy credits. This run exercised hand-to-prop contact. All earlier evidence stays pinned on the research branch. The existing private-evaluation permission and public-delivery qualifications apply. [Accepted weight comparison](https://github.com/sonomaserena/where-stars-hatch/blob/5c8cb0c084b3a22a0dad357c871152d21b581458/research/phase-3/03-assets/P3-03G-codex-single-knee-ab.md)

## What actually travels in the GLB

The 1.70 m doll, original topology, 0.30 m knee pivot, accepted painted weights and measurement band were held fixed. I sampled a one-second bend at 24 fps, from rest through 45° to 90°, with no scaling of body proportions. First I exported only skin, weights and bone motion. It tracked native Blender linear skinning to within 0.024 mm at all five comparison poses. At 90°, it differed by up to **46.57 mm** from Blender Preserve Volume. The weights-only GLB inherited the native linear deep-fold compression regression.

For the **one portable correction**, I measured the native Preserve Volume minus linear displacement at 90° and inverted the weighted linear rotation per vertex to obtain a rest-space morph delta. This sparse shape changes 1,569 vertices by more than 1 µm, maximum 65.69 mm before skinning. Its weight is zero through 45° and ramps to one at 90°. Standard glTF applies the morph before skinning. The clip contains the bone channels and an explicit animated morph-weight channel. There is no runtime Blender driver dependency. The position-only morph adds 22,952 bytes to this diagnostic export. Its large local deltas require checking other motion and blend contexts.

| Knee pose / source | Nonadjacent crossing pairs | Edge stretch p99 | Triangle area retained p1 |
| --- | ---: | ---: | ---: |
| 0°, both reimports | 0 | 1.000 | 1.000 |
| 45°, original narrow linear baseline | 74 | 1.878 | 0.130 |
| 45°, both painted reimports | **0** | **1.394** | **0.501** |
| 67.5°, weights only | 0 | 1.536 | 0.237 |
| 67.5°, one corrective | 0 | 1.665 | 0.359 |
| 90°, original narrow linear baseline | 139 | 2.486 | 0.104 |
| 90°, weights only | 66 | 1.630 | **0.076** |
| 90°, one corrective | **52** | **1.922** | **0.123** |
| 90°, native painted Preserve Volume | 52 | 1.922 | 0.123 |

The corrected GLB meets the earlier deformation criteria against the original narrow-weight baseline. Comparing the two painted exports exposes the trade-off: at 90° the morph improves area retention and reduces crossings, but increases p99 stretch from 1.630 to 1.922. The corrected knee had zero crossings on frames 1–24 and 52 on frame 25. Weights alone had 50 on frame 24 and 66 on frame 25. These counts use nonadjacent triangle pairs over the whole doll, with the original rest-coordinate knee band for deformation ratios. No continuous collision guarantee follows between samples.

**Visual result.** Matched 375 × 547 gameplay rest images with 4.4 m orthographic span were RGB-identical between the exports. Maximum reimport-to-native rest displacement was 0.000030 mm, far below the one-pixel contour tolerance. In matched right-profile crops the corrected knee keeps a fuller outside curve at deep flexion. There is still a visible pinch at the inner 90° fold. The face, hands and rest proportions required no edits. These private geometry views use fixed lights and smooth shading of the measured coordinates. Textured appearance, corrective normals and garment shading were outside this test. [All 50 sampled rows](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/knee_samples.csv) · [Matched view settings](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/views.py)

**Portable verification.** Both GLBs were reimported into empty scenes. Export split 25 vertex records, giving 67,709 records for 67,684 original positions. Correspondence covered every original vertex and restored the complete unordered triangle set. Split records stayed within 1 µm of their matched peers. At 90° the corrected reimport matched native painted Preserve Volume within 0.024 mm maximum vertex displacement. At 67.5° the maximum difference was 2.33 mm; the single linear morph ramp approximates that intermediate shape. A separate Python reader evaluated the actual stored joint hierarchy, inverse binds, weights, sparse target positions and animation keys at five frames. Its worst difference from the reimport was below **0.00009 mm** for either file. No engine or runtime was used. [Export and reimport](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/portable.py) · [Independent GLB evaluator](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/verify_glb.py) · [Reader measurements](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/glb_reader_samples.txt)

One exporter setting materially affected playback. Blender’s scene export initially split bone and morph animation into two clips. Playing the bone clip alone omitted the correction. Disabling per-object animation splitting produced one playable clip with both channels; the script asserts this. A draft one-to-one record-count check also failed on the 25 export splits and was replaced with position, triangle and per-pose split agreement checks. Both were verification fixes using the same correction.

## Elbow, shoulder and hand contact

A separate disposable fixed-body/upper-arm/forearm chain used native linear skinning on the positive-X arm. The short arm and rounded torso are the original shape. I selected distal arm vertices through the separated arm component below the armpit, then solved a surface-connected weight transition across the shoulder. This avoids assigning nearby belly vertices to the arm just because they lie close in space. The broader field moves the fixed shoulder/trunk seeds and widens the forearm transition from 120 to 260 mm. These were tested as a package. Head vertices above 1.13 m had zero displacement in all tested arm poses.

| Native arm pose | Whole-body crossing pairs, narrow → broad | Local edge stretch p99 | Local area retained p1 |
| --- | ---: | ---: | ---: |
| Elbow 45° | 0 → 0 | 1.475 → 1.273 | 0.540 → 0.649 |
| Elbow 85° | **99 → 0** | 1.734 → 1.462 | **0.691 → 0.346** |
| Shoulder lift 35° | 0 → 0 | 1.233 → 1.102 | 0.809 → 0.840 |
| Shoulder lift 65° | 0 → 0 | 1.435 → 1.186 | 0.610 → 0.649 |
| Combined forward reach | **19 → 0** | 1.749 → 1.505 | 0.583 → 0.519 |

The 145 mm scoring neighborhoods are centered on the tested joint, or on the elbow for the reach. In the raised-arm view, the broad field softens the armpit transition and retains the mitten outline. The poorest-area tail at the 85° elbow worsens appreciably even as crossings disappear. That result argues for inspecting local compression under the eventual sweater and across opposing motions. The arm tests were native, without twist, cuffs or exported clips. [Arm rig and weight settings](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/arm.py) · [Pose and contact measurements](../../../experiments/phase-3/gate-2/hybrid-master-diagnostics/codex/portable/arm_samples.txt)

**Contact needed a motion adjustment.** A stationary 130 mm sphere at Blender (0.31, −0.34, 0.89) m provided an external target. With the elbow at 65° and shoulder pitched forward 25°, both weight fields put the mitten 27.7 mm into the sphere. With the broader weights unchanged, reducing shoulder pitch to 16.192° brought the designated hand surface within 0.0024 mm of tangency. All nine sampled approach poses had zero body self-crossings. At the fitted endpoint the nearest surface outside the hand mask cleared the sphere by 110.9 mm. This is a single touch with a sphere. It demonstrates how much pose fitting matters on the short arm; grasp, friction, target tracking, cloth and seat contact remain open.

## Recommendation for a reusable master

1. **Preserve the artistic source and build a separate editable rig candidate upon authorization.** Retain the head profile, smile relief, belly and mitten proportions as locked rest references. Start with broad, anatomically masked weights and native controls that bake to standard glTF joints. Keep editable facial contrast and expression controls separate from skin color.
2. **Use correctives only for measured pose failures.** The knee correction is credible for this clip. Its 90° pinch and 52 crossings make deep seated flexion the next specific problem. Test hip and knee together with a chair and foot targets before freezing loops or promising a seated animation. If a required seated pose still folds, compare a local knee patch against this portable baseline. Preserve the source silhouette, and test exported transitions as well as held poses.
3. **Fit interactions before reshaping the doll.** A shoulder adjustment solved the ball contact while keeping head and limb proportions. For actual props, fit hand/foot targets and bake the resulting motion. Check cuff, forearm-to-belly and clothing clearance, especially at the 85° elbow. Add twists, opposite-side tests and clip blends before considering a reusable rig complete.
4. **Keep authoring and mobile decisions separate.** This diagnostic used the 135,364-triangle bare body. It does not establish an assembled-character budget, inclusive appearance, hair/knit deformation, recovery of a complete master, or mobile performance. Require matched dark-skin face and gameplay checks, editable recovery, and exported visual/deformation parity after adding those components. Gate 2 remains open; no engine selection or permanent construction is authorized by this handback.

## Reproduction and effort

Use existing Blender 4.3.2 (embedded Python 3.13.5), standalone Python 3.12.14 with NumPy/SciPy, and the prior verified bare source. Use a fresh private output directory. Set `P3_SCRATCH` to the directory containing `untextured.glb`, `P3_BASELINE` to the prior `bend.py`, `P3_PAINT` to the prior `knee_weight_ab.py`, and `P3_PRIVATE_OUTPUT` to the private output directory. Run `portable.py` in background Blender, then `python3 verify_glb.py "$P3_PRIVATE_OUTPUT"`. Run `arm.py` and then `views.py` in background Blender. The independent verifier is scoped to these diagnostic files and their sampled channels. The original scripts initialize scratch scenes; no Blender master is saved. [Accepted source scripts](https://github.com/sonomaserena/where-stars-hatch/tree/5c8cb0c084b3a22a0dad357c871152d21b581458/experiments/phase-3/gate-2/hybrid-master-diagnostics/codex)

Private artifact identifiers: weights-only GLB 4,607,708 bytes, SHA-256 `dca1c0a37f38f5ec810763e6fc1d868342e4c07794c16a4d878bb6fa5bab4e89`; corrected GLB 4,630,660 bytes, SHA-256 `f824c80c297b2058fba98d34b50b6a0a48651378d141d46509a2b2d3df67a72b`. Generated binaries, vertex arrays and images stayed in private scratch. GitHub receives only scripts, aggregate measurements and this report.

Session began around 16:53 UTC on December 2. Conservative bounds through handback: 11 minutes elapsed, 11 assistant minutes, 6 active-machine minutes, overlapping. These are wall-time estimates rather than CPU accounting. One knee correction, two arm weight fields, one fixed contact target, zero topology changes, USD 0 incremental, zero Meshy credits, no founder tests. Independent review and founder authorization precede permanent construction.
