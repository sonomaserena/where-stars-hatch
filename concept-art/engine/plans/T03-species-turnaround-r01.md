# T03 — Orchard Apple Tree | Species turnaround r01

- Status: `retrospective` (2026-12-20)

This preserves the original concept brief. The image was made as a private visual draft before the plan was saved; no pre-generation plan approval is claimed. The founder subsequently accepted the exact rendered sheet as art and directed its registration in Studio and the repository. This record does not authorize future generation.  
**Assignment:** `T03-species-turnaround` · required, individual tree species turnaround  
**Proposed output:** `concept-art/environment/T03-species-turnaround-r01.png` · first revision  
**Destination after artistic acceptance:** Asset Foundry; the concept is a visual reference, not an approved mesh or texture source.

## 1. Production specification

### Sources and custody

Sources checked on [Where Stars Hatch main at `511bfff`](https://github.com/sonomaserena/where-stars-hatch/tree/511bffff76dfd68cb9f5b9a79e2c0ddbbde9d7b8): `AGENTS.md`, `concept-art/engine/README.md`, `concept-art/engine/coverage.json` (tree), `concept-art/README.md`, `concept-art/manifest.tsv`, `design/asset-register.md`, `design/asset-register.json` (T03), `design/visual-spec.md` (§§1–2), and `design/game-design.md` (orchard apples). The live Studio lists T03 as the next new plan with no plan or individual sheet registered; a targeted search of accessible saved artwork did not identify a T03 individual turnaround. Unshared external holdings are unknown; if an existing founder sheet surfaces, reconcile it before generation.

**Identity reference:** [Trees & Ground Cover master](https://github.com/sonomaserena/where-stars-hatch/blob/511bffff76dfd68cb9f5b9a79e2c0ddbbde9d7b8/concept-art/environment/trees-and-ground-cover.png), upper-right T03 tree only. Inspected the live Studio preview for planning and the full-size pinned master before rendering; the latter was the actual image input. It establishes the silhouette and fruit placement, not exact swatches or fine branch construction. The collection sheet is a registered visual reference, not a complete individual turnaround or a new artistic approval.

### Design and construction

- Compact, broad, slightly irregular umbrella crown over a visible stocky brown trunk. From the reference, lower green clusters make a scalloped edge and warm red apples read as scattered points rather than a solid band. Keep the canopy low and wide, not upright like Woodland Tree, pendant like Lantern Willow, or a pink blossom cloud like Cloudblossom.
- **Proposed** scale anchors: height H, crown spread roughly 1.15 H, crown base about 0.40 H; show the same rooted trunk and primary branch forks in every view. Scale numbers are relative art guides, not game units. Keep the lower trunk clear; show a deep opening under the main fork and two readable sky gaps between clusters. Rear and side views must preserve actual asymmetry rather than mirroring or remodeling it.
- Painted, warm bark like carved wood; felt leaves in layered, softly mottled moss and olive; little matte, stitched red fruit; small touches of ochre and parchment in autumn and winter. Suggested palette: bark `#71513A`, shadow `#4D382B`, leaf `#77854D`, bright leaf `#A3AC65`, apple `#A24C41`, autumn `#B77D40`, petal `#F2D8CD`, frost `#E5E2D4`. Swatches are proposed, not canonical values; defer to approved art if it differs.
- Draw one trunk and primary branch skeleton with discrete reusable foliage clusters, separately placeable flowers/fruit, and a reversible frost overlay. Keep apple clusters attached visibly to short stems near outer branchlets, not floating. Preserve attachment points across variants. At gameplay distance, prioritize silhouette and fruit contrast; stitched edges and felt nap are close-view details. Tree is static in this sheet: no rig, articulated limb, or implied harvested-fruit animation.
- Seasonal variants: **spring** fresh leaves and pale pink-white blossoms, no mature apples; **summer** full layered green canopy, sparse developing green-to-blushed fruit; **autumn** gold and russet mixed with residual olive, warm red ripe apples, a few fallen leaves; **winter** leafless branch structure, a light removable cap of frost, no blossom or fruit. Season changes dressing, never the underlying tree. Cosmetic accent density and fruit placement may vary within these limits; proportions and primary forks may not.

### Panel layout and review

Use a wide 4:3 sheet; clean parchment, no decorative border competing with the silhouette. Exact labels below. Four evenly spaced cells each in the first two rows; three in the final row.

| Row | Panels, left to right |
| --- | --- |
| 1 | **FRONT · REAR · LEFT · RIGHT** — four orthographic views of the same late-summer tree, equal scale, common ground line, full crown and root flare |
| 2 | **SPRING · SUMMER · AUTUMN · WINTER** — repeated three-quarter camera and scale, same trunk; summer doubles as the required three-quarter view |
| 3 | **BARE BRANCHING** — frost-free structure silhouette; **REUSABLE CLUSTER** — exploded branchlet, felt leaf pad, blossom and fruit variants; **OVERLAY OFF / ON** — two matched winter crops, same branches without and with the removable frost dressing |

Review: compare landmark forks and root flare across the four orthos, then across all seasons; ensure no crops, baseline drift, mirrored side panels, missing or misplaced labels, or style drift toward glossy plastic. At thumbnail scale the broad crown, clear space below and sparse warm fruit should distinguish T03 from T01/T02. Inspect the overlay pair for identical underlying geometry and the cluster panel for a visible branch attachment. Reject a pretty single illustration that hides the geometry.

## 2. Image-generation brief

Using the attached **Trees & Ground Cover** master, match the upper-right **T03 Orchard Apple Tree**: short strong warm-brown trunk, clear low fork, broad scalloped irregular moss-green umbrella with airy clustered edges, scattered matte russet-red apples. Design one little hand-built tree, like a carved wooden trunk dressed with layers of soft felt and embroidered leaves. Use muted botanical greens, warm brown wood, washed pink-cream blossoms, autumn ochre and warm red, pale winter frost. Light softly from one direction; use a neutral parchment ground and restrained shadows, not a landscape. No plastic shine, glow, dramatic perspective or objects in front of the roots.

Make a wide 4:3 production sheet with distinct panels and these exact short labels. Top row **FRONT, REAR, LEFT, RIGHT**: true orthographic views, identical scale, one ground line, late-summer canopy. Middle row **SPRING, SUMMER, AUTUMN, WINTER**: four equal three-quarter views of that *same* tree; tiny pale blossoms in spring, full greens and some small blushed fruit in summer, warm red apples and gold/russet thinning foliage in fall, naked boughs with restrained frost in winter. Final row **BARE BRANCHING, REUSABLE CLUSTER, OVERLAY OFF / ON**: unobstructed fork map; one sample branchlet with detachable-looking foliage, flower and fruit components; paired identical bare boughs without and with frost dressing. Keep the tree in-frame in every full view; carry the trunk lean, fork pattern, crown footprint and open sky gaps through the whole sheet. Do not borrow the other trees' silhouettes. Do not add a background, decorative lettering, new species or gameplay elements.

## Generation and review record

**Output.** Generated by Momo using ChatGPT ImageGen, from the pinned Trees & Ground Cover master and the visual brief above (condensed and clarified for the render). The exact reviewed PNG is [T03-species-turnaround-r01.png](../../environment/T03-species-turnaround-r01.png), 1536 × 1024, 2,881,489 bytes, SHA-256 `5b42f417527051e515058248ee57d86b31bcf8b945dcb478048f4e73e7dbc14a`. No retouching or removal of the historical “r01 DRAFT” caption after review.

Founder artistic verdict: approved.

Serena Sonoma, December 20, 2026, 12:22 a.m. Pacific: approved the exact T03 PNG returned in her Dot conversation and requested that it be accepted in both Studio and GitHub. Approval applies to the artwork, not measured orthographic views or production validation.

**Agent review:** `appearance reference`. The low crown, carved trunk, rose apples, four seasons, bare branching, reusable parts and frost pair are present. The two side views are too similar to establish distinct true orthographics. Accept the illustration unchanged; resolve side depth and exact branch/root geometry in the technical blockout when that work is authorized. No model, textures, technical clearance, game change or runtime acceptance is recorded.
