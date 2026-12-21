# CH-03 — Button | Identity turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-21 at the founder's request ("We might as well use it on another plan"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-03-identity-turnaround`, required; category people; Studio family `character-turnaround@1`, the growth page hidden (Button has no growth stages, and his expressions are their own sheet, `CH-03-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/characters/CH-03-identity-turnaround-r01.png`.
- Previous revision: the registered reference sheet `concept-art/characters/CH-03-button.png` (SHA-256 `4fb3e949…d488c8`) and its three single views in `concept-art/characters/turnarounds/`. Volume I calls its look established. That sheet stays as it is. This sheet redraws his turnaround to match it and adds the production coverage it leaves out.
- Structured brief: [CH-03-identity-turnaround-r01.json](CH-03-identity-turnaround-r01.json). Panel guide: [CH-03-identity-turnaround-r01.guide.json](CH-03-identity-turnaround-r01.guide.json).
- Source revision: `18bcaf7`. Decisions D-019, D-022, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Button is Mrs. Birdsong's small songbird. He perches on her hat, interrupts, wanders, steals loose shiny things and carries gifts between players in shared gardens. Most of his comedy is in his silhouette: a tilt, a puff, a whole body committed to a conclusion and then moved again. His own model needs to know how big he is, which gaps stay open when the wings and tuft move, and how his feet hold a perch, a pebble and a letter.

**Checking the registered sheet against the family's panels.** The old sheet covers the front, three-quarter, side and back views; Button perched on the mulberry beret; six gestures (a quick head tilt, a puffed scold, carrying a sealed letter, clutching a pebble, flight, asleep with a drooping tuft); and three material studies (russet felt with lavender blanket-stitch, cream wool, painted wood). It has no scale against the player or a hatchling, no clearance diagrams, no face or wing detail, no study of his feet, and none of the everyday actions Volume I gives him. So this sheet redraws the four views only so the new panels have their anchor, and does not repeat the old gestures.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/characters/CH-03-button.png` (`4fb3e949…d488c8`): the look to keep, his beret perch, gestures and materials.
- `concept-art/characters/turnarounds/CH-03-button-front.png` (`d702f39d…db5866`), `-side.png` (`cd58f560…980c4b`) and `-back.png` (`c3cc8c04…220896`): the single views; the front view is the source of the palette values in §5.
- `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png` (`e92e7390…0b7452`) and `concept-art/companions/CH-06-bunny-family.png` (`7bed4dea…b8ef7d`): the player doll and a bunny Hatchling for scale.
- [Volume I, Button](../../../design/narrative/Volume-I-Founding-Residents.md) §A to §F; the people coverage in `concept-art/engine/coverage.json`.

### 2. What stays exactly as accepted

A small, very round songbird in felt and wool. A russet felt head, back, wings and tail; a fluffy cream wool face and breast; an upright tuft of three russet felt feathers on the crown; dark round eyes with a small highlight; soft pink blush; a tiny painted-wood beak in warm ochre; short russet wings edged in lavender blanket-stitch; a short fanned tail; small ochre feet with three toes. His body is nearly as wide as he is tall.

### 3. What is new

| Need | Source | On this sheet |
| --- | --- | --- |
| Size beside others | Volume I §A: he perches on her hat; §E: "room for one more" beside a hatchling | Button beside a bunny Hatchling and the toe of the player doll's shoe |
| Gaps for his rig | Coverage: open pose and clearance | Wings held out from the body, the tuft clear of the head when it tilts, the tail clear when it fans |
| His face and wing up close | Volume I §A: tiny painted-wood beak, lavender blanket-stitch; §D: preens along one lavender wing edge | The face from the front; one wing spread to show the felt layers and the stitch |
| His feet | Volume I §A: particular about his footing; §C: a shiny pebble under one foot | Four grips: on a rail, on a hat brim, one foot tucked up, one foot over a pebble |
| Carrying | Volume I §A: carries gifts with exquisite care | A sealed letter held by its corner in the beak, wings folded |
| Everyday actions | Volume I §B to §E | One foot tucked on a rail; peering under his own breast for the pebble; shaking a drip off his tuft |

Button never takes a gift one player left for the other, and mischief never targets player property. Nothing on this sheet shows him with a gift in his beak beside a parcel, or with a shiny object that could be read as a player's.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 7; the growth page hidden. Art panels are generated, carry no text or glyphs, and show Button exactly as §2, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): Button standing facing straight on, as §2: the very round body nearly as wide as tall, the upright three-feather russet tuft, dark round eyes, soft pink blush, the tiny ochre painted-wood beak, the fluffy cream face and breast, short russet wings edged in lavender blanket-stitch held at his sides, small ochre feet a little apart.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same bird turned three-quarters to his left so his right side faces us: the tuft, one eye, the beak in profile, the right wing with its lavender stitch, the short tail just showing.
- **Side** (generate; `identity.turnaround.side`): The same bird in profile facing right: the round head and the tuft leaning slightly back, the beak, the cream breast curving into the russet back, the folded wing, the short fanned tail and the feet.
- **Back** (generate; `identity.turnaround.back`): The same bird from behind: the russet back, the tuft rising from the crown, both folded wings with their stitched edges, the short fanned tail and the heels of the feet.
- **Scale** (generate; `identity.scale.lineup`): Button standing beside a bunny Hatchling from the bunny family sheet, both facing us on one ground line, with the toe of the player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline with both wings held out from the body, the gaps at the wing roots marked, the feet apart, the tuft standing clear of the crown.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the head tilted, the tuft clear of the back, the tail fanned clear of the body, and the wing raised clear of the breast as it opens.
- **Perch and carry** (supplied; `identity.clearance.clothing`): Button wears nothing, so this panel marks where things meet him: the toes closing round a perch, the foot tucked up into the breast, a letter's corner in the beak clear of the breast, and the underside where he rests on a hat.
- **Face** (generate; `identity.details.detail-1`): His face close up from the front: the dark round eyes with their highlight, the soft blush, the cream wool face, the tiny ochre painted-wood beak with its wood grain just visible, the three tuft feathers above.
- **Wing** (generate; `identity.details.detail-2`): One russet wing spread open from the side, showing its layered felt feathers and the lavender blanket-stitch along its edge.
- **Feet** (generate; `identity.details.detail-3`): Four close studies of his ochre feet, in order: gripping a wooden rail; gripping the edge of a knitted hat brim; one foot tucked up into the cream breast; one foot resting over a dull grey pebble.
- **Letter** (generate; `identity.details.detail-4`): Button standing very upright with a small sealed letter held carefully by one corner in his beak, wings folded, eyes on the way ahead.
- **Foot tucked** (generate; `identity.gesture.gesture-1`): Perched on a wooden rail with one foot tucked up, looking over his shoulder with one eye, seen at the distance the player usually sees him.
- **Where did it go** (generate; `identity.gesture.gesture-2`): Standing, bent forward to peer under his own breast at the ground, one foot lifted, a grey pebble just visible behind him, seen at the same distance.
- **Drip shake** (generate; `identity.gesture.gesture-3`): Mid-shake on a rail, his tuft and head a soft blur of motion, a single felt droplet flying off the tuft, eyes squeezed shut, seen at the same distance.
- **Materials**: seven swatches, §5.

### 5. Palette

His own colours, sampled from the accepted front view. They are starting values, not final.

| Swatch | Value | Source |
| --- | --- | --- |
| Russet felt | `#B35C4D` | Sampled from the accepted CH-03 front view; wings |
| Rust crown | `#D37755` | Sampled from the accepted CH-03 front view; crown |
| Cream wool | `#FBDDBB` | Sampled from the accepted CH-03 front view; breast |
| Lavender stitch | `#B3787B` | Sampled from the accepted CH-03 front view; blanket-stitch |
| Painted wood | `#E3953E` | Sampled from the accepted CH-03 front view; beak |
| Ochre feet | `#B97030` | Sampled from the accepted CH-03 front view; feet |
| Eye brown | `#463220` | Sampled from the accepted CH-03 front view; eyes |

### 6. Review gate

- The front view matches the accepted CH-03 views: tuft, face, beak, wings, tail, feet and proportions.
- He stands clearly smaller than a bunny Hatchling in the scale panel.
- The four foot studies show four distinct grips.
- The gestures read at Wander distance, by silhouette alone.
- Nothing shows him taking a gift or a player's object.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: his size beside a Hatchling is a starting estimate; the old sheet shows him only against the beret. His own model may adjust it.
- Non-blocking: the "Perch and carry" panel stands in for the clothing panel, since he wears nothing.
- Non-blocking: palette values are sampled from the accepted art and are not final.

## Image-generation brief

A warm storybook character turnaround of Button, a small very round songbird of russet felt with a fluffy cream wool face and breast, an upright three-feather tuft, dark round eyes, soft pink blush, a tiny ochre painted-wood beak, short russet wings edged in lavender blanket-stitch, a short fanned tail and small ochre feet. Front, three-quarter, side and back on parchment in soft light. Then close studies: his face, one wing spread, four foot grips, a letter carried carefully in his beak; beside a bunny hatchling for size; and three moments: perched with one foot tucked, peering under his own breast for a lost pebble, shaking a drip off his tuft. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The registered CH-03 sheet and its single views are preserved, and its six gestures, beret perch and material studies are not repeated. No game change.

## Review record

Founder accepted this sheet on December 20, 2026 Pacific, with the companion resident sheet in the same batch, after Momo and Selvedge visually reviewed the exact PNG. Approved for concept art only. The original identity sheet and single views remain unchanged. Relative size is approximate, and clearances are unmeasured illustrations; model fit, articulation, animation and gameplay are unverified. No game changes.

- [Accepted Button identity turnaround](../../characters/CH-03-identity-turnaround-r01.png)
