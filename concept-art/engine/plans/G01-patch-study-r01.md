# G01 — Meadow Grass | Patch study r01

- Status: `approved` (2026-12-20)
- Founder approval: Serena Sonoma selected “Approve both” on December 20, 2026 at 12:56 a.m. Pacific. For the grass batch, that action approves rendering from this exact [saved r01 plan](https://github.com/sonomaserena/where-stars-hatch/blob/7e8c014b0c70a1cd263cf4e7740eddbf219e7bdb/concept-art/engine/plans/G01-patch-study-r01.md) and its saved guide. The finished grass artwork is still pending a separate verdict.
- Lantern Workshop LW-02 · `G01-patch-study` · required focused ground cover · first revision
- Target: `concept-art/environment/G01-patch-study-r01.png`. No individual plan or art recorded in the current register and manifest. The master is a reference, not this production sheet. If newer art appears, reconcile it before rendering.

## 1. Production specification

**Sources and scope.** [Concept Engine](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/engine/README.md), [ground coverage](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/engine/coverage.json), [Asset Register](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/design/asset-register.json) and [visual spec](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/design/visual-spec.md) at the reviewed revision. Identity source: [Trees & Ground Cover master](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/environment/trees-and-ground-cover.png), first study from left in the bottom row. Inspected the full-size registered illustration (SHA-256 `bf5fa1fce983e0bb4380412f42d63a434569dc67b22ae96ed8c48f599c9bddd6`); the plan uses only this species. No new visual authority is implied.

**Identity.** A low, soft carpet of short, gently rounded blades. Fresh green tips, butter-green down in the clump, and the little white daisies in the master are occasional, removable accents. Keep the top lumpy and breathable, not a mown lawn or identical starburst tufts. **Module.** A tight six-to-nine-blade family with blunt rounded tips and a compact basal sheath, plus a low smaller satellite tuft and a separate daisy accent. Show a soft nap on leaf faces, neither a sharp paper edge nor ribbed metal. **Density, clearance and motion.** Low-to-medium path-border planting; use small islands and sparse offsets, keeping a continuous clear lane. Sparse leaves reveal parchment soil; dense patches fill the ground without forming a hard hedge. Treat plants as rooted static geometry with an optional small pivoted sway while keeping a static reduced-motion variant. Preserve visible blade separation and the open ground in sparse planting; nothing attaches across a seam. Exact density, physical clearance, sway amplitude and scale are draft design guidance and require a later Asset Foundry blockout/device check.

| Panel group | Required composition |
| --- | --- |
| Patch & blades | **TOP VIEW**: square repeat cell with four edges and soft distribution, a few empty areas and clearly oriented modules, not a cropped landscape. **GRAZING VIEW**: same cell at a low player-like angle, side silhouettes legible. **TUFT SECTION**: soil as a thin datum, common root pivot, layered blade heights separated. **BLADE & LEAF**: isolated blade/profile and detachable accent/seed where applicable. |
| Four seasons | **SPRING**: Light new rounded blades, one optional white daisy accent. **SUMMER**: Full fresh soft greens with low white accents sparsely mixed in. **AUTUMN**: Tipped honey-sage blades, smaller pockets of green, and separate dry litter. **WINTER**: Short compressed muted oat stubble and sparse removable pearl frost, no daisy. Use one comparable three-quarter frame and equivalent patch footprint; base positions don't move. |
| Seams & access | **SEAM · SPARSE** and **SEAM · DENSE**: show two copies touching at a lightly marked join in each panel, demonstrating why the joint disappears without a conspicuous repeated stripe. **PATH CLEARANCE**: same terrain contact with a visible clear lane, edge taper and a small neutral scale figure only if useful. No waterline panel for this terrestrial species; preserve that slot for G04. |
| Scale & edges | **WANDER** full patch silhouette; **MOSS EDGE**, **LITTER EDGE**, **SNOWY EDGE**, with those surfaces as overlays/neighbor transitions, not intrinsic grass. Keep seam and ground–plant attachment clearly visible. **MATERIALS**: six named matte swatches below; typeset the actual hex values rather than trusting labels embedded by an image model. |

| Swatch | Hex | Basis |
| --- | --- | --- |
| Meadow green | `#799450` | proposed |
| Soft tips | `#A5AE65` | proposed |
| Blade shade | `#526E3B` | proposed |
| Daisy cotton | `#FFF3DF` | proposed |
| Parchment soil | `#FFF3DF` | house palette anchor |
| Frost | `#E8E4F5` | house palette anchor |

**Review.** Preserve the species’ blade/head silhouette when reduced to thumbnail. Confirm patch positions across seasons, edge tile continuity on opposite sides, no dense hedge at path borders, distinguishable grouping in both density panels, and believable attachment. Verify that frost, litter, optional flowers and moss are separate, with no implied code or planting-rule change. Keep these fixed: common top/grazing patch, blade proportions, palette identity and root geometry. Only season, cluster distribution and density may vary in labeled panels. A rendered plate alone cannot prove shader behavior, measured gameplay scale, seamless tiling, or runtime performance.

## 2. Image-generation brief

Create G01 · MEADOW GRASS for Where Stars Hatch. Use the actual first study from left in the bottom row of the attached Trees & Ground Cover master as the identity reference. A low, soft carpet of short, gently rounded blades. Fresh green tips, butter-green down in the clump, and the little white daisies in the master are occasional, removable accents. Keep the top lumpy and breathable, not a mown lawn or identical starburst tufts. Handcrafted felt and layered painted miniature textures, matte directional lay, cream background, subtle shadows and legible serif captions. No landscape scenery, gloss, collisions or grading tricks. A contact sheet of reusable art, not a game screenshot.

Make four labeled bands (or separate matching blocks for clean Studio composition) with neutral diffuse side light, pale parchment, matching patch footprints and uncropped modules. **TOP VIEW, GRAZING VIEW, TUFT SECTION, BLADE & LEAF** first. A tight six-to-nine-blade family with blunt rounded tips and a compact basal sheath, plus a low smaller satellite tuft and a separate daisy accent. Show a soft nap on leaf faces, neither a sharp paper edge nor ribbed metal. Four equal frames of the same patch: **SPRING** (Light new rounded blades, one optional white daisy accent.); **SUMMER** (Full fresh soft greens with low white accents sparsely mixed in.); **AUTUMN** (Tipped honey-sage blades, smaller pockets of green, and separate dry litter.); **WINTER** (Short compressed muted oat stubble and sparse removable pearl frost, no daisy.). Third band **SEAM · SPARSE, SEAM · DENSE, PATH CLEARANCE**. Show adjacent repeat cells and a consistent join, soft edges and unblocked path; Low-to-medium path-border planting; use small islands and sparse offsets, keeping a continuous clear lane. Sparse leaves reveal parchment soil; dense patches fill the ground without forming a hard hedge. Last band **WANDER, MOSS EDGE, LITTER EDGE, SNOWY EDGE, MATERIALS**. No borrowed silhouettes from other grasses, glow, plastic, new species, rivers, characters outside optional path scale, or text crowding. Use exact simple panel labels. Keep the original tree/grass master out of the finished plate, using it only as reference.

## Handoff

`concept-art/engine/plans/G01-patch-study-r01.md` is the r01 proposal with a structured brief and ground-cover panel guide. The immutable commit is supplied after read-back. Attach the inspected master at render. Render the exact approved plan only. No paid tool, model, deployment or game changes are authorized. The plan was manually authored; the Studio compiler can check the companion structure, not artistic or technical acceptance.

## Generation and review record

- **Artwork:** [`G01-patch-study-r01.png`](../../environment/G01-patch-study-r01.png), unchanged 1536 × 1024 PNG, 2,921,716 bytes. SHA-256: `8b603898c2feb245b37d42fb5af55e3ff046dcfb3ef1232101419632633df43e`.
- **Inputs:** Approved r01 plan at `cdc5a462fcc6355cdd57325eb4043f4890f437e5`; shared [Trees & Ground Cover master](../../environment/trees-and-ground-cover.png), bottom row study 1, at `dc01e1295959cafffed287b3e23082d47599368d`.
- Founder artistic verdict: approved.
- **Scope:** Serena approved the exact rendered sheet as concept art on December 20, 2026. **Agent review:** `appearance reference`. The illustrated seams and palette swatches are visual guides, not proof of seamless tiling, exact color, runtime behavior or model readiness. No game or modeling work is implied.
