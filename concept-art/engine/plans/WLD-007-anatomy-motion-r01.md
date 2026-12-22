# WLD-007 — Owl anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_aee22e4ad4108191be02b72d03fc2fb1).
- Assignment: WLD-007-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-007-anatomy-motion-r01.png`.
- Pinned source: `6ef3d4b9096e3a09b9d04bb287d2cebc7751e7c4`.

## Production specification

Match the exact WLD-007 owl of COL-023 (second row third cell): tiny rounded tawny felt woodland owl, no ear tufts; two large round close-set dark bead eyes ringed in warm amber within two cream plush facial discs, tiny honey-brown hooked beak, rounded cinnamon crown, pale warm cream layered scallop breast with subtle brown feather chevrons, russet and caramel overlapping layered flight feathers, short tail, two small honey-ochre feet. Not a snowy owl or horned owl, no accessories, no clothing, no magic glow; same proportions, face, feather pattern, body color across views.

Tactile wool plush facial discs, needle-felt head and breast, lightly embroidered scallop chevrons, individually layered soft felt flight feathers with warm chestnut seams, matte dark bead eyes and amber rims, ochre felt feet. Soft handcrafted celestial folkcraft; no plastic or realistic sharp claws.

Small bird, larger than frog but smaller than resident and mammal silhouettes: perch alongside a resident head or boot cue, never a giant companion. Wander tiny owl silhouette on bough; Look Closer readable face; Little Universe only subtle shape. Illustrative scale, not measured.

All seasons, night and occasional dusk. Encounter-availability target one eligible visit night per roughly 2–4 nights, not a promise of sightings, no reroll or timer. Perch, gentle head turn, rest, soft distant intermittent hoot with optional visual clue, fly away and return/land. Quiet static alternative, sound off, no predation, no frightening chase, no compulsory audio.

Two wings only with natural shoulders, elbows/wrists and layered primary/secondary feathers; wings fold along flanks with natural separation. Two feet each 4 toes (two forward, two back in zygodactyl perching pose), feathered short legs and flexible grasp on bough; no extra limbs or wings, wing silhouettes don't cross body. Head can gently turn without twisting torso. Conceptual, not measured mesh/rig or clearance.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)

## Exact Studio arrangement

Single 3:2 landscape sheet with cream parchment, fine ochre panel borders, dark readable serif title WLD-007 • Owl Anatomy & Motion. Top four matched neutral owl views (front, 3/4, true side, rear) plus relative scale beside felt resident. Middle: folded vs extended wings (both attached to body), isolated perch foot showing two forward/two backward toes, wing/body gap sketch; resting perched owl with eyes gently closed, distant tiny owl on woodland branch under dusk/night sky, static quiet alternative. Lower row five poses: peaceful perch, gentle head turn, open wings and crouch, lift off / feet release, controlled return landing with wings open and both feet reaching branch. Three isolated mini closeups grasp/release/return; two material macros facial disc + amber eye and layered wing feathers; six color swatches. Small captions 'All seasons • Night, occasional dusk • Occasional soft hoot / quiet static'. Include eligible night vs empty perch only as simple contextual cue, no guaranteed sighting. Footer 'Concept art only • Illustrative scale'.

- **Front** (generate; `anatomy.turnaround.front`): Round cream paired facial discs, tawny crown, two large amber-rimmed bead eyes, tiny beak, scalloped breast and feet.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same head and feather pattern; layered russet flank.
- **Side** (generate; `anatomy.turnaround.side`): One visible eye, tiny short beak, folded wing, short tail.
- **Rear** (generate; `anatomy.turnaround.back`): Layered chestnut back, folded wings, short tail; no rear eyes.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Small owl on bough above felt resident scale cue.
- **Wing fold and extension** (generate; `anatomy.clearance.wings`): Two natural wings folded and fully open, attached at shoulder, distinct overlapping primaries and secondaries.
- **Perch feet** (generate; `anatomy.clearance.limbs`): One isolated foot showing four toes, two forward and two back, beside pair of feet gripping branch.
- **Wing clearance** (generate; `anatomy.clearance.gaps`): Illustrative gap between feather layers and folded wing/body, no fusion or measured distances.
- **Rest** (generate; `anatomy.rest.rest`): Eyes gently closed, stable perch.
- **Distance** (generate; `anatomy.read.distance`): Tiny recognizable owl on branch in wide dusk woodland; empty perch possible.
- **Quiet static** (generate; `anatomy.read.static`): Still perched owl, soft visual discovery cue, optional sound.
- **Perch** (generate; `motion.motion.pose-1`): Feet grip branch, wings folded.
- **Head turn** (generate; `motion.motion.pose-2`): Gentle head turn only, body stays aligned.
- **Open wings** (generate; `motion.motion.pose-3`): Crouch and unfurl two wings.
- **Lift off** (generate; `motion.motion.pose-4`): Both feet release, two wings extended, legs tuck.
- **Return** (generate; `motion.motion.pose-5`): Two feet reach branch and wings slow controlled return.
- **Contact** (generate; `motion.contact.contact`): Toes curled around branch, not fused.
- **Release** (generate; `motion.contact.start`): Toes open and separate from bark.
- **Land** (generate; `motion.contact.stop`): Feet grasp bough again.
- **Facial disc** (generate; `motion.details.detail-1`): Cream wool facial ring, amber rim and dark bead.
- **Flight feathers** (generate; `motion.details.detail-2`): Russet/caramel layered overlapping wool feather tips.

## Palette

| Name | Hex | Source |
|---|---|---|
| Cream plush | `#F8DDB7` | Illustrative anchor, match accepted art |
| Cinnamon crown | `#B77B4F` | Illustrative anchor, match accepted art |
| Russet feather | `#9D6244` | Illustrative anchor, match accepted art |
| Honey ochre | `#D99A45` | Illustrative anchor, match accepted art |
| Bead dark | `#302522` | Illustrative anchor, match accepted art |
| Night indigo | `#484777` | Illustrative anchor, match accepted art |

## Image-generation brief

Single 3:2 landscape sheet with cream parchment, fine ochre panel borders, dark readable serif title WLD-007 • Owl Anatomy & Motion. Top four matched neutral owl views (front, 3/4, true side, rear) plus relative scale beside felt resident. Middle: folded vs extended wings (both attached to body), isolated perch foot showing two forward/two backward toes, wing/body gap sketch; resting perched owl with eyes gently closed, distant tiny owl on woodland branch under dusk/night sky, static quiet alternative. Lower row five poses: peaceful perch, gentle head turn, open wings and crouch, lift off / feet release, controlled return landing with wings open and both feet reaching branch. Three isolated mini closeups grasp/release/return; two material macros facial disc + amber eye and layered wing feathers; six color swatches. Small captions 'All seasons • Night, occasional dusk • Occasional soft hoot / quiet static'. Include eligible night vs empty perch only as simple contextual cue, no guaranteed sighting. Footer 'Concept art only • Illustrative scale'.

Match the exact WLD-007 owl of COL-023 (second row third cell): tiny rounded tawny felt woodland owl, no ear tufts; two large round close-set dark bead eyes ringed in warm amber within two cream plush facial discs, tiny honey-brown hooked beak, rounded cinnamon crown, pale warm cream layered scallop breast with subtle brown feather chevrons, russet and caramel overlapping layered flight feathers, short tail, two small honey-ochre feet. Not a snowy owl or horned owl, no accessories, no clothing, no magic glow; same proportions, face, feather pattern, body color across views.

Tactile wool plush facial discs, needle-felt head and breast, lightly embroidered scallop chevrons, individually layered soft felt flight feathers with warm chestnut seams, matte dark bead eyes and amber rims, ochre felt feet. Soft handcrafted celestial folkcraft; no plastic or realistic sharp claws.

Small bird, larger than frog but smaller than resident and mammal silhouettes: perch alongside a resident head or boot cue, never a giant companion. Wander tiny owl silhouette on bough; Look Closer readable face; Little Universe only subtle shape. Illustrative scale, not measured.

All seasons, night and occasional dusk. Encounter-availability target one eligible visit night per roughly 2–4 nights, not a promise of sightings, no reroll or timer. Perch, gentle head turn, rest, soft distant intermittent hoot with optional visual clue, fly away and return/land. Quiet static alternative, sound off, no predation, no frightening chase, no compulsory audio.

Two wings only with natural shoulders, elbows/wrists and layered primary/secondary feathers; wings fold along flanks with natural separation. Two feet each 4 toes (two forward, two back in zygodactyl perching pose), feathered short legs and flexible grasp on bough; no extra limbs or wings, wing silhouettes don't cross body. Head can gently turn without twisting torso. Conceptual, not measured mesh/rig or clearance.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility, sound and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-007-anatomy-motion-r01.png`
- SHA-256: `917e67fbb4e0a0a36eac9390bd7394682f303d3a7bd76b6ed619bede576ec6ff`; 2393837 bytes.
- Founder accepted 2026-12-22 (Sentinel_aee22e4ad4108191be02b72d03fc2fb1). Momo and independent Selvedge opened exact final PNG and approved references COL-023 and LM-02; PASS. Tawny rounded no-tuft owl, cream paired facial discs, amber-ring dark eyes, honey beak and feet, scalloped breast, layered russet feathered wings. Corrected isolated foot from three forward toes to four distinct toes, two forward and two back; contact closeups corrected, rear tips sometimes naturally occluded. Four views, five poses, wing fold/extension, illustrative shoulder gap, grasp/release/return, quiet static, six swatches, small scale cue, eligible night/empty perch, all seasons night and occasional dusk; occasional soft hoot, one eligible visit night per roughly 2–4 nights target, not guarantee. Nonblocking: front subtly angled; static alternative text/rest pose; return approaching branch before contact, inset shows grasp. No measured geometry, rig, flight, timing, accessibility, sound or gameplay validation.
