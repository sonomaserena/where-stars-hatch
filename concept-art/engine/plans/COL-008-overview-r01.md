# COL-008 — Soft textiles | Collection overview r01

- Status: `approved` (2026-12-10, founder local date). Founder expressly directed approval of COL-008 so that she can generate its initial artwork, overriding the pre-approval visual-reference hold for this revision. Immutable approval target: ee3f7f1406ea42c7df5aca05e7a0cb5614242671. Approval covers the saved plan and initial concept-art drafting; artwork acceptance, paid generation authorization and production validation remain separate.
- Assignment: COL-008-overview, required group sheet; collection COL-MAT-01; category material; Studio layout surface-study@1 (category default for multi-subject material sheets). Seven registered subjects: MAT-001 Felt, MAT-002 Knit, MAT-003 Yarn, MAT-004 Linen, MAT-005 Woven fabric, MAT-006 Embroidery, MAT-015 Doll skin.
- Intended output: `COL-008-overview-r01.png` composite; one two-page editable Studio project, individual page PNG/SVG and all-pages PDF as supported. Proposed inventory destination: `concept-art/wardrobe/COL-008-overview-r01.png`; actual custody, file hashes and review recorded only after delivery.
- Previous revision: none found in main plans or inventory. MAT-015's existing focused surface-study plan remains separate and unchanged. No individual sheets required for MAT-001–006 by current register.
- Structured brief: [COL-008-overview-r01.json](COL-008-overview-r01.json). Compiler not executed: chat planning, manually applied the fields and category coverage; no local checkout or runtime test required.
- Source revision: `39b98f63da49f6d01969d1ebd0485b7b0fcbb636`. Remote branch heads inspected against reconciliation record; all non-main tips matched the recorded tips, no open PR returned, no COL-008 active assignment identified. No local governance script executed.

## Part 1 — Production specification

### 1. Canonical sources and reference custody

All following written sources pinned to `39b98f63da49f6d01969d1ebd0485b7b0fcbb636`:
- `AGENTS.md`
- `governance/branches.md`
- `concept-art/README.md`
- `concept-art/manifest.tsv`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/engine/brief.mjs`
- `design/visual-spec.md`
- `design/asset-register.md`
- `design/asset-register.json`
- `design/doll-skin.md`
- `concept-art/engine/plans/MAT-015-surface-study-r01.md`
- `concept-art/studio/src/catalog.js`
- `concept-art/studio/templates/surface-study.layout.json`
- `asset-foundry/materials/library.json`
- `asset-foundry/rendering/visual-development.md`

Reference images indexed in repository custody (checksums transcribed from manifest, not independently recomputed):
- `concept-art/scenes/CF-06A-the-material-language.png` — material language, weave/knit/felt/embroidery appearance. SHA-256 `fac4039d6f71e1577a8d6ebaf7b19e51b69193f2185cc2d4934ace6791d36a06`.
- `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png` — human doll skin, eight tone identities, face and blush language. SHA-256 `e92e73909552a4b3e1475121cea2e47b73137c7d97a2ab9ad9a9df93c70b7452`.

Both image paths are pinned to the source revision. No founder images attached in this chat. A targeted connector image retrieval failed, so neither image was visually inspected in this session. MAT-015's existing plan documents earlier inspection and describes CH-10's material and tone rules; that written evidence is used without claiming firsthand visual review. CF-06A is the indexed material-language target, not a blanket production acceptance. Founder direction on 2026-12-10 releases the reference-inspection hold for plan approval and initial concept-art drafting. CF-06A and CH-10 remain useful existing references when available, but neither attachment nor inspection is a prerequisite to initial generation. Use the pinned written material and doll-skin rules; compare against available reference images during artwork review before final artistic acceptance. No visual inspection is claimed.

### 2. Artistic direction and identity anchors

The collection should read as a tactile textile sampler from a miniature storybook dollmaker's workshop: warm matte fibers, hand-shaped edges, restrained stitch relief, soft local light, and legible distinct construction. Use neutral parchment (#FFF3DF) ground; no full decorative background, glossy plastic, photographic macro exaggeration, harsh outlines, or oversized fuzzy halos.

| ID / material | Proposed characteristic sample and direction | Representative game use |
| --- | --- | --- |
| MAT-001 Felt | Dense nonwoven wool with soft short, even plush nap; subdued irregular fiber grain, rounded compressed cut edge, no knit or weave grid; isotropic | Companion bodies and plush decor; preserve genetic tint |
| MAT-002 Knit | Clearly interlocked V loops, visible rows and columns, soft rib edge and gentle stretch; directional | Sweaters, cuffs, knitted blankets |
| MAT-003 Yarn | Fine twisted strands, rounded soft bundle, discernible twist and a few short fibers; along strand | Yarn hair, beards, tassels, embroidery thread stock where appropriate |
| MAT-004 Linen | Fine breathable plain cross-weave, slight natural slubs, thin crisp-ish hem and relaxed drape; warp/weft | Light curtains, shirts, table linen |
| MAT-005 Woven fabric | Denser, heavier and more regular interlaced warp/weft than linen, structured folded edge, subtle crosshatch; directional | Upholstery, cushions, substantial cloth |
| MAT-006 Embroidery | Thread stitches sitting on textile ground; satin stitch, running stitch and French knot examples; stitch direction follows motif | Decorative seams, botanical motifs, doll facial details where canonical |
| MAT-015 Doll skin | Fine dense needle-finished wool felt with faint even fiber grain, flatter and finer than MAT-001; no pores, knit loops, fuzzy halo or vinyl | Human player/resident face, neck and mitten hands only |

For MAT-015 keep CH-10's eight tone labels and appearances: Very light, Light, Light medium, Medium, Warm tan, Brown, Dark brown, Deep. One material across all tones: identical fiber density, grain scale, nap and roughness, only dyed color changes. Preserve warm tinted fiber highlights, especially on Deep, with no gray/white ash under lavender shadows. No seams across face. Face, blush, freckles and other details remain governed by design/doll-skin.md and the focused MAT-015 plan. Do not apply human skin rules to companions, Button or Wisp.

### 3. Exact Studio arrangement — surface-study@1

One assignment with two pages. Use each art panel as an ordered mini-sampler of all seven members where specified. Maintain the same sequence (MAT-001 through MAT-006, then MAT-015), individual IDs and clear separators. Use 4+3 cells where necessary to prevent cramped seven-column strips; all samples share scale and orientation. Studio sets labels and page framing; generation may supply isolated panel artwork without baked headers/labels when composited. For composite generation, include exact headings and IDs and verify text. No cropping or ambiguous overlapping swatches.

**Page 1 — Repeat, light and maps**
- FLAT REPEAT: seven equal sample squares, orthographic, straight-on; yarn shown as parallel strands, embroidery on visible base cloth, skin represented by medium tone plus an adjacent eight-tone microstrip (all eight labels carried in the finished sheet). Demonstrate seam-free repeat and direction, with subtle arrows in the Studio overlay.
- CURVED OR OBLIQUE: same seven samples in 3/4 view, draped over identical small rounded forms where applicable; felt as padded curve, knit over curved form, yarn twisted loop, linen soft fold, woven fabric heavier fold, embroidery following a curve, doll skin as a smooth convex cheek sample. Preserve each sample's identity and scale.
- EDGE OR CROSS-SECTION: seven matched cutaway diagrams: compressed felt, interlocked knit loops/rib, yarn strand twist, thin linen hem, heavier woven hem, embroidery thread over base, fine doll skin on rounded substrate. Show actual folds and visible thread relief separately from surface grain. No invented physical thickness claims.
- RULER: common relative swatch width W=1 for every specimen, with 0, 0.25, 0.5, 0.75, 1 marks; fiber/stitch scale shown relative to W. Relative visual anchors are proposed; no invented millimeters. Use sample swatches at the same apparent real-world size; magnification of detail insets must be labeled.
- RAKING LIGHT and NEUTRAL LIGHT: two matching seven-member samplers with identical orientation, swatch sizes, colors and camera; only light angle changes. Neutral light checks true hue; raking light shows relief. No light baked into suggested base colors.
- STATES (4): matched day, dusk, night with lavender shadow, and Look Closer panels. Use one sample strip or compact domestic vignette with all seven identifiable materials and a Very light/Deep doll skin pair. Stable palette and material identity; no seasonal recoloring or wet/frosted states forced on ordinary indoor cloth. If an outdoor textile needs weather later, define its own use-specific variant.
- MAP BREAKDOWN: five labeled diagrams, each with seven representative thumbnails in the same order: BASE COLOUR (unlit tint), NORMAL (directional relief), ORM (linear occlusion/roughness/metallic; all textile metalness zero), EMISSIVE (none for all seven ordinary textiles), TINT MASK (neutral reusable channels; show independent embroidery thread and substrate; skin shared fiber and full skin tint). Diagrams are concept targets, not actual exported textures.
- VALUES: six shared palette swatches, parchment #FFF3DF, lavender #A99BC9, sage #91AA78, rose #C96872, amber #E8BD77, mulberry #4A3F5C (starter library palette; reference-match during artwork review where available). Companion felt cream #E8D8C1 may appear in sample artwork as starter value, not a new fixed family color. Provisional assignment: cream felt, lavender knit, amber yarn, parchment linen, sage woven cloth, rose/mulberry embroidery. Skin tone colors must match CH-10; do not infer them from these six anchors.

Sidebar: SURFACE — "Seven soft textile families in one shared tactile language." WHERE IT IS USED — "Companions, human dolls, wardrobe, furniture and cottage soft furnishings." SCALE & DIRECTION — "Common sample width W; distinguish fiber grain, knit loops, twist, warp/weft and stitches; relative scale proposed." SOURCES & STATUS — "COL-008 r01; CF-06A and CH-10; plan approved, reference comparison outstanding."

**Page 2 — Transitions at phone scale**
- TRANSITIONS (6): (1) plush felt to fine doll skin as adjacent swatches, demonstrating nap contrast without implying shared anatomy; (2) knitted cuff to doll mitten hand, seam and opening; (3) yarn hairline on fine felt skin, no face seam; (4) light linen hem and drape; (5) heavier woven cushion corner with visible seam and gentle compression; (6) embroidery on cloth, showing running stitch, satin stitch and knot, thread separated from backing. Each labels applicable MAT IDs and direction; keep identity consistent with page 1.
- PHONE READ: one simple cottage textile vignette, with two small human dolls (Very light and Deep), a companion, lavender knit cuff/blanket, yarn hair, linen curtain, woven cushion, modest embroidered motif. Show legibility at Wander phone distance; inset silhouette/value-only Little Universe thumbnail, where texture appropriately disappears and forms remain legible. No character or room redesign; generic existing design-language examples only.
- PRODUCTION NOTES: "Use real silhouette and hems where visible, maps for tiny fibers and stitch relief, independent dye/tint channels, no emissive cloth. D-042 governs human skin. Relative swatch scale only. Verify actual bake, fit and device rendering later."

### 4. Production and variation boundaries

Surface study equivalents replace object front/profile/rear views: matched flat, oblique and edge views, ruler and game-distance comparisons. No independent geometry/rig demanded by a flat sampler. For real assets, keep meaningful hem openings, loops, garment cuffs, drape cavities and gaps clear; use open references/blockouts and check clipping in rest/motion. Do not fuse yarn hair to adjacent accessories or erase intended holes with texture. Use base mesh for actual silhouette, folds and large seams; repeatable geometry only when visible and justified, small relief via portable normal and roughness maps. Keep UV grain aligned to construction, tile seams clean, neutral maps for reusable tint, and separate embroidered motif color. No metal or emission for these ordinary samples. No seasonal, glow or interactive mechanism beyond matched lighting/distance; application-specific states remain separate.

Asset Foundry later bakes unlit base color, tangent normal and linear ORM (R occlusion, G roughness, B metallic), preserves editable sources, checks UV direction/texel density/mips and PlayCanvas parity with matched views and actual phone evidence. Starter material library recipes are hypotheses, not accepted numeric targets. No Meshy, Blender, map authoring, runtime modification or credit use in this planning assignment.

Approved sample color assignments, cell framing and neutral illustrative props may be refined within the established palette during initial drafting and review; preserve all seven materials and required coverage. Material changes to approved identities or panel coverage require a revised plan. Must preserve accepted identities, D-042's skin rules, comparative scale, all panel roles and material distinctions. Do not introduce new asset codes or redesign clothing, resident faces or companion families.

### 5. Review and acceptance criteria

- All seven MAT IDs visible and distinguishable in flat, curved, section, raking, neutral and map studies; no missing member, swapped structure or mislabeled panel.
- MAT-001 and MAT-015 remain visibly distinct at close scale; linen and woven cloth differ by weight/drape rather than hue alone; yarn twist, knit loops and embroidery relief are recognizable.
- All eight CH-10 tone identities preserved; same fine grain across tones; Very light and Deep visible across light states, no ashy haze; canonical doll faces and blush unchanged.
- Relative scale consistent, directional patterns clear, seams/gaps visible where relevant, no exaggerated plastic/gloss or heavy fuzzy noise; palette matches source references.
- Phone read remains legible; at Little Universe detail simplifies without false texture noise. All map thumbnails identified as illustrative, no claim of production-ready maps.
- Compare with actual CF-06A and CH-10 during artwork review when available; document any outstanding visual comparison and reconcile material discrepancies before final artistic acceptance. Post-generation, record artwork source, checksum, revision and exact artistic review; production validation remains separate.

## Part 2 — Image-generation brief

Create an original two-page production concept sheet for Where Stars Hatch, titled "COL-008 — SOFT TEXTILES", "CELESTIAL FOLKCRAFT · SURFACES". Warm plain parchment #FFF3DF, generous margins, restrained storybook serif labels and clean technical layout. The seven material samples feel like a handmade miniature dollmaker's textile library. Preserve the documented CF-06A material language and CH-10 doll skin identity, using actual references if available. Use matte fibers, softly rounded edges, muted colors, fine visible stitch detail, and subdued directional lighting. No photorealism, vinyl/plastic gloss, exaggerated fuzz, or ornamental background.

Always use the same order and scale: MAT-001 FELT (cream plush nonwoven short nap); MAT-002 KNIT (lavender interlocking V loops and rib); MAT-003 YARN (amber softly twisted strands); MAT-004 LINEN (parchment fine cross-weave, slight slubs, light drape); MAT-005 WOVEN FABRIC (sage heavier regular warp/weft); MAT-006 EMBROIDERY (rose/mulberry running stitch, satin stitch and French knots over cloth); MAT-015 DOLL SKIN (fine smooth dense wool felt, flatter than companion felt). Use the approved illustrative assignments and canonical written construction rules for initial artwork; compare with CF-06A during artwork review when available. Shared palette: #FFF3DF, #A99BC9, #91AA78, #C96872, #E8BD77, #4A3F5C. All textile surfaces are ordinary nonmetallic, nonemissive.

Page 1 "Repeat, light and maps": top row FLAT REPEAT, CURVED OR OBLIQUE, EDGE OR CROSS-SECTION, RULER. Each of the first three panels contains all seven separately identified samples at matching relative scale (use 4+3 cells if needed). Flat samples face up; curved samples show rounded forms, folds and strand direction; edge diagrams expose the distinct structures. Ruler marks 0 to 1 common sample width (relative only). Include a small doll-skin strip in the flat panel with the eight CH-10 tones in order: Very light, Light, Light medium, Medium, Warm tan, Brown, Dark brown, Deep. Keep fiber identical across every tone. Middle row RAKING LIGHT, NEUTRAL LIGHT (same seven samples, angle changes only); STATES with four compact panels DAY, DUSK, NIGHT and LOOK CLOSER, seven textile identities plus Very light and Deep doll examples. Bottom row MAP BREAKDOWN: BASE COLOUR, NORMAL, ORM, EMISSIVE (none), TINT MASK — seven tiny sample diagrams each, same order, illustrative rather than exported maps; VALUES: six named palette swatches above. Keep deep skin warm and rich even in lavender night shadow, never gray or ashy.

Page 2 "Transitions at phone scale": six separate detailed illustrations: plush felt vs fine doll skin, knit cuff meeting a felt mitten hand, yarn hairline meeting felt skin, light linen hem, heavier woven cushion seam, three embroidery stitch types on cloth. Then PHONE READ: small cozy domestic vignette with two human dolls (Very light and Deep), a companion, knit, yarn, linen, woven cushion and embroidery; show a small Little Universe value-only comparison inset. No redesign of existing characters, no face seams, no fused or blocked garment openings. Label each material and panel. Real folds/edges and clear openings remain visible; fine relief stays subtle. For Studio panel-by-panel artwork, draw only the requested panel on parchment/transparent ground with generous margins; Studio supplies headings/labels. Composite footer: "Concept target, not gameplay."

Optional reference attachments for initial drafting: CF-06A (material language) and CH-10 (skin identities and face language). The founder approved this exact saved plan and released the reference hold; initial concept artwork may be generated using the written brief without those attachments. Paid generation or restricted transfer still requires applicable separate authorization.

## Handoff

- Plan: `concept-art/engine/plans/COL-008-overview-r01.md`, r01. Immutable plan commit supplied in the chat handoff after remote verification.
- Approval: founder-approved r01, 2026-12-10. No existing accepted art or MAT-015 focused plan modified.
- Qualification (nonblocking for initial artwork): CF-06A/CH-10 were not visually inspected. Compare during review where available; do not invent inspection evidence. Material changes require a new revision according to the Engine.
- Next: create the Studio sheet from approved r01 and generate initial panel artwork through the founder's chosen authorized workflow, then review. No generation, external transfer, spending, asset construction or manual deployment performed by this approval update.

## Generation and review record

- Rendering authorized on December 20, 2026 at 06:11 Pacific. Recovered textile swatches were used as a draft starting point; verified CF-06A and CH-10 images governed the final comparison.
- Approved output: `concept-art/wardrobe/COL-008-overview-r01.png`
- Companion page: `concept-art/wardrobe/COL-008-overview-r01-page-2.png`
- Page 1: 1536 × 1024 · 2680048 bytes · SHA-256 `e955be740fb972ab11ae3ea0077cb0cbb81f7346dfef95ab06737147865ce1cb`.
- Page 2: 1536 × 1024 · 2703041 bytes · SHA-256 `e24678afb71a6f299f15d248d9a7d1cac029a529c892371346b866a0b0d980d0`.
- **Agent review:** `appearance reference`. Momo and Selvedge inspected the exact revised pages. The corrected pages distinguish all seven materials, depict no emission, separate bare felt mitten from knit cuff, and keep the darker doll’s hands matched to her face.
- Founder artistic verdict: approved. Serena accepted both exact pages on December 20, 2026. Appearance references only; not editable project replacements, production maps, measured palette or gameplay.
