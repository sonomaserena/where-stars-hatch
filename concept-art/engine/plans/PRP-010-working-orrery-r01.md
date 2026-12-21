# PRP-010 — The Garden Orrery | Working Orrery focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `PRP-010-working-orrery`, focus sheet, required; category prop; Studio family `object-turnaround@1`. Subject PRP-010 Garden Orrery. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the Garden Orrery as a separate sheet, and [§5](../../../design/cottage-spec.md#5-the-wheel-and-threads).
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-010-working-orrery-r01.png` and `-page-2.png`.
- Previous revision: none. The object is as accepted on [COL-033](COL-033-overview-r01.md) page 2; this sheet shows how it works.
- Structured brief: [PRP-010-working-orrery-r01.json](PRP-010-working-orrery-r01.json). Panel guide: [PRP-010-working-orrery-r01.guide.json](PRP-010-working-orrery-r01.guide.json).
- Source revision: `ec7d066`. Decisions D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The Garden Orrery is a little brass-and-honey machine that holds the two people's sky in one object. Its two rings are the two charts. Over many visits the player finds small carved pieces in the world: an acorn from the orchard, a pressed flower from Mrs. Birdsong, a star that fell into the pond. Each piece is one planet in one chart. When both pieces of a real contact between the two charts have been found, the player sets them on their rings and turns the rings until they sit just as they did in the sky. The model hums, the sun at its centre warms, and the garden memory tied to that contact plays again.

The first pair makes the Orrery a working keepsake. Every pair after it adds a memory. Nothing is locked behind it: Our Chart's wheel and list stay fully open from the start (cottage spec §5). Solo players can finish it, and an invited person can add their piece in their own time.

Sources, inspected by Claude Code on 2026-12-21:

- `concept-art/places/COL-033-overview-r01-page-2.png` (SHA-256 `2132b378…9a29`), accepted: the Orrery as an object. A round honey-wood base on bun feet with a groove round its rim holding small carved pieces (a star, an acorn, a flower, a leaf), a brass centre post topped by a gold sun, and two brass rings at different tilts, each carrying a small bead.
- [game design, The Garden Orrery](../../../design/game-design.md#the-garden-orrery) and [cottage spec §5](../../../design/cottage-spec.md#5-the-wheel-and-threads).
- `concept-art/places/FUR-012-correspondence-r01.png` (`94ea48c0…1e8c`), accepted: the writing desk under the stained glass at 285°, whose chair the Orrery must clear.

### 2. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| Base | As accepted: a round honey-wood base on four bun feet, its rim cut with a groove where found pieces wait. A small brass pointer stands at the front of the rim. | 0.4 m across, 0.07 high |
| Sun | As accepted: a brass post rising from the centre to a small gold sun. It warms softly when a pair is set right. | Post to +0.3 above the base |
| Two rings | As accepted: two brass rings, an inner and an outer, each turning on its own round the post. Each ring is cut with twelve small notches, with no signs or symbols, and one tiny star marks where it begins. A ring shows whose chart it is by a thin enamel band in that person's chosen colour. The two rings are the same weight and finish. Which chart sits inside is only a matter of whose view the player has chosen. | Inner 0.24, outer 0.34 across |
| Pieces | Small carved tokens, each a found thing: an acorn, a pressed flower set in resin, a fallen star, a leaf, a shell, a feather and so on. Each has a little peg underneath so it sits on a ring at its own notch. A found piece waits in the groove until it is placed. | About 0.03 m |
| Stand | A small round honey-wood stand on one turned pedestal with three curved feet, from the same hand as the accepted table. It holds the Orrery at a height a standing player can use and a companion can peer at from the floor. | Top 0.45 across at +0.7 |

### 3. How it works

- **Find.** Pieces come from contextual encounters, never from a shop or a grind. Each new piece appears in the groove with a soft click.
- **Place.** Lift a piece from the groove and set it on its own ring. It knows its notch and settles there.
- **Turn.** Turn each ring until its little star meets the brass pointer. With both stars home, the two pieces stand at the true angle between them in the sky: side by side for a conjunction, straight across for an opposition, and so on.
- **Remember.** When the pair is right, the rings give one soft chime, the sun warms, and the garden memory tied to that contact plays. Afterwards the rings drift very slowly, so the Orrery looks alive on the table.
- **Equal, solo and together.** Either player may place either person's piece once it is found. In a shared garden the other person can add theirs later, and a piece waiting for its partner shows as a single piece on its ring. Solo players reach every memory.
- **Calm and accessible.** Turning works by drag, by tap on two small arrow pegs, or by keyboard. Reduced motion sets the rings straight to their place with no drift and a still glow. A spoken line names the pair. No readable writing or signs appear on the object; the names are in the interface.
- **Where it stands.** On its stand in the reading corner, proposed at about 305°, 2.4 m from the centre, in front of the wall shelf. That keeps it about 0.35 m clear of the writing desk's chair when the chair is pulled out. ARC-001-furnished places it exactly with the reading chair and lamp.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, signs or symbols, and match the accepted Orrery exactly.

**Page 1 — Views, states and how it works**

- **Front** (generate; `object.turnaround.front`): The Orrery on its stand straight on, as accepted: honey base on bun feet with pieces in the groove, brass post and gold sun, the two brass rings at their tilts, the brass pointer at the front of the rim.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same from the front left, the stand's turned pedestal and three curved feet below.
- **Side** (generate; `object.turnaround.side`): From the side: the rings' tilts, the post, the base and the stand's height.
- **Back** (generate; `object.turnaround.back`): From behind: the back of the base, the rings' far curves, the pointer seen beyond the sun.
- **Top** (supplied; `object.turnaround.top`): Plan: base, groove, pointer, both rings with their twelve notches and start stars, a placed pair shown at a sample angle, sizes.
- **Waiting** (generate; `object.states.state-1`): Rings bare, a few found pieces resting in the groove, the sun quiet, daylight from the stained glass.
- **Placing** (generate; `object.states.state-2`): A doll's hand setting a small carved acorn onto the inner ring, a pressed-flower piece already waiting on the outer ring.
- **Turning** (generate; `object.states.state-3`): Both rings turned so their little stars meet the brass pointer, the acorn and the flower now standing side by side, a soft chime-like glow from the sun.
- **Working** (generate; `object.states.state-4`): Many pairs set on the rings, the sun warm, the rings drifting, the Orrery a lived-in keepsake in evening lamplight.
- **The mechanism** (supplied; `object.contact.underside`): Section through base and post: the two ring bearings, each ring's turning collar, the notches, the pointer, the groove, the pegs that seat a piece, and how the stand holds the base.
- **Turning a ring** (supplied; `object.contact.grip`): The three ways to turn: dragging a ring, tapping its two arrow pegs, and the keyboard, with the reduced-motion setting that places the rings directly, and the sequence find → place → turn → remember.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll standing at the Orrery turning the outer ring with one finger, a bear Budling on tiptoe at the stand's foot, chin up, watching the sun glow.
- **Materials**: six swatches, §5.
- **Sun** (generate; `object.details.detail-1`): Close view of the gold sun on its brass post, warm.
- **Notches and star** (generate; `object.details.detail-2`): Close view of a ring's small notches and the tiny star that marks its start meeting the brass pointer.
- **A piece** (generate; `object.details.detail-3`): Close view of a carved acorn piece with its little peg, seated on a ring.
- **The groove** (generate; `object.details.detail-4`): Close view of the base's rim groove with a fallen star, a leaf and a shell waiting.
- **Two colours** (generate; `object.details.detail-5`): Close view of the two rings' thin enamel bands, one lavender and one dusty rose as example colours, the same width and finish.

**Page 2 — Variations**

- **First pair** (generate; `variations.variations.variant-1`): Just one pair set, side by side, and the rest of the rings bare. The Orrery has just begun working.
- **Across the sky** (generate; `variations.variations.variant-2`): A pair standing straight across from each other on the two rings, an opposition, the sun between them.
- **Waiting for a partner** (generate; `variations.variations.variant-3`): One piece set on its ring and its partner's place still empty, as when the other person has not added theirs yet.
- **In the corner** (generate; `variations.variations.variant-4`): The Orrery on its stand in the reading corner in front of the wall shelf, the desk and stained glass beside it, the rug's edge in front.
- **Production notes**: no zodiac signs, glyphs or readable writing on the object; real chart data is never shown in art; ring colours are examples; exact interaction timing is tuned in prototype.

### 5. Palette

The accepted palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Muted brass | `#C98D36` | ARC-001, approved; rings, post, pointer |
| Cream wool | `#F3E3C8` | COL-014, accepted; the pieces' pale carving |
| Lavender | `#A99BC9` | ARC-001 door lavender; example ring band |
| Dusty rose | `#D49A9C` | COL-014, accepted; example ring band |
| Moss sage | `#918A59` | LM-04 / COL-013; leaf pieces |

### 6. Review gate

- The Orrery is the accepted one, unchanged.
- The two rings read as equal; neither person's chart looks primary.
- No signs, glyphs or readable writing anywhere.
- The four steps, find, place, turn and remember, are clear from the sheet.
- Reduced-motion and non-drag turning are shown.
- Review once, then file.

## Open items

- Non-blocking: exact turning feel, chime and drift speed are tuned in prototype.
- Non-blocking: ARC-001-furnished places the stand with the desk chair, reading chair and lamp.
- Non-blocking: which encounters give which pieces belongs to the Little Moments of Discovery design, not this sheet.

## Image-generation brief

The accepted Garden Orrery from the same hand as the honey-wood furniture, on warm parchment in soft light: a round honey base on bun feet with small carved found pieces waiting in its rim groove, a brass post holding a gold sun, two brass rings turning on their own, standing on a small round honey pedestal stand. Then it working: an acorn set on one ring and a pressed flower on the other, the rings turned until two tiny stars meet a brass pointer, the sun glowing warm, and a doll turning a ring while a small bear companion watches from the floor. No text, signs or symbols.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: PRP-013 clock, PRP-014 bowl, then the three whole-house ARC-001 sheets. No game change.

## Review record

Founder accepted both Garden Orrery pages on December 20, 2026 Pacific, after independent visual review of the exact images. Concept art only. The accepted COL-033 reference and turnaround govern the finish. The pair, opposition, and waiting examples are invented; no individual chart data appears. Solo access and reduced-motion alternatives are design intent. In-game fit, dimensions, timing, sound and interaction are unverified. No game implementation or deployment is implied.

- [Page 1 — The Working Garden Orrery](../../places/PRP-010-working-orrery-r01.png)
- [Page 2 — When the Sky Lines Up](../../places/PRP-010-working-orrery-r01-page-2.png)
