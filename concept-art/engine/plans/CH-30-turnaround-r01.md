# CH-30 — Bear Budling, "The Woodland Bear" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-30-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-05-growth-lineup` and the expressions are `CH-30-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-30-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-30-bear-budling.png` (SHA-256 `ee1b6fb8…bda5c3`), accepted as the bear Budling's look on December 8 ([D-028](../../../design/playable-slice-decisions.md)). That sheet stays as it is. This redraw keeps its look and corrects the two places it disagrees with the game's genetics, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ).
- Structured brief: [CH-30-turnaround-r01.json](CH-30-turnaround-r01.json). Panel guide: [CH-30-turnaround-r01.guide.json](CH-30-turnaround-r01.guide.json).
- Source revision: `72adef9`. Decisions D-022, D-025, D-028, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Woodland Bear is the most nearly right of the growth sheets. It already gives each person one wing bud in their own colour and a different Venus shape in each ear. Two things are off. Its forehead crescent is cream, where the game's air-Moon mark is gold, leaning toward that person's colour. And it shows one tail, where Mars gives three. Everything else stays, including the sheet's own example couple, so this Budling still grows into the accepted Clover Guardian.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-30-bear-budling.png` (`ee1b6fb8…bda5c3`), accepted: the look to keep.
- `concept-art/companions/CH-05-bear-family.png` (`a6848b8e…a75b53`) and `CH-31-bear-bloom.png` (`eff5930d…fe8f17`), accepted: the Hatchling and the Bloom.
- [design/game-design.md](../../../design/game-design.md) §4 and §5; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Honey-tan nubbly wool felt with hand stitching down the centre seam. Height 1.25× the Hatchling, head about 45% of it. Round ears, rounded out further than the Hatchling's, lined in rose felt. Large dark oval eyes, a cream oval muzzle with a small dark nose and a gentle smile, soft blush. A plump belly with a cream oval patch. Larger soft paws with cream pads embroidered with rose toe beans. A round cream pom-pom tail. Two folded leaf-shaped wing buds, each about 18% of body height, embroidered with a central vein, sitting side by side high on the back. The bear is the roundest family.

### 3. What the genetics put on it

The accepted sheet's example couple, kept:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own honey and cream, untinted, as the base |
| Wing buds | One per person, in that person's element colour | Bud on its right sage (an earth person), bud on its left lavender (a water person), as accepted (the sage bud is on the picture's left in the front view) |
| Ear ornaments | Each person's Venus shape in the ear on their side | Its right ear a rounded botanical sprig (earth Venus), its left ear soft scallops (air Venus), as accepted |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent leaning toward that person's colour | Air Moon: the forehead crescent, now **gold**, its glow leaning very slightly toward lavender |
| Tail | Mars: short, curled up or a long sweep | Short: the accepted round pom-pom |

The pom-pom is bear anatomy. Mars changes its shape, never replaces it.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the bear exactly as §2, sitting, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bear Budling sitting, facing straight on, as §2 with the couple of §3: a gold embroidered crescent on the forehead, a botanical sprig in its right ear (the picture's left) and soft scallops in its left, the sage bud peeking over its right shoulder and the lavender over its left.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same bear turned three-quarters to its left, so its right side faces us: the sage bud, the right ear's sprig and the pom-pom tail showing.
- **Side** (generate; `identity.turnaround.side`): The same bear in profile facing right: the round ear, the muzzle, the leaf buds on the upper back, the plump belly, the big paw and the pom-pom tail.
- **Back** (generate; `identity.turnaround.back`): The same bear from behind: the centre seam, both round ears, the two leaf buds side by side between the shoulders (sage on its right, which is the picture's right from behind, lavender on its left), the pom-pom tail low.
- **Scale** (generate; `identity.scale.lineup`): The bear Hatchling and the bear Budling sitting side by side on one floor line, the Budling 1.25× the Hatchling and visibly rounder and fuller, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: front paws held away from the belly patch, the gaps at the armpits and between the thighs and belly marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the leaf-bud bases on the upper back marked as attachment points, and the clearance between the buds, the ears and the tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted sweater, a size bigger than the Hatchling's: the neck opening, two holes for the leaf buds, the tail left free, the fit points marked.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four round rose-lined bear ears side by side, each embroidered with one Venus shape: tapered teardrops, a rounded botanical sprig, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small bear faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown between the ears, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views of the rump, each with a cream pom-pom: short and round tucked close; a pom-pom carried on a short upward curl; a longer plumed pom-pom that sweeps out and down.
- **Wing buds** (generate; `identity.details.detail-4`): The two folded leaf buds close up from behind, soft felt with an embroidered central vein, one sage and one lavender, then the same pair in peach and butter yellow to show they take each person's colour.
- **Big stretch** (generate; `identity.gesture.gesture-1`): The welcome-back stretch, seen at the distance the player usually sees it: up on its back paws, front paws reaching high, mouth open in a yawn, the leaf buds twitching.
- **Carrying something** (generate; `identity.gesture.gesture-2`): Walking with deliberate, careful steps, holding a little woven basket with an acorn in it against its belly in both paws, very proud.
- **Practising** (generate; `identity.gesture.gesture-3`): Sitting, peering over its own shoulder at the leaf buds as they part just slightly, head tilted, puzzled and pleased.
- **Materials**: eight swatches, §5.

### 5. Palette

The bear's own felt from the accepted sheet, the gold the Moon mark now needs, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wool | `#C99B68` | The accepted CH-30 sheet's own Honey Wool |
| Oatmeal cream | `#F1DFC4` | The accepted CH-30 sheet's own Oatmeal Cream; muzzle, belly, pads and tail |
| Moon gold | `#EBD6A4` | Starlight Gold from the accepted CH-29 sheet, shared by the bunny and bear lines; the air-Moon crescent |
| Eye brown | `#231309` | Sampled from the accepted CH-30 eye |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-30 bear: face, ears, muzzle, belly patch, paws, felt and leaf buds.
- The forehead crescent is gold.
- The two ears carry two different Venus shapes, and the buds two different element colours.
- The tail is a pom-pom in all three Mars forms; the turnaround shows the short one.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the felt tint and the crescent's lean toward its person's colour are set in the game's renderer.
- Non-blocking: real heights are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush bear of honey-tan nubbly wool felt with hand stitching, round rose-lined ears, big dark eyes, a cream muzzle, a cream belly patch, big soft paws with embroidered pads, a round cream pom-pom tail, a small gold crescent embroidered on its forehead, a botanical sprig in one ear and scallops in the other, and two folded leaf-shaped wing buds on its back, one sage and one lavender. Front, three-quarter, side and back on parchment in soft light. Then close studies: four ear embroideries, four faces with different small markings, three tail shapes, the leaf buds in different colours, a big stretch, carrying a little basket, peering at its buds. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-30 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted The Woodland Bear r01 as concept art. Momo and Selvedge verified the sprig/sage and scallop/lavender sidedness, gold crescent, closed buds, cream pom and supporting studies. Scale and sweater sketches illustrate design targets, not measured clearance or fit. The older accepted sheet and the game are unchanged.
