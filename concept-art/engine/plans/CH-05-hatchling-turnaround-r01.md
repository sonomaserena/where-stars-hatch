# CH-05 — Bear Hatchling | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-05-hatchling-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-05-growth-lineup` and the expressions are `CH-05-hatchling-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-05-hatchling-turnaround-r01.png`.
- Previous revision: none for this assignment. Until now it pointed at the founder-supplied family sheet `concept-art/companions/CH-05-bear-family.png` (SHA-256 `a6848b8e…ba75b53`), whose top row is the Hatchling turnaround. That sheet stays as it is.
- Structured brief: [CH-05-hatchling-turnaround-r01.json](CH-05-hatchling-turnaround-r01.json). Panel guide: [CH-05-hatchling-turnaround-r01.guide.json](CH-05-hatchling-turnaround-r01.guide.json).
- Source revision: `5fc3260`. Decisions D-016, D-022, D-024, D-025, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The bear Hatchling is the bear line's first stage, the roundest of the four newborns. It exists as the top row of the founder's family sheet and as the sculpted model in the game, made from crops of that sheet and accepted by the founder ([assets/hatchlings](../../../assets/hatchlings/README.md)). This sheet draws the cub to match the model, with one exception, the tail.

Both the model and the family sheet's top row give the Hatchling a big bushy tail, like a fox's brush. Every later bear stage, the accepted [CH-30 Budling](CH-30-turnaround-r01.md) and [CH-31 Bloom](CH-31-turnaround-r01.md), has a round cream pom-pom, and the pom-pom is bear anatomy: Mars only changes how it sits. So this sheet draws the pom-pom. Fixing the model's tail is separate work, not part of this sheet.

The genetics use the same invented couple as the CH-30 and CH-31 redraws, on the same sides. A Hatchling has no wing buds yet.

The shape reference is the clay render of the accepted model from four sides, made by Claude Code on 2026-12-21: `concept-art/companions/model-views/CH-05-hatchling-model-views.png` (SHA-256 `a2781818…fafe21`), from `assets/hatchlings/hatchling-bear.glb` (`d8904835…421277`), Blender 4 Cycles, untextured, orthographic.

Sources, inspected by Claude Code on 2026-12-21:

- The model views above, and `concept-art/companions/CH-05-bear-family.png` (`a6848b8e…ba75b53`), accepted.
- `concept-art/companions/CH-30-bear-budling.png` (`ee1b6fb8…afbda5c3`) and the CH-30 redraw plan: the stage it grows into, the pom-pom and the couple.
- [design/game-design.md](../../../design/game-design.md) §4; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

The model's shape: a compact, very round sitting cub with a big round head about as wide as its body, full cheeks, round ears set high with stitched rims, short thick front legs with broad soft paws, and round back feet. Stitched seams down the centre of the face, over the crown and down the back. From the family sheet: honey-tan nubbly felt, rose ear linings, a cream oval muzzle, a small cream belly patch, cream pads, large dark oval eyes, a small dark nose, a gentle smile and soft blush.

### 3. What the genetics put on it

The same invented couple as CH-30 and CH-31, on the same sides of the bear:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person's strongest element, about a third of the way: the first into the main felt, the second into muzzle, belly and ear linings | The family's own honey and cream, untinted, as the base. The tint is shown in the details |
| Ear ornaments | Each person's Venus shape, visible from hatching, in the ear on their side | The ear on its right (the picture's left from the front): tiny rounded botanical leaves (earth Venus). The ear on its left: tiny soft scallops (air Venus). Small, embroidered on the rose lining |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Air Moon: a small gold crescent embroidered on the forehead |
| Tail | Mars: short, curled up or a long sweep | Short: a small round cream pom-pom, low on the rump |

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text, and show the cub exactly as §2, sitting, on parchment, in soft neutral light, its shape matching the model views except for the pom-pom tail. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bear Hatchling sitting, facing straight on, as §2 with the couple of §3, its shape matching the model's front view: round ears, the one on its right lined with tiny leaves and the one on its left with tiny scallops, a small gold crescent on the forehead, broad paws together.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same cub turned three-quarters to its right so its left side faces us, matching the model's three-quarter view: the scallop ear, the round body, the small pom-pom just showing.
- **Side** (generate; `identity.turnaround.side`): The same cub in profile facing right, matching the model's side view in head, body and legs, with a small round cream pom-pom low on the rump in place of the model's bushy tail.
- **Back** (generate; `identity.turnaround.back`): The same cub from behind, matching the model's back view: the seam down the crown and back, both round ears, the cream pom-pom low and centred.
- **Scale** (generate; `identity.scale.lineup`): The bear Hatchling sitting beside the felt egg it came from, opened like petals, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline of the model in an open pose: ears clear of the crown, front paws held off the belly, the gaps at the armpits and between the legs marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the ear roots and the pom-pom root marked, and the clearance between the back paws and the belly marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing a very small knitted sweater from Mrs. Birdsong: the neck opening, the pom-pom left free, the ears outside, the fit points marked. No bud holes yet.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four small round rose-lined bear ears side by side, each embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small Hatchling faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views of the tiny rump, each with the cream pom-pom: small and round, sitting low; a pom-pom on a short upward curl; a longer pom-pom that sweeps out behind. None of them bushy.
- **Two colours** (generate; `identity.details.detail-4`): Three small front views of the same Hatchling, each felted with a different couple's two colours, leaning only about a third so each is still plainly a honey bear: sage with a lavender muzzle and ear linings; peach with butter; lavender with sage.
- **Broad paws** (generate; `identity.gesture.gesture-1`): Sitting, patting the ground with one broad paw, head down to look, seen at the distance the player usually sees it.
- **Wobbly step** (generate; `identity.gesture.gesture-2`): A slow, wobbly first step forward on all fours, head up.
- **Curled up** (generate; `identity.gesture.gesture-3`): Curled into a round ball asleep, paws over its nose, the pom-pom tucked.
- **Materials**: eight swatches, §5.

### 5. Palette

The bear's own felt, as used on the CH-30 redraw, the Moon gold, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wool | `#C99B68` | The accepted CH-30 sheet's own Honey Wool |
| Oatmeal cream | `#F1DFC4` | The accepted CH-30 sheet's own Oatmeal Cream |
| Moon gold | `#EBD6A4` | Starlight Gold from the accepted CH-29 sheet; the air-Moon crescent |
| Eye brown | `#231309` | Sampled from the accepted CH-30 eye |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The turnaround matches the accepted model's head, body and legs from all four sides, and the family sheet's face and felt.
- The tail is a small round pom-pom from every view; nothing bushy.
- No wing buds.
- The two ears carry two different Venus shapes on the sides given; the forehead carries the gold crescent.
- The four Moon marks and three tails are each as D-025 describes.
- The felt tints lean only about a third; every one still reads as the honey bear.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the model views are untextured clay renders for shape only; the felt, face and colours come from the game's renderer and the family sheet.
- Non-blocking: the in-game bear model has the bushy tail. Bringing it to the pom-pom is a separate model fix through the Asset Foundry; this sheet only draws it.

## Image-generation brief

A warm storybook character turnaround of a tiny, very round sitting plush bear cub of honey-tan nubbly felt with hand stitching, round rose-lined ears embroidered with little leaves in one and scallops in the other, a small gold crescent on its forehead, a cream muzzle and belly patch, broad soft paws, big dark eyes and a small round cream pom-pom tail. Front, three-quarter, side and back on parchment in soft light. Then close studies: four ear embroideries, four faces with different small markings, three pom-pom tails, the same cub felted in three gentle colour pairs, a paw pat, a wobbly step, curled asleep, and beside its opened felt egg. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The family sheet is preserved. No game change.

## Review record

Founder accepted the [Bear Hatchling turnaround](../../companions/CH-05-hatchling-turnaround-r01.png) on December 21, 2026 Pacific after independent visual review. The wingless cub retains leaf and scallop embroidery, the gold crescent and the short cream pom-pom. All four Moon and three Mars studies read distinctly. Color and clearance studies are illustrative, not production materials or fit validation. The family art and in-game model are unchanged.
