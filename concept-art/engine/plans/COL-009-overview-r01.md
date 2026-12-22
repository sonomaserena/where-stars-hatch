# COL-009 — Hard materials overview r01

- Status: `art-approved` by founder on 2026-12-22; concept art only.
- Assignment: `COL-009-overview`, required group, revision 1.
- Source commit: `274eef3db52b3a4b0c2802aee184bf393cbd2244`.

## Identity and authority

MAT-007 painted wood; MAT-008 ceramic; MAT-009 muted brass; MAT-010 stone; MAT-011 parchment. Directional honey wood grain under sage, lavender and rose paint; lightly glazed cream ceramic with subtle botanical detail; satin aged brass; rounded matte lavender-gray/warm brown fieldstone; warm blank fibrous parchment. Brass alone metallic; no emissive surfaces.

- `concept-art/scenes/CF-06A-the-material-language.png` (visually inspected).
- `concept-art/places/ARC-001-exterior-r01.png` (visually inspected).
- `concept-art/places/COL-016-overview-r01.png` (visually inspected).
- `concept-art/wardrobe/COL-008-overview-r01.png` (visually inspected).
- `concept-art/wardrobe/COL-008-overview-r01-page-2.png` (visually inspected).

## Exact Studio arrangement

Two coordinated rendered pages, with grouped views equivalent to the surface-study guide. Page 1 samples and light/state; page 2 edges, use contexts and map intent.

- **Flat repeat** (generate; `surface.repeat.flat`): Five material rows with variations, in registered order.
- **Formed/oblique** (generate; `surface.repeat.curved`): Molding, hollow vessel, hanging ring pull, rounded stone, curled parchment.
- **Edge/cross-section** (generate; `surface.repeat.edge`): Five matched edge studies: paint over wood, glaze over clay, brass rim, stone seam, fibrous paper.
- **Relative scale** (drawn ruler; `surface.scale.ruler`): 0–1 unitless specimen comparison; not measured.
- **Raking** (generate; `surface.light.raking`): Five materials under low-angle light.
- **Neutral** (generate; `surface.light.neutral`): Same samples under neutral illumination.
- **Weather** (hidden; `surface.states.state-1`): Not applicable; exterior weather belongs to COL-010.
- **Base colour** (generate; `surface.maps.base`): Illustrative colour appearance, not an albedo bake.
- **Normal cue** (generate; `surface.maps.normal`): Illustrative directional relief, not a normal map; tangent +Y verification later.
- **ORM** (generate; `surface.maps.orm`): R AO, G roughness, B metalness. Only brass metallic. No measured values.
- **Emissive** (drawn none; `surface.maps.emissive`): None; lighting separate.
- **Tint mask** (generate; `surface.maps.tint`): White selected dye region; black protected material.
- **Wood/ceramic** (generate; `transitions.transitions.transition-1`): Accepted kitchen honey worktop, sage painted cabinetry, cream sink.
- **Brass/stone** (generate; `transitions.transitions.transition-2`): Approved hanging circular brass ring pull against lavender cottage door and stone.
- **Parchment** (generate; `transitions.transitions.transition-3`): Blank folded parchment on wooden writing desk.
- **Phone read** (hidden; `transitions.phone.phone`): Actual mobile validation deferred.

## Palette

| Name | Hex | Source |
|---|---|---|
| Sage | `#91AA78` | Provisional guide anchor; not measured or sampled |
| Lavender | `#A99BC9` | Provisional guide anchor; not measured or sampled |
| Rose | `#C96872` | Provisional guide anchor; not measured or sampled |
| Amber | `#E8BD77` | Provisional guide anchor; not measured or sampled |
| Parchment | `#FFF3DF` | Provisional guide anchor; not measured or sampled |
| Mulberry | `#4A3F5C` | Provisional guide anchor; not measured or sampled |

## Open items

- Non-blocking: Actual maps, colour/roughness values, shader, geometry, tiling, physical dimensions and device tests remain unverified.
- Non-blocking: Founder artistic acceptance complete; technical validation remains separate.

## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and independent Selvedge visually reviewed all files. Five hard material studies; approved brass ring pull corrected; map intent illustrative only. No measured maps, shader, geometry, fit or runtime acceptance.

- `concept-art/environment/COL-009-overview-r01.png`: 2830961 bytes, SHA-256 `dc34a71edc6f9ed1577bed3ee8aff6e9272a0a2ba77e66446b0fae644e14f22d`.
- `concept-art/environment/COL-009-overview-r01-page-2.png`: 2621897 bytes, SHA-256 `633abcdbdc2583fa4cf2e189d564bf7d003384770ac9bcd0a97737787d4f3dd2`.

Independent Selvedge PASS: exact final pages inspected against approved material, cottage, kitchen, dock and seasonal references. Nonblocking: sample light not experimentally matched, context scenes illustrative, and material-specific tint masks and mobile read require actual validation.
