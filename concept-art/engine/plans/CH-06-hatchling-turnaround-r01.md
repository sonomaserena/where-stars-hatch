# CH-06 — Bunny Hatchling | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-06-hatchling-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-06-growth-lineup` and the expressions are `CH-06-hatchling-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-06-hatchling-turnaround-r01.png`.
- Previous revision: none for this assignment. Until now it pointed at the founder-supplied family sheet `concept-art/companions/CH-06-bunny-family.png` (SHA-256 `7bed4dea…b8ef7d`), whose top row is the Hatchling turnaround. That sheet stays as it is.
- Structured brief: [CH-06-hatchling-turnaround-r01.json](CH-06-hatchling-turnaround-r01.json). Panel guide: [CH-06-hatchling-turnaround-r01.guide.json](CH-06-hatchling-turnaround-r01.guide.json).
- Source revision: `8ef4054`. Decisions D-016, D-022, D-024, D-025, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The bunny Hatchling is the first creature most players will meet: the one that comes out of the felt egg. It already exists twice. Once as the top row of the founder's family sheet, drawn on December 4. And once as the sculpted model in the game, made from crops of that same sheet and accepted by the founder on iPhone on November 28 ([assets/hatchlings](../../../assets/hatchlings/README.md)). The model is the shape players actually see. This sheet draws the bunny to match it.

The family sheet was made before the genetics were settled, so it shows none of them. A Hatchling already wears its couple: the felt leans toward each person's colour, each ear carries its person's Venus ornament from the moment it hatches, the Moon leaves a mark and Mars sets the tail. This sheet adds them, with the same invented couple as the [CH-28 Budling](CH-28-turnaround-r01.md) and [CH-29 Bloom](CH-29-turnaround-r01.md) redraws, so the three stages read as one creature. A Hatchling has no wing buds yet.

To give the artist the model's true shape, Claude Code rendered the accepted model from four sides in plain clay: `concept-art/companions/model-views/CH-06-hatchling-model-views.png` (SHA-256 `b479010c…497aaa`), from `assets/hatchlings/hatchling-bunny.glb` (`808dada7…fd39da`), Blender 4 Cycles, untextured, orthographic, rendered 2026-12-21.

Sources, inspected by Claude Code on 2026-12-21:

- The model views above, and `concept-art/companions/CH-06-bunny-family.png` (`7bed4dea…b8ef7d`), accepted.
- `concept-art/companions/CH-28-bunny-budling.png` (`e3df8b9d…24e6a9`) and the CH-28 redraw plan: the stage it grows into and the couple.
- [design/game-design.md](../../../design/game-design.md) §4; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

The model's shape: a compact, plump sitting bunny, the head nearly as wide as the body and very round, very full cheeks, tiny front paws together, round back feet, upright ears (not yet floppy) set close and tall, a small round pom-pom tail. Stitched seams down the centre of the face, over the crown and down the back, and along the ear rims. From the family sheet: pearl-white felt, pink ear linings and blush, large dark oval eyes, a tiny pink nose, a small w-shaped mouth.

### 3. What the genetics put on it

The same invented couple as CH-28 and CH-29:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person's strongest element, about a third of the way: the first into the main felt, the second into belly, inner ears and muzzle | The family's own pearl and pink, untinted, as the base. The tint is shown in the details |
| Ear ornaments | Each person's Venus shape, visible from hatching, in the ear on their side | Left ear: a small fan of tapered teardrops (fire Venus). Right ear: a short run of soft scallops (air Venus). Small, embroidered on the pink lining |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Both Moons fire: deeper, rosier cheeks |
| Tail | Mars: short, curled up or a long sweep | Short: the round pom-pom |

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 7; the growth page hidden. Art panels are generated, carry no text, and show the bunny exactly as §2, sitting, on parchment, in soft neutral light, its shape matching the model views. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bunny Hatchling sitting, facing straight on, as §2 with the couple of §3, its shape matching the model's front view: upright ears, the left lined with tiny embroidered teardrops and the right with tiny scallops, very full rosy cheeks, tiny paws together.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same bunny turned three-quarters to its right so its left side faces us, matching the model's three-quarter view: the teardrop ear, the round body, the pom-pom tail just showing.
- **Side** (generate; `identity.turnaround.side`): The same bunny in profile facing right, matching the model's side view: the tall ear, the round cheek, the tiny front paw, the back foot and the pom-pom tail.
- **Back** (generate; `identity.turnaround.back`): The same bunny from behind, matching the model's back view: the seam down the crown and back, both ears, the round pom-pom tail low.
- **Scale** (generate; `identity.scale.lineup`): The bunny Hatchling sitting beside the felt egg it came from, opened like petals, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline of the model in an open pose: ears apart, front paws held off the belly, the gaps at the ear roots and armpits marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the ears' roots and the tail root marked, and the clearance between the ears and the back marked for the moment they lie flat.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing a very small knitted sweater from Mrs. Birdsong: the neck opening, the tail left free, the ears outside, the fit points marked. No bud holes yet.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four small upright pink-lined ears side by side, each embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small Hatchling faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views of the tiny rump, each with a pom-pom: short and round; a pom-pom on a short upward curl; a longer plumed pom-pom that sweeps out.
- **Two colours** (generate; `identity.details.detail-4`): Three small front views of the same Hatchling, each felted with a different couple's two colours, leaning only about a third so each is still plainly a pearl bunny: peach with a lavender belly and ear linings; sage with butter; lavender with peach.
- **Ear twitch** (generate; `identity.gesture.gesture-1`): Sitting, one ear twitching, eyes wide, seen at the distance the player usually sees it.
- **Tiny hop** (generate; `identity.gesture.gesture-2`): A small, slightly stumbling hop, ears flopping back, paws tucked.
- **Curled up** (generate; `identity.gesture.gesture-3`): Curled into a ball asleep, ears laid back along its body, the pom-pom tail tucked round.
- **Materials**: seven swatches, §5.

### 5. Palette

The bunny's own felt, as used on the CH-28 redraw, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Pearl felt | `#F8DCC2` | Sampled from the accepted CH-28 sheet, the same family felt |
| Ear pink | `#EEB39F` | Sampled from the accepted CH-28 inner ear |
| Eye brown | `#583D29` | Sampled from the accepted CH-28 eye |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The turnaround matches the accepted model's shape from all four sides, and the family sheet's face and felt.
- Ears are upright, not floppy; no wing buds.
- The two ears carry two different Venus shapes.
- The four Moon marks and three tails are each as D-025 describes.
- The felt tints lean only about a third; every one still reads as the pearl bunny.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the model views are untextured clay renders for shape only; the felt, face and colours come from the game's renderer and the family sheet.

## Image-generation brief

A warm storybook character turnaround of a tiny, very round sitting plush bunny of pearl-white felt with hand stitching down its face and back, tall upright pink-lined ears with tiny embroidered teardrops in one and scallops in the other, very full rosy cheeks, big dark eyes, a tiny pink nose, tiny paws held together and a small round pom-pom tail. Front, three-quarter, side and back on parchment in soft light. Then close studies: four ear embroideries, four faces with different small markings, three tail shapes, the same bunny felted in three gentle colour pairs, an ear twitch, a tiny hop, curled up asleep, and beside its opened felt egg. No text.

## Handoff

Saved with its brief, guide and the model views, approved and pushed; Momo picks it up from the repository. The family sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted the reviewed Bunny Hatchling turnaround r01 as concept art. Momo and Selvedge visually checked the exact final PNG: four wingless views, sided ear embroidery, separate Moon marks, three Mars tails and legible two-color examples. The swatches and clearance sketches are illustrative; no color calibration, garment fit, or game behavior was validated. The original family sheet is unchanged.
