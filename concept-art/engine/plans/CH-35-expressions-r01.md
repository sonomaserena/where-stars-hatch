# CH-35 — Fox Bloom, The Cinderveil | Expression sheet r01

- Status: `awaiting-approval` (2026-12-11). Drafted by Claude Code in batch PB-20261211-02, after the earlier author's reported blockers were resolved by inspecting the reference artwork and production records in the repository (see Handoff). Not approved. Plan approval would not be artwork acceptance, production validation or authorization to spend, model or deploy; generation needs its own instruction.
- Assignment: CH-35-expressions, focus sheet, required; category expression; subject CH-35 Fox Bloom ("The Cinderveil"), the Bloom stage of the CH-04 Fox family lineage; Studio family expression-sheet@1. One of the visual specification's required sheets, one per family and growth stage.
- Intended output: `CH-35-expressions-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/companions/CH-35-expressions-r01.png`, as character reference for expression and animation work. Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. No `CH-35-expressions-r*` file is in `concept-art/engine/plans/` at the source revision, and the planner's reconciliation lists the assignment as new plan eligible with no related plan.
- Structured brief: [CH-35-expressions-r01.json](CH-35-expressions-r01.json). Its references are pinned to the source revision; the runtime study PNG, if any, is pinned by its SHA-256 in §1.
- Panel guide: [CH-35-expressions-r01.guide.json](CH-35-expressions-r01.guide.json), checked against the real expression-sheet@1 sheet by the Studio's own guide checker.
- Source revision: `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`. All written sources, models and reference images below were read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`: `design/visual-spec.md` §3 (the canonical companion expression set and its tests), `design/game-design.md` §5 (the Bloom stage, fox family traits, growth proportions, wingspan, one wing per person, "folded wings can shelter a sleeping Bloom", Bloom Day's first flight), `design/playable-slice-decisions.md` (D-027, D-028), `design/decisions.md` D-046, `concept-art/README.md` (where the sheets and the game's rules differ), `design/asset-register.json`, `concept-art/engine/coverage.json`, `concept-art/studio/templates/expression-sheet.layout.json`, `asset-foundry/runtime/expression-sheets.md`, `AGENTS.md`, and the approved [CH-04-hatchling-expressions-r02](CH-04-hatchling-expressions-r02.md), whose arrangement this sheet reuses.

Production records read to establish what exists for this stage: `game/src/core/growth.js`, `game/src/core/creatures.js`, `game/src/core/silhouettes.js`, `game/src/core/expressions.mjs`, `assets/budlings/README.md` and `asset-foundry/integration/README.md`.

Reference images, all inspected firsthand by Claude Code on 2026-12-11:

- `concept-art/companions/CH-35-fox-bloom.png` (SHA-256 `39e871f721e12834e0920b17c229031ab3984a1f7584faf47f49b31e0fd54d63`), the subject's own sheet, "The Cinderveil", Fire family, Stage III of III, accepted as an artistic identity on 2026-12-11 (D-046). **This is the identity reference.** Seen: front, three-quarter, side and back turnarounds; ember-moth wings with rounded upper lobes and scalloped lower lobes, edged in antique gold and embroidered with gold veins, crescents and four-point stars, joined at the back by a cream flower-like boss; a layered cream chest mane; ears with ember-brown backs and long cream tufts; cream cheek tufts; two small cocoa brow dots; a small gold flame on the forehead; cocoa paws with rose pads; a large cream candlewick plume tail; four expressions and poses (laughing with sparkle marks, looking up at a butterfly, asleep wrapped in a wing, flying with a star trail); detail studies; the wings extended and folded; a growth line at 150%; and a base palette of Burnished Apricot `#D99156`, Autumn Ember `#B86B39`, Candlelight Cream `#FFF0CE`, Antique Gold `#D6A258`, Dusty Rose `#E9AD9C` and Twilight Cocoa `#79513C`.
- `concept-art/companions/CH-34-fox-budling.png` (SHA-256 `2e75d3eb2bc7718e0be60d8bfb8ae76b20038885f628bfb7281a1bd374310987`): the Budling the Bloom grows from, for the face, ears, ruff, paws and felt it keeps.
- `asset-foundry/integration/fox-budling-runtime-study.png` (SHA-256 `f1f09c3d4efbcc849018d4950d6cee31e16e81799bf9520e7d990a75c60fd320`): the production Fox Budling as the game draws it in all fourteen states, rendered for the CH-34 plan from page 3 of `asset-foundry/integration/visual-review.pdf`. It shows how the game draws this line's face, which the Bloom keeps.
- `concept-art/companions/CH-04-fox-family.png` (SHA-256 `a35d40c43b711175777c5e8c00c45a3b430472fa409c93f265324a830ea989d8`), the lineage sheet: its Bloom, the family's pounce and sweeping tail, and the note that wing colours are examples set by each garden's charts.
- `concept-art/companions/CH-08-hatchling-expressions.png` (SHA-256 `c720478bae90601880f08a764c51e6449c6b7aab8767b6a71e129057c2af3d3c`): the original eight states and sleepy stretch, fox row. Hatchling faces, so a style reference for the face language, not artwork to reuse.

Existing coverage, checked so nothing is planned twice: CH-35 shows four expressions and poses, CH-08 covers hatchlings, and no runtime study exists for any Bloom. None is the required sheet: a fixed neutral, the fourteen labelled states, body thumbnails, the two strips and the muted and reduced-motion reads.

### 2. No production model yet

There is no Fox Bloom model, and this plan does not assume one. Inspected for this plan:

- `game/src/core/growth.js` grows a companion from hatchling to budling only ("Bloom Day comes later"), and `creatures.js` defines hatchling and budling models, none for a Bloom.
- `game/src/core/silhouettes.js` draws the faint outline of each family's Bloom for the Look Closer page, with the fox's wings in outline. That is a 2D silhouette, not a model.
- The register lists no production asset for CH-35, and no Bloom appears in the expression study tool or the founder visual review.

So this sheet is a target for a model still to be made, not a description of one. The nearest production evidence is the Fox Budling (`assets/budlings/budling-fox.glb`, planned in CH-34-expressions-r01): its face is built in code and pinned to the head, and the game drives every companion state through the same four controls in `game/src/core/expressions.mjs`: *lid* (both eyes' height together), *tilt* (head roll), *lift* (ears outward) and *smile* (mouth width). A Bloom built the same way would start from those controls.

Everything this sheet shows beyond them is direction for that future model, not a claim about any rig:

- open mouths, a wink, closed arc-shaped eyes, gaze, blush strength and puffed cheeks, as on the other fox sheets;
- brow dots that rise, angle and tilt with feeling;
- two wings that fold, half-raise, flutter, spread, droop, curve forward and shelter, moving apart from the body;
- a candlewick plume whose tip glows softly, brightening a little with joy and dimming in sleep;
- hovering flight, the pounce, the stretch, and sleeping under a folded wing.

Whether and how a Bloom model can do these is untested. Building it is separate, authorized modelling work under the Negative Space and Articulation Protocol, which this sheet would serve as a reference.

### 3. Identity

The Fox Bloom, "The Cinderveil", is CH-35, accepted by the founder on 2026-12-11 (D-046), with CH-34 and CH-04 behind it and CH-08's face language. It is a small winged fairy fox in felted wool, 1.5 times the hatchling, its head about 42% of its body height: slightly longer and more graceful than the Budling, with a rounded belly, short limbs and large eyes. Its features:

- a burnished-apricot coat with ember shading;
- tall ears with ember-brown backs and long cream tufts;
- soft cream cheek tufts, and a full, layered cream chest mane that is coat, not a collar;
- cocoa paws with dusty-rose pads;
- a large cream candlewick plume tail, its tip glowing softly like a lit wick;
- two ember-moth wings, 150% of body height when open, with rounded upper lobes and scalloped lower lobes, edged in antique gold, embroidered with gold veins, crescents and four-point stars, and joined at the back by a cream flower-like boss. At rest they fold upright behind the shoulders.

The face keeps the line's: large, round, very dark glossy eyes with one white highlight, two small cocoa brow dots above them, a small dark-brown nose, a stitched "w" mouth and dusty-rose blush on the cheeks. The game draws this face on the Budling (the runtime study), and the Bloom keeps it.

The coat colours, Moon markings, Mars tail type, Venus ear ornaments, wing colours and wing aspect pattern are chart-driven. In play one wing carries each person's colour, the strongest contact paints its pattern, and the Venus ornament is echoed at the wing edges; CH-35 colours both wings alike. This sheet shows the untinted reference: CH-35's palette, with both wings as drawn. CH-35's small gold forehead flame is left off, because it is not one of the game's Moon marks and a fox shows a forehead mark only when the chart gives one (proposed below). Expressions change eyes, brows, lids, mouth, blush, ears, head, wings, posture, tail and the tail tip's glow, never the genetic traits.

### 4. Expression set

The visual specification's fourteen companion states. The original eight keep CH-08's face language, carried to the Bloom's face; CH-35's own expression panels set the delighted, curious and sleeping looks. The five states added later (happy, bashful, confused, proud and upset/pouty) follow the direction the founder approved in CH-04-hatchling-expressions-r02, so they are inherited, not new. The wings, the brow dots and the tail tip's glow are the Bloom's new expressive parts; how they move with each state is proposed.

| State | Source | Face and body |
| --- | --- | --- |
| Neutral | Fixed reference | Seated, facing front as CH-35's front view; eyes open and round; mouth a small closed "w"; ears upright; wings folded upright behind the shoulders; tip of the plume softly lit |
| Happy | CH-04 r02, approved | Round open eyes with bright highlights, small open smile, ears relaxed upright, wings lifted a little apart |
| Delighted | CH-08, CH-35 | Eyes closed in upward arcs, mouth open in a wide laugh, brow dots raised, ears up, wings fluttered open, as CH-35's laughing panel without its sparkle marks |
| Curious | CH-08, CH-35 | Eyes wide and looking up, small smile, brow dots raised, ears pricked forward, head tilted, as CH-35's look-up panel without the butterfly |
| Sleepy | CH-08, CH-35 | Eyes closed in downward arcs, head lowered, ears drooping, wings folded low and loose, the plume's glow dimmed |
| Startled / surprised | CH-08 | Eyes wide, brow dots high, small round open mouth, ears up and back, wings flicked half open; one state with two intensities, the stronger shown in Strip B |
| Content | CH-08 | Eyes closed in soft upward arcs, small closed smile, ears relaxed, wings folded softly |
| Affectionate | CH-08 | Eyes round and soft, gentle smile, stronger blush, head leaning in, wings curved a little forward as if to hold |
| Mischievous | CH-08 | One eye winking, one brow dot raised, sly half-smile, ears perked |
| Determined | CH-08 | Brow dots angled toward the nose, upper lids lowered a little, eyes round, mouth firm and small, ears forward, wings half-raised |
| Bashful | CH-04 r02, approved | Eyes glancing down and aside, ears slightly back, blush stronger, one wing drawn a little forward across the shoulder |
| Confused | CH-04 r02, approved | Head tilted, brow dots uneven, one ear up and one angled out, eyes round, small wavering mouth |
| Proud | CH-04 r02, approved | Chin up, eyes half-lidded and pleased, chest mane puffed out, wings spread wide, small smile |
| Upset / pouty | CH-04 r02, approved | Lids lowered, eyes downcast, brow dots tilted up in the middle, cheeks puffed, small downturned mouth, ears drooped back, wings drooped. Gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 5, strip 5, strip-b 5. This is the arrangement the founder approved for CH-04-hatchling-expressions, reused so the family's sheets read together; BODY has five panels instead of four so the family's sleepy stretch, its first flight and sleeping under a wing all fit. Every face panel is the same front-facing head-and-shoulders framing at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (5), full body:
  1. SLEEPY STRETCH: the family's sleepy stretch carried to the Bloom: forepaws stretched forward and low, rump up, plume raised, eyes closed, mouth open in a yawn-smile, both wings stretched up and open.
  2. POUNCE: pounce, front low and plume high, wings half-raised for balance.
  3. SWEEPING PLUME: sweeping tail, the full candlewick plume swept to one side, its tip softly glowing, wings folded.
  4. FIRST FLIGHT: hovering just above the ground line, wings fully open, paws tucked, plume trailing, as CH-35's flying panel without the star trail.
  5. SHELTERED SLEEP: asleep, curled with the plume round it and one wing folded over it like a blanket, as CH-35 draws it.
- MUTED: the happy state as one still frame whose ears, eyes, wings, plume and posture carry it entirely, with no sparkle marks, sound marks or motion lines. It proves the emotion reads with sound off.
- REDUCED MOTION: the first flight as a single held key pose, wings held open and the body still, with no motion lines or trail. Flight is the Bloom's new motion, so this proves its reduced-motion alternative still reads.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, ears fully up, wings fully open) easing in even steps to neutral, the wings settling back to folded.
- STRIP B (5): startled at its strongest (eyes widest, brow dots highest, ears back, wings flicked half open) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §8.

### 6. Scale and framing

Bloom proportions follow the approved growth targets and CH-35's growth line: 1.5 times the hatchling, head about 42% of body height, excluding ears, wings and tail; open wingspan 150% of body height. No doll appears on this sheet. Face panels: front-facing head and shoulders, eyes on one horizontal line across every panel, the same head size in every cell, the top of the chest mane in frame and the upper wing lobes showing behind the shoulders, so the wings' part in each feeling reads. Body panels: full figure including the wings, on one ground line (FIRST FLIGHT and REDUCED MOTION hover just above it), the same figure scale in all five.

### 7. Articulation reference

This sheet is a character reference, not a physical asset, and there is no model yet (§2). For the model to come, the sheet shows ears moving independently; eyelids, brow dots and mouth as the main facial controls; the two wings as separate parts that fold, open and droop from one root behind the shoulders; the plume as a separate expressive part; and the chest mane and cheek tufts as coat that may puff but never detaches. Folded wings must sit clear of the mane, plume and each other, and an open wing must clear the ears and head. The wing that shelters the sleeping Bloom lies over the body without passing into it. Blush and the tail tip's glow change intensity, not placement. Whatever the charts set as ear ornament, and its echo at the wing edges, must stay visible when the ears and wings move.

### 8. Production notes

For the sheet: "Shared semantic controls with fox-specific deformation: eyelids, brow dots, mouth, blush, ears, both wings and the plume move independently. Neutral is the return pose for every state. Bloom anatomy: two wings that fold upright at rest; the plume's tip glows softly, never as particles. Wings never pass into the mane, plume or each other. Chart-set coat, markings, tail type, ear ornaments and wing colours and pattern never change with expression. Muted and reduced-motion reads require no sound or motion."

### 9. Permitted variation

Within approval: the exact curve of a lid, brow dot or mouth, the size of a smile, how far an ear or wing turns, the blush strength, the tail tip's glow and the mane's puff may be refined while keeping each state distinct from its neighbours, CH-08's face language and CH-35's identity. Changing the state list, the framing, or the Bloom's anatomy or colours requires a new revision.

### 10. Review criteria

- All fourteen states present, labelled, and distinguishable from one another at thumbnail size; the original eight read as CH-08's fox row does, on the Bloom's face.
- Identity identical in every panel and recognisably CH-35: same face, brow dots, ears, tufts, mane, wings, plume and colours, and recognisably grown from CH-34.
- Neutral is identical wherever it appears, including the end of both strips. Strips change smoothly in even steps.
- The sheet is a target for a model that does not exist yet; nothing in the Studio presents it as current behaviour.
- Body poses read from silhouette alone, and the wing silhouette identifies the fox even in shadow. Muted and reduced-motion panels read without sound or motion.
- No forehead flame; wings never pass through mane, plume, ears or each other; the tail tip glows softly, without particles; no human mouth shapes; no distress in upset/pouty.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

Inherited rather than proposed: the fourteen-state list, the six-and-seven grid, both strips and the MUTED and REDUCED MOTION treatment, all approved for CH-04-hatchling-expressions-r02, and the identity, which is the founder-accepted CH-35. Proposed by this plan:

- how the wings move with each state (§4): fluttered open in joy, spread in pride, flicked half open in a startle, curved forward in affection, one drawn forward when bashful, folded low in sleep and drooped in a sulk;
- CH-35's two cocoa brow dots used as the Bloom's brows, rising, angling and tilting with feeling;
- the plume's tip glowing softly in every panel, a little brighter in delight and dimmer in sleep, never as particles;
- five body poses rather than four: the sleepy stretch with wings, the pounce with wings half-raised, the sweeping plume, the first flight from CH-35 and sleeping under a wing;
- MUTED shown with the happy state, and REDUCED MOTION with the flight held as one key pose;
- CH-35's gold forehead flame left off the reference, as the concept-art notes treat the axolotl's forehead star: it is not one of the game's Moon marks, and a fox wears a forehead mark only when its chart gives one (an air Moon's gold crescent);
- CH-35's bright burnished apricot kept for the wings, as accepted, rather than the design text's "dusky".

## Open items

- Non-blocking: the earlier author's blockers are resolved. CH-35, CH-34, CH-04 and CH-08 were inspected firsthand, and the production records were checked: there is no Fox Bloom model, runtime study or rig, so the sheet is a target for a model still to be made (§2).
- Non-blocking: the forehead flame (proposed omitted) and the wing colour (proposed as CH-35's apricot, not "dusky") are the founder's call. Restoring the flame as a family feature would need a Moon-table change, which this plan does not make.
- Non-blocking: the register still marks CH-35 as a legacy identity with acceptance unconfirmed, while D-046 records the founder's acceptance on 2026-12-11. This plan follows D-046. Updating the register is separate work.
- Non-blocking: CH-35's wing embroidery (crescents and four-point stars) is kept as drawn for the untinted reference. In play the strongest contact sets the wing pattern, so a real garden's Bloom may carry a different motif.

## Image-generation brief

Generated panels only; the Studio supplies captions.

Create original character expression illustrations for Where Stars Hatch in the Celestial Folkcraft style: a handmade plush fairy fox of soft felted wool with visible fibre, with embroidered felt wings. Warm parchment background (#FFF3DF), soft even light, matte felt texture, no photorealism, no shine on the fur. No text, labels or numbers in the picture.

The fox Bloom must match the attached CH-35 sheet. It is a small winged fox, a little longer and more graceful than a budling but still round-bellied with short limbs, its head a little under half its body height. Its coat is burnished apricot (#D99156) with ember shading (#B86B39). Its tall ears have ember-brown backs and long cream tufts. It has soft cream cheek tufts and a full, layered cream chest mane (#FFF0CE). Its paws are cocoa (#79513C) with dusty-rose pads. A large cream candlewick plume tail ends in a tip that glows softly like a lit wick. Two ember-moth wings grow behind the shoulders, with rounded upper lobes and scalloped lower lobes, edged in antique gold (#D6A258), embroidered with gold veins, crescents and four-point stars, and joined at the back by a cream flower-like boss; at rest they fold upright. The eyes are large, round, very dark and glossy, each with one white highlight, with two small cocoa brow dots above them. It has a small dark-brown nose, a stitched "w" mouth and dusty-rose blush (#E9AD9C). No forehead mark. It must look like the same character in every panel.

Face panels: Front-facing head and shoulders, the top of the chest mane in frame and the upper wing lobes showing behind the shoulders, same head size and eye line in every face panel. NEUTRAL: Eyes open and round, brow dots level, mouth a small closed "w", ears upright, wings folded upright behind the shoulders, as CH-35's front view. This sets the look. Then one panel each:

- HAPPY: Bright open eyes, small open smile, ears relaxed, wings lifted a little apart behind the shoulders.
- DELIGHTED: Eyes closed in upward arcs, mouth open in a wide laugh, brow dots raised, ears up, wings fluttered open behind the shoulders.
- CURIOUS: Wide eyes looking up, brow dots raised, small smile, ears pricked forward, head tilted.
- SLEEPY: Eyes closed in downward arcs, head lowered, ears drooping, wings folded low and loose.
- SURPRISED: Wide eyes, brow dots high, small round open mouth, ears up and back, wings flicked half open.
- CONTENT: Eyes softly closed in upward arcs, small closed smile, ears relaxed, wings folded softly.
- AFFECTIONATE: Soft round eyes, gentle smile, deeper blush, head leaning in, wings curved a little forward.
- MISCHIEVOUS: One eye winking, one brow dot raised, sly half-smile, ears perked.
- DETERMINED: Brow dots angled toward the nose, firm little mouth, ears forward, wings half-raised.
- BASHFUL: Eyes glancing down and aside, ears slightly back, deeper blush, one wing drawn a little forward across the shoulder.
- CONFUSED: Head tilted, brow dots uneven, one ear up and one out, small wavering mouth.
- PROUD: Chin up, pleased half-closed eyes, chest mane puffed out, wings spread wide, small smile.
- UPSET / POUTY: Lowered lids, downcast eyes, brow dots tilted up in the middle, puffed cheeks, small downturned mouth, ears back, wings drooped; a gentle sulk.

Full-body panels: Full body including the wings, feet on one ground line (or hovering just above it), same figure scale in every body panel.

- SLEEPY STRETCH: A sleepy stretch: forepaws stretched forward and low, rump up, plume raised, eyes closed, a yawning smile, both wings stretched up and open.
- POUNCE: A playful pounce crouch, front low, rump and plume high, wings half-raised, eyes bright.
- SWEEPING PLUME: Seated, the full cream candlewick plume swept to one side, its tip softly glowing, wings folded, a happy smile.
- FIRST FLIGHT: Hovering just above the ground line, both wings fully open, paws tucked, plume trailing behind, a delighted face. No trail or sparkles.
- SHELTERED SLEEP: Asleep, curled up with the plume round the body and one wing folded over it like a blanket, eyes closed, the plume's tip glowing dimly.
- MUTED: The HAPPY state as one still frame, seated: bright eyes, open smile, ears up, wings lifted apart, plume raised. No sparkle marks, sound marks or motion lines.
- REDUCED MOTION: The first flight held as a single key pose: hovering, wings held open, body still. No motion lines, trail or sparkles.

Two strips of five face panels each, in even steps: from the biggest delighted laugh (wings fully open) back to neutral; from the strongest startle (eyes widest, brow dots highest, wings flicked half open) back to neutral.

Use CH-35 (identity), CH-34 (the Budling it grows from), the Fox Budling runtime study (the line's face as the game draws it), CH-04 (fox family) and CH-08 (hatchling face language) as references when available.

## Handoff

- Saved together: `concept-art/engine/plans/CH-35-expressions-r01.md`, `CH-35-expressions-r01.json` and `CH-35-expressions-r01.guide.json`, in batch PB-20261211-02.
- Blockers resolved: the earlier author could not open the reference images or confirm the production model records. The images were inspected and the records read, and they establish that no Fox Bloom model exists, so the sheet is planned as a target (§1, §2).
- Approval boundary: awaiting the founder's approval of this exact revision. Generation needs the founder's separate instruction. Modelling, spending and deployment of artwork are not authorized.
- Next action: the founder's decision in the batch's consolidated review packet, including the forehead flame and the wing colour. If approved and generation is authorized, build the Studio sheet from the guide and generate the panels, NEUTRAL first, matched against CH-35.
