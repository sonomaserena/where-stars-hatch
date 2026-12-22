# COL-012 — Bank and snow transitions overview r01

- Status: `art-approved` by founder on 2026-12-22; concept art only.
- Category: terrain; assignment `COL-012-overview`; required group; revision 1, no prior sheet.
- Intended outputs: `concept-art/environment/COL-012-overview-r01.png`, `concept-art/environment/COL-012-overview-r01-page-2.png`.
- Pinned source: `b1e6a05bdbac306d82f7d4800da4e627cd5c8a03`.

## Production specification

TER-005 pond bank; TER-006 snow edge. Pond bank is rounded brown earth, moss-sage low felted turf and subdued pink-gray stone, gently slopes through continuous blue-teal waterline to shallow bed. Snow edge is soft off-white snow with lavender shadows, scalloped fringe melting to sage turf and visible stone/dirt route; ordinary winter independent of holiday adornment. Maintain open water at frosted banks; match CF-05A, CF-06B and accepted COL-010.

Three matched conditions for pond bank (dry shore, rain-wet shore with ripples, frosted bank/open water) and snow edge (bare/dry, wet thaw, settled snow/frost). No forced ice, no holiday objects, no obstructed routes. No claim water access or locomotion on ice. Tactile handmade Celestial Folkcraft; silhouette and edges depend on geometry, micrograin on material maps. Avoid glossy plastic, exaggerated glare or snowy clearance obstructions. Negative space: path stays continuous, visibly unobstructed; no measured widths, walkability or collision claims. No rig. Use representative matched specimen sizes, relative scale only. Preserve COL-010 material treatments. Actual tiling, UV, texture maps, route/collision and device validation deferred to Asset Foundry.

### Canonical references

- `AGENTS.md`
- `governance/branches.md`
- `design/asset-register.json`
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/surface-study.layout.json`
- `asset-foundry/rendering/visual-development.md`
- `concept-art/places/LM-03-paths-rests-and-waymarks.png`
- `concept-art/environment/COL-010-overview-r01.png`
- `concept-art/environment/COL-010-overview-r01-page-2.png`
- `concept-art/scenes/CF-06B-the-four-seasons.png`
- `concept-art/scenes/CF-05A-the-lantern-dock.png`
- `concept-art/scenes/CF-01-orchard-approach.png`

Source images visually examined, exact Git blobs: LM-03-paths-rests-and-waymarks.png 6105b41cd1c63ce08318b25f87a0bfcfb8fe449f; COL-010-overview-r01.png 2de8e2850522ecabad66927b5e8d5ac485a524c0; COL-010-overview-r01-page-2.png 31370e04dc2907a88e47a539fd6c97ba400a4f1e; CF-06B-the-four-seasons.png 8e6b61e5eb8acc10ed6c4f477b23083c151ab4f3; CF-05A-the-lantern-dock.png da9e1c85795063c77d3816a01dce8b39bafe589b; CF-01-orchard-approach.png 323c3f7e874ee6fc9277b471a2866ee85bad2abc. No missing visual input.

## Exact Studio arrangement

Page 1: Two large material rows with tiled top/plan, oblique patch, three matched weather thumbnails (dry/wet/frosted; snow thaw and settled snow); relative unitless 0–1 ruler, six color swatches. Distinguish open pond not solid ice.

Page 2: Two large clearly labelled edge cross sections, pond bank continuous waterline and shallow bed, snow edge feathered layer over turf and stone surface clear; three transition/context studies; same route in dry/wet/snow if possible. Phone-size illustrative route read and neutral/raking cues, no blockage. No actual geometry or shader metrics.

- **Tiled top** (generate; `surface.repeat.flat`): Matched top/plan swatches, all registered terrain families.
- **Oblique patch** (generate; `surface.repeat.curved`): Same specimen under oblique camera with tactile relief.
- **Edge cross-section** (generate; `surface.repeat.edge`): Matched cross sections, clear junctions and plausible visible strata, not construction measurements.
- **Relative ruler** (drawn ruler; `surface.scale.ruler`): 0, .25, .5, .75, 1; unitless specimen width only.
- **Raking light** (generate; `surface.light.raking`): Low angle directional light study on same terrain patch.
- **Neutral light** (generate; `surface.light.neutral`): Soft even light, same terrain identity.
- **Dry** (generate; `surface.states.state-1`): Three matched conditions for pond bank (dry shore, rain-wet shore with ripples, frosted bank/open water) and snow edge (bare/dry, wet thaw, settled snow/frost). No forced ice, no holiday objects, no obstructed routes. No claim water access or locomotion on ice.
- **Wet** (generate; `surface.states.state-2`): Three matched conditions for pond bank (dry shore, rain-wet shore with ripples, frosted bank/open water) and snow edge (bare/dry, wet thaw, settled snow/frost). No forced ice, no holiday objects, no obstructed routes. No claim water access or locomotion on ice.
- **Frosted** (generate; `surface.states.state-3`): Three matched conditions for pond bank (dry shore, rain-wet shore with ripples, frosted bank/open water) and snow edge (bare/dry, wet thaw, settled snow/frost). No forced ice, no holiday objects, no obstructed routes. No claim water access or locomotion on ice.
- **Base colour** (hidden; `surface.maps.base`): COL-010 governs material map intent; not repeated here.
- **Normal** (hidden; `surface.maps.normal`): COL-010 governs material map intent.
- **ORM** (hidden; `surface.maps.orm`): COL-010 governs map intent; terrain nonmetallic.
- **Emissive** (drawn none; `surface.maps.emissive`): None; local light separate.
- **Tint mask** (hidden; `surface.maps.tint`): COL-010 governs vegetation-only tint.
- **Transition 1** (generate; `transitions.transitions.transition-1`): Pond bank: turf to moist exposed earth to clear waterline and shallow bed.
- **Transition 2** (generate; `transitions.transitions.transition-2`): Stone path to snowy turf: tops remain clearly visible, gentle feathered edge.
- **Transition 3** (generate; `transitions.transitions.transition-3`): Snow edge beside pond: frost on shore, open water and readable dry land route.
- **Phone read** (generate; `transitions.phone.phone`): Illustrative phone-size framing, readable and clear routes; never claim actual device or collision test.

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Celestial Folkcraft canonical anchor, not measured specimen |
| Moss sage | `#91AA78` | Celestial Folkcraft canonical anchor, not measured specimen |
| Dusty lavender | `#A99BC9` | Celestial Folkcraft canonical anchor, not measured specimen |
| Pond teal | `#87BDBD` | Celestial Folkcraft canonical anchor, not measured specimen |
| Honey amber | `#E8BD77` | Celestial Folkcraft canonical anchor, not measured specimen |
| Moon pearl | `#E8E4F5` | Celestial Folkcraft canonical anchor, not measured specimen |

## Image-generation brief

Render two coordinated 3:2 landscape concept sheets, parchment ground, dark mulberry ink labels, slim muted gold rules and tactile handcrafted surface imagery. Page 1: Two large material rows with tiled top/plan, oblique patch, three matched weather thumbnails (dry/wet/frosted; snow thaw and settled snow); relative unitless 0–1 ruler, six color swatches. Distinguish open pond not solid ice. Page 2: Two large clearly labelled edge cross sections, pond bank continuous waterline and shallow bed, snow edge feathered layer over turf and stone surface clear; three transition/context studies; same route in dry/wet/snow if possible. Phone-size illustrative route read and neutral/raking cues, no blockage. No actual geometry or shader metrics. Pond bank is rounded brown earth, moss-sage low felted turf and subdued pink-gray stone, gently slopes through continuous blue-teal waterline to shallow bed. Snow edge is soft off-white snow with lavender shadows, scalloped fringe melting to sage turf and visible stone/dirt route; ordinary winter independent of holiday adornment. Maintain open water at frosted banks; match CF-05A, CF-06B and accepted COL-010. Three matched conditions for pond bank (dry shore, rain-wet shore with ripples, frosted bank/open water) and snow edge (bare/dry, wet thaw, settled snow/frost). No forced ice, no holiday objects, no obstructed routes. No claim water access or locomotion on ice. Use the exact attached reference art as style and surface authority; no invented asset IDs, no gameplay screenshot layouts or third-party assets. Clear legible typography; scale and phone inset illustrative only. Preserve material identities and orientation between views. QA check all labels, no missing panels, continuity of surface/route and waterline, snow remains ordinary winter with exposed route, no technical acceptance. 

## Open items

- Non-blocking: Actual repeat, scale, physical construction, texture maps, shader, collision, accessibility and device testing remain unverified.
- Non-blocking: Founder artistic acceptance complete; technical validation separate.

## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and Selvedge reviewed exact artwork against six terrain references. Pond bank and snow edge, dry/wet/frost, open water and exposed route. Corrected snow section, map note and snowy roof. Six chips, three weather contexts and illustrative phone read. No measured geometry, tiling, texture, collision or device acceptance.

- `concept-art/environment/COL-012-overview-r01.png`: 2867294 bytes, SHA-256 `b07c31e641622bf55df92622078b57bd7997c293c5f2ded67ae1c7da47777b75`.
- `concept-art/environment/COL-012-overview-r01-page-2.png`: 2779029 bytes, SHA-256 `84ca6dd2b091f315dd077c83fea5640b922de509d91328abdc98b3861a87b90a`.

Independent Selvedge PASS. Section relief illustrative, context crop not a navigation or architecture plan, accepted cottage authority unchanged. Surface-map note refers to future validation. No new game assets or runtime change.
