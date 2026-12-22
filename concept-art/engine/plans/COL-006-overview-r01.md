# COL-006 — Woodland debris overview r01

- Status: `art-approved` by founder on 2026-12-22; concept art only.
- Category: natural; required group, revision 1; no prior sheet.
- Intended output: `concept-art/environment/COL-006-overview-r01.png`.
- Pinned source: `639d6ed3ed0cac3ea17e413bef3f9b18c15efeb3`.

## Production specification

NAT-003 Fallen branch; NAT-004 Log; NAT-005 Stump. NAT-003 slender forked fallen twig/branch, naturally broken ends, one obvious fork, honey-brown fibrous bark with optional sparse moss; NAT-004 horizontal thick fallen short log, round end grain with concentric rings and natural broken/cut ends, longitudinal tactile bark and small moss patches, match LM-03 log silhouette but unadorned; NAT-005 upright low broad stump with uneven organic root flare, visible concentric cut rings, longitudinal bark, subtle moss at base, match LM-03 stump material/silhouette but not furniture. No carved icons, hardware, added foliage species or new interaction. Handcrafted matte Celestial Folkcraft with recognizable silhouettes, restrained local texture, genuine directional grain, no emissive material. Geometry and contact matter; small surface grain will be handled separately in Foundry. Negative space: natural objects remain outside required path and do not block navigation; no measured clearances or collision certification. No rig or functional interaction. Separate special props and existing terrain assignment identities. Variations are illustrative and remain within family.

### Canonical references

- `AGENTS.md`
- `governance/branches.md`
- `design/asset-register.json`
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/object-turnaround.layout.json`
- `asset-foundry/rendering/visual-development.md`
- `concept-art/places/LM-02-lanternwood.png`
- `concept-art/places/LM-08-wayside-objects-and-small-mysteries.png`
- `concept-art/places/LM-03-paths-rests-and-waymarks.png`
- `concept-art/environment/COL-009-overview-r01.png`
- `concept-art/environment/COL-011-overview-r01-page-2.png`
- `concept-art/scenes/CF-01-orchard-approach.png`

Exact actual references visually inspected: LM-02-lanternwood.png 07f1cda1a33c64f31a9ff4cffe28c197ef81e1bb; LM-08-wayside-objects-and-small-mysteries.png 548d0f84d6b4eeb9da24705d2e45cbae97e41b74; LM-03-paths-rests-and-waymarks.png 6105b41cd1c63ce08318b25f87a0bfcfb8fe449f; COL-009-overview-r01.png daea8d8f3b407c00e6449f76a677c835a79d04d5; COL-011-overview-r01-page-2.png 10b282ec6966d7860bb45b249804355da529c2b9; CF-01-orchard-approach.png 323c3f7e874ee6fc9277b471a2866ee85bad2abc. No missing blocking reference.

## Exact Studio arrangement

Single wide 3:2 landscape sheet: 3 named rows; FRONT, REAR, SIDE, THREE-QUARTER, TOP, UNDERSIDE / CONTACT, all same specimen and common scale within each row with a consistent baseline. Bottom: distinct family variation strips (three specimens per member), macro material details, illustrative common-scale comparison against an accepted stepping-stone, small unobstructed path-edge context and six palette chips. One accepted path slab as width P=1; branch length comparable or longer, log longer and thicker, stump low broad rooted base, all relative and unmeasured. Static objects; no grip/seat or animated states required. Show plausible actual ground contact, no floating objects. Underside may show roots/soil contact for stump and leaf litter, not a cutaway of unrelated geometry.

- **Front** (generate; `object.turnaround.front`): All NAT-003 Fallen branch, NAT-004 Log, NAT-005 Stump shown in matching specimen identity; neutral anterior broadside.
- **Rear** (generate; `object.turnaround.back`): All NAT-003 Fallen branch, NAT-004 Log, NAT-005 Stump shown in matching specimen identity; opposite anterior view.
- **Side** (generate; `object.turnaround.side`): All NAT-003 Fallen branch, NAT-004 Log, NAT-005 Stump shown in matching specimen identity; orthogonal profile.
- **Three-quarter** (generate; `object.turnaround.three-quarter`): All NAT-003 Fallen branch, NAT-004 Log, NAT-005 Stump shown in matching specimen identity; 45-degree oblique.
- **Top** (generate; `object.turnaround.top`): All NAT-003 Fallen branch, NAT-004 Log, NAT-005 Stump shown in matching specimen identity; orthographic plan.
- **Static state** (hidden; `object.states.state-1`): No state-specific activation; environment dress is separate.
- **Underside / contact** (generate; `object.contact.underside`): Actual underside/ground-contact view for each specimen, matching orientation and material; stump rooted contact, leaf patch thin contact.
- **Grip or seat** (hidden; `object.contact.grip`): Not furniture, not a hand interaction; no use or gameplay assertion.
- **Path-relative scale** (generate; `object.scale.with-resident`): One accepted path slab as width P=1; branch length comparable or longer, log longer and thicker, stump low broad rooted base, all relative and unmeasured. Use path reference instead of resident to avoid new character art.
- **Macro detail 1** (generate; `object.details.detail-1`): Branch broken end and longitudinal bark
- **Macro detail 2** (generate; `object.details.detail-2`): Log ring/endgrain vs longitudinal bark
- **Macro detail 3** (generate; `object.details.detail-3`): Stump root flare and cut growth rings
- **Family variants 1** (generate; `variations.variations.variant-1`): Three slender branch forms with natural fork variation
- **Family variants 2** (generate; `variations.variations.variant-2`): Three fallen logs with taper, lengths and moss variation
- **Family variants 3** (generate; `variations.variations.variant-3`): Three low root-flared stump variants with different organic rim

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Canonical Celestial Folkcraft anchor; illustrative not measured |
| Moss sage | `#91AA78` | Canonical Celestial Folkcraft anchor; illustrative not measured |
| Dusty lavender | `#A99BC9` | Canonical Celestial Folkcraft anchor; illustrative not measured |
| Honey amber | `#E8BD77` | Canonical Celestial Folkcraft anchor; illustrative not measured |
| Apple rose | `#C96872` | Canonical Celestial Folkcraft anchor; illustrative not measured |
| Mulberry ink | `#4A3F5C` | Canonical Celestial Folkcraft anchor; illustrative not measured |

## Image-generation brief

Render a polished wide storybook concept sheet in parchment, restrained ink and muted gold rules. NAT-003 slender forked fallen twig/branch, naturally broken ends, one obvious fork, honey-brown fibrous bark with optional sparse moss; NAT-004 horizontal thick fallen short log, round end grain with concentric rings and natural broken/cut ends, longitudinal tactile bark and small moss patches, match LM-03 log silhouette but unadorned; NAT-005 upright low broad stump with uneven organic root flare, visible concentric cut rings, longitudinal bark, subtle moss at base, match LM-03 stump material/silhouette but not furniture. No carved icons, hardware, added foliage species or new interaction. Single wide 3:2 landscape sheet: 3 named rows; FRONT, REAR, SIDE, THREE-QUARTER, TOP, UNDERSIDE / CONTACT, all same specimen and common scale within each row with a consistent baseline. Bottom: distinct family variation strips (three specimens per member), macro material details, illustrative common-scale comparison against an accepted stepping-stone, small unobstructed path-edge context and six palette chips. One accepted path slab as width P=1; branch length comparable or longer, log longer and thicker, stump low broad rooted base, all relative and unmeasured. Static objects; no grip/seat or animated states required. Show plausible actual ground contact, no floating objects. Underside may show roots/soil contact for stump and leaf litter, not a cutaway of unrelated geometry. Keep silhouette variants distinct from matching turnaround. Materials matte, tactile, warm and shaded without plastic gloss. No new species, labels beyond existing members, mechanics, ornate carvings, character renders or path redesign. Use attached canonical actual visuals; preserve correct labels and corresponding orientation. Footer: Concept art only; relative scale, no geometry or gameplay validation. Visually verify each row and view before presenting.

## Open items

- Non-blocking: Actual geometry, fit, collisions, texture maps, clearance, performance and phone readability remain unverified.
- Non-blocking: Founder artistic acceptance complete; technical validation separate.

## Artistic acceptance and visual QA

Founder accepted r01 2026-12-22. Momo and independent Selvedge visual review PASS: branch, log, stump, six views each, nine variants, three material macros, six palette chips and path-relative scale. Corrected branch underside and log dark contact strip; stump soil contact. No measured geometry, texture, fit, collision or gameplay validation.

- `concept-art/environment/COL-006-overview-r01.png`: 2711154 bytes, SHA-256 `d6eb8e9d34b0e3bea8ce5719dd1ca552ace3c09529a36ed5625dc3757137c072`.

Independent Selvedge reopened exact final PNG and approved source artwork: PASS. Minor natural shape/patch drift between views, dimensional consistency and underside/contact illustrative; technical reconstruction, scale and phone read remain unverified. No production asset or runtime change.
