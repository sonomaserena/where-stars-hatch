# PRP-014 — The Neptune bowl | Aquatic bowl focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `PRP-014-aquatic-bowl`, focus sheet, required; category prop; Studio family `object-turnaround@1`. Subject PRP-014 Aquatic bowl. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the bowl as a separate sheet, and the Neptune encounter in [§6](../../../design/cottage-spec.md#6-little-moments-of-discovery).
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-014-aquatic-bowl-r01.png` and `-page-2.png`.
- Previous revision: none. The bowl is as accepted on [COL-033](COL-033-overview-r01.md); this sheet shows its small life and its discovery.
- Structured brief: [PRP-014-aquatic-bowl-r01.json](PRP-014-aquatic-bowl-r01.json). Panel guide: [PRP-014-aquatic-bowl-r01.guide.json](PRP-014-aquatic-bowl-r01.guide.json).
- Source revision: `0ba370b`. Decisions D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Neptune's object is a round glass bowl on the companion nook's windowsill, faintly sea-green, with a sprig of pondweed, a smooth stone and one small golden fish. It is the companion's television. A Hatchling will sit with its nose against the glass for as long as the fish keeps circling, and the fish, being polite, circles.

The bowl asks nothing of anyone. The fish never gets hungry, ill or old, and the water never clouds. It is gentle ambient life, as the cottage specification puts it, and a dreamy one. On a misty morning the water holds more light than it should. If the player looks closer while the companion is watching, the smooth stone turns out to be a piece of sea glass. That is the Neptune moment.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/places/COL-033-overview-r01.png` (SHA-256 `ef4980a2…5242`), accepted: the bowl (round, faintly sea-glass tinted, on a little turned honey stand with bun feet, pondweed, a smooth grey stone, one small golden fish), and the with-a-resident scene with a bear companion on the sill beside it.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted: the round four-pane window at 38°, sill +0.8, reveal 0.25 m deep with a honey sill.
- `concept-art/places/FUR-002-growth-bed-r01.png` (`46151250…c034`), accepted: the growth bed in the nook below the window.

### 2. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| Bowl | As accepted: a round glass bowl with a wide mouth and a faint sea-glass tint. | 0.25 across, 0.2 high |
| Stand | As accepted: a little turned honey-wood stand on bun feet. | 0.2 across, 0.06 high |
| Inside | As accepted: clear water, one sprig of pondweed, a smooth stone. | — |
| Fish | As accepted: one small golden fish with soft rounded fins and a gentle face. Not a wildlife species and not a pet to tend; it belongs to the bowl. | About 0.05 long |
| Sea glass | Revealed in the discovery: the smooth stone, turned in the light, is a pebble of sea glass in the bowl's own tint. | About 0.03 |

### 3. How it lives

- **Where.** On the round window's honey sill at 38°, at +0.8, centred in the 0.25 m reveal, so the companion can sit on the sill or the bed's rim and see in. Light from the window falls through it onto the sill.
- **The fish.** Drifts slowly round the bowl, about one lap in eight seconds, pauses by the weed, turns at the glass. When the companion's nose comes to the glass the fish comes over and stays. At night it rests by the weed and barely moves.
- **The water.** The weed sways a little. A soft ripple of light from the window lies on the sill beside the bowl.
- **Never a chore.** No feeding, cleaning or care. The fish cannot be lost, harmed or knocked over; the companion's play never tips the bowl. A tap on the glass makes the fish turn and look, nothing more.
- **Reduced motion.** The fish rests by the weed, the light on the sill is still, and the companion's watching is a still pose. The discovery works the same.
- **The Neptune moment.** Recurring, never timed. On some visit, often a misty morning, the companion sits nose to the glass and the water holds a soft, dreamy light. Look closer → the fish swims to the stone → the stone catches the light and shows itself as sea glass. If the two charts have a real Neptune contact, the sea glass is its Orrery piece. If not, it is a clearly labelled symbolic memory or Bond Book page. Missing it is fine; the companion comes back to watch another day.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text or symbols, and match the accepted bowl and fish exactly.

**Page 1 — Views, states and how it lives**

- **Front** (generate; `object.turnaround.front`): The bowl straight on, as accepted: faint sea-glass round bowl on its little turned honey stand, pondweed, smooth stone, one small golden fish side-on.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same from the front left, the fish turning toward the viewer.
- **Side** (generate; `object.turnaround.side`): From the side, the bowl's profile and wide mouth, the stand's bun feet.
- **Back** (generate; `object.turnaround.back`): From behind, through the glass: the weed and stone from the other side, the fish beyond.
- **Top** (supplied; `object.turnaround.top`): Plan and section with sizes: bowl, mouth, water line, stand, the fish's drifting loop, the sill depth it sits on.
- **Watching** (generate; `object.states.state-1`): A bear Hatchling sitting on the sill, nose to the glass, the fish come over to meet it nose to nose.
- **Resting** (generate; `object.states.state-2`): Night, the fish resting by the pondweed, moonlight through the round window, the bowl glowing faintly.
- **Misty morning** (generate; `object.states.state-3`): Early mist outside the round window, the water holding a soft dreamy light, the companion watching.
- **Sea glass** (generate; `object.states.state-4`): The stone turned in the light to show itself as a sea-glass pebble, the fish beside it.
- **On the sill** (supplied; `object.contact.underside`): Section through the round window's reveal: the honey sill at +0.8 and 0.25 m deep, the bowl centred on it, the curtain rod above, the growth bed below, the companion's sitting spot and sightline.
- **Its rhythm** (supplied; `object.contact.grip`): Timing diagram: the fish's eight-second lap, its pause by the weed, coming to the companion's nose, the night rest, the tap-on-glass turn, the still reduced-motion pose. Then the Neptune sequence: watch → look closer → the fish goes to the stone → sea glass.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll kneeling by the nook's bed, chin on folded arms on the sill beside the bowl, and a bear Budling next to them, both watching the fish.
- **Materials**: six swatches, §5.
- **The fish** (generate; `object.details.detail-1`): Close view of the small golden fish, soft rounded fins, a gentle face.
- **Pondweed** (generate; `object.details.detail-2`): Close view of the sprig of pondweed in the water.
- **The stone** (generate; `object.details.detail-3`): Close view of the smooth grey stone resting on the bowl's floor.
- **Light on the sill** (generate; `object.details.detail-4`): Close view of the soft ripple of window light through the bowl on the honey sill.
- **The stand** (generate; `object.details.detail-5`): Close view of the little turned honey stand and its bun feet under the glass.

**Page 2 — Variations**

- **In the nook** (generate; `variations.variations.variant-1`): The round window with the bowl on its sill and the growth bed below in daylight, seen from the room.
- **Asleep by it** (generate; `variations.variations.variant-2`): A misty morning, the Hatchling asleep curled on the sill beside the bowl, the fish keeping watch.
- **Winter** (generate; `variations.variations.variant-3`): Snow on the round window's panes, the bowl and fish warm inside in lamplight.
- **A Bloom's view** (generate; `variations.variations.variant-4`): A larger winged companion sitting on the bed's rim with its face level with the bowl, wings folded, watching the fish.
- **Production notes**: the fish needs no care and cannot be harmed; the sea-glass piece is an Orrery piece only for a real Neptune contact, otherwise a labelled symbolic memory; reduced motion stills the fish.

### 5. Palette

The accepted COL-033 palette.

| Swatch | Value | Source |
| --- | --- | --- |
| Sea glass | `#A9C9C2` | COL-033, accepted; the bowl's tint and the pebble |
| Honey wood | `#ECA140` | ARC-001, approved; stand and sill |
| Muted brass | `#C98D36` | ARC-001, approved; the fish's gold |
| Moss sage | `#918A59` | LM-04 / COL-013; pondweed |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender; dusk light |

### 6. Review gate

- The bowl and fish are the accepted ones, unchanged.
- It sits on the round window's sill with the companion able to watch it.
- Nothing about it reads as a chore or a pet in need.
- Reduced motion and the Neptune moment are shown, with the labelled alternative.
- No text.
- Review once, then file.

## Open items

- Non-blocking: the fish's swim and the light on the sill are tuned for phone performance in prototype.
- Non-blocking: the Bloom's sitting height is an estimate until the Bloom is modelled.

## Image-generation brief

The accepted round sea-glass fishbowl of a storybook cottage, from the same hand as the honey furniture, on warm parchment in soft light: a little turned honey stand, clear water, a sprig of pondweed, a smooth stone and one small gentle golden fish. Then it on the sill of a round four-pane window, a small bear companion sitting nose to the glass while the fish comes to meet it, a misty morning with dreamy light in the water, and the smooth stone turned in the light to show itself as a piece of sea glass. No text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. This completes the step 4 focus sheets. Next: the three whole-house ARC-001 sheets (furnished, synastry, atmosphere). No game change.

## Review record

Founder accepted both Neptune Bowl pages on December 20, 2026 Pacific, after independent visual review of the exact images. Concept art only. The accepted pale sea-green bowl on its turned honey stand contains one gold fish, one sprig and one pebble. The sea-glass reveal is an Orrery piece only for a real Neptune contact; otherwise it is a labelled symbolic memory. No care, failure or loss; reduced motion stills fish and light. Scale, fit, motion and interactions are not verified in the game. No game changes.

- [Page 1 — Neptune Bowl](../../places/PRP-014-aquatic-bowl-r01.png)
- [Page 2 — Neptune Bowl, states and discovery](../../places/PRP-014-aquatic-bowl-r01-page-2.png)
