# P3-03G — Integrated editable hybrid body rig

**Founder handback, 2 December 2026.** The private Blender master and animated GLB are ready for artistic review. The original textured sculpt carries four editable body actions. The doll sits on the fitted chair with grounded feet and a clear belly, walks two steps, idles and waves. I recommend keeping this as the high-detail motion reference and testing transitions and a second chair before freezing it as a reusable master. Source-shape preservation and export recovery are verified. The evidence applies to these particular clips, contact fixture and Blender build.

The founder accepted the portable knee, arm and prop-contact experiments and authorized this bounded construction. The isolated branch starts at the accepted portable result. Source GLBs and earlier branches were read-only. Private derivatives and images are delivered through the originating session. This branch holds text, scripts and aggregate checks. The private evaluation grant and residual Meshy publication/production qualifications carry forward. [Previous evidence](https://github.com/sonomaserena/where-stars-hatch/blob/ac94dbb0b75dc13b5cc7c0873affca11185af1c5/research/phase-3/03-assets/P3-03G-codex-portable-knee-and-arm.md)

## Opening and editing the master

Open **hybrid-body.blend** in Blender 4.3.2 and press Play. The timeline markers identify Idle (1–49), Walk (54–86), Greeting (92–140) and Sit (146–182). The chair appears for Sit. Each clip starts independently. Walk advances the character and the review reel resets position for the following action. The preview video samples the motion at eight frames per second; the master and export use 24 fps.

The armature has axial, left and right bone collections, separate upper arms, forearms, hands, thighs, shins and feet, and a root-motion bone. The native actions and the corresponding shape-key actions remain separately editable. A paired NLA review track plays them together. The in-file **START HERE** text explains pose mode, overlays, materials and action editing. The character GLB excludes the chair, floor, lights, camera and preview track. [Construction script](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/build.py) · [Review scene](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/finish.py) · [Re-export script](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/reexport.py)

## Sculpt, motion and complexity

| Delivered character component | Measured result |
| --- | --- |
| Surface | One mesh, one primitive, one material, 135,364 triangles, 67,684 physical positions, 75,853 exported vertex records |
| Skin | One skin, 16 exported joints including the motion root, at most four nonzero influences per vertex; maximum weight-sum error below 0.00000018 |
| Corrections | Three editable position targets: left and right deep-knee volume and local seated-support compression |
| Appearance | Original 4096² base color, 4096² normal, 2048² metallic/roughness. All three embedded image payloads byte-identical to the pinned textured GLB |
| Animation | Four named standard glTF clips, each with 49 channels including one morph-weight channel. Key spans at 24 fps: Idle 2.00 s, Walk 1.33 s, Greeting 2.00 s, Sit 1.50 s |
| Private files | Blender master 42,434,633 bytes; character GLB 26,501,700 bytes |

After uniform normalization to 1.70 m, all original physical positions matched within 0.000114 mm. Oriented triangles matched, including winding, and the maximum per-corner UV difference was zero. The neutral portrait retains the shallow smile, brow arcs, painted eyes and rounded head. This build uses the original appearance reference. Hair, clothing and detailed face animation were outside scope. [Direct GLB and image comparison](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/complexity.py)

Idle uses a small spine and head sway. Walk uses an analytic two-link leg solve baked to editable rotations, with alternating planted feet, opposite arm swing and torso counter-motion. Each sole advances 0.32 m over the cycle and reaches about 45 mm of swing clearance. Greeting lifts one mitten beside the face, oscillates the forearm/wrist and returns to rest. Sit bends both hips and knees together, compensates root travel to hold the ankles, levels the feet and brings the arms forward. The wave reads clearly in front view. The short flat-footed walking step and upright seated hold remain restrained. Foot roll, sustained balance shifts and transitions between independently authored actions need further artistic work.

## Why the seated result changed

The first assembled rig reproduced the broad arm and knee weights but assigned each leg its own surface transition to a nearly rigid pelvis midline. At a 64° hip/72° knee sit, both soles stayed down and the exposed belly/thigh masks had no intersections, yet the BVH counted **200** nonadjacent triangle crossings at the inner hips (92 hip–hip, 108 hip–leg under the diagnostic region labels). The first greeting also had one crossing at a sampled pose.

I replaced the paired hip falloffs with one broad height-dependent bilateral leg field and divided that influence smoothly across the medial pelvis. This lets the inner thighs flex together without pulling against a rigid strip. The isolated arms are excluded from the leg field. Both knee/ankle fields and pelvis/spine/head influences are normalized and trimmed to four before authoring the native weights. The hips cleared the original sit test and then a deeper **74° hip / 79° knee** pose. A six-degree reduction in greeting shoulder lift retained the raised-hand silhouette. The changes preserved the original topology.

The first plain seat touched at its front edge. The final fixture has a 0.25 m level top with a rolled front lip. A localized seated-support target eases on late in the descent and spreads the contact behind the upper legs. It moves 301 physical positions by more than 1 µm in the construction probe, with a maximum terminal vertical adjustment of 18.04 mm. The delta is converted back through the weighted skin transform into editable pre-skin shape coordinates. The leg volume keys likewise travel as explicit animated morph weights. No special runtime driver is required.

| Final seated check | Result |
| --- | --- |
| Self-intersections | Zero BVH pairs on all 37 Sit frames, excluding pairs sharing a vertex |
| Actual chair | Cushion contact begins at local frame 29. Maximum intrusion below the piecewise-linear top is 0.251 mm, rounded up. Zero body intersections with the legs, uprights or backrest |
| Feet | Terminal maximum coordinate drift of sole vertices below 0.000031 mm per axis. Sampled left/right sole minima stayed within 0.01 mm of the floor |
| Belly | Zero crossings between designated anterior belly and upper-thigh masks. Closest tested terminal vertex-to-opposing-surface distance about 38.1 mm; this estimate excludes the connected groin |
| Inner deformation still present | Terminal knee p99 edge stretch 1.783 and p1 triangle area ratio 0.249; hip values 1.482 and 0.323. The crease is compressed even though no sampled nonadjacent body triangles crossed |

The fixture measures geometric contact only. Seat pressure, continuous collision between keyed samples, off-axis twists, another chair height and deep flexion beyond the tested pose are unverified. The chair is a review fixture, not a second deliverable for production use. [Clip measurements](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/animation-checks.csv) · [Chair and full-rate checks](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/contact.py)

## Recovery and export evidence

- **Native motion.** Zero nonadjacent self-crossing triangle pairs across all 168 keyed frames (49 Idle, 33 Walk, 49 Greeting, 37 Sit). Mesh connectivity stayed fixed throughout. Sampling used exact-position welding for measurements only.
- **Reimport.** A fresh scene loaded the GLB and selected matching named skeletal and morph tracks. All original physical positions were represented. At 72 comparison frames, the worst vertex difference was 0.000390 mm for Idle, 0.000379 mm for Walk, 0.000608 mm for Greeting and 0.000545 mm for Sit (upper-rounded). Matched greeting and seated renders agreed visually; mean absolute RGB differences on an 8-bit scale were 0.00442 and 0.00365 or less. A preliminary visual comparison selected the wrong clip time; the retained comparison sets the same local frame in both sources. [Geometry checks](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/evaluate.py) · [Matched render protocol](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/compare_views.py)
- **Editable recovery.** Reopening a relocated master showed all three original maps packed. Editing one greeting wrist quaternion key in memory moved 4,698 vertex records by over 1 µm, up to 19.83 mm. Restoring the key restored the sampled vertices exactly. A fresh Blender process re-exported a byte-identical GLB from the relocated master. The exporter warned about sampler choice for a reused image and optional Draco availability; uncompressed geometry, UVs, material payloads and playback were verified. [Edit demonstration](../../../experiments/phase-3/gate-2/integrated-hybrid-body/codex/recovery.py)
- **Private evidence.** The handback includes the master, GLB, checksums, source scripts, JSON/CSV measurements, motion video, portrait, seated contact views and native/reimport comparison. No derivative mesh or capture is in this branch.

| Artifact | SHA-256 |
| --- | --- |
| hybrid-body.blend | `5633f17f90ddacc4c1d5836b2aa900d7d11113cf4065015e058b43718529c8ff` |
| hybrid-body.glb | `c81b6e7ade2a6dc4f61669b042ebd70e1be335f35b4d25d6d607670f2bef1211` |

## Reproduction and next decision

Use Blender 4.3.2, its embedded Python 3.13.5, and standalone Python 3.12.14 with NumPy, SciPy and Pillow. Set `P3_SCRATCH` to the private input directory containing the original `textured.glb` from Astral Bloom `363728d90e2acae2f17d35a534fc8fa5656eb6f9` and `P3_PRIVATE_OUTPUT` to a fresh private directory. Build order is `build.py` in background Blender, then `evaluate.py` and `finish.py` with the resulting blend open in successive processes. Run `contact.py`, `recovery.py`, `render.py` and `compare_views.py` against the finished master. Run `complexity.py` with standalone Python. Use a separate empty output directory when running `reexport.py` on the finished master. The private recipe also includes exact reproduction commands.

**Recommended next review.** Judge the motion at gameplay scale, then test Walk→Sit→Idle on a second seat height with a fixed root-motion policy. Check soles, the inner hip fold, belly clearance, cushion contact and exported morph blending through the transitions. Retain this high-detail editable reference while investigating a separately scoped runtime mesh; mobile performance and an assembled clothed character remain unmeasured. No engine experiment or final pipeline decision follows from this construction.

**Resources.** One Codex construction session began about 17:08 UTC. Its first build completed at 17:10, then usage reset interrupted the work until about 18:45. The saved build was recovered. Conservative bounds across the active windows, including finishing and handback, are 24 assistant minutes and 18 active-machine minutes (overlapping estimates, no dedicated meters), within 45/20. The roughly 95-minute inactive interval is excluded from active effort. USD 0 incremental, zero Meshy credits, zero required founder tests, existing environment only. Original assets and accepted research were preserved.
