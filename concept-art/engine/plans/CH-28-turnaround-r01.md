# CH-28 — Bunny Budling | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval ("Fine.."). Drafted by Claude Code on 2026-12-21. Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-28-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-06-growth-lineup` and the expressions are `CH-28-expressions`, each its own sheet).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-28-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-28-bunny-budling.png` (SHA-256 `e3df8b9d…24e6a9`), accepted as the bunny Budling's look on December 8 ([D-028](../../../design/playable-slice-decisions.md)). That sheet stays as it is. This is a redraw of the same bunny that keeps its look and corrects the points where it disagrees with the game's genetics, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ).
- Structured brief: [CH-28-turnaround-r01.json](CH-28-turnaround-r01.json). Panel guide: [CH-28-turnaround-r01.guide.json](CH-28-turnaround-r01.guide.json).
- Source revision: `2f66667`. Decisions D-022, D-025, D-028, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The bunny Budling is already loved and already accepted. Nothing about its face, its build or its felt is to change. Everything that carries over is listed in §2, and the artist should be able to lay the new front view over the old one and see the same bunny.

What the old sheet got wrong is the inheritance. A Budling is two people's creature, and it wears them in four places: one wing bud in each person's colour, a Venus ornament in each ear shaped by that person's Venus, a Moon mark on the face, and a tail set by Mars. The old sheet drew one star-on-a-stem in both ears, which is none of the four Venus shapes and the same on both sides. It drew one tail when Mars gives three. This sheet draws the bunny once as the turnaround, with one invented couple's traits on it, and then lays out every option beside it so a modeller can build them all.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-28-bunny-budling.png` (`e3df8b9d…24e6a9`), accepted: the look to keep.
- `concept-art/companions/CH-06-bunny-family.png` (`7bed4dea…b8ef7d`) and `CH-29-bunny-bloom.png` (`809902c9…697230`), accepted: the Hatchling it grows from and the Bloom it grows into.
- [design/game-design.md](../../../design/game-design.md) §4 *What the charts change* and §5 *Growth silhouettes*, *Budling* and *The Bloom*; [D-025](../../../design/playable-slice-decisions.md) for the felt, marks and tail; the element colours in `game/src/core/hatching.js`.
- The [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ) list of rule differences.

### 2. What stays exactly as accepted

Pearl-white plush felt with visible hand stitching down the centre of the face, chest and back. A round head about 45% of its height. Large dark oval eyes set wide, a tiny pink nose, a small w-shaped mouth, soft blush on the cheeks. Long floppy ears that hang all the way down past the cheeks to the shoulders, lined in pink. A rounded sitting body with a plump belly and developed front and back paws with stitched toes. A fluffy pom-pom tail. Two closed wing buds shaped like unopened flower petals, sitting side by side high on the back between the shoulders, embroidered with fine vine lines. Height 1.25× the Hatchling.

### 3. What the genetics put on it

The traits come from the couple, never from the family. The turnaround wears one invented couple, the same one on every view:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person's strongest element, leaning about a third of the way: the first into the main felt, the second into belly, inner ears and muzzle | Shown in the family's own pearl and pink, untinted, so the modeller has the base. The tint is shown in the variants. |
| Wing buds | One per person, each in that person's element colour | Left bud peach (a fire person), right bud lavender (a water person) |
| Ear ornaments | Each person's Venus element shapes the ornament in the ear on their side: fire tapered teardrops, earth rounded botanical shapes, air soft scallops, water flowing waves | Left ear: a fan of three tapered teardrops (fire Venus). Right ear: a little run of soft scallops (air Venus). Embroidered in thread, the two plainly different. |
| Moon mark | Fire: deeper, rosier cheeks. Water: freckles across the top of each cheek. Earth: soft spots on the crown. Air: a small gold crescent on the forehead | Both Moons fire: the single mark comes through larger and deeper, so the cheeks are a little rosier than the accepted sheet's |
| Tail | Mars: no contact a short, sweet tail; an easy contact a tail that curls up; a push contact a longer tail that sweeps | Short: the accepted round pom-pom |

The pom-pom is bunny anatomy. Mars changes its shape, never replaces it.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 7; the growth page hidden. Art panels are generated, carry no text, and show the bunny exactly as §2, sitting, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bunny Budling sitting, facing straight on, as §2 with the invented couple of §3: left ear lined with three embroidered tapered teardrops, right ear with a short run of soft scallops, cheeks a little rosier, both wing buds just visible over the shoulders, left peach and right lavender.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same bunny turned three-quarters to its left, so the left ear's teardrops, the peach bud and the round pom-pom tail all show.
- **Side** (generate; `identity.turnaround.side`): The same bunny in profile facing right: the long ear hanging past the cheek to the shoulder, the two buds on the upper back, the pom-pom tail, the plump belly and the stitched paws.
- **Back** (generate; `identity.turnaround.back`): The same bunny from behind: the centre seam, both ears hanging, the two buds side by side between the shoulders (peach on its left, lavender on its right), the pom-pom tail low.
- **Scale** (generate; `identity.scale.lineup`): The bunny Hatchling and the bunny Budling sitting side by side on the same floor line, the Budling 1.25× the Hatchling, both facing three-quarters, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in a rig-friendly open pose: ears lifted clear of the cheeks and shoulders, front paws away from the belly, the gap at each ear root and armpit marked. The real pose lets the ears rest on the body; the model must still keep them separate.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the ears lifted back, the buds' bases on the upper back marked as attachment points, and the clearance between the buds, the ears and the tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted sweater: the neck opening, the two holes for the wing buds, the tail left free and the ears outside the collar, with the fit points marked.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four inner ears side by side, each lined in pink and embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves. Then one bunny head from the front with two different ears, to show they differ by side.
- **Moon marks** (generate; `identity.details.detail-2`): Four small bunny faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views of the rump, each with a pom-pom: short and round tucked close; a pom-pom carried on a short upward curl; a longer plumed pom-pom that sweeps out and down.
- **Wing buds** (generate; `identity.details.detail-4`): The two closed petal buds close up from behind, embroidered vine lines and soft felt, one peach and one lavender, then the same pair in sage and butter yellow to show they take each person's colour.
- **Hop** (generate; `identity.gesture.gesture-1`): A gentle hop seen at the distance the player usually sees it in the garden: ears lifting and trailing, paws tucked, tail bobbing.
- **Hugging its tail** (generate; `identity.gesture.gesture-2`): The Budling curled round, hugging its own pom-pom tail with both front paws, eyes closed and happy.
- **Practising** (generate; `identity.gesture.gesture-3`): Standing a little tall with its chest out, the two wing buds twitching and parting just slightly as it tries to flutter them, ears perked as high as floppy ears go.
- **Materials**: seven swatches, §5.

### 5. Palette

The bunny's own felt sampled from the accepted sheet, and the four element colours the game already uses for the stars, the egg and every inherited trait.

| Swatch | Value | Source |
| --- | --- | --- |
| Pearl felt | `#F8DCC2` | Sampled from the lit felt on the accepted CH-28 sheet |
| Ear pink | `#EEB39F` | Sampled from the accepted CH-28 inner ear |
| Eye brown | `#583D29` | Sampled from the accepted CH-28 eye |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-28 bunny: face, eyes, ears, build, felt, stitching.
- The two ears carry two different Venus shapes, each one of the four.
- The buds are one per person, in two different element colours.
- The tail is a pom-pom in all three Mars forms; the turnaround shows the short one.
- The four Moon marks are each exactly as D-025 describes.
- No text, glyphs or star-on-a-stem anywhere in the art.
- Review once, then file.

## Open items

- Non-blocking: the felt tint (a third toward each person's colour) is shown in the game's own renderer, not drawn here.
- Non-blocking: real heights are estimates until the Budling is modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush bunny made of pearl-white felt with hand stitching, long floppy pink-lined ears hanging to its shoulders, big dark eyes, a tiny pink nose, rosy cheeks, a round pom-pom tail and two closed flower-petal wing buds on its back, one peach and one lavender. Front, three-quarter, side and back on parchment in soft neutral light. Then close studies: four inner ears with four different embroidered patterns, four faces with different small markings, three tail shapes, the wing buds in different colours, a gentle hop, hugging its tail, trying to flutter its buds. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-28 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted the Bunny Budling r01 as concept art. Momo and Selvedge verified pearl felt, pink lop ears with distinct stitches, fire blush, correctly sided closed peach and lavender buds in all four main views, and the low pom. Follow the main views for handedness; the standing practice thumbnail appears to mirror the bud colors, and the curled pose obscures the pom attachment. The scale and clearance studies do not validate fit, geometry or runtime behavior. The older accepted sheet and the game are unchanged.
