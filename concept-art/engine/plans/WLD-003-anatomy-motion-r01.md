# WLD-003 — Bee anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_0ecedb90fe788191bb066af0a2e4adcd).
- Assignment: WLD-003-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-003-anatomy-motion-r01.png`.
- Pinned source: `53f23427b6f7ac917c9a3bca87d801f338d35a4a`.

## Production specification

Exact WLD-003 Bee from COL-040 and COL-023: tiny plush honey-yellow fuzzy thorax, cocoa felt rounded head, glossy small black bead compound eyes, exactly two short curved cocoa antennae with rounded tips, oval tapered fuzzy abdomen with alternating honey-gold and dark chocolate horizontal stripes, six articulated cocoa legs rooted in thorax, three pairs only. Four pale sheer cream textile membrane wings with honey-gold stitched veins (two larger forewings, two smaller hindwings, normally coupled/overlapping each side); no butterfly embroidery, no extra antennae, no exposed stinger or anthropomorphic face. Preserve identity, proportions and stripe placement across all views.

Warm wool pile on thorax and abdomen with dark cocoa stripes, matte brown felt legs/head, dark bead eyes, delicate translucent parchment organza-like textile wing membrane, gold stitched veins. Soft daylight and natural matte meadow textures from COL-035. No metallic neon or hard plastic.

Very small insect, illustrative proportion to tiny daisy bloom and resident finger; at Wander distance barely visible by flower, Look Closer readable, Little Universe not individually resolved. No invented numerical threshold.

Daytime spring/summer, common intermittent near flowers/hive, gentle pollination, rest, takeoff, hover, landing and departure. No harmful interaction, no audible wingbeats; optional eligible soft bee sound only, quiet visual cue and static equivalent. No mandatory encounter, no chase.

Proposed distinct thoracic wing roots and leg roots, four wings overlap on each side, three pairs of legs, separation between wings/body/legs, feet touch flower; unmeasured actual rig clearance.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md` sections 3, 6, 7
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-040-overview-r01.png` (visually inspected SHA-256 `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`)
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/environment/COL-035-meadow-composition-r01.png` (visually inspected SHA-256 `a748e2b066fd6f0d5bd8d09eb39883b1390e9fa8ed225b200215d3d94f8f3b30`)

## Exact Studio arrangement

One wide landscape plate combining two logical template zones. Header WLD-003 • Bee Anatomy & Motion. Top row four matched views front, three-quarter, true 90° side, back, plus illustrative tiny resident fingertip/flower cue. Middle row dorsal spread exactly four membranes, ventral six thoracic legs, root separation, resting bee on flower, tiny bee in grassy meadow at Wander distance, static quiet alternative. Lower row five distinct poses: grounded, lift, hover wings spread, downstroke, landing. Include foot contact/release/return mini diagrams, two macro materials/root close-ups, six swatches, readable captions, warm parchment rules and footer 'Concept art only • Illustrative scale'. No numeric timings or dimensions, no validated rig/game claims.

- **Front** (generate; `anatomy.turnaround.front`): Same head with two bead eyes and two antennae; wings paired above thorax.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same fuzzy golden thorax, striped abdomen, two wing pairs.
- **Side** (generate; `anatomy.turnaround.side`): True lateral silhouette, one visible eye, three near legs; two near wings overlap, far pair occluded.
- **Back** (generate; `anatomy.turnaround.back`): No face on abdomen; fixed golden and cocoa stripe order.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny bee on a daisy bloom near resident fingertip, illustrative.
- **Four wings** (generate; `anatomy.clearance.wings`): Dorsal wings extended two larger forewings and two smaller hindwings, all rooted on thorax.
- **Six legs** (generate; `anatomy.clearance.limbs`): Ventral exactly three legs per thorax side; two head antennae.
- **Proposed joint gap** (generate; `anatomy.clearance.gaps`): Show separate wing and leg attachments, no measured clearance.
- **Rest** (generate; `anatomy.rest.rest`): Wings overlap over back while all feet supported by flower.
- **Distance** (generate; `anatomy.read.distance`): Tiny bee next to flower at Wander distance, never oversized.
- **Quiet static** (generate; `anatomy.read.static`): Resting bee, visual alternative and no forced movement.
- **Key pose 1** (generate; `motion.motion.pose-1`): Grounded flower rest.
- **Key pose 2** (generate; `motion.motion.pose-2`): Lift off, wing upstroke and feet release.
- **Key pose 3** (generate; `motion.motion.pose-3`): Hover, wings spread.
- **Key pose 4** (generate; `motion.motion.pose-4`): Downstroke; same anatomy.
- **Key pose 5** (generate; `motion.motion.pose-5`): Land, feet touch flower, wings overlap.
- **Contact** (generate; `motion.contact.contact`): Foot pads resting on flower.
- **Release** (generate; `motion.contact.start`): Feet release from petal during lift.
- **Return** (generate; `motion.contact.stop`): Feet meet petal before rest.
- **Wool and stripes** (generate; `motion.details.detail-1`): Golden wool pile and dark cocoa stripe boundary.
- **Wing membrane and root** (generate; `motion.details.detail-2`): Translucent cream textile and stitched golden veins, root near thorax.

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Illustrative anchor, match accepted art |
| Honey amber | `#E8BD77` | Illustrative anchor, match accepted art |
| Golden wool | `#D99B35` | Illustrative anchor, match accepted art |
| Cocoa felt | `#583A29` | Illustrative anchor, match accepted art |
| Dark bead | `#392C28` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |

## Image-generation brief

One wide landscape plate combining two logical template zones. Header WLD-003 • Bee Anatomy & Motion. Top row four matched views front, three-quarter, true 90° side, back, plus illustrative tiny resident fingertip/flower cue. Middle row dorsal spread exactly four membranes, ventral six thoracic legs, root separation, resting bee on flower, tiny bee in grassy meadow at Wander distance, static quiet alternative. Lower row five distinct poses: grounded, lift, hover wings spread, downstroke, landing. Include foot contact/release/return mini diagrams, two macro materials/root close-ups, six swatches, readable captions, warm parchment rules and footer 'Concept art only • Illustrative scale'. No numeric timings or dimensions, no validated rig/game claims.

Exact WLD-003 Bee from COL-040 and COL-023: tiny plush honey-yellow fuzzy thorax, cocoa felt rounded head, glossy small black bead compound eyes, exactly two short curved cocoa antennae with rounded tips, oval tapered fuzzy abdomen with alternating honey-gold and dark chocolate horizontal stripes, six articulated cocoa legs rooted in thorax, three pairs only. Four pale sheer cream textile membrane wings with honey-gold stitched veins (two larger forewings, two smaller hindwings, normally coupled/overlapping each side); no butterfly embroidery, no extra antennae, no exposed stinger or anthropomorphic face. Preserve identity, proportions and stripe placement across all views.

Warm wool pile on thorax and abdomen with dark cocoa stripes, matte brown felt legs/head, dark bead eyes, delicate translucent parchment organza-like textile wing membrane, gold stitched veins. Soft daylight and natural matte meadow textures from COL-035. No metallic neon or hard plastic.

Very small insect, illustrative proportion to tiny daisy bloom and resident finger; at Wander distance barely visible by flower, Look Closer readable, Little Universe not individually resolved. No invented numerical threshold.

Daytime spring/summer, common intermittent near flowers/hive, gentle pollination, rest, takeoff, hover, landing and departure. No harmful interaction, no audible wingbeats; optional eligible soft bee sound only, quiet visual cue and static equivalent. No mandatory encounter, no chase.

Proposed distinct thoracic wing roots and leg roots, four wings overlap on each side, three pairs of legs, separation between wings/body/legs, feet touch flower; unmeasured actual rig clearance.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility, game-distance thresholds and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-003-anatomy-motion-r01.png`
- SHA-256: `80861b42b5c817e8ddae9cb37cb772b7bc3dd986c4c0d763ec7d6522f4c17a1f`; 2672455 bytes.
- Founder accepted 2026-12-22 (Sentinel_0ecedb90fe788191bb066af0a2e4adcd). Momo and independent Selvedge visually inspected exact final PNG and three approved references; PASS. Honey wool thorax, cocoa bead-eyed head, honey/cocoa abdomen, two knobbed antennae, four cream stitched membrane wings, six thoracic legs in ventral view. Corrected felt doll fingertip, tiny meadow distance cue, no audible wingbeats note. Four views, proposed joint separation, rest, static alternative, five poses, contact/release/return, two detail panels and six swatches. Nonblocking near/far leg occlusion, stripe counts vary subtly with occlusion, downstroke motion blur illustrative. No measured roots, clearance, rig, timing, device, audio or gameplay validation.
