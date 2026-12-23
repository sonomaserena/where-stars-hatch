# WLD-012 — Dragonfly anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22, Sentinel_f79a3ab9b6548191aadb7d56cad8fd21); production validation separate.
- Assignment: WLD-012-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-012-anatomy-motion-r01.png`.
- Pinned source: `29c6675d22ce7e3eb8fd4a5fe87b52cd34b42f1d`.

## Production specification

Exact WLD-012 Dragonfly from COL-023 and COL-040: slim elongated pond-teal felt body, narrow segmented tapering abdomen with fine honey-gold stitched rings, small rounded teal head with two large blue-green compound-eye lobes, two minute antennae not long stalks, teal thorax, six narrow cocoa legs in three pairs rooted on thorax, two long cream translucent forewings and two slightly broader cream hindwings with honey-gold embroidered veins. Four independent wing roots; no elytra, glow, butterfly silhouette or clothing.

Matte blue-green felt, dark teal shadows, honey-gold thread rings and vein stitching, cream organza-like translucent membranes, cocoa felt legs; no plastic.

Longest insect of comparison but tiny relative to resident; reed/leaf and felt resident fingertip scale, distant narrow teal cross near pond, Look Closer tactile, Little Universe dot; illustrative only.

Spring/summer; day, occasional dusk; occasional near water. Perch horizontally on reed or rock with wings spread laterally at rest (dragonfly not damselfly); takeoff, hover, glide/turn, alight on reed. Quiet static variant, no required audio or encounter.

Exactly four separate wing roots: one forewing and one hindwing each side of thorax. Wings remain laterally outstretched at rest, no vertical damselfly fold. Exactly six thoracic legs in ventral view, three each side; abdomen has no legs. Conceptual wing clearance not measured.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/environment/COL-040-overview-r01.png` (visually inspected SHA-256 `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`)
- `concept-art/environment/WLD-003-anatomy-motion-r01.png` (visually inspected SHA-256 `80861b42b5c817e8ddae9cb37cb772b7bc3dd986c4c0d763ec7d6522f4c17a1f`)

## Exact Studio arrangement

One 3:2 landscape field-guide plate, parchment, fine gold rules. Four matched views front, 3/4, side, rear; scale. Middle: dorsal four membranes, ventral six legs, separate wing roots, perch, distant pond, quiet static. Lower five poses, three contact close-ups, two macros, six named swatches. Caption 'Spring/summer • Day; occasional dusk • Occasional water • Quiet static'. Footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Large paired teal eye lobes, two minute antennae, four wings visible laterally.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same slender ringed abdomen, four wings.
- **Side** (generate; `anatomy.turnaround.side`): Slender taper abdomen, wings edge-on and natural far-side occlusion.
- **Rear** (generate; `anatomy.turnaround.back`): Head facing away, long abdomen and laterally spread wings.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny dragonfly by felt resident fingertip and reed.
- **Wing pairs** (generate; `anatomy.clearance.wings`): Dorsal four clearly separate membranes, two forewings and two broader hindwings.
- **Six legs** (generate; `anatomy.clearance.limbs`): Ventral view with three short cocoa legs per side rooted in thorax only.
- **Wing-root clearance** (generate; `anatomy.clearance.gaps`): Four separate roots, individual wing movement space.
- **Perched rest** (generate; `anatomy.rest.rest`): All wings spread laterally, feet grip reed.
- **Distance** (generate; `anatomy.read.distance`): Tiny teal cross beside bright pond.
- **Quiet static** (generate; `anatomy.read.static`): Same still repose with wings open, no sound.
- **Perch** (generate; `motion.motion.pose-1`): Rest on reed, wings spread.
- **Takeoff** (generate; `motion.motion.pose-2`): Feet release and body lifts.
- **Hover** (generate; `motion.motion.pose-3`): Four wings extended, narrow abdomen stable.
- **Turn and glide** (generate; `motion.motion.pose-4`): Gentle bank, four articulated wings.
- **Alight** (generate; `motion.motion.pose-5`): Feet grip reed, wings remain laterally open.
- **Contact** (generate; `motion.contact.contact`): Small feet grip reed.
- **Release** (generate; `motion.contact.start`): Feet disengage.
- **Return** (generate; `motion.contact.stop`): Feet grip reed again.
- **Wing membrane** (generate; `motion.details.detail-1`): Cream translucent organza with gold veins.
- **Body stitching** (generate; `motion.details.detail-2`): Teal wool and fine honey rings.

## Palette

| Name | Hex | Source |
|---|---|---|
| Pond teal | `#87BDBD` | Illustrative anchor, match accepted art |
| Deep teal | `#396968` | Illustrative anchor, match accepted art |
| Honey amber | `#E8BD77` | Illustrative anchor, match accepted art |
| Parchment cream | `#FFF3DF` | Illustrative anchor, match accepted art |
| Cocoa felt | `#583A29` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |

## Image-generation brief

One 3:2 landscape field-guide plate, parchment, fine gold rules. Four matched views front, 3/4, side, rear; scale. Middle: dorsal four membranes, ventral six legs, separate wing roots, perch, distant pond, quiet static. Lower five poses, three contact close-ups, two macros, six named swatches. Caption 'Spring/summer • Day; occasional dusk • Occasional water • Quiet static'. Footer 'Concept art only • Illustrative scale'.

Exact WLD-012 Dragonfly from COL-023 and COL-040: slim elongated pond-teal felt body, narrow segmented tapering abdomen with fine honey-gold stitched rings, small rounded teal head with two large blue-green compound-eye lobes, two minute antennae not long stalks, teal thorax, six narrow cocoa legs in three pairs rooted on thorax, two long cream translucent forewings and two slightly broader cream hindwings with honey-gold embroidered veins. Four independent wing roots; no elytra, glow, butterfly silhouette or clothing.

Matte blue-green felt, dark teal shadows, honey-gold thread rings and vein stitching, cream organza-like translucent membranes, cocoa felt legs; no plastic.

Longest insect of comparison but tiny relative to resident; reed/leaf and felt resident fingertip scale, distant narrow teal cross near pond, Look Closer tactile, Little Universe dot; illustrative only.

Spring/summer; day, occasional dusk; occasional near water. Perch horizontally on reed or rock with wings spread laterally at rest (dragonfly not damselfly); takeoff, hover, glide/turn, alight on reed. Quiet static variant, no required audio or encounter.

Exactly four separate wing roots: one forewing and one hindwing each side of thorax. Wings remain laterally outstretched at rest, no vertical damselfly fold. Exactly six thoracic legs in ventral view, three each side; abdomen has no legs. Conceptual wing clearance not measured.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility and gameplay require production validation.

## Artistic acceptance

Founder accepted 2026-12-22 (Sentinel_f79a3ab9b6548191aadb7d56cad8fd21). Momo and independent Selvedge inspected exact final PNG and COL-023, COL-040, WLD-003 references; PASS. Teal felt with honey rings, large paired eyes, minute antennae, four membranes and roots, six thoracic legs in ventral view, laterally spread resting wings, daylight pond, five poses, contact/release/return, quiet still alternative, six swatches. Hover caption stationary refers to the body, not wings; dorsal/ventral views govern leg and wing counts with natural far-side occlusion. No measured articulation, motion timing, scale, accessibility or gameplay validation.

- Accepted artwork: `concept-art/environment/WLD-012-anatomy-motion-r01.png`
- SHA-256: `f61bca53c612e3bfbdd1d8d8cebc6afe304aac5431d93e824a01a8041d267011`
- Bytes: 2895592
