# PRP-013 — The Saturn clock | Clock motion focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `PRP-013-clock-motion`, focus sheet, required; category prop; Studio family `object-turnaround@1`. Subject PRP-013 Clock. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the clock as a separate sheet, and the Saturn encounter in [§6](../../../design/cottage-spec.md#6-little-moments-of-discovery).
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-013-clock-motion-r01.png` and `-page-2.png`.
- Previous revision: none. The clock is as accepted on [COL-033](COL-033-overview-r01.md); this sheet shows how it moves, sounds and hides its discovery, and proposes where it hangs.
- Structured brief: [PRP-013-clock-motion-r01.json](PRP-013-clock-motion-r01.json). Panel guide: [PRP-013-clock-motion-r01.guide.json](PRP-013-clock-motion-r01.guide.json).
- Source revision: `3888c15`. Decisions D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Saturn's object is the house clock: a carved honey-wood wall clock with a crest of wheat ears, a round brass face, and a brass pendulum swinging behind a narrow pane of glass. It is the slow heartbeat of the room. It keeps the player's own local time, ticks softly by the fire and asks nothing.

It also keeps a secret. The pendulum's brass bob carries a small engraved sprig of wheat. One day the companion sits on the hearth and stares up at it, swaying its head in time. If the player looks closer and opens the little glass door, the wheat turns out to hide something more: a tiny ringed planet tucked among the ears, and behind the bob, a found thing waiting. That is the Saturn moment the cottage specification asks for.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/places/COL-033-overview-r01.png` (SHA-256 `ef4980a2…5242`), accepted: the clock (honey case, wheat-ear crest, brass face with notches and two hands, brass pendulum in a narrow glazed case, carved base) and the close view of the pendulum bob with its engraved wheat sprig.
- `concept-art/places/FUR-015-hearth-and-cake-r01.png` (`87d2bc01…b0ab`) and `COL-016-overview-r01.png` (`1b225247…4bd6`), accepted: the hearth and the kitchen wall either side of the proposed spot.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted: the back wall under the loft, the picture rail at +2.1 and the loft's underside at +2.3.

### 2. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| Case | As accepted: carved honey wood with a softly arched top and a crest of carved wheat ears, a round brass face above a narrow glazed pendulum case, a small carved base. | 0.3 wide × 0.75 high × 0.12 deep |
| Face | As accepted: a round brass face marked only by twelve notches, no numbers, with two slim brass hands. | 0.2 across |
| Pendulum | As accepted: a brass rod and a round brass bob engraved with a sprig of wheat. Hidden among the ears, small enough to see only up close, a tiny ringed planet. | Bob 0.07 across, swing about 0.08 each side |
| Glass door | The narrow glazed front of the pendulum case on two small brass hinges with a turn-button catch, so it can be opened to look closer. | 0.14 × 0.38 |
| Movement | Inside the case behind the face: honey-wood and brass wheels, never seen in play, drawn on the sheet for the modeller. It never needs winding. | — |

### 3. How it moves and sounds

- **Time.** The hands show the device's local time, moving once a minute. The clock is a quiet part of the room and never gates anything: no discovery, growth or delivery waits for an hour on it, as the cottage specification requires.
- **Pendulum.** Swings steadily, about one second each way, a small arc.
- **Sound.** A soft tick that belongs to the cottage soundscape, quieter at night while the companion sleeps. If sound is on, one low wooden chime on the hour, never at night. Muted with all sound, and never a reminder.
- **Reduced motion.** The pendulum rests at the bottom of its swing and the hands still move once a minute. The discovery works the same.
- **The Saturn moment.** Recurring, never timed: on some visit the companion sits on the hearth below the clock and watches the pendulum, swaying its head. Look closer → the glass door opens → the engraved wheat turns in the light and shows the tiny ringed planet → behind the bob rests a found thing. If the two charts have a real Saturn contact, that thing is its Orrery piece. If not, it is a clearly labelled symbolic memory or Bond Book page, never a claim about the charts. Missing it is fine; the companion comes back to watch on another visit.
- **Where it hangs.** Proposed on the back wall at about 200°, between the hearth (to 195°) and the kitchen's first plate rack (from about 208°), under the loft, hung from a batten with its top at +2.05 and its base at +1.3. It sits where the armchairs look and the companion can sit on the hearth beneath it. COL-033's zone map put it by the door, but the keepsakes wall is now full with the shelf, certificate, height marks and window, so it moves here. ARC-001-furnished places it exactly.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, numbers or glyphs, and match the accepted clock exactly.

**Page 1 — Views, states and how it works**

- **Front** (generate; `object.turnaround.front`): The clock straight on, as accepted: carved honey case with the wheat-ear crest, brass face with twelve notches and two hands, the narrow glazed case with the brass pendulum, the carved base.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same from the front left, showing the case's depth and the carved crest in relief.
- **Side** (generate; `object.turnaround.side`): From the side: the shallow case, the crest, the glass door's hinges.
- **Back** (generate; `object.turnaround.back`): From behind: the plain honey back with its hanging bracket.
- **Top** (supplied; `object.turnaround.top`): Plan and front elevation with sizes: case, face, pendulum swing arc, the glass door's opening.
- **Ticking** (generate; `object.states.state-1`): The clock on the cottage wall in daylight, the pendulum caught at one end of its swing.
- **Watched** (generate; `object.states.state-2`): A Hatchling sitting on the hearth's edge below the clock, head tilted, watching the pendulum swing.
- **Opened** (generate; `object.states.state-3`): The glass door open on its little brass hinges, the pendulum stilled in a hand, the bob turned toward the light.
- **Found** (generate; `object.states.state-4`): A small carved piece in the shape of a wheat ear resting in an open palm in front of the clock.
- **Inside** (supplied; `object.contact.underside`): Section through the case: the movement of honey-wood and brass wheels behind the face, the pendulum's suspension, the hanging bracket on its wall batten, the glass door's catch.
- **Motion and sound** (supplied; `object.contact.grip`): Timing diagram: the hands' minute step, the pendulum's one-second swing, the tick's day and night levels, the hourly chime with its night silence, and the reduced-motion still pendulum. Then the Saturn sequence: watch → look closer → open → turn → found.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll standing by the hearth, looking up at the clock with one hand on the glass door, and a bear Budling sitting at their feet swaying its head with the pendulum.
- **Materials**: six swatches, §5.
- **The face** (generate; `object.details.detail-1`): Close view of the brass face: twelve small notches and two slim hands, no numbers.
- **The crest** (generate; `object.details.detail-2`): Close view of the carved wheat ears across the arched top.
- **The bob** (generate; `object.details.detail-3`): Close view of the pendulum bob, as accepted, with its engraved wheat sprig.
- **Among the wheat** (generate; `object.details.detail-4`): Closer still: the tiny engraved ringed planet hidden among the wheat ears, catching the light.
- **The catch** (generate; `object.details.detail-5`): Close view of the glass door's small brass hinge and turn-button catch.

**Page 2 — Variations**

- **By the hearth** (generate; `variations.variations.variant-1`): The clock on the back wall between the stone breast and the kitchen's plate rack, the armchairs in the foreground, daylight.
- **Firelight** (generate; `variations.variations.variant-2`): The same at evening, the brass face and pendulum glowing in the fire's light.
- **Night** (generate; `variations.variations.variant-3`): Late night, the room dim, the companion asleep in the nook in the distance, the pendulum still in moonlight as in reduced motion.
- **Seen from the rug** (generate; `variations.variations.variant-4`): The view from the living rug looking up at the clock, the Hatchling on the hearth below it, small and patient.
- **Production notes**: the clock keeps local time and never gates anything; the engraving is a picture, not a symbol; a symbolic alternative replaces the Saturn piece when the charts have no Saturn contact.

### 5. Palette

The accepted palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Muted brass | `#C98D36` | ARC-001, approved; face, pendulum, hinges |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender |
| Dusty rose | `#D49A9C` | COL-014, accepted |
| Moss sage | `#918A59` | LM-04 / COL-013 |

### 6. Review gate

- The clock is the accepted clock, unchanged apart from the glass door's hinges and the tiny ringed planet among the wheat.
- No numbers, signs or readable writing.
- Motion, sound and reduced motion are shown as one calm rhythm.
- The Saturn moment needs no real-world time and has a labelled alternative.
- Review once, then file.

## Open items

- Non-blocking: ARC-001-furnished places the clock at about 200°; if that wall is needed for the kitchen, the next spot is the chimney breast's left cheek.
- Non-blocking: tick and chime sounds are recorded or made under the Sound Conservatory's rules.

## Image-generation brief

The accepted carved honey-wood wall clock of a round storybook cottage, from the same hand as the honey furniture, on warm parchment in soft light: a crest of wheat ears, a round brass face with notches and two hands and no numbers, a brass pendulum swinging behind a narrow pane of glass. Then it in the house: hanging beside the stone hearth, a small companion sitting below it watching the pendulum, the little glass door opened and the brass bob turned to the light to show an engraved wheat sprig with a tiny ringed planet hidden among the ears. No text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: PRP-014 bowl, then the three whole-house ARC-001 sheets. No game change.

## Review record

Founder accepted both Saturn Clock pages on December 20, 2026 Pacific, after independent visual review of the exact images. Concept art only. The accepted wheat crest, numeral-free brass face and round pendulum bob govern appearance. The close-up shows a tiny ringed planet within the engraved wheat. Discovery does not depend on the hour, and the symbolic alternative applies without a real Saturn contact. Runtime fit, motion, interaction and the proposed chime are not verified by these images. The existing quieter clock loop, audio choices and game were not changed.

- [Page 1 — The Saturn Clock](../../places/PRP-013-clock-motion-r01.png)
- [Page 2 — The Quiet Secret by the Fire](../../places/PRP-013-clock-motion-r01-page-2.png)
