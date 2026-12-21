# CH-31 — Bear Bloom, "The Clover Guardian" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-31-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-05-growth-lineup` and the expressions are `CH-31-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-31-turnaround-r01.png`.
- Previous revision: the founder-supplied revised sheet `concept-art/companions/CH-31-bear-bloom.png` (SHA-256 `eff5930d…fe8f17`), accepted as the bear Bloom's look on December 8 ([D-028](../../../design/playable-slice-decisions.md)) and named in game design §5 as the model of the evolution standard. That sheet stays as it is. This redraw keeps its look and corrects where it disagrees with the game's genetics, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ). It continues the [CH-30 Budling redraw](CH-30-turnaround-r01.md) with the same example couple.
- Structured brief: [CH-31-turnaround-r01.json](CH-31-turnaround-r01.json). Panel guide: [CH-31-turnaround-r01.guide.json](CH-31-turnaround-r01.guide.json).
- Source revision: `60c6dfb`. Decisions D-022, D-025, D-028, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Clover Guardian is the bear grown up: deeper chest, broader shoulders, a ruff of cream fluff at the neck and cheeks, big mitten paws, a clover crown and two leaf wings, one sage and one lavender. The design holds it up as the example of what a Bloom should be. It stays.

Three things change. Its wings carry the square pattern as one sharp-cornered diamond each, where the game's square is interlocking rounded diamonds. Its forehead crescent is cream, where the air-Moon mark is gold. And each wing's edge is the same scallop, where the design echoes each person's Venus shape along their own wing: here a botanical edge on the sage wing and scallops on the lavender. Mars's three tails are drawn too.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-31-bear-bloom.png` (`eff5930d…fe8f17`), accepted: the look to keep.
- `concept-art/companions/CH-30-bear-budling.png` (`ee1b6fb8…bda5c3`) and the approved [CH-30 redraw plan](CH-30-turnaround-r01.md): the stage it grows from and the couple.
- [design/game-design.md](../../../design/game-design.md) §4 and §5 *Growth silhouettes* and *The Bloom*; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Honey-tan nubbly wool felt with hand stitching down the centre seam. Height 1.5× the Hatchling, head about 42% of it. Round rose-lined ears. Large dark oval eyes, a cream muzzle, soft blush. A deeper, longer torso and broader soft shoulders than the Budling; an integrated ruff of layered cream fluff round the cheeks, neck and chest, part of the coat and not a collar; a cream belly; substantial mitten paws with embroidered pads and rose toe beans. A round cream pom-pom tail. A small crown of clover leaves and little cream blossoms between the ears, leaving the forehead mark visible. Two broad leaf wings emerging beneath the shoulders, matte felt with branching gold-thread veins and a gold piped edge. Wingspan about 130% of body length. Still the roundest family.

### 3. What the genetics put on it

The same example couple as the CH-30 redraw:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own honey and cream, untinted, as the base |
| Wings | One wing per person, in that person's element colour | The wing on its right sage, the wing on its left lavender, matching the accepted front view (the accepted back view had them swapped; this follows the front) |
| Wing pattern | Square: interlocking rounded diamonds | On each wing, a short chain of two or three soft rounded diamonds linked through one another in gold thread, replacing the single sharp diamond |
| Ear ornaments | Each person's Venus shape in their ear, echoed along their wing's edge | Its right ear and the sage wing's edge: rounded botanical leaflets (earth Venus). Its left ear and the lavender wing's edge: soft scallops (air Venus) |
| Moon mark | Air: a gold forehead crescent leaning toward that person's colour | The crescent, now **gold**, just below the clover crown |
| Tail | Mars: short, curled up or a long sweep | Short: the accepted round pom-pom |

After dark the Bloom glows softly; the wing shapes and patterns still read with the glow turned down.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the bear exactly as §2, sitting with wings open, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The bear Bloom sitting, facing straight on, wings open behind it, as §2 with the couple of §3: a gold crescent under the clover crown, a botanical sprig in its right ear and scallops in its left; the sage wing on its right (the picture's left) edged in small rounded leaflets and the lavender wing on its left edged in scallops, each wing carrying interlocking rounded diamonds in gold thread.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same bear turned three-quarters to its left so its right side faces us, the sage wing in front with its leaflet edge and linked diamonds clear, the ruff and the pom-pom tail showing.
- **Side** (generate; `identity.turnaround.side`): The same bear in profile facing right: the wing root beneath the shoulder, the deep chest and ruff, the mitten paw, the crown, the pom-pom tail.
- **Back** (generate; `identity.turnaround.back`): The same bear from behind, wings fully open: sage on its right (the picture's right from behind), lavender on its left, both patterns and both edges, the centre seam, the crown from behind, the pom-pom tail low.
- **Scale** (generate; `identity.scale.lineup`): The bear Budling and the bear Bloom sitting side by side on one floor line, the Bloom 1.5× the Hatchling's height against the Budling's 1.25× and plainly deeper in the chest and broader in the shoulder, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: wings fully spread at about 130% of body length, paws held away from the belly, the gap between ruff and wing roots marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the wing root beneath the shoulder marked as the attachment, the folded-wing envelope over the back, and the clearance between wings, ears, crown and tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted scarf, sitting on top of the ruff and clear of the wing roots, with the fit points marked.
- **Wings** (generate; `identity.details.detail-1`): The two wings flat and open, close up: the sage wing edged in small rounded leaflets, the lavender wing edged in soft scallops, both with branching gold veins and two or three rounded diamonds linked through one another in gold thread.
- **Five patterns** (generate; `identity.details.detail-2`): Five small pairs of the same honey-edged leaf wings in plain cream, each with one pattern: half a spot on each wing that meets when folded, paired stars joined by thread, interlocking rounded diamonds, three points in a triangle, mirrored crescents facing each other.
- **Ears and marks** (generate; `identity.details.detail-3`): Top row, four round rose-lined ears each embroidered with one Venus shape: tapered teardrops, a rounded botanical sprig, soft scallops, flowing waves. Bottom row, four small Bloom faces under the clover crown: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown between the clover, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-4`): Three back views of the rump under the wing tips: a short round cream pom-pom; a pom-pom carried on a short upward curl; a longer plumed pom-pom that sweeps out and down.
- **Gentle flight** (generate; `identity.gesture.gesture-1`): The Bloom drifting just above a meadow, wings spread, paws dangling, eyes closed with pleasure, seen at the distance the player usually sees it.
- **Woodland slumber** (generate; `identity.gesture.gesture-2`): Asleep curled on moss, one leaf wing folded over it like a blanket, the crown slipped a little sideways.
- **The little guardian** (generate; `identity.gesture.gesture-3`): Sitting tall and solemn, hugging a big acorn to its chest, wings half raised, guarding it.
- **Materials**: eight swatches, §5.

### 5. Palette

The accepted sheet's own felt and clover, the gold the crescent and veins share with the other lines, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wool | `#C99B68` | The accepted CH-31 sheet's own Honey Wool |
| Oatmeal cream | `#F1DFC4` | The accepted CH-31 sheet's own Oatmeal Cream; muzzle, ruff, belly, tail |
| Clover green | `#8B9D71` | The accepted CH-31 sheet's own Clover Green; the crown |
| Moon gold | `#EBD6A4` | Starlight Gold shared with the bunny line; the crescent |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-31 Clover Guardian: face, ruff, chest, shoulders, paws, crown, felt and wing shape.
- The square pattern is interlocking rounded diamonds, never a single sharp diamond.
- The crescent is gold and sits below the crown, visible.
- Each wing's edge echoes the Venus shape in the ear on its side.
- The tail is a pom-pom in all three Mars forms; the turnaround shows the short one.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the design text describes the bear's wings as "broad rounded teardrop leaves". The accepted two-lobed leaf wings are kept as that reading; the silhouette must still identify the bear in shadow.
- Non-blocking: the felt tint, the crescent's lean and the glow strength are set in the game's renderer.
- Non-blocking: real heights and wingspan are estimates until modelled (the bear Bloom about 0.93 m on FUR-002).

## Image-generation brief

A warm storybook character turnaround of a small sitting plush bear fairy of honey-tan nubbly wool felt with hand stitching, round rose-lined ears, big dark eyes, a cream muzzle, a layered cream ruff round its cheeks and chest, big mitten paws with embroidered pads, a round cream pom-pom tail, a small gold crescent on its forehead under a crown of clover leaves and little cream blossoms, and two broad leaf wings with gold-thread veins, one sage edged in small leaflets and one lavender edged in scallops, each carrying a few soft rounded diamonds linked together in gold thread. Front, three-quarter, side and back on parchment in soft light. Then close studies: the open wings, five wing patterns, ear embroideries and face markings, three tail shapes, a gentle flight, asleep under a wing, guarding an acorn. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-31 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted The Clover Guardian r01 as concept art. Momo and Selvedge verified the clover crown, gold crescent, distinct wing edges and rounded interlocking diamonds on the main wings. The alternate star panel does not clearly show its connecting stitch, the joining halves use simplified wing shapes, and the technical sketches use simplified diamonds. For production markings the brief governs; no geometry or fit was validated. The older accepted sheet and the game are unchanged.
