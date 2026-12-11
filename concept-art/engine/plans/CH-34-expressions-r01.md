# CH-34 — Fox Budling, Emberheart | Expression sheet r01

- Status: `awaiting-approval` (2026-12-11). Drafted by Claude Code in batch PB-20261211-02, after the earlier author's reported blockers were resolved by inspecting the reference artwork and production records in the repository (see Handoff). Not approved. Plan approval would not be artwork acceptance, production validation or authorization to spend, model or deploy; generation needs its own instruction.
- Assignment: CH-34-expressions, focus sheet, required; category expression; subject CH-34 Fox Budling ("Emberheart"), the Budling stage of the CH-04 Fox family lineage; Studio family expression-sheet@1. One of the visual specification's required sheets, one per family and growth stage.
- Intended output: `CH-34-expressions-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/companions/CH-34-expressions-r01.png`, as character reference for expression and animation work. Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. No `CH-34-expressions-r*` file is in `concept-art/engine/plans/` at the source revision, and the planner's reconciliation lists the assignment as new plan eligible with no related plan.
- Structured brief: [CH-34-expressions-r01.json](CH-34-expressions-r01.json). Its references are pinned to the source revision; the runtime study PNG, if any, is pinned by its SHA-256 in §1.
- Panel guide: [CH-34-expressions-r01.guide.json](CH-34-expressions-r01.guide.json), checked against the real expression-sheet@1 sheet by the Studio's own guide checker.
- Source revision: `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`. All written sources, models and reference images below were read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `f9051e7e8ab13d3cb6eebd3962d98df6a637df45`: `design/visual-spec.md` §3 (the canonical companion expression set and its tests), `design/game-design.md` §5 (fox family traits, growth proportions, one wing bud per person), `design/playable-slice-decisions.md` (D-028 and the Fox Budling decisions D-036 to D-038), `design/decisions.md` D-046, `concept-art/README.md` (where the sheets and the game's rules differ), `design/asset-register.json`, `concept-art/engine/coverage.json`, `concept-art/studio/templates/expression-sheet.layout.json`, `asset-foundry/runtime/expression-sheets.md`, `AGENTS.md`, and the approved [CH-04-hatchling-expressions-r02](CH-04-hatchling-expressions-r02.md), whose arrangement this sheet reuses.

Production records for the existing model, read for this plan: `assets/budlings/README.md`, `assets/budlings/fox/budling-fox.json` (the build report), `research/budlings/fox-budling-revision.md` (revision 1 and its round 2), `game/src/core/creatures.js`, `game/src/core/expressions.mjs`, `game/src/core/growth.js` and `asset-foundry/integration/README.md`. The pilot record `research/budlings/fox-budling-pilot.md` and the bud code in `game/src/core/props.js` are known here only through the revision record's summary.

Reference images, all inspected firsthand by Claude Code on 2026-12-11:

- `asset-foundry/integration/fox-budling-runtime-study.png` (SHA-256 `f1f09c3d4efbcc849018d4950d6cee31e16e81799bf9520e7d990a75c60fd320`): page 3 of the founder visual review `asset-foundry/integration/visual-review.pdf` (SHA-256 `08878ef426fd4e5abe0c3519765a7a101e1fe9c4cd9943645f7f5fbfd1563354`), rendered to PNG for this plan. It is the production model drawn by the game's own PlayCanvas renderer in all fourteen held states and a neutral return, with fixed light and camera. **This is the identity reference.**
- `concept-art/companions/CH-34-fox-budling.png` (SHA-256 `2e75d3eb2bc7718e0be60d8bfb8ae76b20038885f628bfb7281a1bd374310987`), the subject's own sheet, "Emberheart", Fire family, Stage II of III, accepted as an artistic identity on 2026-12-11 (D-046). Seen: front, three-quarter, side and back turnarounds; cupped ears with ember rims and cream insides; cheek and forehead tufts; a layered cream chest ruff; cocoa paws; a fuller brush tail with a cream tip; two folded wing buds of almond feathers edged and veined in gold; four expressions and poses (a joyful laugh with sparkle marks, looking up at a butterfly, asleep curled with the brush wrapped round, a playful crouch); detail studies; a growth line at 125%; and a base palette of Apricot `#D99156`, Ember `#B86B39`, Cream `#F4DFC0`, Blush `#E9AD9C` and Cocoa `#79513C`.
- `concept-art/companions/CH-04-fox-family.png` (SHA-256 `a35d40c43b711175777c5e8c00c45a3b430472fa409c93f265324a830ea989d8`), the lineage sheet: its Budling between Hatchling and Bloom, the family's curious head tilt, pounce and sweeping tail, and the note that wing colours are examples set by each garden's charts.
- `concept-art/companions/CH-08-hatchling-expressions.png` (SHA-256 `c720478bae90601880f08a764c51e6449c6b7aab8767b6a71e129057c2af3d3c`): the original eight states and sleepy stretch, fox row. Hatchling faces, so a style reference for the face language, not artwork to reuse.
- From the model's own record: `research/budlings/fox-revision/1-ch34-current-revised.png` (SHA-256 `ae5bc67d1ad15b74081b64425d58cba3b153154474776da51cc0ce48de9241e8`), `3-in-game-face-390x844.png` (SHA-256 `e2953a54ce133ed833150176ca4b3a626c05e8bc0aeb3dcb25735c54520bc856`) and `6-round2-wing-buds.png` (SHA-256 `0d44accfa208741bebf5f042939edbc0bba48a6d56cce01e34d75ce8d2d8bf95`): the model beside CH-34 from four sides, its face in the game wearing a sample garden's colours, and the round-2 buds beside the sheet's.

Existing coverage, checked so nothing is planned twice: CH-34 shows four expressions and poses, the runtime study shows the fourteen states at rig level only, and CH-08 covers hatchlings. None is the required sheet: a fixed neutral, the fourteen labelled states, body thumbnails, the two strips and the muted and reduced-motion reads. Not used: CH-35 (the Bloom), which has its own sheet in this batch.

### 2. The existing production model

The Fox Budling already exists as a game model, `assets/budlings/budling-fox.glb`. The game draws it for every fox companion that has grown up, and this sheet plans against it. Three kinds of evidence are kept apart below.

**Recorded provenance (read from the records, not re-verified).** Per `assets/budlings/README.md` and the revision record, Meshy made a draft from CH-34's four views (task `01a25a05`, 20 credits, under D-036). The draft's left half was kept and mirrored, its carved face smoothed away because the game pins on its own face, and a brush tail made in Blender (D-038). `assets/budlings/fox/scripts/build_budling.py` fuses, rigs and exports it, and two builds gave byte-identical files. The founder checked the fox in the game after round 2 and said it looks good, on December 10, 2026. The build was not re-run for this plan.

**Inspected by Claude Code for this plan.**

- The file: SHA-256 `704fe1afa7044411d4e7225cdaa61a4aa7a5ac2653722f217c7f6a948bd42997`, 482,352 bytes, matching the record. One mesh of 7,994 vertices and 16,000 triangles. No materials and no animations. One skin of ten joints: `root`, `chest`, `head`, `ear.L`, `ear.R`, `leg.L`, `leg.R` (the forelegs, from the chest) and `tail1`–`tail3`. There are no hind-leg joints.
- The master, `assets/budlings/fox/budling-fox.blend` (SHA-256 `655afc98d74a436517843d3b50d69919a4440b55e77f2f1635bd5292d1398c75`), opened read-only in Blender 4.3.2: its "Fox Budling felt" mesh has the same 7,994 vertices and 16,000 triangles with ten vertex groups, and "Fox Budling rig" has the same ten bones. It also keeps the mirrored Meshy draft, the two shoulder pieces and the Blender brush tail as separate objects, as the record describes. Nothing was saved.
- The Meshy draft, `assets/budlings/fox/meshy/01a25a05/model.glb` (SHA-256 `bebc1ea78233daf53da0c127aa1f964f135cfb3f67bb0645c363f9c991dd0f05`), and its `task.json`: a multi-image-to-3D task, succeeded, 20 credits, as recorded.
- The game's settings (code inspection of `creatures.js`). It stands 0.775 m from floor to ear tips, 1.25 times the hatchling. The felt is painted in code from CH-34's palette:
  - apricot base `#D99258`, the hatchling's felt;
  - ember `#B86B39` over the whole ear, as a rim;
  - cream `#F4DFC0` inside an oval on each cup's front, on the lower face from just under the eyes into the tufts, and on the ruff from chin to a point between the forelegs;
  - cocoa `#79513C` on all four feet;
  - a cream tip `#FFF3DF` on the brush, a painted nose `#604038`, eyes `#3b2f4a` and blush `#E98C91`.

  Each garden tints the coat and the ear rims toward its people's colours. The Venus ornaments sit in the cream cups. The face is built in code and pinned to the head: dark ellipsoid eyes level with the top of the nose, each with one white highlight, blush ovals further out, and a stitched two-arc mouth. The two wing buds are built in code too: four almond feathers each, with a deeper edge and a gold vein, rooted high on the back and folded back and out, one in each person's colour softened toward cream. The rig maps head, chest, the three tail joints (curl 0.5), each ear, and the two forelegs.
- The rendered look (firsthand, the runtime study and the record's renders). A seated budling in matte felt, larger and fuller than the hatchling. The crown and the large upright cupped ears are apricot, the ears rimmed darker in ember with pale cream cup fronts. Cheek tufts flare at the sides of the face. Cream begins at eye level and covers the lower face and a very full layered ruff that runs down between the forelegs. The toes are cocoa. The eyes are round and very dark navy, each with one white highlight. The nose is a small brown oval and the mouth a stitched "w", with pink blush ovals out on the cheeks. The buds are not visible from the front. The study light renders the cream as a pale lilac-grey; the hex values above are the reference. Head-on, the fourteen states differ only a little, as the study's record warns.

**What the model does today, and what this sheet asks beyond it.** The game drives every companion state through four semantic controls, `targetPose` in `game/src/core/expressions.mjs`:

- *lid* scales both eyes' height together, down to 0.14 when asleep;
- *tilt* rolls the head;
- *lift* turns both ear tips outward a little;
- *smile* widens the mouth by up to 15%.

On top of these the game drives breathing in the chest, idle head sway, tail swing and curl, per-side ear flicks, a foreleg swing while moving, a sleep head drop and, when happy, a small flutter that only opens the buds outward. A reduced-motion setting holds all of these still, leaving only a much smaller breath. The record checks ten poses from the game's own math with no tearing: rest, head turned, sleepy, trotting, ears flicked, wagging left and right, curled, short and sweeping. Intensity runs from 0 to 1 between neutral and each state, so the five-step strips correspond to intensities 1, 0.75, 0.5, 0.25 and 0.

The sheet's direction goes further than the model can today in these places. It is the target for expression work, not a description of the current rig:

- an open mouth (delighted, surprised and the yawn of the stretch);
- a single-eye wink (mischievous);
- closed arc-shaped eyes (delighted, content, sleepy), where the game squashes the round eye;
- blush that strengthens, gaze direction (bashful) and puffed cheeks (pouty);
- a ruff or cheek tufts that puff (startle, proud) beyond breathing;
- buds raised or opened further than the happy flutter (proud, delighted peak) or drooped (sleepy, pouty);
- a raised forepaw (bashful, the stretch), the pounce crouch, and lying curled with the brush wrapped round, which needs hind legs and a body pose the rig does not have.

None of these is claimed to exist. Whether the model can be extended to do them is untested.

### 3. Identity

The Fox Budling, "Emberheart", is the production model as the game draws it. The runtime study is the reference, with CH-34 and CH-04 behind it and CH-08's face language. It is a larger, fuller seated plush fox in felted wool, 1.25 times the hatchling, its head about 45% of its body height. Its features:

- an apricot coat and crown, with cheek tufts and a small forehead tuft;
- large upright cupped ears with ember rims and cream cup fronts;
- a cream lower face from eye level, and a full, layered cream chest ruff down to a point between the forelegs;
- cocoa paws on all four feet;
- a fuller brush tail with a cream tip;
- two small folded wing buds high on the back, each of plump almond feathers edged and veined in gold.

The eyes are large, round, very dark and glossy, each with one white highlight, level with the top of the nose. It has a small brown nose, a stitched "w" mouth and soft pink blush ovals set out on the cheeks. There are no full wings and no glowing tail tip, because those belong to the Bloom.

Where CH-34 and the model differ, the model wins for proportion, face placement and colour zones. Three known differences are recorded in the model's revision. The buds root a little lower on the back than the sheet's. The game's feathers have no carved filigree. The game's felt is flat vertex colour, while CH-34's is a deeper ember-apricot with visible fibre. The sheet draws the model's shape in CH-34's fibrous felt, because the founder has directed a game-wide move to textured felt (D-039); that is a proposed choice below.

The coat colours, Moon markings, Mars tail type, Venus ear ornaments and wing-bud colours are chart-driven. In play each bud takes one person's colour; CH-34 colours both alike. This sheet shows the untinted reference: CH-34's palette, with both buds in the sheet's cream and gold. Expressions change eyes, lids, mouth, blush, ears, head, buds, posture and tail, never the genetic traits.

### 4. Expression set

The visual specification's fourteen companion states. The original eight keep CH-08's face language, carried to the Budling's face; CH-34's own expression panels set the delighted, curious and sleeping looks. The five states added later (happy, bashful, confused, proud and upset/pouty) follow the direction the founder approved in CH-04-hatchling-expressions-r02, so they are inherited, not new. The buds are the Budling's new expressive part; how they move with each state is proposed.

| State | Source | Face and body |
| --- | --- | --- |
| Neutral | Fixed reference | Seated, facing front as the runtime study's neutral; eyes open and round; mouth a small closed "w"; ears upright; buds folded; brush at the side |
| Happy | CH-04 r02, approved | Round open eyes with bright highlights, small open smile, ears relaxed upright, buds giving a small outward flutter |
| Delighted | CH-08, CH-34 | Eyes closed in upward arcs, mouth open in a wide laugh, ears up, cheek tufts lifted, buds fluttered open, as CH-34's joyful panel without its sparkle marks |
| Curious | CH-08, CH-34 | Eyes wide and looking up, small smile, ears pricked forward, head tilted, as CH-34's look-up panel without the butterfly |
| Sleepy | CH-08 | Eyes closed in downward arcs, head lowered, ears drooping, mouth small, buds folded low |
| Startled / surprised | CH-08 | Eyes wide, small round open mouth, ears up and back, ruff slightly puffed; one state with two intensities, the stronger shown in Strip B |
| Content | CH-08 | Eyes closed in soft upward arcs, small closed smile, ears relaxed |
| Affectionate | CH-08 | Eyes round and soft, gentle smile, stronger blush, head leaning in slightly |
| Mischievous | CH-08 | One eye winking, sly half-smile, ears perked |
| Determined | CH-08 | Upper lids angled down toward the nose, eyes round, mouth firm and small, ears forward |
| Bashful | CH-04 r02, approved | Eyes glancing down and aside, ears slightly back, blush stronger, one forepaw near the cheek |
| Confused | CH-04 r02, approved | Head tilted, one ear up and one angled out, eyes round, small wavering mouth |
| Proud | CH-04 r02, approved | Chin up, eyes half-lidded and pleased, ruff puffed out, buds half-raised, small smile |
| Upset / pouty | CH-04 r02, approved | Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, ears drooped back, buds drooped. Gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 5, strip 5, strip-b 5. This is the arrangement the founder approved for CH-04-hatchling-expressions, reused so the family's sheets read together; BODY has five panels instead of four so the family's sleepy stretch and the Budling's own curled sleep both fit. Every face panel is the same front-facing head-and-shoulders framing at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (5), full body:
  1. SLEEPY STRETCH: the family's sleepy stretch adapted to the Budling: forepaws stretched forward and low, rump up, brush raised, eyes closed, mouth open in a yawn-smile, buds lifting a little with the stretch.
  2. HEAD TILT: curious head tilt, looking up as on CH-34, without the butterfly.
  3. POUNCE: pounce, front low and brush high, as CH-34's playful crouch.
  4. SWEEPING BRUSH: sweeping tail, the full cream-tipped brush swept to one side, buds fluttered open.
  5. CURLED ASLEEP: asleep curled, the brush wrapped round, buds folded, as CH-34 draws it.
- MUTED: the happy state as one still frame whose ears, eyes, buds, brush and posture carry it entirely, with no sparkle marks, sound marks or motion lines. It proves the emotion reads with sound off.
- REDUCED MOTION: the bud flutter as a single held key pose, buds held half-open and the body still, with no motion lines. The flutter is the Budling's new motion, so this proves its reduced-motion alternative still reads.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, ears fully up, buds fully open) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, ears back, ruff slightly puffed, buds flicked up) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §8.

### 6. Scale and framing

Budling proportions follow the model and the approved growth targets: 1.25 times the hatchling, head about 45% of body height, excluding ears, buds and tail. No doll appears on this sheet. Face panels: front-facing head and shoulders, eyes on one horizontal line across every panel, the same head size in every cell, the top of the ruff in frame. Body panels: full figure, feet on one ground line, the same figure scale in all five.

### 7. Articulation reference

This sheet is a character reference, not a physical asset. The Negative Space and Articulation Protocol applies to the model, not here. The model exists (§2) with head, chest, two ears, two forelegs and a three-joint tail, and no hind legs; the buds are separate parts the game adds and moves. As a reference for extending it, the sheet shows ears moving independently, the eyelids and mouth as the main facial controls, the buds and brush as separate expressive parts, and the ruff as coat that may puff but never detaches. The buds must never pass into the felt or the brush, which the game measures today at rest and through the flutter. Blush changes intensity, not placement. Whatever the charts set as ear ornament rides in the cream cups and must stay visible when the ears move.

### 8. Production notes

For the sheet: "Shared semantic controls with fox-specific deformation: eyelids, mouth, blush, ears, buds and brush move independently. Neutral is the return pose for every state. Budling anatomy: buds, not wings; no tail glow. Buds never pass into the felt. Chart-set coat, markings, tail type, ear ornaments and bud colours never change with expression. Muted and reduced-motion reads require no sound or motion."

### 9. Permitted variation

Within approval: the exact curve of a lid or mouth, the size of a smile, how far an ear or bud turns, the blush strength and the ruff's puff may be refined while keeping each state distinct from its neighbours, CH-08's face language and the model's identity. Changing the state list, the framing, or the Budling's anatomy or colours requires a new revision.

### 10. Review criteria

- All fourteen states present, labelled, and distinguishable from one another at thumbnail size; the original eight read as CH-08's fox row does, on the Budling's face.
- Identity identical in every panel and recognisably the production model of the runtime study, in CH-34's felt: same face, ears, tufts, ruff, buds, brush and colours.
- Neutral is identical wherever it appears, including the end of both strips. Strips change smoothly in even steps.
- Panels that go beyond the current rig (§2) are drawn as the target and noted as such in the Studio, never presented as current behaviour.
- Body poses read from silhouette alone. Muted and reduced-motion panels read without sound or motion.
- No full wings or tail glow; buds never pass through felt or brush; no human mouth shapes; no distress in upset/pouty.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

Inherited rather than proposed: the fourteen-state list, the six-and-seven grid, both strips and the MUTED and REDUCED MOTION treatment, all approved for CH-04-hatchling-expressions-r02, and the identity, which is the founder-accepted model and sheet. Proposed by this plan:

- how the buds move with each state (§4): fluttered open in joy, half-raised in pride, flicked up in a startle, folded low in sleep and drooped in a sulk;
- five body poses rather than four: the sleepy stretch carried to the Budling (forepaws forward, rump up), CH-34's look-up head tilt and playful crouch, the sweeping brush with the buds open, and CH-34's curled sleep;
- MUTED shown with the happy state, and REDUCED MOTION with the bud flutter held as one key pose;
- the model's shape and colour zones drawn in CH-34's fibrous felt rather than the game's present flat colour, following D-039;
- both buds in CH-34's cream and gold as the untinted reference.

## Open items

- Non-blocking: the earlier author's blockers are resolved. CH-34, CH-04 and CH-08 were inspected firsthand, as were the production records for `assets/budlings/budling-fox.glb`, its editable master `assets/budlings/fox/budling-fox.blend` and the Meshy draft `assets/budlings/fox/meshy/01a25a05/model.glb` (§2). The master and draft are inputs to the one model, not separate identities.
- Non-blocking: §2 lists the directions that exceed the current rig, including every lying and hind-leg pose. Whether the model can be extended to them is untested; extending it would be separate, authorized modelling work under the Negative Space and Articulation Protocol.
- Non-blocking: the register still marks CH-34 as a legacy identity with acceptance unconfirmed, while D-046 records the founder's acceptance on 2026-12-11. This plan follows D-046. Updating the register is separate work.
- Non-blocking: the runtime study's light renders cream as pale lilac-grey, and its fourteen states differ only a little head-on. Side, back and tail views of the posed model were taken from the revision record's renders, not re-rendered.

## Image-generation brief

Generated panels only; the Studio supplies captions.

Create original character expression illustrations for Where Stars Hatch in the Celestial Folkcraft style: a handmade plush fox budling of soft felted wool with visible fibre. Warm parchment background (#FFF3DF), soft even light, matte felt texture, no photorealism, no shine on the fur. No text, labels or numbers in the picture.

The budling must match the attached runtime study of the game's own model, drawn in the felt of the attached CH-34 sheet. It is a seated young fox, larger and fuller than a hatchling, its head a little under half its body height. Its coat and crown are warm apricot (#D99156), with cheek tufts and a small forehead tuft. Its large upright cupped ears have ember rims (#B86B39) and cream cup fronts (#F4DFC0). Cream covers the lower face from eye level down, and a full, layered cream ruff runs from the chin to a point between the forelegs. All four paws are cocoa (#79513C). It has a fuller brush tail with a cream tip. Two small folded wing buds sit high on its back, each made of plump almond feathers in cream, edged and veined in gold. The eyes are large, round, very dark navy and glossy, each with one white highlight, level with the top of the nose. It has a small brown nose, a stitched "w" mouth and soft pink blush ovals set out on the cheeks. No full wings, no glowing tail. It must look like the same character in every panel, and like the game's model.

Face panels: Front-facing head and shoulders, forepaws just visible, the top of the ruff in frame, same head size and eye line in every face panel. NEUTRAL: Eyes open and round, mouth a small closed "w", ears upright, buds folded, as the runtime study's neutral. This sets the look. Then one panel each:

- HAPPY: Bright open eyes, small open smile, ears relaxed, the bud tips lifted a little outward.
- DELIGHTED: Eyes closed in upward arcs, mouth open in a wide laugh, ears up, cheek tufts lifted, buds fluttered open behind the shoulders.
- CURIOUS: Wide eyes looking up, small smile, ears pricked forward, head tilted.
- SLEEPY: Eyes closed in downward arcs, head lowered, ears drooping, buds folded low.
- SURPRISED: Wide eyes, small round open mouth, ears up and back, ruff slightly puffed.
- CONTENT: Eyes softly closed in upward arcs, small closed smile, ears relaxed.
- AFFECTIONATE: Soft round eyes, gentle smile, deeper blush, head leaning in.
- MISCHIEVOUS: One eye winking, sly half-smile, ears perked.
- DETERMINED: Upper lids angled toward the nose, firm little mouth, ears forward.
- BASHFUL: Eyes glancing down and aside, ears slightly back, deeper blush, a forepaw near the cheek.
- CONFUSED: Head tilted, one ear up and one out, small wavering mouth.
- PROUD: Chin up, pleased half-closed eyes, ruff puffed out, buds half-raised, small smile.
- UPSET / POUTY: Lowered lids, downcast eyes, puffed cheeks, small downturned mouth, ears back, buds drooped; a gentle sulk.

Full-body panels: Full body, feet on one ground line, same figure scale in every body panel.

- SLEEPY STRETCH: A sleepy stretch: forepaws stretched forward and low, rump up, brush raised, eyes closed, a yawning smile, buds lifted a little.
- HEAD TILT: Seated, head tilted, looking up with wide curious eyes, ears forward.
- POUNCE: A playful pounce crouch, front low, rump and brush high, eyes bright.
- SWEEPING BRUSH: Seated, the full cream-tipped brush swept to one side, buds fluttered open, a happy smile.
- CURLED ASLEEP: Asleep, curled up with the brush wrapped round the body, eyes closed, buds folded flat.
- MUTED: The HAPPY state as one still frame, seated: bright eyes, open smile, ears up, buds lifted, brush raised. No sparkle marks, sound marks or motion lines.
- REDUCED MOTION: The happy bud flutter held as a single key pose: seated, buds held half-open, body still. No motion lines.

Two strips of five face panels each, in even steps: from the biggest delighted laugh (buds fully open) back to neutral; from the strongest startle (eyes widest, ears back, ruff slightly puffed) back to neutral.

Use the runtime study (identity), CH-34 (the Budling's own sheet), CH-04 (fox family) and CH-08 (hatchling face language) as references when available.

## Handoff

- Saved together: `concept-art/engine/plans/CH-34-expressions-r01.md`, `CH-34-expressions-r01.json` and `CH-34-expressions-r01.guide.json`, with the identity reference `asset-foundry/integration/fox-budling-runtime-study.png`, in batch PB-20261211-02.
- Blockers resolved: the earlier author could not open the reference images or read the production records. Both were done for this plan, in the repository, including opening the Blender master read-only (§1, §2).
- Approval boundary: awaiting the founder's approval of this exact revision. Generation needs the founder's separate instruction. Modelling, spending and deployment of artwork are not authorized.
- Next action: the founder's decision in the batch's consolidated review packet. If approved and generation is authorized, build the Studio sheet from the guide and generate the panels, NEUTRAL first, matched against the runtime study.
