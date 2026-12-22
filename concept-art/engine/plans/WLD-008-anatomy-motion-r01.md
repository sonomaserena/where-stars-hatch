# WLD-008 — Mourning dove anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_20569e5c034c81919103ee748d1cced7).
- Assignment: WLD-008-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-008-anatomy-motion-r01.png`.
- Pinned source: `6d87d79337c9552e565a983db68d2fa1f5338130`.

## Production specification

Exact WLD-008 Mourning Dove from approved COL-023 (second row far right): gentle small slender bird, softly rounded dusty mauve-grey head and neck, one black rounded bead eye per side, short narrow dark brown beak, warm pale blush-tan breast, tawny/cocoa layered folded wing feathers with a few distinct dark oval spots on each wing, long slim pointed tapered dusky brown-mauve tail, small rose-red feet. Two wings and two legs; no crest, no owl discs, no collar ring, no white pigeon body, no accessories. Keep same face, long pointed tail, spot pattern, and textile proportions across all views.

Soft needle-felt mauve head and blush breast, layered ochre-tan wool appliqué wing feathers marked with dark cocoa ovals; darker chocolate/mauve primaries and tail; matte black bead eyes, dark felt beak, dusty rose felt toes. No metallic sparkle, no plastic. Orchard CF-01 for habitat only.

Small bird, medium relative to frog and squirrel, far smaller than resident; tiny profile at Wander by cottage/orchard, readable at Look Closer, silhouette at Little Universe. Illustrative, no numeric scale.

Common intermittent dawn/day, occasional dusk, all seasons; cottage/orchard. Perch, walk, forage, gentle coo, fly away and land; quiet static option, no audio requirement, no fixed timer or guaranteed appearance. No harmful interaction or mandatory discovery.

Exactly two wings attach naturally at shoulder with layered primaries/secondaries that fold flat along flanks; tapered single tail distinct from wings. Exactly two rose feet each with normal anisodactyl bird grasp, three forward toes and one rear; isolated schematic clearly indicates direction. Wings unfold without fusion, feet grip and release, distinct legs; conceptual not rig measurements.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/scenes/CF-01-orchard-approach.png` (visually inspected SHA-256 `d09b27959edd614c9c54fce00cb5c23b1772dbd12f6e04ba8c2232d5eb30b321`)

## Exact Studio arrangement

One wide 3:2 concept sheet, warm cream parchment with thin ochre panel frames and dark readable serif type. Header WLD-008 • Mourning Dove Anatomy & Motion. Four matching views front, 3/4, side, rear plus small bird next to felt resident boot/pebble. Middle: wings folded vs spread (both attached), one clear isolated four-toe top-view schematic three toes toward top and one toward bottom, wing-body-tail clearance, resting perch/coo posture, wide orchard daytime with tiny dove on low bough/ground, quiet static equivalent. Lower five sequential poses: perched, step/walk with wings folded, forage inclines head toward ground, takeoff with two open wings and legs release, landing with two wings and feet reaching branch. Three closeups contact, release and land; two macros black wing spots/layered feather and blush breast/mauve head; six swatches. Caption 'All seasons • Dawn/day, occasional dusk • Intermittent gentle coo / quiet static'. Footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Small narrow head, blush breast, two feet, tail behind.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same mauve head, tawny spotted wing and pointed tail.
- **Side** (generate; `anatomy.turnaround.side`): True side; one bead eye, slender beak, long tapered tail.
- **Rear** (generate; `anatomy.turnaround.back`): Both folded wings and one pointed tail, no rear face.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny dove relative to felt resident boot and pebble.
- **Wing fold and extension** (generate; `anatomy.clearance.wings`): Two wings attached at shoulder; compare fold and spread, layered feathers.
- **Perch foot** (generate; `anatomy.clearance.limbs`): One isolated top-down foot, three forward toes, one rear toe.
- **Wing/body/tail clearance** (generate; `anatomy.clearance.gaps`): Illustrative feather gaps and tail separated at rest.
- **Rest/coo** (generate; `anatomy.rest.rest`): Calm perched dove, soft chest and upward head, optional coo.
- **Distance** (generate; `anatomy.read.distance`): Small bird in a wide daylight orchard vignette with cottage distant.
- **Quiet static** (generate; `anatomy.read.static`): Still pose on bough; visual presence without sound.
- **Perch** (generate; `motion.motion.pose-1`): Resting with folded wings and natural grasp.
- **Walk** (generate; `motion.motion.pose-2`): One foot steps forward on orchard ground.
- **Forage** (generate; `motion.motion.pose-3`): Neck tilts down, gentle seed inspection.
- **Lift off** (generate; `motion.motion.pose-4`): Both wings unfold, feet release and tuck.
- **Land** (generate; `motion.motion.pose-5`): Wings brake, feet reach bough.
- **Contact** (generate; `motion.contact.contact`): Rose toes grasp branch without fusion.
- **Release** (generate; `motion.contact.start`): Feet uncurl as bird lifts.
- **Return** (generate; `motion.contact.stop`): Feet grasp bough again.
- **Spotted wing** (generate; `motion.details.detail-1`): Layered tawny wing feathers with dark oval appliqué spots.
- **Head and breast** (generate; `motion.details.detail-2`): Dusty mauve head, warm blush body and matte wool.

## Palette

| Name | Hex | Source |
|---|---|---|
| Dusty mauve | `#B69AA4` | Illustrative anchor, match accepted art |
| Blush breast | `#D1AB92` | Illustrative anchor, match accepted art |
| Tawny wing | `#B88D6B` | Illustrative anchor, match accepted art |
| Cocoa spot | `#594B4D` | Illustrative anchor, match accepted art |
| Rose foot | `#B76E65` | Illustrative anchor, match accepted art |
| Bead dark | `#302727` | Illustrative anchor, match accepted art |

## Image-generation brief

One wide 3:2 concept sheet, warm cream parchment with thin ochre panel frames and dark readable serif type. Header WLD-008 • Mourning Dove Anatomy & Motion. Four matching views front, 3/4, side, rear plus small bird next to felt resident boot/pebble. Middle: wings folded vs spread (both attached), one clear isolated four-toe top-view schematic three toes toward top and one toward bottom, wing-body-tail clearance, resting perch/coo posture, wide orchard daytime with tiny dove on low bough/ground, quiet static equivalent. Lower five sequential poses: perched, step/walk with wings folded, forage inclines head toward ground, takeoff with two open wings and legs release, landing with two wings and feet reaching branch. Three closeups contact, release and land; two macros black wing spots/layered feather and blush breast/mauve head; six swatches. Caption 'All seasons • Dawn/day, occasional dusk • Intermittent gentle coo / quiet static'. Footer 'Concept art only • Illustrative scale'.

Exact WLD-008 Mourning Dove from approved COL-023 (second row far right): gentle small slender bird, softly rounded dusty mauve-grey head and neck, one black rounded bead eye per side, short narrow dark brown beak, warm pale blush-tan breast, tawny/cocoa layered folded wing feathers with a few distinct dark oval spots on each wing, long slim pointed tapered dusky brown-mauve tail, small rose-red feet. Two wings and two legs; no crest, no owl discs, no collar ring, no white pigeon body, no accessories. Keep same face, long pointed tail, spot pattern, and textile proportions across all views.

Soft needle-felt mauve head and blush breast, layered ochre-tan wool appliqué wing feathers marked with dark cocoa ovals; darker chocolate/mauve primaries and tail; matte black bead eyes, dark felt beak, dusty rose felt toes. No metallic sparkle, no plastic. Orchard CF-01 for habitat only.

Small bird, medium relative to frog and squirrel, far smaller than resident; tiny profile at Wander by cottage/orchard, readable at Look Closer, silhouette at Little Universe. Illustrative, no numeric scale.

Common intermittent dawn/day, occasional dusk, all seasons; cottage/orchard. Perch, walk, forage, gentle coo, fly away and land; quiet static option, no audio requirement, no fixed timer or guaranteed appearance. No harmful interaction or mandatory discovery.

Exactly two wings attach naturally at shoulder with layered primaries/secondaries that fold flat along flanks; tapered single tail distinct from wings. Exactly two rose feet each with normal anisodactyl bird grasp, three forward toes and one rear; isolated schematic clearly indicates direction. Wings unfold without fusion, feet grip and release, distinct legs; conceptual not rig measurements.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and toe clearance, rigging, motion timing, accessibility, sound and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-008-anatomy-motion-r01.png`
- SHA-256: `7a4853a839992b26ffe0077d4a472b38b86fb82c6562f331b622dcbcf8a2db9d`; 2677845 bytes.
- Founder accepted 2026-12-22 (Sentinel_20569e5c034c81919103ee748d1cced7). Momo and independent Selvedge opened exact final PNG and approved references COL-023 and CF-01; PASS. Dusty mauve head, matte bead eye, narrow dark beak, blush wool breast, tawny layered wings with dark oval spots, tapered long tail, rose feet; two wings and two legs; isolated foot exactly three forward and one rear toe. Four views, five key poses (perch, walk, forage, takeoff, landing), contact/release/land, coo/rest, quiet static, dawn/day/occasional dusk all seasons, six named swatches and macros. Nonblocking: three-quarter view close to side, naturally overlapped toes in posed contact views (isolated schematic governs), foreground habitat bird enlarged for discovery legibility, Little Universe not separately illustrated. No measured geometry, rig, clearance, timing, audio, accessibility or gameplay validated.
