# WLD-009 — Squirrel anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_6a28d0c6f78c8191b2240dd87ddfde8d).
- Assignment: WLD-009-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-009-anatomy-motion-r01.png`.
- Pinned source: `66b6d4617cc643fa9915a36c7ffcdcff760fac2e`.

## Production specification

Exact WLD-009 squirrel from approved COL-023 (third row first cell): small rusty cinnamon-orange tree squirrel with large full swept upward and curled bushy auburn wool tail (one tail attached at rump), pale cream throat and chest/belly, rounded haunches, petite pointed muzzle and dark bead eye, two upright small rounded-point ears, subtle cream muzzle, short forepaws and larger hind paws. Distinct from fox hatchling and field mouse; no clothing, wings, glow, accessories or oversized expression. Same identity in all views.

Hand-needle-felt orange/copper wool body, fine cream wool belly and throat, dense combed/tousled auburn tail fibres with darker russet inner curl, matte black bead eye, soft brown nose and feet. Tactile fiber not plastic and not photoreal fur.

Small woodland mammal larger than bird in comparative overview, far smaller than felt resident. Illustrative boot and acorn scale; Wander tiny rust silhouette with recognizable curled tail near orchard tree; Look Closer tactile silhouette; Little Universe subtle dot only.

Variable dawn/day, all seasons, woodland/orchard gathering and resting. Calm sitting, sniffing/gathering an acorn, short low scamper, simple tree climb, resting. Optional quiet static presence, no required sound, no chasing, no predation, no new currency or collection.

Four legs only, two short forelegs and two stronger folded hindlegs, one tail from rump with clear root and space from back in extended pose. Forepaw four main toes (small reduced thumb omitted from simplified concept), hindpaw five. Correct toe pads and bark grip; natural far-side occlusion, no fingers or extra appendages. Tail balances, no floating or fused tail. Conceptual not measured rig or safety.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/scenes/CF-01-orchard-approach.png` (visually inspected SHA-256 `d09b27959edd614c9c54fce00cb5c23b1772dbd12f6e04ba8c2232d5eb30b321`)

## Exact Studio arrangement

One 3:2 landscape concept sheet titled WLD-009 • Squirrel Anatomy & Motion. Four matched views front, 3/4, true side, rear plus small squirrel beside felt resident boot and acorn. Middle: curled and extended tail comparison; isolated forepaw four visible main digits and hindpaw five, labeled clearly; separate tail-root/limb clearance schematic, rest on moss or stump, distant tiny squirrel on daylight orchard tree, quiet still alternative. Lower five key poses: stand/rest on haunches, hold acorn with two forepaws, low four-legged scamper, climb bark with paws grasping, pause/rest on low branch. Contact/release/return three small close-ups; macros tufted tail and cream belly/eye; six named swatches. Caption 'All seasons • Dawn/day • Variable woodland/orchard • Quiet static'. Footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Rounded orange squirrel, cream breast, two forepaws, two hind paws, single tail behind.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Reference face, auburn tail curl and rounded haunches.
- **Side** (generate; `anatomy.turnaround.side`): True side, one near bead eye, tapered muzzle, single bushy tail root and curl.
- **Rear** (generate; `anatomy.turnaround.back`): Back and tail root, no rear face, hind paws naturally occluded.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Squirrel small next to resident boot and acorn.
- **Tail curl and extension** (generate; `anatomy.clearance.wings`): No wings; two versions of one bushy tail curled/extended for balance.
- **Paw anatomy** (generate; `anatomy.clearance.limbs`): Isolated front paw four main toes and rear paw five, distinctly labeled.
- **Tail root and limb space** (generate; `anatomy.clearance.gaps`): Clear tail root attached to rump, separation from back and paws.
- **Rest** (generate; `anatomy.rest.rest`): Relaxed squirrel on mossy stump with its tail curled.
- **Distance** (generate; `anatomy.read.distance`): Small squirrel in wide sunny orchard or woodland tree vignette.
- **Quiet static** (generate; `anatomy.read.static`): Still seated shape, no required sound.
- **Pause** (generate; `motion.motion.pose-1`): Seated on haunches, forepaws relaxed.
- **Gather** (generate; `motion.motion.pose-2`): Acorn held gently with two forepaws.
- **Scamper** (generate; `motion.motion.pose-3`): Low quadrupedal gait, one tail extends for balance.
- **Climb** (generate; `motion.motion.pose-4`): Four paws reach and grip bark; tail clear.
- **Settle** (generate; `motion.motion.pose-5`): Small squirrel rests on low branch, paws supported.
- **Ground contact** (generate; `motion.contact.contact`): Fore and hind paw contact with ground.
- **Release** (generate; `motion.contact.start`): Forepaw lifts, rear supports.
- **Grip** (generate; `motion.contact.stop`): Paws grasp bark naturally.
- **Tail detail** (generate; `motion.details.detail-1`): Dense copper wool strands, darker inner curl.
- **Belly and face** (generate; `motion.details.detail-2`): Cream plush belly and matte bead eye.

## Palette

| Name | Hex | Source |
|---|---|---|
| Copper wool | `#C97B44` | Illustrative anchor, match accepted art |
| Cinnamon | `#B56A3A` | Illustrative anchor, match accepted art |
| Deep russet | `#92502C` | Illustrative anchor, match accepted art |
| Cream plush | `#F5D9B0` | Illustrative anchor, match accepted art |
| Bead dark | `#302420` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |

## Image-generation brief

One 3:2 landscape concept sheet titled WLD-009 • Squirrel Anatomy & Motion. Four matched views front, 3/4, true side, rear plus small squirrel beside felt resident boot and acorn. Middle: curled and extended tail comparison; isolated forepaw four visible main digits and hindpaw five, labeled clearly; separate tail-root/limb clearance schematic, rest on moss or stump, distant tiny squirrel on daylight orchard tree, quiet still alternative. Lower five key poses: stand/rest on haunches, hold acorn with two forepaws, low four-legged scamper, climb bark with paws grasping, pause/rest on low branch. Contact/release/return three small close-ups; macros tufted tail and cream belly/eye; six named swatches. Caption 'All seasons • Dawn/day • Variable woodland/orchard • Quiet static'. Footer 'Concept art only • Illustrative scale'.

Exact WLD-009 squirrel from approved COL-023 (third row first cell): small rusty cinnamon-orange tree squirrel with large full swept upward and curled bushy auburn wool tail (one tail attached at rump), pale cream throat and chest/belly, rounded haunches, petite pointed muzzle and dark bead eye, two upright small rounded-point ears, subtle cream muzzle, short forepaws and larger hind paws. Distinct from fox hatchling and field mouse; no clothing, wings, glow, accessories or oversized expression. Same identity in all views.

Hand-needle-felt orange/copper wool body, fine cream wool belly and throat, dense combed/tousled auburn tail fibres with darker russet inner curl, matte black bead eye, soft brown nose and feet. Tactile fiber not plastic and not photoreal fur.

Small woodland mammal larger than bird in comparative overview, far smaller than felt resident. Illustrative boot and acorn scale; Wander tiny rust silhouette with recognizable curled tail near orchard tree; Look Closer tactile silhouette; Little Universe subtle dot only.

Variable dawn/day, all seasons, woodland/orchard gathering and resting. Calm sitting, sniffing/gathering an acorn, short low scamper, simple tree climb, resting. Optional quiet static presence, no required sound, no chasing, no predation, no new currency or collection.

Four legs only, two short forelegs and two stronger folded hindlegs, one tail from rump with clear root and space from back in extended pose. Forepaw four main toes (small reduced thumb omitted from simplified concept), hindpaw five. Correct toe pads and bark grip; natural far-side occlusion, no fingers or extra appendages. Tail balances, no floating or fused tail. Conceptual not measured rig or safety.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, tail and paw clearance, rigging, motion timing, accessibility, sound and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-009-anatomy-motion-r01.png`
- SHA-256: `453273a0fec7306ac34947d713f76e9d1ec7affc500160811f8cc35944c7df14`; 2703257 bytes.
- Founder accepted 2026-12-22 (Sentinel_6a28d0c6f78c8191b2240dd87ddfde8d). Momo and independent Selvedge opened exact final PNG and approved references COL-023 and CF-01; PASS. Cinnamon orange wool, cream throat/belly, bead eyes, small ears, single attached auburn wool tail and four limbs; isolated forepaw four main digits, hindpaw five. Corrected acorn contact strip to grounded paws, forepaw lifts and bark grip. Four views, five key poses (rest, gather, scamper, climb, settle), curled/extended tail, quiet static, orchard distance, boot/acorn and silhouette scale, textile macros and six swatches; all seasons dawn/day, variable woodland/orchard. Nonblocking: tail-root leader above actual attachment (extended silhouette governs), rear/climb pose occlusion, field mouse labeled similar but smaller silhouette; scale illustrative. No measured geometry, rig, timing, clearance, sound or gameplay validated.
