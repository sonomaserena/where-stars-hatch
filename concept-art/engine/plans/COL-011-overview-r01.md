# COL-011 — Path kit overview r01

- Status: `art-approved` by founder on 2026-12-22; concept art only.
- Category: terrain; assignment `COL-011-overview`; required group; revision 1, no prior sheet.
- Intended outputs: `concept-art/environment/COL-011-overview-r01.png`, `concept-art/environment/COL-011-overview-r01-page-2.png`.
- Pinned source: `b1e6a05bdbac306d82f7d4800da4e627cd5c8a03`.

## Production specification

TER-001 dirt path; TER-002 stone path; TER-003 stepping stones; TER-004 sand. Dirt is compacted warm brown with fine speckle; stone path is a continuous flush tessellated irregular rounded rose-gray fieldstone surface with narrow mortar/soil joints; stepping stones are large separated low oval/irregular warm pink-gray slabs embedded in moss-sage turf, route continues between (LM-03, CF-01); sand is fine pale honey/cream matte grains with soft subtle ripples, no beach props. Match accepted COL-010 soil and pond material and LM-03 rounded stone.

Each material in dry, wet and frosted state; preserve path footprint and material identity. Wet is subtly darker and muted, no mirror-gloss or deep puddles. Frost along margins with actual walking surface readable; no navigation blocker. Tactile handmade Celestial Folkcraft; silhouette and edges depend on geometry, micrograin on material maps. Avoid glossy plastic, exaggerated glare or snowy clearance obstructions. Negative space: path stays continuous, visibly unobstructed; no measured widths, walkability or collision claims. No rig. Use representative matched specimen sizes, relative scale only. Preserve COL-010 material treatments. Actual tiling, UV, texture maps, route/collision and device validation deferred to Asset Foundry.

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
- `concept-art/scenes/CF-01-orchard-approach.png`

Source images visually examined, exact Git blobs: LM-03-paths-rests-and-waymarks.png 6105b41cd1c63ce08318b25f87a0bfcfb8fe449f; COL-010-overview-r01.png 2de8e2850522ecabad66927b5e8d5ac485a524c0; COL-010-overview-r01-page-2.png 31370e04dc2907a88e47a539fd6c97ba400a4f1e; CF-06B-the-four-seasons.png 8e6b61e5eb8acc10ed6c4f477b23083c151ab4f3; CF-01-orchard-approach.png 323c3f7e874ee6fc9277b471a2866ee85bad2abc. No missing visual input.

## Exact Studio arrangement

Page 1: Four rows TER-001 through TER-004; columns tiled top, oblique patch, dry/wet/frosted comparison (three matched thumbnails); a relative unitless 0–1 specimen ruler and six color/material swatches.

Page 2: Four cross-section/edge cards with plausible layers, labels and flat walking surfaces; four transition strips (dirt/turf, dirt/continuous stone, stone/stepping, sand/dirt) plus compact phone read showing contiguous path and separated stepping-stone route on turf. Small neutral/raking comparison and map-intent note. No production sizes or tested navigation.

- **Tiled top** (generate; `surface.repeat.flat`): Matched top/plan swatches, all registered terrain families.
- **Oblique patch** (generate; `surface.repeat.curved`): Same specimen under oblique camera with tactile relief.
- **Edge cross-section** (generate; `surface.repeat.edge`): Matched cross sections, clear junctions and plausible visible strata, not construction measurements.
- **Relative ruler** (drawn ruler; `surface.scale.ruler`): 0, .25, .5, .75, 1; unitless specimen width only.
- **Raking light** (generate; `surface.light.raking`): Low angle directional light study on same terrain patch.
- **Neutral light** (generate; `surface.light.neutral`): Soft even light, same terrain identity.
- **Dry** (generate; `surface.states.state-1`): Each material in dry, wet and frosted state; preserve path footprint and material identity. Wet is subtly darker and muted, no mirror-gloss or deep puddles. Frost along margins with actual walking surface readable; no navigation blocker.
- **Wet** (generate; `surface.states.state-2`): Each material in dry, wet and frosted state; preserve path footprint and material identity. Wet is subtly darker and muted, no mirror-gloss or deep puddles. Frost along margins with actual walking surface readable; no navigation blocker.
- **Frosted** (generate; `surface.states.state-3`): Each material in dry, wet and frosted state; preserve path footprint and material identity. Wet is subtly darker and muted, no mirror-gloss or deep puddles. Frost along margins with actual walking surface readable; no navigation blocker.
- **Base colour** (hidden; `surface.maps.base`): COL-010 governs material map intent; not repeated here.
- **Normal** (hidden; `surface.maps.normal`): COL-010 governs material map intent.
- **ORM** (hidden; `surface.maps.orm`): COL-010 governs map intent; terrain nonmetallic.
- **Emissive** (drawn none; `surface.maps.emissive`): None; local light separate.
- **Tint mask** (hidden; `surface.maps.tint`): COL-010 governs vegetation-only tint.
- **Transition 1** (generate; `transitions.transitions.transition-1`): Dirt to turf, feathered but readable edge.
- **Transition 2** (generate; `transitions.transitions.transition-2`): Dirt to contiguous flat stone path, flush transition.
- **Transition 3** (generate; `transitions.transitions.transition-3`): Stone path to separate stepping stones, all embedded flush in traversable turf.
- **Transition 4** (generate; `transitions.transitions.transition-4`): Fine sand to compacted dirt, no abrupt edge.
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

Render two coordinated 3:2 landscape concept sheets, parchment ground, dark mulberry ink labels, slim muted gold rules and tactile handcrafted surface imagery. Page 1: Four rows TER-001 through TER-004; columns tiled top, oblique patch, dry/wet/frosted comparison (three matched thumbnails); a relative unitless 0–1 specimen ruler and six color/material swatches. Page 2: Four cross-section/edge cards with plausible layers, labels and flat walking surfaces; four transition strips (dirt/turf, dirt/continuous stone, stone/stepping, sand/dirt) plus compact phone read showing contiguous path and separated stepping-stone route on turf. Small neutral/raking comparison and map-intent note. No production sizes or tested navigation. Dirt is compacted warm brown with fine speckle; stone path is a continuous flush tessellated irregular rounded rose-gray fieldstone surface with narrow mortar/soil joints; stepping stones are large separated low oval/irregular warm pink-gray slabs embedded in moss-sage turf, route continues between (LM-03, CF-01); sand is fine pale honey/cream matte grains with soft subtle ripples, no beach props. Match accepted COL-010 soil and pond material and LM-03 rounded stone. Each material in dry, wet and frosted state; preserve path footprint and material identity. Wet is subtly darker and muted, no mirror-gloss or deep puddles. Frost along margins with actual walking surface readable; no navigation blocker. Use the exact attached reference art as style and surface authority; no invented asset IDs, no gameplay screenshot layouts or third-party assets. Clear legible typography; scale and phone inset illustrative only. Preserve material identities and orientation between views. QA check all labels, no missing panels, continuity of surface/route and waterline, snow remains ordinary winter with exposed route, no technical acceptance. 

## Open items

- Non-blocking: Actual repeat, scale, physical construction, texture maps, shader, collision, accessibility and device testing remain unverified.
- Non-blocking: Founder artistic acceptance complete; technical validation separate.

## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and Selvedge reviewed exact artwork against six terrain references. Four families, 20 matched surface/state views, six palette chips, unitless scale, four cross-sections and joins, illustrative phone read. Continuous paving distinct from isolated stepping stones. No measured geometry, tiling, texture, collision or device acceptance.

- `concept-art/environment/COL-011-overview-r01.png`: 3260497 bytes, SHA-256 `5ed1798286db1b80fbd2da05eea4c313094e42aea95a4a83cb6b3829959aef81`.
- `concept-art/environment/COL-011-overview-r01-page-2.png`: 3032788 bytes, SHA-256 `25dcba262ce1cfd8de423c95b70357732229c4b91d90d433950ba0a96a4387cd`.

Independent Selvedge PASS. Section relief illustrative, context crop not a navigation or architecture plan, accepted cottage authority unchanged. Surface-map note refers to future validation. No new game assets or runtime change.
