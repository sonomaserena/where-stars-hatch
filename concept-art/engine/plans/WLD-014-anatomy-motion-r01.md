# WLD-014 — Bat anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22, Sentinel_1e585062ce448191b9c200aa35937516).
- Assignment: WLD-014-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-014-anatomy-motion-r01.png`.
- Pinned source: `33b87461f53bc4a348c1b6e179d2f72f66e1198c`.

## Production specification

Exact WLD-014 Bat from COL-023 bottom row second cell: tiny round plum-cocoa wool body, purple-brown head, two large upright oval ears with pink inner felt, two black bead eyes, small rounded muzzle and subtle mouth, paired muted mauve textile membrane wings spread from shoulders to wrists and finger ribs, tapered warm cocoa wing edging, two small hind feet. Preserve original silhouette and face, no fangs, claws exaggerated, glowing ornament, clothing or extra limbs.

Soft fuzzy needle-felt mulberry-cocoa body, dusty rose ear lining, matte bead eyes, thin mauve-purple woven membrane with fine warm cocoa-pink fabric ribs and stitched edge; no feathers, metallic shine or plastic.

Small woodland bat, smaller body than squirrel, wingspan larger than body; scale beside resident head/hand silhouette. Wander distant gentle wing silhouette above canopy, Look Closer felt detail, Little Universe a small unobtrusive shape. Illustrative scale only.

Dusk/night; suitable warmer seasons; intermittent above trees, gentle flight. Hang from sheltered branch with folded wings, release, open wings, gentle glide/flap, return and hang with wings folded. Quiet static alternative, no guaranteed sighting, no obligatory audio or frightening swoop.

Exactly two forelimbs are wings, each with one free small thumb at wrist and four elongated membrane-supporting fingers; membrane joins flank and hind leg, wings fold naturally without merging; paired hind feet each five small grasping toes, no separate forelegs or hand on head. Small subtle tail membrane between hind legs only, not an added wing. Contact, hind-foot grasp, release and return shown; not validated rig geometry.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/environment/WLD-007-anatomy-motion-r01.png` (visually inspected SHA-256 `917e67fbb4e0a0a36eac9390bd7394682f303d3a7bd76b6ed619bede576ec6ff`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)

## Exact Studio arrangement

Single 3:2 landscape parchment field-guide plate with gold border, matched COL-023 identity, same warm tactile Celestial Folkcraft presentation as owl template. Four matched views front, three-quarter, true side, back; resident scale cue. Technical middle row folded and extended wings, wing anatomy with wrist/thumb/four long digits and hind-foot five toes, separation at body, upside-down hanging rest, distant flight above canopy, quiet static folded hang. Lower five key poses: Hang, release, unfold, gentle flight, return/hang; three foot contact close-ups, two macros and six named swatches. Text 'Dusk/night • Suitable warmer seasons • Intermittent above trees • Quiet static' and footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Same round body, two upright ears, wing-fold hang or neutral display.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Unchanged plum-cocoa felt bat, folded wings.
- **Side** (generate; `anatomy.turnaround.side`): True side muzzle and ears, folded wing beside flank.
- **Rear** (generate; `anatomy.turnaround.back`): Back head, ears and paired folded wings, no face.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Small bat beside felt resident head or hand.
- **Fold and extend** (generate; `anatomy.clearance.wings`): Two wing forelimbs only, folded and spread comparison.
- **Wing and foot** (generate; `anatomy.clearance.limbs`): One free thumb and four elongated fingers supporting membrane, five hind-foot digits.
- **Wing body gap** (generate; `anatomy.clearance.gaps`): Shoulder/wrist/side attachment and flex separation, no extra limbs.
- **Rest** (generate; `anatomy.rest.rest`): Hanging inverted from two feet, folded wings, peaceful.
- **Distance** (generate; `anatomy.read.distance`): Tiny bat silhouette above woodland canopy at dusk.
- **Quiet static** (generate; `anatomy.read.static`): Still hanging in sheltered branch, sound-off.
- **Hang with folded wings** (generate; `motion.motion.pose-1`): Hang with folded wings
- **Release both feet** (generate; `motion.motion.pose-2`): Release both feet
- **Unfold wings and gently drop** (generate; `motion.motion.pose-3`): Unfold wings and gently drop
- **Gentle flight above trees** (generate; `motion.motion.pose-4`): Gentle flight above trees
- **Return and hang, fold** (generate; `motion.motion.pose-5`): Return and hang, fold
- **Grasp** (generate; `motion.contact.contact`): Two small five-toed feet grip underside of branch.
- **Release** (generate; `motion.contact.start`): Feet relax and release, body below branch.
- **Return** (generate; `motion.contact.stop`): Feet reach up and regrasp branch.
- **Felt and ear** (generate; `motion.details.detail-1`): Mulberry cocoa wool, dusty rose ear lining.
- **Wing membrane** (generate; `motion.details.detail-2`): Mauve woven membrane and cocoa-pink ribs.

## Palette

| Name | Hex | Source |
|---|---|---|
| Plum Wool | `#624B62` | Illustrative anchor, match accepted art |
| Mulberry Ink | `#4A3F5C` | Illustrative anchor, match accepted art |
| Dusty Mauve | `#98788F` | Illustrative anchor, match accepted art |
| Rose Ear | `#CD9182` | Illustrative anchor, match accepted art |
| Cocoa Rib | `#845D58` | Illustrative anchor, match accepted art |
| Night Indigo | `#484777` | Illustrative anchor, match accepted art |

## Image-generation brief

Single 3:2 landscape parchment field-guide plate with gold border, matched COL-023 identity, same warm tactile Celestial Folkcraft presentation as owl template. Four matched views front, three-quarter, true side, back; resident scale cue. Technical middle row folded and extended wings, wing anatomy with wrist/thumb/four long digits and hind-foot five toes, separation at body, upside-down hanging rest, distant flight above canopy, quiet static folded hang. Lower five key poses: Hang, release, unfold, gentle flight, return/hang; three foot contact close-ups, two macros and six named swatches. Text 'Dusk/night • Suitable warmer seasons • Intermittent above trees • Quiet static' and footer 'Concept art only • Illustrative scale'.

Exact WLD-014 Bat from COL-023 bottom row second cell: tiny round plum-cocoa wool body, purple-brown head, two large upright oval ears with pink inner felt, two black bead eyes, small rounded muzzle and subtle mouth, paired muted mauve textile membrane wings spread from shoulders to wrists and finger ribs, tapered warm cocoa wing edging, two small hind feet. Preserve original silhouette and face, no fangs, claws exaggerated, glowing ornament, clothing or extra limbs.

Soft fuzzy needle-felt mulberry-cocoa body, dusty rose ear lining, matte bead eyes, thin mauve-purple woven membrane with fine warm cocoa-pink fabric ribs and stitched edge; no feathers, metallic shine or plastic.

Small woodland bat, smaller body than squirrel, wingspan larger than body; scale beside resident head/hand silhouette. Wander distant gentle wing silhouette above canopy, Look Closer felt detail, Little Universe a small unobtrusive shape. Illustrative scale only.

Dusk/night; suitable warmer seasons; intermittent above trees, gentle flight. Hang from sheltered branch with folded wings, release, open wings, gentle glide/flap, return and hang with wings folded. Quiet static alternative, no guaranteed sighting, no obligatory audio or frightening swoop.

Exactly two forelimbs are wings, each with one free small thumb at wrist and four elongated membrane-supporting fingers; membrane joins flank and hind leg, wings fold naturally without merging; paired hind feet each five small grasping toes, no separate forelegs or hand on head. Small subtle tail membrane between hind legs only, not an added wing. Contact, hind-foot grasp, release and return shown; not validated rig geometry.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility and gameplay require production validation.

## Acceptance

Founder accepted 2026-12-22 (Sentinel_1e585062ce448191b9c200aa35937516). Momo and independent Selvedge opened exact final PNG and three approved references; PASS. Plum cocoa felt, rose inner ears, two mauve wing forelimbs, wing thumb and four-ray study, five-toed hind foot, inverted folded hang, corrected foot release showing an air gap and body-connected feet, five poses, canopy distance, quiet static, two macros and six swatches. Nonblocking front extended vs folded other views, some pose digits simplified, grasp/return schematic contact, tail membrane subtle. Technical diagrams and plan govern. Concept art only; no measured rig, clearance, motion, accessibility or gameplay validation.

- Artwork: `concept-art/environment/WLD-014-anatomy-motion-r01.png`
- SHA-256: `824ff9a4ebe4176f0eb8644905740fd0fd97da9dbd4099bcea726d754215b8b4`
- Bytes: 2537492
