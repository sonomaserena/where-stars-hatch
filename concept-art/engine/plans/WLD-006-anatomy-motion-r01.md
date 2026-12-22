# WLD-006 — Snail anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_5e1c0b4d89248191b4e28d2f1154bb98).
- Assignment: WLD-006-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-006-anatomy-motion-r01.png`.
- Pinned source: `bc8ea3f56248be344c38a33c809e6c56b1c8262c`.

## Production specification

Exact WLD-006 from the approved COL-023 wildlife overview: small cream-beige fuzzy wool snail, terracotta/cinnamon rounded ribbed spiral shell with a caramel rolled lip and sparse golden dash stitches. One continuous soft muscular foot tapering behind the shell; two long upper tentacles, each ending in a dark bead eye; two short lower sensory tentacles, never eyes on the face. One shell only, no legs, no wings, no clothing, no glow; preserve proportions and stitch treatment in all views. Shell stays attached and rotates only with the body, not independently as a wheel.

Needle-felt cream body, fine knitted/embroidered texture, raised rust terracotta wool spiral and golden dash stitching. Caramel shell lip, dark bead eye tips; damp moss and pond-edge reeds as contextual texture. Matte, not plastic or slimy; no luminous markings.

Small invertebrate, smaller than frog, larger than tiny insect silhouettes, beside a resident boot or pond pebble. Wander: very small recognizable shell at bank; Look Closer: clear eyes and shell. Illustrative scale, no measured thresholds.

Damp mornings/evenings, suitable seasons and weather, occasional ground/pond edges; dry context absence rather than forced activity. Gentle creeping, cautious extend/retract, stationary rest. Quiet still alternative, no required audio, no harmful interactions, no magical trail.

Continuous broad foot meets ground; soft body extends from shell opening with unobstructed upper/lower tentacles and shell lip, no separate limbs, no detached shell. Retracted head sits inside opening; contact and clearances illustrative, not measured rig geometry.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/scenes/CF-05A-the-lantern-dock.png` (visually inspected SHA-256 `0e468d648989970fe631008c875f796afed1f9e9c849a1a96c7852ebf1c3f1d2`)
- `concept-art/environment/COL-038-overview-r01.png` (visually inspected SHA-256 `202bbf80df2b5a9c126337ea95b6a16cedf3b7db6900beec0d704c72c62cf2c6`)

## Exact Studio arrangement

One 3:2 landscape concept plate. Title WLD-006 • Snail Anatomy & Motion. Top: four matched neutral views (front, 3/4, true side, rear) plus relative scale beside resident boot and small pebble. Middle: expanded and withdrawn head studies, underside foot and shell opening schematic, tentacle clearance, resting on moss, tiny snail in wide damp pond-edge scene, quiet static option. Bottom: five poses rest, extend upper/lower tentacles, move slowly via foot wave, continue creep with shell carried on back, pause/retract. Three closeups contact/movement/rest; two material macros; six swatches. Caption 'Damp mornings/evenings • Occasional, suitable weather • Quiet/static option'. Footer 'Concept art only • Illustrative scale'. No invented numbers.

- **Front** (generate; `anatomy.turnaround.front`): Two upper eye-stalk tips, two short lower sensory tentacles, one cream continuous foot.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Exact rust spiral shell, cream tactile body, side of shell.
- **Side** (generate; `anatomy.turnaround.side`): Single spiral, clear shell lip and body taper; natural far-side tentacle occlusion.
- **Rear** (generate; `anatomy.turnaround.back`): Shell rear and foot tail; no rear eyes.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny snail next to resident felt boot and pebble.
- **Extension and withdrawal** (generate; `anatomy.clearance.wings`): Extended tentacles and withdrawn head inside the shell opening; no wings.
- **Continuous foot** (generate; `anatomy.clearance.limbs`): Underside schematic of one unbroken broad sole; no legs.
- **Tentacle and shell clearance** (generate; `anatomy.clearance.gaps`): Clear lip opening, distinct stalks; conceptual not measured.
- **Rest** (generate; `anatomy.rest.rest`): Shortened relaxed body on damp moss.
- **Distance** (generate; `anatomy.read.distance`): Wide pond-edge landscape with tiny terracotta snail on damp bank; dry absence noted.
- **Quiet static** (generate; `anatomy.read.static`): Still snail beside moss and stones, no audio required.
- **Rest** (generate; `motion.motion.pose-1`): Foot settled, head partly inside lip.
- **Extend** (generate; `motion.motion.pose-2`): Upper and lower tentacles gently extend.
- **Begin creep** (generate; `motion.motion.pose-3`): Continuous sole supported, head stretched forward.
- **Creep** (generate; `motion.motion.pose-4`): Shell carried as body slides slowly; no rolling shell.
- **Pause** (generate; `motion.motion.pose-5`): Head shortens and tentacles retract.
- **Contact** (generate; `motion.contact.contact`): Broad wool foot touches damp moss.
- **Start** (generate; `motion.contact.start`): Subtle foot wave suggested, not segmented legs.
- **Stop** (generate; `motion.contact.stop`): Foot settles and shell remains attached.
- **Shell wool** (generate; `motion.details.detail-1`): Raised terracotta spiral with caramel lip and sparse gold dash stitches.
- **Body and eye** (generate; `motion.details.detail-2`): Cream plush, dark bead only at tip of long upper tentacle.

## Palette

| Name | Hex | Source |
|---|---|---|
| Cream felt | `#F4D8AB` | Illustrative anchor, match accepted art |
| Cinnamon wool | `#A85F39` | Illustrative anchor, match accepted art |
| Terracotta | `#BD754E` | Illustrative anchor, match accepted art |
| Caramel lip | `#D99F60` | Illustrative anchor, match accepted art |
| Dark bead | `#3D2924` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |

## Image-generation brief

One 3:2 landscape concept plate. Title WLD-006 • Snail Anatomy & Motion. Top: four matched neutral views (front, 3/4, true side, rear) plus relative scale beside resident boot and small pebble. Middle: expanded and withdrawn head studies, underside foot and shell opening schematic, tentacle clearance, resting on moss, tiny snail in wide damp pond-edge scene, quiet static option. Bottom: five poses rest, extend upper/lower tentacles, move slowly via foot wave, continue creep with shell carried on back, pause/retract. Three closeups contact/movement/rest; two material macros; six swatches. Caption 'Damp mornings/evenings • Occasional, suitable weather • Quiet/static option'. Footer 'Concept art only • Illustrative scale'. No invented numbers.

Exact WLD-006 from the approved COL-023 wildlife overview: small cream-beige fuzzy wool snail, terracotta/cinnamon rounded ribbed spiral shell with a caramel rolled lip and sparse golden dash stitches. One continuous soft muscular foot tapering behind the shell; two long upper tentacles, each ending in a dark bead eye; two short lower sensory tentacles, never eyes on the face. One shell only, no legs, no wings, no clothing, no glow; preserve proportions and stitch treatment in all views. Shell stays attached and rotates only with the body, not independently as a wheel.

Needle-felt cream body, fine knitted/embroidered texture, raised rust terracotta wool spiral and golden dash stitching. Caramel shell lip, dark bead eye tips; damp moss and pond-edge reeds as contextual texture. Matte, not plastic or slimy; no luminous markings.

Small invertebrate, smaller than frog, larger than tiny insect silhouettes, beside a resident boot or pond pebble. Wander: very small recognizable shell at bank; Look Closer: clear eyes and shell. Illustrative scale, no measured thresholds.

Damp mornings/evenings, suitable seasons and weather, occasional ground/pond edges; dry context absence rather than forced activity. Gentle creeping, cautious extend/retract, stationary rest. Quiet still alternative, no required audio, no harmful interactions, no magical trail.

Continuous broad foot meets ground; soft body extends from shell opening with unobstructed upper/lower tentacles and shell lip, no separate limbs, no detached shell. Retracted head sits inside opening; contact and clearances illustrative, not measured rig geometry.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, clearance, rigging, motion timing, accessibility and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-006-anatomy-motion-r01.png`
- SHA-256: `f84258a7c7aa9788cd55a2eeb6b83e0758c9009ce608cd3a24bcadea3258d351`; 2904649 bytes.
- Founder accepted 2026-12-22 (Sentinel_5e1c0b4d89248191b4e28d2f1154bb98). Momo and independent Selvedge opened exact PNG and approved references; PASS. Rust/cinnamon spiral, caramel lip, golden dash stitches and cream felt, continuous foot, two upper eye stalks and two lower sensory tentacles, no legs/wings/glow/face eyes. Four views, five locomotion poses, withdrawal/opening, underside, illustrative clearance, contact/wave/rest, quiet static, boot scale, pond-edge reeds and lily pads, and six swatches. Minor footer weather mark and body macro wool only (eye visible in head studies); distance illustrative; dry absence and quiet/no required audio retained in plan. No measured geometry, rigging, timing, accessibility or gameplay validation.
