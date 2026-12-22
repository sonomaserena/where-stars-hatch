# COL-025 — Seasonal Looks | r01

- Status: `art-approved` (founder acceptance, 2026-12-22). Concept art only.
- Assignment: `COL-025-overview`; required group; `wardrobe-fitting@1`; collection COL-WAR-01.
- Intended artwork: `concept-art/wardrobe/COL-025-overview-r01.png` and page-2 PNG. [Brief](COL-025-overview-r01.json) · [Guide](COL-025-overview-r01.guide.json). Source `eac9e5abf49c383825567328b38bcf02236c945f`.

## Part 1 — Production specification

### 1. Sources

- Exact accepted CH-12, CH-15 and CH-16 clothing/cape references and CH-10 approved turnaround inspected at pinned source. All wardrobe options remain available regardless of season, gender and skin choices.
- design/game-design.md §9; design/visual-spec.md §2, design/celestial-folkcraft.md, wardrobe-fitting template and asset register.
- Seasonal examples combine already accepted CH-12, CH-15 and CH-16 outfits using the CH-10 doll shape, fine felt skin and independent appearance options. No new wardrobe designs or seasonal restrictions. Representative raincoat retains honey quilt, three wooden buttons, two sage embroidered pockets, hood and green wellies. Illustrative fitting and tint intent, not technically validated.
- No new asset identifiers, seasonal lock, mechanics, outfit assignment or new purchase. These are composed existing looks, not new WAR identities. Registered collection currently has no allocated members; retain its registry structure.

### 2. Season and material

Spring soft greens/blossoms; summer rich foliage with soft light; autumn gold/russet; winter snow and lavender shade. Two already approved outfits in each season. The same garment and choices remain usable in every season. Fit specimen only illustrates CH-12 raincoat; source three wooden buttons and matched holes, hood and cuffs remain distinct. Draw shell tint region separate from cream lining, sage stitched detail and brown wooden closures. Existing material examples sage knit, honey quilt, navy felt, cream linen; guide swatches illustrative, no new numeric recipes or color variants.

### 3. Exact Studio arrangement — wardrobe-fitting@1

Whole-page P1 = eight seasonal wearer examples; P2 = selected representative raincoat orthographic/detached/open/pose/attachment/tint intent. Editable guide uses current wardrobe fitting family, which lists fitting before collection; order of the rendered plate prioritizes seasonal overview. Detached detail also shows interior, not separate technical render.

- **Spring — quilted raincoat** (generate; `collection.pieces.piece-1`): Exact CH-12 honey hooded coat, green wellies.
- **Spring — gardening apron** (generate; `collection.pieces.piece-2`): Exact CH-15 sage apron and daisy straw hat.
- **Summer — golden pinafore** (generate; `collection.pieces.piece-3`): Exact CH-12 golden floral pinafore.
- **Summer — striped tee & shorts** (generate; `collection.pieces.piece-4`): Exact CH-12 navy/cream stripes and blue shorts.
- **Autumn — star sweater** (generate; `collection.pieces.piece-5`): Exact CH-12 sage knit, brown cords.
- **Autumn — plaid overshirt** (generate; `collection.pieces.piece-6`): Exact CH-15 rust checked jacket, blue embroidered jeans.
- **Winter — winter coat** (generate; `collection.pieces.piece-7`): Exact CH-12 navy coat, cream scarf and pompom hat.
- **Winter — rose hooded cloak** (generate; `collection.pieces.piece-8`): Exact CH-16 dusty rose hood, leaf embroidery and skirt.
- **Front** (generate; `fitting.on-wearer.front`): Same raincoat front, three wooden buttons, two sage leaf pockets and green wellies.
- **Three-quarter** (generate; `fitting.on-wearer.three-quarter`): Same doll and garment at matched scale.
- **Side** (generate; `fitting.on-wearer.side`): Same hood and sleeve, side pocket visibility, no additional pocket.
- **Back** (generate; `fitting.on-wearer.back`): Continuous quilted back, hood center seam.
- **Detached open** (generate; `fitting.detached.detached`): Hollow attached hood and sleeves, open fronts, three buttons and three corresponding buttonholes.
- **Interior** (generate; `fitting.detached.interior`): Detail intent of cream lining visible through detached open coat; shared whole-page panel.
- **Reach** (generate; `fitting.clearance.extreme-1`): Arm reach; continuous sleeve and cuff, pose target only.
- **Sit** (generate; `fitting.clearance.extreme-2`): Seated with both boots and hands, coat hem drape.
- **Open front** (generate; `fitting.clearance.extreme-3`): Same wearer, open coat over cream layer and brown trousers.
- **Attachment** (generate; `fitting.attachment.attachment`): Hood neckline and hollow cuff attachment diagram.
- **Closure** (generate; `fitting.attachment.closure`): Three buttons/holes align with open fronts, schematic.
- **Tint region** (generate; `fitting.tint.mask`): Honey shell only; inner cream hood lining, sage embroidery, brown wooden closures fixed.
- **Tint range** (hidden; `fitting.tint.range`): Not introducing new color variants.
- **Hood seam** (generate; `fitting.details.detail-1`): Actual cloth fold around neckline; not an attachment mesh test.
- **Sleeve opening** (generate; `fitting.details.detail-2`): Hollow cuff and lining.

### 4. Review gate

Verify all eight source outfits, four seasons, no seasonal lock, same CH-10 body proportions and natural limb occlusion. Raincoat front/back/side consistency, hollow hood and sleeves, three buttons and three holes, notchless shell and separate lining/trim; no fit/clipping/tint performance claims. All labels legible.

## Open items

- Non-blocking: physical garment size, attachment, cloth collision, motion, tint maps, device checks and any actual separate wardrobe asset IDs remain downstream. Existing artistic acceptances remain unchanged.

## Artistic acceptance — 2026-12-22

Founder accepted both exact pages. Momo and Selvedge independently reopened final images alongside exact CH-12, CH-15, CH-16 and CH-10 sources. Eight original outfits in spring/summer/autumn/winter; no locks or new IDs. Representative CH-12 raincoat five views and three poses, three buttons and three matching buttonholes, open hood/cuffs and cream lining, attachment/closure diagram, four material examples, shell-only tint region corrected to cream hood interior with fixed sage detail and brown closures. Minor perspective variations in hood/head and embroidery; no physical cut pattern, measured clearance, rig, clipping, drape or verified tint/runtime. Existing collection and source assignment identities preserved.

- `COL-025-overview-r01.png`: 2782475 bytes; SHA-256 `6fdd9ec9ee94656257417ae0e00dd78384e6f8606b08423ca089b23f680a60d1`.
- `COL-025-overview-r01-page-2.png`: 2498162 bytes; SHA-256 `27d6f0b6f0dafe79e34420f7f3293f256e928971ac2fda4e4bb326e296297e42`.
