# FUR-001 — Beds on the loft | Sleeping arrangements focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("Start the sleeping arrangements sheet."). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `FUR-001-sleeping-arrangements`, focus sheet, required; category furniture; Studio family `object-turnaround@1`. Primary subject FUR-001 Bed. Context subjects, keeping their own IDs: FUR-013 Personal storage chest, FUR-003 Blanket. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the human bed layouts as a separate sheet.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/FUR-001-sleeping-arrangements-r01.png` and `-page-2.png`.
- Previous revision: none. Refines the accepted [COL-014](COL-014-overview-r01.md), which designed the bed and blankets and set the loft layout, leaving this sheet to place the chests exactly.
- Structured brief: [FUR-001-sleeping-arrangements-r01.json](FUR-001-sleeping-arrangements-r01.json). Panel guide: [FUR-001-sleeping-arrangements-r01.guide.json](FUR-001-sleeping-arrangements-r01.guide.json).
- Source revision: `257e59f9e5343054410c5fa795b75efc665a03a9`. Decisions D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The two beds on the loft, how they sit under the roof, how a person gets in and out of them, and how each one becomes someone's own. The specification asks that personal beds and storage be equal and adaptable for friends, family, partners or other connections, and that the house never pretend the other person is there when they are not.

The bed and blankets are as accepted on COL-014 and are not redesigned. What this sheet adds is the exact layout, the two personal chests, the beds' states through a night, and the ways the pair can feel like friends' beds, a family's or a couple's.

Sources, inspected by Claude Code on 2026-12-20:

- `concept-art/places/COL-014-overview-r01.png` (SHA-256 `adadaa01…a7c9`) and `-page-2.png` (`9ab31dbd…d9cf1`), accepted. The bed: rounded honey frame on a solid base, low arched headboard with a round cut-out and a lavender tint panel, lower footboard, mattress, pillow; the checked quilt and the small leaf-vine knit; the loft layout, heads outward, feet toward the middle, a 0.7 m walkway along the rail. Its placement panel ghosted the chests at the head ends.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted. The loft deck, knee wall, dormers, rail, chimney breast and stair landing.

### 2. What was measured

Measured on plan by Claude Code, provisional, against the r02 geometry (room radius 3.5 m, loft edge 0.93 m behind the centre, breast centred 172°, landing to 124°):

- The accepted layout fits: right bed x 0.3 to 2.2 m, left bed x −2.2 to −0.3 m, both z −1.6 to −2.5 m. The right bed's head is about 0.1 m clear of the landing.
- The ghosted chest positions at the head ends do not both fit. Behind the left bed a chest fits; on the right the landing takes that space, and nothing 0.6 m or larger fits anywhere on the right except in the walkway. Equal chests therefore cannot go at the head ends.
- They fit at the foot ends. The feet of the two beds are 0.6 m apart in the middle of the loft, in front of the chimney breast. A slim chest at the foot of each bed fills that gap, the two chests meeting back to back, with about 0.25 m to the face of the breast.
- A double bed does not fit the loft beside the breast on either side. The two singles stay the arrangement for every kind of pair.

Headroom, from the roof's slope: about 2.5 m above the deck at the foot ends, where you stand and sit; about 1.4 m over the pillow at the head ends, enough to sit up in bed.

### 3. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| FUR-001 Bed | As accepted on COL-014: rounded honey frame on a solid base, low arched headboard with its round cut-out and tint panel, lower footboard, thick cream mattress and pillow. Two identical. | 1.9 × 0.9 m; mattress +0.45; headboard +0.75; footboard +0.55 |
| FUR-013 Personal chest | A slim honey-wood blanket chest standing across the foot of each bed: a lid with a rounded edge and a small brass catch, a painted front panel that takes the same tint as its bed's headboard, short turned feet. The two are identical and meet back to back between the beds. | 0.9 long × 0.3 deep × 0.45 high |
| FUR-003 Blankets | As accepted: the checked quilt on each bed, and the small leaf-vine knit, which can lie across both chests as a shared throw. | Quilt 2.0 × 1.4; knit 0.9 × 0.7 |
| Nightlight | The crescent nightlight from COL-033 on the sill of the dormer above each bed's head. | 0.15 m |

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, and share one light, one parchment ground and one scale with the accepted COL-014 bed.

**Page 1 — Views, states and construction**

- **Front** (generate; `object.turnaround.front`): One bed as accepted, made, seen from its foot: the low footboard, the slim chest standing across the foot with its brass catch and painted front panel, the arched headboard beyond with its round cut-out.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same bed and its chest from the front left, the checked quilt smooth, the pillow plumped.
- **Side** (generate; `object.turnaround.side`): The bed and chest from the side, the head end lower under a line of sloping roof, the foot end and chest under full height.
- **Back** (generate; `object.turnaround.back`): The bed from behind its headboard, showing the painted tint panel's back and the round cut-out.
- **Top** (supplied; `object.turnaround.top`): Plan of one bed with its chest, mattress, pillow and quilt, and the chest's lid swing.
- **Made** (generate; `object.states.state-1`): Both beds on the loft in daylight, made, chests closed, the knit folded on one of them, the chimney breast rising between.
- **Turned down** (generate; `object.states.state-2`): Evening: one bed's quilt turned back and the nightlight glowing on the dormer sill above its pillow; the other bed made and waiting, its nightlight dark.
- **Morning** (generate; `object.states.state-3`): The slept-in bed with the quilt thrown back and the pillow dented, dormer light falling on it; the other bed still neatly made.
- **Chest open** (generate; `object.states.state-4`): One chest's lid lifted at the foot of its bed, showing a folded spare blanket and a few personal things inside.
- **On the loft** (supplied; `object.contact.underside`): Loft plan to scale: the two beds and chests as measured in §2, the 0.7 m walkway along the rail, the stair landing and its 0.1 m clearance, the breast and its 0.25 m gap, the dormers, and the head-end chest positions that did not fit, crossed through.
- **Getting into bed** (supplied; `object.contact.grip`): Section across one bed under the roof: headroom about 2.5 m at the foot and 1.4 m over the pillow, a doll silhouette sitting on the foot end and one sitting up against the headboard, the mattress, footboard and chest heights.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll sitting on the foot of their bed under the full height of the roof, pulling a spare blanket from the open chest, the dormer above the pillow, the other bed made beyond the breast.
- **Materials**: six swatches, §5.
- **Headboard** (generate; `object.details.detail-1`): Close view of the arched headboard's round cut-out and its painted tint panel.
- **Chest lid** (generate; `object.details.detail-2`): Close view of the chest's rounded lid edge, the small brass catch and the top of its painted front panel.
- **Back to back** (generate; `object.details.detail-3`): Close view of the two chests meeting between the two footboards, the knit throw lying across both.
- **Dormer sill** (generate; `object.details.detail-4`): Close view of the crescent nightlight glowing on the dormer sill above a pillow.
- **Under the slope** (generate; `object.details.detail-5`): Close view of the pillow end tucked under the low roof, the headboard clearing the rafters.

**Page 2 — Variations**

- **Your colour** (generate; `variations.variations.variant-1`): One bed with its headboard panel, chest panel and pillow in a soft peach, as an example of one person's colour.
- **Their colour** (generate; `variations.variations.variant-2`): The other bed the same, in a soft lavender, as an example of the other person's colour.
- **Friends or family** (generate; `variations.variations.variant-3`): The two beds side by side on the loft, each in its own colour with its own quilt folded its own way, each chest closed.
- **Partners** (generate; `variations.variations.variant-4`): The two beds with matching quilts and the knit throw lying across both chests where the beds meet foot to foot.
- **Production notes**: the measurements in §2, the tint rule, and that the other person's bed is always made and waiting, never shown as slept in by someone who isn't there.

### 5. Palette

The accepted COL-014 palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender; COL-014 tint panel, accepted |
| Dusty rose | `#D49A9C` | COL-014, accepted |
| Moss sage | `#918A59` | LM-04 / COL-013 |
| Muted brass | `#C98D36` | ARC-001, approved |

### 6. Review gate

- The bed and blankets match the accepted COL-014 designs exactly.
- Both beds and chests are identical, and their positions match §2: heads outward under the slope, feet and chests meeting in the middle, the walkway clear along the rail.
- The tint colours are examples only; nothing about the pair is baked in.
- The other person's bed is never shown slept in when only one person is home.
- No other furniture designed here; no text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: the stair's low headroom at its top steps belongs to ARC-012-stair-clearance.
- Non-blocking: ARC-001-furnished and the greybox check this layout with the real meshes.

## Image-generation brief

The two honey-wood beds from the accepted bedroom sheet, on the loft under the sloping roof, heads tucked low beneath the dormers, feet meeting in the middle over two slim painted blanket chests standing back to back, the stone chimney rising between. Show one bed in its turnaround and through a night (made, turned down by the glow of a crescent nightlight, slept in at morning, its chest open), and then the pair as friends' beds and as partners' beds with a knit throw across both chests. Warm parchment, soft light, no text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: the growth bed focus sheet (FUR-002). No game change.

## Review record

Founder accepted both Beds on the Loft pages on 2026-12-20 after independent visual review. Approved for concept art only. The dimensioned plan controls the arrangement; the illustrative scenes simplify dormers, masonry and chest orientation, not new architecture or joinery. ARC-001 r02 governs the cottage shell; the temporary game layout was not used. Mesh fit, headroom, clearance and chest operation remain unverified. No game changes.

- Page 1: [FUR-001-sleeping-arrangements-r01.png](../../places/FUR-001-sleeping-arrangements-r01.png) · SHA-256 `0798ad99a934a4881a5963d160dabf2eed5fc413c7b9d3cec2545300e54fb056`.
- Page 2: [FUR-001-sleeping-arrangements-r01-page-2.png](../../places/FUR-001-sleeping-arrangements-r01-page-2.png) · SHA-256 `d4ba469a7fb0784f262fc3ebc3f0cb6f5457a1fa91fcfc6e7ed064829a45e57d`.
