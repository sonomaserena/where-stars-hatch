# CH-29 — Bunny Bloom, "The Dandelion Fairy" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-29-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-06-growth-lineup` and the expressions are `CH-29-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-29-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-29-bunny-bloom.png` (SHA-256 `809902c9…697230`), accepted as the bunny Bloom's look on December 8 ([D-028](../../../design/playable-slice-decisions.md)). That sheet stays as it is. This is a redraw of the same bunny that keeps its look and corrects where it disagrees with the game's genetics, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ). It continues the [CH-28 Budling redraw](CH-28-turnaround-r01.md) with the same invented couple.
- Structured brief: [CH-29-turnaround-r01.json](CH-29-turnaround-r01.json). Panel guide: [CH-29-turnaround-r01.guide.json](CH-29-turnaround-r01.guide.json).
- Source revision: `ce074b2`. Decisions D-022, D-025, D-028, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Dandelion Fairy is accepted and stays exactly as she is in face, ears, build, flower crown and felt. The wings keep their accepted shape too: two soft rounded fans on each side, edged in dandelion fluff, veined with fine gold embroidery and the three-point trine constellation glowing on each.

What changes is the inheritance. In the old sheet both wings are the same lavender-to-pink, both ears carry the same vine embroidery, the Moon is drawn as "a subtle chest tuft" (not a Moon mark in the game) and there is one tail. In the game one wing is each person's colour, each ear carries that person's Venus shape and echoes it at the wing's edge, the Moon leaves one of four marks, and Mars gives three tails. The swatch called Petal Pink on the old sheet is printed with a broken colour code; this sheet gives it a real one.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-29-bunny-bloom.png` (`809902c9…697230`), accepted: the look to keep.
- `concept-art/companions/CH-28-bunny-budling.png` (`e3df8b9d…24e6a9`) and the approved [CH-28 redraw plan](CH-28-turnaround-r01.md): the stage it grows from and the invented couple.
- [design/game-design.md](../../../design/game-design.md) §4 *What the charts change* and §5 *Growth silhouettes* and *The Bloom*; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Pearl-cream plush felt with hand stitching down the centre seam. Height 1.5× the Hatchling, head about 42% of its height. Large dark oval eyes, tiny pink nose, small w-shaped mouth, soft blush. Long flowing ears, longer and fuller than the Budling's, hanging past the shoulders, lined in pink. Cloudlike cheek fluff. A ruff of soft fluff and little cream flowers at the chest. A crown of small cream flowers and sage leaves between the ears. A rounded sitting body with a plump belly and short, soft paws. A fluffy pom-pom tail. Two wings rising from beneath the shoulders, each a pair of rounded fans, the edges soft dandelion fluff and slightly translucent, fine gold veins radiating from the root, a three-point constellation of glowing stars joined by thread on each. Wingspan about 170% of body length.

### 3. What the genetics put on it

The same invented couple as the CH-28 redraw, so the two sheets read as one creature growing up.

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own pearl and pink, untinted, as the base |
| Wings | One wing per person, in that person's element colour | Left wing peach, right wing lavender, each fading to cream at the fluff edge |
| Wing pattern | The strongest contact paints both wings: conjunction half a spot on each, sextile paired stars joined by thread, square interlocking rounded diamonds, trine three points in a triangle, opposition mirrored crescents | Trine, as accepted: one glowing three-point constellation on each wing |
| Ear ornaments | Each person's Venus shape in the ear on their side, echoed at that wing's edge | Left ear and left wing's edge: tapered teardrops (fire Venus). Right ear and right wing's edge: soft scallops (air Venus) |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Both Moons fire: deeper rosy cheeks. The chest ruff stays as anatomy, not a mark |
| Tail | Mars: short, curled up or a long sweep | Short: the round pom-pom |

After dark the Bloom glows softly; the wing shapes and patterns still read with the glow turned down.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the Bloom exactly as §2, sitting with wings open, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bunny Bloom sitting, facing straight on, wings open behind it, as §2 with the couple of §3: left wing peach and right wing lavender, each with its glowing three-point constellation; left ear embroidered with tapered teardrops and the same teardrops stitched along the left wing's edge; right ear and right wing edge with soft scallops; flower crown, chest ruff, cloudlike cheeks, rosy cheeks.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same Bloom turned three-quarters to its left, the peach wing in front, its teardrop edge and constellation clear, the pom-pom tail showing.
- **Side** (generate; `identity.turnaround.side`): The same Bloom in profile facing right, wings half raised so the root under the shoulder shows, the long ear hanging past the shoulder, the pom-pom tail.
- **Back** (generate; `identity.turnaround.back`): The same Bloom from behind, wings fully open: peach on its left, lavender on its right, both constellations, both edge ornaments, the centre seam, the pom-pom tail low.
- **Scale** (generate; `identity.scale.lineup`): The bunny Budling and the bunny Bloom sitting side by side on one floor line, the Bloom 1.5× the Hatchling's height against the Budling's 1.25×, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: wings fully spread at about 170% of body length, ears lifted clear of the cheeks and the wing roots, paws away from the belly, each gap marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the wing root under the shoulder marked as the attachment, the folded-wing envelope over the back, and the clearance between wings, ears, crown and tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted scarf: worn low enough to clear the wing roots and the chest ruff, the ears outside it, the fit points marked.
- **Wings** (generate; `identity.details.detail-1`): The two wings flat and open, close up: the left peach and the right lavender, each fading to cream fluff at the edge, fine gold veins, a glowing three-point constellation joined by thread, teardrops stitched along the left edge and scallops along the right.
- **Five patterns** (generate; `identity.details.detail-2`): Five small pairs of the same cream wings side by side, each with one pattern: half a spot on each wing that meets when folded, paired stars joined by thread, interlocking rounded diamonds, three points in a triangle, mirrored crescents facing each other.
- **Ears and marks** (generate; `identity.details.detail-3`): Top row, four inner ears each embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves. Bottom row, four small Bloom faces under the flower crown: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown between the flowers, a small gold crescent on the forehead below the crown.
- **Mars tails** (generate; `identity.details.detail-4`): Three back views of the rump under the wing tips: a short round pom-pom; a pom-pom carried on a short upward curl; a longer plumed pom-pom that sweeps out and down.
- **First flight** (generate; `identity.gesture.gesture-1`): The Bloom lifting off a meadow, wings beating, ears streaming back, paws tucked, laughing, seen at the distance the player usually sees it.
- **Wing-folded sleep** (generate; `identity.gesture.gesture-2`): Asleep curled on the grass, the two wings folded over it like a blanket, peach over lavender.
- **Dandelion landing** (generate; `identity.gesture.gesture-3`): Just landed among dandelions, wings settling, a single fluffy seed shed from a wing edge drifting away beside it.
- **Materials**: eight swatches, §5.

### 5. Palette

The Bloom's own felt and gold from the accepted sheet, the pink given a real value, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Pearl cream | `#F3E5D1` | The accepted CH-29 sheet's own Pearl Cream |
| Petal pink | `#EFB2A1` | Sampled from the accepted CH-29 Petal Pink swatch, replacing its broken printed code |
| Starlight gold | `#EBD6A4` | The accepted CH-29 sheet's own Starlight Gold; veins and constellation |
| Eye brown | `#634022` | Sampled from the accepted CH-29 eye |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-29 Bloom: face, ears, crown, ruff, build, felt and wing shape.
- The two wings are two different element colours, one per person.
- The two ears carry two different Venus shapes, and each is echoed along its own wing's edge.
- The five patterns and four Moon marks are each as the design describes; the chest ruff is not presented as a mark.
- The tail is a pom-pom in all three Mars forms; the turnaround shows the short one.
- No text, glyphs or invalid colour codes in the art.
- Review once, then file.

## Open items

- Non-blocking: the design text calls the bunny wings "feathery rounded fans". The accepted sheet's paired fans with dandelion-fluff edges are kept as that reading; the wing silhouette must still identify the bunny in shadow.
- Non-blocking: the felt tint and the after-dark glow strength are set in the game's renderer.
- Non-blocking: real heights and wingspan are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush bunny fairy of pearl-cream felt with hand stitching, long flowing pink-lined ears, big dark eyes, rosy cheeks, cloudlike cheek fluff, a fluffy chest ruff with little cream flowers, a crown of cream flowers and sage leaves, a round pom-pom tail, and two soft rounded wings edged in dandelion fluff with fine gold veins and a glowing three-star constellation, the left wing peach and the right wing lavender. Front, three-quarter, side and back on parchment in soft light. Then close studies: the open wings, five wing patterns, ear embroideries and face markings, three tail shapes, a first flight, sleeping under folded wings, landing among dandelions with one seed drifting off. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-29 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted the Dandelion Fairy r01 as concept art. Momo and Selvedge verified the floral crown and ruff, blush, low pom, asymmetric wing edges and linked three-point constellations in the main views. Follow the main views and rear wing detail for handedness, not the small Budling lineup and landing thumbnails, where peach and lavender placement drifts. The scale and clearance studies do not validate fit, geometry or runtime behavior. The older accepted sheet and the game are unchanged.
