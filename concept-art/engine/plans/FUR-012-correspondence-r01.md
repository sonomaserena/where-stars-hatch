# FUR-012 — The writing desk | Correspondence focus sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("start the correspondence plan"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `FUR-012-correspondence`, focus sheet, required; category furniture; Studio family `object-turnaround@1`. Primary subject FUR-012 Writing desk. Context subject, keeping its own ID: PRP-011 Mercury letters and writing set. Step 4 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence, which names the letter and writing desk as a separate sheet.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/FUR-012-correspondence-r01.png` and `-page-2.png`.
- Previous revision: none. Sits in the desk envelope drawn on the accepted [COL-015](COL-015-overview-r01.md) reading wall; the writing set is as planned on [COL-033](COL-033-overview-r01.md). The display board and memory arrangements follow on COL-047, the Starpost system on PRP-024.
- Structured brief: [FUR-012-correspondence-r01.json](FUR-012-correspondence-r01.json). Panel guide: [FUR-012-correspondence-r01.guide.json](FUR-012-correspondence-r01.guide.json).
- Source revision: `79c86d7639ff480560ee69745e932031f7a4deab`. Decisions D-027, D-030, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The cottage's writing desk, under the round stained glass in the reading corner, where a player can sit down to write a letter by hand. It is the house's anchor for Communication. [Starpost](../../../design/starpost.md) keeps every letter in one portable Correspondence Book that works anywhere, so the desk is never required. Reading, receiving and replying all work without it. It is the cosy way to do the same thing: sit, take out paper, write, seal it with wax, and send it.

The desk also keeps letters. Its pigeonholes hold the ones you want close, and its drawer keeps private ones private. Mercury's letters, quill and seal from the planetary family live on it.

Sources, inspected by Claude Code on 2026-12-20:

- `concept-art/places/COL-015-overview-r01.png` (SHA-256 `ab6e4634…286f`) and `-page-2.png` (`3f48607e…eebe`), accepted. The furniture family, the chair FUR-005 that also serves the desk, and the reading wall 268°–330° with the desk envelope under the stained glass between the bookcase and a wall shelf.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted. The round stained glass at 285° (sill 1.0, head 1.9) in amber, rose and lavender with two faint rings.
- [COL-033](COL-033-overview-r01.md), approved: the Mercury writing set (ribbon-tied letters, rose wax seal, quill in a brass-lidded ink pot, small brass seal, on a honey tray).

### 2. The pieces

| Piece | What it is | Provisional size |
| --- | --- | --- |
| FUR-012 Writing desk | A small honey-wood writing desk on four slender turned legs, its front edge gently curved. A writing surface inset with cream felt. Across the back, a low gallery of pigeonholes under a softly arched top, low enough to sit below the stained glass's sill. One wide shallow drawer with a brass knob and a small brass keyhole, for private letters. A thin painted band of small leaves along the gallery's arch. | 1.0 wide × 0.55 deep; desk top +0.75; gallery to +0.97 |
| PRP-011 Writing set | As planned on COL-033, on its honey tray at the desk's right. | Tray 0.3 × 0.2 |
| Chair | The accepted chair FUR-005 from COL-015, pulled up to the desk. Unchanged. | Seat +0.45 |

The paper is plain cream, the ink brown, the wax rose. Any writing on the page is drawn only as soft unreadable lines. Stationery, seals and stamps get their own sheets (COL-043, COL-044).

### 3. Where it goes and how it is used

- The desk stands against the wall at 285°, centred under the stained glass, between the bookcase (about 268°–278°) and the wall shelf near 307°, as the accepted reading wall places it. The gallery top stays under the 1.0 m sill, so the glass is never covered and its coloured light falls across the felt.
- The chair tucks in under the desk. Pulled out, it needs about 0.6 m behind it, clear of the Orrery's table and the reading lamp, which ARC-001-furnished places exactly.
- Sitting at the desk opens the Correspondence Book at a fresh page. Writing, sealing and sending happen there; the desk only shows it. Letters a player chooses to keep can rest in a pigeonhole or go into the drawer.

### 4. Exact Studio arrangement — object-turnaround@1

Two pages: views, states and construction with counts `states` 4, `details` 5, `materials` 6; variations with `variations` 4. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, and share one light, one parchment ground and one scale with the accepted COL-015 furniture.

**Page 1 — Views, states and construction**

- **Front** (generate; `object.turnaround.front`): The writing desk straight on, empty: slender turned legs, curved front, cream felt writing surface, the low arched gallery of pigeonholes with its painted leaf band, the wide drawer with brass knob and keyhole.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): The same desk from the front left with the accepted spindle-back chair tucked under it.
- **Side** (generate; `object.turnaround.side`): The desk from its side: the depth, the gallery's low profile, the turned legs.
- **Back** (generate; `object.turnaround.back`): The desk from behind: the plain honey back of the gallery and the drawer box.
- **Top** (supplied; `object.turnaround.top`): Plan of the desk: the felt, the gallery, the drawer's pull-out, the curved front, with sizes.
- **Tidy** (generate; `object.states.state-1`): The desk under the stained glass in daylight, the writing set on its tray, a few letters standing in the pigeonholes, the chair tucked in.
- **Writing** (generate; `object.states.state-2`): A sheet of cream paper on the felt, half covered in soft unreadable lines, the quill resting by the open ink pot, coloured light from the glass across the page.
- **Sealing** (generate; `object.states.state-3`): A folded letter with a dab of rose wax and the small brass seal pressed into it.
- **Drawer open** (generate; `object.states.state-4`): The drawer pulled out, holding two ribbon-tied bundles of kept letters, its little brass key in the lock.
- **Under the glass** (supplied; `object.contact.underside`): Plan and unrolled elevation of the reading wall 268°–318°: the desk centred at 285° under the glass with the gallery below the sill, the bookcase and wall shelf either side, the chair tucked and pulled out with its 0.6 m, and the envelopes of the Orrery's table and the reading lamp.
- **Sitting to write** (supplied; `object.contact.grip`): Section through the desk and chair with a seated doll: seat +0.45, desk +0.75, knee room under the drawer, reach to the pigeonholes, and the glass above.
- **With a resident** (generate; `object.scale.with-resident`): A 1.7 m player doll sitting at the desk writing a letter in the stained glass's coloured light, and a bear Budling with its chin on the desk's edge, watching the wax seal.
- **Materials**: six swatches, §5.
- **Pigeonholes** (generate; `object.details.detail-1`): Close view of the gallery's arched pigeonholes with two letters standing in them and the painted leaf band above.
- **Quill and ink** (generate; `object.details.detail-2`): Close view of the goose quill in the brass-lidded ink pot on the honey tray.
- **The seal** (generate; `object.details.detail-3`): Close view of the brass seal lifting from a fresh rose-wax seal pressed with a simple flower.
- **Keyhole** (generate; `object.details.detail-4`): Close view of the drawer's brass knob and small brass keyhole on the honey drawer front.
- **Glass light** (generate; `object.details.detail-5`): Close view of amber, rose and lavender light from the stained glass falling across a blank sheet on the cream felt.

**Page 2 — Variations**

- **First visit** (generate; `variations.variations.variant-1`): The desk nearly bare: the writing set, a short stack of blank paper and empty pigeonholes.
- **Much later** (generate; `variations.variations.variant-2`): Every pigeonhole holding letters and postcards, a small parcel on the corner, a pressed flower tucked into one.
- **Evening** (generate; `variations.variations.variant-3`): The desk at night lit by a beeswax candle in its brass chamberstick, a letter half written, the stained glass dark above.
- **Two writers** (generate; `variations.variations.variant-4`): The desk shared: two letters in progress side by side, one on peach paper and one on lavender, each with its own ribbon, showing two people's colours as examples only.
- **Production notes**: the desk is optional and shows the same Correspondence Book; writing is drawn only as unreadable lines; paper colours are examples.

### 5. Palette

The accepted COL-014 and COL-015 palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted; here the felt and paper |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted; here the wax |
| Moss sage | `#918A59` | LM-04 / COL-013; the painted leaves |
| Muted brass | `#C98D36` | ARC-001, approved |

### 6. Review gate

- The desk belongs with the accepted chair, table, cabinet and bookcase.
- It sits under the stained glass without covering it, between the bookcase and the wall shelf.
- The chair is the accepted FUR-005, unchanged.
- No readable writing anywhere; paper colours are examples only.
- No other furniture designed here; no text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: stationery, seals and stamps are COL-043 and COL-044; the display board and memory arrangements are COL-047; the mailbox, book and paper bird are on PRP-024.
- Non-blocking: ARC-001-furnished places the desk, the Orrery's table and the reading lamp together.

## Image-generation brief

A small honey-wood writing desk under a round stained-glass window, from the same hand as the accepted spindle-back chair and arched bookcase, on warm parchment in soft light: slender turned legs, a curved front, cream felt, a low arched gallery of pigeonholes and one drawer with a brass keyhole. Then the desk in use: tidy with letters standing in the pigeonholes, a letter being written in the glass's coloured light, a rose wax seal pressed, kept letters bundled in the drawer, and a player writing while a Budling watches from the desk's edge. No readable writing, no text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: the correspondence displays (COL-047). No game change.

## Review record

Founder accepted both Writing Desk pages on 2026-12-20 after independent visual review. Approved for concept art only. The approved reading-wall plan governs placement and gallery height; setting variations are illustrative. The desk is optional and uses the same portable Correspondence Book. This acceptance does not cover final stationery, lighting, reach, clearances, mechanisms or game behavior. No game changes.

- Page 1: [FUR-012-correspondence-r01.png](../../places/FUR-012-correspondence-r01.png) · SHA-256 `94ea48c0b8604424b743f1d621e25e03c9a224bb761d1f6c04bef0b6e46b1e8c`.
- Page 2: [FUR-012-correspondence-r01-page-2.png](../../places/FUR-012-correspondence-r01-page-2.png) · SHA-256 `32b132ad98c0d2cae652aff03eff57fa2d5669c93033a211fafa9c24f764771c`.
