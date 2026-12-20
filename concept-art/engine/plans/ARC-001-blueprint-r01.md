# ARC-001 — The Hearth Between Two Stars | Blueprint r01

- Status: `superseded` by [r02](ARC-001-blueprint-r02.md) (2026-12-20). Previously approved 2026-12-11: the founder approved the exact saved r01 on 2026-12-11 with “I approve ARC-001-blueprint-r01 and COL-011-overview-r01, including their associated structured briefs and panel guides.” Immutable approval target: 6f565e45531c0164184e9f5429a01305063683eb. Drafted by Claude Code in Batch Concept Planner pilot batch PB-20261211-01. Plan approval is not artwork acceptance, production validation or authorization to spend or transfer restricted references. Generation requires its separate instruction.
- Assignment: ARC-001-blueprint, focus sheet, required; category architecture; subject ARC-001 Cottage (identity reserved); Studio family architecture-documentation@1. First of the seven ARC-001 sheets in the cottage specification's mandatory sequence (§9, step 1); 18 later register assignments wait on it.
- Intended output: `ARC-001-blueprint-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/places/ARC-001-blueprint-r01.png`, then Asset Foundry 3D construction and validation (mesh record, Negative Space and Articulation Protocol). Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. Checked `concept-art/engine/plans/` and the Studio library index at the source revision: no ARC-001 plan of any purpose exists, and no other active writer holds ARC-001.
- Structured brief: [ARC-001-blueprint-r01.json](ARC-001-blueprint-r01.json). Compiled by `concept-art/engine/brief.mjs` during batch validation; compilation proves the brief is well formed, nothing about the art.
- Panel guide: [ARC-001-blueprint-r01.guide.json](ARC-001-blueprint-r01.guide.json), checked against the real architecture-documentation@1 sheet by the Studio's own guide checker.
- Source revision: `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`. All written sources and reference images below are read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`: `design/cottage-spec.md` (approved direction, D-027), `design/visual-spec.md`, `design/asset-register.json`, `concept-art/engine/README.md`, `concept-art/engine/coverage.json`, `concept-art/studio/templates/architecture-documentation.layout.json`, `AGENTS.md`.

Reference images in repository custody, both inspected firsthand by Claude Code for this plan:

- `concept-art/scenes/CF-03-the-cottage-at-twilight.png` (SHA-256 `91111f2e6848aac1fefd2ca7e2f80aee0fab547af8cccd9628495c2d22dc821e`). Seen: a round cream cottage on a pale stone base, a tall rose shingle roof with a bell-curved flare at the eave and a small finial, a stone chimney rising right of the apex with a wisp of smoke, an arched lavender plank door in a stone surround carrying a single gold star, a round four-pane window to the right with a planted window box, a small arched window to the left, two stone steps, climbing vine with white flowers, wall lanterns on curled brackets, star pots and a log store. Twilight light warms every surface, so its colours are not base colours.
- `concept-art/places/LM-04-building-kit.png` (SHA-256 `9e8ddae871d8ee4631b848e3455939beae4c1d2b67fdf89abd8ba478e23aece4`). Seen: a modular kit of walls (bowed painted plank, cream plaster-look, fieldstone foundation), roofs (mossy shingle, felt thatch, lean-to porch), round-topped and half doors, round, arched-shuttered and shop windows, stout fieldstone chimney, porch posts and flooring, a seasonal roof strip, neutral-lit material swatches, and a relative scale strip (player 1.00, windowsill 0.70, door 1.50, "cottage peak 2.00", the last marked "scale reference only").

Not inspected: current game screenshots (none are in repository custody at the source revision). The historical Astral Bloom prototype is contextual only and was not used.

### 2. Identity

A real, welcoming round Celestial Folkcraft home, broadened from a narrow tower into a habitable cottage: one open ground floor plus a partial open sleeping loft about one-third of the ground-floor footprint. These are fixed by the approved specification and must survive every panel: round plan, rose curved roof, paired-star door emblem location, curved doorway, stone plinth and steps, little porch, chimney, recognisable landmark silhouette. The blueprint is empty: no furniture appears in the primary drawings. A separately labelled bounding-volume overlay carries the zones, furniture envelopes, two avatars, the largest companion and routes.

### 3. Exact Studio arrangement — architecture-documentation@1

Two pages are used. The optional **states** page is hidden: seasonal and decorative states belong to ARC-001-exterior and ARC-001-atmosphere (cottage spec §9, steps 2 and 7), and repeating them here would duplicate art. The optional **settings** section is hidden for the same reason. The optional **furniture** section is kept as the bounding-volume overlay the specification requires.

Diagrams are measured drawings, so they are **supplied** as vector line drawings drafted from the provisional dimension table in §4, with every figure marked provisional. Illustrations are generated, carry no text or numbers, and must agree with the drawings.

**Page 1 — Elevations, plan and section**

- FRONT ELEVATION (supplied): orthographic, door on the centre axis, plinth, two steps, porch footprint, door arch, round window right, arched window left, eave, roof bell-curve, finial, chimney beyond. Datum line at finished floor.
- SIDE ELEVATION (supplied): right side from the stair side, showing the washroom window, roof profile and chimney.
- REAR ELEVATION (supplied): kitchen window, chimney base, loft dormer in the roof.
- THREE-QUARTER (generated, sets the look): the empty cottage exterior from front-right at eye height of a standing doll, matching CF-03's silhouette broadened to the habitable proportions below. No props, plants, lanterns or people; plain parchment ground.
- FLOOR PLAN (supplied, wide): ground plan, loft plan and roof plan side by side on common axes, with the door axis vertical. Ground plan shows the wall ring, openings, stair, loft edge (dashed) and hearth/flue position only.
- SECTION (supplied): longitudinal section on the door–hearth axis and transverse section through stair and loft, showing floor datum, loft deck, rail, ceiling and roof heights, headroom lines.
- CUTAWAY (generated): the same cottage cut open from front-left, front wall arc and roof quarter removed, showing the empty interior: honey wood floor, curved cream walls, exposed beams, the loft deck with its rail, the compact stair rising along the right wall, the hearth recess and flue at the back. No furniture, rugs or objects.
- WITH RESIDENT (generated): the three-quarter view with one player doll standing on the porch beside the open door, to read human scale against the building.
- COMPARISON (supplied): the section outline with two 1.7 m doll silhouettes side by side, the largest companion envelope with wings open, and the door, ground-floor and loft headroom lines.
- MATERIALS: six swatches, §5.

**Page 2 — Construction, modules and fit**

- EXPLODED (generated, wide): an exploded three-quarter of the separable parts, vertically spaced: plinth and steps, floor disc, wall ring with openings, loft deck and stair, roof structure, shingle shell, chimney, door leaf and shutters. These are the construction separations Asset Foundry inherits.
- JOINS (3, generated close-ups): (1) wall ring seated on the stone plinth with the floor edge; (2) eave: wall top, roof plate and the first overlapping shingle courses; (3) loft deck bearing on the wall and a beam, with the rail post.
- MODULES (4, generated): (1) wall bay with the round window; (2) door module with stone arch surround, paired-star emblem position and steps; (3) a roof segment showing shingle coursing over the curve; (4) chimney stack with cap and flashing.
- DOOR SWING (supplied): plan of the door opening inward with its 90° arc, clear opening width and the clear zone kept free inside.
- OPENINGS (supplied): an opening schedule in elevation: door, round window, arched shuttered windows, kitchen window, circular stained-glass window, washroom window, loft dormer, each with sill and head heights.
- ATTACHMENT (supplied): attachment points and separations: roof and front-wall cutaway groups, chimney, porch hood, lantern brackets, Starpost mailbox post at the entry, window boxes, vine trellis, shutter hinges.
- MOVING (supplied): every moving part with its motion: door leaf (hinge, 90°), shutters (hinge, 160°), curtains, chimney smoke emitter, and the camera cutaway groups that hide roof and front wall.
- FURNITURE PLACEMENT (supplied, wide): the bounding-volume overlay on the ground and loft plans: the six zones of cottage spec §2 as tinted areas, simple boxes for furniture envelopes, two avatar circles, the largest companion envelope, the stair and the main routes from door to every zone. Labelled "Blockout overlay — envelopes only".

### 4. Scale and provisional dimensions

Common scale is the metre, with the 1.7 m doll of the current game as the human reference (cottage spec §1, baseline evidence). Every number below is a proposed starting value for the 3D blockout, labelled provisional on the sheet. The blockout with actual avatar and companion meshes decides the final figures.

| Element | Provisional starting value |
| --- | --- |
| Wall outer diameter | 5.6 m (inside the specification's 5–6 m start range); wall 0.25 m thick; interior about 5.1 m across, about 20 m² |
| Plinth and steps | stone plinth 0.4 m above grade; two 0.2 m steps; porch landing 1.4 m deep × 1.8 m wide |
| Ground floor | finished floor is datum 0.00; clear height under the loft 2.3 m |
| Wall height | 3.4 m from floor to eave |
| Loft | deck top at +2.5 m; a segment over the back-right (washroom and stair head), about one-third of the footprint; rail 1.0 m high along its open edge |
| Roof | conical with the CF-03 bell flare; 0.45 m eave overhang; apex about +7.0 m; loft standing headroom of at least 2.0 m over its central part |
| Door | clear opening 1.0 m wide; arch crown 2.2 m |
| Stair | along the right wall; 13 risers of about 0.19 m; 0.8 m wide; top landing about 0.9 × 0.9 m; rail 0.9 m |

LM-04's relative strip (door 1.5, peak 2.0 player heights) is marked "scale reference only" and is superseded by the specification's habitable range.

### 5. Palette and materials

Materials follow the specification's interior and exterior language: cream curved walls, rose shingle roof, mottled stone plinth and chimney, honey wood floors, beams and frames, a painted door, muted brass. Six swatches, with the value source stated:

| Swatch | Value | Source |
| --- | --- | --- |
| Cream wall | `#F9D9B3` | LM-04 felt/plaster swatch, sampled median |
| Rose shingle | `#C96872` | starter palette rose; CF-03's roof under warm light |
| Fieldstone | `#A07D77` | LM-04 stone swatch, sampled median |
| Honey wood | `#ECA140` | LM-04 painted honey wood swatch, sampled median |
| Door lavender | `#A99BC9` | starter palette lavender; CF-03's door hue |
| Muted brass | `#C98D36` | LM-04 brass swatch, sampled median |

Sampled values were read from the neutral-lit LM-04 swatch row with a 21-pixel median, and carry that sheet's warm cast. They are concept values, not production base colours. All surfaces are matte except a soft sheen on brass. Only the windows' interior light and the hearth glow are emissive, and neither appears in this empty blueprint.

### 6. States

This sheet shows the building in one neutral daylight state. Openings appear closed in elevations and open in DOOR SWING and MOVING. Seasons, weather, cozy and festive layers, day phases and the Cottage Window composition are deliberately left to ARC-001-exterior and ARC-001-atmosphere.

### 7. Negative space and articulation

The cottage is a physical asset, so the protocol applies:

- Intended gaps: door opening, every window opening (glazing set back, not flush paint), the stair well in the loft deck, the open loft edge onto the double-height living space, the space between the rail balusters, the chimney flue passing the loft edge, and the eave gap between wall top and shingle shell.
- Moving parts: door leaf and shutters on real hinges, curtains as separate cloth, chimney smoke as an emitter. The roof and the front wall arc are separate groups so the camera's dollhouse cutaway can hide them without tearing geometry.
- Attachment points: lantern brackets, window boxes, vine trellis, porch hood, Starpost post, chimney cap. Each is a separate part, never fused into the wall.
- Clearances to verify in the blockout: door swing against the keepsake wall and companion nook, stair headroom under the loft, two avatars passing, the largest companion with wings open in the nook and the living space, and the camera occlusion of every interaction target.

### 8. Permitted variation

Within approval, the drafter and generator may refine the roof curve, finial, shingle size, stone pattern, opening proportions and beam spacing, keeping every required element and the round, broad silhouette. Changing a provisional number is expected once the blockout measures it. Moving a zone, adding or removing an opening, or changing the loft's share or position requires a new revision.

### 9. Review criteria

- Every drawing shares one scale, axis and datum, and every figure on it is marked provisional.
- Elevations, plans, sections, the cutaway and the three-quarter agree: the same openings in the same places, the same roof and loft.
- No furniture in the primary drawings. The overlay is visibly a separate blockout layer.
- The silhouette still reads as CF-03's cottage at Wander and Little Universe distance, broader and habitable, not a tower.
- Every separation, gap and moving part in §7 is visible on the construction page.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

- Two pages used; the states page and settings section hidden because the exterior and atmosphere sheets own those states.
- Measured diagrams supplied as vector drawings, illustrations generated.
- Provisional dimension table in §4, each value a proposed blockout starting point.
- Loft placed over the back-right, above the washroom and stair head.
- Stair along the right wall, rising to a small landing.
- Door swings inward; hinge side settled in the blockout.
- Openings as listed in §3: round window front-right and arched window front-left as in CF-03, kitchen window rear-left, circular stained-glass window on the left wall by the reading nook, small high washroom window rear-right, loft dormer over the loft.
- Chimney flue from the back hearth, passing the loft edge and leaving the roof right of the apex as in CF-03.
- Separation groups for the camera cutaway: roof and front wall arc.
- Six swatches with the values in §5.

## Open items

- Non-blocking: all dimensions are provisional until a 3D blockout with actual avatar and companion meshes measures them. The blockout itself needs separate authorization.
- Non-blocking: a 7.4 m-tall cottage on a 7 m-radius globe may overwhelm landmark balance. If it does, the specification allows a stylized interior enlargement; the planet size must not change silently.
- Non-blocking: CF-03 shows a single star on the door; the specification requires a paired-star emblem. The blueprint marks its position only; ARC-001-exterior designs it.
- Non-blocking: no measured size exists yet for the largest companion with wings open. The overlay uses a labelled placeholder envelope until actual models are measured.
- Non-blocking: fire clearance between the flue and the loft beds is unresolved and must be checked in the blockout.
- Non-blocking: current game screenshots were not available to inspect.

## Image-generation brief

Generated panels only; the Studio supplies captions and the measured drawings.

Create original architectural concept illustrations for Where Stars Hatch in the Celestial Folkcraft style: a handcrafted miniature round cottage, as if built by a dollmaker from cream plaster-look felt, mottled rose-grey fieldstone, honey-coloured painted wood and overlapping rose-pink shingles, with muted brass fittings. Soft, matte, tactile surfaces; rounded readable forms; quiet even daylight; warm parchment background (#FFF3DF). No photorealism, no glossy plastic, no text, labels or numbers in the picture.

The cottage: a broad round single-storey home about one and a half times as wide as it is tall at the walls, on a low stone plinth with two stone steps up to a small porch. Cream curved walls. A tall conical rose shingle roof with a gentle outward bell-curve at the eave, a small finial at the top and a stone chimney rising right of the apex. An arched lavender plank door set in a stone arch surround, with a small star emblem. A round four-pane window to the right of the door and a smaller arched window with painted shutters to the left. Keep it empty and clean: no plants, lanterns, pots, people or decorations unless the panel asks for them.

Panels: (1) THREE-QUARTER — the exterior from front-right at standing eye height; this sets the look for all others. (2) CUTAWAY — the same cottage from front-left with the front quarter of wall and roof cut away, revealing an empty interior: honey wood floor, curved cream walls, exposed roof beams, a partial loft deck over the back-right with a simple wooden rail, a compact wooden stair curving up the right wall, a hearth recess at the back. No furniture. (3) WITH RESIDENT — the THREE-QUARTER view with one small felt doll standing on the porch beside the open door. (4) EXPLODED — the cottage's parts floated apart vertically in three-quarter view: plinth and steps, floor disc, wall ring with its openings, loft deck and stair, roof frame, shingle shell, chimney, door and shutters. (5–7) Close-ups: the wall meeting the stone plinth; the eave where the wall top meets the first shingle courses; the loft deck resting on the wall and a beam, with a rail post. (8–11) Modules: a wall bay with the round window; the door with its stone arch and steps; a roof segment showing shingle courses over the curve; the chimney stack with its cap.

Every panel shows the same cottage with the same materials, proportions and openings.

## Handoff

- Saved together: `concept-art/engine/plans/ARC-001-blueprint-r01.md`, `ARC-001-blueprint-r01.json`, `ARC-001-blueprint-r01.guide.json`, in batch PB-20261211-01. The commit is recorded by the batch's remote verification, not here.
- Approval boundary: awaiting founder approval of this exact revision. Approval would cover the plan and its guide only. Generation needs the founder's separate instruction; the 3D blockout, spending and deployment are not authorized.
- Next action: founder review. If approved, draft the supplied drawings from §4, generate the illustrations, and keep every figure provisional until the blockout.
