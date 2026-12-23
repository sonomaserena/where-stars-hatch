# BRD-002 — Where Wonder Sleeps — modular illustration library | r01

- Status: `superseded` (2026-12-23; founder-approved revised vision and artwork; see BRD-002-modular-layers-r02.md). Historical original approval: `approved` (2026-12-10; founder explicitly approved all six saved branding concept plans). Immutable approval target: `d9d02804c8c38442617a552ae208d9086a53d54d`. The initial generation/prototype pause was released by the founder December 10, 2026.
- Category: branding; assignment: BRD-002-modular-layers; revision 01; no superseded revision.
- Intended output: `BRD-002-modular-layers-r01.png` (multiple pages use `BRD-002-modular-layers-r01-p01.png` etc.; one logical assignment); register actual output/checksum later.
- Structured brief: [BRD-002-modular-layers-r01.json](BRD-002-modular-layers-r01.json).
- Source revision: `d43bc46ab86651e69211592da42c5920340e0045`. Original Step 3 planning checkpoint: the founder initially paused Step 4; that temporary pause was explicitly released December 10, 2026.

## Production specification

### Source and reference custody
- AGENTS.md @ d43bc46ab86651e69211592da42c5920340e0045
- design/title-screen.md @ d43bc46ab86651e69211592da42c5920340e0045
- design/asset-register.json @ d43bc46ab86651e69211592da42c5920340e0045
- design/decisions.md @ d43bc46ab86651e69211592da42c5920340e0045
- design/visual-spec.md @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/engine/README.md @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/engine/coverage.json @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/README.md @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/engine/plans/BRD-001-wordmark-r01.md @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/companions/CH-04-fox-family.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/companions/CH-05-bear-family.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/companions/CH-06-bunny-family.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/companions/CH-07-axolotl-family.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/characters/CH-02-mrs-birdsong.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/characters/CH-03-button.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/companions/CH-13-the-egg-and-the-meeting-of-two-stars.png @ d43bc46ab86651e69211592da42c5920340e0045
- concept-art/scenes/CF-03-the-cottage-at-twilight.png @ d43bc46ab86651e69211592da42c5920340e0045
Four first-stage toys: orange fox with triangular ears, cream muzzle/chest/tail tip; golden-brown bear with round ears, cream muzzle/belly and broad little paws; cream bunny with upright pink-lined ears, pink nose and round tail; pink axolotl with three distinct external fronds per side, rounded head and low tapering tail. Small dark oval eyes, fixed gentle expressions, stitched felt. Mrs. Birdsong: twin yarn buns, pale swept hair, round brass glasses, mauve knit sweater, olive trousers, brown boots. Button: tiny round rust/cream bird with lavender stitched wing edges, ochre beak/feet and tuft. Closed egg has diagonal alternating felt bands, stitches and speckles, no cracks/glow. CF-03 miniature cottage reference: rose shingle roof, arched door and round window. The eight pinned image plates were actually inspected; the user-attached Trees & Ground Cover master was visually inspected in chat for T01 rounded blossom crown and T02 weeping strands; repository binary retrieval of the master failed, so no byte-equivalence claim. T01/T02 individual production art remains unaccepted; CF-03 is a concept target, not final ARC-001 architecture. No new artistic acceptance inferred. Attach actual references and recheck acceptance before generation.

### Identity
Independent layers that reassemble the master vignette at consistent scale, pose and lighting. Wide view: curved painted toy chest center-right below a rounded wooden window; quiet indigo/lavender wall at left reserved for live title and menu. Warm lantern on far right, cool upper-right moonlight, soft leftward shadows. Fox and bear slightly behind, bunny and axolotl forward; Mrs. Birdsong near rear edge with Button beside her. Every face and silhouette visible. Egg on draped knit blanket, tiny cottage and folded letter at sides, book/pressed flower small accents. Parted embroidered curtains, glimpse of quilt, two distinctive stars above subdued Cloudblossom and Lantern Willow. No owner or live toys. Portrait: title top, window behind chest, toys middle, quiet menu zone below. Shared visual assets reflow rather than simply crop.

### Panel layout
Three 3:2 pages, one assignment. P1 ROOM & DEPTH: wall/floor, sky/two stars, trees, window frame, left/right curtain, chest, draped blanket, quilt edge; exploded z-order/registration. P2 TOYS: four isolated Hatchlings, Birdsong and Button, complete silhouettes, scale baseline and seam details. P3 KEEPSAKES & LIGHT: closed egg, miniature cottage, letter/seal, flower, book, lantern, separate shadows, moonlight, lamp glow and dust; reassembly and manifest.

### Scale and proportion
Match accepted master camera and chest=1 scale. Record per-layer source canvas bounds, registration points, z-index, mask, padding and responsive position; scene-relative anchors only.

### Materials and palette
Midnight indigo #29334F, dusty lavender #A99BC9, warm parchment #F5E6CC, honey amber #E3B675, dusty rose #C98E9E, woodland sage #91AA78, mulberry #58303F, wood #A47E5D. Provisional D-031 opening palette, not replacement material recipes. Common paper/felt grain and edge softness; local material shade baked, scene cast shadows separate.

### States and technical breakdown
Isolated components, exploded stack, assembled wide/portrait, light on/off and static alternative. Independent curtain/sky/light layers; toys still.

### Negative space and applicability
Complete shapes behind overlaps, clean alpha/padding, separate contact shadows, no neighboring pixels or clipped gills/tails/ears. Checkerboard illustration alone does not prove transparency. No 3D rig.

### Permitted variation
Only padding, responsive placement and masks can vary; match accepted master poses and lighting. No redesign, duplicate IDs, baked wordmark or menu. No spending, restricted transfers, game/Studio implementation or public release authorized.

### Acceptance
All named components recoverable, common visual scale/perspective, reassembly faithful, actual transparent masters verified and source manifest maintained; no fake editable layers.

## Image-generation brief

Create BRD-002 — Modular Layers · r01 as three coordinated landscape 3:2 pages. Match supplied accepted unlettered master and actual toy references. P1 ROOM & DEPTH: independent wall/floor, night sky with two stars, tree silhouettes, arched window, left/right curtains, chest, blanket, quilt and exploded layer order. P2 TOYS: fox, bear, bunny, axolotl Hatchling dolls, Birdsong, Button isolated, full fixed poses, shared baseline and seam detail. P3 KEEPSAKES & LIGHT: egg, cottage, letter/seal, flower, celestial book, lantern, independent contact shadows, moonlight, warm glow and sparse dust; assembled thumbnail/static variant. Label each part, show full edges and neutral isolation. Preserve exact master lighting and proportions, no growth spoilers, baked titles, UI or embedded checkerboard in production assets. Midnight indigo #29334F, dusty lavender #A99BC9, warm parchment #F5E6CC, honey amber #E3B675, dusty rose #C98E9E, woodland sage #91AA78, mulberry #58303F, wood #A47E5D. Provisional D-031 opening palette, not replacement material recipes.

## Handoff and approval boundary

Accepted master bedroom composition must be supplied before dependent artwork generation; plan is written now, no claim of actual alpha assets. Future accepted inputs must be retrieved and checked before generation; material design changes require a new saved revision. These dependencies do not represent existing approved output art. Manual category-aware brief, generic physical-asset compiler not executed because 3D boilerplate inappropriate; Markdown brief authoritative and JSON supports indexing. Founder approved this exact r01 on December 10, 2026, as part of the six-plan batch; retain the immutable approval target above. No further plan approval required unless materially revised. The founder explicitly released the temporary Step 4 hold December 10, 2026; resume generation on request when actual dependencies are met. Name and rights clearance remain separate. No images generated.
