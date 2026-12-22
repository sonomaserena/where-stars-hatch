# COL-040 — Insect comparison r01

- Status: `art-approved` (founder acceptance 2026-12-22, Sentinel_08a95999c0548191be41ac8bcc15eec3).
- Assignment: COL-040-overview, required wildlife group, revision 1. No prior plan.
- Output: `concept-art/environment/COL-040-overview-r01.png`.
- Pinned source: `84dba306d9d1743c0408a160db05d8fbb3ba1f00`.

## Production specification

- **WLD-001 Butterfly** — Peach four-lobed wings with butter inset petals, fine golden embroidery, brown felt body and clubbed antennae. At rest wings raised together; open wings show two forewings and two hindwings, six small thoracic legs. Meadow and flower contact.
- **WLD-002 Moth** — Cream plush body, pale lavender soft triangular wings with stitched gold crescent and star, feathery golden antennae. Resting wings tented or spread softly; second view opens the two wing pairs. Lanternwood, dusk/night.
- **WLD-003 Bee** — Honey and charcoal striped felt body, softly woolly thorax, small thin cream translucent veined wings in two pairs (forewings larger, hindwings may overlap), six legs, bent antennae. Rest on flower; gentle flight.
- **WLD-004 Firefly** — Muted charcoal-brown wing covers with gold vine embroidery, sage head, six thoracic legs; tiny amber light only on rear ventral abdomen. Closed wing covers at rest; covers lifted for transparent flight wings. Compare dark/unlit vs lit abdomen in still-safe alternative.
- **WLD-011 Ladybird** — Rose red domed elytra with dark spots, charcoal head, short antennae, six legs. Paired elytra split at midline and open above thin hindwings, foliage contact. No glow.
- **WLD-012 Dragonfly** — Long slender teal abdomen with subtle gold segment seams, large blue-green compound eyes, four long individually attached clear textile wings, six legs at thorax. Rest with wings open, never fold wings into body; flight open; pond edge.
- **WLD-013 Moon-coloured beetle** — Fictional pearl lavender shell with the accepted crescent and golden star speckles; six legs below thorax and short antennae. Matte shell, central elytra seam, two transparent folded flight wings under covers. Moonlit woodland, distinct from amber abdominal glow of firefly.

Celestial Folkcraft handmade needle-felt and embroidered miniatures, fine felt pile, translucent woven wing membranes with credible veins, smooth wool shells, restrained celestial ornament exactly as accepted COL-023; natural silhouettes and anatomically credible wing/leg attachment, six legs at thorax, not extra arms or decorative appendages. No audible insect wingbeats/ flutter, use quiet static view. No new asset identities, gameplay, numeric dimensions, rig or motion verification.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md` sections 3, 6 and 7
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/collection-lineup.layout.json`
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)
- `concept-art/scenes/CF-06A-the-material-language.png` (visually inspected SHA-256 `fac4039d6f71e1577a8d6ebaf7b19e51b69193f2185cc2d4934ace6791d36a06`)
- `concept-art/scenes/CF-05A-the-lantern-dock.png` (visually inspected SHA-256 `0e468d648989970fe631008c875f796afed1f9e9c849a1a96c7852ebf1c3f1d2`)

## Exact Studio arrangement

One single wide landscape plate with seven clearly labeled insect cards in two spacious rows (4 top, 3 next), each large three-quarter rest pose + smaller open-wing or locomotion/flight study. Seven subjects, exact ID/name order. For butterfly/moth/bee show two wing pairs where visible, dragonfly exactly four fully separated wings. For the three beetles show paired wing covers hinged at thorax and two membranous hindwings, avoid extra wings or feet; all bodies retain accepted intermediate proportions and motifs. Lower strip: 7 recognizable black silhouettes at illustrative relative size (dragonfly longest, tiny ladybird); small accepted resident comparing tiny insects in habitat; separate cropped day meadow (butterfly/bee) and dusk pond/lanternwood (moth/firefly, spring/summer night for firefly); four anatomy/material macros, six named swatches. Keep scene text simple and readable. No exact timings, numerical size, motion or clearance claims. Footer 'Concept art only • Illustrative scale'.

- **WLD-001 Butterfly** (generate; `lineup.lineup.member-1`): Peach four-lobed wings with butter inset petals, fine golden embroidery, brown felt body and clubbed antennae. At rest wings raised together; open wings show two forewings and two hindwings, six small thoracic legs. Meadow and flower contact.
- **WLD-002 Moth** (generate; `lineup.lineup.member-2`): Cream plush body, pale lavender soft triangular wings with stitched gold crescent and star, feathery golden antennae. Resting wings tented or spread softly; second view opens the two wing pairs. Lanternwood, dusk/night.
- **WLD-003 Bee** (generate; `lineup.lineup.member-3`): Honey and charcoal striped felt body, softly woolly thorax, small thin cream translucent veined wings in two pairs (forewings larger, hindwings may overlap), six legs, bent antennae. Rest on flower; gentle flight.
- **WLD-004 Firefly** (generate; `lineup.lineup.member-4`): Muted charcoal-brown wing covers with gold vine embroidery, sage head, six thoracic legs; tiny amber light only on rear ventral abdomen. Closed wing covers at rest; covers lifted for transparent flight wings. Compare dark/unlit vs lit abdomen in still-safe alternative.
- **WLD-011 Ladybird** (generate; `lineup.lineup.member-5`): Rose red domed elytra with dark spots, charcoal head, short antennae, six legs. Paired elytra split at midline and open above thin hindwings, foliage contact. No glow.
- **WLD-012 Dragonfly** (generate; `lineup.lineup.member-6`): Long slender teal abdomen with subtle gold segment seams, large blue-green compound eyes, four long individually attached clear textile wings, six legs at thorax. Rest with wings open, never fold wings into body; flight open; pond edge.
- **WLD-013 Moon-coloured beetle** (generate; `lineup.lineup.member-7`): Fictional pearl lavender shell with the accepted crescent and golden star speckles; six legs below thorax and short antennae. Matte shell, central elytra seam, two transparent folded flight wings under covers. Moonlit woodland, distinct from amber abdominal glow of firefly.
- **Relative silhouettes** (generate; `lineup.silhouettes.silhouettes`): Seven illustrative comparative silhouettes; no numerical dimensions.
- **At game distance** (generate; `lineup.distance.distance`): Quiet day and dusk/night habitat crops with only eligible insects.
- **With resident** (generate; `lineup.scale.with-resident`): Accepted character or hand and leaf/flower, insects very small.
- **Detail 1** (generate; `lineup.details.detail-1`): Butterfly and moth textile wing embroidery, clubbed versus feathered antennae.
- **Detail 2** (generate; `lineup.details.detail-2`): Bee honey-black felt and delicate doubled wing membrane at thorax.
- **Detail 3** (generate; `lineup.details.detail-3`): Ladybird and moon beetle shell seam with lifted elytra, membrane hindwings; firefly rear abdomen glow comparison.
- **Detail 4** (generate; `lineup.details.detail-4`): Dragonfly: four translucent veined wings, two pairs rooted at thorax and slim segmented abdomen.

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Canonical aesthetic anchor; illustrative |
| Apple rose | `#C96872` | Canonical aesthetic anchor; illustrative |
| Honey amber | `#E8BD77` | Canonical aesthetic anchor; illustrative |
| Pond teal | `#87BDBD` | Canonical aesthetic anchor; illustrative |
| Dusty lavender | `#A99BC9` | Canonical aesthetic anchor; illustrative |
| Mulberry ink | `#4A3F5C` | Canonical aesthetic anchor; illustrative |

## Image-generation brief

One single wide landscape plate with seven clearly labeled insect cards in two spacious rows (4 top, 3 next), each large three-quarter rest pose + smaller open-wing or locomotion/flight study. Seven subjects, exact ID/name order. For butterfly/moth/bee show two wing pairs where visible, dragonfly exactly four fully separated wings. For the three beetles show paired wing covers hinged at thorax and two membranous hindwings, avoid extra wings or feet; all bodies retain accepted intermediate proportions and motifs. Lower strip: 7 recognizable black silhouettes at illustrative relative size (dragonfly longest, tiny ladybird); small accepted resident comparing tiny insects in habitat; separate cropped day meadow (butterfly/bee) and dusk pond/lanternwood (moth/firefly, spring/summer night for firefly); four anatomy/material macros, six named swatches. Keep scene text simple and readable. No exact timings, numerical size, motion or clearance claims. Footer 'Concept art only • Illustrative scale'.

WLD-001 Butterfly: Peach four-lobed wings with butter inset petals, fine golden embroidery, brown felt body and clubbed antennae. At rest wings raised together; open wings show two forewings and two hindwings, six small thoracic legs. Meadow and flower contact.
WLD-002 Moth: Cream plush body, pale lavender soft triangular wings with stitched gold crescent and star, feathery golden antennae. Resting wings tented or spread softly; second view opens the two wing pairs. Lanternwood, dusk/night.
WLD-003 Bee: Honey and charcoal striped felt body, softly woolly thorax, small thin cream translucent veined wings in two pairs (forewings larger, hindwings may overlap), six legs, bent antennae. Rest on flower; gentle flight.
WLD-004 Firefly: Muted charcoal-brown wing covers with gold vine embroidery, sage head, six thoracic legs; tiny amber light only on rear ventral abdomen. Closed wing covers at rest; covers lifted for transparent flight wings. Compare dark/unlit vs lit abdomen in still-safe alternative.
WLD-011 Ladybird: Rose red domed elytra with dark spots, charcoal head, short antennae, six legs. Paired elytra split at midline and open above thin hindwings, foliage contact. No glow.
WLD-012 Dragonfly: Long slender teal abdomen with subtle gold segment seams, large blue-green compound eyes, four long individually attached clear textile wings, six legs at thorax. Rest with wings open, never fold wings into body; flight open; pond edge.
WLD-013 Moon-coloured beetle: Fictional pearl lavender shell with the accepted crescent and golden star speckles; six legs below thorax and short antennae. Matte shell, central elytra seam, two transparent folded flight wings under covers. Moonlit woodland, distinct from amber abdominal glow of firefly.

Celestial Folkcraft handmade needle-felt and embroidered miniatures, fine felt pile, translucent woven wing membranes with credible veins, smooth wool shells, restrained celestial ornament exactly as accepted COL-023; natural silhouettes and anatomically credible wing/leg attachment, six legs at thorax, not extra arms or decorative appendages. No audible insect wingbeats/ flutter, use quiet static view. No new asset identities, gameplay, numeric dimensions, rig or motion verification. Warm ivory parchment with readable dark labels, fine gold rules, handcrafted three-dimensional felt render; no photoreal insects, unnecessary wings, heavy shadows, or uncanny eyes.

## Open items

- Non-blocking: Focused individual anatomy/motion sheets, production rigging, measured scale, phone read, schedule and gameplay remain unverified.

## Accepted artwork and visual review

Founder accepted 2026-12-22 (Sentinel_08a95999c0548191be41ac8bcc15eec3). Momo and independent Selvedge opened exact PNG and four approved references; PASS for group comparison. All seven existing IDs match COL-023 colour, markings and felt texture. Rest and open-wing studies, paired elytra and membrane, relative silhouettes, habitat and resident scale, four macros and six swatches. Legs naturally occluded in some poses; firefly and moon beetle hero forward projection ambiguous (dorsal views show two antennae), resolve attachment and exact leg counts in individual anatomy sheets. No exact anatomy, rigging, motion, measurements, scheduling or runtime validation.

- File: `concept-art/environment/COL-040-overview-r01.png`
- SHA-256: `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`
- Bytes: 2896683
