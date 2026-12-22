# WLD-001 — Butterfly anatomy and motion r01

- Status: `art-approved` (founder acceptance 2026-12-22, Sentinel_dfc57c5dc06481918935053b3cb32378).
- Assignment: WLD-001-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-001-anatomy-motion-r01.png`.
- Pinned source: `3abb18472917d1be402c859decf0b376af8fa0a1`.

## Production specification

WLD-001 Butterfly: exact COL-040 and COL-023 accepted peach/coral rounded forewings and smaller hindwings, butter-gold inset feather/leaf embroidery, cream small top petal stitch and worn golden edging, plush cocoa body, small dark eyes and exactly two curved clubbed antennae. Six small articulated cocoa legs, three pairs attach to thorax only. Three body segments head/thorax/abdomen, tapering abdomen, two pairs of wings attach thorax (not head or abdomen), larger forewings overlap smaller hindwings. No extra wings or limbs. Quiet gentle pollinator, common intermittently in spring/summer day and occasional dawn/dusk; no audible wingbeats.

Fine needle-felt plush body, matte coral wool wings, buttery embroidered leaf insets, smooth rounded edging; stitch relief follows direction of wings, subdued texture at distance. No plastic, neon, glitter, scary realism. Preserve accepted design when wing undersides are shown (simplified muted corresponding motifs, not new pattern).

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md` sections 3, 6, 7
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-040-overview-r01.png` (visually inspected SHA-256 `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`)
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/scenes/CF-06A-the-material-language.png` (visually inspected SHA-256 `fac4039d6f71e1577a8d6ebaf7b19e51b69193f2185cc2d4934ace6791d36a06`)

## Exact Studio arrangement

ONE wide landscape artwork combining the wildlife-study template's anatomy and motion sections, not two outputs. Top row: matched front, three-quarter, side and back poses at common scale, all on ground line, wings half-open consistent between views; tiny butterfly beside accepted resident and flower scale. Middle row: clear dorsal four-wing spread, six-leg ventral diagram with three pairs from thorax, small side joint gap diagram showing wing roots and unobstructed leg articulation, resting upright two wings stacked on flower, small game-distance view and quiet static alternative. Lower row: five pose sequence rest wings upright on flower, takeoff wings high feet release, open mid-flight wings spread, downstroke as matched two wing pairs, then land/rest wings upright; contact/landing detail, close-up embroidered wing and thoracic attachment. Six palette chips. Large legible labels, uncluttered warm ivory, gold rules. All angles schematic and illustrative, no numeric degrees except view orientation, no rig or validated motion.

- **Front / 0°** (generate; `anatomy.turnaround.front`): Matched modestly spread wings, face, both antennae, four visible wing lobes.
- **Three-quarter / 45°** (generate; `anatomy.turnaround.three-quarter`): Same body and markings; two forewings and two hindwings overlap naturally.
- **Side / 90°** (generate; `anatomy.turnaround.side`): Same wings angle and body; correct layered overlap; three near-side thoracic legs, far side concealed.
- **Back / 180°** (generate; `anatomy.turnaround.back`): Back of head, same wing silhouette and muted underside, no second face.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Butterfly genuinely tiny beside flower and accepted resident hand.
- **Four wings open** (generate; `anatomy.clearance.wings`): Dorsal plan with exactly four separate roots at thorax, two larger forewings and two smaller hindwings.
- **Six legs** (generate; `anatomy.clearance.limbs`): Ventral schematic, exactly six slender legs, three per side of thorax only; two antennae from head.
- **Joint gaps** (generate; `anatomy.clearance.gaps`): Show clean wing root separation from legs, no fused roots; no measured clearance.
- **Rest** (generate; `anatomy.rest.rest`): Side view on a small flower, two wings paired together upright, all feet grounded as plausible.
- **Game-distance read** (generate; `anatomy.read.distance`): Tiny butterfly against meadow, clear coral silhouette.
- **Static equivalent** (generate; `anatomy.read.static`): Same butterfly motionless perched on flower, no forced animation.
- **Key pose 1** (generate; `motion.motion.pose-1`): Rest upright, six feet on flower
- **Key pose 2** (generate; `motion.motion.pose-2`): Takeoff, raised wings and releasing feet
- **Key pose 3** (generate; `motion.motion.pose-3`): Mid-flight wings open/glide
- **Key pose 4** (generate; `motion.motion.pose-4`): Downstroke, four wings paired and legs tucked
- **Key pose 5** (generate; `motion.motion.pose-5`): Land / rest, feet contact and wings return upright
- **Contact** (generate; `motion.contact.contact`): Macro of feet at flower, roots remain at thorax.
- **Takeoff** (generate; `motion.contact.start`): Feet release from flower as wings lift.
- **Landing** (generate; `motion.contact.stop`): Foot contact before stable upright rest.
- **Wing material** (generate; `motion.details.detail-1`): Macro cream petal, buttery leaf and coral felt seam.
- **Thorax articulation** (generate; `motion.details.detail-2`): Macro rooted wing pair and thoracic articulated legs, no merged roots.

## Palette

| Name | Hex | Source |
|---|---|---|
| Coral felt | `#C96872` | Illustrative anchor, match accepted art |
| Butter gold | `#E8BD77` | Illustrative anchor, match accepted art |
| Cocoa body | `#58303F` | Illustrative anchor, match accepted art |
| Cream thread | `#FFF3DF` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |
| Mulberry ink | `#4A3F5C` | Illustrative anchor, match accepted art |

## Image-generation brief

ONE wide landscape artwork combining the wildlife-study template's anatomy and motion sections, not two outputs. Top row: matched front, three-quarter, side and back poses at common scale, all on ground line, wings half-open consistent between views; tiny butterfly beside accepted resident and flower scale. Middle row: clear dorsal four-wing spread, six-leg ventral diagram with three pairs from thorax, small side joint gap diagram showing wing roots and unobstructed leg articulation, resting upright two wings stacked on flower, small game-distance view and quiet static alternative. Lower row: five pose sequence rest wings upright on flower, takeoff wings high feet release, open mid-flight wings spread, downstroke as matched two wing pairs, then land/rest wings upright; contact/landing detail, close-up embroidered wing and thoracic attachment. Six palette chips. Large legible labels, uncluttered warm ivory, gold rules. All angles schematic and illustrative, no numeric degrees except view orientation, no rig or validated motion.

WLD-001 Butterfly: exact COL-040 and COL-023 accepted peach/coral rounded forewings and smaller hindwings, butter-gold inset feather/leaf embroidery, cream small top petal stitch and worn golden edging, plush cocoa body, small dark eyes and exactly two curved clubbed antennae. Six small articulated cocoa legs, three pairs attach to thorax only. Three body segments head/thorax/abdomen, tapering abdomen, two pairs of wings attach thorax (not head or abdomen), larger forewings overlap smaller hindwings. No extra wings or limbs. Quiet gentle pollinator, common intermittently in spring/summer day and occasional dawn/dusk; no audible wingbeats.

Fine needle-felt plush body, matte coral wool wings, buttery embroidered leaf insets, smooth rounded edging; stitch relief follows direction of wings, subdued texture at distance. No plastic, neon, glitter, scary realism. Preserve accepted design when wing undersides are shown (simplified muted corresponding motifs, not new pattern).

No live model/rig authority; concept art only. No actual size, temporal cadence, intersection, clearance, phone readability, animation, accessibility or runtime validated.

## Open items

- Non-blocking: Measured geometry, rig articulation, wing and foot clearance, timing, game-distance thresholds and actual reduced-motion behaviour require production validation.

## Accepted artwork and visual review

Founder accepted 2026-12-22 (Sentinel_dfc57c5dc06481918935053b3cb32378). Momo and independent Selvedge reopened exact final PNG and three approved references; PASS. Coral/butter leaf embroidery, cream stitches and cocoa body, four wings, six thoracic legs, two clubbed antennae; corrected resident label, hand/flower illustrative size and distinct side profile. Five poses, contact, static alternative, material details and six swatches. Nonblocking dorsal eyes stylized; hind-leg leader near leg tip, 'Two Wings Stacked' describes visible near lobes (explicit four-wing diagram governs), root callout approximate. No measured fit, topology, rigging, motion timing, device or gameplay validation.

- File: `concept-art/environment/WLD-001-anatomy-motion-r01.png`
- SHA-256: `59fb49db28d4e66b324b094519dbdaeb349a4f64d768e67b32f061c59dcf1f12`
- Bytes: 2524686
