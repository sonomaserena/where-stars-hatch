# COL-021 — Bakery & drinks r01

- Status: `art-approved` (founder acceptance 2026-12-22, Sentinel_509930f1444881919a551d62fab507fa).
- Assignment: COL-021-overview, required food/collectible group, revision 1. No prior plan or output for this assignment.
- Output: `concept-art/places/COL-021-overview-r01.png`.
- Pinned source: `2929f5081ab7611abb80bb324ed8bc7919814331`.

## Production specification

- **FOD-003 Cake** — Preserve FUR-015 accepted Bloom Day round two-layer sponge cake with cream icing, scalloped piped edges, scattered peach/lavender Venus petals (example) and exactly two slim twisted unlit candles in brass star holders, on cream ceramic plate. Whole front/three-quarter/top, cut section with two sponge layers and thin cream filling; removed wedge separate, both candles stay in remaining cake. Ordinary LM-08 slice with berry garnish is separate ordinary tea cake example, not Bloom Day redesign.
- **FOD-004 Pastry** — LM-06 golden miniature croissant and round apple pastry, woven-looking baked crust and apple filling; front/three-quarter/top, cross-section with layered dough and apple center, no raw ingredients as garnish unless visible reference; one portion beside paw.
- **FOD-005 Drink** — LM-08 cream ceramic mug with sage leaf motif, rounded handle, red/amber tea. Empty and filled matching mug and top view, gentle steam as optional illustration, calm still version. No spills or exaggerated steam.

Material language: handcrafted Celestial Folkcraft miniature game art, tactile felt-like skins, soft matte food surfaces, hand-crafted pottery, honey wood, muted earthy palette and gentle natural shadows; food remains recognizable, with plausible cut sections and portions independent of paws. No real birth data, no invented recipe measurements or new gameplay requirements; no edible material/safety, pickup clearance, texture or runtime validation. Existing accepted references govern. Representative variations not new asset IDs. Concept art only.

### Sources
- `design/asset-register.json`
- `design/game-design.md` (Bloom Day cake, gifts)
- `design/starpost.md`
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/collection-lineup.layout.json`
- `concept-art/places/LM-06-little-bakery.png` (visually inspected SHA-256 `38724b3c3345a6331f83f44e460008c7190fe5e8eda34e93fb303853ff18605e`)
- `concept-art/places/LM-08-wayside-objects-and-small-mysteries.png` (visually inspected SHA-256 `c137eaf1c53722c4f271a717cd9082530b627f116f9ed2b2cd096cbec6f43199`)
- `concept-art/places/FUR-015-hearth-and-cake-r01.png` (visually inspected SHA-256 `87d2bc01b74dff1e3552f395de6cbbd01d94d5d1809af3c339aab43efe51b0ab`)
- `concept-art/places/COL-016-overview-r01.png` (visually inspected SHA-256 `1b2252473f7ea3900cce83ea9c3389593b12a1c5a77c88a2374444ce944e4bd6`)

## Exact Studio arrangement

One wide landscape sheet with three separately labeled registered groups; FOD-003 whole front/3q/top and cut section of accepted Bloom Day cake, two unlit twisted candles in brass stars; ordinary berry slice separate. FOD-004 croissant and round apple pastry whole/front/3q/top, cut section. FOD-005 cream leaf mug empty/full/top, quiet steam optional. Portion vs paw, silhouettes, a little bakery/tea vignette, four macro/section details, six swatches. No new mechanics or fixed chart values.

- **FOD-003 Cake** (generate; `lineup.lineup.member-1`): Preserve FUR-015 accepted Bloom Day round two-layer sponge cake with cream icing, scalloped piped edges, scattered peach/lavender Venus petals (example) and exactly two slim twisted unlit candles in brass star holders, on cream ceramic plate. Whole front/three-quarter/top, cut section with two sponge layers and thin cream filling; removed wedge separate, both candles stay in remaining cake. Ordinary LM-08 slice with berry garnish is separate ordinary tea cake example, not Bloom Day redesign.
- **FOD-004 Pastry** (generate; `lineup.lineup.member-2`): LM-06 golden miniature croissant and round apple pastry, woven-looking baked crust and apple filling; front/three-quarter/top, cross-section with layered dough and apple center, no raw ingredients as garnish unless visible reference; one portion beside paw.
- **FOD-005 Drink** (generate; `lineup.lineup.member-3`): LM-08 cream ceramic mug with sage leaf motif, rounded handle, red/amber tea. Empty and filled matching mug and top view, gentle steam as optional illustration, calm still version. No spills or exaggerated steam.
- **Relative silhouettes** (generate; `lineup.silhouettes.silhouettes`): At one illustrative scale, no numeric dimensions.
- **Small object read** (generate; `lineup.distance.distance`): Quiet bakery counter and two mugs with ordinary berry cake slice at absent-guest table, no actual gameplay layout. Relative silhouette strip and paw beside one pastry; no consumption requirement.
- **Paw / hand portion** (generate; `lineup.scale.with-resident`): Quiet bakery counter and two mugs with ordinary berry cake slice at absent-guest table, no actual gameplay layout. Relative silhouette strip and paw beside one pastry; no consumption requirement.
- **Detail 1** (generate; `lineup.details.detail-1`): Bloom Day cake section: exactly two layers and cream filling; separate candles and little brass star bases.
- **Detail 2** (generate; `lineup.details.detail-2`): Apple pastry cut: baked golden crust, soft apple center.
- **Detail 3** (generate; `lineup.details.detail-3`): Croissant section: curved laminated interior, golden crust.
- **Detail 4** (generate; `lineup.details.detail-4`): Tea in cream ceramic leaf mug; rim, hollow interior, amber/rose liquid surface.

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Game design palette anchor; illustrative |
| Apple rose | `#C96872` | Game design palette anchor; illustrative |
| Honey amber | `#E8BD77` | Game design palette anchor; illustrative |
| Moss sage | `#91AA78` | Game design palette anchor; illustrative |
| Dusty lavender | `#A99BC9` | Game design palette anchor; illustrative |
| Mulberry ink | `#4A3F5C` | Game design palette anchor; illustrative |

## Image-generation brief

One wide landscape sheet with three separately labeled registered groups; FOD-003 whole front/3q/top and cut section of accepted Bloom Day cake, two unlit twisted candles in brass stars; ordinary berry slice separate. FOD-004 croissant and round apple pastry whole/front/3q/top, cut section. FOD-005 cream leaf mug empty/full/top, quiet steam optional. Portion vs paw, silhouettes, a little bakery/tea vignette, four macro/section details, six swatches. No new mechanics or fixed chart values. FOD-003 Cake: Preserve FUR-015 accepted Bloom Day round two-layer sponge cake with cream icing, scalloped piped edges, scattered peach/lavender Venus petals (example) and exactly two slim twisted unlit candles in brass star holders, on cream ceramic plate. Whole front/three-quarter/top, cut section with two sponge layers and thin cream filling; removed wedge separate, both candles stay in remaining cake. Ordinary LM-08 slice with berry garnish is separate ordinary tea cake example, not Bloom Day redesign. FOD-004 Pastry: LM-06 golden miniature croissant and round apple pastry, woven-looking baked crust and apple filling; front/three-quarter/top, cross-section with layered dough and apple center, no raw ingredients as garnish unless visible reference; one portion beside paw. FOD-005 Drink: LM-08 cream ceramic mug with sage leaf motif, rounded handle, red/amber tea. Empty and filled matching mug and top view, gentle steam as optional illustration, calm still version. No spills or exaggerated steam. Material language: handcrafted Celestial Folkcraft miniature game art, tactile felt-like skins, soft matte food surfaces, hand-crafted pottery, honey wood, muted earthy palette and gentle natural shadows; food remains recognizable, with plausible cut sections and portions independent of paws. No real birth data, no invented recipe measurements or new gameplay requirements; no edible material/safety, pickup clearance, texture or runtime validation. Existing accepted references govern. Representative variations not new asset IDs. Concept art only. Warm ivory parchment landscape reference plate, crisp dark serif labels, fine gold rules, large readable panels and coherent scale. Four macro details, six named chips. Footer: Concept art only; illustrative scale; no measured fit, safety or gameplay validation.

## Open items

- Non-blocking: Actual measured geometry, pickup, material, safety and gameplay remain unverified.

## Accepted artwork and visual review

Founder accepted 2026-12-22 (Sentinel_509930f1444881919a551d62fab507fa). Momo and independent Selvedge visually reviewed the exact final PNG after a targeted correction; PASS. Two-layer Bloom Day cake with two unlit twisted candles on brass stars, cut section/wedge, berry slice, croissant and lattice apple pastry; leaf mug empty/full/still/top, quiet steam, bakery vignette, four macros and six swatches. No food safety, physical fit or gameplay validation.

- File: `concept-art/places/COL-021-overview-r01.png`
- SHA-256: `daffda6e3ecbb511c882dc16f814df79795d600431bd189236508cb1668d1520`
- Bytes: 2376036
