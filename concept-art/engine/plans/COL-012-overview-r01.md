# COL-012 — Bank and snow transitions | Collection overview r01

- Status: `awaiting-approval` (2026-12-11). Draft from Studio request SR-20261211-a3922022; exact saved revision requires founder review after repository import and verification. No generation, spending, deployment, artwork acceptance or production validation is authorized.
- Assignment: COL-012-overview, group sheet, required; category terrain; Studio family surface-study@1. Collection COL-TER-02.
- Intended output: `COL-012-overview-r01.png` composite, with two editable Studio pages and page exports; proposed destination `concept-art/environment/COL-012-overview-r01.png`; Asset Foundry handoff after artistic acceptance. Actual output and custody recorded only on delivery.
- Previous revision: none recorded in the pinned request's relatedPlans and approvedPlan fields; disposition new plan eligible. Confirm live custody and active ownership on import; no independent exhaustive history search claimed.
- Structured brief: [COL-012-overview-r01.json](COL-012-overview-r01.json).
- Panel guide: [COL-012-overview-r01.guide.json](COL-012-overview-r01.guide.json).
- Source revision: `ffc0f30b89a64cf6209637960160de4097ebee5f`. Source snapshot supplied in Studio request; relevant written context retrieved at this revision. No later commit is asserted.

## Production specification

### 1. Sources and reference custody

Portable draft authored from the Studio request pinned to ffc0f30b89a64cf6209637960160de4097ebee5f. Canonical text and prior approved planning descriptions read; no reference image pixels inspected in this session. Image sources listed below are registered contextual references, not accepted member identities. Compiler and actual Studio validator not executed here; import must validate. No generation or approval.

Source paths (pinned to `ffc0f30b89a64cf6209637960160de4097ebee5f`):
- `design/asset-register.json`
- `design/asset-register.md`
- `design/visual-spec.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/manifest.tsv`
- `AGENTS.md`
- `concept-art/engine/plans/COL-011-overview-r01.md`
- `concept-art/studio/templates/surface-study.layout.json`

Registered visual context (manifest-backed paths; not inspected firsthand here):
- `concept-art/places/LM-03-paths-rests-and-waymarks.png` — Path edge and ground transition style described in approved COL-011. Optional style/context reference; attach when available, not proof of the reserved members' accepted identity.
- `concept-art/scenes/CF-01-orchard-approach.png` — Garden ground and world-scale context. Optional style/context reference; attach when available, not proof of the reserved members' accepted identity.

### 2. Identity, function and scope

TER-005 Pond bank and TER-006 Snow edge, two reserved terrain kit components. Proposed bank: softly irregular, low mossy/grass lip over warm earth with scattered small rounded fieldstones, gentle slope into shallow water. Proposed snow edge: soft felt-like snow layer that tapers into visible grass/earth with a gently scalloped edge. Both connect seamlessly to existing garden terrain, not new landmarks.

COL-011 owns dirt, stone, stepping stones and sand. COL-012 shows only pond bank and snow edge, with existing terrain as transition context. No seasonal implementation or placement change.

### 3. Scale and material language

Relative tile width W for both examples; identical framing in comparisons. Align edge lengths and height datums for repeat. No final width, depth, slope or collision measurement until world blockout.

Matte packed earth, short tactile moss/grass, mottled fieldstone, quiet blue-green water boundary and soft off-white snow. Inherit the earth, moss and stone language from approved COL-011, use restrained low-frequency details. Water is a separate surface, snow a removable weather layer.

Proposed concept palette (illustrative values, not measured production maps):

| Swatch | Hex | Source |
| --- | --- | --- |
| Packed earth | `#DA9D7D` | COL-011 proposed concept anchor |
| Moss | `#8E8848` | COL-011 proposed concept anchor |
| Fieldstone | `#D29E88` | COL-011 proposed concept anchor |
| Water | `#8EADB0` | new proposed concept value |
| Snow | `#F7F0E1` | new proposed concept value |

### 4. Exact Studio arrangement

Use surface-study@1 with counts states=3, materials=5, transitions=4. Both pages retained; no optional sections hidden. Each picture panel below is required for this plan. Generated pictures are individual, no composite plate splitting assumed. The Studio supplies captions and crop geometry. Supplied diagrams are separately drafted vector/technical work; no supplied artwork exists yet. Drawn panels use Studio-native ruler/none. No artwork is requested by this planning draft.

Consistency: Always TER-005 left, TER-006 right for paired studies; same width W, camera within comparison groups, fixed material identity and layer order. No unrelated kit members except path/grass transition context. Matte handcrafted miniature materials; soft parchment ground.

1. **TILED TOP SWATCH** (`surface.repeat.flat`; generate): Two equal terrain patches from directly overhead, left pond bank with a gently irregular grass-earth-shallow water boundary and right snow edge with a soft shallow white drift fading into exposed grass-earth; equal tile width W, no perspective. Purpose: Establish both reserved transition designs and repeat direction. Caption detail: TER-005 left · TER-006 right.
2. **OBLIQUE PATCH** (`surface.repeat.curved`; generate): Same two patches seen in low three-quarter, gentle globe-compatible curvature, bank slopes toward shallow water; snow tapers into grass with no raised wall. Purpose: Show silhouette and actual surface relief. Match `surface.repeat.flat`. Caption detail: Matched terrain patches.
3. **EDGE CROSS-SECTION** (`surface.repeat.edge`; generate): Two illustrated cutaway strips, bank with soil bed, grass lip and separate water plane; snow edge with shallow separate snow overlay tapering to earth; no measured thickness. Purpose: Show separable layers and intended contact boundaries. Match `surface.repeat.flat`. Caption detail: Illustrative · unmeasured.
4. **RELATIVE TILE WIDTH** (`surface.scale.ruler`; drawn): Common tile width W, schematic only. Purpose: Make relative size explicit. Caption detail: 0 to 1 W.
5. **RAKING LIGHT** (`surface.light.raking`; generate): Same patches, grazing side light revealing moss, soil, taper and snow relief. Purpose: Reveal coarse relief without noisy microdetail. Match `surface.repeat.flat`.
6. **NEUTRAL LIGHT** (`surface.light.neutral`; generate): Same patches, evenly diffuse neutral light, no cast color. Purpose: Compare base material appearance. Match `surface.repeat.flat`.
7. **DRY** (`surface.states.state-1`; generate): Same two patches in fixed left-right order. Bank earth matte with calm water remaining; snow edge intact powder with exposed dry earth. Purpose: Isolate environmental surface condition. Match `surface.repeat.flat`.
8. **WET** (`surface.states.state-2`; generate): Same two patches in fixed left-right order. Bank dampened earth and subtle darker wet shoreline; snow edge compact damp snow with melt darkening, no glossy plastic. Purpose: Isolate environmental surface condition. Match `surface.repeat.flat`.
9. **FROSTED** (`surface.states.state-3`; generate): Same two patches in fixed left-right order. Fine restrained frost on bank lip, no assertion that pond freezes; snow edge soft powder and pale frost on exposed grass. Purpose: Isolate environmental surface condition. Match `surface.repeat.flat`.
10. **BASE COLOUR** (`surface.maps.base`; supplied): Unlit base colour schematic of both patches, separate vegetation, soil, water and snow regions, no cast shadow. Purpose: Describe the intended material-channel separation.
11. **NORMAL** (`surface.maps.normal`; supplied): Blue-violet normal-map-style illustrative schematic, bank lip and snow relief only; not a usable exported texture. Purpose: Describe the intended material-channel separation.
12. **ORM** (`surface.maps.orm`; supplied): Illustrative channel diagram separating high-roughness grass/soil/snow and smoother damp edge; no metal. Actual packing deferred. Purpose: Describe the intended material-channel separation.
13. **TINT MASK** (`surface.maps.tint`; supplied): Illustrative flat masks for grass/soil, water boundary and snow/wet overlays, distinct greys, no baked chart colors. Purpose: Describe the intended material-channel separation.
14. **EMISSIVE** (`surface.maps.emissive`; drawn): None. Purpose: No emissive terrain.
15. **BANK TO GRASS** (`transitions.transitions.transition-1`; generate): Tall crop showing grass and exposed earth meeting the pond bank, irregular taper, no hard seam. Purpose: Show transition behavior and edge readability at phone scale. Match `surface.repeat.flat`.
16. **BANK TO WATER** (`transitions.transitions.transition-2`; generate): Tall crop showing soil lip, small rounded stones and shallow water meeting with no floating edge or impassable raised lip. Purpose: Show transition behavior and edge readability at phone scale. Match `surface.repeat.flat`.
17. **SNOW TO GRASS** (`transitions.transitions.transition-3`; generate): Tall crop showing shallow snow thinning into visible grass without hard wall or repeated jagged seams. Purpose: Show transition behavior and edge readability at phone scale. Match `surface.repeat.flat`.
18. **SNOW TO PATH** (`transitions.transitions.transition-4`; generate): Tall crop showing snow taper meeting warm packed earth from COL-011; keep path route readable. Purpose: Show transition behavior and edge readability at phone scale. Match `surface.repeat.flat`.
19. **PHONE-SCALE READ** (`transitions.phone.phone`; generate): One small garden scene with pond bank on one side and a separate snow-to-path transition inset on the other, same camera scale, no device UI; both borders readable when downsampled. Purpose: Check distinct terrain transitions in a compact world view. Match `surface.repeat.flat`.

### 5. States and variation

Dry, wet and frosted states of both members; pond water remains visible in dry and wet study. Do not imply permanent snow or a frozen pond. Frost is a surface overlay, wetness alters roughness; avoid opaque sparkle.

Vary irregular edge pattern, small stones and snow coverage within same relative width and material identity; do not add new assets, change pond boundaries or create hazardous walkable routes.

### 6. Negative space and articulation

Negative space: preserve open water and grass-to-water slope; separate stone/soil/grass edges, water mesh, removable snow and wet/frost layers. No moving rigid parts; water animation may be independent, no emissive terrain. Verify walkable approach, nonwalkable water boundary, tiling seams, no floating layers, snow/route collision and globe curvature later.

### 7. Review criteria

- Confirm each registered member is present exactly as scoped; consistent identity, material and relative scale across all related panels.
- Check silhouette, construction boundaries, intended openings or contact edges, and legibility at Wander, Look Closer and Little Universe distances.
- Compare available context references before accepting art. Verify that supplied technical diagrams match the approved artwork; provisional sizes remain provisional.
- Map/render and collision/geometry behavior must be measured during separately authorized Asset Foundry work; illustrative art is not validation.
- All required captions live in Studio; no labels in generated imagery, no missing required panels, no invented measured dimensions.

## Proposed creative choices

- Soft grass/earth bank lip with a few fieldstones; shallow water independent.
- Tapered off-white felt-like snow edge with no raised barrier.
- Five concept swatches, reusing COL-011 earth/moss/stone anchors; water and snow colors proposed.
- Both pages, five supplied/drawn map/ruler treatments and individual illustrative panels.

## Open items

- Non-blocking for concept drafting: LM-03 and CF-01 images are registered context but were not inspected firsthand in this session. Compare them before artistic acceptance; no reserved member identity image is listed.
- Non-blocking for concept drafting: Actual seam geometry, wetness parameters, snow depth and globe fit remain unmeasured; validate during Asset Foundry work.
- Non-blocking for concept drafting: Location-specific bank and snow placement not specified; depict kit components only.

## Image-generation brief

Create a pair of handcrafted terrain transition studies in Celestial Folkcraft style: short mossy fibres, warm packed earth, subdued fieldstones, calm blue-green water and soft matte felt-like snow. Use consistent miniature scale and warm parchment background. The reference pair sets shape and material; subsequent views preserve them.

Always TER-005 left, TER-006 right for paired studies; same width W, camera within comparison groups, fixed material identity and layer order. No unrelated kit members except path/grass transition context. Matte handcrafted miniature materials; soft parchment ground.

- TILED TOP SWATCH: Two equal terrain patches from directly overhead, left pond bank with a gently irregular grass-earth-shallow water boundary and right snow edge with a soft shallow white drift fading into exposed grass-earth; equal tile width W, no perspective.
- OBLIQUE PATCH: Same two patches seen in low three-quarter, gentle globe-compatible curvature, bank slopes toward shallow water; snow tapers into grass with no raised wall.
- EDGE CROSS-SECTION: Two illustrated cutaway strips, bank with soil bed, grass lip and separate water plane; snow edge with shallow separate snow overlay tapering to earth; no measured thickness.
- RAKING LIGHT: Same patches, grazing side light revealing moss, soil, taper and snow relief.
- NEUTRAL LIGHT: Same patches, evenly diffuse neutral light, no cast color.
- DRY: Same two patches in fixed left-right order. Bank earth matte with calm water remaining; snow edge intact powder with exposed dry earth.
- WET: Same two patches in fixed left-right order. Bank dampened earth and subtle darker wet shoreline; snow edge compact damp snow with melt darkening, no glossy plastic.
- FROSTED: Same two patches in fixed left-right order. Fine restrained frost on bank lip, no assertion that pond freezes; snow edge soft powder and pale frost on exposed grass.
- BANK TO GRASS: Tall crop showing grass and exposed earth meeting the pond bank, irregular taper, no hard seam.
- BANK TO WATER: Tall crop showing soil lip, small rounded stones and shallow water meeting with no floating edge or impassable raised lip.
- SNOW TO GRASS: Tall crop showing shallow snow thinning into visible grass without hard wall or repeated jagged seams.
- SNOW TO PATH: Tall crop showing snow taper meeting warm packed earth from COL-011; keep path route readable.
- PHONE-SCALE READ: One small garden scene with pond bank on one side and a separate snow-to-path transition inset on the other, same camera scale, no device UI; both borders readable when downsampled.

Generate illustrations only. Do not draw text, captions, exact technical diagrams, numbers or logos; the supplied and drawn panels are separate. Maintain warm parchment background and restrained Celestial Folkcraft tactile materials.

## Handoff

Portable results only: target files `concept-art/engine/plans/COL-012-overview-r01.md`, `COL-012-overview-r01.json`, `COL-012-overview-r01.guide.json`. The importing agent must check staleness and ownership, run the repository compiler and actual guide checker, save together and verify remote main before requesting explicit founder approval of the exact saved revision. Any supplied diagrams must be prepared separately. No generation or technical construction authorized.
