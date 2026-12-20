# FUR-002 — The growth bed | Focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("start the growth bed plan"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `FUR-002-growth-bed`, focus sheet, required; category furniture; Studio family `object-turnaround@1`. Primary subject FUR-002 Companion cushion (the growth bed). Context subject, keeping its own ID: FUR-003 Blanket. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the companion bed as a separate sheet.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/FUR-002-growth-bed-r01.png` and `-page-2.png`.
- Previous revision: none. Refines the accepted [COL-014](COL-014-overview-r01.md), which designed the nest and its three settings.
- Structured brief: [FUR-002-growth-bed-r01.json](FUR-002-growth-bed-r01.json). Panel guide: [FUR-002-growth-bed-r01.guide.json](FUR-002-growth-bed-r01.guide.json).
- Source revision: `be2593f2bba4a237f58ccbfb01f315b208bb0778`. Decisions D-016, D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The companion's own bed, in the nook under the round window, where every night ends. A sleepy hatchling leads the player to the door and then inside to this bed, the player tucks it in, and the night passes to morning. The bed grows with it: the same round willow nest holds a plump little Hatchling, a Budling and a winged Bloom, for every one of the four families.

The specification asks this sheet to prove the bed works: lying down, getting in and out, covering with the blanket, and room for wings, tails and frills at every stage, for the fox, the bear, the bunny and the axolotl ([cottage specification §7](../../../design/cottage-spec.md#7-bed-growth-and-return-continuity)). It also allows a second copy outdoors as a garden resting spot, never the main growth bed.

The nest and blanket are as accepted on COL-014. This sheet does not redesign them. It shows them working.

Sources, inspected by Claude Code on 2026-12-20:

- `concept-art/places/COL-014-overview-r01.png` (SHA-256 `adadaa01…a7c9`) and `-page-2.png` (`9ab31dbd…d9cf1`), accepted. The nest: woven willow base ring (+0.18), cream felt cushion with a removable insert, stuffed dusty-rose rim up to +0.32; inner ring fitted for a Hatchling, out for a Budling, rim lowered at the wing side for a Bloom; the small leaf-vine knit; the nook sector plan with the kneeling approach.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted. The nook 25°–52° under the round four-pane window at 38° (sill 0.8).
- The companion lines: CH-04 fox, CH-05 bear, CH-06 bunny and CH-07 axolotl families; the accepted Budlings and Blooms CH-28 to CH-35. Heights from [game design](../../../design/game-design.md#families): Budling 125% and Bloom 150% of the Hatchling, the axolotl measured nose to rump. The bear Bloom is estimated at about 0.93 m, so a Hatchling at about 0.62 m and a Budling at about 0.78 m. All estimates until the Blooms are modelled.

### 2. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| FUR-002 Growth bed | As accepted: a round, low, woven-willow base ring, a deep cream felt cushion with a removable insert, and a separate stuffed dusty-rose rim. Three settings: inner ring fitted for a snug Hatchling hollow; inner ring out for a Budling; rim lowered on one side for a Bloom's folded wings to drape over. | 1.2 m across; base +0.18; rim up to +0.32 |
| FUR-003 Blanket | The accepted small leaf-vine knit with its soft fringe, drawn over the sleeping companion. | 0.9 × 0.7 m |
| Garden rest | The outdoor copy: the same nest on a low woven mat in the garden, without the removable ring, for resting in the day. | 1.2 m across |

### 3. Where it goes and how it is used

- The nest lies in the companion nook at about 38°, under the round window, its lowered side toward the room so a Bloom's wings fall clear of the wall. The knitted companion rug (COL-034) lies under its front edge.
- The player approaches from the room side and kneels at the rim. A 0.9 m clear kneeling space in front of the nest is kept, with the Dressing Nook (FUR-018) to one side of it.
- The companion climbs in over the low front of the rim, turns, curls and settles. The player draws the blanket over it by drag or tap. In the morning it climbs out the same way.
- Every family at every stage lies fully inside the cushion. Tails curl in or drape over the rim. Frills and ears rest on the rim. A Bloom's folded wings shelter it and fall over the lowered side.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 7. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, and share one light, one parchment ground and one scale with the accepted COL-014 nest. The bear line is used for the stages on page 1; the other three families are on page 2.

**Page 1 — Views, states and construction**

- **Front** (generate; `object.turnaround.front`): The nest as accepted, empty, at its Budling setting, seen from the room side: woven willow base ring, deep cream felt cushion, stuffed dusty-rose rim, the knit folded on one side.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same empty nest from the front left, the weave of the base and the soft rise of the rim.
- **Side** (generate; `object.turnaround.side`): The nest from the side at its Bloom setting, the rim lowered on one side.
- **Back** (generate; `object.turnaround.back`): The nest from behind, its rim at full height on the window side.
- **Top** (supplied; `object.turnaround.top`): Plan of the nest: base ring, cushion, the removable inner ring, the rim and its lowered arc, with sizes.
- **Hatchling** (generate; `object.states.state-1`): A bear Hatchling asleep in the snug hollow of the inner ring, the knit drawn up to its chin.
- **Budling** (generate; `object.states.state-2`): The inner ring out, a bear Budling curled in the whole cushion, the knit over its back.
- **Bloom** (generate; `object.states.state-3`): The rim lowered, the bear Bloom asleep under its own folded leaf wings, which drape over the lowered side, its clover crown on the rim.
- **Climbing in** (generate; `object.states.state-4`): A sleepy bear Budling stepping in over the low front of the rim, one paw on the cushion, ready to turn and curl.
- **In the nook** (supplied; `object.contact.underside`): Plan of the nook 25°–52° to scale: the nest at 38° under the round window, the lowered side toward the room, the knitted rug, the 0.9 m kneeling space, the Dressing Nook's envelope to one side, and the path from the door.
- **Every family, every stage** (supplied; `object.contact.grip`): Section through the nest with twelve envelope silhouettes, fox, bear, bunny and axolotl at Hatchling, Budling and Bloom, each lying curled with its tail, ears, frills or folded wings, marked against the rim heights and the lowered side. Estimates.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll kneeling at the nest, drawing the knit over a sleeping bear Hatchling, moonlight through the round window above.
- **Materials**: six swatches, §5.
- **Inner ring** (generate; `object.details.detail-1`): Close view of the removable inner ring lifted halfway out of the cushion.
- **Lowered rim** (generate; `object.details.detail-2`): Close view of the rim's lowered side with a Bloom's wing tip resting over it.
- **A tail over the edge** (generate; `object.details.detail-3`): Close view of a fox Budling's sweeping tail draped over the rim, its white tip on the knitted rug.
- **Frills on the rim** (generate; `object.details.detail-4`): Close view of an axolotl Hatchling's hot-pink frills resting on the soft rim as on a pillow.
- **The tuck** (generate; `object.details.detail-5`): Close view of the knit's fringe being drawn up over a small sleeping shoulder.

**Page 2 — Variations**

- **Fox Hatchling** (generate; `variations.variations.variant-1`): A fox Hatchling asleep in the inner-ring hollow, tail curled round its nose.
- **Fox Bloom** (generate; `variations.variations.variant-2`): A fox Bloom asleep under its folded dusky ember-moth wings, the tail tip glowing softly like a lit wick, over the lowered side.
- **Bunny Hatchling** (generate; `variations.variations.variant-3`): A bunny Hatchling asleep in the hollow, ears folded back on the rim.
- **Bunny Bloom** (generate; `variations.variations.variant-4`): A bunny Bloom asleep under folded dandelion-fluff wings over the lowered side, a seed or two drifted onto the cushion.
- **Axolotl Hatchling** (generate; `variations.variations.variant-5`): An axolotl Hatchling asleep in the hollow, tail curled, frills resting on the rim.
- **Axolotl Bloom** (generate; `variations.variations.variant-6`): An axolotl Bloom asleep with its petal-veil gills on the rim and its folded fin-wings over the lowered side.
- **Garden rest** (generate; `variations.variations.variant-7`): The outdoor copy of the nest on a low woven mat in the garden grass in daylight, a bear Budling dozing in it under a tree.
- **Production notes**: provisional sizes and companion estimates, the three settings, the kneeling space, and that the garden copy is a resting spot only, never the growth bed.

### 5. Palette

The accepted COL-014 palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved; here the willow |
| Cream wool | `#F3E3C8` | COL-014, accepted; the cushion |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted; the rim |
| Moss sage | `#918A59` | LM-04 / COL-013; the knit's vine |
| Muted brass | `#C98D36` | ARC-001, approved |

### 6. Review gate

- The nest and knit match the accepted COL-014 designs exactly, at all three settings.
- Every family at every stage lies inside the cushion, with tails, ears, frills and folded wings resting on or over the rim, never through it.
- Each companion matches its accepted concept sheet (CH-04 to CH-07, CH-28 to CH-35).
- The kneeling space in front of the nest is clear.
- No other furniture designed here; no text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: companion sizes are estimates until the Blooms are modelled; the greybox checks the nest against the real meshes.
- Non-blocking: the Dressing Nook beside the bed is FUR-018's sheet.

## Image-generation brief

The round woven-willow nest from the accepted bedroom sheet, with its deep cream cushion and soft rose rim, in the companion nook under a round window, on warm parchment in soft light. Show it empty from every side, then with a sleeping bear at each stage (a Hatchling in the snug inner ring, a Budling curled in the whole nest, a Bloom sheltered under folded leaf wings over the lowered rim), a Budling climbing in, and a player kneeling to tuck the little knit blanket over a Hatchling in the moonlight. Then the fox, bunny and axolotl asleep as Hatchlings and Blooms, and a copy of the nest resting in the garden. No text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: the Dressing Nook focus sheet (FUR-018). No game change.

## Review record

Founder accepted both Growth Bed pages on 2026-12-20 after independent visual review. Approved for concept art only. The approved cottage plan controls placement; the drawings and character envelopes are illustrative. The garden copy is a daytime rest, not the main growth bed. Mesh fit, wing and frill clearance, and animation remain unverified. No game changes.

- Page 1: [FUR-002-growth-bed-r01.png](../../places/FUR-002-growth-bed-r01.png) · SHA-256 `46151250104db4eee2da3225a1e9e037933e6a2132262c612f82dbd70082c034`.
- Page 2: [FUR-002-growth-bed-r01-page-2.png](../../places/FUR-002-growth-bed-r01-page-2.png) · SHA-256 `a46b8c1f728d61fadf0df2995e8976e37c0e94e91190954d1c1d5491b53a8362`.
