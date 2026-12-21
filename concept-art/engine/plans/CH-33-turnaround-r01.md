# CH-33 — Axolotl Bloom, "The Moonveil Dragon" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-33-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-07-growth-lineup` and the expressions are `CH-33-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-33-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-33-axolotl-bloom.png` (SHA-256 `fb730b9e…8659e5`), accepted as the axolotl Bloom's look on December 11 ([D-046](../../../design/decisions.md#d-046--accepted-companion-growth-stage-art-and-production-backlog-terminology)), under the aquatic direction of [D-029](../../../design/playable-slice-decisions.md). That sheet stays as it is. This redraw keeps its look and corrects where it disagrees with the game's genetics and with D-029, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ). It continues the [CH-32 Budling redraw](CH-32-turnaround-r01.md) with the same couple.
- Structured brief: [CH-33-turnaround-r01.json](CH-33-turnaround-r01.json). Panel guide: [CH-33-turnaround-r01.guide.json](CH-33-turnaround-r01.guide.json).
- Source revision: `c2e97d6`. Decisions D-022, D-025, D-029, D-046, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Moonveil Dragon is the axolotl grown into a small celestial water-dragon: longer, deeper and gently curved, with a halo of flowing petal-veil gills, two separate fin-wings on the upper back and a long silken tail veil. It stays that creature, with its broad smiling face and its mirrored crescents.

The old sheet drifts from D-029 and the genetics in five places. The left fin-wing is "Moonwater Teal", which no player can have. The forehead carries a star, which is not a Moon mark. The paws have small pointed gold claws, and D-029 says no claws. The belly is drawn in bands and the back in a row of beads, which read as scales, and D-029 says no scales. And the fin-wings end in pointed, bat-like tips, where D-029 asks for broad, rounded, flowing fins with subtle scalloping. This sheet softens and corrects each of those, keeps everything else, and draws the three Mars tails.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-33-axolotl-bloom.png` (`fb730b9e…8659e5`), accepted: the look to keep.
- `concept-art/companions/CH-32-axolotl-budling.png` (`099e4139…d6e6e8`) and the approved [CH-32 redraw plan](CH-32-turnaround-r01.md): the stage it grows from and the couple.
- [design/game-design.md](../../../design/game-design.md) §4, §5 *Axolotl aquatic evolution* and *The Bloom*; [D-025](../../../design/playable-slice-decisions.md) and [D-029](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Soft rose velvety plush with pearlescent accents and rich embroidery. Nose-to-rump length about 165% of the Hatchling's. The broad, low-set smiling face, large dark oval eyes, soft cheeks and blush; no long snout, no horns. A longer, deeper, gently curved body with a raised soft chest and fuller haunches. Four substantial rounded webbed paws. Six gill branches grown into an extravagant halo of layered, flowing, translucent petal-veils in rose and lotus pink with gold-embroidered edges, rooted at the sides of the head. A low, soft, rounded dorsal fin flowing back into a long, multilayered, silk-like tail veil with embroidered scalloped edges. Two separate fin-wings on the upper back, distinct from the gill veils. Pearly speckles on the back as family shading.

### 3. What changes

| Trait | On the old sheet | On the turnaround |
| --- | --- | --- |
| Fin-wing colours | Left Moonwater Teal, right Orchid Lavender | Left **sage** (an earth person), right lavender (a water person), as the Budling's buds |
| Fin-wing shape | Pointed bat-like tips with spines | Broad, rounded, flowing fins: layered pearl-organza membranes, soft undulating scalloped edges, embroidered radial threads from the root. The same size and placement |
| Wing pattern | Opposition: mirrored crescents | Kept: one gold crescent on each wing, the two facing each other, with a few small stars |
| Wing edges | The same gold scallop on both | Each echoes the Venus on its side: the left wing's edge in flowing waves, the right in soft scallops, matching the gill veils on that side |
| Moon mark | A gold forehead star | Water Moon: **lavender freckles** across the top of each cheek. No star |
| Paws | Small pointed gold claws | Rounded webbed toes with soft embroidered pads. **No claws** |
| Underside and back | Banded belly, beaded ridge | A smooth pearl-cream velvety belly with soft quilted stitching; the low rounded dorsal fin in place of the beads. **Nothing that reads as scales** |
| Tail | One long flowing veil | Kept as the long sweep (a push Mars contact); short and curled forms drawn alongside |

After dark the Bloom glows softly through pearl sheen and rim light; the wings' shape and pattern still read with the glow turned down.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the axolotl exactly as §2 with §3's changes, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The Moonveil Dragon sitting up, facing straight on, as §2 with §3: no forehead star, lavender freckles across the top of each cheek, the gill veils on its left edged in waves and on its right in scallops, a smooth pearl-cream belly with soft quilted stitching, rounded webbed paws with no claws, the two rounded fin-wings spread behind its shoulders, sage on its left and lavender on its right, each with a gold crescent facing the other.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same creature turned three-quarters to its right so its left side faces us: the sage fin-wing with its wave edge and crescent, the curved body, the low dorsal fin and the long tail veil sweeping round.
- **Side** (generate; `identity.turnaround.side`): The same creature in profile facing right, standing on all four paws: the long curved body, raised chest, fuller haunches, the dorsal fin running into the long tail veil, the fin-wing on the upper back clearly separate from the gill veils.
- **Back** (generate; `identity.turnaround.back`): The same creature from behind: both fin-wings spread, sage on its left and lavender on its right, the two crescents facing each other across the back, the soft dorsal fin, the tail veil fanned wide.
- **Scale** (generate; `identity.scale.lineup`): The axolotl Budling and the Moonveil Dragon side by side on one floor line, the Bloom about 165% of the Hatchling nose to rump against the Budling's 135%, plainly longer and deeper, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: the gill veils fanned clear of the fin-wings, the fin-wings spread, front paws away from the chest, each gap marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the fin-wing roots on the upper back marked as the attachment, kept apart from the gill roots at the head; the folded-wing envelope over the back; the clearance between wings, veils, dorsal fin and tail veil marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted scarf, loose and low on the chest, clear of the gill roots and the fin-wing roots, with the fit points marked.
- **Fin-wings** (generate; `identity.details.detail-1`): The two fin-wings flat and open, close up: rounded, layered pearl-organza, embroidered radial threads, soft undulating scalloped edges; the left sage with a wave-stitched edge, the right lavender with a scallop-stitched edge; a gold crescent on each, facing the other.
- **Five patterns** (generate; `identity.details.detail-2`): Five small pairs of the same rounded pearl fin-wings in plain cream, each with one pattern: half a spot on each wing that meets when folded, paired stars joined by thread, interlocking rounded diamonds, three points in a triangle, mirrored crescents facing each other.
- **Veils and marks** (generate; `identity.details.detail-3`): Top row, four single gill veils each edged in one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves. Bottom row, four small Moonveil faces in their halo of veils: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-4`): Three side views of the rump with the silk tail veil: short and rounded, held close; carried in a graceful upward curl; long and sweeping out far behind.
- **Pond flight** (generate; `identity.gesture.gesture-1`): Drifting low over the pond more than flying, fin-wings spread, veils streaming, tail veil trailing on the air, seen at the distance the player usually sees it.
- **Lotus slumber** (generate; `identity.gesture.gesture-2`): Asleep curled among lotus pads, the tail veil wrapped round, the fin-wings folded over its back like a shelter.
- **The water guardian** (generate; `identity.gesture.gesture-3`): Sitting tall on a smooth stone at the water's edge, chest raised, veils fanned, wings half open, calm and watchful.
- **Materials**: eight swatches, §5.

### 5. Palette

The accepted axolotl colours without the teal, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Marshmallow pink | `#F5D7DE` | The accepted CH-33 sheet's own; body plush |
| Lotus rose | `#E7A8C7` | The accepted CH-33 sheet's own; veils and tail |
| Pearl cream | `#FFF2EB` | The accepted CH-33 sheet's own; belly |
| Opalescent silk | `#E4DDF1` | The accepted CH-33 sheet's own; the organza sheen of the fin-wings |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth`; replaces Moonwater Teal |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view is still the accepted Moonveil Dragon: face, halo of veils, curved body, chest, tail veil and plush.
- No teal; the fin-wings are sage and lavender, one per person, with facing crescents.
- The fin-wings are broad, rounded and flowing, with no pointed tips or spines.
- No claws, no scales, no banded belly, no beaded ridge.
- No forehead star; lavender freckles are the Moon mark.
- Each side's veils and wing edge carry that person's Venus shape, and the two differ.
- The tail veil is shown in all three Mars forms; the turnaround shows the long sweep.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the wingspan target (160% of nose-to-rump length) and the glow strength are checked when modelled and in the renderer.
- Non-blocking: lengths are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small plush celestial water-dragon axolotl of soft rose velvety felt with a smooth pearl-cream belly, a broad smiling face, big dark eyes, lavender freckles across the top of its cheeks, a halo of layered flowing petal-veil gills edged in embroidered waves on one side and scallops on the other, a long gently curved body with a raised chest, four rounded webbed paws without claws, a low soft dorsal fin flowing into a long silken tail veil, and two broad rounded pearl-organza fin-wings on its upper back, one sage and one lavender, each with a gold crescent facing the other. Front, three-quarter, side and back on parchment in soft light. Then close studies: the fin-wings, five wing patterns, veil embroideries and face markings, three tail shapes, drifting over a pond, asleep among lotus pads, watching from a stone. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-33 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted The Moonveil Dragon r01 as concept art. Momo and Selvedge verified the gentle rose face, lavender freckles, soft gills and rounded separate sage and lavender fin-wings, opposing crescents, and a long silk tail without scales or claws. Use the main views and brief for handedness: the perch vignette appears to swap the near wing color, and the smaller pattern examples are schematic. The scale and clearance studies are illustrative and do not validate fit or gameplay. The earlier accepted sheet and the game are unchanged.
