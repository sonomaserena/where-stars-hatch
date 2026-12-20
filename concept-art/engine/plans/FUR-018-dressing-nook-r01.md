# FUR-018 — The Dressing Nook | Focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("Start the Dressing Nook"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `FUR-018-dressing-nook`, focus sheet, required; category furniture; Studio family `object-turnaround@1`. Primary subject FUR-018 Dressing mirror and clothing hooks kit. Context subjects, keeping their own IDs: FUR-002 Companion cushion (the growth bed), DEC-018 Knitted companion rug. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the Dressing Nook as a separate sheet.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/FUR-018-dressing-nook-r01.png` and `-page-2.png`.
- Previous revision: none. Follows the [growth bed](FUR-002-growth-bed-r01.md) and [textiles](COL-034-overview-r01.md) plans and the accepted stair and cupboard on the interior.
- Structured brief: [FUR-018-dressing-nook-r01.json](FUR-018-dressing-nook-r01.json). Panel guide: [FUR-018-dressing-nook-r01.guide.json](FUR-018-dressing-nook-r01.guide.json).
- Source revision: `96482b4c270eaa8967d9c6e0b3b2759d3eee5862`. Decisions D-016, D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The companion's corner for getting dressed: a mirror, tiny hangers and a knitted rug beside its bed ([game design, The Dressing Nook](../../../design/game-design.md#the-dressing-nook)). It isn't a room. Any clothing fits any creature. The first time, each companion reacts in one of four ways: looking up to see its own hat, snuggling into a scarf, disappearing inside an oversized sweater, or greeting its reflection. The scarves and tiny hats Mrs. Birdsong knits from untangled yarn hang here, by the bed. Tapping the mirror opens the Dressing Table for the companion.

The clothes themselves are designed with the wardrobe (COL-025). This sheet shows a plain knit scarf, a tiny hat and an oversized sweater only as stand-ins, so the hangers and reactions read.

Sources, inspected by Claude Code on 2026-12-20:

- `concept-art/places/ARC-001-interior-r01.png` (SHA-256 `fbfcaeec…c5b4`), accepted. The companion nook 25°–52° under the round window; the stair rising from 55° along the right wall with the built-in cupboard under its low end.
- `concept-art/places/COL-014-overview-r01.png` (`adadaa01…a7c9`), accepted. The nest and the furniture family.
- `concept-art/companions/CH-04` to `CH-07` and `CH-28` to `CH-35`, accepted. The four families at their stages.

### 2. What was measured

Measured on plan by Claude Code, provisional, against the r02 geometry:

- The nook's wall is almost all window. The round window spans about 30°–46°, leaving strips of about 0.3 m either side, too narrow for a mirror and a rail.
- The nest fills the nook's floor, and the 0.9 m kneeling space in front of it must stay clear. A freestanding mirror on the door side lands in the kneeling space or the entry path.
- On the other side, the stair starts at 55°, and its foot needs a clear approach from the room.
- The stair's built-in cupboard sits right beside the nook. Its room-facing side runs from about 62° to 80°, and its height under the treads rises from about 0.3 m to about 0.95 m. Its door, at about 70°–80°, is about 1.7 m from the nest's centre, a few small steps.

So the Dressing Nook wraps the corner without taking any floor. The stair cupboard becomes the companion's little wardrobe, with a round mirror on its door. A peg rail above the nest shows off the knitted things by the bed.

### 3. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| FUR-018 Mirror door | The stair cupboard's door at about 70°–80°, honey planks to match the stair, its top following the treads' slope. A round mirror set into its face low down, at companion height, in a honey frame with a thin painted rim of small flowers. A wooden turn-button latch a paw can push, and a small brass knob for a hand. | Door about 0.46 wide × 0.5–0.95 high; mirror 0.4 across, centre +0.4 |
| FUR-018 Little wardrobe | Inside the cupboard: a short honey rail with tiny honey-wood hangers on brass hooks, a row of hat pegs on the back, a shallow shelf for folded scarves. | Rail 0.4 long at about +0.55; hangers 0.2 across |
| FUR-018 Peg rail | A honey-wood rail with small turned pegs, fixed at the picture-rail line round the nook above the round window, from which the finished scarves and hats hang. | About 1.2 m of arc at +2.1, pegs 0.15 apart |
| FUR-002 Growth bed | As accepted, in the nook under the window. | 1.2 m across |
| DEC-018 Knitted rug | The chunky cream-and-rose knit from COL-034, under the nest's front edge, reaching toward the mirror door. | 1.0 m across |
| Stand-in clothes | A plain knit scarf, a tiny knit hat with a pompom and an oversized knit sweater, in the house palette. Real designs come from COL-025. | Companion-sized |

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 7; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, and share one light, one parchment ground and one scale with the accepted interior and nest.

**Page 1 — Views, states and construction**

- **Mirror door** (generate; `object.turnaround.front`): The stair cupboard's door straight on, closed: honey planks, sloping top under the treads, the low round mirror in its painted honey frame, the turn-button latch and brass knob.
- **Door open** (generate; `object.turnaround.three-quarter`): The same door swung open from the front left: inside, a short rail with tiny honey hangers holding a stand-in scarf and sweater, a hat on a peg at the back, a folded scarf on the shelf.
- **Under the stair** (generate; `object.turnaround.side`): The stair's low end from the room, the cupboard beneath it with the mirror door, the nook and nest just to its left.
- **Peg rail** (generate; `object.turnaround.back`): The rail of turned pegs above the round window, two stand-in scarves and a tiny hat hanging from it over the nest.
- **Plan** (supplied; `object.turnaround.top`): Plan of the cupboard under the stair's low end, the door's swing and the rail inside, with sizes.
- **Hello, you** (generate; `object.states.state-1`): A bear Hatchling on the knitted rug, nose to the low round mirror, greeting its reflection.
- **Whose hat?** (generate; `object.states.state-2`): A fox Hatchling in a tiny knit hat, looking up and up to see it.
- **Snug** (generate; `object.states.state-3`): A bunny Hatchling snuggled deep into a knit scarf, only its eyes and ears showing.
- **Where did it go?** (generate; `object.states.state-4`): An oversized knit sweater on the rug with an axolotl Hatchling's frills and tail poking out of it.
- **In the nook** (supplied; `object.contact.underside`): Plan of the nook and the stair's foot: nest at 38°, knitted rug, the 0.9 m kneeling space, the cupboard door at 70°–80° and its swing, the stair foot's clear approach, the peg rail line, and the entry path, all kept clear.
- **At the mirror** (supplied; `object.contact.grip`): Elevation of the mirror door with Hatchling, Budling and Bloom envelopes standing in front (estimates), their eye lines against the mirror, the latch and knob heights, and the rail and pegs inside.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll kneeling at the open cupboard holding out a tiny knit scarf, a bear Budling beside them turning to look at itself in the round mirror.
- **Materials**: seven swatches, §5.
- **Mirror frame** (generate; `object.details.detail-1`): Close view of the round mirror's honey frame and its thin painted rim of small flowers.
- **Tiny hanger** (generate; `object.details.detail-2`): Close view of a tiny honey-wood hanger on its brass hook holding a folded stand-in sweater.
- **Paw latch** (generate; `object.details.detail-3`): Close view of the wooden turn-button latch, worn smooth, and a small paw pushing it.
- **Hat peg** (generate; `object.details.detail-4`): Close view of a turned peg on the rail above the window with a tiny knit hat hanging from it.
- **Rug edge** (generate; `object.details.detail-5`): Close view of the knitted rug's edge meeting the foot of the mirror door.

**Page 2 — Variations**

- **A Bloom at the mirror** (generate; `variations.variations.variant-1`): A bear Bloom with its leaf wings folded, wearing a knit scarf, looking at itself in the low mirror, showing the mirror suits a grown companion too.
- **First visit** (generate; `variations.variations.variant-2`): The cupboard open and nearly empty: bare tiny hangers and one folded scarf.
- **Much later** (generate; `variations.variations.variant-3`): The cupboard open and full: hangers of little knits, hats on every peg.
- **By the bed** (generate; `variations.variations.variant-4`): The peg rail over the nest hung with several finished scarves and hats, a companion asleep in the nest below.
- **Production notes**: the measurements in §2, the stand-in clothes, and that tapping the mirror opens the Dressing Table for the companion.

### 5. Palette

The accepted COL-014 palette and one proposed value for glass.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted |
| Moss sage | `#918A59` | LM-04 / COL-013 |
| Muted brass | `#C98D36` | ARC-001, approved |
| Mirror glass | `#D9DEE3` | Proposed in this plan: a soft silvered glass, never a hard chrome |

### 6. Review gate

- The stair, cupboard, nook, window and nest match the accepted interior and nest.
- The nook floor, the kneeling space, the stair foot and the entry path stay clear.
- The mirror sits low enough for a Hatchling and still works for a Bloom.
- Each companion matches its accepted concept sheet; the clothes read as plain stand-ins.
- No other furniture designed here; no text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: the companion clothes and accessories are COL-025's to design.
- Non-blocking: companion sizes are estimates until the Blooms are modelled.

## Image-generation brief

The companion's dressing corner in the round cottage, on warm parchment in soft light: the honey-wood cupboard under the stair's low end with a small round mirror set low in its door, opening onto tiny hangers and hat pegs, and above the companion's round willow nest a rail of turned pegs hung with little knitted scarves and hats. Show four Hatchlings, one from each family, meeting clothes for the first time (one greeting its reflection, one looking up at its own hat, one snuggled into a scarf, one lost inside an oversized sweater), a player kneeling with a tiny scarf, and the cupboard empty at first and full much later. No text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: the correspondence focus sheet (FUR-012), then the correspondence displays (COL-047) and the Starpost system (PRP-024). No game change.

## Review record

Founder accepted both Dressing Nook pages on 2026-12-20 after independent visual review. Approved for concept art only. The cottage brief and diagrams govern placements and access, not the render perspectives; open-door views vary apparent handing and overlap with the rug. The garments are stand-ins, not acceptance of wardrobe designs. Mirror sightlines, door swing, fit, and interactions remain unverified. No game changes.

- Page 1: [FUR-018-dressing-nook-r01.png](../../places/FUR-018-dressing-nook-r01.png) · SHA-256 `5f360c0909fc8e9722e0ebff04f58c747a8792c3c312ea598abac471534797f9`.
- Page 2: [FUR-018-dressing-nook-r01-page-2.png](../../places/FUR-018-dressing-nook-r01-page-2.png) · SHA-256 `84c2645f7627a859cb4daed3d734032576013d09710558e179853827dfbfe3d1`.
