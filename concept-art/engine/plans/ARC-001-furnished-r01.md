# ARC-001 — The Hearth Between Two Stars | Furnished r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `ARC-001-furnished`, focus sheet, required; category architecture; Studio family `architecture-documentation@1`. Step 5 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence: "assembled ground and loft cutaways and room vignettes, neutral full starting home vs bounded lived-in display variation, two avatars/companion scale and clear paths; furniture must match the individual approved references."
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/ARC-001-furnished-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. Puts every piece from the step 4 sheets into the accepted [interior](ARC-001-interior-r01.md) at one measured position each. Where earlier plans said "ARC-001-furnished places it exactly", this is that place.
- Structured brief: [ARC-001-furnished-r01.json](ARC-001-furnished-r01.json). Panel guide: [ARC-001-furnished-r01.guide.json](ARC-001-furnished-r01.guide.json).
- Source revision: `a4d7a2b`. Decisions D-027, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The cottage, furnished. Walk in through the lavender door: the doormat underfoot, the keepsakes corner on your left with its chest and shelf and the certificate by the door. Ahead, the embroidered rug and the two rose armchairs face the stove in its stone nook, with two knitted poufs at the rug's near edge. To the left, the kitchen runs round the back wall with the table for two in front of it. To the right, the companion's nest sits under the round window, the stair climbs past it, and the washroom door waits under the loft. The reading corner with the desk, the Orrery and the bookcase lies front left under the stained glass. Upstairs, two equal beds sit either side of the chimney.

It is comfortably furnished on day one, as the specification asks, with room left for a life to accumulate in bounded places. The sheet also checks the whole thing works: every piece fits, nothing blocks a door or a route, and two people and the largest companion can move through it.

Sources, inspected by Claude Code on 2026-12-21:

- Accepted shell: `concept-art/places/ARC-001-interior-r01.png` (SHA-256 `fbfcaeec…c5b4`) and `-page-2.png` (`65de6859…4b73`); `ARC-001-blueprint-r02.png` (`3ae274c2…04a9`); the greybox overlay in `game/src/core/cottage.js` at this revision, whose envelope positions are the starting point.
- Accepted furniture and objects, each the authority for its own look: COL-014 (`adadaa01…a7c9`), COL-015 (`ab6e4634…286f`), COL-016 (`1b225247…4bd6`), FUR-015, FUR-001, FUR-002, COL-033, COL-034 (`b19bf69a…2981`), COL-047 (`75fc4193…5e3c`), FUR-012 (`94ea48c0…1e8c`), FUR-018 (`5f360c09…97f9`).
- Approved plans whose art is not filed yet: [COL-032](COL-032-overview-r01.md) (washroom fixtures, poufs, keepsake shelf), [ARC-012](ARC-012-stair-clearance-r01.md) (the revised stair), [PRP-010](PRP-010-working-orrery-r01.md), [PRP-013](PRP-013-clock-motion-r01.md), [PRP-014](PRP-014-aquatic-bowl-r01.md), [PRP-024](PRP-024-starpost-system-r01.md). If their accepted art differs, the art governs and this layout follows.

### 2. Where everything goes

Measured on plan by Claude Code on 2026-12-21. Room radius 3.5 m to the inside of the wall, angles clockwise from the door at 0°, x to the right and z toward the door. Pieces against the wall are given by the angle of their centre. Provisional until the greybox confirms them.

**Ground floor**

| Zone | Piece | Position |
| --- | --- | --- |
| Entry | Door ARC-004, hinged right, open leaf along 8°–24° | 352°–8° |
| Entry | Doormat DEC-017 | Just inside the door |
| Keepsakes | Keepsake chest FUR-014 | Floor against the wall at 337.5° (about 331°–344°) |
| Keepsakes | Keepsake shelf FUR-019 with vase, wish jar and small finds | Above the chest, 330°–342°, +1.05 to +1.65 |
| Keepsakes | Certificate PRP-017 and height marks | Left of the door at 345°, +1.3; marks up the door casing |
| Keepsakes | Round hatch PRP-022 | In the floor at 346°, 2.75 m out, beside the chest and 0.4 m clear of the door's swing |
| Arched window | Cabinet FUR-007 with the radio PRP-021 | Under the arched window at 322° |
| Reading | Orrery PRP-010 on its stand | 305°, 2.4 m out |
| Reading | Wall shelf FUR-008 with the letter board DEC-019 above | 307° |
| Reading | Writing desk FUR-012 with the writing set PRP-011 and chair FUR-005 | 285°, under the stained glass |
| Reading | Bookcase FUR-008 | 266° (about 257°–275°) |
| Kitchen | Counter FUR-009, three modules | 212°, 230°, 248°; window 230° above the middle one |
| Kitchen | Plate racks FUR-011 | Either side of the window, +1.45 to +2.15 |
| Kitchen | Stool FUR-010 | Tucked under the worktop at 222° |
| Dining | Table FUR-006 and two chairs FUR-005 | Table at 234°, 2.0 m out; chairs either side of it at 211° and 257° |
| Hearth | Woodstove FUR-015 on its slab, log basket inside the inglenook | 172° |
| Hearth | Knitting basket PRP-016 | Beside the breast at 191° |
| Hearth | Clock PRP-013 | Wall at 200°, +1.3 to +2.05 |
| Living | Embroidered rug DEC-013 | Centre just in front of the middle of the room |
| Living | Two armchairs FUR-004 | On the rug's back edge at x ±0.66, z −0.45, each turned 18° toward the fire |
| Living | Two poufs FUR-017 | At the rug's front edge, x ±0.55, z +1.05 |
| Living | Pleated lamp PRP-020 | Beside the left armchair, at x −1.3, z +0.1 |
| Washroom | Washstand, tub, towel pegs, stool FUR-016 | Behind the partition: washstand 137°, tub 151° |
| Stair | Stair ARC-012 as revised, cupboard and mirror door FUR-018 | Lower run 55°–88°, upper flight to the loft edge |
| Nook | Growth bed FUR-002 | Under the round window at 38°, 2.85 m out |
| Nook | Knitted rug DEC-018 | In front of the nest |
| Nook | Fishbowl PRP-014 | On the round window's sill |
| Nook | Peg rail FUR-018 | At +2.1 round the nook above the window |
| All round | Curtains DEC-008 | Every window but the arched one, which keeps its shutters |

**Loft**

| Piece | Position |
| --- | --- |
| Two beds FUR-001 with quilts FUR-003 | Heads to the knee wall either side of the breast: x 0.3 to 2.2 and −2.2 to −0.3, z −1.6 to −2.5 |
| Two personal chests FUR-013 | Across the bed feet, back to back |
| Two crescent nightlights PRP-019 | On the dormer sills above each bed's head |
| Landing | In the walkway along the rail at x about 1.95, 0.1 m clear of the right-hand bed |

**Picture rail.** Eight bounded spots for framed memories and the naturalist plate PRP-018: two above the bookcase (262°, 272°), two above the keepsake shelf (333°, 340°), two on the free wall below the stair's upper flight (98°, 110°), and two on the wall between the breast and the clock (190°, 194°). Only these spots take frames.

### 3. What was checked

Every piece was drawn as its footprint and checked against every other and against the routes, on a 5 cm grid, with a 0.45 m wide walker (a 1.7 m doll's shoulders).

- **Nothing overlaps.** The closest pairs are deliberate: the stool under the worktop, the table's chairs 0.16 m from the table, the bookcase 0.05 m from the desk and the counter, the cabinet 0.04 m from the chest.
- **Every place can be reached from the door:** the nook and the nest's side, the stair, the washroom door, the stove's front, all three counter modules, both table chairs, the bookcase, the desk, the Orrery, the cabinet, the keepsakes, both armchairs and both poufs.
- **The door swings clear** of the nest by 0.14 m and of the chest by 0.41 m.
- **The kitchen has 0.45 m to work in** between the counter and the table at its narrowest, as in the greybox. That is less than the 0.9 m the blueprint budgeted; moving the table further out crowds the left armchair. It is recorded as the one tight spot for the greybox to test.
- **One change was needed.** The nest under the round window leaves only 0.24 m between itself and the stair's foot, too little to step onto the first tread from the side. The bottom step therefore becomes a rounded curtail step that fans out toward the room, so you step on from the room at about 53°. Nothing else about the stair changes.

### 4. Starting home and lived-in home

- **Starting home.** Every piece above in place on the first visit, beds made, rug down, stove cold or lit, curtains open. Keepsake places hold only what the story gives at the start: the certificate, the first flower in the vase, an empty wish jar. Picture-rail spots, the letter board, the Orrery's rings and the peg rail are empty but visibly ready.
- **Lived-in home.** The same room much later. Frames in some of the eight spots, a few postcards on the letter board, folded stars in the wish jar, height marks up the casing, scarves and a tiny hat on the peg rail, pairs on the Orrery, knitting in the basket, a parcel on the desk. Nothing outside the bounded places: no clutter on the floor, no new furniture, the routes still clear.
- **Equal by design.** Both beds, chests, armchairs and nightlights are identical; each player tints their own.

### 5. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 6; construction with `joins` 3 and `modules` 5; variants and states with `seasons` 1 and `states` 2, the settings section hidden. The one season panel is the starting home on its first spring day, the baseline the two states are compared against; the other seasons belong to the atmosphere sheet. Diagrams are supplied vector drawings drafted from §2 to §4. Illustrations are generated, carry no text, and match every accepted piece exactly.

**Page 1 — The furnished house**

- **Ground walls, right half** (supplied; `elevations.elevations.front`): The wall unrolled from 0° to 180°, furnished: door and casing, nook with nest, rug, bowl and peg rail, the stair with its cupboard and mirror door, the free wall with two frame spots, the washroom partition and door, the stove in its nook.
- **Ground walls, left half** (supplied; `elevations.elevations.side`): The wall unrolled from 180° to 360°, furnished: basket and clock, the kitchen run with racks and window, the table, the bookcase, desk under the stained glass, wall shelf and letter board, cabinet and radio under the arched window, keepsake chest and shelf, certificate.
- **Loft walls** (supplied; `elevations.elevations.rear`): The loft's knee wall unrolled with both beds, chests, the breast, the dormers with their nightlights, the rail and the new landing.
- **The furnished house** (generate; `elevations.elevations.three-quarter`): The master view from the game's default dollhouse camera, high in front of the door at about 35°, front wall cut to its stub, front roof removed. Everything in its place, daylight, the stove gently lit, the starting home.
- **Plans** (supplied; `elevations.plan.floor-plan`): Ground and loft plans with every piece as an outline keyed by its ID, the eight picture-rail spots, the door swing and the routes.
- **Door to hearth** (supplied; `elevations.section.section`): Longitudinal section on the door–hearth axis, furnished: doormat, poufs, rug, armchairs, the stove under the loft, the loft beds above, with heights.
- **By the fire** (generate; `elevations.section.cutaway`): Eye height from the poufs looking at the fire: the two rose armchairs facing the iron stove in its stone nook, the knitting basket beside it, the clock on the wall to the left, the kitchen's edge beyond.
- **Two people and a Bloom** (generate; `elevations.scale.with-resident`): Two 1.7 m player dolls, one in each armchair, and a Bloom-sized companion with folded wings sitting on the rug between them.
- **Routes and clearances** (supplied; `elevations.scale.comparison`): Ground plan with the 0.45 m walker's routes from the door to every place, the narrowest gaps written on, the kitchen's 0.45 m marked as the tight spot, and the curtail step.
- **Materials**: six swatches, §6.

**Page 2 — How it fits together**

- **Layers** (supplied; `construction.exploded.exploded`): The house lifted apart in layers: the accepted shell, the fixed fittings (stair, counter, inglenook, washroom), the furniture, the soft things, and last the bounded keepsake places.
- **Kitchen and table** (generate; `construction.joins.join-1`): The kitchen run with the table for two in front, two chairs, the stool under the worktop, a kettle on the stove's edge just in view.
- **Reading corner** (generate; `construction.joins.join-2`): The desk under the stained glass, the bookcase to its left, the Orrery on its stand, the wall shelf with the letter board above.
- **The nook** (generate; `construction.joins.join-3`): The nest under the round window, the knitted rug, the fishbowl on the sill, the stair's foot with its curtail step and the cupboard's mirror door.
- **Keepsakes corner** (generate; `construction.modules.module-1`): The cabinet and radio under the arched window, the domed chest, the keepsake shelf above it, the certificate by the door, the round hatch in the floor.
- **Washroom** (generate; `construction.modules.module-2`): Through the rose door: the washstand under the high window, the copper tub, the towels.
- **Loft** (generate; `construction.modules.module-3`): The two beds either side of the breast under the dormers, chests back to back, nightlights on the sills.
- **The stair** (generate; `construction.modules.module-4`): The revised stair from the room: the curtail step, the curved lower run, the turn and the upper flight arriving at the loft's edge.
- **The door** (generate; `construction.modules.module-5`): Looking back at the door from the rug: doormat, keepsakes to one side, the nook to the other.
- **Doors and swings** (supplied; `construction.openings.door-swing`): The front door's swing with its gaps to the nest and the chest, the washroom door, the cupboard doors, the chest and keepsake-chest lids.
- **Windows dressed** (supplied; `construction.openings.openings`): Each window with what sits at it: curtains, the fishbowl on the round window's sill, the cabinet under the arched window, the desk under the stained glass, the counter under the kitchen window, the washstand under the washroom window.
- **On the walls** (supplied; `construction.attachment.attachment`): Every wall-hung piece with its height: plate racks, clock, letter board, wall shelf, keepsake shelf, certificate, peg rail, towel pegs, the eight picture-rail spots.
- **What moves** (supplied; `construction.attachment.moving`): Pieces a player can move or open (poufs, chairs, lids, cupboard and washroom doors, curtains) and the camera's cutaways, showing that no interaction target is hidden behind a wall the camera removes.
- **Schedule** (supplied; `construction.furniture.placement`): The §2 tables drawn as a keyed schedule with each piece's ID, angle or coordinates, and the plan that governs it.

**Page 3 — Starting and lived-in**

- **Starting home, spring** (generate; `states.seasons.season-1`): The master view again, the first visit on a spring morning: everything in place, keepsake places nearly empty, the vase with one flower, the certificate by the door.
- **Lived-in home** (generate; `states.states.state-1`): The same view much later: frames in some picture-rail spots, postcards on the letter board, stars in the wish jar, scarves on the peg rail, pairs on the Orrery, knitting in the basket. No clutter on the floor.
- **Evening** (generate; `states.states.state-2`): The lived-in home at evening, curtains drawn and glowing, the stove and lamp lit, the companion asleep in the nest.
- **Production notes** (`states.production-notes.text`): positions are provisional until the greybox; accepted art governs each piece's look; displays stay inside their bounded places; the kitchen gap and the curtail step are the two things to test first.

### 6. Palette

The accepted palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender |
| Dusty rose | `#D49A9C` | COL-014, accepted |
| Moss sage | `#918A59` | LM-04 / COL-013 |
| Muted brass | `#C98D36` | ARC-001, approved |

### 7. Review gate

- Every piece matches its own accepted sheet.
- Every piece is where §2 puts it; nothing overlaps; every route is open.
- The starting home is full and the lived-in home is fuller only in bounded places.
- Two people and the largest companion fit.
- No text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: the 0.45 m kitchen working gap is tighter than the blueprint's 0.9 m budget; the greybox decides whether it feels right or the table moves.
- Non-blocking: the curtail step is a small change to ARC-012; the stair's own sheet can show it if Momo draws it after this one.
- Non-blocking: positions update in the greybox overlay once this art is accepted.

## Image-generation brief

A round rose-roofed storybook cottage seen from above in a cutaway, fully furnished from the same hand as all its accepted furniture, warm daylight: a round embroidered rug with two rose armchairs and two knitted poufs facing a small iron stove in a stone nook, a sage-painted kitchen round the back wall with a round table for two, a writing desk under a round stained-glass window beside an arched bookcase and a brass Orrery, a domed chest and a little keepsake shelf by the lavender door, a round woven nest under a round window with a fishbowl on the sill, a honey stair curving up to a loft with two equal quilted beds. Then the same home lived in, and at evening with curtains glowing. No text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: ARC-001-synastry, then ARC-001-atmosphere. No game change.

## Review record

Founder accepted all three furnished cottage pages on December 20, 2026 Pacific, after independent review of the exact images. Concept art only. Based on the approved ARC-001 r02 cottage and ARC-012 stair, not the temporary in-game layout. The cutaway and room vignettes illustrate appearance; the approved placement plan and part sheets govern dimensions and part identity. Quiet starting-home and lived-in variations preserve fixed furniture positions and keep memories in bounded displays. Verify the 0.45 m kitchen pinch against the 0.90 m target, the rounded first stair tread and the loft arrival before treating the layout as fit-tested. No game changes.

- [Page 1 — The Hearth Between Two Stars](../../places/ARC-001-furnished-r01.png)
- [Page 2 — How the Cottage Fits Together](../../places/ARC-001-furnished-r01-page-2.png)
- [Page 3 — A House That Gets Lived In](../../places/ARC-001-furnished-r01-page-3.png)
