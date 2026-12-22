# COL-010 — Exterior surfaces overview r01

- Status: `art-approved` by founder on 2026-12-22; concept art only.
- Assignment: `COL-010-overview`, required group, revision 1.
- Source commit: `274eef3db52b3a4b0c2802aee184bf393cbd2244`.

## Identity and authority

MAT-012 roofing/shingles; MAT-013 soil/grass; MAT-014 water/pond surface. Dusty rose rounded overlapping shingles, earthy brown ground and fine moss-sage low cover; calm blue-teal softly reflective water, local amber reflections. Nonmetallic, nonemissive; frost on bank and roof, open water.

- `concept-art/scenes/CF-06A-the-material-language.png` (visually inspected).
- `concept-art/places/ARC-001-exterior-r01.png` (visually inspected).
- `concept-art/scenes/CF-05A-the-lantern-dock.png` (visually inspected).
- `concept-art/scenes/CF-06B-the-four-seasons.png` (visually inspected).
- `concept-art/wardrobe/COL-008-overview-r01.png` (visually inspected).
- `concept-art/wardrobe/COL-008-overview-r01-page-2.png` (visually inspected).

## Exact Studio arrangement

Two coordinated rendered pages, with grouped views equivalent to the surface-study guide. Page 1 samples and light/state; page 2 edges, use contexts and map intent.

- **Flat repeat** (generate; `surface.repeat.flat`): Three same-scale rows, roof soil water.
- **Oblique** (generate; `surface.repeat.curved`): Shingle courses, ground cover, water at bank.
- **Edge** (generate; `surface.repeat.edge`): Roof boarding and rafter; turf to path; bank with continuous waterline and shallow bed.
- **Relative scale** (drawn ruler; `surface.scale.ruler`): 0–1 unitless specimen comparison; not measured.
- **Raking** (generate; `surface.light.raking`): Cottage shore dusk.
- **Neutral** (generate; `surface.light.neutral`): Same scene daylight.
- **Dry** (generate; `surface.states.state-1`): Dry reference samples.
- **Wet** (generate; `surface.states.state-2`): Wet shingles, soil, rain ripples.
- **Frost** (generate; `surface.states.state-3`): Frosted roof and bank; open water.
- **Base colour** (generate; `surface.maps.base`): Illustrative colour appearance, not an albedo bake.
- **Normal cue** (generate; `surface.maps.normal`): Illustrative directional relief, not a normal map; tangent +Y verification later.
- **ORM** (generate; `surface.maps.orm`): R AO, G roughness, B metalness; all exterior surface families nonmetallic.
- **Emissive** (drawn none; `surface.maps.emissive`): None; lighting separate.
- **Tint mask** (generate; `surface.maps.tint`): Only vegetation white; soil, roof, stone black; water illustrative.
- **Roof/eave** (generate; `transitions.transitions.transition-1`): Overlapping staggered shingles, boarding and rafter.
- **Soil/path** (generate; `transitions.transitions.transition-2`): Vegetated soil to bare path and rounded stone.
- **Pond/bank** (generate; `transitions.transitions.transition-3`): Continuous shoreline, mossy bank and shallow bed.
- **Moonlit** (generate; `transitions.transitions.transition-4`): Same approximate cottage and dock view at night.
- **Phone** (generate; `transitions.phone.phone`): Illustrative smaller-screen scene; not verified device rendering.

## Palette

| Name | Hex | Source |
|---|---|---|
| Sage | `#91AA78` | Provisional guide anchor; not measured or sampled |
| Lavender | `#A99BC9` | Provisional guide anchor; not measured or sampled |
| Rose | `#C96872` | Provisional guide anchor; not measured or sampled |
| Amber | `#E8BD77` | Provisional guide anchor; not measured or sampled |
| Parchment | `#FFF3DF` | Provisional guide anchor; not measured or sampled |
| Pond teal | `#548B8F` | Provisional guide anchor; not measured or sampled |

## Open items

- Non-blocking: Actual maps, colour/roughness values, shader, geometry, tiling, physical dimensions and device tests remain unverified.
- Non-blocking: Founder artistic acceptance complete; technical validation remains separate.

## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and independent Selvedge visually reviewed all files. Three exterior materials with dry/wet/frost, corrected unitless ruler and open-water captions, vegetation-only tint mask. No measured maps, shader, geometry, fit or device acceptance.

- `concept-art/environment/COL-010-overview-r01.png`: 2950114 bytes, SHA-256 `03759692dcbc4ac7463f83b9aa680fd480a122b5e546e3c15546cb53a4e6b342`.
- `concept-art/environment/COL-010-overview-r01-page-2.png`: 2666852 bytes, SHA-256 `d6c7ab8060e30b18ec9ac66644f599ef0815b091f90bbfe729a6e089503019ca`.

Independent Selvedge PASS: exact final pages inspected against approved material, cottage, kitchen, dock and seasonal references. Nonblocking: sample light not experimentally matched, context scenes illustrative, and material-specific tint masks and mobile read require actual validation.
