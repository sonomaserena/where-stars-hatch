# CH-34 — Fox Budling, "Emberheart" | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion growth sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-34-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-04-growth-lineup` and the expressions are `CH-34-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-34-turnaround-r01.png`.
- Previous revision: the founder-supplied sheet `concept-art/companions/CH-34-fox-budling.png` (SHA-256 `2e75d3eb…310987`), accepted as the fox Budling's look on December 11 ([D-046](../../../design/decisions.md#d-046--accepted-companion-growth-stage-art-and-production-backlog-terminology)). That sheet stays as it is. This redraw keeps its look and adds the genetics the old sheet leaves out, listed in the [concept-art README](../../README.md#where-the-sheets-and-the-games-rules-differ).
- Structured brief: [CH-34-turnaround-r01.json](CH-34-turnaround-r01.json). Panel guide: [CH-34-turnaround-r01.guide.json](CH-34-turnaround-r01.guide.json).
- Source revision: `7e9e3db`. Decisions D-022, D-025, D-028, D-046, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Emberheart is a sweet, fluffy fox, and it stays exactly so. But the old sheet draws it as if no couple stood behind it: both wing buds are the same cream-gold, the ears carry no ornament at all, there is no Moon mark, and the tail is shown in one form only. A Budling is two people's creature and should wear them. This sheet keeps the fox and puts the couple on it.

The fox Budling is also the one already being built in the game, as a hybrid of the fox hatchling's head and a sculpted body with a brush tail made in Blender ([D-046 and the pilot record](../../../research/budlings/fox-budling-pilot.md)). This sheet gives that work a complete reference for the traits it still has to carry.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/companions/CH-34-fox-budling.png` (`2e75d3eb…310987`), accepted: the look to keep.
- `concept-art/companions/CH-04-fox-family.png` (`a35d40c4…a989d8`) and `CH-35-fox-bloom.png` (`39e871f7…fd54d63`), accepted: the Hatchling and the Bloom.
- [design/game-design.md](../../../design/game-design.md) §4 and §5; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

Warm apricot nubbly wool felt with ember shading, hand stitching down the back. Height 1.25× the Hatchling, head about 45% of it. Large, developed upright ears with dark rims and cream inner tufts. A cream face mask round the muzzle and cheeks, large dark eyes, a small dark nose, a gentle smile, soft blush. A small layered cream chest ruff. Dark cocoa socks on the paws with cocoa pads and a cream toe bean. A big, fuller brush tail with a cream tip. Two folded wing buds high on the back, layered like small closed feathers or petals, with embroidered veins.

### 3. What the genetics put on it

One invented couple, carried on to the CH-35 Bloom:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person, leaning about a third | The family's own apricot and cream, untinted, as the base |
| Wing buds | One per person, in that person's element colour | Bud on its left peach (a fire person), bud on its right butter yellow (an air person). The two no longer match |
| Ear ornaments | Each person's Venus shape embroidered inside the ear on their side | Left ear: a fan of tapered teardrops (fire Venus). Right ear: flowing waves (water Venus). Embroidered on the cream inner tuft, plainly different |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Air Moon: a small gold crescent on the forehead |
| Tail | Mars: short, curled up or a long sweep; the brush and its cream tip are fox anatomy | Curled up, as the accepted tail carries itself (an easy contact) |

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text or glyphs, and show the fox exactly as §2, sitting, on parchment, in soft neutral light. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The fox Budling sitting, facing straight on, as §2 with the couple of §3: a small gold crescent on the forehead, tapered teardrops embroidered in the left ear and flowing waves in the right, the peach bud peeking over its left shoulder and the butter bud over its right, the brush tail curled up beside it.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same fox turned three-quarters to its right so its left side faces us: the teardrop ear, the peach bud, the chest ruff, the brush tail curling up with its cream tip.
- **Side** (generate; `identity.turnaround.side`): The same fox in profile facing right: the upright ear, the muzzle, the bud on the upper back, the cocoa socks and the tail curled up behind.
- **Back** (generate; `identity.turnaround.back`): The same fox from behind: the stitched seam, both ears, the two buds side by side (peach on its left, butter on its right), the brush tail with its cream tip.
- **Scale** (generate; `identity.scale.lineup`): The fox Hatchling and the fox Budling sitting side by side on one floor line, the Budling 1.25× the Hatchling with fuller tail, bigger ears and its small ruff, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose: front paws held away from the ruff and belly, the gaps at the armpits marked, the tail drawn clear of the haunch.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the bud bases on the upper back marked as attachment points, the tail root, and the clearance between the buds, ears and tail marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing Mrs. Birdsong's knitted sweater: the neck over the ruff, two holes for the buds, the tail left free, the fit points marked.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four upright fox ears side by side, each with its cream inner tuft embroidered in one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small fox faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown between the ears, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views, each with the brush tail and its cream tip: short and plump, tucked close; curled up over the back; long and sweeping out to the side.
- **Wing buds** (generate; `identity.details.detail-4`): The two folded buds close up from behind, layered felt with embroidered veins, one peach and one butter yellow. Then the same pair in sage and lavender, to show they take each person's colour.
- **Head tilt** (generate; `identity.gesture.gesture-1`): Sitting with its head tilted far over, ears pricked, watching a small butterfly, seen at the distance the player usually sees it.
- **Pounce** (generate; `identity.gesture.gesture-2`): Mid-pounce at something in the grass, front paws together, rump up, tail swept high.
- **Hugging its tail** (generate; `identity.gesture.gesture-3`): Curled up asleep, nose tucked into its own brush tail, hugging it with both front paws.
- **Materials**: eight swatches, §5.

### 5. Palette

The fox's own felt from the accepted sheet and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Apricot | `#D99156` | The accepted CH-34 sheet's own; body felt |
| Ember | `#B86B39` | The accepted CH-34 sheet's own; shading and ear rims |
| Cream | `#F4DFC0` | The accepted CH-34 sheet's own; mask, ruff, tail tip |
| Cocoa | `#79513C` | The accepted CH-34 sheet's own; socks and pads |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The front view matches the accepted CH-34 Emberheart: face, ears, mask, ruff, socks, tail, felt and bud shape.
- The two buds are two different element colours, one per person.
- Each ear carries a Venus shape, and the two differ.
- A Moon mark is present: here the gold forehead crescent.
- The brush tail is shown in all three Mars forms; the turnaround shows it curled up.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the in-game hybrid Budling (head from the hatchling, Blender brush tail) is checked against this sheet once it is accepted; nothing here changes that pilot's recorded results.
- Non-blocking: the felt tint is set in the game's renderer; heights are estimates until modelled.

## Image-generation brief

A warm storybook character turnaround of a small sitting plush fox of apricot nubbly wool felt with ember shading, big upright ears with cream tufts embroidered with teardrops on one side and waves on the other, a cream face mask, big dark eyes, a small gold crescent on its forehead, a small cream chest ruff, dark cocoa socks, a big brush tail with a cream tip curled up beside it, and two folded feather-like wing buds on its back, one peach and one butter yellow. Front, three-quarter, side and back on parchment in soft light. Then close studies: four ear embroideries, four faces with different small markings, three tail shapes, the buds in different colours, a curious head tilt, a pounce, asleep hugging its tail. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The accepted CH-34 sheet is preserved. No game change.

## Review record

- 2026-12-21: Serena accepted Emberheart r01 as concept art. Momo and Selvedge verified the sided ear motifs and peach/butter closed buds, forehead crescent, matte cream-tipped brush, four main views and accompanying studies. The rear view resolves the two buds where the ruff overlaps them at three quarters. Scale and clearance sketches are illustrative, not fit or gameplay validation. The older accepted sheet is unchanged.
