# CH-07 — Axolotl Hatchling | Expression sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval, after one change on 2026-12-21: the Hatchling now wears the couple from its [turnaround](CH-07-hatchling-turnaround-r01.md), as the bunny and bear expression sheets do (§3). Drafted by Claude Code in batch PB-20261211-02. Plan approval is not artwork acceptance, production validation or authorization to generate, model or spend.
- Assignment: CH-07-hatchling-expressions, focus sheet, required; category expression; subject CH-07:Hatchling, the Hatchling of the axolotl family (working title Little Droplet, D-029); Studio family expression-sheet@1. One of the visual specification's required sheets, one per family and growth stage.
- Intended output: `CH-07-hatchling-expressions-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/companions/CH-07-hatchling-expressions-r01.png`, as character reference for expression and animation work. Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. No `CH-07-hatchling-expressions-r*` file is in `concept-art/engine/plans/` at the source revision, and the planner's reconciliation lists the assignment as new plan eligible with no related plan.
- Structured brief: [CH-07-hatchling-expressions-r01.json](CH-07-hatchling-expressions-r01.json). Its references are pinned to the source revision; the runtime study PNG, if any, is pinned by its SHA-256 in §1.
- Panel guide: [CH-07-hatchling-expressions-r01.guide.json](CH-07-hatchling-expressions-r01.guide.json), checked against the real expression-sheet@1 sheet by the Studio's own guide checker.
- Source revision: `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`. All written sources, models and reference images below were read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`: `design/visual-spec.md` §3 (the canonical companion expression set and its tests), `design/game-design.md` §4–5 (Venus frill ornaments, the axolotl's aquatic direction, growth proportions, hatchling movement), `design/playable-slice-decisions.md` (D-026 to D-029, in particular D-029 "Retain the established Hatchling", and D-030 on Venus ornaments on the frills), `design/decisions.md` D-046, `concept-art/README.md`, `design/asset-register.json`, `concept-art/engine/coverage.json`, `concept-art/studio/templates/expression-sheet.layout.json`, `asset-foundry/runtime/expression-sheets.md`, `AGENTS.md`, and the approved [CH-04-hatchling-expressions-r02](CH-04-hatchling-expressions-r02.md), whose arrangement this sheet reuses.

Production records for the existing model, read for this plan: `assets/hatchlings/README.md`, `game/src/core/creatures.js`, `game/src/core/expressions.mjs` and `asset-foundry/integration/README.md`. The Astral Bloom archive records the README cites were not opened.

Reference images, all inspected firsthand by Claude Code on 2026-12-11:

- `asset-foundry/integration/axolotl-hatchling-runtime-study.png` (SHA-256 `80fb895ef5d8c696a4a2a819bfb98089d5909a5457c1a1f7477668fa4a68cccb`): page 4 of the founder visual review `asset-foundry/integration/visual-review.pdf` (SHA-256 `08878ef426fd4e5abe0c3519765a7a101e1fe9c4cd9943645f7f5fbfd1563354`), rendered to PNG for this plan. It is the production model drawn by the game's own PlayCanvas renderer in all fourteen held states and a neutral return, with fixed light and camera. **This is the identity reference.**
- `concept-art/companions/CH-07-axolotl-family.png` (SHA-256 `6a591540d216c019f410f73bac31cb72a812b73df0a140d9c183648101d31dbd`), the family sheet the model was generated from. Seen: the Hatchling from front, three-quarter, side and back; the line from Hatchling to Bloom; and three motions, a happy wiggle, a splash and frills fanned out. Only the happy wiggle is drawn on the Hatchling. The splash is drawn on a Budling, with buds and a hip crescent, and frills fanned out on a Bloom, with veils. The wing colours are marked as examples set by each garden's charts.
- `concept-art/companions/CH-08-hatchling-expressions.png` (SHA-256 `c720478bae90601880f08a764c51e6449c6b7aab8767b6a71e129057c2af3d3c`): the original eight states and the sleepy stretch, axolotl row, on this Hatchling's own face. Curious lifts the frills; sleepy droops them; the sleepy stretch raises both arms in a wide yawn.

Existing coverage, checked so nothing is planned twice: CH-08 covers eight states and the stretch at thumbnail size, the runtime study shows the fourteen states at rig level only, and CH-07 shows three motions, one of them on this stage. None is the required sheet: a fixed neutral, the fourteen labelled states, body thumbnails, the two strips and the muted and reduced-motion reads. Not used: CH-32 and CH-33, the axolotl Budling and Bloom.

### 2. The existing production model

The Axolotl Hatchling already exists as a game model, `assets/hatchlings/hatchling-axolotl.glb`. The game draws it for every axolotl companion before it grows, and this sheet plans against it. Three kinds of evidence are kept apart below.

**Recorded provenance (read from the records, not re-verified).** Per `assets/hatchlings/README.md`, Meshy generated it from founder-approved crops of CH-07 on the project's paid plan (tasks `01a21f96`, `01a21f97` and `01a21f98`; multi-image to 3D, remesh to about 12,000 triangles, quadruped rig, 30 credits, November 28, 2026). The founder confirmed the crops before generation and accepted the model on iPhone Safari the same day. It has no local edits and was copied byte for byte from the Astral Bloom archive at `f29d451`, arriving here on December 9, 2026 (D-024). Its felt, face and movement settings come from that archive's family settings; the game's copy is in `creatures.js`.

**Inspected by Claude Code for this plan.**

- The file: SHA-256 `806e15ff1bef078fdcf5d94919f72276d58b98bbfb7b59a29c727b4132da9662`, 907,536 bytes, matching the record. One mesh of 14,684 vertices and 12,471 triangles. No materials and no animations. One skin of 49 joints: `root`, `hips`, `chest`, `spine2`, full front and rear leg chains on both sides (clavicle, upper, lower, horselink, foot or leg, toe), a five-joint tail (`tail1`–`tail4`, `tail_05`), `neck1`, `head`, twelve frill joints `head_01`–`head_12`, and `ear.L`, `ear.L_01`, `ear.R`, `ear.R_01`.
- The game's settings (code inspection of `creatures.js`). It stands 0.62 m. The felt is painted in code: rose base `#e98ea6`, deeper frills `#d65b7e`, a paler belly `#f4bfcb`, blush `#ff6f94`, eyes `#3b2f4a`, and freckles `#b4486a` for a water Moon. Each garden tints the base toward the first person's colour and the frills and belly toward the second's, "enough to see, never enough to lose the family". The Venus ornaments sit on the frills. The face is built in code and pinned to the head: dark eyes with one white highlight, blush ovals and a stitched two-arc mouth. The rig maps head, chest, the five tail joints, three frill joints a side that sway (`head_03`, `head_09`, `ear.L_01`; `head_06`, `head_12`, `ear.R_01`), and four legs that paddle (`frontUpr.L/R`, `rearLwr.L/R`).
- The rendered look (firsthand, the runtime study). A small seated axolotl in matte felt with a broad, round head about as wide as it is tall and a small upright body. Three feathery frill branches stand out on each side of the head, in a deeper rose than the face. The belly is paler. The limbs are short and the hands and feet small and rounded. The eyes are wide-set, round and very dark navy, each with one white highlight. A tiny raised nose bump sits between them, above a stitched "w" mouth, and pink blush ovals sit low on the cheeks. The study light renders the rose more magenta than the hex values above, which are the reference, and the pale mark on the crown is a specular highlight, not a marking. Head-on, the fourteen states differ only a little, as the study's record warns.

**What the model does today, and what this sheet asks beyond it.** The game drives every companion state through four semantic controls, `targetPose` in `game/src/core/expressions.mjs`:

- *lid* scales both eyes' height together, down to 0.14 when asleep;
- *tilt* rolls the head;
- *lift* turns the frills outward a little, the axolotl's equivalent of ears;
- *smile* widens the mouth by up to 15%.

On top of these the game drives breathing in the chest, idle head sway, tail swing and curl, per-side frill flicks, all four legs paddling while moving, and a sleep head drop and frill droop. A reduced-motion setting holds these still, leaving only a much smaller breath. Intensity runs from 0 to 1 between neutral and each state, so the five-step strips correspond to intensities 1, 0.75, 0.5, 0.25 and 0.

The sheet's direction goes further than the model can today in these places. It is the target for expression work, not a description of the current rig:

- an open mouth (delighted, surprised and the yawn of the stretch);
- a single-eye wink (mischievous);
- closed arc-shaped eyes (delighted, content, sleepy), where the game squashes the round eye;
- brows (determined), blush that strengthens, gaze direction (bashful) and puffed cheeks (pouty);
- frills that fan wide, fold back, curl or tremble one by one, beyond the shared sway and lift;
- raised arms (the stretch, bashful), the wiggle and the splash hop. The skeleton has full leg chains, but the game moves only the upper forelegs and lower hind legs, and only to paddle.

None of these is claimed to exist. Whether the model can be extended to do them is untested.

### 3. Identity

The Axolotl Hatchling is the production model as the game draws it. The runtime study is the reference, with CH-07 and CH-08's axolotl row behind it. D-029 says to retain this Hatchling, so the sheet adds expressions and changes nothing about how it looks. It is a small, compact, plump plush axolotl in velvety short-pile felt, its head about half its body height. Its features:

- soft rose felt, with a paler pearl-pink belly;
- a broad, round head with very full cheeks;
- three feathery frill branches on each side of the head, in a deeper rose;
- a small upright body with four short limbs and small rounded hands and feet;
- a tapered tail, which this couple's Mars draws long, trailing low behind.

The eyes are wide-set, round, very dark and glossy, each with one white highlight. There is a tiny raised nose bump, a stitched "w" mouth and soft pink blush low on the cheeks. There are no wing buds, gill veils, fins or fin-wings, because those belong to the Budling and the Bloom.

Where CH-07 and the model differ, the model wins for proportion, face placement and colour zones. CH-07's rose is softer and peachier than the game's, and its felt shows stitched seams; the sheet draws the model's shape and colours in CH-07's soft felt and stitching, proposed below.

The coat colours, Moon markings, Mars tail type and Venus frill ornaments are chart-driven. The coat stays the game's untinted base colours, but the Hatchling wears the CH-32 couple from its [turnaround](CH-07-hatchling-turnaround-r01.md) in every panel, small and unchanged by any expression: a few lavender freckles across the top of each cheek (water Moon), the frills on its left edged in tiny flowing waves and those on its right in tiny soft scallops, and its tail as the couple's long sweep, trailing low behind. The edging rides on the frills and stays visible however they move. No forehead star. Expressions change eyes, lids, mouth, blush, frills, head, posture and tail, never the genetic traits.

### 4. Expression set

The visual specification's fourteen companion states. The original eight keep CH-08's axolotl row, which is already drawn on this Hatchling's face. The five states added later (happy, bashful, confused, proud and upset/pouty) follow the direction the founder approved in CH-04-hatchling-expressions-r02, so they are inherited, not new. The frills are the axolotl's ears: how each state fans, folds, curls or droops them follows CH-08 where it shows them and is proposed elsewhere.

| State | Source | Face and body |
| --- | --- | --- |
| Neutral | Fixed reference | Seated, facing front as the runtime study's neutral; eyes open and round; mouth a small closed "w"; frills standing out evenly; tail at the side |
| Happy | CH-04 r02, approved | Round open eyes with bright highlights, small open smile, frills lifted and relaxed |
| Delighted | CH-08 | Eyes closed in upward arcs, mouth open in a wide smile, frills fanned wide and up, as CH-08's axolotl |
| Curious | CH-08 | Eyes wide and bright, small smile, frills lifted forward, head tilted, as CH-08's axolotl |
| Sleepy | CH-08 | Eyes closed in downward arcs, head lowered, frills drooping and folded back, mouth small, as CH-08's axolotl |
| Startled / surprised | CH-08 | Eyes wide, small round open mouth, frills flared straight out; one state with two intensities, the stronger shown in Strip B |
| Content | CH-08 | Eyes closed in soft upward arcs, small closed smile, frills resting softly |
| Affectionate | CH-08 | Eyes round and soft, gentle smile, stronger blush, head leaning in, frills curved gently forward |
| Mischievous | CH-08 | One eye winking, sly half-smile, frills perked on one side |
| Determined | CH-08 | Small brows angled toward the nose, eyes round, mouth firm and small, frills set firmly back |
| Bashful | CH-04 r02, approved | Eyes glancing down and aside, frills folded slightly back, blush stronger, one hand near the cheek |
| Confused | CH-04 r02, approved | Head tilted, frills up on one side and down on the other, eyes round, small wavering mouth |
| Proud | CH-04 r02, approved | Chin up, eyes half-lidded and pleased, frills fanned up and out, chest out, small smile |
| Upset / pouty | CH-04 r02, approved | Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, frills drooped low. Gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 4, strip 5, strip-b 5. This is the arrangement the founder approved for CH-04-hatchling-expressions, reused so the family's sheets read together. Every face panel is the same front-facing head-and-shoulders framing at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (4), full body:
  1. SLEEPY STRETCH: the family's sleepy stretch, as CH-08's axolotl: sitting up, both arms raised high, mouth open in a wide yawn-smile, eyes closed, frills stretched up.
  2. HAPPY WIGGLE: happy wiggle, as CH-07: seated, body swaying to one side, eyes closed in happy arcs, frills lifted, tail curving.
  3. SPLASH HOP: splash, carried from CH-07's Budling to the Hatchling: a small hop with arms out and a delighted open mouth, a small stylised felt splash at its feet. No buds or hip mark.
  4. FRILLS FANNED: frills fanned out, carried from CH-07's Bloom to the Hatchling: seated, all six frills spread wide, a proud open smile. Its own frills only, no veils or wings.
- MUTED: the happy state as one still frame whose frills, eyes, tail and posture carry it entirely, with no sparkle marks, sound marks or motion lines. It proves the emotion reads with sound off.
- REDUCED MOTION: the sleepy stretch as a single held key pose, with no motion lines, matching the approved CH-04 sheet. It proves the family's signature motion still reads in reduced-motion play.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, frills fanned fully wide) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, round open mouth, frills flared straight out) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §8.

### 6. Scale and framing

Hatchling proportions follow the model and the approved growth targets: compact and plump, head about half its body height, excluding frills and tail. No doll appears on this sheet. Face panels: front-facing head and shoulders with all six frills in frame, eyes on one horizontal line across every panel, the same head size in every cell. Body panels: full figure, feet on one ground line, the same figure scale in all four; the splash hop lifts just off it.

### 7. Articulation reference

This sheet is a character reference, not a physical asset. The Negative Space and Articulation Protocol applies to the model, not here. The model exists (§2) with full leg chains, a five-joint tail, a head and twelve frill joints; the game sways three frills a side and paddles four legs. As a reference for extending it, the sheet shows the frills moving as the axolotl's ears, each side independently; the eyelids and mouth as the main facial controls; the arms raised clear of the head and frills in the stretch; and the tail as a separate expressive part. Frills must never pass into one another or the head when fanned or folded. Blush changes intensity, not placement. Whatever the charts set as frill ornament rides on the frills and must stay visible when they move.

### 8. Production notes

For the sheet: "Shared semantic controls with axolotl-specific deformation: eyelids, mouth, blush, the frills on each side and the tail move independently. Neutral is the return pose for every state. Hatchling anatomy only: no wing buds, veils, fins or fin-wings. Frills never pass into each other or the head. Coat, freckles, tail and frill edging never change with expression. Muted and reduced-motion reads require no sound or motion."

### 9. Permitted variation

Within approval: the exact curve of a lid or mouth, the size of a smile, how far a frill fans or folds, the blush strength and the splash's size may be refined while keeping each state distinct from its neighbours, CH-08's face language and the model's identity. Changing the state list, the framing, or the Hatchling's anatomy or colours requires a new revision.

### 10. Review criteria

- All fourteen states present, labelled, and distinguishable from one another at thumbnail size; the original eight read as CH-08's axolotl row does.
- Identity identical in every panel and recognisably the production model of the runtime study: same face, frills, body, tail and colours. Nothing about its look changes (D-029).
- Neutral is identical wherever it appears, including the end of both strips. Strips change smoothly in even steps.
- Panels that go beyond the current rig (§2) are drawn as the target and noted as such in the Studio, never presented as current behaviour.
- Body poses read from silhouette alone. Muted and reduced-motion panels read without sound or motion.
- No wing buds, veils, fins or fin-wings; frills never pass into each other or the head; no wet, rubbery or scaly look; no human mouth shapes; no distress in upset/pouty.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

Inherited rather than proposed: the fourteen-state list, the six-and-seven grid, the four body panels, both strips and the MUTED and REDUCED MOTION treatment (the sleepy stretch held), all approved for CH-04-hatchling-expressions-r02; the original eight states and the stretch as CH-08 draws them on this Hatchling; and the identity, which is the founder-accepted model. Proposed by this plan:

- how the frills move in the states CH-08 does not show (§4): lifted in happiness, curved forward in affection, uneven in confusion, fanned up in pride, folded back when bashful and drooped in a sulk;
- the body poses: the stretch from CH-08 and the happy wiggle from CH-07, with CH-07's splash and frills-fanned motions carried from the Budling and Bloom to the Hatchling, without buds or veils;
- a small stylised felt-and-thread splash in the splash hop, rather than water effects;
- MUTED shown with the happy state;
- the model's shape and colour zones drawn in CH-07's soft felt and stitching.

## Open items

- Non-blocking: the earlier author's blockers are resolved. CH-07 and CH-08 were inspected firsthand, and `assets/hatchlings/README.md`, `game/src/core/creatures.js` and `design/playable-slice-decisions.md` were read and reconciled with `assets/hatchlings/hatchling-axolotl.glb` (§2). The model and the sheets agree on the Hatchling; D-029 retains it.
- Non-blocking: §2 lists the directions that exceed the current rig. Whether the model can be extended to them is untested; extending it would be separate, authorized modelling work under the Negative Space and Articulation Protocol.
- Non-blocking: the runtime study's light renders the rose more magenta than the game's hex values, and its fourteen states differ only a little head-on. CH-07's rose is softer and peachier. The sheet uses the game's hex values in CH-07's felt; the founder may prefer CH-07's softer rose, which would be a colour change for the model, not this sheet.
- Non-blocking: the Astral Bloom archive records behind the model's provenance were not opened; the provenance above is as `assets/hatchlings/README.md` records it.

## Image-generation brief

Generated panels only; the Studio supplies captions.

Create original character expression illustrations for Where Stars Hatch in the Celestial Folkcraft style: a handmade plush baby axolotl of velvety short-pile felt with soft stitching. Warm parchment background (#FFF3DF), soft even light, matte felt texture, no photorealism, nothing wet, rubbery or scaly. No text, labels or numbers in the picture.

The axolotl hatchling must match the attached runtime study of the game's own model, drawn in the soft felt of the attached CH-07 sheet. It is small, compact and plump, its head about half its body height. Its felt is soft rose (#e98ea6) with a paler pearl-pink belly (#f4bfcb). Its head is broad and round with very full cheeks, and three feathery frill branches stand out on each side in a deeper rose (#d65b7e). Its body is small and upright, with four short limbs, small rounded hands and feet, and a tapered tail trailing long and low behind. The eyes are wide-set, round, very dark navy (#3b2f4a) and glossy, each with one white highlight. It has a tiny raised nose bump, a stitched "w" mouth and soft pink blush low on the cheeks (#ff6f94). A few lavender freckles across the top of each cheek; the frills on its left edged in tiny waves, on its right in tiny scallops; the tail trailing long and low behind. No forehead star, wing buds, veils or fins. It must look like the same character in every panel, and like the game's model.

Face panels: Front-facing head and shoulders, all six frills in frame, forepaws just visible, same head size and eye line in every face panel. NEUTRAL: Eyes open and round, mouth a small closed "w", the three frills a side standing out evenly, as the runtime study's neutral. This sets the look. Then one panel each:

- HAPPY: Bright open eyes, small open smile, frills lifted and relaxed.
- DELIGHTED: Eyes closed in upward arcs, mouth open in a wide smile, frills fanned wide and up.
- CURIOUS: Wide bright eyes, small smile, frills lifted forward, head tilted.
- SLEEPY: Eyes closed in downward arcs, head lowered, frills drooping and folded back.
- SURPRISED: Wide eyes, small round open mouth, frills flared straight out.
- CONTENT: Eyes softly closed in upward arcs, small closed smile, frills resting softly.
- AFFECTIONATE: Soft round eyes, gentle smile, deeper blush, head leaning in, frills curved gently forward.
- MISCHIEVOUS: One eye winking, sly half-smile, frills perked on one side.
- DETERMINED: Small brows angled toward the nose, firm little mouth, frills set firmly back.
- BASHFUL: Eyes glancing down and aside, frills folded slightly back, deeper blush, a hand near the cheek.
- CONFUSED: Head tilted, frills up on one side and down on the other, small wavering mouth.
- PROUD: Chin up, pleased half-closed eyes, frills fanned up and out, chest out, small smile.
- UPSET / POUTY: Lowered lids, downcast eyes, puffed cheeks, small downturned mouth, frills drooped low; a gentle sulk.

Full-body panels: Full body, feet on one ground line, same figure scale in every body panel.

- SLEEPY STRETCH: A sleepy stretch: sitting up, both arms raised high, eyes closed, mouth open in a wide yawn-smile, frills stretched up.
- HAPPY WIGGLE: A happy wiggle: seated, body swaying to one side, eyes closed in happy arcs, frills lifted, tail curving.
- SPLASH HOP: A small hop with arms out, a delighted open mouth, frills swept back, a small stylised felt-and-thread splash at its feet.
- FRILLS FANNED: Seated, all six frills spread as wide as they go, a proud open smile, chest out.
- MUTED: The HAPPY state as one still frame, seated: bright eyes, open smile, frills lifted, tail curving. No sparkle marks, sound marks or motion lines.
- REDUCED MOTION: The sleepy stretch held as a single key pose: arms raised, eyes closed, body still. No motion lines.

Two strips of five face panels each, in even steps: from the biggest delighted smile (frills fanned fully wide) back to neutral; from the strongest startle (eyes widest, frills flared straight out) back to neutral.

Use the runtime study (identity), CH-07 (axolotl family) and CH-08 (the original eight states on this Hatchling) as references when available.

## Handoff

- Saved together: `concept-art/engine/plans/CH-07-hatchling-expressions-r01.md`, `CH-07-hatchling-expressions-r01.json` and `CH-07-hatchling-expressions-r01.guide.json`, with the identity reference `asset-foundry/integration/axolotl-hatchling-runtime-study.png`, in batch PB-20261211-02.
- Blockers resolved: the earlier author could not open the reference images or reconcile the model with the Hatchling's identity. Both were done for this plan, in the repository (§1, §2).
- Approval boundary: approved under D-066 on 2026-12-21, with the couple added. Modelling, spending and deployment of artwork are not authorized.
- Next action: Momo picks it up from the repository and builds the Studio sheet, NEUTRAL first, matched against the runtime study and the turnaround.

## Review record

Founder accepted both Axolotl Hatchling expression pages in the Lantern Workshop, after independent review of the exact PNGs. The Axolotl Hatchling runtime study governs likeness, supported by the family sheet and the axolotl expression row in CH-08. The sheets show fourteen expressions, four full-body poses, muted happy and held stretch alternatives, and two five-step returns ending on the same pixel-identical neutral portrait. Six frills with scallop and wave stitches on their own sides, lavender freckles, and low swept tail. No wings, wing buds, veils, fins or forehead marking. Wink, open mouth and puffed cheeks are artistic targets. So are the splash hop and separate frill fans. No game or rig validation was performed. No model, animation, audio, or game changes.

- [Page 1 — The Axolotl Hatchling](../../companions/CH-07-hatchling-expressions-r01.png)
- [Page 2 — From Peak to Quiet](../../companions/CH-07-hatchling-expressions-r01-page-2.png)
