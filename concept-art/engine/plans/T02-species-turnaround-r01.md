# T02 — Lantern Willow | Species turnaround r01

- Status: `approved` (2026-12-10). The founder replied "Approved!" in the Claude Code planning session to the request to approve T02 Lantern Willow plan revision r01 at commit `f4ee4c2cf5c81b3363e3cab377a1a50603bd81da` for image generation. That commit is the immutable approval target. Prepared 2026-12-10 by Claude Code under the cross-agent planning and image-generation handoff pilot. Plan approval is not artistic acceptance of the output, production validation, or authorization to spend or transfer restricted references.
- Category: tree / species turnaround. Asset code T02 (existing master-sheet ID; retained).
- Intended output: `T02-species-turnaround-r01.png`, proposed destination `concept-art/environment/T02-species-turnaround-r01.png`. Register the actual location and checksum only on delivery.
- Previous revision: none. This is the first T02 plan; no earlier individual T02 sheet exists in the inventory, and none was searched for or used.
- Structured brief: [T02-species-turnaround-r01.json](T02-species-turnaround-r01.json).
- Source repository revision: main at `48eff372fa4ad9037ec212979ef180fd85e1321f`. Governance check (`python3 governance/check.py`, full history) reported 29 non-main heads checked and the branch register and instruction entry points in agreement. No other T02 plan or active T02 assignment exists under `concept-art/engine/plans/`.

---

## Part 1 — Production specification

### 1. Canonical sources (pinned at `48eff37`)

| Source | Role |
| --- | --- |
| `concept-art/engine/README.md` | Concept Engine contract, attachment-first fast path, cross-agent handoff, plan persistence and approval gate |
| `concept-art/engine/coverage.json` (`tree`) | Required panels: front, rear, left, right on one ground line; three-quarter; four seasons; bare branching; reusable cluster; overlay off/on |
| `concept-art/README.md`, `concept-art/manifest.tsv` | Inventory and intake record for the master sheet |
| `design/visual-spec.md` sections 1, 2 and 5 | Celestial Folkcraft identity, four required seasons, three composable layers (core season, cozy decor, holiday decor), production-aware coverage |
| `design/game-design.md` (plants paragraph) | Canonical working name: "lantern willows (drooping lavender by water)"; palette anchors |
| `design/playable-slice-decisions.md` D-017 | Trees step aside: whole-tree stipple fade, walk-through, trees still exclude undergrowth; shake rocks the tree about the foot of its trunk |
| `research/hybrid-asset-production-plan.md`, Negative Space and Articulation Protocol (D-019) | Negative Space and Articulation Protocol; vegetation row: preserve branch gaps, foliage separations, arches and cavities; segment wind/seasonal parts |
| `asset-foundry/materials/library.json` | Starter palette and recipes (`painted-wood`, `felt-foliage`); unaccepted starting points |
| `concept-art/engine/plans/T01-species-turnaround-r01.md` | Series precedent for sheet layout, labelling and overlay handling; not an identity source for T02 |

### 2. Reference custody and identity

**Direct identity source.** The founder attached the Trees & Ground Cover master to this request (attachment name `19E0A7B5-11C8-4B38-A6F9-195EF1C4D056.png`, 1536 × 1024 PNG). Its SHA-256, computed locally from the attachment, is `bf5fa1fce983e0bb4380412f42d63a434569dc67b22ae96ed8c48f599c9bddd6`, which matches the registered repository copy `concept-art/environment/trees-and-ground-cover.png` (manifest line 61, committed in `25929274616519fa4f2bcbceeb828b6eec204a8b`). The attachment and the repository file are therefore the same bytes. T02 sits top centre of the sheet; it was inspected at full view and in two enlarged crops (whole tree, x 520–880 / y 110–395; trunk and base, x 560–800 / y 250–395). Grass, cattails, stones, the small pool and fallen petals around its base are context, not part of the asset.

**Printed caption.** "Cascading lavender foliage, sweeping branches and delicate pendant-shaped leaves."

**Observed identity anchors.**

- Silhouette: a broad bell or umbrella. The crown top is a soft double dome, seen in FRONT, a lower rounded hump on the viewer's left and a slightly taller hump at the viewer's centre-right, with a shallow saddle between. From the dome, long strands fall almost to the ground on both outer edges, so the whole tree reads wider at the hem than at the shoulder.
- Front parting: the strands part in the lower centre, opening a window through which the trunk, its fork and the root flare are clearly visible. The interior under the dome is a shaded, hollow room, not a filled mass.
- Strands: each is a hanging chain of overlapping pendant leaves, two-ranked and alternating like a herringbone, tips rounded and pointing down and slightly outward, tapering to a single small leaf at the end. Strands vary in length; outer strands are longest, those over the parting are shorter.
- Colour: warm pink-lilac and orchid on light-facing leaves, mauve and plum on interior strands, pale blush-cream on the lightest edges. The overall read is lavender with a rosy warmth, never blue-violet.
- Trunk: stout, slightly leaning, twisting from lower left to upper right, with deep vertical grain grooves and soft sage moss patches low on the viewer's left. It forks at roughly 0.40H: one leader climbs steeply into the taller dome, and a long limb sweeps out to the viewer's right almost horizontally before arching up and over. A lesser branch leaves the leader on the viewer's left around 0.60H.
- Roots: a pronounced flare with about five root toes, the strongest reaching to the viewer's left and right; the right roots grip toward the water's edge.
- Bark colour: warm umber with a mauve undertone in the grooves.

**Name resolution.** "Lantern" names the pendant leaf form, not a light. The core tree has no lanterns, bulbs or glowing parts in any season. Real lanterns appear only in the removable cozy overlay (§7), where small paper lanterns echo the leaf shape. This keeps the species from drifting into a fantasy light-tree and keeps its night look consistent with the other trees.

**Sampled colours (observation, not exact final values).** Median-cut sampling of the attachment's foliage and trunk regions returned blush `#F6C6CE`, pale lilac `#D5A5C0`, orchid pink `#ED9EBC`, orchid `#C480B4`, lilac-mauve `#AD79AC`, plum `#97598F`, deep plum `#633B53`, peach-cream highlight `#F5DBCD`; bark `#67443B`, `#906351`, `#A87F6C`, mauve-grey `#7A5E57`. The deepest plum and the peach highlight partly record the illustration's lighting; the palette in §5 converts them into intrinsic surface colours.

**References not used.** No earlier individual T02 art exists. CF-01, CF-05A, CF-06A and CF-06B were not fetched or inspected; the written season and material standards cover what they would add, and the attached master settles identity. The registered T01 production sheet (`concept-art/environment/T01-cloudblossom-tree.png`) was not opened; the founder may attach it to the generation chat as a layout reference only (§11).

**Unresolved constraints.** None blocks this plan. The unseen sides, rear parting and branch topology below are proposed design decisions that extend the single supplied view, and the founder's approval of this plan approves them.

### 3. Design anchors and branch map

All measurements use H = 1, ground to crown top, as a drawing ruler. They are provisional artistic proportions, not game units.

| Anchor | Value |
| --- | --- |
| Crown width (front) | about 1.35H at the hem of the outer strands; about 1.20H across the dome shoulders |
| Crown depth (side) | about 1.10H at the hem; slightly oval in plan, wider than deep |
| Dome tops | in FRONT, taller dome 1.00H at the viewer's centre-right; lower dome 0.92H at the viewer's left; saddle 0.88H |
| First fork | about 0.40H |
| Sweeping limb B1 | leaves the fork near 0.45H, runs near-horizontal around 0.52H, reaches about 0.45H from the trunk axis before arching up into the dome |
| Trunk | about 0.13H wide at 0.20H height; lean and twist as observed |
| Root flare | about 0.38–0.40H across, five root toes |
| Outer strand tips | 0.06–0.12H above ground; never touching ground or water |
| Front parting | from ground to about 0.50H, about 0.30H wide at the hem, narrowing upward |
| Strand length | 0.25–0.75H; longest at the outer hem, shortest over the parting |
| Strand width | 0.05–0.07H at its top, tapering to one leaf |
| Pendant leaf | 0.035–0.05H long on outer strands, smaller toward tips |
| Player silhouette | provisional 0.40H, same as T01 for series consistency; confirm against the game |

**Branch IDs** (keep fixed across every view and season):

- **B0** trunk and main leader, climbing into the taller dome.
- **B1** sweeping limb, the long near-horizontal arm reaching to the viewer's right in FRONT.
- **B2** lesser branch leaving B0 toward the viewer's left in FRONT, around 0.60H.
- **B3** near arch, curving toward the viewer over the front parting.
- **B4** far arch, toward the rear.

Each arch subdivides into thinner arching twigs. Strands hang only from the **undersides** of arches and twigs, at defined hanger points.

**Strand groups** (curtain zones, named by the viewer's side in FRONT): **SF** front (split by the parting **P**), **SL** viewer's left, **SR** viewer's right, **SB** back. Proposed rear: the back curtain is fuller than the front, with a narrow secondary parting **P2** offset to the rear-right so the trunk reads from behind too. Both profiles show the trunk only as a shadowed shape through gaps between strands.

**Front** is the supplied facing. LEFT, REAR and RIGHT are true 90°, 180° and 270° rotations of one tree, never mirrors. Panel names LEFT and RIGHT mean the views from the viewer's left and right of FRONT; label them consistently.

### 4. Seasonal identity

The trunk, roots, B0–B4, twig arches, hanger points and **strand spines** are one fixed skeleton through all four seasons. Each strand spine is a thin, persistent weeping whip; seasonal leaf modules attach along it. The season changes what clothes the spines, not where they hang.

| State | What the viewer sees | Colour direction |
| --- | --- | --- |
| Spring | Fresh growth. Leaves clothe roughly the upper 60% of each spine; the lower spine shows as a fine bare whip, so the curtain is airier and more of B0–B4 and the interior room are visible. Young leaves are smaller, paler and mixed with soft green. Tiny cream catkin-buds sit along the arches. | Blush, pale lilac, young sage leaves, cream buds |
| Summer (identity) | The master silhouette: full cascading curtain, every spine fully leafed to its tip, outer hem near the ground, front parting clear. | Orchid and lilac-mauve leaf faces, cool lavender undersides, plum interior strands, blush light-facing tips |
| Autumn | Species-specific leaf loss: leaves drop from the tips upward and from the outer hem inward, so strands look shortened and gappy, exposing bare whip ends. Remaining leaves turn honey-gold and dusky rose with some lingering mauve. Fallen leaves are a separate effect, not part of the tree. | Honey amber, dusky rose, faded mauve |
| Winter | Bare. The curtain survives as a sparse fringe of golden-ochre weeping whips still reaching toward the ground, beaded with frost. Small snow caps on the upper surfaces of B1–B4 and the dome twigs; lavender shadows. Beautiful without decoration. | Golden-ochre whips, pearl frost, lavender shadow, bark unchanged |

Winter is not a snow-covered blob: snow sits only on upward-facing surfaces, and the whips stay visible as separate lines.

### 5. Palette and materials

Proposed swatches derive from the observed master and the canonical anchors (`#FFF3DF` parchment, `#4A3F5C` mulberry, `#A99BC9` lavender, `#C96872` rose, `#91AA78` sage, `#E8BD77` amber, `#87BDBD` teal, `#E8E4F5` pearl). They are not approved final materials.

| Swatch label | Value | Source |
| --- | --- | --- |
| Blush tip | `#F6C6CE` | observed |
| Pale lilac | `#D5A5C0` | observed |
| Orchid | `#C480B4` | observed |
| Lilac-mauve | `#AD79AC` | observed |
| Plum interior | `#97598F` | observed (interior leaf colour, not painted shadow) |
| Leaf underside | `#A99BC9` | canonical lavender |
| Stitched midrib | `#F5DBCD` | observed highlight reused as intrinsic vein colour |
| Spring young leaf | `#A6BD90` | proposed, from T01 plan and sage family |
| Catkin bud | `#FFF3DF` | canonical parchment |
| Autumn honey | `#E8BD77` | canonical amber |
| Autumn dusky rose | `#C98A93` | proposed |
| Autumn faded mauve | `#9C7387` | proposed |
| Winter whip | `#C9A06A` | proposed golden-ochre |
| Frost and snow | `#E8E4F5` | canonical pearl |
| Winter shadow | `#A99BC9` | canonical lavender |
| Bark deep | `#67443B` | observed |
| Bark mid | `#906351` | observed |
| Bark light | `#A87F6C` | observed |
| Bark groove (mauve) | `#7A5E57` | observed |
| Moss | `#91AA78` | canonical sage, muted |

**Material language.** Trunk and branches are painted wood with deep vertical carved grain following each limb, matte; starter recipe `painted-wood` (roughness 0.75, unqualified). Pendant leaves read as cut felt with a fine stitched midrib, soft microfibre surface, no shine; starter `felt-foliage` (roughness 0.82) retinted to the leaf palette. Upper leaf faces are warm orchid and lilac; undersides are cooler lavender, which gives the curtain depth when strands turn in the breeze. Moss is a soft felt patch, low on B0. Winter whips are thin painted wood in golden-ochre. No plastic gloss, wet sheen, photorealism, glitter or emissive leaves.

**What is geometry and what is surface.** Real geometry: trunk, roots, B0–B4, twig arches, strand spines, and individual leaf shapes on outer and parting-edge strands where they define the silhouette. Repeatable geometry: the strand module and its leaf modules, instanced with controlled rotation and length variation; interior strands may use simplified leaf cards. Surface maps: bark grain and groove normal detail, felt microfibre, stitched midrib, moss. Emissive: none on the tree; only overlay bulbs and lantern glow. Particles: drifting spring petals, falling autumn leaves, snow, frost sparkle (none required on the sheet beyond a labelled note).

### 6. Negative space and articulation (D-019)

**Required negative spaces** (must stay open in concept, blockout, source mesh and export):

1. **Front parting P** and rear parting P2, showing the trunk.
2. **The interior room**: open, shaded space beneath the dome between trunk and curtain. The crown is a shell of strands, not a solid volume.
3. **Slivers between strands** across the whole curtain. It must read as many separate strands, never one continuous sheet.
4. **Hem clearance**: a clear gap between every strand tip and the ground or water surface.
5. **Fork gap** between B0 and B1, and the open arc under B1.

**Permitted contacts.** Leaves overlap within a single strand. Strands may touch where they hang close at the top of the dome. Bark connects only where branches actually join.

**Prohibited bridges.** Strands fused side to side; strands welded to the trunk; tips merged into ground, roots or water; a webbed or inflated canopy that closes the interior room.

**Moving parts.**

- **Strands (primary).** Each strand hangs from one hanger point on an arch underside and sways as a pendulum, with more movement toward the tip. Adjacent strands must stay visually separate at modest breeze amplitude; strands at the parting must not swing across it or into the trunk. Recommended route: vertex sway weighted by distance from the hanger (stored per vertex), static under reduced motion. A short bone chain per strand is an alternative only if measurement shows vertex sway is inadequate. The sheet shows a REST and a BREEZE silhouette as indication, not approved amplitude.
- **Whole tree.** The existing shake rocks the tree about the foot of its trunk (playable-slice decisions). Strands should lag slightly behind the rock. Pivot at local ground contact; the tree stands along the planet's surface normal.
- **Attachment points.** Strand hangers on arch undersides; overlay sockets on arch top surfaces and at the B0/B1 fork. No attachment on the strands themselves except festive ornaments hung from winter whip tips.

No skeletal character rig is needed for the trunk and branches; they are static geometry. Articulation is not applicable to the woody skeleton, for that reason. It is applicable to strands and to overlay pendants, and both must be checked in motion.

### 7. Overlay layers

Overlays are removable display layers of the required decor system (visual spec, seasonal environment section), not seasons and not rewards.

- **Cozy (non-winter).** Five to seven small warm paper lanterns, each a rounded teardrop echoing the pendant leaf, hung on fine cords from arch tops so they fall **within the gaps between strand groups**, chiefly at the edges of the front parting and along the outer hem. One thin fairy-light thread may follow B1. Show unlit and lit; lit is a low warm amber glow local to each lantern, no global bloom, no flashing.
- **Festive (winter).** Warm string lights wound along B1–B4 and the upper portion of a few whips; a handful of small felt or glass baubles in muted rose, honey and pearl hanging from whip tips; one ribbon bow at the B0/B1 fork. Removable, never floating, never welded into bark.
- **Static alternative.** Each lit state has a non-animated equivalent; the sheet notes it with a small label.

### 8. Sheet layout — one landscape production plate

Preferred 3:2 landscape at the highest practical resolution. Parchment `#FFF3DF` ground, muted mulberry `#4A3F5C` serif headings, restrained botanical border outside the artwork, neutral diffuse light from no strong direction, soft contact shadows. Short printed labels outside silhouettes, generous gutters, nothing cropped. Each comparative row uses one fixed scale and a shared ground line. Title: **T02 — Lantern Willow**, subtitle **Species Turnaround · Celestial Folkcraft Production Study**.

| Band | Panels and framing |
| --- | --- |
| A (top, ~33%) | **FRONT / LEFT / REAR / RIGHT / 3/4**: five complete summer trees, equal height on one root baseline, no scenery. Four orthographic, the last a front three-quarter at about 40°. B0–B4, root toes, dome humps, parting P and P2 consistent across rotations. |
| B (~26%) | **SPRING / SUMMER / AUTUMN / WINTER**: the same front three-quarter camera and scale, same skeleton, spines and ground origin, per §4. |
| C (~26%) | **BARE BRANCHING** (front and side bare skeleton with B0–B4 labelled, spines shown as fine lines, small top-down map of arches, parting and pivot). **STRAND BUILD** (exploded: arch twig → hanger point → strand spine → leaf pair → single pendant leaf in face, profile and underside; summer strand, spring strand, autumn thinned strand, winter bare whip with frost beads; a small REST / BREEZE strand pair). **MATERIALS** (swatch chips labelled as in §5, plus small bark, felt leaf and moss samples with a one-word map role each: colour, normal, roughness). |
| D (bottom, ~15%) | **OVERLAY OFF / COZY ON / WINTER OFF / FESTIVE ON** as small identical-angle pairs with a lantern-socket and unlit/lit inset. **POND EDGE**: the tree on a low bank, roots gripping, strand hem clear of still teal water, a soft reflection. **SCALE / WANDER / LOOK CLOSER / LITTLE UNIVERSE**: player silhouette at 0.40H beside the tree, then three silhouette reads at shrinking size. |

If a generator cannot fit every panel legibly, keep the coverage and produce supplemental panels after review; do not omit a required view or present a partial sheet as complete.

### 9. Production approach (for the later 3D assignment)

Blender-led construction. Build the woody skeleton first as tapered curves or meshes with a shaped root flare; place hanger points on arch undersides; then build one strand module (spine plus leaf modules) and distribute instances with controlled length, rotation and density variation. Keep the open blockout (skeleton plus bare spines) as the Gate 1 technical reference before any dense foliage. Seasonal leaf modules, winter frost and snow caps, and overlays are separate parts; falling leaves, petals and snow are effects. Never use a whole-tree fused mesh, global voxel remesh or felt shell that closes the room, parting or strand slivers.

D-017 applies to the whole tree, curtain included. The willow's curtain makes it the strongest camera occluder of the six trees, and it stands by the water near the dock, so the stipple fade must cover trunk, strands, overlays and snow together. Trees still exclude undergrowth beneath them. No collider blocks movement.

PlayCanvas handoff: editable `.blend`, clean component names, stable ground pivot, portable GLB with PBR maps (base colour, tangent-space normal +Y, linear ORM; vegetation non-metal), instancing and LOD derived only after a baseline. No triangle, texture or frame-rate budget is set here without representative game and phone measurement. Follow Asset Foundry staged checks. No mesh, rig, GLB, code change or production acceptance is part of this plan.

### 10. Restrictions and permitted variation

May vary, and only as labelled: view, season, overlay state, rest versus breeze, and strand density within a season. Must not vary: root map, B0–B4, hanger positions, dome profile, parting P and P2, pendant leaf shape, lavender-orchid identity.

Do not add: built-in lanterns or glowing leaves in the core tree; blossoms, fruit or catkin tassels in summer; wisteria racemes, grapes-like clusters or a generic weeping willow with green blade leaves; blue-violet or neon purple; a filled or inflated canopy; strands touching ground or water; permanent holiday dressing; other trees, characters or scenery in isolated views; any invented gameplay.

### 11. Review criteria

- Count and read every label against §8. All five turnaround views, four seasons, bare front and side, strand build with rest/breeze, swatch chips, four overlay states, pond edge and four scale reads are present. Reject mirrored side views, cropped hems or roots, overlapping labels.
- Compare with the attached master: double-dome bell silhouette, front parting showing the trunk, herringbone pendant-leaf strands, rosy-lavender colour, leaning twisting trunk with a near-horizontal sweeping limb, moss, five-toed root flare.
- Check B0–B4, parting positions and dome humps across all rotations and seasons; the skeleton must not change between seasons.
- Check negative space at thumbnail and zoomed scale: interior room open, strands separate, hem clear of ground and water, no fused curtain.
- Check that winter is beautiful undecorated and that overlays read as removable attachments.
- Check materials: matte painted wood, felt leaves with stitched midrib, no gloss or glow outside overlays.
- Artistic review is separate from plan approval and from Asset Foundry production gates. Correct failed panels individually where possible. Record the actual output hash and review on delivery.

---

## Part 2 — Image-generation brief

Attach the Trees & Ground Cover master before using this prompt. The words below do not load any image.

**Reference roles.** Image 1 (required): the Trees & Ground Cover master. Use only the tree labelled T02 Lantern Willow (top centre) as the identity source; ignore the other trees, the grass studies, the border branches, and the pool, cattails and stones around T02. Image 2 (optional): the T01 Cloudblossom production sheet, for layout, typography and panel style only; do not borrow its tree.

**Prompt.**

> Create a professional Where Stars Hatch production concept sheet titled **"T02 — Lantern Willow"** with the subtitle **"Species Turnaround · Celestial Folkcraft Production Study"**. Landscape 3:2, fine warm parchment background, muted mulberry serif labels, a restrained botanical border outside the artwork. Neutral, even, soft light with gentle contact shadows; no dramatic lighting.
>
> **The tree.** Match the T02 Lantern Willow in the attached master exactly. A broad bell-shaped weeping tree: a soft double-domed crown (one slightly taller hump, one lower) from which long hanging strands fall almost to the ground, wider at the hem than the shoulders. Each strand is a chain of small overlapping pendant-shaped leaves arranged in an alternating herringbone, rounded tips pointing down and slightly outward, tapering to a single small leaf. Colour is a warm rosy lavender: orchid and lilac-mauve leaf faces, cooler lavender undersides, plum on inner strands, pale blush on the tips. The strands part at the front centre to reveal a stout, slightly leaning, twisting warm-brown trunk with deep vertical carved grain, soft sage moss low on one side, and a five-toed root flare. At about 40% of the height the trunk forks: one leader climbs into the taller dome, and one long limb sweeps out almost horizontally before arching up. Under the dome is an open, shaded hollow, not a solid mass. The curtain is many separate strands with thin gaps between them, never one sheet, and every strand tip stops clearly above the ground. The tree has no lanterns, bulbs or glowing parts; "lantern" describes the leaf shape.
>
> **Style.** Handcrafted miniature: matte painted wood, leaves like cut felt with a fine stitched centre vein, soft tactile surfaces. No plastic shine, photorealism, thick black outlines, glitter, neon purple, blue-violet, wisteria flower clusters, green blade-leaved willow, or a puffy solid canopy.
>
> **Row 1 — labelled FRONT, LEFT, REAR, RIGHT, 3/4.** Five complete summer trees, the same height on one shared ground line, no scenery. FRONT matches the master. LEFT, REAR and RIGHT are true rotations of the same tree, not mirror images. The rear has a fuller curtain with a narrow parting offset to one side. 3/4 is a front three-quarter view showing crown depth. Keep the trunk fork, the sweeping limb, the dome humps and the root toes in consistent positions across all five.
>
> **Row 2 — labelled SPRING, SUMMER, AUTUMN, WINTER.** The same tree from the same three-quarter angle and scale; trunk, branches and strand positions identical in all four. SPRING: airy fresh growth, smaller paler lilac and soft green leaves covering only the upper part of each strand, the lower strands showing as fine bare whips, tiny cream buds along the branches. SUMMER: the full curtain exactly like the master. AUTUMN: leaves turned honey-gold and dusky rose with a little faded mauve, strands thinned from the tips upward, some bare whip ends showing. WINTER: no leaves; a sparse fringe of thin golden-ochre weeping whips still hanging toward the ground, beaded with frost, small snow caps only on the tops of branches, soft lavender shadows. Winter is beautiful and undecorated.
>
> **Row 3 — three labelled groups.** **BARE BRANCHING**: the bare skeleton from front and side, hanging strands shown as fine lines, branches labelled B0 trunk/leader, B1 sweeping limb, B2 side branch, B3 near arch, B4 far arch, plus a small top-down map showing the arches, the front parting and the ground pivot. **STRAND BUILD**: an exploded diagram reading branch twig → hanger point → strand spine → leaf pair → single pendant leaf (face, profile and underside), then four strands side by side labelled summer, spring, autumn and winter whip, and a small pair labelled REST and BREEZE showing a strand hanging still and gently swung from its hanger. **MATERIALS**: labelled swatch chips — Blush tip #F6C6CE, Pale lilac #D5A5C0, Orchid #C480B4, Lilac-mauve #AD79AC, Plum interior #97598F, Leaf underside #A99BC9, Stitched midrib #F5DBCD, Spring leaf #A6BD90, Catkin bud #FFF3DF, Autumn honey #E8BD77, Autumn rose #C98A93, Faded mauve #9C7387, Winter whip #C9A06A, Frost #E8E4F5, Bark deep #67443B, Bark mid #906351, Bark light #A87F6C, Bark groove #7A5E57, Moss #91AA78 — with small bark, felt-leaf and moss texture samples.
>
> **Row 4 — small panels.** **OVERLAY OFF / COZY ON**: the summer tree plain, then with five to seven small warm paper lanterns shaped like rounded teardrops hanging on fine cords in the gaps between strands, plus an inset of one lantern unlit and softly lit. **WINTER OFF / FESTIVE ON**: the winter tree plain, then with warm string lights along the branches, a few small baubles in muted rose, honey and pearl hanging from whip tips, and a ribbon bow at the fork. Lights glow softly and locally. **POND EDGE**: the tree on a low bank with roots gripping the edge, the strand hem clearly above still teal water, a soft reflection. **SCALE / WANDER / LOOK CLOSER / LITTLE UNIVERSE**: a small neutral human silhouette about 40% of the tree's height standing beside it, then the tree as three silhouettes at decreasing size.
>
> Keep every panel labelled, uncropped and unobstructed, with clear space between panels and labels outside the artwork. The same roots, trunk, branches, strand positions and leaf design throughout. No other trees, characters, fruit, flowers, built-in lanterns or holiday decoration in the core turnaround and season rows.

---

## Handoff

- Saved plan: `concept-art/engine/plans/T02-species-turnaround-r01.md`, revision r01, with `T02-species-turnaround-r01.json`. The immutable plan commit is given in the handoff message after saving, not inside this file.
- Approval status: `approved` 2026-12-10 for r01 at `f4ee4c2`; recorded above. Do not request approval again for this revision.
- Attach for generation: the Trees & Ground Cover master (`concept-art/environment/trees-and-ground-cover.png`, SHA-256 `bf5fa1fce983e0bb4380412f42d63a434569dc67b22ae96ed8c48f599c9bddd6`), required. Optionally the T01 production sheet (`concept-art/environment/T01-cloudblossom-tree.png`) as a layout reference only.
- Blockers: none.
- Next action: see the generation and review record below. No generation, spending, external transfer, 3D construction or deployment is authorized by this plan.
- Compiler: `node concept-art/engine/brief.mjs concept-art/engine/plans/T02-species-turnaround-r01.json` was run in a checkout at `48eff37` and passed schema validation (formatting only; it establishes neither artistic nor runtime acceptance).

## Generation and review record

**Corrected artwork and founder acceptance · December 20, 2026.**

- [`T02-species-turnaround-r01-corrected.png`](../../environment/T02-species-turnaround-r01-corrected.png): 1536 × 1024 PNG, 2,447,938 bytes. SHA-256: `c237491c7f254f5da9a3804451405e545a544815011bbc82add943f5276521bf`.
- [`T02-species-turnaround-r01-branch-and-palette.png`](../../environment/T02-species-turnaround-r01-branch-and-palette.png): 1440 × 1120 PNG, 158,459 bytes. SHA-256: `bab3dbdd795614071b0f99a63f5f21532e6f2af17b54b2d9af0e02b07553ecd2`.

- Approved output: `concept-art/environment/T02-species-turnaround-r01-corrected.png`
- Approved output: `concept-art/environment/T02-species-turnaround-r01-branch-and-palette.png`

Founder artistic verdict: approved.

**Agent review:** `appearance reference`. Momo and independent reviewer Selvedge inspected both exact images and determined they work as a pair. The lavender curtain and twisting trunk remain; the bare branches, folded paper lanterns, and distance views were corrected. The companion is authoritative for branch identifiers, partings, pivot, and actual palette values where raster microtype is ambiguous.

Scope: exact paired r01 concept art only, under the unchanged approved plan at `f4ee4c2cf5c81b3363e3cab377a1a50603bd81da`. The sheet's rotations are appearance targets, not geometry. No Blender, Foundry, motion, game or runtime approval.

## Historical generation and review record · December 10, 2026

**Output.** Generated in ChatGPT from Part 2 and supplied by the founder to the Claude Code session on 2026-12-10 (attachment `2FC7458B-30F9-4044-8B22-BFA63690F8CB.png`). Registered as `concept-art/environment/T02-species-turnaround-r01.png`, 1536 × 1024 PNG, 2,971,142 bytes, SHA-256 `2ca33273a647317e8be5f4b724f7f487369cf66b30c73fa983e42a879dacac49`.

**Agent review against §11** (Claude Code, 2026-12-10, visual inspection of the full sheet and enlarged band crops; no measurement): `needs correction` in specific panels. Founder artistic verdict: pending.

Present and faithful: all five turnaround labels; four distinct seasons on a recognisably shared trunk; spring leafing on the upper strands with bare lower whips; autumn thinning from the tips; winter golden-ochre whips with snow only on branch tops; strand build with hanger point, spine, leaf pair, single leaf face/profile/underside, four seasonal strands and REST/BREEZE; all 19 swatch names; cozy and festive overlays as removable attachments; pond edge with the hem clear of the water; scale with player at 0.40H. Strands read as separate, hems clear the ground, no built-in lanterns or glow in core rows, no blossoms or fruit.

Corrections needed:

1. **BARE BRANCHING does not describe this tree.** It shows a generic upright deciduous skeleton with no arching hanger branches and no strand lines, and it does not match the turnaround trunk. Its key reassigns the branch IDs (B1 main leader, B2 secondary leader, B3 sweeping limb, B4 inner fork limb) instead of §3 (B1 sweeping limb, B2 side branch, B3 near arch, B4 far arch). ROOT PLAN (TOP) shows a root star instead of the arch, parting and pivot map. The WINTER panel is currently the better skeleton reference.
2. **Turnarounds are not true rotations.** The sweeping limb B1 appears side-on in FRONT, RIGHT and 3/4; in RIGHT it should be foreshortened toward the viewer, and REAR should show it to the viewer's left. REAR is as wide as FRONT where depth should be narrower, and its parting is central rather than offset (P2). Treat these four views as appearance targets and resolve geometry in the Blender blockout rather than by regeneration.
3. **Labels.** Header reads "PRODUCTON CONCEPT SHEET" and "CELESTIAL FOLKCAFT"; the Leaf underside hex is illegible. Some hex values are ambiguous at this resolution (B/8).
4. **Minor deviations.** The cozy unlit/lit inset shows a glass bulb rather than a paper lantern. LOOK CLOSER shows a leaf close-up and LITTLE UNIVERSE a grove ("forest density") instead of three shrinking silhouettes; the latter does not represent the planet-scale read.

Recommended correction: panel-level edits for items 1 and 3 (and optionally 4) against this plan; no new plan revision needed, since they restore approved content. No production, motion or runtime acceptance is implied.
