# CH-02 — Mrs. Birdsong | Identity turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-21 at the founder's request ("Write the plan for Mrs. Birdsong's turnaround, CH-02."). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-02-identity-turnaround`, required; category people; Studio family `character-turnaround@1`, the growth page hidden (a resident has no growth stages, and her expressions are their own sheet, `CH-02-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/characters/CH-02-identity-turnaround-r01.png`.
- Previous revision: the registered reference sheet `concept-art/characters/CH-02-mrs-birdsong.png` (SHA-256 `9e590a51…ddff7f`) and its three single views in `concept-art/characters/turnarounds/`. The Resident Character Bible calls this "the approved CH-02 silhouette". That sheet stays as it is. This sheet redraws her turnaround to match it and adds the production coverage it leaves out.
- Structured brief: [CH-02-identity-turnaround-r01.json](CH-02-identity-turnaround-r01.json). Panel guide: [CH-02-identity-turnaround-r01.guide.json](CH-02-identity-turnaround-r01.guide.json).
- Source revision: `88ce773`. Decisions D-019, D-022, D-031, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Mrs. Birdsong already has a lovely sheet, and in the game she is still the player's doll, retinted, with her glasses, buns and hat added ([D-019](../../../design/playable-slice-decisions.md)). Her own model needs more than the old sheet gives: how big she is beside the player, which gaps must stay open when she moves, how her hats sit on two yarn buns, and how her round felt hands hold needles, a cup and a book. This sheet keeps her exactly as she is and supplies those.

**Checking the registered sheet against the family's panels.** The old sheet covers the front, three-quarter, side and back views; the four seasonal hats on their own; six gestures (at the telescope, talking with a raised finger, laughing, knitting, lifting a cup, looking over her glasses); and four material studies (the cable knit, the glasses, the pink yarn with needles, the lavender-sprigged cup). It has no scale beside the player, no clearance diagrams, no face detail, no hat worn, no close study of her hands, and nothing seen at Wander distance. The people coverage in `concept-art/engine/coverage.json` asks for all of those. So this sheet redraws the four views only so the new panels have a matching anchor on the same page, and plans new work everywhere else. The six old gestures and the hat and material studies stay on the old sheet and are not repeated here.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/characters/CH-02-mrs-birdsong.png` (`9e590a51…ddff7f`): the look to keep, her hats, gestures and props.
- `concept-art/characters/turnarounds/CH-02-mrs-birdsong-front.png` (`c7dbcf4d…de403d`), `-side.png` (`d0c588a2…c20e3c`) and `-back.png` (`3ef97fc1…09af56`): the single views, and the source of the palette values in §5.
- `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png` (`e92e7390…0b7452`): the player doll for the scale panel.
- `concept-art/characters/CH-03-button.png` (`4fb3e949…d488c8`): Button, who perches on her beret in one gesture.
- [Volume I, Mrs. Birdsong](../../../design/narrative/Volume-I-Founding-Residents.md) §A, §D, §F and the household mystery; [game design](../../../design/game-design.md) §7; [D-019](../../../design/playable-slice-decisions.md); the people coverage in `concept-art/engine/coverage.json`.

### 2. What stays exactly as accepted

A small, round, grandmotherly felt doll, head and buns about two-fifths of her height. Warm peach felt skin, a small round nose, dark oval eyes, short grey felt brows, soft rosy blush and a gentle smile. Round, thin brass-rimmed glasses. Honey yarn hair going silver: silver strands swept back from the forehead and round the face, wound into two big honey yarn buns high on each side of the head, a few loose silver curls by the ears, a centre parting at the back. An oversized lavender cable-knit turtleneck with lilac ribbing at the collar, cuffs and hem, the sleeves long enough to half cover her round mitten hands. Sage felt trousers with cream running stitches down the outer seams and round the hems. Brown felt boots with cream stitching. Her stance is calm and upright, feet a little apart.

The four seasonal hats are kept as drawn: spring the rose felt cloche with a cream flower and leaves, summer the honey straw with a green bow, autumn the mulberry knitted beret, winter the slate-blue knitted hat with a cream pompom.

### 3. What is new

| Need | Source | On this sheet |
| --- | --- | --- |
| Size beside the player | D-019: she uses the player doll's body until she has her own model | She stands beside the player doll, about the same height, broader through the sweater |
| Gaps for her own rig | Coverage: open arms and clothing clearance | Arms held out from the sweater, the buns and glasses clear when she tips her head, the cuffs and hem clear of hands and trousers |
| Her face up close | Coverage: face detail; Volume I: "sidelong look over the lenses" | Her face from the front, and the glasses slid down her nose |
| Hats worn | Volume I §A: a hat for each season; D-019: her hat follows the real season | Each of the four hats on her head, sitting between and over the buns |
| Her hands | Volume I §H: knitting, cup lift, raised finger; D-019: needles or a book | Four grips with the sweater cuff over the wrist |
| The mended cuff | Volume I §A, §D and §E: she turns a cuff inside out to admire the repair | The cuff turned out to show the neat mend on its reverse |
| Wander-distance gestures | Volume I §D and §F; D-019 | Reading aloud with a finger keeping her place; admiring the cuff; straightening the beret beneath Button |

Mr. Birdsong shows only through objects in the game, never labelled, and never on her own sheet. Nothing here carries a second cup, large slippers, a crossword or any other sign of him.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show Mrs. Birdsong exactly as §2, bareheaded unless a panel says otherwise, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): Mrs. Birdsong standing facing straight on, as §2: two honey yarn buns high on each side of her head with silver strands swept back from the forehead, round brass glasses, grey brows, rosy cheeks and a gentle smile, the oversized lavender cable turtleneck with lilac ribbing half covering her round hands, sage trousers with cream running stitches, brown felt boots, feet a little apart.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same woman turned three-quarters to her left so her right side faces us: the right bun, the glasses arm over her ear, the silver curls, the sweater's cable falling over her shoulder, the cuff over her round hand.
- **Side** (generate; `identity.turnaround.side`): The same woman in profile facing right: the big bun at the back of her head, the silver strands round the ear, the glasses on her small round nose, the deep turtleneck collar, the sleeve hanging over the hand, the stitched trouser seam and the boot.
- **Back** (generate; `identity.turnaround.back`): The same woman from behind: the centre parting running down to silver at the nape, both buns, a few loose curls, the cable knit across her back, the lilac hem, the trouser seams and the heels of her boots.
- **Scale** (generate; `identity.scale.lineup`): Mrs. Birdsong standing beside the player doll from the player base sheet, both facing us on one floor line, about the same height, her outline broader through the oversized sweater, at the distance the player usually sees her.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline with her arms held out and a little down from the sweater body, the gaps at the armpits and between the sleeve and the hem marked, the hem clear of the trouser waist, the feet apart with the boots clear of each other.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with her head tipped back as if at the telescope: the back bun clear of the turtleneck collar, the glasses arm over the ear, the chin clear of the collar roll, and the sleeve clear of the body as the arm swings forward.
- **Clothing** (supplied; `identity.clearance.clothing`): Front outline of the layers: the turtleneck collar over the neck, the sweater hem over the trouser waist, the cuff turn-back line over the wrist, the trouser hem over the boot, and on the crown the seat where each seasonal hat sits between the two buns.
- **Face** (generate; `identity.details.detail-1`): Her face close up from the front: the round brass glasses on her small round nose, dark oval eyes, short grey brows, soft blush, the silver strands swept back from the forehead into the honey buns. Beside it the same face with the glasses slid down her nose and her eyes looking over the lenses.
- **Hats worn** (generate; `identity.details.detail-2`): Four head-and-shoulders views of her in three-quarter, the same face each time, wearing in order the rose felt cloche with its cream flower, the honey straw with its green bow, the mulberry knitted beret, the slate-blue knitted hat with its cream pompom, each sitting on the crown between and partly over the two buns, the buns still showing at the sides.
- **Hands** (generate; `identity.details.detail-3`): Four close studies of her round felt hands with the lilac cuff over the wrist: holding two wooden knitting needles with a little pink knitting; holding the lavender-sprigged teacup by its handle; holding a small book open with one finger keeping her place; one finger raised.
- **The cuff** (generate; `identity.details.detail-4`): Her lilac sweater cuff turned inside out over her wrist, showing the neat mend on the reverse in matching lavender yarn, the small careful stitches tidier than the knit on the outside.
- **Reading aloud** (generate; `identity.gesture.gesture-1`): Sitting on a plain wooden chair with a small book open in her lap, one finger holding her place and the other hand lifted mid-argument, head tilted, seen at the distance the player usually sees her.
- **Admiring the cuff** (generate; `identity.gesture.gesture-2`): Standing, her left wrist lifted close to her face with the cuff turned inside out, head bent, glasses low on her nose, pleased with the stitches, seen at the same distance.
- **Straightening the beret** (generate; `identity.gesture.gesture-3`): Standing in the mulberry knitted beret with Button, the small russet felt bird, perched on top of it, both her hands reaching up to straighten the brim beneath him, seen at the same distance.
- **Materials**: eight swatches, §5.

### 5. Palette

Her own colours, sampled from the accepted single views. They are starting values, not final.

| Swatch | Value | Source |
| --- | --- | --- |
| Peach felt | `#FABB8B` | Sampled from the accepted CH-02 front view; skin |
| Honey yarn | `#C78F5A` | Sampled from the accepted CH-02 front view; buns |
| Silver yarn | `#E6C4AB` | Sampled from the accepted CH-02 front view; swept strands |
| Lavender cable | `#A87183` | Sampled from the accepted CH-02 front view; sweater body |
| Lilac ribbing | `#D7ABB2` | Sampled from the accepted CH-02 front view; collar, cuffs, hem |
| Sage felt | `#847245` | Sampled from the accepted CH-02 front view; trousers |
| Boot brown | `#945C36` | Sampled from the accepted CH-02 front view; boots |
| Brass | `#CB8959` | Sampled from the accepted CH-02 front view; glasses rims |

### 6. Review gate

- The front view matches the accepted CH-02 views: face, glasses, buns, silver strands, sweater, trousers, boots and proportions.
- She stands about the player doll's height in the scale panel.
- The four hats match the accepted sheet and sit between the buns.
- The hand studies show four distinct grips, each with the cuff over the wrist.
- The gestures read at Wander distance.
- No second cup, slippers, crossword or other sign of Mr. Birdsong anywhere.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: her height beside the player is a starting estimate taken from the stand-in she uses now (D-019), not a canonical measurement. Her own model may adjust it.
- Non-blocking: where each hat sits on the buns is drawn here for the first time. The accepted sheet shows the hats only on their own.
- Non-blocking: the chair in the reading gesture is a plain placeholder. Her hill chair belongs to its own furniture sheet.
- Non-blocking: palette values are sampled from the accepted art and are not final.

## Image-generation brief

A warm storybook character turnaround of Mrs. Birdsong, a small round grandmotherly felt doll with warm peach felt skin, two big honey yarn buns high on each side of her head with silver strands swept back from her forehead, round thin brass glasses, short grey brows, rosy cheeks and a gentle smile, an oversized lavender cable-knit turtleneck with lilac ribbing that half covers her round hands, sage felt trousers with cream running stitches, and brown felt boots. Front, three-quarter, side and back on parchment in soft light, then standing beside a small felt player doll of about the same height. Then close studies: her face, and her face looking over her glasses; her head in a rose felt cloche with a flower, a honey straw hat with a green bow, a mulberry knitted beret and a slate-blue knitted pompom hat; her round hands holding knitting needles, a teacup, an open book and one finger raised; a sweater cuff turned inside out to show a neat mend. Then three small full-figure moments: reading aloud in a plain chair with a finger keeping her place, admiring her turned-out cuff, and straightening her beret beneath a small russet felt bird perched on top. No text.

## Handoff

Saved with its brief and guide, approved and ready for main; Momo picks it up from the repository. The registered CH-02 sheet and its single views are preserved, and its six gestures and hat and material studies are not repeated. No game change.

## Review record

Founder accepted this sheet on December 20, 2026 Pacific, with the companion resident sheet in the same batch, after Momo and Selvedge visually reviewed the exact PNG. Approved for concept art only. The original identity sheet and single views remain unchanged. Relative size is approximate, and clearances are unmeasured illustrations; model fit, articulation, animation and gameplay are unverified. No game changes.

- [Accepted Mrs. Birdsong identity turnaround](../../characters/CH-02-identity-turnaround-r01.png)
