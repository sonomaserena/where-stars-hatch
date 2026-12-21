# CH-07 — Axolotl Hatchling | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-07-hatchling-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-07-growth-lineup` and the expressions are `CH-07-hatchling-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-07-hatchling-turnaround-r01.png`.
- Previous revision: none for this assignment. Until now it pointed at the founder-supplied family sheet `concept-art/companions/CH-07-axolotl-family.png` (SHA-256 `6a591540…d31dbd`), whose top row is the Hatchling turnaround. That sheet stays as it is.
- Structured brief: [CH-07-hatchling-turnaround-r01.json](CH-07-hatchling-turnaround-r01.json). Panel guide: [CH-07-hatchling-turnaround-r01.guide.json](CH-07-hatchling-turnaround-r01.guide.json).
- Source revision: `669dfff`. Decisions D-016, D-022, D-024, D-025, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The axolotl Hatchling is the pond line's first stage. It exists as the top row of the founder's family sheet and as the sculpted model in the game, made from crops of that sheet and accepted by the founder ([assets/hatchlings](../../../assets/hatchlings/README.md)). The model is what players see, and this sheet draws the axolotl to match it.

The genetics use the same invented couple as the [CH-32 Budling](CH-32-turnaround-r01.md) and [CH-33 Bloom](CH-33-turnaround-r01.md) redraws, on the same sides, so the three stages read as one creature. Like those redraws, it carries no forehead star: the Moon mark here is water freckles. A Hatchling has no wing buds yet.

The shape reference is the clay render of the accepted model from four sides, made by Claude Code on 2026-12-21: `concept-art/companions/model-views/CH-07-hatchling-model-views.png` (SHA-256 `74d3d1a5…7a870f`), from `assets/hatchlings/hatchling-axolotl.glb` (`806e15ff…1d9662`), Blender 4 Cycles, untextured, orthographic.

Sources, inspected by Claude Code on 2026-12-21:

- The model views above, and `concept-art/companions/CH-07-axolotl-family.png` (`6a591540…d31dbd`), accepted.
- `concept-art/companions/CH-32-axolotl-budling.png` (`099e4139…6dd6e6e8`) and the CH-32 redraw plan: the stage it grows into and the couple.
- [design/game-design.md](../../../design/game-design.md) §4–§5; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

The model's shape: a tiny axolotl sitting upright, its big round head wider than its body, a broad low smiling face, three feathery gill frills fanned on each side of the head, a small round body, short stubby legs with rounded mitten feet, and a soft tail fin trailing behind along the ground. Stitched seams down the centre of the face, over the crown and down the back. From the family sheet: soft rose velvety felt, a pale pearl-cream underside, frills in deeper rose with embroidered veins, large dark oval eyes and soft blush. It is plush throughout: no scales, nothing wet or rubbery.

### 3. What the genetics put on it

The same invented couple as CH-32 and CH-33, on the same sides:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person's strongest element, about a third of the way: the first into the main felt, the second into the underside and frills | The family's own rose and pearl, untinted, as the base. The tint is shown in the details |
| Frill ornaments | Each person's Venus shape, visible from hatching, in the frills on their side | Frills on its left edged in tiny flowing waves (water Venus). On its right, tiny soft scallops (air Venus). Small, embroidered along the frill edges |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Water Moon: a few lavender freckles across the top of each cheek |
| Tail | Mars: short, curled up or a long sweep | A long sweep: the fin trails low behind, as the model already has it |

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text, and show the axolotl exactly as §2, sitting, on parchment, in soft neutral light, its shape matching the model views. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The axolotl Hatchling sitting, facing straight on, as §2 with the couple of §3, its shape matching the model's front view: three frills fanned on each side, the ones on its left edged in tiny waves and the ones on its right in tiny scallops, lavender freckles across the cheeks, stubby legs together.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same axolotl turned three-quarters to its right so its left side faces us, matching the model's three-quarter view: the wave-edged frills, the round body, the fin trailing behind.
- **Side** (generate; `identity.turnaround.side`): The same axolotl in profile facing right, matching the model's side view: the frills, the broad smile, the stubby legs and the long fin sweeping low behind.
- **Back** (generate; `identity.turnaround.back`): The same axolotl from behind, matching the model's back view: the seam down the crown and back, both fans of frills, the fin root low and centred.
- **Scale** (generate; `identity.scale.lineup`): The axolotl Hatchling sitting beside the felt egg it came from, opened like petals, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline of the model in an open pose: the frills spread apart, legs held off the belly, the gaps between frills and at the leg roots marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the frill roots and the fin root marked, and the clearance between the frills and the cheek marked for when they fold back.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing a very small knitted sweater from Mrs. Birdsong: the neck opening wide enough to leave the frills free, the fin free, the fit points marked. No bud holes yet.
- **Frill ornaments** (generate; `identity.details.detail-1`): Four small fans of three rose frills side by side, each edged with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small Hatchling faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three side views of the tiny rump and fin: a short rounded fin; a fin that curls up at the tip; a long fin sweeping low behind.
- **Two colours** (generate; `identity.details.detail-4`): Three small front views of the same Hatchling, each felted with a different couple's two colours, leaning only about a third so each is still plainly a rose axolotl: sage with a lavender underside and frills; peach with butter; lavender with sage.
- **Happy wiggle** (generate; `identity.gesture.gesture-1`): Sitting, wiggling with its eyes closed in a big smile, frills fluttering, seen at the distance the player usually sees it.
- **Splash hop** (generate; `identity.gesture.gesture-2`): A small hop out of a shallow puddle, a few felt droplets around it, frills swept back.
- **Curled up** (generate; `identity.gesture.gesture-3`): Curled asleep around its own tail fin, frills folded soft against its head.
- **Materials**: eight swatches, §5.

### 5. Palette

The axolotl's own felt, as used on the CH-32 redraw, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Marshmallow pink | `#F5D7DF` | The accepted CH-32 sheet's own |
| Lotus rose | `#E7ABC7` | The accepted CH-32 sheet's own |
| Pearl cream | `#FFF2EB` | The accepted CH-32 sheet's own |
| Petal blush | `#E99AB4` | The accepted CH-32 sheet's own |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The turnaround matches the accepted model's shape from all four sides, and the family sheet's face and felt.
- Plush throughout: no scales, claws or wet look; no forehead star; no wing buds.
- The two sides' frills carry two different Venus shapes on the sides given; the cheeks carry lavender freckles.
- The four Moon marks and three tails are each as D-025 describes.
- The felt tints lean only about a third; every one still reads as the rose axolotl.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the model views are untextured clay renders for shape only; the felt, face and colours come from the game's renderer and the family sheet.

## Image-generation brief

A warm storybook character turnaround of a tiny sitting plush axolotl of soft rose velvety felt with hand stitching, a big round head and broad smile, three feathery rose gill frills on each side edged with tiny waves on one side and tiny scallops on the other, a few lavender freckles across its cheeks, a pearl-cream underside, stubby legs and a long soft tail fin trailing low behind. Front, three-quarter, side and back on parchment in soft light. Then close studies: four frill embroideries, four faces with different small markings, three fin shapes, the same axolotl felted in three gentle colour pairs, a happy wiggle, a little splash hop, curled asleep around its tail, and beside its opened felt egg. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The family sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted the reviewed Axolotl Hatchling turnaround r01 as concept art. Momo and Selvedge checked the exact final PNG: six gill frills, sided wave and scallop embroidery, lavender cheek freckles, wingless silhouette and low trailing fin. Small study motifs and swatches are illustrative; exact embroidery, fit, color matching and gameplay are not validated. The original family sheet is unchanged.
