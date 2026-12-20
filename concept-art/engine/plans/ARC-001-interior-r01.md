# ARC-001 — The Hearth Between Two Stars | Interior r01

- Status: `approved` (2026-12-20). Founder approved this exact saved r01 on 2026-12-20 in conversation with Claude Code: “yes approve this and send to Momo.” Immutable approval target: 0a2d941c8dad8018a3ececaa8bafccf26207d433. The same message sent it to Momo (dots) to draw. Drafted by Claude Code on 2026-12-20 at the founder's request ("yes start the interior plan"). Plan approval is not artwork acceptance, fit validation or authorization to generate, spend or transfer restricted references; rendering needs its own instruction.
- Assignment: `ARC-001-interior`, required focused architecture sheet; subject ARC-001. Studio family `architecture-documentation@1`. Step 3 of the [cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) sequence.
- Intended output: one two-page Studio concept of the empty interior shell (elevations, plan and section; construction, modules and fit); reviewed PNG pages after visual QA. Proposed destination `concept-art/places/ARC-001-interior-r01.png` and `-page-2.png`.
- Previous revision: none for the interior. Upstream: [blueprint r02](ARC-001-blueprint-r02.md) (approved, governs geometry) and [exterior r01](ARC-001-exterior-r01.md) (approved, governs what the openings look like from outside).
- Structured brief: [ARC-001-interior-r01.json](ARC-001-interior-r01.json). Panel guide: [ARC-001-interior-r01.guide.json](ARC-001-interior-r01.guide.json).
- Source revision: `d032cfc004ff0c92eb10e5dcecf08c1f7fb6dee2`. Decisions D-050, D-062. The temporary game cottage and the greybox are excluded as art and geometry sources; the greybox was rebuilt to r02, so where they agree it is because both follow r02.

## Part 1 — Production specification

### 1. Identity and sources

The inside of the same r02 house, empty. One tall round room 7.0 m across, with a sleeping loft over the back third and the fire in a stone inglenook beneath it. It should feel like a room you could furnish tomorrow: generous in the middle, with edges you can feel. The edges come from the architecture itself: the low 2.3 m ceiling under the loft, the ring beam at +5.0 m that gives the eye a ceiling while the cone rises into shadow above it, the deep window reveals and the picture rail that runs round the whole wall.

The specification says the house is comfortably furnished on day one. This sheet is the shell that furniture will be drawn into, not a picture of an empty starting house. Furniture belongs to the collection sheets (step 4) and ARC-001-furnished (step 5).

Reference images, inspected by Claude Code on 2026-12-20:

- `concept-art/places/ARC-001-blueprint-r02.png` (SHA-256 `3ae274c2…04a9`) and `-page-2.png` (`013451ff…7b55`). The drawings govern geometry. The "Empty cutaway" panel is the look to keep: honey floor, cream curved wall, rail across the back, stone breast rising through the loft, stair along the right wall.
- `concept-art/places/ARC-001-exterior-r01.png` (`98a57c39…fe36`) and `-page-2.png` (`c0507b29…5525`). Every opening seen from inside must be the same opening seen from outside: the lavender paired-star door, the round four-pane oak window, the arched shuttered window. The stars are on the outside face only.
- `concept-art/places/LM-04-building-kit.png` (`9e8ddae8…ce4`) for plaster, stone joints and timber. `concept-art/scenes/CF-06A-the-material-language.png` (`fac4039d…6a06`) for painted plank, wood grain and stone surfaces. Neither sets scale.

### 2. The shell inside

Angles run from the door (0°) clockwise toward your right as you come in: 90° is the right wall, 180° the back, 270° the left. The inside face of the wall is 3.5 m from the centre, about 0.061 m of wall per degree.

| Element | Where | Provisional value |
| --- | --- | --- |
| Floor | whole room | Honey wood planks running door to hearth, so the boards lead the eye to the fire. Finished floor is datum 0.00. |
| Walls | all round | Cream felt-plaster, 3.4 m to the eave. Honey wood skirting 0.12 m. Picture rail at +2.1 m all round, broken only by openings and the chimney breast. |
| Roof inside | above the eave | Exposed radial rafters in deeper beam timber, boarded between in the same wood, darker as it rises. Ring beam at +5.0 m. At the apex (+7.25 m), a carved round boss: the ceiling medallion, two quiet concentric rings, one of the specification's wheel motifs. |
| Loft | back third, z < −0.93 m | Deck top +2.5 m, underside +2.3 m, joists running front to back. Edge beam along the open edge, carried at each end on a curved timber bracket where it meets the wall (about 105° and 255°). No free-standing posts. Rail 1.0 m, turned balusters. Knee wall 0.9 m above the deck to the eave. |
| Stair | 55°–111°, landing to 124° | Curved along the right wall, 0.8 m wide, 13 risers of about 0.19 m. Closed honey treads, handrail 0.9 m on the open side, balusters matching the loft rail. A built-in cupboard under its low end (about 55°–80°); the space under its high end stays open. |
| Hearth | breast centred 172° | Fieldstone chimney breast projecting 0.7 m from the back wall, 1.6 m wide, rising through the loft deck between the two bed bays. At the floor, a shallow inglenook in it: stone cheeks, a heavy timber lintel at +2.3 m, an iron fireback, a stone hearth slab set into the floor, and a brass flue collar. The stove itself is furniture and is not drawn here. |
| Washroom | 118°–158° | Timber-framed plaster partition on a curve 1.9 m from the centre, with radial returns at each end, full height to the loft's underside (about 3.0 m² inside). A small painted plank door, rose, 0.75 m clear and 2.0 m high, in the curved face near 125°, at the stair end of the partition and away from the fire, half screened by the stair's high end. Its high window (sill 1.6, head 2.1) is on the back wall at 140°. |
| Door | 0° | 1.0 m clear, arch crown 2.2 m, hinged on the right, opening inward 90° to rest along 8°–24°. Plain lavender plank face inside, iron latch and brass ring. |
| Windows | as r02 | Round four-pane over the companion nook (38°, sill 0.8, head 1.8); arched shuttered (322°, 0.9 / 1.9); round stained glass (285°, 1.0 / 1.9); kitchen (230°, 1.0 / 1.8); washroom (140°, 1.6 / 2.1); two loft dormers in the rear roof at about 136° and 208° (0.5 / 1.4 above the deck). Every reveal is the full 0.25 m wall depth with a honey wood sill. A curtain rod above every window. |
| Stained glass | 285° | Soft amber, rose and lavender in leaded quarters with two faint concentric rings. No glyphs, chart lines or symbols that could be read as astrology. |
| Lighting fixings | ring beam | A brass lantern hook on the ring beam over the centre of the room. The lantern itself is a later prop. |

Where the loft edge meets the wall: about 105° (the stair lands there) and 255° (beyond the kitchen). Standing headroom on the loft, 2.0 m, runs from the rail to about 2.5 m from the centre, as in r02.

### 3. Exact Studio arrangement

Two pages. The states page is hidden: seasons, weather and time of day belong to ARC-001-atmosphere, and the camera views are carried by the three generated panels on page 1. The furniture section is hidden: r02 page 2 already carries the envelope overlay, and furniture belongs to the next sheets. Diagrams are supplied vector drawings drafted from §2 and r02 §3 and §5, on the same scale and datum. Illustrations are generated, carry no text, and must agree with the drawings.

Because the wall is round, the three elevation panels are unrolled wall developments: the inside face of the wall laid flat, floor at the bottom, every opening, rail and edge at its height. Together they cover the full 360° with no overlap.

**Page 1 — Elevations, plan and section**

- **Facing the hearth** (supplied; `elevations.elevations.front`): Unrolled wall 120°–240° (7.3 m). Chimney breast and inglenook at 172° with lintel and hearth slab; washroom window at 140° and the washroom partition drawn dashed in front of 118°–158°; kitchen window at 230°. Loft deck line at +2.3 / +2.5 across the whole panel, knee wall above it to the eave, the dormers as openings above the deck. Picture rail and skirting.
- **Left and right walls** (supplied; `elevations.elevations.side`): Two unrolled halves side by side, same scale. Right, 60°–120°: the stair climbing toward the back with its handrail, the cupboard under its low end, the open space under its high end, the loft edge meeting the wall at about 105° on its bracket, the landing. Left, 240°–300°: the end of the kitchen wall, the loft edge meeting the wall at about 255° on its bracket, the round stained glass at 285°.
- **The door wall** (supplied; `elevations.elevations.rear`): Unrolled wall 300°–60°. Arched shuttered window at 322°, the keepsake wall 325°–350°, the door at 0° with its arch and right hinge (open leaf drawn dashed along 8°–24°), the round four-pane window at 38° over the nook, and the foot of the stair at 55°. Picture rail and skirting.
- **Empty room** (generate; `elevations.elevations.three-quarter`): The master view, from the game's default dollhouse camera: high in front of the door, looking down into the room at about 35°, the front wall arc (300°–60°) cut down to a 0.4 m stub and the front quarter of the roof removed. Honey plank floor, cream curved wall with its picture rail, the loft across the back with its rail and edge beam, the stone breast rising through it, the dark inglenook beneath, the stair rising along the right-hand wall, the rose washroom door half hidden beside it, the rafters, ring beam and medallion above. Quiet neutral daylight. Empty.
- **Ground, loft and ceiling plans** (supplied, wide; `elevations.plan.floor-plan`): Ground plan with the wall ring, every opening at its angle, door swing, stair with UP arrow and cupboard, washroom partition and door, chimney breast and inglenook, hearth slab, dashed loft edge. Loft plan with deck, rail, landing, breast passing through, both dormers, the two bed bays marked only as dashed bays. Reflected ceiling plan with rafters, ring beam, lantern hook and medallion. Common scale bar, door axis vertical.
- **Sections** (supplied; `elevations.section.section`): Longitudinal on the door–hearth axis (through the door, the tall room, the inglenook and the breast) and transverse along the loft edge looking back (through the stair, the washroom and the kitchen wall). Heights written on the drawing: 0.00, picture rail 2.1, door crown 2.2, under-loft and lintel 2.3, deck 2.5, rail 3.5, eave 3.4, ring beam 5.0, apex 7.25. Dashed 2.0 m headroom lines above both floors.
- **At the hearth** (generate; `elevations.section.cutaway`): Eye height (about 1.5 m), standing in the tall room a metre in front of the loft edge, looking at the inglenook. The loft's edge beam and rail frame the top of the view like a low lintel across the room; the stone breast and its empty fireback are straight ahead under the low ceiling; the curve of the kitchen wall to the left, the washroom partition and its rose door to the right. Empty, quiet daylight from the kitchen window.
- **On the loft** (generate; `elevations.scale.with-resident`): One 1.7 m player doll standing on the loft's standing strip with a hand on the rail, seen from the high front camera with the roof lifted away. The stone breast rises behind between two empty bed bays, a dormer either side, the knee wall, the room below. Shows that the loft is a real place to stand, not a shelf.
- **Headroom** (supplied; `elevations.scale.comparison`): The longitudinal section with 1.7 m dolls: one under the loft by the inglenook (2.3 m clear), one in the tall room, one at the loft rail and one where the roof slope meets 2.0 m headroom on the loft. The largest companion envelope (labelled estimate) in the nook.
- **Materials**: six swatches, §4.

**Page 2 — Construction, modules and fit**

- **Interior assembly** (generate, wide; `construction.exploded.exploded`): The interior parts lifted apart in order: floor disc with its plank direction and hearth slab; wall ring with reveals, skirting and picture rail; washroom partition with its door; chimney breast with inglenook cheeks and lintel; loft deck with joists, edge beam and brackets; loft rail; stair with handrail and cupboard; ring beam with lantern hook; rafters and boarding; the apex medallion. No furniture.
- **Loft edge on the wall** (generate; `construction.joins.join-1`): The edge beam meeting the curved wall on its timber bracket, deck boards over joists above, a rail post and balusters.
- **Stair to landing** (generate; `construction.joins.join-2`): The top treads arriving at the landing, the stair handrail turning into the loft rail.
- **Breast through the deck** (generate; `construction.joins.join-3`): Fieldstone breast passing up through the loft deck, the deck trimmed round it with a stone collar and a small clear gap, and the timber lintel of the inglenook below.
- **Companion window** (generate; `construction.modules.module-1`): The round four-pane oak window from inside: deep plaster reveal, honey sill wide enough for a small object, a curtain rod and a pair of plain curtains tied back. It must match the exterior module exactly.
- **Stained glass** (generate; `construction.modules.module-2`): The round stained glass from inside: leaded quarters in amber, rose and lavender, two faint concentric rings, deep reveal and sill. No glyphs.
- **Stair and rail** (generate; `construction.modules.module-3`): One curved run of the stair: closed honey treads, turned balusters, handrail, the cupboard door beneath its low end.
- **Ring beam and medallion** (generate; `construction.modules.module-4`): A segment of the ring beam with its brass lantern hook, and the carved apex boss with two concentric rings, seen from below among the rafters.
- **Washroom door** (generate; `construction.modules.module-5`): The rose painted plank door in its plaster partition: small iron latch, simple frame, the partition curving away either side.
- **Doors** (supplied; `construction.openings.door-swing`): The front door from inside, hinged on the right, opening 90° to rest along 8°–24°, with its clear zone; the washroom door's swing into the washroom; the cupboard doors under the stair.
- **Openings from inside** (supplied; `construction.openings.openings`): The r02 schedule drawn as seen from inside, each with sill and head heights, reveal depth 0.25 m, sill and curtain rod; plus the washroom door (0.75 × 2.0) and the inglenook opening (1.6 wide in the breast, lintel 2.3).
- **Where things will hang** (supplied; `construction.attachment.attachment`): Attachment points for the furniture and displays to come, drawn on the ground and loft plans and the wall developments, with no furniture shown. The picture rail all round as the hanging line for framed memories, the letter board and the mirror. Shelf battens in the keepsake and reading zones. A counter line at 0.9 m and a splashback band along the kitchen wall. A height-mark strip on the wall beside the door's left jamb. Hooks for the companion's tiny hangers in the nook. Curtain rods over every window. The lantern hook. The hearth slab.
- **Camera and moving parts** (supplied; `construction.attachment.moving`): The cutaway groups: front wall arc down to its stub, the front roof quarter, the whole roof, and the loft deck lifting away so the camera can see under it. Front door, washroom door, cupboard doors and curtains as moving parts. The fire's glow and the chimney smoke are emitters with static reduced-motion alternatives. No interaction target may sit behind a wall the camera keeps.

### 4. Palette

Swatches sampled from the approved references; reference values, not production base colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Cream plaster | `#F9D9B3` | r02 / exterior r01 |
| Honey floor | `#ECA140` | r02 / exterior r01 |
| Beam timber | `#A8743A` | proposed: a deeper honey for rafters, beams and the lintel, so the structure reads against the floor |
| Fieldstone | `#A07D77` | r02 / exterior r01 |
| Muted brass | `#C98D36` | r02 / exterior r01 |
| Door lavender | `#A99BC9` | r02 / exterior r01 |

### 5. Review gate

- Geometry: every opening sits at its r02 angle and height, and matches the same opening on the approved exterior. The stair is on the right as you enter, rising toward the back and landing at the loft's right-hand corner. The breast rises between the bed bays. The washroom door sits at the stair end of its partition, not beside the fire.
- Feeling: the middle of the room reads as open and tall, the under-loft as low and close, and the ring beam as a ceiling. If the room reads as a hall, the fix is stronger edges (rail, beam, reveals, light), not a smaller room.
- Emptiness: no loose furniture, stove, rug, lantern or decoration in any panel. Fixed architecture only.
- Text: no lettering in generated panels; labels come from Studio.
- Render only after authorization. Compare each image to the approved artwork and the drawings, inspect full and reduced pixels, make limited focused repairs, and send only the exact reviewed pages for separate artistic acceptance.

## Decided in this plan

These are routine choices made under the founder's standing direction, recorded so they can be overturned. Floor planks run door to hearth. A picture rail at +2.1 m gives the house bounded display positions round the whole wall, which the specification asks for. The loft's edge beam is carried on curved brackets at the wall with no posts in the room, so the living floor stays clear; if the span reads as implausible, two slender posts at the kitchen and washroom ends are the fallback. The washroom gets a curved partition 1.9 m from the centre (as the greybox already draws it), with a rose plank door near 125°. The ceiling medallion is a carved boss at the apex. The inglenook is shown without its stove, because the stove is furniture.

## Open items

- Non-blocking: the right-hand loft bed at 134° crowds the stair landing, which ends at 124° (found walking the greybox). The beds are furniture, so the bed collection plan moves or turns it. This sheet draws only the bed bays.
- Non-blocking: lighting, seasons, weather through the windows and the cozy and festive layers are ARC-001-atmosphere.
- Non-blocking: final heights, the washroom partition line and the stair's exact run are measured in the greybox, not fixed by this art.

## Image-generation brief

Make the master view first: the empty round room from the high front camera, honey planks leading back to a stone inglenook under the loft, the breast rising through the loft between two empty bays, the stair curving up the right-hand wall, rafters climbing into shadow above a ring beam. It should look like the r02 empty cutaway, larger and more finished. Then the eye-height view at the hearth, the loft view with the doll, the exploded assembly, the three joins and the five modules, all in the same light and materials. Neutral daylight, matte felt-plaster, visible wood grain, real stone joints, quiet brass. No furniture, no people except the one doll, no text.

## Handoff

The brief, the Studio panel guide and this plan are saved together. Approved and sent to Momo (dots) on crosswalk on 2026-12-20 at the founder's direction. Next: the founder reviews the pages Momo draws. After that come the furniture collection plans, starting with the pieces that set the layout (the beds, the companion's bed, the stove, the armchairs, the table and the kitchen run). No game model or live change.

## Review record

Momo (dots) drew both pages from this plan, and the founder supplied them in conversation on 2026-12-20. They are filed as `concept-art/places/ARC-001-interior-r01.png` (SHA-256 `fbfcaeecf41180afe057a44f44ff7cbda412963493e3abc7c460335752ffc5b4`) and `-page-2.png` (`65de6859f5833e749f0635cb8c938526197f2fd8582687854e258895aa184b73`), both 1900 × 1500. Claude Code reviewed them once against §2–§5 and found nothing structural wrong. The stair is on the right as you enter. The room is empty and the inglenook is bare. The loft sits over the back with the breast rising through it. The rose washroom door stands between the hearth and the stair. Openings and heights match r02, and the inside door carries no stars. Every panel is present. Recommended for acceptance. Small differences are carried to later sheets rather than sent back: the plan diagrams draw the washroom partition straight rather than curved, and the stained glass is hard to pick out in the master view. The founder accepted these exact two pages on December 20, 2026 as concept art only. No game fit, articulation or implementation was approved.
