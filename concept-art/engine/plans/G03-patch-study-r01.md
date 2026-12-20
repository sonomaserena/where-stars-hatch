# G03 — Golden Seedgrass | Patch study r01

- Status: `approved` (2026-12-20)
- Founder approval: Serena Sonoma selected “Approve both” on December 20, 2026 at 12:56 a.m. Pacific. For the grass batch, that action approves rendering from this exact [saved r01 plan](https://github.com/sonomaserena/where-stars-hatch/blob/7e8c014b0c70a1cd263cf4e7740eddbf219e7bdb/concept-art/engine/plans/G03-patch-study-r01.md) and its saved guide. The finished grass artwork is still pending a separate verdict.
- Lantern Workshop LW-02 · `G03-patch-study` · required focused ground cover · first revision
- Target: `concept-art/environment/G03-patch-study-r01.png`. No individual plan or art recorded in the current register and manifest. The master is a reference, not this production sheet. If newer art appears, reconcile it before rendering.

## 1. Production specification

**Sources and scope.** [Concept Engine](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/engine/README.md), [ground coverage](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/engine/coverage.json), [Asset Register](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/design/asset-register.json) and [visual spec](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/design/visual-spec.md) at the reviewed revision. Identity source: [Trees & Ground Cover master](https://github.com/sonomaserena/where-stars-hatch/blob/dc01e1295959cafffed287b3e23082d47599368d/concept-art/environment/trees-and-ground-cover.png), third study from left in the bottom row. Inspected the full-size registered illustration (SHA-256 `bf5fa1fce983e0bb4380412f42d63a434569dc67b22ae96ed8c48f599c9bddd6`); the plan uses only this species. No new visual authority is implied.

**Identity.** A light-catching honey-straw mound for open hills, with upright tapered plumes of many little packed seeds and thin warm blades between them. The angled golden seed heads, not flowers or luminous effects, are its silhouette. Tiny white flowers from the master can be a separate accent. **Module.** Show one straw blade face/edge and a thin bending stalk with an offset dotted seed head. Build a staggered mixed-height three-stalk module, with seed crowns on separate short attachments and empty space between them. **Density, clearance and motion.** Stagger sparse wind-combed clusters and fuller hilltop patches, preserving gaps between plumes. Taper the verge with shorter tufts; do not use seed heads to block paths or silhouette landmarks. Treat plants as rooted static geometry with an optional small pivoted sway while keeping a static reduced-motion variant. Preserve visible blade separation and the open ground in sparse planting; nothing attaches across a seam. Exact density, physical clearance, sway amplitude and scale are draft design guidance and require a later Asset Foundry blockout/device check.

| Panel group | Required composition |
| --- | --- |
| Patch & blades | **TOP VIEW**: square repeat cell with four edges and soft distribution, a few empty areas and clearly oriented modules, not a cropped landscape. **GRAZING VIEW**: same cell at a low player-like angle, side silhouettes legible. **TUFT SECTION**: soil as a thin datum, common root pivot, layered blade heights separated. **BLADE & LEAF**: isolated blade/profile and detachable accent/seed where applicable. |
| Four seasons | **SPRING**: Young olive blades in the same tuft placements, short pale emerging heads. **SUMMER**: Ripe honey-gold angled plumes over soft warm-green blades. **AUTUMN**: Dry ochre and straw, thinned heads catching light without glowing. **WINTER**: Only a few bleached stalks and small separate snow pockets; no all-over snow mass. Use one comparable three-quarter frame and equivalent patch footprint; base positions don't move. |
| Seams & access | **SEAM · SPARSE** and **SEAM · DENSE**: show two copies touching at a lightly marked join in each panel, demonstrating why the joint disappears without a conspicuous repeated stripe. **PATH CLEARANCE**: same terrain contact with a visible clear lane, edge taper and a small neutral scale figure only if useful. No waterline panel for this terrestrial species; preserve that slot for G04. |
| Scale & edges | **WANDER** full patch silhouette; **MOSS EDGE**, **LITTER EDGE**, **SNOWY EDGE**, with those surfaces as overlays/neighbor transitions, not intrinsic grass. Keep seam and ground–plant attachment clearly visible. **MATERIALS**: six named matte swatches below; typeset the actual hex values rather than trusting labels embedded by an image model. |

| Swatch | Hex | Basis |
| --- | --- | --- |
| Honey heads | `#E8BD77` | house palette anchor |
| Warm straw | `#C1A45C` | proposed |
| Oat shade | `#9B7A43` | proposed |
| Spring olive | `#878C4F` | proposed |
| Parchment soil | `#FFF3DF` | house palette anchor |
| Frost | `#E8E4F5` | house palette anchor |

**Review.** Preserve the species’ blade/head silhouette when reduced to thumbnail. Confirm patch positions across seasons, edge tile continuity on opposite sides, no dense hedge at path borders, distinguishable grouping in both density panels, and believable attachment. Verify that frost, litter, optional flowers and moss are separate, with no implied code or planting-rule change. Keep these fixed: common top/grazing patch, blade proportions, palette identity and root geometry. Only season, cluster distribution and density may vary in labeled panels. A rendered plate alone cannot prove shader behavior, measured gameplay scale, seamless tiling, or runtime performance.

## 2. Image-generation brief

Create G03 · GOLDEN SEEDGRASS for Where Stars Hatch. Use the actual third study from left in the bottom row of the attached Trees & Ground Cover master as the identity reference. A light-catching honey-straw mound for open hills, with upright tapered plumes of many little packed seeds and thin warm blades between them. The angled golden seed heads, not flowers or luminous effects, are its silhouette. Tiny white flowers from the master can be a separate accent. Handcrafted felt and layered painted miniature textures, matte directional lay, cream background, subtle shadows and legible serif captions. No landscape scenery, gloss, collisions or grading tricks. A contact sheet of reusable art, not a game screenshot.

Make four labeled bands (or separate matching blocks for clean Studio composition) with neutral diffuse side light, pale parchment, matching patch footprints and uncropped modules. **TOP VIEW, GRAZING VIEW, TUFT SECTION, BLADE & LEAF** first. Show one straw blade face/edge and a thin bending stalk with an offset dotted seed head. Build a staggered mixed-height three-stalk module, with seed crowns on separate short attachments and empty space between them. Four equal frames of the same patch: **SPRING** (Young olive blades in the same tuft placements, short pale emerging heads.); **SUMMER** (Ripe honey-gold angled plumes over soft warm-green blades.); **AUTUMN** (Dry ochre and straw, thinned heads catching light without glowing.); **WINTER** (Only a few bleached stalks and small separate snow pockets; no all-over snow mass.). Third band **SEAM · SPARSE, SEAM · DENSE, PATH CLEARANCE**. Show adjacent repeat cells and a consistent join, soft edges and unblocked path; Stagger sparse wind-combed clusters and fuller hilltop patches, preserving gaps between plumes. Taper the verge with shorter tufts; do not use seed heads to block paths or silhouette landmarks. Last band **WANDER, MOSS EDGE, LITTER EDGE, SNOWY EDGE, MATERIALS**. No borrowed silhouettes from other grasses, glow, plastic, new species, rivers, characters outside optional path scale, or text crowding. Use exact simple panel labels. Keep the original tree/grass master out of the finished plate, using it only as reference.

## Handoff

`concept-art/engine/plans/G03-patch-study-r01.md` is the r01 proposal with a structured brief and ground-cover panel guide. The immutable commit is supplied after read-back. Attach the inspected master at render. Render the exact approved plan only. No paid tool, model, deployment or game changes are authorized. The plan was manually authored; the Studio compiler can check the companion structure, not artistic or technical acceptance.

## Generation and review record

- **Artwork:** [`G03-patch-study-r01.png`](../../environment/G03-patch-study-r01.png), unchanged 1536 × 1024 PNG, 3,010,281 bytes. SHA-256: `8f6e238acba2803ac121ccd168326c6457eefd7f01b7ef4f0c45c5675649a926`.
- **Inputs:** Approved r01 plan at `cdc5a462fcc6355cdd57325eb4043f4890f437e5`; shared [Trees & Ground Cover master](../../environment/trees-and-ground-cover.png), bottom row study 3, at `dc01e1295959cafffed287b3e23082d47599368d`.
- Founder artistic verdict: approved.
- **Scope:** Serena approved the exact rendered sheet as concept art on December 20, 2026. **Agent review:** `appearance reference`. The illustrated seams and palette swatches are visual guides, not proof of seamless tiling, exact color, runtime behavior or model readiness. No game or modeling work is implied.
