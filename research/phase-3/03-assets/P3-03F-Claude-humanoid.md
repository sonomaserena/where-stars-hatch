# P3-03F-C: Claude Code's independent humanoid construction ("Odu")

**Status:** complete within ceilings, delivered for founder visual review. This is an evaluation candidate only. Gate 2 stays open, nothing was merged to `main`, and no approved decision or earlier evaluation asset was changed.
**Authority:** owner authorization P3-03F-C (1 December 2026), under the [P3-03F assignment](P3-03F-assignment.md), the [P3-03E closeout](P3-03E-accepted-closeout.md) and the [Claude Code Blender qualifications](../01-technical-readiness/claude-code-blender/accepted-closeout.md).
**Isolation:** branch `research/p3-03f-claude-humanoid-construction`, cut from `main` at `ce0fcaf`. Artifacts are in [`experiments/phase-3/gate-2/representative-humanoid-claude/`](../../../experiments/phase-3/gate-2/representative-humanoid-claude/). Codex's P3-03F branch, files and character were not opened, inspected or reused.

## Verdict

Claude Code built a complete, original, rigged and animated Celestial Folkcraft doll from an empty Blender scene. Every stage was a script run headless. The result was inspected at every step through Cycles renders that I opened and read, and it was corrected in response to what those renders showed. The character works as a coherent whole at gameplay distance. It is a big-headed, warm-skinned child in a marigold pullover with cream ribbing, a felt star on the chest, moss felt trousers and terracotta boots, under a dense cap of coiled hair. The greeting reads as a greeting under both lights. The walk alternates properly. The knit is the strongest single element: stitches read at close range and dissolve at play distance while the rib bands carry.

The editable master, the candidate GLB and the full scripted rebuild reproduce each other by content. They do not reproduce byte for byte, and the reason is located (below). I am not freezing an evaluation hash. That decision goes back to the owner.

Close up, the face is pleasant but plain, and the head is heavy below the cheeks. The hair is convincingly coily as a mass, but up close it reads as stylized springs rather than hair. Two motion defects I found myself remain unfixed: a crease across the lower face when the head tilts, and a hip "bob" keyed on the wrong axis. I record them below rather than hide them.

## Who Odu is

Odu is about 1.32 m tall and roughly three heads high. The broad, soft torso rests on short legs, and the arms are stubby, ending in mitten hands. The face is built from deliberate shapes: apple cheeks, a button nose, lower-set wide eyes under a soft upper lid with sculpted lash lines, darker brows, and a small closed smile with full plum-brown lips. The skin is a rich dark brown (`#5E3524` base). Its recorded undertones are a warm red at the cheeks (`#8C4636`), plum at the lips (`#4A2427` blended with `#5C2E3D`), a golden glow down the nose and brow (`#7D4B30`), deeper tone around the eyes (`#4A2B20`) and lighter palms (`#A97A5E`). All of these are stored as editable linear vertex colours. The personality I aimed for is a shy, sturdy neighbour who notices you first and then commits to the wave: eyes and head turn toward the player before the hand rises, then the cheeks lift into the smile.

## How the work was actually done

Environment, verified before building: Blender 4.3.2, build `32f5fdce0a0a`, embedded Python 3.11.9 with NumPy, bundled glTF add-on 4.3.47, Cycles on four CPU cores, no GPU. Standalone Python 3.12.3 (Pillow, no NumPy) was used only for contact sheets. The same GLB comparison script was run under Blender's embedded interpreter because the standalone one has no NumPy. Nothing was installed.

Every edit was scripted (`bpy`, `bmesh`, NumPy) and run headless. There was no interactive viewport. Inspection was real: 25 look-development and pose renders were opened and read during authoring, and every change followed from something visible in them. The [iteration frames](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/iterations/) keep that trail. Some examples:

- My first metaball capsules were mis-scaled. The arms and legs came out far too long, and the thumb became a metre-long rod.
- The pupils were square because the eyeball sphere's poles faced the wrong way.
- Linear colours went into an sRGB byte attribute, which darkened the skin twice.
- The pullover's flank UVs were misclassified as sleeve, producing streaks.
- The hair first read as a smooth helmet with beads on it, and later as "chocolate with sprinkles". A matte base layer, about 1,700 curl clusters and 2,220 coils fixed that.
- The hairline was a voxel staircase until I relaxed it onto the scalp and seated curls along it.

Construction methods were chosen per component. The body is a single metaball field (legs, torso, arms, mitten hands, ears and cheek masses), voxel-remeshed at 5.8 mm and softened. The face region was subdivided to about 2.9 mm and sculpted with analytic displacements. Eyes are pole-aligned spheres; lash lines follow the lid edge, found by marching each meridian of the eyeball until it enters the head surface. The pullover is the body form cut by clean planes at neck, hem and wrists, eased 13 mm, given metric cylindrical UVs and finished with generated 2×2 rib bands (46 ribs per cuff, 124 at the hem, 123 at the collar). The stitch field is an original height map computed in NumPy and converted into tangent-space normal (OpenGL +Y), roughness and two yarn base colours on a 32 × 30 mm tile. Hair is a fitted, relaxed scalp shell with puffs and curl clusters, plus coil tubes, all seeded (3141).

The rig has 22 bones, including eye bones for gaze. Skin weights are deterministic: normalised inverse distance to each bone segment, scaled by limb radius, at power 6 and capped at four influences. The body, pullover and felt star share them, so the garment follows the body it was cut from. Hair, eyes and lashes are bone-parented. Facial shape keys are `Smile` and `BrowRaise`. The actions are `Idle` (73 frames), `Greeting` (61 frames, plus a `Greeting_Face` shape-key action) and `Walk` (33 frames, in place), all at 24 fps.

## Checkpoint and the single corrective retry

I froze the appearance checkpoint at about minute 21 of 120, well before the suggested minute 60, once face, coils and knit no longer read as placeholders under either light or at either distance. [Checkpoint renders](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/checkpoint/) are preserved unchanged ([overview](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/06_checkpoint_overview.png)), and so is the [script at checkpoint](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/build_appearance_at_checkpoint.py). The stop condition was not met, so construction continued.

The one localized retry went to the hands. **Hypothesis:** the mitten read as a tapered stump because a narrow finger capsule continued the forearm taper. **Region:** hand metaball elements only. **Protected:** face, hair, pullover, rig and actions. **Acceptance rule:** a rounded mitten with a distinguishable thumb in the cuff close-up and at the greeting peak. **Stop:** one rebuild, then keep or revert.

**Result: partial.** The paddle is broader and reads as an open mitten with the lighter palm toward the player at the greeting peak. The thumb, however, is no more distinct than before ([comparison](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/05_checkpoint_vs_retry_hand.png)). I kept the result and made no further retry.

There was also one technical export-preparation change, logged separately from that retry. The first export failed to compute pullover tangents because of n-gons, so faces with more than four corners were triangulated: body 260, pullover 176, hair 78. The body mesh datablock was also named. Neither change alters appearance.

## Acceptance checklist

Marks follow the run card: **observed**, **deviation**, **blocked** or **inconclusive**.

| Check | Mark | Evidence and notes |
| --- | --- | --- |
| Empty-scene original construction; no imported characters, rigs, clips or CharacterForge assets | observed | Scripts and [rights register](../../../experiments/phase-3/gate-2/representative-humanoid-claude/RIGHTS-AND-PROVENANCE.md) |
| Rounded doll proportions, about three heads tall, broad soft torso, short limbs | observed | [Front, side and rear](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/00_overview_final_full.png) |
| Deliberate cheeks, jaw, nose, eyes, brows and mouth | observed, qualified | All present and shaped. The lower face is heavy and the face reads plain at close range |
| Organic mesh continuity; no exposed primitive seams | observed, qualified | A single fused body surface. Legs, torso and arms blend without seams. Torso faces hidden under the pullover are removed, as is normal for garments |
| Relaxed and greeting expressions visible from the gameplay camera | observed | The smile, cheek lift, brow raise, head tilt and gaze change read in [close-ups](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/03_greeting_face_closeups.png). At 4.4 m the change carries mainly through the head tilt and raised hand |
| Dark brown skin with recorded undertones; separation from hair under neutral and dusk | observed | Swatches listed above. [Neutral and dusk](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/01_overview_final_close.png) |
| Dense coiled hair with varied clumps, edge breakup and a seated hairline; crown, temples and nape | observed, qualified | Reads as coily at every distance. Close up it reads as stylized springs. The nape hairline sits high, leaving the back of the lower head bare. Hair is rigid to the head bone, so it cannot slide or flicker relative to the scalp |
| Separate fitted pullover with ribbed cuffs, hem and collar and modeled relief | observed | Geometric 2×2 ribs plus two garter ridges at the yoke |
| Original baked stitch normals and roughness at consistent UV scale; normal-off and constant-roughness diagnostics; baseline restored | observed | [Diagnostics](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/04_knit_diagnostics_and_distance.png). Normal-off removes the stitch relief while the ribs stay. Constant roughness changes the image very little (mean pixel difference 0.0018), so the roughness map contributes little that is visible. The restored image matches within one 8-bit step |
| Distance at which individual stitches disappear | observed | With a fixed 547 px height, stitches are clear to a 0.9 m orthographic span (4.9 px per stitch column), soften into texture by 1.8 m (2.4 px) and are gone by 2.7 m. At the 4.4 m gameplay span only the ribbing and silhouette carry |
| Shoulder and elbow loops in the garment | deviation | There are no explicit edge loops. Both body and pullover are a uniform voxel-derived quad grid of about 5.8 mm, which bends smoothly in every sampled pose but isn't loop-structured |
| Idle with breathing and weight shift | observed | Chest breathing, lateral hip shift with leg compensation, head drift |
| Greeting with anticipation, raised open hand, lateral wave and settle | observed | Frames 8, 18, 22–40 and 46–61. The hand clears the head in every sampled view. The tip comes within about 10 mm of the hair silhouette at the inner extremes (frames 22 and 34; [markers](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/joint_markers.csv)) |
| In-place walk with alternating contact and passing poses | observed, qualified | Contact on frames 1 and 17, passing on 9 and 25, counter-swinging arms. See the hip-axis and toe defects below |
| Transitions idle → greet → idle and idle → walk → idle with fixed blends | observed | Linear NLA blends of 6 frames (0.25 s) over an Idle base. Midpoints at frames 64, 118 and 122, sampled every third frame. [GIFs and frames](../../../experiments/phase-3/gate-2/representative-humanoid-claude/renders/animation/). No visible pops at that sampling |
| Shoulders, elbows, wrists, hips, knees, cuffs, hand emergence, intersections | observed, qualified | No collapse visible in sampled poses. The raised cuff band looks stretched along the forearm, probably from the −80° forearm twist; not separately measured. Garment-to-body penetration was not measured numerically |
| Facial deformation under head motion | deviation | A diagonal crease crosses the lower face during the greeting's head tilt. Cause: head and neck weights are blended by height (z 0.905–0.955 m), a band that cuts through the jaw |
| Root and contact | deviation | The hip "bob" was keyed on the hip bone's local Z axis, which points forward in this rig. The intended vertical bob and anticipation dip are therefore a fore-and-aft shift of up to 16 mm, and hip height never changes. At toe-off the walk tips the boot toe 23 mm below rest, likely below a floor at z = 0 (untested against ground) |
| Editable master; reopen; editability demonstration; baseline restored | observed | In a disposable copy the right cuff band's mean radius went from 0.0616 to 0.0677 m and the greeting peak key from −72° to −60°. Both survived save and reopen. The untouched master still reads 0.0616 m and −72° |
| Export recipe and candidate GLB | observed | [Recipe](../../../experiments/phase-3/gate-2/representative-humanoid-claude/export/odu_candidate_recipe.json): selection of 9 objects, metres, +Y up, character facing +Z, skins (22 joints, at most 4 influences), morph targets with normals, tangents, NLA-track animation sampled every frame, embedded PNG maps |
| GLB fidelity against the master | observed | Reimport matches the deformed master within 0.0006 mm for every mesh at 14 sampled poses across all three clips, including the full smile. The first verification run showed 8.19 mm on the body during the greeting, which traced to my verifier missing the reimported shape-key action. Both reports are kept |
| Two clean exports and a clean-directory rebuild | deviation, explained | See the reproducibility section |
| Frozen shared evaluation hash | not frozen | Returned to the owner because exports are not byte-identical |
| Founder testing | none required | None requested |

## Reproducibility

Recovery is a single command sequence from a clean directory holding only the scripts. It needs the pinned Blender and nothing else:

```
blender -b --factory-startup --python scripts/build_appearance.py -- out
blender -b out/odu_appearance.blend --factory-startup --python scripts/rig_animate.py -- out
blender -b out/odu_master.blend --factory-startup --python scripts/export_glb.py -- out/odu_candidate.glb
```

I ran it in a fresh directory. The regenerated master matches the committed master in content: identical vertex, face, group and shape-key counts, a measured distance of 0.0 between point sets, and identical actions ([report](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/recovery_master_comparison.json)). Its file hash differs, as every `.blend` save does.

The GLBs reproduce by content but not by bytes. Two exports from clean copies of the same master have identical JSON and differ by 8 bytes: four tangents on the rib-band primitive move by 0.0001, the last digit of the exporter's rounding. The rebuilt GLB matches the frozen candidate on every position, normal, UV, weight, morph target, animation sample and image byte. Its only other difference is the triangle index lists of the two eyeball spheres, where the exporter split quads along different diagonals; this also changes index-buffer sharing, adding 9,240 bytes. Comparisons: [re-export](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/reexport_glb_content_comparison.json), [rebuild](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/recovery_glb_content_comparison.json). I have located both differences but have not traced their cause inside the exporter.

Candidate GLB: `export/odu_candidate.glb`, 35,643,872 bytes, SHA-256 `b2c439a72b1da8130ffbbe325314ed14abbd2c99e8f50f0de5485d7a8ae4ffcb`. Master: `master/odu_master.blend`, SHA-256 `da98844f708b35b3c0051432f642e8acaae495c78e5f938e5cde213afee5364f`. All committed digests are in [`evidence/hashes.sha256`](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/hashes.sha256).

**Weight is a finding in itself.** The GLB holds 663,740 triangles. Hair accounts for 364k, mostly the coil tubes; body 138k, pullover 158k. That is far beyond a mobile budget and is probably the first thing an engine row would trip over. A runtime hair representation (baked cards, or fewer, thicker yarn locks) would be its own decision.

## Effort and resource ledger

| Meter | Actual | Ceiling |
| --- | --- | --- |
| Assistant time | 14:01–about 14:58 UTC, about 57 min (setup and reading ~6, appearance ~15, rig and actions ~6 overlapping, checkpoint and retry ~3, export, recovery and evidence ~16, report and delivery ~12) | 120 |
| Active machine time | 16.1 min: the sum of 63 Blender process wall times in [`machine_meter.tsv`](../../../experiments/phase-3/gate-2/representative-humanoid-claude/evidence/machine_meter.tsv), 3 of them failed starts. Conservative bound 16.6 min including small Python steps | 25 |
| Elapsed | about 57 min | 150 |
| Corrective retries | 1 (hands, partial) plus 1 logged technical export preparation | 1 |
| Incremental cash, services, installs | USD 0, none, none | USD 0 |
| Founder testing | 0 | 0 |

Assistant time is wall-clock session time, which upper-bounds active effort. Machine time is measured per Blender process.

## Artistic self-assessment

**What works.** The silhouette and palette read at play distance, and the character feels made rather than assembled: one fused, soft body, garment ribbing that looks knitted, and a felt star that ties the costume to the celestial premise. The skin undertones survive the dusk light, which is often where dark skin goes muddy. The hair silhouette has real coiled texture and breaks up at the edges. The greeting has intent: head and eyes arrive first, then the hand.

**What doesn't, yet.** The face is the gap between "pleasant doll" and "a character you'd remember". The lower head is heavy, the expression range is small, there is no blink and the mouth cannot open. The hands remain simple paddles. Up close, the coils look like springs sitting on a dark cap rather than hair growing from a scalp, and the nape hairline is high. The motion is blocked and readable but stiff in the way of keyed Euler curves: no overlap, no follow-through in the hair or sleeves. I found three motion defects (the face crease, the hip axis and the toe dip) by measuring, not by looking, which is itself worth knowing about this workflow.

**What this says about Claude Code as a Blender author.** Headless, script-only authoring with render-and-look inspection produced a coherent original character, a faithful export and a full scripted recovery in under an hour of wall time and 16 machine minutes. It is strongest where structure can be stated as procedure: knit, ribbing, hair distribution, weights, recovery. It is weakest where an artist would push and pull a surface by eye: face planes, hands, hairline subtlety. Each round of that costs a full rebuild and a render. A hybrid workflow, with procedural construction plus a short interactive sculpt pass on face and hands by a human or a viewport-capable host, is the likely way to close the gap.

## Rights

See the component [rights and provenance register](../../../experiments/phase-3/gate-2/representative-humanoid-claude/RIGHTS-AND-PROVENANCE.md). Everything is original and generated in this session. No reference images were consulted. The CC0 fleece in the shared fixture pack was not used. Two questions stay open: the copyright status of AI-assisted output, and the licensing of the authoring scripts given Blender's GPL guidance for API scripts. No license is declared.

## Owner decisions

1. Visually review Odu. Decide whether it is acceptable as an evaluation character, acceptable with named fixes, or not acceptable.
2. Decide whether to freeze `b2c439a7…` as the shared evaluation hash despite content-only reproducibility, or require byte-stable export first.
3. If fixes are wanted, the smallest useful bounded follow-up, not authorized here: reweight the head by distance from the head centre rather than height (removes the face crease); move the hip bob to the bone's local Y; add a toe-floor constraint to the walk; and produce a lighter runtime hair variant. Each is a localized change to the existing scripts.

Not done and not authorized: any engine row, preview deployment, comparison with Codex's character, merge to `main` or Gate 2 decision.

## Immutable links

All artifacts are pinned to commit [`1c5161e7d99913d3fc68eab683d9acbaadba094d`](https://github.com/sonomaserena/where-stars-hatch/commit/1c5161e7d99913d3fc68eab683d9acbaadba094d).

- [Artifact directory](https://github.com/sonomaserena/where-stars-hatch/tree/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude) · [README](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/README.md) · [Rights and provenance](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/RIGHTS-AND-PROVENANCE.md)
- [Editable master](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/master/odu_master.blend) · [Candidate GLB](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/export/odu_candidate.glb) · [Export recipe](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/export/odu_candidate_recipe.json)
- [Authoring scripts](https://github.com/sonomaserena/where-stars-hatch/tree/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/scripts) · [Bake sources and maps](https://github.com/sonomaserena/where-stars-hatch/tree/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/master/textures)
- [Final overview](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/00_overview_final_full.png) · [Close-ups](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/01_overview_final_close.png) · [Greeting and walk poses](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/02_greeting_and_walk_poses.png) · [Greeting face](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/03_greeting_face_closeups.png) · [Knit diagnostics](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/04_knit_diagnostics_and_distance.png) · [Checkpoint vs retry](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/05_checkpoint_vs_retry_hand.png) · [Checkpoint overview](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/06_checkpoint_overview.png)
- [Idle → greet → idle GIF](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/animation/idle_greet_idle_front.gif) · [Idle → walk → idle GIF](https://github.com/sonomaserena/where-stars-hatch/blob/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/renders/animation/idle_walk_idle_side.gif)
- [Evidence](https://github.com/sonomaserena/where-stars-hatch/tree/1c5161e7d99913d3fc68eab683d9acbaadba094d/experiments/phase-3/gate-2/representative-humanoid-claude/evidence): GLB verification, recovery comparisons, edit demonstration, joint markers, machine meter, hashes
