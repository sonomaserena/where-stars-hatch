# CH-35 — Fox Bloom, "The Cinderveil" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-35-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-04-growth-lineup` and the expressions are `CH-35-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-35-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-35-fox-bloom.png` (SHA-256 `39e871f7…fd54d63`), accepted as the fox Bloom's look on December 11 ([D-046](../../../design/decisions.md#d-046--accepted-companion-growth-stage-art-and-production-backlog-terminology)). That sheet stays as it is. This redraw keeps its look and adds the genetics the old sheet leaves out, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ). It continues the [CH-34 Budling redraw](CH-34-turnaround-r01.md) with the same couple.
- Structured brief: [CH-35-turnaround-r01.json](CH-35-turnaround-r01.json). Panel guide: [CH-35-turnaround-r01.guide.json](CH-35-turnaround-r01.guide.json).
- Source revision: `7e9e3db`. Decisions D-022, D-025, D-028, D-046, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Cinderveil is the fox grown up: a great layered cream mane, soft cheek tufts, four moth wings with rounded upper lobes and scalloped lower edges, and a plumed tail whose tip glows like a lit candlewick. It stays that creature.

The old sheet colours both pairs of wings alike, mixes stars and crescents on them without one aspect behind the pattern, leaves the ears bare and shows no Moon mark. In the game one side's wings are each person's colour, the strongest contact paints one pattern across both, each ear carries its person's Venus and echoes it along that side's wing edge, and the Moon leaves one of four marks. The design also calls the fox's wings "dusky ember-moth wings", and the old sheet's are bright apricot.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-35-fox-bloom.png` (`39e871f7…fd54d63`), accepted: the look to keep.
- `concept-art/companions/CH-34-fox-budling.png` (`2e75d3eb…310987`) and the approved [CH-34 redraw plan](CH-34-turnaround-r01.md): the stage it grows from and the couple.
- [design/game-design.md](../../../design/game-design.md) §4 and §5 *Growth silhouettes* and *The Bloom*; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Burnished apricot nubbly wool felt with ember shading. Height 1.5× the Hatchling, head about 42% of it. Tall upright ears with dark rims and cream inner tufts. A cream face mask, large dark eyes, a small dark nose, a gentle smile, soft blush, soft cream cheek tufts. A full, layered cream chest mane, part of the coat. Dark cocoa socks and plush pads. A big plumed brush tail with a cream tip that glows softly like a lit candlewick. Two moth wings on each side, rising beneath the shoulders: rounded upper lobes, scalloped lower edges, velvety felt, embroidered veins and a gold piped edge. Wingspan about 150% of body length.

### 3. What the genetics put on it

The same invented couple as the CH-34 redraw:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own apricot and cream, untinted, as the base |
| Wings | One side per person, in that person's element colour | The wings on its left peach (the fire person), on its right butter yellow (the air person). Both kept dusky: a soft smoky ember shading deepening toward the wing roots, the person's colour clear across the lobes |
| Wing pattern | Sextile: paired stars joined by delicate thread | On each upper lobe, two small gold stars joined by an embroidered thread. The crescents on the old sheet go |
| Ear ornaments | Each person's Venus shape in their ear, echoed along their wings' edges | Left ear and the left wings' scalloped edges: tapered teardrops (fire Venus). Right ear and the right wings' edges: flowing waves (water Venus) |
| Moon mark | Air: a gold forehead crescent | A small gold crescent on the forehead, carried from the Budling |
| Tail | Mars: short, curled up or a long sweep | Curled up, as the Budling's, with the glowing cream tip |

After dark the Bloom glows softly and the tail tip burns like a wick; the wings' shapes and pattern still read with the glow turned down.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the fox exactly as §2 with §3, sitting with wings open, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The fox Bloom sitting, facing straight on, wings open behind it, as §2 with the couple of §3: a small gold crescent on the forehead, teardrops embroidered in the left ear and waves in the right, the great cream mane, the peach wings on its left and the butter wings on its right, both smoky toward the roots, each upper lobe carrying two small gold stars joined by thread, the plumed tail curled up beside it with its tip softly glowing.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same fox turned three-quarters to its right so its left side faces us: the peach wings with their teardrop edges and paired stars, the mane, the tail curled up with its glowing tip.
- **Side** (generate; `identity.turnaround.side`): The same fox in profile facing right, standing: the wing roots beneath the shoulder, the mane, the cocoa socks, the plumed tail curled over the back.
- **Back** (generate; `identity.turnaround.back`): The same fox from behind, wings fully open: peach on its left, butter on its right, paired stars on each upper lobe, each side's edge stitched in its own Venus shape, the tail with its glowing tip.
- **Scale** (generate; `identity.scale.lineup`): The fox Budling and the fox Bloom sitting side by side on one floor line, the Bloom 1.5× the Hatchling's height against the Budling's 1.25×, with its fuller mane and cheek tufts, and the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: wings fully spread at about 150% of body length, the upper and lower wings on each side separated, front paws away from the mane, each gap marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the wing roots beneath the shoulder marked as the attachment, the folded-wing envelope over the back, and the clearance between wings, ears and the tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted scarf, sitting over the mane and clear of the wing roots, with the fit points marked.
- **Wings** (generate; `identity.details.detail-1`): The four wings flat and open, close up: rounded upper lobes and scalloped lower edges, velvety felt, embroidered veins, smoky ember shading at the roots; the left pair peach with teardrop-stitched edges, the right pair butter with wave-stitched edges; two gold stars joined by thread on each upper lobe.
- **Five patterns** (generate; `identity.details.detail-2`): Five small sets of the same moth wings in plain cream, each with one pattern: half a spot on each side that meets when folded, paired stars joined by thread, interlocking rounded diamonds, three points in a triangle, mirrored crescents facing each other.
- **Ears and marks** (generate; `identity.details.detail-3`): Top row, four tall fox ears, each cream tuft embroidered in one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves. Bottom row, four small Bloom faces: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-4`): Three back views with the plumed brush tail and its glowing cream tip: short and plump, tucked close; curled up over the back; long and sweeping out to the side.
- **Twilight flight** (generate; `identity.gesture.gesture-1`): Flying low over a meadow at dusk, wings spread, the tail tip glowing like a candle and leaving a faint warm trail, seen at the distance the player usually sees it.
- **Sheltered sleep** (generate; `identity.gesture.gesture-2`): Asleep curled on the grass, the wings on one side folded over it like a little tent, nose in the tail, the tip glowing low.
- **Chasing a shooting star** (generate; `identity.gesture.gesture-3`): Leaping up in a twist after a small shooting star, wings open, mane flying, delighted.
- **Materials**: eight swatches, §5.

### 5. Palette

The fox's own felt from the accepted sheet and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Burnished apricot | `#D99156` | The accepted CH-35 sheet's own; body felt |
| Autumn ember | `#B86B39` | The accepted CH-35 sheet's own; shading and the dusky wing roots |
| Candlelight cream | `#FFF0CE` | The accepted CH-35 sheet's own; mane, tufts and the glowing tail tip |
| Antique gold | `#D6A258` | The accepted CH-35 sheet's own; stars, thread, piping and the Moon crescent |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-35 Cinderveil: face, ears, mane, cheek tufts, socks, tail, felt and wing shape.
- The wings on each side are that person's colour, the two sides different, and both dusky at the roots.
- One pattern across all wings: paired stars joined by thread. No mixed crescents.
- Each ear carries a Venus shape, echoed along that side's wing edges, and the two differ.
- A gold forehead crescent is present.
- The tail is shown in all three Mars forms, its tip glowing; the turnaround shows it curled up.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: "dusky" is read as smoky ember shading toward the wing roots over each person's colour, so the colours stay legible.
- Non-blocking: the felt tint, the glow strength and the wick's warmth are set in the game's renderer; heights and wingspan are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush fox fairy of burnished apricot wool felt with ember shading, tall ears with cream tufts embroidered with teardrops on one side and waves on the other, a cream face mask, big dark eyes, a small gold crescent on its forehead, soft cream cheek tufts, a great layered cream mane, cocoa socks, a plumed tail curled up with a cream tip glowing like a candlewick, and two moth wings on each side with rounded upper lobes and scalloped lower edges, peach on one side and butter yellow on the other, smoky at the roots, each upper lobe carrying two gold stars joined by a thread. Front, three-quarter, side and back on parchment in soft light. Then close studies: the open wings, five wing patterns, ear embroideries and face markings, three tail shapes, flying at dusk, asleep under its wings, leaping after a shooting star. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-35 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted Cinderveil r01 as concept art. Momo and Selvedge verified the sided peach/butter moth wings, paired linked stars, forehead crescent, and single candlewick brush. The neutral half-spot study uses thin arcs rather than a final motif template; the authored pattern descriptions govern. Scale and clearance sketches are illustrative, not fit or gameplay validation. The older accepted sheet is unchanged.
