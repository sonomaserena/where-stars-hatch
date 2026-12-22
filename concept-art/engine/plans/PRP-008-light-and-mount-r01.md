# PRP-008 — Lantern — light and mount r01

- Status: `art-approved` — founder accepted both sheets 2026-12-22 (Sentinel_71d9d0229c788191b4ae399ebc805396).
- Assignment: PRP-008-light-and-mount, required prop, revision 1; no previous plan or artwork for this assignment.
- Output: `concept-art/places/PRP-008-light-and-mount-r01.png`.
- Pinned source: `90ea07ce187a2cb97690992d991825ae90700aa4`.

## Production specification

Celestial Folkcraft tactile miniature craft. Muted aged brass, amber painted glass, honey wood, woven linen, beeswax and restrained localized glow, no neon or heavy bloom. PRP-008 identity from LM-02 isolated lantern: squat four-sided brass frame, amber panes each with one large cream five-point star and small star accents, shallow pyramidal cap, single open circular ring, substantial flat foot; honey shepherd crook and rose bow. CF-05A corroborates same lantern placed on dock, suspended or on pedestal. ARC-001 exterior P2 porch variant already approved: simple tapered four-pane warm amber glass, brass top and base, ring at top attached to scroll bracket with two fasteners; retain distinct variant rather than overwrite. PRP-009 family is ordinary light sources, reuses COL-033 PRP-020 pleated honey turned-wood lamp and PRP-019 pearl crescent nightlight, COL-034 DEC-006 honeycomb beeswax chamberstick and DEC-002/003 warm bulbs and ribbed paper lanterns; show as existing reference examples, not new IDs or replacements. Do not change approved objects or cottage layout. Preserve silhouette when light toggles; soft pool, unlit amber glass readable, no glare. No actual dimensions, electrical circuitry, fire safety, fixture fit, clearance, photometry, animation, or game runtime validation.

### Sources

- `AGENTS.md`
- `design/asset-register.json`
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/object-turnaround.layout.json`
- `concept-art/places/LM-02-lanternwood.png` (visually inspected; SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)
- `concept-art/scenes/CF-05A-the-lantern-dock.png` (visually inspected; SHA-256 `0e468d648989970fe631008c875f796afed1f9e9c849a1a96c7852ebf1c3f1d2`)
- `concept-art/places/COL-033-overview-r01.png` (visually inspected; SHA-256 `ef4980a202cef639af60ce11624c754fd6c398a7be9869fdf30340de0a185242`)
- `concept-art/places/COL-034-overview-r01.png` (visually inspected; SHA-256 `b19bf69afea952ffcd19145101008a4753f7622f9561540e1814d73824542981`)
- `concept-art/places/ARC-001-exterior-r01-page-2.png` (visually inspected; SHA-256 `c0507b29829ba8b194c71bc9077cd96699235eabb7dd8cc20239955a96ca5525`)

## Exact Studio arrangement

One wide landscape focused sheet: 5 matched unlit views on common baseline; 4 same-lantern light states; flat underside, ring grip, and illustrative resident/post scale; 5 clear construction detail panels (crook, existing plain porch variant, dock post cap, glass macro, hanging branch). Six palette chips. Keep actual mount contact visible and the same canonical star lantern except clearly identified porch variant.

- **front** (generate; `object.turnaround.front`): Same canonical LM-02 square-bodied lantern, unlit, front view; consistent cap, ring and flat foot, star panes.
- **three-quarter** (generate; `object.turnaround.three-quarter`): Same canonical LM-02 square-bodied lantern, unlit, three-quarter view; consistent cap, ring and flat foot, star panes.
- **side** (generate; `object.turnaround.side`): Same canonical LM-02 square-bodied lantern, unlit, side view; consistent cap, ring and flat foot, star panes.
- **back** (generate; `object.turnaround.back`): Same canonical LM-02 square-bodied lantern, unlit, back view; consistent cap, ring and flat foot, star panes.
- **top** (generate; `object.turnaround.top`): Same canonical LM-02 square-bodied lantern, unlit, top view; consistent cap, ring and flat foot, star panes.
- **Off** (generate; `object.states.state-1`): Unlit, amber glazing and opaque stars readable.
- **Lit dusk** (generate; `object.states.state-2`): Same lantern, soft warm core from glass only.
- **Night** (generate; `object.states.state-3`): Same lantern in small localized warm pool, blue-violet ambient; no heavy bloom.
- **Still alternative** (generate; `object.states.state-4`): Same illuminated lantern with static glow, no pulse, flashing or intensity obligation.
- **Flat base underside** (generate; `object.contact.underside`): Flat square foot, ring not duplicated; no new mechanism.
- **Ring grip** (generate; `object.contact.grip`): Illustrative mitten holding the single ring; open loop, lantern hangs upright, no grip/fit claim.
- **Relative scale** (generate; `object.scale.with-resident`): Adult doll silhouette and garden crook post about 1.6 times adult as LM-02 illustration; no dimensions.
- **Crook mount** (generate; `object.details.detail-1`): Single open ring captured by crook hook, short rose bow below curve.
- **Porch mount variant** (generate; `object.details.detail-2`): Existing ARC-001 tapered plain four-pane lantern, two-fastener wall scroll bracket, clear of door; no exact clearance.
- **Dock mount** (generate; `object.details.detail-3`): Canonical star lantern seated on square dock post cap, full foot contact; no structural claim.
- **Pane and rim** (generate; `object.details.detail-4`): Amber glass with cream star and fine brass frame; no electrical or flame engineering.
- **Tree hanging** (generate; `object.details.detail-5`): Canonical ring captured by short simple hook/branch fixture, no clipping; illustrative only.

## Palette

| Name | Hex | Source |
|---|---|---|
| Cream wool | `#F3E3C8` | COL-033 and COL-034 accepted materials; illustrative |
| Honey wood | `#ECA140` | COL-033 and COL-034 accepted materials; illustrative |
| Dusty rose | `#D49A9C` | COL-033 and COL-034 accepted materials; illustrative |
| Moss sage | `#918A59` | COL-033 and COL-034 accepted materials; illustrative |
| Muted brass | `#C98D36` | COL-033 and COL-034 accepted materials; illustrative |
| Lavender | `#A99BC9` | COL-033 and COL-034 accepted materials; illustrative |

## Image-generation brief

One wide landscape focused sheet: 5 matched unlit views on common baseline; 4 same-lantern light states; flat underside, ring grip, and illustrative resident/post scale; 5 clear construction detail panels (crook, existing plain porch variant, dock post cap, glass macro, hanging branch). Six palette chips. Keep actual mount contact visible and the same canonical star lantern except clearly identified porch variant. Celestial Folkcraft tactile miniature craft. Muted aged brass, amber painted glass, honey wood, woven linen, beeswax and restrained localized glow, no neon or heavy bloom. PRP-008 identity from LM-02 isolated lantern: squat four-sided brass frame, amber panes each with one large cream five-point star and small star accents, shallow pyramidal cap, single open circular ring, substantial flat foot; honey shepherd crook and rose bow. CF-05A corroborates same lantern placed on dock, suspended or on pedestal. ARC-001 exterior P2 porch variant already approved: simple tapered four-pane warm amber glass, brass top and base, ring at top attached to scroll bracket with two fasteners; retain distinct variant rather than overwrite. PRP-009 family is ordinary light sources, reuses COL-033 PRP-020 pleated honey turned-wood lamp and PRP-019 pearl crescent nightlight, COL-034 DEC-006 honeycomb beeswax chamberstick and DEC-002/003 warm bulbs and ribbed paper lanterns; show as existing reference examples, not new IDs or replacements. Do not change approved objects or cottage layout. Preserve silhouette when light toggles; soft pool, unlit amber glass readable, no glare. No actual dimensions, electrical circuitry, fire safety, fixture fit, clearance, photometry, animation, or game runtime validation. Polished landscape parchment concept sheet with crisp dark labels and restrained muted gold rules; richly tactile miniature renders, soft shadow, clean margin. Footer: Concept art only; no measured fit, safety or gameplay validation. Use only relevant approved images as visual references, not their layouts. Independently review exact rendered art before founder acceptance.

## Open items

- Non-blocking: Actual measured fixture fit, safety, materials, light behavior and gameplay remain unverified.
- Completed: Founder artistic acceptance recorded 2026-12-22.


## Artistic acceptance and visual QA

Founder accepted 2026-12-22. Momo and independent Selvedge reviewed exact artwork against LM-02, CF-05A and ARC-001 exterior. Five matched unlit views, four light states, flat foot, single ring grip, relative crook scale, crook, plain-window porch variant, dock, pane and branch mount details. Six swatches. Night and static glow are similar; concept only, no measured fit, structural safety, photometry, animation or gameplay validation.

- `PRP-008-light-and-mount-r01.png` — 2663961 bytes; SHA-256 `159231b7d4545d087d36f2f7a1e0fd733ec87357d3e4e7b88b9237044b483c1d`.
