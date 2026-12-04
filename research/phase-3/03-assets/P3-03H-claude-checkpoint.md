# P3-03H first dressed checkpoint — Claude Code

**4 December 2026, 07:42–08:10 UTC.** The founder authorized construction ("Go") with these limits: about 45 assistant minutes and 25 active-machine minutes, USD 0, zero Meshy credits, one coiled hairstyle, one knit sweater, deeper brown skin, the existing face kept exactly, at most one bounded correction per component, and pictures returned for the founder's judgment. This is that checkpoint. **It is not accepted.** Founder review of the pictures is the next step, and production character selection and Gate 2 stay open.

## Inputs

The accepted private archives were not reachable here, so the base is the regenerated pair recorded in [the regeneration record](https://github.com/sonomaserena/where-stars-hatch/blob/957ae89/research/phase-3/03-assets/P3-03G-claude-regeneration-recovery.md): `hybrid-body.blend` `10df3621…` and `facial-study.blend` `a3ecf08f…`. Blender 4.3.2 official build `32f5fdce0a0a` (embedded Python 3.11.9, NumPy 1.24.3), with SciPy 1.14.1 and Pillow from a scratch `--target` directory. Standalone Python 3.13.18 made the knit maps and the feature mask.

## What was built

Everything is scripted in [`experiments/phase-3/gate-2/modular-appearance/claude`](../../../experiments/phase-3/gate-2/modular-appearance/claude). The working file is a new private derivative (`h-dressed.blend`, 85,390,774 bytes, SHA-256 `3690bb62…b89d`). No master was opened for writing.

- **Face and skin.** The blink and smile keys were carried onto the integrated rig as deltas (basis difference 0.0 mm). Body rest shape, the three body correctives and all five rig tracks are unchanged. The skin keeps the P3-03G Deep paint exactly. Only the finish changed: the face had glossy eyes that mirrored the room and so never went darker than the skin. The new material gives the felt a matte finish with a faint warm sheen, gives the painted eyes a satin finish, and keeps the original lacquer on the brows and mouth.
- **Sweater.** A separate skinned mesh grown from the body's torso and arm regions. It has an even ease of 8.5–10.5 mm, ribbed cuffs and hem, a rolled crew collar, original procedural stockinette and 2×2 rib, and a cream knitted star band on the chest and back. Weights are copied from the body, so it follows every clip.
- **Hair.** A tightly coiled short cut parented to the head bone: a shaped cap with a hairline that steps down at the temples and nape, covered in 1,682 small coil clusters, with fine bump in the shader.

| Component | Evaluated triangles |
| --- | ---: |
| Body (unchanged) | 135,364 |
| Sweater shell, with rim | 25,941 |
| Rolled collar | 3,048 |
| Hair cap and clusters | 9,672 + 33,640 = 43,312 |
| **Total** | **207,665** |

## Measured results

**Face readability** (P3-03G pixel regions, eye and mouth contrast in display code values, bare P3-03G Deep control against H):

| View | Eye contrast | Mouth contrast |
| --- | --- | --- |
| Close, neutral | 26.5 → 46.4 | 26.8 → 28.8 |
| Close, dusk | 16.0 → 26.5 | 14.1 → 15.3 |
| Game 375 × 547, neutral | 25.4 → 46.6 | 8.5 → 12.5 |
| Game 375 × 547, dusk | 14.9 → 26.0 | 3.8 → 6.5 |

The eyes nearly double in every view. The mouth improves only a little and is still faint at game size in dusk. Median skin brightness falls slightly (107.8 → 100.8 neutral) because the felt is less shiny. The paint colour itself is unchanged.

**Motion** (`motion-checks.json`, frames 1, 70, 116 and 182). The hand joints stay at least 387 mm from the hair, so there is no contact risk at the Greeting peak. **One real defect:** 3,266–3,379 sweater-shell vertices (about 27%) lie up to 5.6 mm inside the body. They sit in the underarm junction (z 0.80–0.87 m, |x| 0.17–0.21 m), in every sampled frame, including rest. Two independent tests agree on this (nearest-face sign and ray parity). It is hidden in the crease and does not appear in any render. It matters for export and for any engine-side clipping. The usual remedy is to delete or mask the body faces under the sweater, which also saves triangles. It was not attempted, because the correction budget was spent.

## Visual observations (assistant, not founder judgment)

The sweater reads clearly as a knitted garment at close range and at game size. The star band is legible on the chest and back. The waving sleeve follows the arm, and the seated hem clears the seat. The hair reads as a short coily cut and holds its shape from every angle, but its surface is fine-grained and pebbly rather than defined coils, and the hairline is still a little cap-like. The rolled collar and the cream edges at the cuffs and hem are somewhat ragged. The legs are bare: trousers were outside this assignment.

## Corrections used

- **Sweater:** one correction, gating the star band to the front and back so it no longer left stray cream marks on the shoulders.
- **Hair:** one correction, using lighter clusters, down from 144k to 43k triangles with no visible loss.
- **Default colour:** changed from rust to moss after side-by-side renders. Both colourways were rendered for the founder.

## Resources

About 28 minutes elapsed from authorization, all assistant-supervised. Active machine time was about 8 minutes: builds of about 7 s each, 27 final Cycles renders at 32 samples in about 2 minutes, plus previews and checks. USD 0, zero credits, no installs beyond the scratch directory.

## Not done, and what comes next

No GLB export, attachment sockets, LODs, engine import, dusk-gameplay movie or independent backup of the working file. The private renders and blend stay outside Git.

**Next decision: the founder's.** Do you like this direction? Which sweater colour do you prefer? If yes, the next bounded step is to fix the underarm overlap by hiding the body faces under the sweater, export a GLB, and recheck the mouth at game size.

## Seated refinement (founder request, 4 December 2026, 08:09–08:36 UTC)

**Founder observation.** Seeing the checkpoint, the founder judged the dressed doll a success but found the seated body "a little wonky". The cause is in the P3-03G seating work, not the new clothing. The founder authorized a fix.

**Diagnosis**, from clay renders and controls in the working copy:

- When seated, the shins and the tops of the thighs showed streaky vertical ridges, and the hip crease looked crumpled.
- Standing, the same legs render perfectly smooth.
- Clearing the custom normals left the ridges. So did a geometric smoothing that kept the sculpt's surface detail.
- Muting the two `Knee volume` correctives removed most of the ridges. Each corrective has one sharp displacement spike, peaking at about 66 mm.
- The remaining ripple comes from the bend itself (linear skinning) and from the felt normal map stretching at the knee.

**Change**, scripted in `sit_fix.py` and run on a copy of the dressed working file, with no master opened for writing:

1. **Smoothed the knee correctives.** The two `Knee volume` displacements were diffused over the surface (150 uniform passes, welded across UV seams). The peak fell to 14 mm and 8 mm. Total displacement fell by about 22%. These are new candidate keys that replace the inherited ones in this working copy only.
2. **Added a seated corrective, `Sit | relaxed hips and knees`.** It is a delta-mush correction taken at the seated hold:
   - It uses Taubin smoothing (λ 0.63, μ −0.64, 50 passes) with no sculpt detail restored.
   - It is masked to the thighs and shins and to strained hip and knee areas, below the sweater and above the feet.
   - The seat-contact patch is protected.
   - It was baked into rest space through the exact skinning matrices (fit error 0.0002 mm). Peak correction is 46 mm, 99th percentile 25 mm.
   - It is keyed only in the Sit clip, following hip flexion. Walk, Greeting and Idle never receive it.
   - It is protected where the leg folds against itself. The first pass made 85 crossings at the hold, so 297 positions around those spots were excluded automatically.

**Measured results** (`sit-refinement.json`, `sit_verify.py`):

| Check | Before | After |
| --- | --- | --- |
| Self-crossings, every other frame 1–181 plus 182 | 0 | 0 |
| Lowest point inside the seat footprint | 249.2 mm | 246.7 mm (2.5 mm deeper into a 250 mm cushion top) |
| Smallest-1% triangle area, knee and hip bands, at the hold | 0.25 / 0.32 | 0.08 / 0.21 |
| Standing and Greeting renders | — | Unchanged (max pixel difference 1 and 0) |

The triangle-area figure got worse. The smoothing slides vertices into the folded pit behind the knee and into the groin, where they are hidden. It is a texture-pinching risk at extreme closeups, not a visible defect at these views.

**Visual observation (assistant).** In the seated closeups the streaks on the shins and thighs are mostly gone. The legs read as rounded legs instead of crumpled sacks, and the profile has a clearer thigh, knee and shin. Faint felt-texture stretching remains at the knee front.

**Not changed.** The doll still sits on the front of the review chair with about 85 mm behind his back. Sliding the chair 30–70 mm forward multiplied cushion intersections by 3–9×, because his thighs slope below the seat top. Fixing it needs a reworked sit motion or a chair shaped for him, which is a separate decision. The underarm sweater overlap is unchanged.

**Working file.** The refined private working file (`h-dressed-sit-refined.blend`, 56,804,334 bytes, SHA-256 `06bd87bc…cca7`) supersedes `3690bb62…` as the current working copy. Both are private and outside Git. The founder's judgment of the seated look is pending.

**Resources.** About 27 minutes elapsed and about 10 active-machine minutes. USD 0, zero credits.

**Founder review of the seated refinement, 4 December 2026.** The founder saw "not much difference". The surface fix is measurable but does not change what reads as wonky at normal viewing size: the folded silhouette and the forward perch. The refined keys stay in the working copy because they are harmless. Seated-body work is parked. The founder suggested revisiting it through trouser design when more clothing is made.

**Founder acceptance, 4 December 2026.** "Yes I do like him overall I think you did good with the hair and clothes." The founder accepts the dressed appearance checkpoint: coiled hair, knit sweater and deep-skin finish, in the scope shown. They had no colour preference between green and rust ("I can't tell a difference"), so green stays the default. This acceptance does not cover GLB export, the underarm overlap, the seated shape, production character selection or Gate 2, which all remain open.

**Seated shape, next question.** The founder identified the distracting element as the folded shape of the seated leg. From the side it reads as a Z, with a deep notch behind the knee at about 79° of knee bend. A throwaway mock-up scaled the Sit clip's knee bend to 72% and to 55%, kept the feet level, and moved the feet forward. In both versions the notch disappears; at 55% the feet float about 23 mm above the floor. The mock-up's own correctives were not refit and no clip was changed. The founder chooses whether to pursue it.

## Trousers and gentler sit (founder-authorized, 4 December 2026, 08:55–09:10 UTC)

**Founder observation.** The distracting element was a bulge or gap at the stomach, present at every knee angle. *Diagnosis:* a strip of bare lower belly and hip showed between the sweater hem and the thighs, and the round belly made a deep crease where the legs begin. Trousers cover exactly that band. The founder authorized trousers, garments that follow the body's correctives, and the 72% knee bend from the mock-up.

**What was done.** A new working copy was built from the accepted dressed file. Four scripts ran in order: `sit_pose.py`, then `sit_fix.py` refit to the new pose, then `h_trousers.py`.

- **Sit pose.**
  - The Sit clip keeps 72% of its knee bend: 57° at the hold instead of 79°.
  - Each thigh is eased 1.21° so the lowest sole point lands 0.3 mm above the floor.
  - The feet keep their world pitch.
  - The knee correctives were scaled by 0.72 in the Sit clip.
  - Sole minima across the sit range: −0.54 to +0.31 mm.
- **Corrective refit.** The knee smoothing and the seated corrective were recomputed for the new hold. Self-crossings stay at 0 on every other frame from 1 to 181 and at 182. The lowest point in the seat footprint is 247.0 mm against a 250 mm cushion top.
- **Trousers.**
  - Construction: original navy corduroy grown from the body's pelvis and legs. The waist sits at 0.64 m, tucked 65 mm under the sweater. Rolled turn-ups sit at 0.19 m above the feet.
  - Size: 10,786-triangle shell and 4,720-triangle turn-ups.
  - Weights:
    - Weights are taken from the body, cleaned of foot influence and of opposite-leg influence.
    - Below the knee the cloth follows the shin only.
    - Light smoothing removes isolated outliers. The source weights carry up to 31% thigh influence at the inner ankle, which produced a cuff notch.
  - Seated correction: at the hold, 1,243 cloth points were lifted to a 4 mm clearance, up to 16 mm. The lift was baked into the trousers' sit key in rest space. The cuffs were left free to rest on the feet.
- **Garments follow the body's correctives.**
  - All body shape keys were transferred to the sweater and trousers by barycentric mapping. The collar and turn-ups follow their own garment.
  - The body's NLA tracks were mirrored onto each garment's shape keys.

**Measured** (`trousers.json`, `sit-pose.json`, `sit-refinement-v2.json`):

| Pose | Trouser points inside the body | Worst depth |
| --- | --- | --- |
| Rest and Greeting peak | 0 | — |
| Walk frame 70 | 31 | 14 mm |
| Sit, mid-descent | 12 | 14 mm |
| Sit, hold | 17 | 20 mm |

The remaining overlaps are at the turn-ups behind the calf, where the cuffs touch the feet, and at the waist under the sweater. Sweater clearance is unchanged, including the known underarm overlap.

**Visual observation (assistant).**

- *Standing:* the trousers read clearly. The stomach gap is gone and the silhouette is complete.
- *Seated:* the lap reads as cloth over the legs, and the profile is a single slope from hip to foot. The cuffs show a soft wave.
- *Game size:* the outfit is readable in neutral and dusk.

**Working file.** `h-dressed-trousers.blend`, 60,281,246 bytes, SHA-256 `ff09d92e…51d4`. It is private, outside Git, and supersedes the earlier working copies. The founder's judgment is pending.

**Resources.** About 15 minutes elapsed and about 6 active-machine minutes. USD 0, zero credits.

**Founder review, 4 December 2026.** The founder judged the seated pose "still a bit off" and deferred further seated work to a future round, preferring to move on. Trousers and the gentler sit remain in the current working copy. Seated shape stays an open artistic qualification.
