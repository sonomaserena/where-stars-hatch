# ARC-001 — The Hearth Between Two Stars | Blueprint r02

- Status: `approved` (2026-12-20). Founder approved this exact saved r02 on 2026-12-20 in conversation with Claude Code: “No just approve it I trust your updates.” Immutable approval target: 94efd4f68892e2a5339dfa459b9206e2b9beb5ea. Supersedes r01. Drafted by Claude Code on 2026-12-20 at the founder's direction: draw the cottage by the blueprint, not by what is in the game now, and make sure it has room for all the cozy things without feeling cramped (“we can change anything in the blueprint or spec or whatever based on your recommendations”). Plan approval is not artwork acceptance, production validation or authorization to spend or transfer restricted references. Generation needs its separate instruction.
- Assignment: ARC-001-blueprint, focus sheet, required; category architecture; subject ARC-001 Cottage; Studio family architecture-documentation@1. Same assignment and panel set as r01.
- Intended output: `ARC-001-blueprint-r02.png` composite for review, from one two-page editable Studio project. Proposed destination `concept-art/places/ARC-001-blueprint-r02.png`, then Asset Foundry.
- Previous revision: [ARC-001-blueprint-r01](ARC-001-blueprint-r01.md), approved 2026-12-11. It stays approved until the founder approves this revision, which would then supersede it. The r01 sheets already drawn from it are the review that led here.
- Structured brief: [ARC-001-blueprint-r02.json](ARC-001-blueprint-r02.json). Panel guide: [ARC-001-blueprint-r02.guide.json](ARC-001-blueprint-r02.guide.json).
- Source revision: `425c1d12df0a13a745bb948d77d2a20266c9dc6f`. Decision: [D-062](../../../design/decisions.md).

## What changed from r01, and why

The r01 sheets were reviewed against r01 and the greybox notes ([cottage-greybox.md](../../../design/cottage-greybox.md)) on 2026-12-20. Four things changed.

1. **Bigger: 7.0 m across inside, about 38.5 m², up from 5.1 m and 20 m².** r01's size was a starting guess. Counting every piece of furniture the specification asks for (§4 below) shows that 6.0 m inside only just fits, with no space left between zones, and the greybox found the same thing by walking it. At 7.0 m every zone fits along the wall with about 3 m of wall left over for breathing room and later keepsakes, and the middle of the room stays clear for about 4.4 m across.
2. **The blueprint leads; the game follows.** No dimension here is taken from the current game. The 3.2 m procedural stand-in and the greybox are both temporary. This is the house as it really is, and the greybox and the exterior model will be brought to it. How large the outside looks on the 7 m planet is the exterior sheet's decision, using the stylized interior enlargement the specification already allows (cottage spec §1, D-061). It does not shrink the rooms.
3. **The fire sits in a stone inglenook, and the living space stands in the tall room.** The loft stays over the back, which keeps the whole ground floor visible from the front camera. In r01, though, the armchairs and rug sat half under the loft. Now the stove sits in a shallow stone recess under the loft's edge, and the rug and armchairs stand in the double-height room in front of it. The stone chimney breast rises through the loft between the two beds. That keeps the flue in masonry, away from the bedding, and gives each bed the same warm wall.
4. **The round front window opens onto the companion nook.** The stair starts further round the right wall, so the four-pane window beside the door looks straight onto the companion's bed. The Cottage Window composition, warm light with a companion silhouette, follows from the plan itself.

It also fixes r01's drawing slips: the rear elevation now shows the chimney on the correct side, the elevations and sections draw the bell-flared roof, the sections carry heights and headroom lines, the occupants stand inside the section, the openings get a schedule with heights, and the plans are drawn large.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, at `425c1d12df0a13a745bb948d77d2a20266c9dc6f`: `design/cottage-spec.md` (D-027), `design/cottage-greybox.md` and `game/src/core/cottage.js` (D-061, read for its furniture envelopes and findings, not its dimensions), `design/visual-spec.md`, `design/asset-register.json`, `concept-art/engine/README.md`, `concept-art/studio/templates/architecture-documentation.layout.json`, `AGENTS.md`, and the r01 plan.

Reference images:

- `concept-art/scenes/CF-03-the-cottage-at-twilight.png` (SHA-256 `91111f2e6848aac1fefd2ca7e2f80aee0fab547af8cccd9628495c2d22dc821e`), inspected for r01 and unchanged. Silhouette, roof, door, windows and chimney. Twilight colours are not base colours.
- `concept-art/places/LM-04-building-kit.png` (SHA-256 `9e8ddae871d8ee4631b848e3455939beae4c1d2b67fdf89abd8ba478e23aece4`), inspected for r01 and unchanged. Construction kit and neutral swatches.
- The r01 sheet renders, supplied by the founder in conversation on 2026-12-20 as attachments (a blueprint study and pages 1 and 2 of the r01 sheet). Inspected by Claude Code. They are not in repository custody. Use the r01 three-quarter exterior, cutaway and exploded assembly as the look to keep. Their scale, loft position and elevation drawings are what this revision corrects.

Not used: the current game's exterior or screenshots, deliberately. They show a temporary stand-in.

### 2. Identity

Unchanged from r01: a real, welcoming round Celestial Folkcraft home for two people and their companion. One open ground floor and a partial open sleeping loft over about one-third of the floor. Round plan, rose bell-flared roof, paired-star door emblem position, curved doorway, stone plinth and steps, little porch, chimney right of the apex as seen from the front, recognisable CF-03 silhouette, broad rather than tall. The primary drawings are empty. A separately labelled overlay carries zones, furniture envelopes, two avatars, the largest companion and routes.

Cozy at this size comes from enclosure rather than small floor area: a low 2.3 m ceiling over the back third, furniture grouped into small rooms within the room, a ring beam at about +5.0 m that gives the eye a ceiling while the cone rises into shadow above it, and pools of warm light. A bigger room with no edges would feel like a hall. This one keeps its edges.

### 3. Plan arrangement

Angles are measured on plan from the door (0°) clockwise toward your right as you come in, as the greybox does: 90° is the right wall, 180° the back, 270° the left wall. Wall lengths are at the inside face (radius 3.5 m, 0.061 m per degree).

| Zone | Where | Wall used | Notes |
| --- | --- | --- | --- |
| Door and entry | 352°–8° | 1.0 m | Door hinged on the right. The leaf opens inward and rests along 8°–24°, so the keepsake wall on the left stays visible when it is open. |
| Companion nook | 25°–52° | 1.7 m | Under the round four-pane window (centre about 38°). Indoor bed, blanket, knitted rug, dressing mirror, tiny hangers and Dressing Nook. Room to approach, tuck in and dress the largest companion with wings open. |
| Stair | 55°–110° | 3.4 m | Along the right wall, rising toward the back, landing on the loft at its right-hand corner. Storage under its low end; the space under its high end opens onto the washroom approach. |
| Washroom | 118°–158° | 2.4 m | Back right, under the loft, behind a partition with its own door. Small high window. |
| Hearth | 163°–195° | 2.0 m | Stone chimney breast centred just right of the back axis (about 172°). Woodstove in a shallow inglenook under the loft's edge, hearth pad, log store. |
| Kitchen and dining | 205°–258° | 3.2 m | Painted cabinets and counter round the back-left wall, kettle, crockery and storage. Kitchen window about 230°. Table for two in front, about 2.1 m from the centre. |
| Reading and correspondence | 268°–318° | 3.0 m | Bookshelf, writing desk under the round stained-glass window (about 285°), reading chair and light, letter board, Garden Orrery standing in front. |
| Keepsakes | 325°–350° | 1.5 m | Certificate by the door, dated height marks on the left jamb wall, keepsake shelf and chest, first-flower vase, naturalist's plate, wish jar, framed memories. Arched shuttered window about 322°. |
| Living | centre | — | Round embroidered rug, about 2.0 m across, centred just in front of the middle of the room; two armchairs at its back edge facing the fire, about 1.5 m from the stove, standing in the double-height room just in front of the loft's edge. |

The gaps between zones (about 3 m of wall in all) are deliberate: breathing room now, and display space for memories later.

**Loft.** Over the back, edge parallel to the door wall at 0.93 m behind the centre (12.8 m², one-third of the floor). Its edge meets the wall at about 105° and 255°, so the stair lands on its right-hand corner. Deck top +2.5 m, 2.3 m clear underneath, 1.0 m rail along the open edge. Two equal beds, heads to the knee wall, one either side of the chimney breast (about 134° and 210°, symmetrical about it), a personal storage chest at each bed's foot and a personal shelf for each person. A standing strip about 1.6 m deep runs along the rail. Two small dormer windows in the rear roof, one beside each bed, one of them the moon-facing window. Beds sit at least 0.6 m from the chimney breast.

### 4. Space budget

Every envelope is a rough box the furniture needs, including room to use it, at the scale of the 1.7 m doll. The greybox's envelopes, which were smaller, are the starting point. The specification's full list for each zone is added.

| Zone | Wall needed | Depth into the room | Contents counted |
| --- | --- | --- | --- |
| Door and open leaf | 2.0 m | 1.2 m | 1.0 m door, leaf swing, a place to stand and turn |
| Keepsakes | 1.2 m | 0.5 m | shelf and chest 0.45 deep, wall display above |
| Reading and correspondence | 2.4 m | 1.6 m | shelf 1.0 × 0.35, desk 1.1 × 0.55, chair 0.8 × 0.8, Orrery 0.7 across |
| Kitchen | 2.6 m | 1.5 m | cabinets and counter 0.6 deep, 0.9 m to work in front |
| Table for two | — | 1.8 m across | round table 0.8 m, two chairs, room to sit down |
| Hearth | 1.8 m | 1.2 m | stove and pad 1.2 × 1.0, log store |
| Living | — | 3.0 × 2.6 m | rug 2.0 m, two armchairs 0.8 × 0.8 |
| Washroom | 2.0 m | 1.6 m | enclosed, fixtures, a door |
| Companion nook | 2.0 m | 1.6 m | bed 1.2 m, a Bloom 0.93 m tall with wings about 1.1 m (estimate until modelled), a doll kneeling beside it |
| Stair | 3.0 m on its walking line | 0.8 m | 13 risers |
| Breathing gaps | 1.5 m | — | about 0.25 m between neighbours |

Total wall needed: about 18.9 m. Inside circumference: 18.8 m at 6.0 m across (none left over), 20.4 m at 6.5 m (1.5 m spare), **22.0 m at 7.0 m (3.1 m spare)**, 23.6 m at 7.5 m (4.7 m spare, starting to feel like a hall). With a 1.3 m band round the wall for furniture, the open middle is 3.4 m across at 6.0 m and 4.4 m at 7.0 m. The living group needs about 3 m and a walkway round it, so 7.0 m is the first size where people can walk round the armchairs instead of squeezing past them.

### 5. Provisional dimensions

| Element | Value |
| --- | --- |
| Floor | 7.0 m across inside, about 38.5 m²; wall 0.25 m; 7.5 m across outside |
| Plinth and steps | stone plinth 0.4 m; two 0.2 m steps; porch landing 1.4 m deep × 1.8 m wide |
| Walls | 3.4 m from floor to eave, a 0.9 m knee wall above the loft deck |
| Roof | bell-flared cone, about 1.1 m rise per metre inside; apex about +7.25 m inside; 0.45 m eave overhang; ring beam about +5.0 m carrying the hanging lantern |
| Loft | deck top +2.5 m over the back third, 12.8 m²; 2.3 m clear beneath; rail 1.0 m; standing headroom (2.0 m) from the rail to about 2.5 m from the centre |
| Door | 1.0 m clear, arch crown 2.2 m, hinged on the right, opening inward 90° |
| Stair | 13 risers of 0.19 m, goings of 0.25 m on a walking line 3.1 m from the centre, about 37°; 0.8 m wide; handrail 0.9 m |
| Windows | round four-pane front right; arched shuttered front left; kitchen rear left; round stained glass on the left wall; small high washroom window rear right; two loft dormers in the rear roof, one either side of the chimney |

Every figure is a starting value, labelled provisional on the sheet. The greybox rebuilt to these numbers, with the real avatar and companion meshes, decides the final ones.

### 6. Exact Studio arrangement — architecture-documentation@1

Two pages, as r01. The states page and settings section stay hidden, because the exterior and atmosphere sheets own those states. The furniture section is kept as the overlay. Diagrams are supplied vector drawings drafted from §3 and §5. Illustrations are generated, carry no text, and must agree with the drawings.

**Page 1 — Elevations, plan and section**

- FRONT ELEVATION (supplied): door on the centre axis, plinth, two steps, porch, door arch, round window right, arched shuttered window left, eave, **the roof drawn with its bell flare, not a straight triangle**, finial, chimney right of the apex. Datum at finished floor. Scale bar.
- SIDE ELEVATION (supplied): from the right. Washroom window toward the back, roof profile with flare, chimney toward the back.
- REAR ELEVATION (supplied): from behind. Kitchen window on the viewer's right, the chimney **just left of the apex** (it is right of the apex from the front), a loft dormer either side of it.
- THREE-QUARTER (generated): the empty exterior from front-right at standing eye height. Keep the look of the r01 render: broad, low, generous roof. No props, plants, lanterns or people.
- FLOOR PLAN (supplied, wide, the largest drawings on the page): ground, loft and roof plans side by side, door axis vertical, common scale with a scale bar. Ground plan: wall ring, every opening at its angle in §3, stair with UP arrow, dashed loft edge, chimney breast and inglenook. Loft plan: deck, rail, stair landing, chimney breast passing through, the two dormers. Roof plan: chimney, dormers, eave overhang.
- SECTION (supplied): longitudinal section on the door–hearth axis and transverse section through stair and loft. Every height in §5 written on the drawing: floor datum 0.00, under-loft 2.3, loft deck 2.5, rail, eave 3.4, ring beam 5.0, apex 7.25, door crown 2.2. Dashed headroom lines at 2.0 m above the ground floor and the loft deck. The inglenook and chimney breast shown in the longitudinal section.
- CUTAWAY (generated): from front-left, front wall arc and roof quarter removed. Empty: honey wood floor, curved cream walls, exposed beams and the ring beam, the loft over the back with its rail, the stone chimney breast rising through it, the low stone inglenook beneath it, the stair along the right wall rising toward the back. No furniture.
- WITH RESIDENT (generated): the three-quarter view with one player doll on the porch beside the open door. Door crown about 1.3 times the doll's height.
- COMPARISON (supplied): **the transverse section itself** with two 1.7 m dolls standing on the ground floor, one on the loft, and the largest companion envelope (labelled estimate) in the nook, with the headroom lines.
- MATERIALS: six swatches, §8.

**Page 2 — Construction, modules and fit**

- EXPLODED (generated, wide): plinth and steps, floor disc, wall ring with openings, loft deck, stair, chimney breast, ring beam and roof frame, shingle shell, chimney stack, door leaf and shutters.
- JOINS (3, generated): wall on plinth with floor edge; eave with the first shingle courses; loft deck bearing on wall and beam with a rail post.
- MODULES (4, generated): wall bay with the round window; door with stone arch, paired-star emblem position and steps; roof segment over the bell curve; chimney stack with cap and flashing.
- DOOR SWING (supplied): the door hinged on the right, opening inward 90°, leaf resting against the wall at 8°–24°, clear zone inside.
- OPENINGS (supplied): a schedule drawn as small elevations, each with sill and head height: door (0 / 2.2), round four-pane (0.8 / 1.8), arched shuttered (0.9 / 1.9), kitchen (1.0 / 1.8), round stained glass (1.0 / 1.9), washroom (1.6 / 2.1), loft dormers (above loft deck 0.5 / 1.4).
- ATTACHMENT (supplied): roof and front-wall cutaway groups, chimney, porch hood, lantern brackets, Starpost mailbox post at the entry, window boxes, vine trellis, shutter hinges.
- MOVING (supplied): door leaf (hinge, 90°), shutters (hinge, 160°), curtains, chimney smoke emitter, camera cutaway groups.
- FURNITURE PLACEMENT (supplied, wide): ground and loft plans with every zone in §3 tinted, envelope boxes from §4, two avatar circles, the largest companion envelope, and routes from the door to every zone, kept at least 0.9 m wide. Loft: the two beds heads to the knee wall either side of the chimney breast, the storage chests, the standing strip along the rail. Labelled "Blockout overlay — envelopes only".

### 7. States

One neutral daylight state. Openings closed in elevations, open in DOOR SWING and MOVING. Seasons, weather, cozy and festive layers belong to ARC-001-exterior and ARC-001-atmosphere.

### 8. Palette and materials

Unchanged from r01:

| Swatch | Value | Source |
| --- | --- | --- |
| Cream wall | `#F9D9B3` | LM-04 felt/plaster swatch, sampled median |
| Rose shingle | `#C96872` | starter palette rose; CF-03's roof under warm light |
| Fieldstone | `#A07D77` | LM-04 stone swatch, sampled median |
| Honey wood | `#ECA140` | LM-04 painted honey wood swatch, sampled median |
| Door lavender | `#A99BC9` | starter palette lavender; CF-03's door hue |
| Muted brass | `#C98D36` | LM-04 brass swatch, sampled median |

Concept values, not production base colours. Matte throughout, soft sheen on brass only.

### 9. Negative space and articulation

As r01, with these changes: the stairwell opening in the loft deck is at its right-hand corner. The chimney breast passes through the loft as masonry, with at least 0.6 m to either bed. Two dormer openings replace one. Clearances to verify in the rebuilt greybox: door swing against the companion nook, the nook with the largest companion's wings open, two avatars passing between the armchairs and the table, the stair's headroom under the loft edge, standing room on the loft, and camera visibility of every interaction target, including the inglenook beneath the loft.

### 10. Permitted variation

Roof curve, finial, shingle size, stone pattern, opening proportions and beam spacing may be refined. Provisional numbers are expected to change when the greybox measures them. Moving a zone, adding or removing an opening, or changing the loft's share or position needs a new revision.

### 11. Review criteria

- One scale, axis and datum across every drawing, a scale bar on each page, every figure marked provisional.
- Elevations, plans, sections, cutaway and three-quarter agree, and the chimney is on the correct side in each.
- The roof has its bell flare in every view.
- No furniture in the primary drawings; the overlay is visibly separate.
- The fire sits in its low stone recess and the armchairs stand in the tall room; the round front window opens onto the companion nook.
- The silhouette still reads as CF-03's cottage, broad and generous.

## Proposed creative choices

- Interior 7.0 m across, 38.5 m², sized from the space budget, not from the game.
- Loft over the back third; fire in a stone inglenook under its edge; living in the double-height room.
- Beds either side of the chimney breast, each with a dormer.
- Stair along the right wall from 55° to 110°, gentler than the greybox's (37° rather than 41°).
- Companion nook under the round front window.
- Door hinged on the right.
- Ring beam at +5.0 m as the room's visual ceiling.

## Open items

- Non-blocking: how big the outside looks on the 7 m planet is decided in ARC-001-exterior. The blueprint documents the true house.
- Non-blocking: the largest companion's envelope is an estimate until a Bloom is modelled.
- Non-blocking: the greybox needs rebuilding to these numbers before the founder walks it (separate task).
- Non-blocking: the paired-star emblem is designed in ARC-001-exterior; this sheet marks its position.

## Image-generation brief

Generated panels only; the Studio supplies captions and the measured drawings.

Create original architectural concept illustrations for Where Stars Hatch in the Celestial Folkcraft style: a handcrafted miniature round cottage, as if built by a dollmaker from cream plaster-look felt, mottled rose-grey fieldstone, honey-coloured painted wood and overlapping rose-pink shingles, with muted brass fittings. Soft, matte, tactile surfaces; rounded readable forms; quiet even daylight; warm parchment background (#FFF3DF). No photorealism, no glossy plastic, no text, labels or numbers in the picture.

The cottage: a broad round home about twice as wide as its walls are tall, on a low stone plinth with two stone steps up to a small porch. Cream curved walls. A tall conical rose shingle roof with a gentle outward bell-curve at the eave, a small finial and a stone chimney rising right of the apex. An arched lavender plank door in a stone arch surround, with a small star emblem. A round four-pane window right of the door and a smaller arched window with painted shutters to the left. Two small dormers in the back of the roof. Keep it empty and clean: no plants, lanterns, pots, people or decorations unless the panel asks for them.

Panels: (1) THREE-QUARTER — the exterior from front-right at standing eye height; this sets the look for all others. (2) CUTAWAY — the same cottage from front-left with the front quarter of wall and roof cut away, revealing a spacious empty interior: honey wood floor, curved cream walls, exposed roof beams and a ring beam high in the cone, a loft deck across the back third with a simple wooden rail, a stone chimney breast rising through the loft, a low stone fireplace recess tucked beneath the loft's edge, and a wooden stair climbing the right wall toward the back. No furniture. (3) WITH RESIDENT — the THREE-QUARTER view with one small felt doll standing on the porch beside the open door; the door's arch is a little taller than the doll. (4) EXPLODED — the cottage's parts floated apart vertically in three-quarter view: plinth and steps, floor disc, wall ring with its openings, loft deck, stair, chimney breast, roof frame, shingle shell, chimney stack, door and shutters. (5–7) Close-ups: the wall meeting the stone plinth; the eave where the wall top meets the first shingle courses; the loft deck resting on the wall and a beam, with a rail post. (8–11) Modules: a wall bay with the round window; the door with its stone arch and steps; a roof segment showing shingle courses over the curve; the chimney stack with its cap.

Every panel shows the same cottage with the same materials, proportions and openings. Attach CF-03 and the r01 three-quarter render as look references; they show the silhouette and materials, not the new interior.

## Handoff

- Saved together: this file, `ARC-001-blueprint-r02.json` and `ARC-001-blueprint-r02.guide.json`. The commit is reported in the handoff message.
- Approval boundary: approved 2026-12-20; supersedes r01. Approval covers the plan and its guide only. Generation needs the founder's separate instruction.
- Reference images to attach for generation: CF-03, LM-04, and the r01 three-quarter exterior render.
- Next action: draft the supplied drawings from §3 and §5 and generate the illustrations from the brief above. Separately, rebuild the greybox to §3 and §5 so the founder can walk the new size on her phone.
