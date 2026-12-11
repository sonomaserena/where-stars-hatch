# COL-011 — Path kit | Collection overview r01

- Status: `approved` (2026-12-11). Founder approved the exact saved r01 on 2026-12-11 with “I approve ARC-001-blueprint-r01 and COL-011-overview-r01, including their associated structured briefs and panel guides.” Immutable approval target: 6f565e45531c0164184e9f5429a01305063683eb. Drafted by Claude Code in Batch Concept Planner pilot batch PB-20261211-01. Plan approval is not artwork acceptance, production validation or authorization to spend or transfer restricted references. Generation requires its separate instruction.
- Assignment: COL-011-overview, group sheet, required; collection COL-TER-01 Path kit; category terrain; Studio family surface-study@1. Four registered members, identities reserved: TER-001 Dirt path, TER-002 Stone path, TER-003 Stepping stones, TER-004 Sand. TER-005 Pond bank and TER-006 Snow edge belong to COL-012 and stay out of this sheet.
- Intended output: `COL-011-overview-r01.png` composite for review, from one two-page editable Studio project (page PNG/SVG and all-pages PDF as supported). Proposed destination: `concept-art/environment/COL-011-overview-r01.png`, then Asset Foundry 3D construction and validation. Actual files, hashes and review are recorded only on delivery.
- Previous revision: none. Checked `concept-art/engine/plans/` and the Studio library index at the source revision: no COL-011 or TER plan exists, and no other writer holds the collection.
- Structured brief: [COL-011-overview-r01.json](COL-011-overview-r01.json). Compiled by `concept-art/engine/brief.mjs` during batch validation; compilation proves the brief is well formed, nothing about the art.
- Panel guide: [COL-011-overview-r01.guide.json](COL-011-overview-r01.guide.json), checked against the real surface-study@1 sheet by the Studio's own guide checker.
- Source revision: `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`. All written sources and reference images below are read at this commit.

## Part 1 — Production specification

### 1. Sources and reference custody

Written sources, pinned to `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc`: `design/visual-spec.md` (seasons table and natural-objects list), `design/asset-register.json` (COL-TER-01 and its members), `concept-art/engine/coverage.json` (terrain: "Tiled top swatch, oblique patch, edge cross-section and transitions at phone scale; dry/wet/frosted states"), `concept-art/engine/README.md`, `concept-art/studio/templates/surface-study.layout.json`, `AGENTS.md`.

The register gives the four members no identity image. The terrain coverage index names LM-03 and CF-01 as the category's references. All four images below were inspected firsthand by Claude Code for this plan and are used as style and construction evidence, not as approved identities:

- `concept-art/places/LM-03-paths-rests-and-waymarks.png` (SHA-256 `f2029f4c92567e1801a4f508474775656dc510b52d6ebdcd9606b1a08a4b408e`). Seen: round, slightly domed stepping stones in a pale rose-grey mottled stone, ringed by grass tufts; an "earth path edge" of packed warm earth with grass and small white flowers along its sides; mossy path-edge stones in three sizes; a path composition of stepping stones winding uphill between edge stones; spring, summer, autumn and winter versions of a rest clearing, the winter one with snow lying on ground and path; a moss-stone swatch and an environment palette.
- `concept-art/scenes/CF-01-orchard-approach.png` (SHA-256 `d09b27959edd614c9c54fce00cb5c23b1772dbd12f6e04ba8c2232d5eb30b321`). Seen: flat oval stepping stones of varied size set into short grass, curving over the small planet's surface toward the cottage, autumn leaves lying on the grass, a player doll and an axolotl walking the path.
- `concept-art/scenes/CF-03-the-cottage-at-twilight.png` (SHA-256 `91111f2e6848aac1fefd2ca7e2f80aee0fab547af8cccd9628495c2d22dc821e`). Seen: the same stepping-stone language leading to the cottage steps at twilight.
- `concept-art/places/LM-04-building-kit.png` (SHA-256 `9e8ddae871d8ee4631b848e3455939beae4c1d2b67fdf89abd8ba478e23aece4`). Seen: the neutral-lit fieldstone swatch shared with the cottage plinth.

Seen in none of them: a continuous paved stone path, or sand. Both are proposed designs within the established stone and earth language.

### 2. Identity and members

The kit should read as the walkable ground of a handmade miniature garden: soft, matte and tactile, with rounded edges and quiet relief, never gritty photographic macro. Members always appear in this order, at the same scale:

| Member | Established or proposed | Direction |
| --- | --- | --- |
| TER-001 Dirt path | Established by LM-03's earth path edge | Packed warm earth, softly tamped, a faint footworn centre, fine embedded pebbles; its edges meet grass in tufts |
| TER-002 Stone path | Proposed | Fitted irregular flagstones in the same mottled rose-grey fieldstone, narrow joints filled with moss and earth, edges softly rounded |
| TER-003 Stepping stones | Established by LM-03, CF-01 and CF-03 | Separate round-to-oval flat stones, slightly domed, softly rounded rims, varied sizes, each set in grass with tufts around it |
| TER-004 Sand | Proposed | Fine warm pale sand with gentle shallow ripples and a few tiny pebble flecks; soft and matte, no sparkle |

The paths carry the garden's routes on a 7 m globe, so they must read at Wander distance and simplify cleanly at Little Universe distance.

### 3. Exact Studio arrangement — surface-study@1

Two pages, all sections used, counts: states 3, materials 5, transitions 4. Every multi-member panel shows the four members as a 2 × 2 grid in the order above, at identical relative scale and orientation, with clear separation between cells.

**Page 1 — Repeat, light and maps**

- FLAT REPEAT (sets the look): four square tiles seen straight down, each a seamless repeat. Stepping stones appear as several stones in a grass tile, so the gaps read; sand shows its ripple direction.
- CURVED OR OBLIQUE: the same four surfaces as patches laid over a gently curved ground in three-quarter view, as they lie over the planet's curve.
- EDGE OR CROSS-SECTION: four matched cutaway illustrations: packed earth with pebbles over soil; flagstone over a bedding layer with moss in a joint; a stepping stone bedded into soil with grass at its rim; sand over soil. Illustrative, with no thickness claims.
- RULER: the common tile width W, marked 0, 0.25, 0.5, 0.75 and 1. Relative only.
- RAKING LIGHT and NEUTRAL LIGHT: the same 2 × 2 grid twice, camera and sizes identical; only the light changes. Raking shows relief; neutral checks true hue.
- STATES (3): the same 2 × 2 grid as DRY (ordinary daylight), WET (just after rain: darker earth and stone, small puddles in the dirt path's hollows, sand darker and firmer, soft highlights rather than gloss) and FROSTED (a thin frost and light dusting in the hollows and joints, lavender shadows, every surface still clearly identifiable). Full snow cover belongs to COL-012's snow edge.
- MAP BREAKDOWN: BASE COLOUR, NORMAL, ORM, EMISSIVE and TINT MASK, each showing the four members in the same 2 × 2 order. ORM: high roughness throughout, no metal; wetness lowers roughness rather than adding a map. EMISSIVE: none. TINT MASK: separate channels for moss in the joints, embedded pebbles, and a shared wet/frost overlay. These are concept targets, not exported textures.
- VALUES: five swatches, §5.

**Page 2 — Transitions at phone scale**

- TRANSITIONS (4), tall detail studies: (1) the dirt path's edge giving way to grass tufts and small flowers, as in LM-03; (2) the stone path meeting the dirt path, flagstones ending in a ragged edge into packed earth; (3) stepping stones set into grass, with real grass between the stones; (4) sand meeting the dirt path, the boundary soft and slightly mixed.
- PHONE READ: a short stretch of garden on the planet's curve at Wander phone distance. A dirt path with a branch of stepping stones, a short section of stone path and a sand patch, with one player doll and one fox hatchling for scale. A value-only Little Universe inset shows the routes still reading as lighter ribbons once texture disappears.
- PRODUCTION NOTES: the paragraph in §6.

### 4. Scale

The ruler uses the common tile width W. Against characters, the player doll is height H = 1.00; LM-03's strip puts a hatchling at 0.60 H. Proposed starting values, to be measured in the world blockout: dirt and stone paths about 1.2 H wide, so two dolls can walk side by side; stepping stones 0.35–0.5 H across, spaced at an easy doll stride; pebbles and flagstone joints small enough to stay texture at Wander distance. No millimetres are claimed.

### 5. Palette and materials

| Swatch | Value | Source |
| --- | --- | --- |
| Packed earth | `#DA9D7D` | LM-03 earth path, sampled median |
| Rosy stone | `#D29E88` | CF-01 daylight stepping stone, sampled median |
| Fieldstone shade | `#A07D77` | LM-04 stone swatch, sampled median |
| Moss | `#8E8848` | LM-03 environment palette, sampled |
| Pale sand | `#F6DABE` | LM-03 palette cream; proposed for sand, no sand reference exists |

Sampled values were read with a median over a small box and carry each sheet's warm light. They are concept values, to be confirmed against the NEUTRAL LIGHT panel. All surfaces are matte, nonmetallic and do not glow.

### 6. Negative space, construction and production notes

The path surfaces are physical, walkable assets, so the protocol applies:

- Intended gaps: the grass between stepping stones is real ground between separate stone meshes, never a painted texture. Flagstone joints are shallow modelled or normal-mapped grooves.
- Edges: path edges meet the ground flush, with no lip to catch a doll's or companion's feet. Stepping-stone rims rise only slightly above the grass.
- Articulation: not applicable. These are static surfaces with no moving parts or attachment points. Seasonal and wet states change material values and overlays, not geometry, except frost settling in hollows.
- Routes: wet and frosted states never block or hide a route. Snow cover and its edge are COL-012's.

Production notes for the sheet: "Real geometry for stepping stones, flagstone edges and path borders; maps for pebbles, grain and fine relief. Shared mottled stone with the cottage plinth. Wet lowers roughness; frost is an overlay. No emissive ground. Relative scale only; verify tiling, mips and phone rendering later."

### 7. Permitted variation

Within approval: stone shapes and sizes, pebble density, ripple pattern, joint width and the exact hues within the swatches may be refined, keeping the four members distinct, the order and scale constant, and the stepping stones as separate pieces. A new member, a changed state list or a different transition requires a new revision.

### 8. Review criteria

- All four members visible and distinguishable in every multi-member panel, always in the same order and scale.
- Stepping stones read as separate stones with grass between, not a pattern on grass. The stone path reads as continuous paving, unmistakably different from the stepping stones.
- Dirt and sand differ by grain and value, not hue alone.
- Raking and neutral panels match exactly apart from light. Wet and frosted states keep every member identifiable.
- Transitions are believable and leave no seams or lips. The phone read keeps routes legible, and the Little Universe inset shows them as clean lighter ribbons.
- Generated pictures carry no text or numbers. Captions come from the Studio.

## Proposed creative choices

- Stone path as fitted irregular flagstones with moss joints, in the stepping stones' fieldstone.
- Sand as fine warm pale sand with gentle ripples and a few pebble flecks.
- Members shown as a 2 × 2 grid in register order.
- States DRY, WET and FROSTED, with frost as a light dusting and full snow left to COL-012.
- Four transitions: dirt to grass, stone to dirt, stepping stones in grass, sand to dirt.
- Phone read on the planet's curve with a player doll and a fox hatchling.
- Proposed widths and stone sizes in §4.
- Five swatches with the values in §5, the sand value proposed without a reference.
- Tint mask channels for moss, pebbles and a shared wet/frost overlay.

## Open items

- Non-blocking: no identity reference exists for TER-002 Stone path or TER-004 Sand. Both are proposed designs; the founder's approval of this plan is their first approval.
- Non-blocking: path widths and stone sizes are proposed until the world blockout measures them on the 7 m globe.
- Non-blocking: where sand appears in the garden is not specified. The sheet shows it as a material and a transition only.

## Image-generation brief

Generated panels only; the Studio supplies captions and the ruler.

Create original surface-study illustrations for Where Stars Hatch in the Celestial Folkcraft style: the walkable ground of a handmade miniature garden. Soft, matte, tactile surfaces with rounded edges and quiet relief, like a dollmaker's diorama; no photorealism, no gritty macro detail, no sparkle, no glossy wet plastic. Plain warm parchment background (#FFF3DF). No text, labels or numbers in the picture.

Four ground surfaces, always as a 2 × 2 grid in this order and at the same scale: top-left, a DIRT PATH of packed warm earth (#DA9D7D) with a softly tamped surface, faint worn centre and fine embedded pebbles; top-right, a STONE PATH of fitted irregular flagstones in mottled rose-grey fieldstone (#D29E88, shaded #A07D77) with narrow moss-green joints (#8E8848); bottom-left, STEPPING STONES: separate round-to-oval flat stones, slightly domed with softly rounded rims, in the same fieldstone, each set into short grass with small tufts around it; bottom-right, SAND: fine warm pale sand (#F6DABE) with gentle shallow ripples and a few tiny pebbles.

Panels: (1) FLAT REPEAT — the four as square tiles seen straight down, each a seamless repeat; this sets the look. (2) CURVED — the same four as patches over a gently curved ground in three-quarter view. (3) EDGE — four matched cutaways: earth over soil, flagstone on bedding with moss in a joint, a stepping stone bedded in soil with grass at its rim, sand over soil. (4–5) The same flat grid under low raking light from the upper left, then under soft even light. (6–8) The same grid DRY in daylight, WET just after rain (darker, small puddles in the dirt's hollows, soft highlights) and FROSTED (thin frost in hollows and joints, lavender shadows). (9–12) Illustrative map diagrams of the grid: flat unlit colour, blue-violet normal relief, grey roughness, and a flat grey tint mask. (13–16) Tall detail studies: the dirt path's edge into grass tufts with small white flowers; the stone path ending in packed earth; stepping stones in grass with grass between them; sand meeting the dirt path. (17) PHONE READ — a short stretch of garden on a small planet's curve, seen from a phone's play distance: a dirt path, a branch of stepping stones, a little stone path and a sand patch, one small felt player doll and one small felt fox hatchling for scale.

## Handoff

- Saved together: `concept-art/engine/plans/COL-011-overview-r01.md`, `COL-011-overview-r01.json`, `COL-011-overview-r01.guide.json`, in batch PB-20261211-01. The commit is recorded by the batch's remote verification, not here.
- Approval boundary: awaiting founder approval of this exact revision. Approval would cover the plan and its guide only. Generation needs the founder's separate instruction; construction, spending and deployment are not authorized.
- Next action: founder review. If approved, build the Studio sheet from the guide and generate the panels; COL-012 (pond bank and snow edge) should then match this kit's stone, earth and frost language.
