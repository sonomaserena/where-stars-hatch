# CH-04 — Fox Hatchling | Expression sheet r01

- Status: `superseded` by [r02](CH-04-hatchling-expressions-r02.md) (2026-12-11). The founder approved this revision's creative direction on 2026-12-11, subject to one targeted correction: it wrongly says no fox hatchling model exists, and `assets/hatchlings/hatchling-fox.glb` does. r02 makes that correction. Do not generate from r01. Drafted by Claude Code in Batch Concept Planner pilot batch PB-20261211-01; saved at 6f565e45531c0164184e9f5429a01305063683eb.
- Assignment: CH-04-hatchling-expressions, focus sheet, required; category expression; subject CH-04:Hatchling, the Fox Hatchling stage of the CH-04 Fox family lineage; Studio family expression-sheet@1. One of the visual specification's required sheets, one per family and growth stage.
- Intended output: `CH-04-hatchling-expressions-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/companions/CH-04-hatchling-expressions-r01.png`, as character reference for expression and animation work. Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. Checked `concept-art/engine/plans/` and the Studio library index at the source revision: no CH-04 plan of any purpose exists, and no other writer holds this assignment.
- Structured brief: [CH-04-hatchling-expressions-r01.json](CH-04-hatchling-expressions-r01.json). Compiled by `concept-art/engine/brief.mjs` during batch validation; compilation proves the brief is well formed, nothing about the art.
- Panel guide: [CH-04-hatchling-expressions-r01.guide.json](CH-04-hatchling-expressions-r01.guide.json), checked against the real expression-sheet@1 sheet by the Studio's own guide checker.
- Source revision: `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`. All written sources and reference images below are read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`: `design/visual-spec.md` §3 (the canonical companion expression set and its tests), `design/game-design.md` (fox family traits, the original eight states and sleepy stretch, chart-driven genetics, growth proportions), `design/asset-register.json`, `concept-art/engine/coverage.json` (expression: "Fixed neutral, labelled semantic grid, body thumbnails, extreme-to-neutral strip and mute/reduced-motion read"), `concept-art/studio/templates/expression-sheet.layout.json`, `AGENTS.md`.

Reference images in repository custody, both inspected firsthand by Claude Code for this plan:

- `concept-art/companions/CH-04-fox-family.png` (SHA-256 `a35d40c43b711175777c5e8c00c45a3b430472fa409c93f265324a830ea989d8`), the subject's registered reference, identity status legacy. Seen: a wingless fox in front, three-quarter, side and back views; a growth row labelled Hatchling → Budling → Bloom; Bloom with wings open and folded; a night vignette; and Bloom poses labelled "curious head tilt", "pounce" and "sweeping tail". The wingless turnaround is unlabelled. It matches the labelled Hatchling (no wings, no glowing tail tip), so this plan treats it as the Hatchling turnaround. That is an inference, not a label.
- `concept-art/companions/CH-08-hatchling-expressions.png` (SHA-256 `c720478bae90601880f08a764c51e6449c6b7aab8767b6a71e129057c2af3d3c`), named by the expression coverage index. Seen: a front-facing head-and-shoulders grid of four hatchling families in nine states: curious, delighted, sleepy, surprised, content, affectionate, determined, mischievous, sleepy stretch. The fox row is the direct ancestor of this sheet. Its cells are about 150 pixels wide, too small to supply as panels, so they are a style reference, not artwork to reuse.

Not used: CH-34 and CH-35 (fox Budling and Bloom); this sheet covers only the Hatchling stage. No fox hatchling model was found in repository custody at the source revision; the budling model under `assets/budlings/fox/` is a different stage.

### 2. Identity

The Fox Hatchling as CH-04 and CH-08 show it, and the game design describes it: a compact, plump plush fox in felted wool, its head about half its body height, very full cheeks, tiny limbs. Warm apricot coat; cream muzzle, chest and inner ears; white tail tip; dark brown paws. Large glossy black round eyes, each with one white highlight; a tiny dark-brown nose; a small stitched mouth; soft pink blush ovals; visible stitched seams, including the centre seam down the forehead seen in CH-08. No wings, no glowing tail tip, no chest ruff: those belong to later stages. Innocence is this stage's character.

The coat colours, Moon markings, Mars tail type and Venus inner-ear ornament are chart-driven and vary between gardens. This sheet shows CH-04's reference example. Expressions change eyes, lids, mouth, blush intensity, ears, head, posture and tail, never the genetic traits.

### 3. Expression set

The visual specification's fourteen companion states, with the original eight from CH-08 preserved exactly in kind and the family's sleepy stretch kept as a body pose. Facial direction for the original eight follows CH-08's fox row as inspected. The five new states are proposed.

| State | Source | Face, ears and body |
| --- | --- | --- |
| Neutral | Fixed reference | Seated, facing front as CH-04's front view; eyes open and round; mouth small and closed; ears upright; tail curled at the side |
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

### 4. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 4, strip 5, strip-b 5. Every face panel is the same front-facing head-and-shoulders framing, CH-08's, at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (4), full body: the family's three canonical movements and its sleepy stretch, adapted to hatchling anatomy: (1) sleepy stretch, front paws raised, eyes closed, mouth open in a yawn-smile, as in CH-08; (2) curious head tilt; (3) pounce, front low and tail up; (4) sweeping tail, the plain white-tipped tail swept to one side. No wings or tail glow.
- MUTED: the happy state as one still frame whose ears, eyes, tail and posture carry it entirely, with no sound marks or motion lines. It proves the emotion reads with sound off.
- REDUCED MOTION: the sleepy stretch as a single held key pose that replaces the animated stretch, with no motion lines. It proves the reduced-motion alternative still reads.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, ears fully up) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, ears back, fur and tail slightly puffed) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §7.

### 5. Scale and framing

Hatchling proportions follow the approved growth targets: head about 50% of body height, excluding ears and tail. LM-03's relative strip puts a hatchling at 0.60 of the player doll's height; no doll appears on this sheet. Face panels: front-facing, eyes on one horizontal line across every panel, the same head size in every cell. Body panels: full figure, feet on one ground line, the same figure scale in all four.

### 6. Articulation reference

This sheet is a character reference, not a physical asset. The Negative Space and Articulation Protocol applies to the eventual model, not here. As a reference for that work, the sheet shows ears moving independently, the eyelids and mouth as the main facial controls, and the tail as a separate expressive part. Blush changes intensity, not placement. Whatever the chart sets as inner-ear ornament rides on the ear and must stay visible when the ears move.

### 7. Production notes

For the sheet: "Shared semantic controls with fox-specific deformation: eyelids, mouth, blush, ears and tail move independently. Neutral is the return pose for every state. Hatchling anatomy only: no wings, ruff or tail glow. Chart-set coat, markings, tail type and ear ornament never change with expression. Muted and reduced-motion reads require no sound or motion."

### 8. Permitted variation

Within approval: the exact curve of a lid or mouth, the size of a smile, how far an ear turns and the blush strength may be refined while keeping each state distinct from its neighbours and the face language of CH-08. Changing the state list, the framing, or the hatchling's anatomy or colours requires a new revision.

### 9. Review criteria

- All fourteen states present, labelled, and distinguishable from one another at thumbnail size; the original eight read as CH-08's fox row does.
- Identity identical in every panel: same face, proportions, coat and seams, CH-04's hatchling unmistakably.
- Neutral is identical wherever it appears, including the end of both strips. Strips change smoothly in even steps.
- Body poses read from silhouette alone. Muted and reduced-motion panels read without sound or motion.
- No wings, ruff or tail glow; no human mouth shapes; no distress in upset/pouty.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

- Facial direction for the five new states: happy, bashful, confused, proud and upset/pouty, as described in §3.
- Grid order: the first six states in the main grid, the remaining seven in MORE EXPRESSIONS.
- Body poses: sleepy stretch, curious head tilt, pounce and sweeping tail, adapted from the family's movements to hatchling anatomy.
- MUTED shown with the happy state; REDUCED MOTION shown with the sleepy stretch.
- Strip A delighted to neutral; Strip B startled to neutral; five steps each.
- CH-04's unlabelled wingless turnaround treated as the Hatchling.

## Open items

- Non-blocking: the Venus inner-ear ornament is canonical from hatching, but neither CH-04 nor CH-08 shows it clearly. The sheet keeps CH-04's plain inner ears; the ornament is designed with the genetics work, and expressions must leave it visible.
- Non-blocking: CH-04's identity status is legacy, and its wingless turnaround is unlabelled. If the founder wants a fresh Hatchling identity under the growth standard, that is a separate sheet, and this one follows it.
- Non-blocking: no fox hatchling model exists yet, so motion and deformation limits cannot be checked against one.

## Image-generation brief

Generated panels only; the Studio supplies captions.

Create original character expression illustrations for Where Stars Hatch in the Celestial Folkcraft style: a tiny handmade plush fox hatchling of soft felted wool with visible stitched seams. Warm parchment background (#FFF3DF), soft even light, matte felt texture, no photorealism, no shine on the fur. No text, labels or numbers in the picture.

The hatchling: compact and plump, the head about half its body height, very full cheeks, tiny limbs. Warm apricot coat, cream muzzle, chest and inner ears, a white tail tip, dark brown paws. Large glossy black round eyes, each with one white highlight; a tiny dark-brown nose; a small stitched mouth; soft pink blush ovals on the cheeks; a stitched seam down the centre of the forehead. No wings, no glowing tail, no chest ruff. It must look like the same character in every panel.

Face panels: front-facing head and shoulders with the front paws just visible, eyes on the same line and the same head size every time. NEUTRAL: eyes open and round, mouth small and closed, ears upright; this sets the look. Then one panel each: HAPPY (bright open eyes, small open smile, ears relaxed); DELIGHTED (eyes closed in upward arcs, wide open smile); CURIOUS (wide eyes, small smile, ears forward, slight head tilt); SLEEPY (eyes closed in downward arcs, head lowered, ears drooping); SURPRISED (wide eyes, small round open mouth, ears up and back); CONTENT (eyes softly closed in upward arcs, small closed smile); AFFECTIONATE (soft round eyes, gentle smile, deeper blush, leaning in); MISCHIEVOUS (one eye winking, sly half-smile); DETERMINED (upper lids angled toward the nose, firm little mouth, ears forward); BASHFUL (eyes glancing down and aside, ears slightly back, deeper blush, a paw near the cheek); CONFUSED (head tilted, one ear up and one out, small wavering mouth); PROUD (chin up, pleased half-closed eyes, chest out, small smile); POUTY (lowered lids, downcast eyes, puffed cheeks, small downturned mouth, ears back; a gentle sulk).

Full-body panels, same figure scale, feet on one ground line: a sleepy stretch with front paws raised and a yawning smile; a curious head tilt; a playful pounce, front low and tail up; a sweeping tail swept to one side. A still HAPPY pose that reads with no motion lines. A held sleepy-stretch key pose with no motion lines.

Two strips of five face panels each: from the biggest delighted laugh easing evenly back to neutral; from the strongest startle (eyes widest, ears back, fur slightly puffed) settling evenly back to neutral.

Use CH-04 (fox family) and CH-08 (hatchling expressions) as identity and style references when available.

## Handoff

- Saved together: `concept-art/engine/plans/CH-04-hatchling-expressions-r01.md`, `CH-04-hatchling-expressions-r01.json`, `CH-04-hatchling-expressions-r01.guide.json`, in batch PB-20261211-01. The commit is recorded by the batch's remote verification, not here.
- Approval boundary: awaiting founder approval of this exact revision. Approval would cover the plan and its guide only. Generation needs the founder's separate instruction; modelling, spending and deployment are not authorized.
- Next action: founder review. If approved, build the Studio sheet from the guide and generate the panels, NEUTRAL first.
