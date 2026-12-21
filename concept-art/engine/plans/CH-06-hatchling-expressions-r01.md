# CH-06 — Bunny Hatchling | Expression sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, production validation or authorization to generate, model or spend.
- Assignment: `CH-06-hatchling-expressions`, focus sheet, required; category expression; subject CH-06:Hatchling; Studio family `expression-sheet@1`. One of the visual specification's required sheets, one per family and growth stage. It stands in for the bunny row of the old CH-08 overview, which stays as it is.
- Intended output: one two-page Studio concept; proposed destination `concept-art/companions/CH-06-hatchling-expressions-r01.png`.
- Previous revision: none. The pattern is the founder-approved fox sheet, [CH-04-hatchling-expressions r02](CH-04-hatchling-expressions-r02.md): the same fourteen states, arrangement, strips and muted and reduced-motion reads, carried over to the bunny.
- Structured brief: [CH-06-hatchling-expressions-r01.json](CH-06-hatchling-expressions-r01.json). Panel guide: [CH-06-hatchling-expressions-r01.guide.json](CH-06-hatchling-expressions-r01.guide.json).
- Source revision: `cd1beae`.

## Part 1 — Production specification

### 1. Sources

Inspected by Claude Code on 2026-12-21:

- `concept-art/companions/model-views/CH-06-hatchling-model-views.png` (SHA-256 `b479010c…497aaa`): clay renders of the accepted game model `assets/hatchlings/hatchling-bunny.glb` (`808dada7…fd39da`) from four sides. **The shape reference.** There is no runtime study of the bunny in the game's own renderer, as the fox has; the clay views stand in for shape, and colour comes from the game's settings below.
- `concept-art/companions/CH-06-bunny-family.png` (`7bed4dea…b8ef7d`), the family sheet the model was made from: face, felt and the ear twitch and gentle hop.
- `concept-art/companions/CH-08-hatchling-expressions.png` (`c720478b…c3d3c`), the bunny row: the original eight states and the sleepy stretch on this face. Sleepy folds the ears flat over the head; surprised and determined stand them tall.
- [CH-06-hatchling-turnaround r01](CH-06-hatchling-turnaround-r01.md): the couple this bunny carries.
- `game/src/core/creatures.js` and `game/src/core/expressions.mjs` (code inspection); `design/visual-spec.md` §3; `design/game-design.md` §4.

### 2. The model, and what this sheet asks beyond it

The game stands the bunny 0.62 m from floor to ear tips and paints its felt in code: base `#F2E7D5`, belly `#FFF5E7`, inner ear `#E9AAA9`, tip `#FFF8EE`, nose `#C77F85`, blush `#ED9BA2`, eyes `#3b2f4a`. Each person's Venus ornament sits on the inner ear. Unlike the fox, the bunny's rig has four leg chains, and its ears sway at the middle joints, never at the roots. The game drives every state through the same four controls as the fox (lid, head tilt, ear lift, mouth width), plus breathing, tail, ear sway and a reduced-motion hold.

As on the fox sheet, the direction goes further than the model does today, and is the target, not a claim about the rig: an open mouth, a wink, closed arc eyes, stronger blush, gaze, puffed cheeks, a pushed-out chest and a puffed pom-pom. The legs exist, so the hop and the stretch are within the rig's reach; whether they read well is untested.

### 3. Identity

The bunny Hatchling as the model and the turnaround show it: tiny, compact, plump and sitting, the very round head nearly as wide as the body, very full cheeks, tiny front paws together, round back feet, tall upright ears set close, a small round pom-pom tail. Pearl-white felt with stitched seams; pink ear linings and blush; large dark oval eyes with one white highlight; a tiny pink nose; a small w-shaped mouth. No wing buds.

It wears the CH-28 couple from the turnaround in every panel, small and unchanged by any expression: the left ear lined with tiny tapered teardrops, the right with tiny soft scallops, and deeper rosy cheeks. The ornaments ride on the ears and stay visible however the ears move. The fox sheet, approved before the genetics were drawn, keeps its inner ears plain; this one shows the couple, because it is now on every bunny sheet.

### 4. Expression set

The same fourteen states as the fox sheet. The original eight follow CH-08's bunny row; happy, bashful, confused, proud and pouty are new. The bunny's ears carry much of the feeling: they bend at the middle, never at the roots.

| State | Face, ears and body |
| --- | --- |
| Neutral | Sitting, facing front; eyes open and round; small closed mouth; both ears upright |
| Happy | Bright open eyes, small open smile, ears up with the tips tilting out |
| Delighted | Eyes closed in upward arcs, wide open smile, ears up |
| Curious | Eyes wide, small smile, ears pricked tall and turned forward, head slightly tilted |
| Sleepy | Eyes closed in downward arcs, head lowered, both ears bent at the middle and folding back over the head |
| Startled / surprised | Eyes wide, small round open mouth, ears straight up and stiff |
| Content | Eyes closed in soft upward arcs, small closed smile, ears relaxed, tips leaning back |
| Affectionate | Soft round eyes, gentle smile, deeper blush, head leaning in, one ear tipping toward the viewer |
| Mischievous | One eye winking, sly half-smile, one ear up, one bent |
| Determined | Upper lids angled toward the nose, small firm mouth, ears tall and still |
| Bashful | Eyes glancing down and aside, deeper blush, both ears folding down in front of the cheeks, a paw near the cheek |
| Confused | Head tilted, one ear up and one bent sideways at the middle, small wavering mouth |
| Proud | Chin up, pleased half-closed eyes, chest out, small smile, ears tall |
| Upset / pouty | Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, ears folded flat back. A gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 4, strip 5, strip-b 5. Every face panel is the same front-facing head-and-shoulders framing at one scale and camera, the ear tips inside the frame; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (4), full body: (1) sleepy stretch, front paws raised, eyes closed, a yawn-smile, ears bent back, as in CH-08; (2) ear twitch, one ear flicking, eyes wide; (3) gentle hop, a small soft hop with the ears swept back and the paws tucked; (4) loaf, tucked into a round little ball with the paws hidden and the ears lying along its back, awake and content.
- MUTED: the happy state as one still full-body frame whose ears, eyes and posture carry it, with no sound marks or motion lines.
- REDUCED MOTION: the sleepy stretch as a single held key pose, no motion lines.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, ears fully up) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, ears straight up and stiff, pom-pom puffed) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §7.

### 6. Scale and framing

Head about 50% of body height, excluding the ears. Face panels: front-facing, eyes on one line, the same head size in every cell, room above for the tallest ear. Body panels: full figure, feet on one ground line, one figure scale.

### 7. Production notes

For the sheet: "Shared semantic controls with bunny-specific deformation: eyelids, mouth, blush and ears move independently; the ears bend at the middle, never at the roots. Neutral is the return pose for every state. Hatchling anatomy only: no wing buds. Coat, cheeks, ear ornaments and pom-pom never change with expression. Muted and reduced-motion reads require no sound or motion."

### 8. Review criteria

- All fourteen states present and distinguishable at thumbnail size; the original eight read as CH-08's bunny row does.
- The same bunny in every panel, matching the model's shape and the turnaround; the teardrop and scallop ears and rosy cheeks in every panel.
- Ears bend at the middle; the roots never move.
- Neutral identical wherever it appears, including the end of both strips; the strips change in even steps.
- Body poses read from silhouette; muted and reduced-motion panels read without sound or motion.
- No wing buds, no human mouth shapes, no distress in pouty. No text in the art.
- Review once, then file.

## Open items

- Non-blocking: no runtime study of the bunny exists, so the colour reference is the game's code values, not a render. A runtime study like the fox's would be a useful check when the sheet comes back.
- Non-blocking: the directions in §2 that go beyond the current rig are targets; extending the model is separate work.

## Image-generation brief

Generated panels only; the Studio supplies captions.

A tiny handmade plush bunny Hatchling of soft pearl-white felt in the Celestial Folkcraft style, on warm parchment in soft even light, matte felt, no text. Compact, plump and sitting, the very round head nearly as wide as the body, very full rosy cheeks, tall upright pink-lined ears, the left embroidered with tiny teardrops and the right with tiny scallops, large dark oval eyes with one highlight, a tiny pink nose, a small w mouth, tiny paws together, a small round pom-pom tail. No wing buds. The same bunny in every panel, matching the attached model views.

Face panels, front-facing head and shoulders with the ear tips in frame, eyes on one line: NEUTRAL, then happy, delighted, curious, sleepy (ears folded back over the head), surprised (ears straight up), content, affectionate, mischievous (a wink, one ear bent), determined, bashful (ears folding down in front of the cheeks), confused (one ear bent sideways), proud and pouty (ears flat back, a gentle sulk). Full-body panels on one ground line: a sleepy stretch with paws raised and a yawn; an ear twitch; a gentle hop with ears swept back; tucked into a round loaf. A still happy pose, and a held sleepy-stretch pose, with no motion lines. Two strips of five faces: the biggest delighted laugh easing back to neutral, and the strongest startle easing back to neutral.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. CH-08 is preserved. No game change.

## Review record

Founder accepted both Bunny Hatchling expression pages in the Lantern Workshop, after independent review of the exact PNGs. The accepted model’s clay views inform shape, supported by the family sheet and the bunny expression row in CH-08. The sheets show fourteen expressions, four full-body poses, muted happy and held stretch alternatives, and two five-step returns ending on the same pixel-identical neutral portrait. Tiny scallops and teardrops stay on their own ear linings where visible; ear tips bend at the middle. No wings or wing buds. Wink, open mouth and puffed cheeks are artistic targets. Hop and stretch are not play-tested. No model, animation, audio, or game changes.

- [Page 1 — The Bunny Hatchling](../../companions/CH-06-hatchling-expressions-r01.png)
- [Page 2 — From Peak to Quiet](../../companions/CH-06-hatchling-expressions-r01-page-2.png)
