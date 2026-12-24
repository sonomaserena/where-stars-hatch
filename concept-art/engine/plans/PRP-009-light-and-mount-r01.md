# PRP-009 — Nightlight and Lamp | Light and mount r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Actually since it's only 2 left just do them. One at a time"). That message also selects this conditional sheet and authorizes generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `PRP-009-light-and-mount`, conditional, selected by the founder on 2026-12-24; category prop; Studio family `object-turnaround@1`.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-009-light-and-mount-r01.png` and `-page-2.png`.
- Previous revision: none. It adds to the approved [COL-019 Practical lights](COL-019-overview-r01.md) and [COL-033 Planetary furnishings](COL-033-overview-r01.md), which stay the references for both lights.
- Structured brief: [PRP-009-light-and-mount-r01.json](PRP-009-light-and-mount-r01.json). Panel guide: [PRP-009-light-and-mount-r01.guide.json](PRP-009-light-and-mount-r01.guide.json).
- Source revision: `f820937`. Decisions D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

The house has two lights somebody touches every evening: the crescent nightlight above each bed, and the pleated lamp by the reading chair. The approved sheets show what they look like. This one shows them from every side, where they stand, how a hand turns them on, and what the evening is like around them. Its line is "Enough to see by."

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/COL-033-overview-r01.png` (`ef4980a2…0a185242`): both lights, the reading chair and the player doll reading under the lamp.
- `concept-art/places/COL-019-overview-r01.png` (`4acf8fe9…e448b4d5`): both lights, off and on.
- `concept-art/places/FUR-001-sleeping-arrangements-r01.png` (`0798ad99…e54fb056`): the nightlight on its dormer sill, the beds and the loft.
- `concept-art/places/ARC-001-exterior-r01.png` (`98a57c39…74e7fe36`): the cottage, with its two dormers at the back.
- `concept-art/companions/CH-05-hatchling-turnaround-r01.png` (`8d779baf…a23bfb55`): the bear hatchling.
- `concept-art/environment/WLD-002-anatomy-motion-r01.png` (`e166ad30…430ac682`): the moth.
- Written: [COL-033](COL-033-overview-r01.md) for sizes and places, [ARC-001 furnished](ARC-001-furnished-r01.md) for the lamp beside the left armchair and a nightlight on each dormer sill.

Not drawn again here: the candle, the fairy lights and the paper lanterns. COL-034 already shows where each of those goes. The star lantern has its own sheet, PRP-008.

### 2. What stays exactly as accepted

- **PRP-019 Crescent nightlight.** A pearl-glazed ceramic crescent with fine crackle, a painted spray of leaves, rose flowers and gold buds up its left side, a small round pearl resting in its lap, and a round honey-wood foot. 0.15 m tall. One above each bed, exactly alike.
- **PRP-020 Warm pleated lamp.** A turned honey-wood stem on a stepped round foot, a deep butter-cream pleated shade with a small leaf stitched along its scalloped rose-corded hem, warm gold inside, a brass bead chain with a round end. 1.45 m tall, the shade 0.45 m across. It stands beside the left armchair.
- The two keep the model IDs they already have. The mounts need none of their own: one belongs to the windowsill, and the lamp stands on its own weight.

### 3. What is new

**Its own place on the sill.** Each dormer sill has a shallow round hollow, worn smooth, exactly the size of the nightlight's foot. The crescent sits down into it, so an elbow or a paw won't nudge it off onto somebody's pillow.

**Goodnight.** You touch the pearl and it wakes slowly, over about a breath. Later, when the room is asleep, it sinks to an ember. In the morning it has gone out by itself. Nobody has to remember.

**One more flower.** The painted spray goes on round the back of the crescent, where it faces the window, and ends in one more flower. You'd only know if you picked it up. On the bottom, under the foot, there's a felt pad and two very small stars.

**Somebody's looking in.** On a warm night a moth comes up to the outside of the glass and looks at the nightlight for a long time.

**On. Off. On.** The bear hatchling has discovered the lamp's chain.

**Best from the floor.** The gold inside of the shade is stitched all over with tiny stars, two of them larger than the rest. Nobody standing up has ever seen them. The hatchling has.

**Without getting up.** The chain hangs where a person in the armchair can just reach it, if they lean, and they will always lean.

**After dark.** From the garden behind the house, two small lights under the roof.

**The sizes.** For a 1.7 m doll: nightlight 0.15 m on a sill 0.85 m above the loft floor and 0.2 m deep; its foot is 0.07 m across, in a hollow about 5 mm deep. Lamp 1.45 m, its foot 0.3 m across, the hem of the shade at 1.1 m and the end of the chain at 0.9 m. These are starting proportions, not measurements.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 4, `materials` 6; variations with `variations` 6. Diagrams are supplied vector drawings drafted from §2 and §3. Generated panels carry no text, letters or numbers.

**Page 1 — The nightlight**

- **Front** (plate turn; `object.turnaround.front`): The crescent nightlight, unlit, straight on: pearl-glazed crescent open to the right, painted spray up its left side, the small round pearl in its lap, round honey-wood foot.
- **Three-quarter** (plate turn; `object.turnaround.three-quarter`): The same turned a little, showing how plump the crescent is and how the pearl sits in a shallow dip.
- **Side** (plate turn; `object.turnaround.side`): The same from its closed side: the rounded back of the crescent like a smooth egg shape on its foot, the painted spray curving round it.
- **Round the back** (plate turn; `object.turnaround.back`): The same from behind, so the crescent opens to the left: the spray comes round the edge and ends in one single rose flower on an otherwise plain back.
- **Top** (plate turn; `object.turnaround.top`): The same from straight above: a slim curved almond of pearl glaze, the round pearl resting in its lap, the edge of the round foot showing beneath.
- **All day** (plate night; `object.states.state-1`): Tall view of the nightlight unlit on its honey-wood dormer sill, soft morning light and green treetops outside, the arched lavender headboard and cream pillow below.
- **Goodnight** (plate night; `object.states.state-2`): The same view at dusk, one of the doll's fingers just touching the pearl, which is beginning to glow.
- **All night** (plate night; `object.states.state-3`): The same view in deep night with stars outside, the pearl a low warm ember, somebody's dark hair bun showing above the quilt.
- **Morning** (plate night; `object.states.state-4`): The same view at sunrise, the pearl out, the quilt thrown back, a dent in the pillow.
- **Underneath** (supplied; `object.contact.underside`): The foot from below with its felt pad and two tiny stars, and under it a cut through foot, hollow and sill.
- **Reaching it** (supplied; `object.contact.grip`): Section at the head of the bed: mattress, pillow, headboard, sill, nightlight, window and roof slope, a doll sitting up with an arm out.
- **Last thing** (plate night; `object.scale.with-resident`): The accepted player doll sitting up in bed under the lavender quilt, warm in the nightlight's glow, looking up at it on the sill beside them.
- **In its lap** (plate close; `object.details.detail-1`): Very close view of the glowing pearl in the curve of the crescent, light spreading through crackled pearl glaze.
- **Its own place** (plate close; `object.details.detail-2`): Close view of the honey-wood sill in daylight with the shallow round hollow worn into it and the nightlight set down just beside it.
- **One more flower** (plate close; `object.details.detail-3`): Close view of the crescent's plain back with one small painted rose flower and two leaves.
- **Somebody's looking in** (plate close; `object.details.detail-4`): Night, seen from inside: the lit nightlight on the sill, and close up against the outside of the window glass the approved moth, looking in.
- **Materials**: six swatches, §5.

**Page 2 — The lamp**

- **Off** (plate lamp; `variations.variations.variant-1`): Tall view of the pleated lamp unlit by day, alone on plain parchment.
- **On** (plate lamp; `variations.variations.variant-2`): The same lamp in the same place, lit, a soft round pool of warm light at its foot.
- **On. Off. On.** (plate lamp; `variations.variations.variant-3`): Evening in the reading corner: the bear hatchling, exactly as approved, stretched up on tiptoe on a knitted pouf beside the lamp with one paw round the end of the brass bead chain, face full of joy.
- **Best from the floor** (plate lamp; `variations.variations.variant-4`): Seen from low on the rug looking up: the bear hatchling lies on its back beside the lamp's foot, and above it the wide open underside of the lit shade shows a gold lining covered in tiny stitched stars, two larger than the rest.
- **Without getting up** (plate lamp; `variations.variations.variant-5`): The accepted player doll sunk deep in the rose armchair, book open in their lap, leaning over the arm at full stretch, fingertips just touching the end of the lamp's chain.
- **After dark** (plate lamp; `variations.variations.variant-6`): Night, from the garden behind the approved cottage: the dark rose-shingled roof with its two round-topped dormers side by side under a sky of stars, one tiny warm crescent light in each window.
- **Production notes** (`variations.production-notes.text`): Both lights change slowly, however often the chain is pulled. With reduced motion they change once and hold. The two nightlights are alike, and either can be on without the other. The mounts need no models of their own.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Pearl cream | `#F3E3C8` | Cream on COL-019; not final |
| Honey wood | `#ECA140` | COL-019; not final |
| Rose cord | `#D49A9C` | Dusty rose on COL-019; not final |
| Vine sage | `#918A59` | Moss sage on COL-019; not final |
| Bead brass | `#C98D36` | Muted brass on COL-019; not final |
| Window night | `#34365F` | Twilight indigo on WLD-002; not final |

### 6. Review gate

- Both lights are recognisably the approved ones, and the same in every picture.
- The pearl is round, small and always in the crescent's lap.
- The five views agree: open to the right in front, open to the left behind.
- The four sill pictures are one view.
- The hatchling, the doll, the moth, the bed and the cottage match their own sheets.
- The moth is outside the glass.
- Warm, small light with no glare or heavy bloom.
- No words. Review once, then file.

## Open items

- Non-blocking: the hollow in the sill, the flower on the back, the stars under the foot and the stars inside the shade are new here. If the founder approves the art, they become part of the lights.
- Non-blocking: how the light behaves in the game, and whether the chain can be reached, are untested.

The artwork came later the same day and is recorded below.

## Image-generation brief

Two small household lights in felt, turned wood, cloth and glazed ceramic, matching the approved Practical lights and Planetary furnishings sheets: a pearl-glazed crescent nightlight with a round pearl in its lap, on the sill of a dormer above a lavender bed, and a honey-wood lamp with a butter-cream pleated shade and a brass bead chain beside a rose armchair. Show the crescent from five sides, through a day and a night on its sill, and close up, with a moth looking in from outside the glass. Show the lamp off and on, the bear hatchling delighted by its chain, the same hatchling on its back looking up at stars stitched inside the shade, the player doll reaching for the chain from deep in the armchair, and the cottage's two dormers glowing after dark. Warm, small, steady light. Matte visible fibre, parchment ground for studies. No text.

## Handoff

Paint in ElevenLabs from the approved sheets, compose in the Studio family above, show the founder the finished pages, and file only on their approval.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Do you approve the Nightlight and Lamp sheet, so I can file it and start on the resident lineup, the last one?", she answered "Yes I approve".
- Claude Code painted 20 panels with ElevenLabs, at her direction, from this plan and her approved sheets for the lights, the furnishings, the beds, the cottage, the bear hatchling and the moth. The other 2 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/PRP-009-light-and-mount-r01.drawings.py), [Studio job](../../../studio-agent/jobs/PRP-009-light-and-mount-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `PRP-009-light-and-mount-agent-20261224-095557`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/PRP-009-light-and-mount-r01.png` (the nightlight): 7678897 bytes, SHA-256 `e28857af384e29b58b7f592d4dc0193224a510f00497bb5ad128fa735ed7460e`.
- `concept-art/places/PRP-009-light-and-mount-r01-page-2.png` (the lamp): 8442842 bytes, SHA-256 `2d350ad4447abb9ef7c701afce496055efcfe2684f91255b8a0e0e511a829248`.

**Read these with the pictures.**

- The two lights keep the model IDs they already had: PRP-019 for the nightlight and PRP-020 for the lamp. The mounts need none of their own.
- Claude Code finished four things by hand: the second large star inside the shade, the moth, whose legs came from an earlier painting, the two crescents in the garden picture, turned to face the right way from outside, and the three evening lamp pictures, narrowed by about 3% to fit their frames.
- The nightlight is painted large on its sill so that it reads. Follow the written size, 0.15 m.
- In "Reaching it" the dormer's ceiling is an assumption: the plain roof slope alone gives less headroom over the pillow. Check it when the loft is built.

This is concept art. Its sizes, its models and how it runs in the game are all still to be tested.
