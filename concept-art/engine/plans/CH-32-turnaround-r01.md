# CH-32 — Axolotl Budling, "The Pond Blossom" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-32-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-07-growth-lineup` and the expressions are `CH-32-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-32-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-32-axolotl-budling.png` (SHA-256 `099e4139…d6e6e8`), accepted as the axolotl Budling's look on December 11 ([D-046](../../../design/decisions.md#d-046--accepted-companion-growth-stage-art-and-production-backlog-terminology)), under the aquatic direction of [D-029](../../../design/playable-slice-decisions.md). That sheet stays as it is. This redraw keeps its look and corrects where it disagrees with the game's genetics, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ).
- Structured brief: [CH-32-turnaround-r01.json](CH-32-turnaround-r01.json). Panel guide: [CH-32-turnaround-r01.guide.json](CH-32-turnaround-r01.guide.json).
- Source revision: `d35dd6c`. Decisions D-022, D-025, D-029, D-046, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Pond Blossom is accepted: a plump rose teardrop of velvety plush with petal-layered gills, webbed paws, a broad scalloped tail fin and two folded water-lily buds. Its face, body, gills, paws and fin all stay.

Four things on the old sheet disagree with the game. One bud is "Moonwater Teal", which is not one of the four element colours, so no player's axolotl could ever have it. Both buds carry diamonds, the square's motif, while the sheet's own couple is an opposition and its Bloom has mirrored crescents. The gold star on the forehead is not a Moon mark in the game; the four Moon marks are rosier cheeks, freckles, crown spots and a gold crescent. And one fin is drawn where Mars gives three. This sheet fixes all four and keeps the rest.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-32-axolotl-budling.png` (`099e4139…d6e6e8`), accepted: the look to keep.
- `concept-art/companions/CH-07-axolotl-family.png` (`6a591540…d31dbd`) and `CH-33-axolotl-bloom.png` (`fb730b9e…8659e5`), accepted: the Hatchling and the Bloom.
- [design/game-design.md](../../../design/game-design.md) §4, §5 *Axolotl aquatic evolution*; [D-025](../../../design/playable-slice-decisions.md) and [D-029](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Soft rose velvety short-pile plush with a pale pearl-cream underside and visible hand stitching down the back. Nose-to-rump length about 135% of the Hatchling's. A broad, low-set smiling face with large dark oval eyes, soft cheeks and blush. A full rounded teardrop torso with a soft belly. Four developed webbed mitten paws with rounded toes and embroidered pads. Three gill branches on each side, each grown into a soft layered flower-petal frill in deeper rose with embroidered veins, framing the face. A broad, flowing, layered scalloped tail fin with embroidered edges. Two compact folded water-lily wing buds on the upper back. Pale pearly speckles across the back as family shading. No scales, no wet or rubbery look.

### 3. What the genetics put on it

The old sheet's couple, with its impossible teal replaced:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own rose and pearl, untinted, as the base |
| Wing buds | One per person, in that person's element colour | Bud on its left sage (an earth person, replacing the teal), bud on its right lavender (a water person), matching the Bloom sheet's stated anatomical sides |
| Bud pattern | The buds hint at the strongest contact the Bloom will wear, or stay plain | Opposition: each bud plain pearlescent felt with one faint embroidered crescent, the two crescents facing each other across the back. No diamonds |
| Frill ornaments | Each person's Venus shape along the frill edges on their side | Left frills edged in flowing waves (water Venus), right frills in soft scallops (air Venus) |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Water Moon: lavender freckles across the top of each cheek. The forehead star is removed |
| Tail fin | Mars: short, curled up or a long sweep; the fin is family anatomy | Long sweep, the accepted flowing fin (a push contact) |

Family shading, the pearly speckles on the back, stays separate from the Moon mark.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the axolotl exactly as §2, sitting, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The axolotl Budling sitting, facing straight on, as §2 with the couple of §3: no forehead star, lavender freckles across the top of each cheek, the frills on its left edged in waves and on its right in scallops, the two water-lily buds just showing over the shoulders, sage on its left and lavender on its right.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same axolotl turned three-quarters to its right so its left side faces us: the wave-edged frills, the sage bud with its faint crescent, the long sweeping tail fin curving round.
- **Side** (generate; `identity.turnaround.side`): The same axolotl in profile facing right: the teardrop body, the webbed paws, the bud on the upper back, the tail fin sweeping long behind.
- **Back** (generate; `identity.turnaround.back`): The same axolotl from behind: the stitched back seam, the pearly speckles, the frills fanning on both sides, the two buds side by side (sage on its left, lavender on its right) each with one faint crescent facing the other, the tail fin spread wide.
- **Scale** (generate; `identity.scale.lineup`): The axolotl Hatchling and the axolotl Budling side by side on one floor line, the Budling about 135% of the Hatchling nose to rump and visibly fuller, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: the three frills on each side fanned out clear of the cheeks and shoulders, front paws held away from the belly, each gap marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the bud bases on the upper back marked as attachment points, the tail fin's root, and the clearance between the buds, the frills and the fin marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted sweater: a wide neck that clears the frills, two holes for the buds, the tail fin left free, the fit points marked.
- **Frill ornaments** (generate; `identity.details.detail-1`): Four single rose petal-frills side by side, each edged in one Venus shape in embroidery: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves. Then one head from the front with waves on its left frills and scallops on its right.
- **Moon marks** (generate; `identity.details.detail-2`): Four small axolotl faces from the front, the same face each time, framed by the frills: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars fins** (generate; `identity.details.detail-3`): Three side views of the rump, each with the broad scalloped fin: short and rounded, held close; carried in an upward curl; long and sweeping out behind.
- **Wing buds** (generate; `identity.details.detail-4`): The two folded water-lily buds close up from behind, pearlescent felt, one lavender and one sage, each with one faint crescent facing the other. Then the same pair plain in peach and butter yellow, to show they take each person's colour and can stay unmarked.
- **Pond paddle** (generate; `identity.gesture.gesture-1`): Paddling at the surface of the pond among lily pads, frills fanned, paws working, little bubbles, seen at the distance the player usually sees it.
- **Blossom rest** (generate; `identity.gesture.gesture-2`): Asleep on a lily pad, curled round with the long fin wrapped over its paws, frills folded soft.
- **Playful pop** (generate; `identity.gesture.gesture-3`): Sitting up, frills fanned wide and trembling with delight, the buds twitching.
- **Materials**: eight swatches, §5.

### 5. Palette

The axolotl's own colours from the accepted sheet, without the teal, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Marshmallow pink | `#F5D7DF` | The accepted CH-32 sheet's own; body plush |
| Lotus rose | `#E7ABC7` | The accepted CH-32 sheet's own; frills and fin |
| Pearl cream | `#FFF2EB` | The accepted CH-32 sheet's own; underside |
| Petal blush | `#E99AB4` | The accepted CH-32 sheet's own; cheeks and pads |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth`; replaces Moonwater Teal |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-32 Pond Blossom: face, body, gills, paws, fin and plush.
- No teal anywhere. The buds are two element colours, one per person.
- No diamonds on the buds; a faint facing crescent on each, or plain.
- No forehead star. The Moon mark is one of the four, here lavender freckles.
- Each side's frills carry that person's Venus shape, and the two differ.
- The fin is shown in all three Mars forms; the turnaround shows the long sweep.
- No scales, no wet or rubbery finish, no text or glyphs.
- Review once, then file.

## Open items

- Non-blocking: the felt tint and the freckles' exact colour are set in the game's renderer.
- Non-blocking: lengths are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush axolotl of soft rose velvety felt with a pearl-cream belly, a broad smiling face, big dark eyes, lavender freckles across the top of its cheeks, three layered flower-petal frills on each side of its head edged in embroidered waves on one side and scallops on the other, four webbed paws, a long broad scalloped tail fin, and two folded water-lily buds on its back, one lavender and one sage, each with a faint crescent facing the other. Front, three-quarter, side and back on parchment in soft light. Then close studies: four frill embroideries, four faces with different small markings, three fin shapes, the buds, paddling among lily pads, asleep on a lily pad, frills fanned with delight. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-32 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted The Pond Blossom r01 as concept art. Momo and Selvedge verified the rose felt, sided gill embroidery, lavender freckles, closed sage and lavender water-lily buds with opposing crescents, and the continuous scalloped tail. The rear study renders the crescents slightly bolder than the brief. The scale and clearance studies are illustrative and do not validate fit or gameplay. The earlier accepted sheet and the game are unchanged.
