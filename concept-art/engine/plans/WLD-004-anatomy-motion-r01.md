# WLD-004 — Firefly anatomy and motion r01

- Status: `art-approved` by founder (2026-12-22; Sentinel_2579547b77f08191ba49aab9cb1ea4f3).
- Assignment: WLD-004-anatomy-motion, required focus study, revision 1; no prior plan.
- Output: `concept-art/environment/WLD-004-anatomy-motion-r01.png`.
- Pinned source: `85ea80204ef116b42556c7d52a1ebffae1c57f0e`.

## Production specification

Exact WLD-004 Firefly from COL-040 and COL-023: tiny beetle-shaped handcrafted body; moss-sage round felt head, dark bead eyes, exactly two short brown curved knob-tipped antennae FROM THE HEAD (not mouth or thorax), cocoa thorax and segmented abdomen; two elongated dark mulberry/slate-purple felt elytra with fine honey-gold leaf sprig embroidery and warm amber stitched rim; two translucent cream membrane hindwings folded beneath elytra and exposed only in flight. Two elytra plus two hindwings, not four flight membranes. Six cocoa articulated legs rooted only in thorax, three pairs; no extra feelers/legs, no human facial features. Rounded honey-amber luminous terminal abdominal segment under shell, no separate lantern, no glow on head or wing covers. Preserve identity, paired stitched sprigs and silhouette across all poses.

Moss-sage matte felt head, suede/cocoa legs and thorax, dark mulberry felt shell with honey embroidered leaf sprigs and amber rim; sheer cream organza-like flight membrane gold veins; softly glowing amber terminal abdomen visible below/rear of shell, dim/unlit counterpart retains shape. Warm local glow only, restrained bloom, no flashing/high contrast. LM-02 dusk/natural foliage.

Very tiny (smaller than bee, moth and butterfly in COL-040), fingertip/flower and leaf scale only, tiny distant amber point at Wander, closer visual details; no game-distance or dimensional claims.

Intermittent dusk/night, spring and summer ONLY, damp clearings/pond. Rest on leaf or moss, six-foot contact, open elytra and unfold two membranes, takeoff, gentle drift, landing and fold wings. Quiet/no audible wingbeats; non-flashing steady dim glow or still resting equivalent; no required audio, encounter or progress gate.

Separate elytra hinges and membrane roots on thorax, wing clearance from abdomen and six legs, three pairs rooted on thorax; proposed unmeasured. Elytra open like two rigid fabric covers and never act as flight membranes; hindwings unfold below and tuck back. No exaggerated mechanical hinge.

### Sources
- `design/asset-register.json`
- `design/living-rhythm.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/wildlife-study.layout.json`
- `concept-art/environment/COL-040-overview-r01.png` (visually inspected SHA-256 `512ee5e1a1dec4672e4423d5f95392b854efc6c89c99a60dfc11bff05e42431d`)
- `concept-art/environment/COL-023-overview-r01.png` (visually inspected SHA-256 `5fa95185be95482829d9884724ad17bf777b42f8828720ab025147f3d8d225ec`)
- `concept-art/places/LM-02-lanternwood.png` (visually inspected SHA-256 `c37cdf1e21a32016db7d5aef6c3e9887894b7ad7db9e3bea7908b87fa43c71c7`)

## Exact Studio arrangement

One wide landscape plate combining two logical template zones. Header WLD-004 • Firefly Anatomy & Motion. Top row four matched front, three-quarter, true side with one eye, back (no face; rear abdominal light), tiny felt doll fingertip near leaf. Middle row dorsal open pair of purple embroidered elytra PLUS two cream hindwings, underside EXACTLY six legs three each side of thorax and exactly two head antennae, separate hinge and wing root sketch, closed resting on mossy leaf, tiny amber point in wide dusk clearing, quiet static alternative with no audible wingbeats and steady dim glow. Lower row five same-shape distinct poses: closed rest, covers open and membranes unfold, takeoff/drift, flight, landing and refold. Three contact/release/return close cues, two macros (embroidered elytra/stitched wing membrane, luminous amber abdomen off/on), six swatches. Warm cream gold ornaments, legible brown serif labels; footer 'Concept art only • Illustrative scale'. No numeric timings/dimensions, motion blur unnecessary, no validated rig or game behavior.

- **Front** (generate; `anatomy.turnaround.front`): Sage head, two bead eyes/two antennae, legs and closed cover seams.
- **Three-quarter** (generate; `anatomy.turnaround.three-quarter`): Same sage head, stitched dark mulberry covers, terminal amber abdomen.
- **Side** (generate; `anatomy.turnaround.side`): True one-eye lateral view, three near legs with far ones hidden, closed covers.
- **Back** (generate; `anatomy.turnaround.back`): No second face, paired elytra closed, amber tip below shell.
- **Relative scale** (generate; `anatomy.scale.with-resident`): Tiny firefly on leaf near a matte brown felt-doll fingertip, no real human skin.
- **Elytra and hindwings** (generate; `anatomy.clearance.wings`): Dorsal two open mulberry felt covers and exactly two cream membranous hindwings, separate roots.
- **Six legs** (generate; `anatomy.clearance.limbs`): Ventral 3 legs each side only thorax-rooted; two antennae from head.
- **Proposed joint separation** (generate; `anatomy.clearance.gaps`): Elytra hinge and membrane root separate, no numeric clearance.
- **Closed rest** (generate; `anatomy.rest.rest`): Feet contact leaf, elytra paired and membrane hidden.
- **Distance** (generate; `anatomy.read.distance`): Tiny warm dot in wide damp clearing near pond, not oversized.
- **Quiet static** (generate; `anatomy.read.static`): Rest with steady dim glow, no flashing or audible wingbeats.
- **Key pose 1** (generate; `motion.motion.pose-1`): Closed rest.
- **Key pose 2** (generate; `motion.motion.pose-2`): Covers open, two membranes unfold.
- **Key pose 3** (generate; `motion.motion.pose-3`): Gentle takeoff, feet release.
- **Key pose 4** (generate; `motion.motion.pose-4`): Flight with covers raised and two translucent hindwings.
- **Key pose 5** (generate; `motion.motion.pose-5`): Landing and refold.
- **Contact** (generate; `motion.contact.contact`): Foot rests on leaf.
- **Release** (generate; `motion.contact.start`): Foot lifts from surface.
- **Return** (generate; `motion.contact.stop`): Foot contacts leaf again.
- **Cover and wing materials** (generate; `motion.details.detail-1`): Gold foliate embroidery, amber rim, cream sheer membrane.
- **Amber terminal abdomen** (generate; `motion.details.detail-2`): Off/on comparison same shape and subtle warm glow.

## Palette

| Name | Hex | Source |
|---|---|---|
| Parchment cream | `#FFF3DF` | Illustrative anchor, match accepted art |
| Moss sage | `#91AA78` | Illustrative anchor, match accepted art |
| Mulberry ink | `#4A3F5C` | Illustrative anchor, match accepted art |
| Honey amber | `#E8BD77` | Illustrative anchor, match accepted art |
| Cocoa felt | `#583A29` | Illustrative anchor, match accepted art |
| Lantern gold | `#F2C057` | Illustrative anchor, match accepted art |

## Image-generation brief

One wide landscape plate combining two logical template zones. Header WLD-004 • Firefly Anatomy & Motion. Top row four matched front, three-quarter, true side with one eye, back (no face; rear abdominal light), tiny felt doll fingertip near leaf. Middle row dorsal open pair of purple embroidered elytra PLUS two cream hindwings, underside EXACTLY six legs three each side of thorax and exactly two head antennae, separate hinge and wing root sketch, closed resting on mossy leaf, tiny amber point in wide dusk clearing, quiet static alternative with no audible wingbeats and steady dim glow. Lower row five same-shape distinct poses: closed rest, covers open and membranes unfold, takeoff/drift, flight, landing and refold. Three contact/release/return close cues, two macros (embroidered elytra/stitched wing membrane, luminous amber abdomen off/on), six swatches. Warm cream gold ornaments, legible brown serif labels; footer 'Concept art only • Illustrative scale'. No numeric timings/dimensions, motion blur unnecessary, no validated rig or game behavior.

Exact WLD-004 Firefly from COL-040 and COL-023: tiny beetle-shaped handcrafted body; moss-sage round felt head, dark bead eyes, exactly two short brown curved knob-tipped antennae FROM THE HEAD (not mouth or thorax), cocoa thorax and segmented abdomen; two elongated dark mulberry/slate-purple felt elytra with fine honey-gold leaf sprig embroidery and warm amber stitched rim; two translucent cream membrane hindwings folded beneath elytra and exposed only in flight. Two elytra plus two hindwings, not four flight membranes. Six cocoa articulated legs rooted only in thorax, three pairs; no extra feelers/legs, no human facial features. Rounded honey-amber luminous terminal abdominal segment under shell, no separate lantern, no glow on head or wing covers. Preserve identity, paired stitched sprigs and silhouette across all poses.

Moss-sage matte felt head, suede/cocoa legs and thorax, dark mulberry felt shell with honey embroidered leaf sprigs and amber rim; sheer cream organza-like flight membrane gold veins; softly glowing amber terminal abdomen visible below/rear of shell, dim/unlit counterpart retains shape. Warm local glow only, restrained bloom, no flashing/high contrast. LM-02 dusk/natural foliage.

Very tiny (smaller than bee, moth and butterfly in COL-040), fingertip/flower and leaf scale only, tiny distant amber point at Wander, closer visual details; no game-distance or dimensional claims.

Intermittent dusk/night, spring and summer ONLY, damp clearings/pond. Rest on leaf or moss, six-foot contact, open elytra and unfold two membranes, takeoff, gentle drift, landing and fold wings. Quiet/no audible wingbeats; non-flashing steady dim glow or still resting equivalent; no required audio, encounter or progress gate.

Separate elytra hinges and membrane roots on thorax, wing clearance from abdomen and six legs, three pairs rooted on thorax; proposed unmeasured. Elytra open like two rigid fabric covers and never act as flight membranes; hindwings unfold below and tuck back. No exaggerated mechanical hinge.

Concept art only; no live model/rig authority.

## Open items

- Non-blocking: Actual geometry, wing and foot clearance, rigging, motion timing, accessibility, game-distance thresholds and gameplay require production validation.

## Accepted artwork and review

- Path: `concept-art/environment/WLD-004-anatomy-motion-r01.png`
- SHA-256: `4c3578a61ed90e283fc1eb238abbcd45f14eeec81a5c869600c4e815f4da4b5e`; 2484012 bytes.
- Founder accepted 2026-12-22 (Sentinel_2579547b77f08191ba49aab9cb1ea4f3). Momo and independent Selvedge visually inspected exact final PNG and three approved references; PASS. Sage felt head, bead eyes, two head antennae, paired mulberry-gold embroidered elytra, two translucent hindwings, six thoracic legs in ventral diagram, localized terminal amber glow. Corrected assembled dorsal, single eye in true side and neutral front. Four views, felt fingertip cue, quiet steady/static alternative, dusk distance dot, five poses, contact/release/return, two macros including off/on glow, six swatches and spring/summer dusk-night/no audible wingbeats footer. Nonblocking brighter examination lighting, flank/far wing occlusion, approximate root leaders and slightly rounder glow. No measured clearance, rig, motion timing, intensity, device/audio/gameplay validation.
