# COL-023 — Wildlife availability and Living Rhythm r01

- Status: `art-approved` by founder (2026-12-23, Sentinel_d11c5b3b35088191b80b6d7e9c9902bb).
- Assignment: COL-023-availability, required wildlife system, revision 1. No prior plan.
- Output: `concept-art/environment/COL-023-availability-r01.png`.
- Pinned source: `8bc1fced0e5c7cc8e5170a6a4f57950a4bc5a006`.

## Production specification

One illustrative ecology system comparison, same fixed conceptual path from cottage/orchard through meadow and woodland/Lanternwood to pond. Four seasonal matched views (same camera, landmarks and route, no new map authority) and paired conditional examples. Preserve all 16 existing wildlife identities and resident design references; do not show all concurrently. No guaranteed encounter.

Spring morning: dove, squirrel, optional butterfly/bee where eligible. Summer evening: occasional dusk moth, firefly in spring/summer only, frog near damp pond, sparse sightings. Autumn dusk: moth or field mouse and occasional dove, no fireflies; winter night: quiet branches, possibly owl on eligible night, no fireflies or warm-season bat. Illustrative selected samples only, not guaranteed schedule. Paired same view owl eligible vs ineligible (empty), dove daytime vs absent, damp frog/snail vs dry absence, resident departure behind cover vs return, no hidden off-world model.

Inputs season/hemisphere, day phase, weather, habitat, cadence and authored conditions; stable saved garden seed/versioned rules; no reroll on reload; same schedule for shared garden. Intermittent within window, absent outside, no forced wait, no mandatory audio or animation. Quiet static and sound-off alternatives, labeled revisit/preview, guidance and progress remain available. No new UI, no numerical schedule other than accepted owl target approximately one eligible visit night per 2–4 nights, not guaranteed.

Wander shows small identifiable wildlife at game-like scale beside resident; Look Closer detail via accepted individual art; Little Universe only subtle silhouettes/absence. No measured size or phone readability validation.

Needle-felt foliage, wool creatures, warm restrained lanterns, golden autumn and cool lavender winter, no harsh bloom, no festive assumptions, same scene geometry in all seasons.

### Canonical roster (initial targets, not observed outcomes)

| ID | Creature | Preferred time | Seasons | Initial frequency / habitat |
| --- | --- | --- | --- | --- |
| WLD-001 | Butterfly | Day; occasional dawn/dusk | Spring/summer | Common intermittent; meadows/flowers |
| WLD-002 | Moth | Dusk/night | Spring–autumn | Intermittent; Lanternwood, lanterns, flowers |
| WLD-003 | Bee | Day | Spring/summer | Common intermittent; flowers/hive |
| WLD-004 | Firefly | Dusk/night | Spring/summer only | Intermittent; damp clearings, pond |
| WLD-005 | Frog | Dusk/night, rain; sometimes day | Warmer seasons / suitable weather | Intermittent; retain existing dock clue and encounter |
| WLD-006 | Snail | Damp mornings/evenings | Suitable seasons and weather | Occasional; ground and pond edges |
| WLD-007 | Owl | Night; occasional dusk | All | One eligible visit night per roughly 2–4 nights; woodland/perch, soft distant hoot |
| WLD-008 | Mourning dove | Dawn/day; occasional dusk | All | Common intermittent; cottage/orchard, gentle coo |
| WLD-009 | Squirrel | Dawn/day | All | Variable; woodland/orchard, gathering/resting |
| WLD-010 | Field mouse | Dawn/dusk/night | All | Occasional; grass/woodland, shelter |
| WLD-011 | Ladybird | Day | Spring–autumn | Occasional; foliage |
| WLD-012 | Dragonfly | Day; occasional dusk | Spring/summer | Occasional; water |
| WLD-013 | Moon-coloured beetle | Selected nights | Suitable conditions | Uncommon; moonlit woodland |
| WLD-014 | Bat | Dusk/night | Suitable warmer seasons | Intermittent; above trees, gentle flight |
| WLD-015 | Luminous snail | Damp/misty evening/night | Suitable conditions | Uncommon; woodland/pond |
| WLD-016 | Night sprite | Special night conditions | Suitable conditions | Rare recurring encounter; magical clearings |

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/system-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)
- `concept-art/scenes/CF-01-orchard-approach.png` (visually inspected SHA-256 `d09b27959edd614c9c54fce00cb5c23b1772dbd12f6e04ba8c2232d5eb30b321`)
- `concept-art/environment/COL-039-overview-r01.png` (visually inspected SHA-256 `f00c03627d33ea052b56e54420a23642c0187208a5905f367c2fff02ea0f31a3`)
- `concept-art/environment/COL-042-overview-r01.png` (visually inspected SHA-256 `24e8d64ef35287c3ddf86aedc9d2ba5a4aefe8cf23c77fdbb6f6a64d9bd33951`)

## Exact Studio arrangement

One wide landscape plate, COL-023 • Wildlife Availability / The Living Rhythm, parchment field guide. Top: illustrative route map (cottage/orchard, meadow, woodland, pond) and eligibility diagram (season + day phase + weather + habitat + cadence/conditions → eligible visit; eligible does not mean present). Main row four matched seasonal route vignettes, same layout/camera with sparse correct species. Lower four side-by-side paired comparisons: eligible owl night / ineligible empty perch; daytime dove / quiet empty path; wet frog and snail / dry empty bank; resident departure behind cover / return, no off-world model. Quiet equivalent key and six labeled color swatches supporting seasons/damp/quiet; small present/absent cues, footer 'Concept art only • Illustrative examples • No guaranteed sightings'. No exact map or runtime tests. All roster rows preserved in plan; image shows selected examples rather than implying all animals spawn.

- **Route composition** (generate; `system.overview.overview`): Illustrative fixed route from cottage/orchard past meadow and woodland to pond, not canonical map
- **Eligibility** (generate; `system.diagram.diagram`): Season, day phase, weather, habitat, cadence and authored condition; eligible may still be absent; stable schedule on reload
- **Spring morning** (generate; `system.cases.case-1`): Same route, daylight fresh plants, small dove and squirrel and maybe tiny butterfly
- **Summer evening** (generate; `system.cases.case-2`): Same route, teal/gold twilight, occasional firefly and moth, damp pond frog
- **Autumn dusk** (generate; `system.cases.case-3`): Same route, amber foliage, occasional moth/mouse, no firefly
- **Winter night** (generate; `system.cases.case-4`): Same route, snow lavender shade and amber window; quiet empty route, optional owl on eligible night, no warm-season firefly or bat
- **Owl nights** (generate; `system.comparison.compare-1`): Same branch eligible night owl vs ineligible empty perch; target 1 eligible night per roughly 2–4 nights; not a guarantee
- **Daytime dove** (generate; `system.comparison.compare-2`): Daytime orchard dove vs same quiet path with no animal; intermittent gentle coo, sound off static equivalent
- **Wet and dry** (generate; `system.comparison.compare-3`): Damp/rain pond edge frog and snail present vs same dry bank empty; illustrative, not guaranteed
- **Resident departure and return** (generate; `system.comparison.compare-4`): Same visible path: resident going behind cover/gate on departure then returned; away means no model on planet. No forced wait

## Palette

| Name | Hex | Source |
|---|---|---|
| Spring Sage | `#91AA78` | Celestial Folkcraft illustrative anchor |
| Summer Pond | `#87BDBD` | Celestial Folkcraft illustrative anchor |
| Autumn Honey | `#E8BD77` | Celestial Folkcraft illustrative anchor |
| Winter Pearl | `#E8E4F5` | Celestial Folkcraft illustrative anchor |
| Night Indigo | `#34365F` | Celestial Folkcraft illustrative anchor |
| Quiet Cream | `#FFF3DF` | Celestial Folkcraft illustrative anchor |

## Image-generation brief

One wide landscape plate, COL-023 • Wildlife Availability / The Living Rhythm, parchment field guide. Top: illustrative route map (cottage/orchard, meadow, woodland, pond) and eligibility diagram (season + day phase + weather + habitat + cadence/conditions → eligible visit; eligible does not mean present). Main row four matched seasonal route vignettes, same layout/camera with sparse correct species. Lower four side-by-side paired comparisons: eligible owl night / ineligible empty perch; daytime dove / quiet empty path; wet frog and snail / dry empty bank; resident departure behind cover / return, no off-world model. Quiet equivalent key and six labeled color swatches supporting seasons/damp/quiet; small present/absent cues, footer 'Concept art only • Illustrative examples • No guaranteed sightings'. No exact map or runtime tests. All roster rows preserved in plan; image shows selected examples rather than implying all animals spawn.

One illustrative ecology system comparison, same fixed conceptual path from cottage/orchard through meadow and woodland/Lanternwood to pond. Four seasonal matched views (same camera, landmarks and route, no new map authority) and paired conditional examples. Preserve all 16 existing wildlife identities and resident design references; do not show all concurrently. No guaranteed encounter.

Spring morning: dove, squirrel, optional butterfly/bee where eligible. Summer evening: occasional dusk moth, firefly in spring/summer only, frog near damp pond, sparse sightings. Autumn dusk: moth or field mouse and occasional dove, no fireflies; winter night: quiet branches, possibly owl on eligible night, no fireflies or warm-season bat. Illustrative selected samples only, not guaranteed schedule. Paired same view owl eligible vs ineligible (empty), dove daytime vs absent, damp frog/snail vs dry absence, resident departure behind cover vs return, no hidden off-world model.

Inputs season/hemisphere, day phase, weather, habitat, cadence and authored conditions; stable saved garden seed/versioned rules; no reroll on reload; same schedule for shared garden. Intermittent within window, absent outside, no forced wait, no mandatory audio or animation. Quiet static and sound-off alternatives, labeled revisit/preview, guidance and progress remain available. No new UI, no numerical schedule other than accepted owl target approximately one eligible visit night per 2–4 nights, not guaranteed.

Wander shows small identifiable wildlife at game-like scale beside resident; Look Closer detail via accepted individual art; Little Universe only subtle silhouettes/absence. No measured size or phone readability validation.

Needle-felt foliage, wool creatures, warm restrained lanterns, golden autumn and cool lavender winter, no harsh bloom, no festive assumptions, same scene geometry in all seasons.

## Open items

- Non-blocking: Runtime scheduling, determinism, shared-state, clock, weather, eligibility, scale, phone performance and accessibility require production validation.

## Acceptance

Founder accepted 2026-12-23 (Sentinel_d11c5b3b35088191b80b6d7e9c9902bb). Momo and independent Selvedge inspected the exact final PNG and five approved references; PASS. Same landscape across seasons; correct eligible/ineligible owl and present/empty dove, wet/dry frog and snail, away absence and return; eligibility is not a guarantee, quiet static/sound-off/revisit alternatives. Corrected away panel contains no person. Minor illustrative apples persist across seasons and foreground animals are enlarged; full roster in plan governs. Concept only; no new geography, measured scale, schedule, deterministic runtime or phone accessibility validation.

- Artwork: `concept-art/environment/COL-023-availability-r01.png`
- SHA-256: `e4c828b0b139d6c7442546cb4ec85d191ba80ed77ac37c5c12c2d42b6b532d55`
- Bytes: 2853220
