# CH-05 — Bear Hatchling | Expression sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, production validation or authorization to generate, model or spend.
- Assignment: `CH-05-hatchling-expressions`, focus sheet, required; category expression; subject CH-05:Hatchling; Studio family `expression-sheet@1`. One of the visual specification's required sheets, one per family and growth stage. It stands in for the bear row of the old CH-08 overview, which stays as it is.
- Intended output: one two-page Studio concept; proposed destination `concept-art/companions/CH-05-hatchling-expressions-r01.png`.
- Previous revision: none. The pattern is the founder-approved fox sheet, [CH-04-hatchling-expressions r02](CH-04-hatchling-expressions-r02.md), carried over to the bear as the bunny's [CH-06 r01](CH-06-hatchling-expressions-r01.md) was.
- Structured brief: [CH-05-hatchling-expressions-r01.json](CH-05-hatchling-expressions-r01.json). Panel guide: [CH-05-hatchling-expressions-r01.guide.json](CH-05-hatchling-expressions-r01.guide.json).
- Source revision: `5840c8f`.

## Part 1 — Production specification

### 1. Sources

Inspected by Claude Code on 2026-12-21:

- `concept-art/companions/model-views/CH-05-hatchling-model-views.png` (SHA-256 `a2781818…fafe21`): clay renders of the accepted game model `assets/hatchlings/hatchling-bear.glb` (`d8904835…421277`) from four sides. **The shape reference**, apart from its bushy tail. There is no runtime study of the bear in the game's own renderer.
- `concept-art/companions/CH-05-bear-family.png` (`a6848b8e…ba75b53`): face, felt, and the family's broad paws, slow deliberate step and big stretch.
- `concept-art/companions/CH-08-hatchling-expressions.png` (`c720478b…c3d3c`), the bear row: the original eight states and the sleepy stretch on this face. The round ears hardly change; the feeling is in the eyes, mouth, cheeks and head.
- [CH-05-hatchling-turnaround r01](CH-05-hatchling-turnaround-r01.md): the couple this bear carries, and the round pom-pom tail.
- `game/src/core/creatures.js` and `game/src/core/expressions.mjs` (code inspection); `design/visual-spec.md` §3; `design/game-design.md` §4.

### 2. The model, and what this sheet asks beyond it

The game stands the bear 0.62 m tall and paints its felt in code: base `#C6955B`, belly `#F3DFBB`, muzzle `#F4DBB7`, inner ear `#96623E`, nose `#604038`, blush `#E58D8D`, eyes `#3b2f4a`. Each person's Venus ornament sits on the inner ear. The rig steps the hind feet; the ears do not sway. The game drives every state through the same four controls as the fox (lid, head tilt, ear lift, mouth width), plus breathing, tail, a step and a reduced-motion hold.

As on the fox and bunny sheets, the direction goes further than the model does today, and is the target, not a claim about the rig: an open mouth, a wink, closed arc eyes, stronger blush, gaze, puffed cheeks, a pushed-out chest and raised front paws. Front legs are not rigged, so the stretch, the paw pat and a paw to the cheek are targets too.

### 3. Identity

The bear Hatchling as the model and the turnaround show it: tiny, compact and very round, sitting, the big round head about as wide as the body, full cheeks, round ears set high with stitched rims, short thick front legs with broad soft paws, round back feet, a small round cream pom-pom tail. Honey-tan nubbly felt with stitched seams; rose ear linings; a cream oval muzzle and small cream belly patch; cream pads; large dark oval eyes with one white highlight; a small dark nose; a gentle smile and soft blush. No wing buds.

It wears the CH-30 couple from the turnaround in every panel, small and unchanged by any expression: the ear on its right lined with tiny rounded leaves, the one on its left with tiny soft scallops, and a small gold crescent embroidered on the forehead. The crescent stays visible whatever the brows and head do.

### 4. Expression set

The same fourteen states as the fox and bunny sheets. The original eight follow CH-08's bear row; happy, bashful, confused, proud and pouty are new. The bear is the slow, steady family: its ears stay round and barely move, so its feeling lives in the eyes, the mouth, the cheeks, the tilt of the big head and the broad paws.

| State | Face, head and body |
| --- | --- |
| Neutral | Sitting, facing front; eyes open and round; small closed smile; ears round and upright |
| Happy | Bright open eyes, small open smile, cheeks lifted |
| Delighted | Eyes closed in upward arcs, wide open smile, cheeks round |
| Curious | Eyes wide, small smile, the big head tilted, ears turned a little forward |
| Sleepy | Eyes closed in downward arcs, the heavy head lowered and nodding, mouth small |
| Startled / surprised | Eyes wide, small round open mouth, head drawn back, ears pricked |
| Content | Eyes closed in soft upward arcs, small closed smile, head settled |
| Affectionate | Soft round eyes, gentle smile, deeper blush, head leaning in |
| Mischievous | One eye winking, sly half-smile |
| Determined | Upper lids angled toward the nose, small firm mouth, chin down, both paws planted |
| Bashful | Eyes glancing down and aside, deeper blush, one broad paw near the cheek |
| Confused | Head tilted the other way, one ear turned out, small wavering mouth |
| Proud | Chin up, pleased half-closed eyes, round belly out, small smile |
| Upset / pouty | Lids lowered, eyes downcast, cheeks puffed, small downturned mouth, head low. A gentle sulk, never distress |

### 5. Exact Studio arrangement — expression-sheet@1

Two pages, all sections used, counts: expressions 6, more 7, body 4, strip 5, strip-b 5. Every face panel is the same front-facing head-and-shoulders framing at one scale and camera; only the expression changes.

**Page 1 — Fixed neutral and semantic grid**

- NEUTRAL: the fixed reference, which every other panel matches.
- EXPRESSIONS (6): happy, delighted, curious, sleepy, startled/surprised, content.
- MORE EXPRESSIONS (7): affectionate, mischievous, determined, bashful, confused, proud, upset/pouty.
- BODY (4), full body: (1) big sleepy stretch, both front paws raised high, eyes closed, a wide yawn-smile, as in CH-08; (2) broad paw pat, patting the ground with one broad paw, head down to look; (3) slow deliberate step, one back foot forward, head up; (4) belly sit, sitting back on its rump with both paws resting on its round belly, content.
- MUTED: the happy state as one still full-body frame whose eyes, cheeks and posture carry it, with no sound marks or motion lines.
- REDUCED MOTION: the big stretch as a single held key pose, no motion lines.

**Page 2 — Extreme to neutral**

- STRIP A (5): delighted at its peak (eyes squeezed shut, mouth wide open, cheeks round) easing in even steps to neutral.
- STRIP B (5): startled at its strongest (eyes widest, head drawn back, ears pricked, pom-pom puffed) settling in even steps to neutral.
- PRODUCTION NOTES: the paragraph in §7.

### 6. Scale and framing

Head about 50% of body height, excluding the ears. Face panels: front-facing, eyes on one line, the same head size in every cell. Body panels: full figure, feet on one ground line, one figure scale.

### 7. Production notes

For the sheet: "Shared semantic controls with bear-specific deformation: eyelids, mouth, blush, cheeks and head carry the feeling; the round ears barely move. Neutral is the return pose for every state. Hatchling anatomy only: no wing buds. Coat, ear ornaments, forehead crescent and pom-pom never change with expression. Muted and reduced-motion reads require no sound or motion."

### 8. Review criteria

- All fourteen states present and distinguishable at thumbnail size; the original eight read as CH-08's bear row does.
- The same bear in every panel, matching the model's shape and the turnaround; the leaf and scallop ears and gold crescent in every panel.
- The tail is a small round pom-pom wherever it shows; nothing bushy.
- Neutral identical wherever it appears, including the end of both strips; the strips change in even steps.
- Body poses read from silhouette; muted and reduced-motion panels read without sound or motion.
- No wing buds, no human mouth shapes, no distress in pouty. No text in the art.
- Review once, then file.

## Open items

- Non-blocking: no runtime study of the bear exists, so the colour reference is the game's code values, not a render.
- Non-blocking: the directions in §2 that go beyond the current rig, the front-paw poses among them, are targets; extending the model is separate work.
- Non-blocking: the model's bushy tail; see the turnaround plan.

## Image-generation brief

Generated panels only; the Studio supplies captions.

A tiny handmade plush bear cub Hatchling of honey-tan nubbly felt in the Celestial Folkcraft style, on warm parchment in soft even light, matte felt, no text. Very round and sitting, the big round head about as wide as the body, full cheeks, round rose-lined ears embroidered with tiny leaves in one and tiny scallops in the other, a small gold crescent on the forehead, a cream muzzle and belly patch, large dark oval eyes with one highlight, a small dark nose, broad soft paws and a small round cream pom-pom tail. No wing buds. The same bear in every panel, matching the attached model views.

Face panels, front-facing head and shoulders, eyes on one line: NEUTRAL, then happy, delighted, curious (big head tilted), sleepy (heavy head nodding), surprised, content, affectionate, mischievous (a wink), determined, bashful (a paw near the cheek), confused, proud and pouty (a gentle sulk). Full-body panels on one ground line: a big sleepy stretch with both paws raised and a yawn; patting the ground with one broad paw; a slow deliberate step; sitting back with both paws on its round belly. A still happy pose, and a held stretch pose, with no motion lines. Two strips of five faces: the biggest delighted laugh easing back to neutral, and the strongest startle easing back to neutral.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. CH-08 is preserved. No game change.

## Review record

Founder accepted both Bear Hatchling expression pages on December 20, 2026 Pacific, after independent review of the exact PNGs. The accepted model’s clay views inform shape; the approved reference prescribes a small cream pom-pom instead of the model’s bushy tail. The sheets show fourteen expressions, four full-body poses, muted happy and held stretch alternatives, and two five-step returns ending on the same pixel-identical neutral portrait. The crescent, leaf-edged right ear and scallop-stitched left ear stay in place. No wings or wing buds. Wink, open mouth, puffed cheeks and paw poses are artistic targets, not verified current rig behavior. No model, animation, audio, or game changes.

- [Page 1 — The Bear Hatchling](../../companions/CH-05-hatchling-expressions-r01.png)
- [Page 2 — From Peak to Quiet](../../companions/CH-05-hatchling-expressions-r01-page-2.png)
