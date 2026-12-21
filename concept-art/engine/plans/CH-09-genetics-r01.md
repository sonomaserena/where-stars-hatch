# CH-09 — What the Charts Change | Genetics sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance or authorization to generate or spend.
- Assignment: `CH-09-genetics`, group sheet, required; category companion; Studio family `system-study@1`, both pages.
- Intended output: one two-page Studio concept; proposed destination `concept-art/companions/CH-09-genetics-r01.png`.
- Previous revision: none for this assignment. Until now it pointed at the founder-supplied sheet `concept-art/companions/CH-09-what-the-charts-change.png` (SHA-256 `c900c50a…74a6f`). That sheet stays as it is, as history.
- Structured brief: [CH-09-genetics-r01.json](CH-09-genetics-r01.json). Panel guide: [CH-09-genetics-r01.guide.json](CH-09-genetics-r01.guide.json).
- Source revision: `54c6ca5`. Decisions D-025, D-026, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

This is the one sheet that shows how two people's charts become one creature. The old CH-09 was drawn before the rules were settled, and most of it no longer matches them:

- its four Moon marks (a crescent patch, freckles, a forehead star, a belly star) are not the four the game uses;
- its coats are grey-blue and moss, not the element colours;
- it has no Venus ear ornaments;
- its wing patterns do not match the aspect shapes;
- and its bear wears a bushy tail.

The game has had the real rules since December 9, when the founder accepted the genetics pass on her phone ([D-025](../../../design/playable-slice-decisions.md)). The wing patterns and Venus ornaments are in [game design](../../../design/game-design.md) §4 and §6, approved in D-026. This sheet draws what is decided and nothing else.

The demonstration creature is the bear, as on the old sheet: it is the roundest family and its accepted Budling ([CH-30](CH-30-turnaround-r01.md)) and Bloom ([CH-31](CH-31-turnaround-r01.md)) carry an invented couple through all three stages. Every chart here is invented; no glyphs, names, dates or real data.

Sources, inspected by Claude Code on 2026-12-21: D-025 and D-026; game design §4 (family, felt, Moon, Mars, Venus) and §6 (wing patterns and planet motifs); `game/src/core/hatching.js` (element colours); `concept-art/companions/CH-05-bear-family.png` (`a6848b8e…ba75b53`), `CH-30-bear-budling.png` (`ee1b6fb8…afbda5c3`) and `CH-31-bear-bloom.png` (`eff5930d…`), accepted; the CH-05, CH-30 and CH-31 redraw plans; and `concept-art/companions/model-views/CH-05-hatchling-model-views.png`.

### 2. The rules, as decided

| What | Comes from | How it shows |
| --- | --- | --- |
| Family | The element strongest across both charts together | Fire fox, earth bear, air bunny, water axolotl |
| Felt | Each person's own strongest element | Fire peach, earth sage, air butter, water lavender. The first person's colour in the main felt, the second in belly, inner ears and muzzle; about a third of the way, so a lavender bear is still plainly a bear. One shared element gives one colour, felted through |
| Venus ornament | Each person's Venus element, on their own side | In the ear (the axolotl's frills): fire tapered teardrops, earth rounded botanical leaves, air soft scallops, water flowing waves. Visible at hatching, developed at Budling, echoed on the Bloom's wing edges |
| Moon mark | Each person's Moon element, in that person's colour | Fire deeper, rosier cheeks; water freckles across the top of each cheek; earth soft spots on the crown; air a small gold crescent on the forehead. Two Moons of one element give one larger, deeper mark |
| Tail | The closest Mars contact between the charts | None: short. Easy (conjunction, trine, sextile): curls up. With push (square, opposition): a longer sweep that is never quite still. The family's tail stays its own; for the bear, always the pom-pom |
| Wing buds | One per person, at Budling | Each in its person's colour |
| Wing pattern | The strongest contact, at Bloom | Conjunction: half a spot on each wing, one spot when they fold. Sextile: paired stars joined by thread. Square: interlocking rounded diamonds. Trine: three points in a triangle. Opposition: mirrored crescents facing each other. The planets add small motifs that decorate and never replace the shape. All aspects are equally desirable |

Everything is set once, at hatching, and grown, never rerolled.

### 3. The couple on the overview

The invented couple of CH-30 and CH-31. One person's strongest element is earth, the other's water, so the buds and wings are sage and lavender. The overview keeps the bear's own honey felt, untinted, so the three stages match the accepted sheets; the felt lean is shown in the cases. The ear on its right carries rounded leaves (earth Venus), the one on its left soft scallops (air Venus). A small gold crescent on the forehead (air Moon). A short round pom-pom (no Mars contact). A sage bud and a lavender bud, then a sage wing and a lavender wing, with interlocking rounded diamonds (square), their edges echoing the leaves and scallops.

### 4. Exact Studio arrangement — system-study@1

Two pages, counts `cases` 6, `comparison` 4, `materials` 8, `conditions` 5. Art panels are generated, carry no text or glyphs, and show the bear as the accepted sheets do, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — How the parts work together**

- **One bear, three stages** (generate, wide; `system.overview.overview`): The couple's bear as §3 at Hatchling, Budling and Bloom side by side on one ground line, 100%, 125% and 150% tall: the same leaf and scallop ears, gold crescent and round pom-pom at each stage; the two buds at Budling; the two wings open at Bloom with interlocking rounded diamonds and leaf- and scallop-edged rims. Honey felt throughout.
- **Where each trait comes from** (supplied; `system.diagram.diagram`): Two small unlabelled chart circles, one per person, feeding a central bear outline; lines run from the combined strongest element to the family, from each person's strongest element to the main felt and belly, from each Venus to its own ear, from each Moon to the face, from the Mars contact to the tail, from each person to one bud, and from the strongest contact to the wings. Studio labels each line.
- **Felt** (generate; `system.cases.case-1`): Four bear Hatchlings in a row, the same bear each time, felted toward four couples, leaning only about a third: sage with a butter belly; peach with a lavender belly; lavender with a sage belly; butter with peach. Every one plainly a honey bear underneath.
- **Venus ornaments** (generate; `system.cases.case-2`): Four close views of the bear's round rose-lined ear, each embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `system.cases.case-3`): Four bear Hatchling faces from the front, the same face each time: deeper rosy cheeks; freckles across the top of each cheek; soft spots on the crown; a small gold crescent on the forehead.
- **Mars tails** (generate; `system.cases.case-4`): Three back views of the bear Hatchling, each with its cream pom-pom: short and round, low; lifted on a short upward curl; a longer pom-pom that sweeps out to one side. Never bushy.
- **Wing buds** (generate; `system.cases.case-5`): Two bear Budlings from behind, each with two folded leaf buds, one per person: sage and lavender; peach and butter.
- **Wing patterns** (generate; `system.cases.case-6`): Five small pairs of open bear Bloom leaf wings in a row, one pattern each, embroidered: half a spot on each wing; paired stars joined by thread; interlocking rounded diamonds; three points in a triangle; mirrored crescents facing each other.
- **Element colours** (supplied; `system.comparison.compare-1`): Four colour chips for the elements, each beside a honey felt swatch leaning a third toward it, to show how far the lean goes.
- **Venus shapes** (supplied; `system.comparison.compare-2`): The four Venus shapes as flat line drawings, then one shape at hatching (a few small marks), at Budling (a fuller row) and on a Bloom wing edge (a border).
- **Aspect shapes** (supplied; `system.comparison.compare-3`): The five wing-pattern shapes as flat line drawings on a plain wing outline, with the conjunction drawn open and folded to show the halves joining.
- **Tail rule** (supplied; `system.comparison.compare-4`): Three tail outlines side by side, short, curled and sweeping, under three groups: no Mars contact; an easy contact; a contact with push. Studio labels them.
- **Key**: eight swatches, §5.

**Page 2 — Conditions and exclusions**

- **One shared element** (supplied; `conditions.conditions.condition-1`): Two matching colour chips merging into one bear outline felted all through in that one colour.
- **Two Moons alike** (supplied; `conditions.conditions.condition-2`): Two Moon marks of one element combining into one larger, deeper mark on a face outline.
- **Birth time unknown** (supplied; `conditions.conditions.condition-3`): A Moon mark drawn with a soft dotted outline beside the plain one, for a Moon that could change element; Studio labels it "hold this one loosely".
- **Motifs decorate** (supplied; `conditions.conditions.condition-4`): One wing outline with its aspect pattern, and small planet motifs tucked at the edges, never covering the pattern.
- **Set once, grown** (supplied; `conditions.conditions.condition-5`): The same ear, face and tail outlines at Hatchling, Budling and Bloom, unchanged in kind, only larger and fuller.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |
| Honey wool | `#C99B68` | The accepted CH-30 sheet's own |
| Oatmeal cream | `#F1DFC4` | The accepted CH-30 sheet's own |
| Moon gold | `#EBD6A4` | Starlight Gold, accepted CH-29 sheet; the air-Moon crescent |
| Thread | `#8A6A4A` | Embroidery and stitching thread; not final |

### 6. Review gate

- Every trait drawn is one of the decided ones in §2; nothing from the old sheet's crescent patch, belly star or grey and moss coats.
- The bear matches the accepted Hatchling, Budling and Bloom; the tail is a pom-pom everywhere.
- Felt tints lean only about a third.
- Each wing pattern reads as its shape at thumbnail size; the conjunction halves meet.
- No text, glyphs, chart wheels, names or dates in the art.
- Review once, then file.

## Open items

- Non-blocking: the planet motifs are named in game design §6 but not yet drawn anywhere; condition 4 places them, it does not design them.
- Non-blocking: the game implements felt, Moon marks and tail (D-025); Venus ornaments, buds and wing patterns are designed and drawn but not all in the game yet.

## Image-generation brief

A warm storybook system sheet about a tiny plush bear of honey-tan nubbly felt that takes after two people. A row of the same bear at three sizes, Hatchling, Budling and Bloom, each with tiny leaves embroidered in one round ear and tiny scallops in the other, a small gold crescent on the forehead and a round cream pom-pom tail, the Budling with a sage and a lavender leaf bud, the Bloom with one sage and one lavender leaf wing embroidered with interlocking rounded diamonds. Then small studies: the bear felted gently toward four colour pairs; four ear embroideries; four faces with rosy cheeks, freckles, crown spots or a gold crescent; three pom-pom tails; two Budlings' bud colours; five pairs of wings with half spots, threaded stars, rounded diamonds, three-point triangles and facing crescents. Parchment, soft light, no text or symbols.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The old CH-09 sheet is preserved as history. No game change.

## Review record

Founder accepted both CH-09 pages on December 21, 2026 Pacific, after independent visual review. The guide uses two invented charts, a bear growth lineup, six rendered trait studies, and five conditions. Growth heights are design targets, not measurements from the art. The original CH-09 image is preserved, unchanged, as historical reference. This acceptance applies to concept art only; no game, model, rig, or chart data changed.

- [What the Charts Change](../../companions/CH-09-genetics-r01.png)
- [What Stays, What's Uncertain](../../companions/CH-09-genetics-r01-page-2.png)
