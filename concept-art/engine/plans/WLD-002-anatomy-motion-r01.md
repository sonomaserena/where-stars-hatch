# WLD-002 — Moth anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_dbe1b785aca481918d55a2d7b75e732a).
- Assignment: WLD-002-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-002-anatomy-motion-r01.png`.
- Pinned source: `80fe18a4d61e8a34f8d88129627ffd05351626fe`.

## Production specification

WLD-002 Moth: exact COL-040 and COL-023 plush cream body, softly rounded triangular lavender forewings,cream scalloped plush edging, gold crescent on viewer-left forewing and star on viewer-right when facing viewer with wings spread, tiny stitched gold stars/speckles; retain same fixed anatomical side of motifs as the moth turns (do not mirror/duplicate). Pale cream smaller hindwings normally partly hidden. Two feathery golden antennae, small dark eyes, six fine articulated cocoa legs, three pairs attached to thorax only, three body segments head/thorax/abdomen; two forewing and two hindwing roots all attach thorax. No extra feelers or wings. Rest in tented/softly spread posture, quiet gentle nocturnal pollinator. Intermittent dusk/night spring-autumn in Lanternwood, flowers/lantern vicinity; no audible wingbeats, avoid direct contact with hot flame.

Fine creamy wool pile on body, lavender matte felt panels with gold crescent/star embroidery fixed to accepted wings, cream plush scalloped edge and feathered honey antennae. Underside subtly muted and unembellished, no new motifs, no shine/neon. Match COL-040 silhouette and body proportions across views.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md` sections 3, 6, 7
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-040-overview-r01.png` (visually inspected SHA-256 `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`)
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)

## Exact Studio arrangement

ONE wide landscape plate combining anatomy and motion template zones. Top row: front, three-quarter, true 90-degree side (far wings hidden), back (no second face) at matched scale, small moth on the tip of resident's finger beside flower. Middle row: clear dorsal OPEN wing plan showing exactly four lobes, separate two forewings and two smaller hindwings; ventral six-legged schematic with exactly 3 clearly visible legs per side from thorax, two feathered antennae from head only; close joint gap concept, tented resting pose on bark, small moth near lantern at game distance, static equivalent resting. Lower row: 5 poses from tented rest, takeoff wings up, wings open, downstroke, landing and tented rest, identical motifs and proportions. Contact detail feet on bark, embroidered wing and fuzzy antenna/wing root close-ups. Six palette swatches. Use warm ivory rules and readable labels. No numeric dimensions, motion timing, validated clearance or gameplay. Footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Softly spread forewings, smaller cream hindwings, two feathery antennae, crescent viewer-left and star viewer-right.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same off-center wing motifs fixed to correct side, lobes and wool.
- **Side** (generate; `anatomy.turnaround.side`): True side profile, near forewing over near hindwing, far pair occluded, one visible eye, three near legs.
- **Back** (generate; `anatomy.turnaround.back`): Back of head no face; fixed wing markings correspond to turn, no symmetry drift.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny moth on hand or flower, illustrative comparison only.
- **Four wings open** (generate; `anatomy.clearance.wings`): Two larger lavender forewings and two smaller cream hindwings rooted at thorax.
- **Six legs** (generate; `anatomy.clearance.limbs`): Ventral view, exactly three on either side of thorax, two feathery antennae from head.
- **Proposed joint gap** (generate; `anatomy.clearance.gaps`): Wing pair roots separate from legs; no measured clearance.
- **Tented rest** (generate; `anatomy.rest.rest`): Wings lowered in tent shape on branch/bark, feet contact.
- **Game-distance read** (generate; `anatomy.read.distance`): Very small moth outside lantern housing against twilight, no flame contact.
- **Quiet static** (generate; `anatomy.read.static`): Same moth resting on bark, no forced movement.
- **Key pose 1** (generate; `motion.motion.pose-1`): Tented rest, feet grounded
- **Key pose 2** (generate; `motion.motion.pose-2`): Takeoff, wings rise and feet release
- **Key pose 3** (generate; `motion.motion.pose-3`): Wings spread in flight
- **Key pose 4** (generate; `motion.motion.pose-4`): Downstroke, coordinated four wings
- **Key pose 5** (generate; `motion.motion.pose-5`): Landing and tented rest
- **Contact** (generate; `motion.contact.contact`): Feet meet bark, all legs thorax-rooted.
- **Takeoff** (generate; `motion.contact.start`): Feet release as paired wings lift.
- **Landing** (generate; `motion.contact.stop`): Feet on bark and wings tent.
- **Embroidery and wool** (generate; `motion.details.detail-1`): Lavender felt, gold crescent/star stitch, cream scallop edge.
- **Antenna and root** (generate; `motion.details.detail-2`): Close feathery felt antenna and articulation roots on thorax.

## Palette

| Name | Hex | Source |
|---|---|---|
| Cream wool | `#FFF3DF` | Illustrative anchor, match accepted art |
| Dusty lavender | `#A99BC9` | Illustrative anchor, match accepted art |
| Honey thread | `#E8BD77` | Illustrative anchor, match accepted art |
| Cocoa legs | `#58303F` | Illustrative anchor, match accepted art |
| Twilight indigo | `#34365F` | Illustrative anchor, match accepted art |
| Mulberry ink | `#4A3F5C` | Illustrative anchor, match accepted art |

## Image-generation brief

ONE wide landscape plate combining anatomy and motion template zones. Top row: front, three-quarter, true 90-degree side (far wings hidden), back (no second face) at matched scale, small moth on the tip of resident's finger beside flower. Middle row: clear dorsal OPEN wing plan showing exactly four lobes, separate two forewings and two smaller hindwings; ventral six-legged schematic with exactly 3 clearly visible legs per side from thorax, two feathered antennae from head only; close joint gap concept, tented resting pose on bark, small moth near lantern at game distance, static equivalent resting. Lower row: 5 poses from tented rest, takeoff wings up, wings open, downstroke, landing and tented rest, identical motifs and proportions. Contact detail feet on bark, embroidered wing and fuzzy antenna/wing root close-ups. Six palette swatches. Use warm ivory rules and readable labels. No numeric dimensions, motion timing, validated clearance or gameplay. Footer 'Concept art only • Illustrative scale'.

WLD-002 Moth: exact COL-040 and COL-023 plush cream body, softly rounded triangular lavender forewings,cream scalloped plush edging, gold crescent on viewer-left forewing and star on viewer-right when facing viewer with wings spread, tiny stitched gold stars/speckles; retain same fixed anatomical side of motifs as the moth turns (do not mirror/duplicate). Pale cream smaller hindwings normally partly hidden. Two feathery golden antennae, small dark eyes, six fine articulated cocoa legs, three pairs attached to thorax only, three body segments head/thorax/abdomen; two forewing and two hindwing roots all attach thorax. No extra feelers or wings. Rest in tented/softly spread posture, quiet gentle nocturnal pollinator. Intermittent dusk/night spring-autumn in Lanternwood, flowers/lantern vicinity; no audible wingbeats, avoid direct contact with hot flame.

Fine creamy wool pile on body, lavender matte felt panels with gold crescent/star embroidery fixed to accepted wings, cream plush scalloped edge and feathered honey antennae. Underside subtly muted and unembellished, no new motifs, no shine/neon. Match COL-040 silhouette and body proportions across views.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility, game-distance thresholds and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-002-anatomy-motion-r01.png`
- SHA-256: `e166ad305a222271ccf25dcc0e1120dea5b91aff1bf3a8fd74a55a54430ac682`; 2661067 bytes.
- Founder accepted 2026-12-22 (Sentinel_dbe1b785aca481918d55a2d7b75e732a). Momo and independent Selvedge visually reopened exact final PNG and approved references; PASS. Cream wool body, lavender wings, fixed crescent/star pairing, two pairs of wings, six thoracic legs, two feather antennae. Corrected back motif orientation, distance-scale moth, and no audible wingbeats note. Distinct side profile, five poses, bark contact, static alternative and six swatches. Nonblocking stylized dorsal eyes, far-side leg occlusion and sheet-view left/right conventions; visual motif pairing governs. No measured roots, clearances, topology, rig, motion timing, device or gameplay validation.
