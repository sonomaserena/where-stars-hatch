# CH-04 — Fox Hatchling | Expression sheet r02

- Status: `approved` (2026-12-11). On 2026-12-11 the founder approved CH-04-hatchling-expressions r01's creative direction “subject to one targeted correction: reconcile the plan against the existing assets/hatchlings/hatchling-fox.glb and associated production records. The plan incorrectly states that no fox hatchling model exists. Preserve the established character identity and distinguish existing production evidence from unverified capabilities.” This revision makes that correction and nothing else. The creative direction is r01's, saved at immutable approval target 6f565e45531c0164184e9f5429a01305063683eb; the state list, arrangement, body poses, strips and muted and reduced-motion choices are unchanged. Drafted by Claude Code. Plan approval is not artwork acceptance, production validation or authorization to spend, model or transfer restricted references. Generation requires its separate instruction.
- Assignment: CH-04-hatchling-expressions, focus sheet, required; category expression; subject CH-04:Hatchling, the Fox Hatchling stage of the CH-04 Fox family lineage; Studio family expression-sheet@1. One of the visual specification's required sheets, one per family and growth stage.
- Intended output: `CH-04-hatchling-expressions-r02.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/companions/CH-04-hatchling-expressions-r02.png`, as character reference for expression and animation work. Actual files, hashes and review are recorded only on delivery.
- Previous revision: [r01](CH-04-hatchling-expressions-r01.md), superseded by this one. r01 wrongly said no fox hatchling model exists. The model has been in the repository since December 9, 2026, and r01's search missed it.
- Structured brief: [CH-04-hatchling-expressions-r02.json](CH-04-hatchling-expressions-r02.json). Its references are pinned to the source revision; the runtime study PNG is new with this revision and is pinned by its SHA-256 in §1.
- Panel guide: [CH-04-hatchling-expressions-r02.guide.json](CH-04-hatchling-expressions-r02.guide.json), checked against the real expression-sheet@1 sheet by the Studio's own guide checker.
- Source revision: `174ab7cd9262e721602dbd6ab1425a06463c3002`. All written sources, the model and reference images below are read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `174ab7cd9262e721602dbd6ab1425a06463c3002`: `design/visual-spec.md` §3 (the canonical companion expression set and its tests), `design/game-design.md` (fox family traits, the original eight states and sleepy stretch, chart-driven genetics, growth proportions), `design/asset-register.json`, `concept-art/engine/coverage.json`, `concept-art/studio/templates/expression-sheet.layout.json`, `asset-foundry/runtime/expression-sheets.md`, `AGENTS.md`.

Production records for the existing model, read for this revision: `assets/hatchlings/README.md`, `game/src/core/creatures.js`, `game/src/core/expressions.mjs`, `game/tools/expression-study.js`, `asset-foundry/integration/README.md`, `design/playable-slice-decisions.md` and `research/budlings/fox-budling-pilot.md`.

Reference images in repository custody, all inspected firsthand by Claude Code:

- `asset-foundry/integration/fox-hatchling-runtime-study.png` (SHA-256 `fa7aa54c06cc524c30028ad76737569578cfee390f78ca87870858f0ea88ea6a`): page 7 of the founder visual review `asset-foundry/integration/visual-review.pdf` (SHA-256 `08878ef426fd4e5abe0c3519765a7a101e1fe9c4cd9943645f7f5fbfd1563354`), rendered to PNG for this plan. It is the production model drawn by the game's own PlayCanvas renderer in all fourteen held states and a neutral return, with fixed light and camera. **This is the identity reference.**
- `concept-art/companions/CH-04-fox-family.png` (SHA-256 `a35d40c43b711175777c5e8c00c45a3b430472fa409c93f265324a830ea989d8`), the subject's registered reference, identity status legacy. Its wingless turnaround is unlabelled; it matches the labelled Hatchling. The model was made from founder-approved crops of this sheet, which supports reading it as the Hatchling.
- `concept-art/companions/CH-08-hatchling-expressions.png` (SHA-256 `c720478bae90601880f08a764c51e6449c6b7aab8767b6a71e129057c2af3d3c`): the original eight hatchling states, fox row. Its cells are too small to supply as panels, so it is a style reference for the face language, not artwork to reuse.

Not used: CH-34 and CH-35 (fox Budling and Bloom); this sheet covers only the Hatchling stage. The Fox Budling's model reuses this hatchling's head, so a drift in the hatchling's face here would also drift from the Budling.

### 2. The existing production model

The fox hatchling already exists as a game model, `assets/hatchlings/hatchling-fox.glb`. The game loads it today, and this sheet plans against it. Three kinds of evidence are kept apart below.

**Recorded provenance (read from the records, not re-verified).** Per `assets/hatchlings/README.md`, Meshy generated it on the project's paid Meshy Pro plan from founder-approved crops of CH-04, on November 28, 2026: multi-image to 3D, remeshed to about 12,000 triangles, with a quadruped rig. The Meshy tasks were `01a2208d`, `01a2208e-5849` and `01a2208e-fcd7`. The founder approved the shape on November 27, 2026 (model `9dfa2054…`). The file has no local edits. It was copied byte for byte from the Astral Bloom archive at `f29d451` for the hatchling families round. Its felt, face and movement settings come from Astral Bloom's `SCULPT_FAMILY`. The archive records it cites (`workshop/registry.json`, `workshop/staging/HATCHLING-REVIEW.md`, `docs/Meshy-Credit-Log.md`) were not inspected for this plan. The Fox Budling pilot calls it the accepted hatchling.

**Inspected by Claude Code for this revision.**

- The file: SHA-256 `9dfa2054433dd27fefa92ceb7bf864305ed26fdbd8e6f6db8246ace9cb8c232d`, 784,356 bytes, matching the record. One mesh of 12,590 vertices and 12,521 triangles. No materials and no animations. One skin of fifteen joints, `joint_01`–`joint_15`. There are no leg chains. The record calls it a seated rig with no legs.
- The game's settings (code inspection of `creatures.js`). It stands 0.62 m from floor to ear tips. The coat is painted in code as felt colour zones:
  - base russet `#D99258`
  - cream belly `#F4DEBA` and muzzle `#F6DCB9`
  - inner ear `#E8B38C`
  - tip `#FFF3DF`
  - nose `#604038`
  - blush `#E98C91`
  - eyes `#3b2f4a`
  - freckle `#A95B49`

  Each garden tints base, belly, muzzle and inner ear toward its person's colours. The ornament sits on the inner ear. The face is built in code and pinned to the head: dark ellipsoid eyes with one white highlight, blush ovals, and a stitched two-arc mouth. The rig maps head to `joint_08`, chest to `joint_09`, the tail chain to `joint_06`, `05`, `04` and the ear tips to `joint_14` (left) and `joint_12` (right). The leg list is empty. The `joint_11`→`joint_10` chain is unused, and what it was meant for is unverified.
- The rendered look (firsthand, the runtime study). A compact seated fox in matte felt. The coat is russet-orange, with a russet cap over the forehead and crown. The lower face, muzzle and chest are cream. The ears are large and upright, with pale inner ears. The eyes are round, very dark navy, each with one white highlight. The nose is a tiny dark brown oval. The mouth is a stitched “w”, with pink blush ovals beside it. The forepaws are small and russet, with cream toes. The head is about half the body height. The tail is not visible from the front. No centre forehead seam is visible at the study's resolution. The fourteen studied states differ, but head-on the differences are small, as the study's own record warns.

**What the model does today, and what this sheet asks beyond it.** The game drives every companion state through four semantic controls, `targetPose` in `game/src/core/expressions.mjs`:

- *lid* scales both eyes' height together, down to 0.14 when asleep.
- *tilt* rolls the head.
- *lift* turns both ear tips outward a little.
- *smile* widens the mouth by up to 15%.

On top of these the game drives breathing in the chest, idle head sway, tail swing and curl, per-side ear flicks and a sleep head drop. A reduced-motion setting holds all of these still. Intensity runs from 0 to 1 between neutral and each state, so the five-step strips correspond to intensities 1, 0.75, 0.5, 0.25 and 0.

The sheet's direction goes further than the model can today in these places. It is the target for expression work, not a description of the current rig:

- an open mouth (delighted, surprised and the yawn);
- a single-eye wink (mischievous);
- closed arc-shaped eyes (delighted, content, sleepy), where the game squashes the round eye;
- blush that strengthens;
- gaze direction (bashful);
- puffed cheeks (pouty);
- a chest pushed out beyond breathing (proud);
- puffed fur (startle).

Every body pose that lifts or moves the legs needs leg joints the model does not have. That covers the raised paws of the sleepy stretch, a paw to the cheek (bashful) and the pounce. None of these is claimed to exist. Whether the model can be extended to do them is untested.

### 3. Identity

The Fox Hatchling is the production model as the game draws it. The runtime study is the reference, with CH-04 behind it and CH-08's face language. It is a compact, plump, seated plush fox in felted wool, its head about half its body height, with very full cheeks and tiny limbs. The colours:

- a russet-orange coat, with a russet cap over the forehead and crown;
- a cream lower face, muzzle and chest;
- large upright ears with pale inner ears;
- small russet forepaws with cream toes;
- a cream tail tip.

The eyes are large, round, very dark and glossy, each with one white highlight. It has a tiny dark-brown nose, a stitched “w” mouth and soft pink blush ovals. There are no wings, no glowing tail tip and no chest ruff, because those belong to later stages. Innocence is this stage's character.

r01 described dark brown paws, a warm apricot coat and a centre forehead seam from the concept sheets. The model shows russet paws with cream toes and a russet coat, and no seam visible at the study's resolution. Where they differ, the model wins.

The coat colours, Moon markings, Mars tail type and Venus inner-ear ornament are chart-driven, and the game tints the coat toward each person's colours. This sheet shows the untinted reference colours above. Expressions change eyes, lids, mouth, blush, ears, head, posture and tail, never the genetic traits.

### 4. Expression set

The visual specification's fourteen companion states, with the original eight from CH-08 preserved exactly in kind and the family's sleepy stretch kept as a body pose. Facial direction for the original eight follows CH-08's fox row as inspected. The five new states are proposed.

| State | Source | Face, ears and body |
| --- | --- | --- |
| Neutral | Fixed reference | Seated, facing front as the runtime study's neutral; eyes open and round; mouth small and closed; ears upright; tail curled at the side |
| Happy | New, proposed | Round open eyes with bright highlights, small open smile, ears relaxed upright, tail lifted |
| Delighted | CH-08 | Eyes closed in upward arcs, mouth open in a wide smile, ears up |
| Curious | CH-08 | Eyes wide, small smile, ears pricked forward, head slightly tilted |
| Sleepy | CH-08 | Eyes closed in downward arcs, head lowered, ears drooping, mouth small |
| Startled / surprised | CH-08 | Eyes wide, small round open mouth, ears up and back; one state with two intensities, the stronger shown in the strip |
| Content | CH-08 | Eyes closed in soft upward arcs, small closed smile, ears relaxed |
| Affectionate | CH-08 | Eyes round and soft, gentle smile, stronger blush, head leaning in slightly |
| Mischievous | CH-08 | One eye winking, sly half-smile, ears perked |
| Determined | CH-08 | Upper lids angled down toward the nose, eyes round, mouth firm and small, ears forward |
| Bashful | New, proposed | Eyes glancing down and aside, ears slightly back, blush stronger, one paw near the cheek |
| Confused | New, proposed | Head tilted, one ear up and one angled out, eyes round, small wavering mouth |
| Proud | New, proposed | Chin up, eyes half-lidded and pleased, chest out, small smile, tail high |
| Upset / pouty | New, proposed | Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, ears drooped back. Gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 4, strip 5, strip-b 5. Every face panel is the same front-facing head-and-shoulders framing, CH-08's, at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (4), full body: the family's three canonical movements and its sleepy stretch, adapted to hatchling anatomy: (1) sleepy stretch, front paws raised, eyes closed, mouth open in a yawn-smile, as in CH-08; (2) curious head tilt; (3) pounce, front low and tail up; (4) sweeping tail, the plain cream-tipped tail swept to one side. No wings or tail glow.
- MUTED: the happy state as one still frame whose ears, eyes, tail and posture carry it entirely, with no sound marks or motion lines. It proves the emotion reads with sound off.
- REDUCED MOTION: the sleepy stretch as a single held key pose that replaces the animated stretch, with no motion lines. It proves the reduced-motion alternative still reads.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, ears fully up) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, ears back, fur and tail slightly puffed) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §8.

### 6. Scale and framing

Hatchling proportions follow the approved growth targets: head about 50% of body height, excluding ears and tail. LM-03's relative strip puts a hatchling at 0.60 of the player doll's height; no doll appears on this sheet. Face panels: front-facing, eyes on one horizontal line across every panel, the same head size in every cell. Body panels: full figure, feet on one ground line, the same figure scale in all four.

### 7. Articulation reference

This sheet is a character reference, not a physical asset. The Negative Space and Articulation Protocol applies to the model, not here. The model exists (§2) with ear tips, head, chest and a three-joint tail, and no legs. As a reference for extending it, the sheet shows ears moving independently, the eyelids and mouth as the main facial controls, and the tail as a separate expressive part. Blush changes intensity, not placement. Whatever the chart sets as inner-ear ornament rides on the ear and must stay visible when the ears move.

### 8. Production notes

For the sheet: "Shared semantic controls with fox-specific deformation: eyelids, mouth, blush, ears and tail move independently. Neutral is the return pose for every state. Hatchling anatomy only: no wings, ruff or tail glow. Chart-set coat, markings, tail type and ear ornament never change with expression. Muted and reduced-motion reads require no sound or motion."

### 9. Permitted variation

Within approval: the exact curve of a lid or mouth, the size of a smile, how far an ear turns and the blush strength may be refined while keeping each state distinct from its neighbours and the face language of CH-08. Changing the state list, the framing, or the hatchling's anatomy or colours requires a new revision.

### 10. Review criteria

- All fourteen states present, labelled, and distinguishable from one another at thumbnail size; the original eight read as CH-08's fox row does.
- Identity identical in every panel and recognisably the production model of the runtime study: same face, proportions and coat, the same character the game shows.
- Neutral is identical wherever it appears, including the end of both strips. Strips change smoothly in even steps.
- Panels that go beyond the current rig (§2) are drawn as the target and noted as such in the Studio, never presented as current behaviour.
- Body poses read from silhouette alone. Muted and reduced-motion panels read without sound or motion.
- No wings, ruff or tail glow; no human mouth shapes; no distress in upset/pouty.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

Unchanged from r01, whose creative direction the founder approved:

- facial direction for the five new states (happy, bashful, confused, proud and upset/pouty), as described in §4;
- the first six states in the main grid, the remaining seven in MORE EXPRESSIONS;
- the body poses: sleepy stretch, curious head tilt, pounce and sweeping tail;
- MUTED shown with the happy state, and REDUCED MOTION with the sleepy stretch;
- Strip A delighted to neutral and Strip B startled to neutral, five steps each.

The correction adds one choice of its own: identity comes from the production model's runtime study, ahead of CH-04 and CH-08.

## Open items

- Non-blocking: the Venus inner-ear ornament is canonical from hatching. The game places it on the inner ear, but the runtime study shows plain pale inner ears. The sheet keeps them plain, and expressions must leave the ornament's place visible.
- Non-blocking: §2 lists the directions that exceed the current rig: open mouth, wink, arc eyes, blush strength, gaze, cheek puff, chest, fur puff and leg poses. Whether the model can be extended to them is untested. Extending it would be separate, authorized modelling work under the Negative Space and Articulation Protocol.
- Non-blocking: the archive records behind the model's provenance (Astral Bloom `f29d451`) were not inspected here. Neither were the tail and side views of the rendered model.

## Image-generation brief

Generated panels only; the Studio supplies captions.

Create original character expression illustrations for Where Stars Hatch in the Celestial Folkcraft style: a tiny handmade plush fox hatchling of soft felted wool. Warm parchment background (#FFF3DF), soft even light, matte felt texture, no photorealism, no shine on the fur. No text, labels or numbers in the picture.

The hatchling must match the attached runtime study of the game's own model. It is compact, plump and seated, the head about half its body height, with very full cheeks and tiny limbs. Its coat is russet-orange felt, with a russet cap over the forehead and crown. The lower face, muzzle and chest are cream. The ears are large and upright, with pale inner ears. The forepaws are small and russet, with cream toes, and the tail tip is cream. The eyes are large, round, very dark and glossy, each with one white highlight. It has a tiny dark-brown nose, a stitched “w” mouth and soft pink blush ovals on the cheeks. No wings, no glowing tail, no chest ruff. It must look like the same character in every panel, and like the game's model.

Face panels: front-facing head and shoulders with the front paws just visible, eyes on the same line and the same head size every time. NEUTRAL: eyes open and round, mouth a small closed “w”, ears upright; this sets the look. Then one panel each:

- HAPPY: bright open eyes, small open smile, ears relaxed.
- DELIGHTED: eyes closed in upward arcs, wide open smile.
- CURIOUS: wide eyes, small smile, ears forward, slight head tilt.
- SLEEPY: eyes closed in downward arcs, head lowered, ears drooping.
- SURPRISED: wide eyes, small round open mouth, ears up and back.
- CONTENT: eyes softly closed in upward arcs, small closed smile.
- AFFECTIONATE: soft round eyes, gentle smile, deeper blush, leaning in.
- MISCHIEVOUS: one eye winking, sly half-smile.
- DETERMINED: upper lids angled toward the nose, firm little mouth, ears forward.
- BASHFUL: eyes glancing down and aside, ears slightly back, deeper blush, a paw near the cheek.
- CONFUSED: head tilted, one ear up and one out, small wavering mouth.
- PROUD: chin up, pleased half-closed eyes, chest out, small smile.
- POUTY: lowered lids, downcast eyes, puffed cheeks, small downturned mouth, ears back; a gentle sulk.

Full-body panels, same figure scale, feet on one ground line: a sleepy stretch with front paws raised and a yawning smile; a curious head tilt; a playful pounce, front low and tail up; a sweeping tail swept to one side. A still HAPPY pose that reads with no motion lines. A held sleepy-stretch key pose with no motion lines.

Two strips of five face panels each: from the biggest delighted laugh easing evenly back to neutral; from the strongest startle (eyes widest, ears back, fur slightly puffed) settling evenly back to neutral.

Use the runtime study (identity), CH-04 (fox family) and CH-08 (hatchling expressions) as references when available.

## Handoff

- Saved together: `concept-art/engine/plans/CH-04-hatchling-expressions-r02.md`, `CH-04-hatchling-expressions-r02.json` and `CH-04-hatchling-expressions-r02.guide.json`, with the identity reference `asset-foundry/integration/fox-hatchling-runtime-study.png`. r01 is marked superseded, and its assignment is withdrawn from pilot batch PB-20261211-01.
- Approval boundary: approved as above. Generation needs the founder's separate instruction. Modelling, spending and deployment of artwork are not authorized.
- Next action: when generation is authorized, build the Studio sheet from the guide and generate the panels, NEUTRAL first, matched against the runtime study.

## Review record

Founder accepted both Fox Hatchling expression pages on December 20, 2026 Pacific, after independent review of the exact PNGs. The existing Fox Hatchling model's runtime study governs the likeness. The sheets show fourteen expressions, four full-body poses, muted happy and held stretch alternatives, and two five-step returns ending on the same pixel-identical neutral portrait. The ears stay plain for the chart ornament; no wings, ruff or tail glow. Wink, open mouth, puffed cheeks and paw poses are artistic targets, not verified current rig behavior. No model, animation, audio, or game changes.

- [Page 1 — The Fox Hatchling](../../companions/CH-04-hatchling-expressions-r02.png)
- [Page 2 — From Peak to Quiet](../../companions/CH-04-hatchling-expressions-r02-page-2.png)
