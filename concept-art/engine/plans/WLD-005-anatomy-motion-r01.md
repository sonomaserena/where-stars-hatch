# WLD-005 — Frog anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_1b7d00d3221881918c369d4df63663c6).
- Assignment: WLD-005-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-005-anatomy-motion-r01.png`.
- Pinned source: `fe5f685431e306d315f515d33aec7d7256c168d5`.

## Production specification

Exact WLD-005 frog from COL-023: a squat, rounded handcrafted olive-moss green felt frog, large slightly protruding dark bead eyes in amber-gold rims (two eyes on top-front of head, never on stalks), subtle raised yellow-ochre oval spots scattered across shoulders and back, broad short head with simple natural mouth line, pale cream plush throat and belly, two tiny nostrils, four limbs only: short forelegs with four rounded digits each, powerful folded hindlegs with five rounded subtly webbed toes each. No tail, no wings, no anthropomorphic hands, no clothing, no magical glow. Same silhouette, spots, eye placement and proportions across all views. Crouched at pond edge, small and gentle.

Moss sage and olive felt body with ochre stitched/appliqued raised spots; cream fine plush belly, pale gold eye rims, dark brown bead eyes, soft amber toes. Matte felt and wool; damp scene only suggests gentle water beads, never slimy skin/plastic. CF-05A dock pond and COL-038 lily pads/reeds are contextual reference.

Illustrative small amphibian larger than snail/insects, smaller than bird/mammal and resident. A frog fits comfortably on a lily pad or pond rock, beside a felt resident boot, not a giant pet. Wander distance a tiny green shape at bank with subtle ripple; Look Closer readable; no measured thresholds.

Dusk/night and rain, sometimes day in warmer seasons or suitable weather, intermittent; retain existing dock clue and encounter. Quiet crouch, gentle short hop, land and settle, optional intermittent soft croak (not constant, no mandatory audio), still visual equivalent and no forced motion. No harmful interaction and no new encounter mechanics.

Proposed leg fold and extension: compact forelegs are distinct from thick powerful hind thighs, knees and long folded ankles; four toes on front feet and five webbed rear toes. No duplicated limbs, no knees bending backward incorrectly; belly, feet and rock contact, toe clearances and waterline illustrative, no measured rig geometry.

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

Single 3:2 wide landscape plate combining anatomy and motion zones. Header WLD-005 • Frog Anatomy & Motion. Top row four matched neutral rest views front, three-quarter, true side, rear, plus small frog on rock beside felt resident boot or lily pad. Middle row folded vs extended hindleg study (two distinct poses), forefoot four rounded digits and hindfoot five shallow webbed digits shown clearly in separated inset, proposed belly/leg clearance at crouch, dry resting on moss rock, wide nighttime dock pond scene tiny frog at bank, static quiet alternative near damp reeds. Lower row five sequential same frog poses: crouch, compress, push off, short hop extended hind legs, land front feet then hindlegs fold. Contact/release/return mini close-ups with natural toe contact. Two macro material studies moss felt/yellow spots and cream belly plus eye rim; six color swatches. One subtle croak/quiet visual cue, no mandatory audio. Text: 'Warmer seasons • Dusk/night & rain; sometimes day • Quiet/static option'. Footer 'Concept art only • Illustrative scale'. No invented timing or dimensions.

- **Front** (generate; `anatomy.turnaround.front`): Round moss felt frog crouch, two bead eyes, cream throat, four visible limbs.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same silhouette and back spots, fold of hind legs.
- **Side** (generate; `anatomy.turnaround.side`): True lateral one near eye; foreleg, folded hindleg, natural far-side occlusion.
- **Back** (generate; `anatomy.turnaround.back`): Back spots and folded rear thighs, no rear face.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Small frog on rock beside matte felt resident boot, lily pad nearby.
- **Fold and extension** (generate; `anatomy.clearance.wings`): Amphibian alternative: two natural hindleg fold and extension poses, no wings.
- **Feet and digits** (generate; `anatomy.clearance.limbs`): Clearly separated forefoot four rounded digits; hindfoot five shallow webbed digits.
- **Proposed joint separation** (generate; `anatomy.clearance.gaps`): Schematic belly-to-ground and limb overlap, not measured.
- **Rest** (generate; `anatomy.rest.rest`): Crouched frog on mossy rock, four limbs naturally supported.
- **Distance** (generate; `anatomy.read.distance`): Small frog near bank in wide dusk pond dock context.
- **Quiet static** (generate; `anatomy.read.static`): Still crouch with optional subtle visual ripple cue.
- **Key pose 1** (generate; `motion.motion.pose-1`): Resting crouch.
- **Key pose 2** (generate; `motion.motion.pose-2`): Compress thighs and lower body before hop.
- **Key pose 3** (generate; `motion.motion.pose-3`): Push off both hind feet; forefeet lift.
- **Key pose 4** (generate; `motion.motion.pose-4`): Short gentle hop, hindlegs extended back.
- **Key pose 5** (generate; `motion.motion.pose-5`): Forefeet touch first, rear feet return and fold.
- **Contact** (generate; `motion.contact.contact`): Rounded toes naturally grounded on damp rock.
- **Release** (generate; `motion.contact.start`): Rear toes release from rock at end of push.
- **Return** (generate; `motion.contact.stop`): Forefoot landing contact followed by hindleg fold.
- **Moss felt and spots** (generate; `motion.details.detail-1`): Olive wool with raised yellow-ochre spots.
- **Cream belly and bead eye** (generate; `motion.details.detail-2`): Cream fine plush, amber rim dark bead eye.

## Palette

| Name | Hex | Source |
|---|---|---|
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |
| Olive felt | `#7C824D` | Illustrative anchor, match accepted art |
| Ochre spots | `#D8B259` | Illustrative anchor, match accepted art |
| Cream wool | `#FFF3DF` | Illustrative anchor, match accepted art |
| Dark bead | `#3E302A` | Illustrative anchor, match accepted art |
| Pond teal | `#87BDBD` | Illustrative anchor, match accepted art |

## Image-generation brief

Single 3:2 wide landscape plate combining anatomy and motion zones. Header WLD-005 • Frog Anatomy & Motion. Top row four matched neutral rest views front, three-quarter, true side, rear, plus small frog on rock beside felt resident boot or lily pad. Middle row folded vs extended hindleg study (two distinct poses), forefoot four rounded digits and hindfoot five shallow webbed digits shown clearly in separated inset, proposed belly/leg clearance at crouch, dry resting on moss rock, wide nighttime dock pond scene tiny frog at bank, static quiet alternative near damp reeds. Lower row five sequential same frog poses: crouch, compress, push off, short hop extended hind legs, land front feet then hindlegs fold. Contact/release/return mini close-ups with natural toe contact. Two macro material studies moss felt/yellow spots and cream belly plus eye rim; six color swatches. One subtle croak/quiet visual cue, no mandatory audio. Text: 'Warmer seasons • Dusk/night & rain; sometimes day • Quiet/static option'. Footer 'Concept art only • Illustrative scale'. No invented timing or dimensions.

Exact WLD-005 frog from COL-023: a squat, rounded handcrafted olive-moss green felt frog, large slightly protruding dark bead eyes in amber-gold rims (two eyes on top-front of head, never on stalks), subtle raised yellow-ochre oval spots scattered across shoulders and back, broad short head with simple natural mouth line, pale cream plush throat and belly, two tiny nostrils, four limbs only: short forelegs with four rounded digits each, powerful folded hindlegs with five rounded subtly webbed toes each. No tail, no wings, no anthropomorphic hands, no clothing, no magical glow. Same silhouette, spots, eye placement and proportions across all views. Crouched at pond edge, small and gentle.

Moss sage and olive felt body with ochre stitched/appliqued raised spots; cream fine plush belly, pale gold eye rims, dark brown bead eyes, soft amber toes. Matte felt and wool; damp scene only suggests gentle water beads, never slimy skin/plastic. CF-05A dock pond and COL-038 lily pads/reeds are contextual reference.

Illustrative small amphibian larger than snail/insects, smaller than bird/mammal and resident. A frog fits comfortably on a lily pad or pond rock, beside a felt resident boot, not a giant pet. Wander distance a tiny green shape at bank with subtle ripple; Look Closer readable; no measured thresholds.

Dusk/night and rain, sometimes day in warmer seasons or suitable weather, intermittent; retain existing dock clue and encounter. Quiet crouch, gentle short hop, land and settle, optional intermittent soft croak (not constant, no mandatory audio), still visual equivalent and no forced motion. No harmful interaction and no new encounter mechanics.

Proposed leg fold and extension: compact forelegs are distinct from thick powerful hind thighs, knees and long folded ankles; four toes on front feet and five webbed rear toes. No duplicated limbs, no knees bending backward incorrectly; belly, feet and rock contact, toe clearances and waterline illustrative, no measured rig geometry.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, limb and toe clearance, rigging, motion timing, accessibility, game-distance thresholds and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-005-anatomy-motion-r01.png`
- SHA-256: `e639ee4fe6752b0f169eb0e21b225c47c77a9260a99aaa70f8b4040ddb4b58d4`; 2570465 bytes.
- Founder accepted 2026-12-22 (Sentinel_1b7d00d3221881918c369d4df63663c6). Momo and independent Selvedge visually inspected exact final PNG and three approved references; PASS. Olive moss felt, raised ochre spots, cream throat/belly, amber-rim dark bead eyes, four limbs/no tail. Corrected forefoot to exactly four distinct tips, hindfoot five shallow-webbed tips, reduced distance frog and clarified little frog label. Four views, fold/extension, illustrative belly clearance, scale, small dock-bank frog, quiet static, five short-hop poses, contact/release/return, three material macros, six swatches, optional croak/visual cue. Nonblocking pose-specific occlusion and simplified airborne toes; isolated digit diagram governs; belly arrow unmeasured, dock evocative. No rig, mesh, actual clearance, timing, game-distance, gameplay/audio or accessibility validation.
