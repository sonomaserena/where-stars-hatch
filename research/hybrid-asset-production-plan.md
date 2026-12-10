# Where Stars Hatch — Hybrid 3D Asset Production Plan

**Status:** Proposed engineering handoff for Claude Code and Codex; §4.1 is a mandatory founder-approved production standard  
**Date:** December 8, 2026  
**Scope:** Game-wide asset authoring and validation; no production adoption, spending, external uploads, installations, or deployment authorized by this document alone.

## 1. Objective and authority

Establish a reusable, Blender-centered production workflow that uses Meshy selectively for draft geometry and material assistance, Blender for controlled editable masters, and PlayCanvas for mobile-first gameplay delivery. Prioritize emotional attachment, compelling gameplay, then artistic quality, consistent with Celestial Folkcraft. Reduce founder labor and unnecessary generation costs. Preserve the engine-independent game core.

Before acting, read the current `AGENTS.md`, `README.md`, `design/game-design.md`, `design/decisions.md`, `concept-art/README.md`, Phase 2B character pipeline research and accepted Claude Code Blender readiness closeout. Check current branch, assignments, existing masters, approved concepts, and asset ownership. Respect existing acceptances and active work. This proposal supplements those records; it does not supersede them. The current first playable slice remains the production priority. Do not reopen approved designs or initiate a parallel mass-production effort.

## 2. Tool responsibilities and selection

Choose the method per asset rather than requiring every asset to pass through both tools. Reuse or adapt an existing approved master when that is cheaper and preserves quality. Make a short, evidence-based routing decision before any paid operation.

| Asset class | Default route | Production rationale |
| --- | --- | --- |
| Companions (all growth stages) | Hybrid; Blender-led family masters | Meshy may help with novel organic anatomy; Blender maintains face, genetics, articulation and continuity. |
| Unique named residents | Hybrid when useful | Use concept-driven drafts, then correct proportions, deformation, garment clearance and expressive features. |
| Customizable player and recurring humanoids | Blender-first | Reusable bodies, skeletons, hair, clothing, shape keys and material interfaces require controlled topology. |
| Clothing, hair, hats, capes, glasses | Blender-first; Meshy for unusual decorative forms | Fit, attachment, clearance and movement matter; retain swappable components. |
| Cottages, homes and shops | Blender-first modular construction; selective Meshy details | Accurate scale, doors, interior spaces, roofs, openings, collision and navigation require control. |
| Furniture and interactive props | Hybrid or Blender-only | Separate moving parts, sockets, contact surfaces and interaction pivots. |
| Decorative hero props, sculptures and ornaments | Meshy-assisted | Complex unique forms may benefit from image-based drafts; refine in Blender before release. |
| Trees, bushes, flowers and foliage | Blender procedural kits; Meshy selectively | Variation, seasonal swaps, wind movement, instancing and predictable performance. |
| Rocks, logs, mushrooms and organic clutter | Meshy-assisted or procedural | Reuse a small set of prototypes and controlled variations. |
| Planet, terrain, paths, modular walls/floors | Blender procedural or code-driven | Exact dimensions, seams, traversal, collision and repeatable construction. |

Use Meshy only when it is expected to save net effort compared with a Blender-only approach. Reject a generated draft early if correcting it would exceed the cost of rebuilding. Use commercially cleared inputs and outputs only.

## 3. Capability and spending preflight

- Verify actual Blender execution, version/build, embedded Python, glTF exporter, render capability, working disk and memory. Refer to the accepted readiness audit; it reports a prior CPU-only Blender 4.3.2 environment and documented qualifications, not a guarantee of today's environment. Do not silently install or provision infrastructure.
- Inspect whether Meshy MCP, CLI or API is already available and authenticated. Prefer the official supported interface that works in the actual Claude Code environment. Remote MCP supports account authentication and balance checks; a remote tool returning a URL does not prove local file retrieval works. Verify a permitted retrieval path before generating. If user authentication or file transfer is needed, request only that action. Never expose API keys in chat, git, logs or generated assets.
- Official connection example (only if authorized and no existing equivalent connection): `claude mcp add -s user --transport http meshy https://mcp.meshy.ai/mcp`, then use `/mcp` to authenticate. Cloud sessions may have different authentication and persistence constraints. Do not remove an existing working integration without permission.
- Check balance without spending; record live cost estimates, plan/license rights, account retention and privacy terms, allowed uploads, task model/version and output formats. Obtain explicit founder authorization for credit-consuming tasks, external transfers and any new expenditure, with a maximum credit allowance and retry limit. No unbounded retries, parallel batches or automatic purchases. Check actual remaining allowance before every new task.
- Inspect existing repository assets and verify required bytes and hashes. Newly approved companion sheets discussed in chat may not be committed. Ask for missing references once or provide a consolidated list of required files; do not invent their contents or upload private art without authorization.

## 4. Repeatable asset workflow

1. **Asset brief:** assign stable asset ID; record approved source, reference revision, gameplay purpose, expected scale, camera distance, customizability, motions, interaction/collision requirements, route and acceptance tests. Distinguish reference concept approval from mesh approval.
2. **Reference prep:** isolate front, three-quarter, profile and back views of the same creature or object when useful. Remove labels, borders, swatches, expression panels and unrelated objects. Check that anatomy, markings and orientation agree. For any applicable asset, complete the mandatory open-reference/rest-pose and clearance preflight in §4.1 before generation or final modeling. For buildings, supply dimensions and layout separately; do not infer usable interiors from an exterior rendering. Preserve untouched source and document crops/edits.
3. **Draft:** create a Blender blockout or reuse a master; if authorized and beneficial, send only the needed reference images to Meshy (multi-image supports 2–4 images). Keep task ID, settings, spend, original output and license evidence. Inspect draft from multiple views; choose a candidate or stop rather than retrying blindly.
4. **Authoring in Blender:** import original geometry to an isolated working file; set scale, axes, origin, consistent naming and object hierarchy. Repair intersections, normals, UVs, silhouette and texture artifacts; retopologize where required. Maintain independently editable moving/customizable components and material slots. Use physically plausible textile/wood/ceramic materials and bake detail for runtime as appropriate. For static assets, avoid unnecessary rigs or topology work; correct only what matters to quality or gameplay.
5. **Rig and interactions:** Pass the §4.1 geometry gate before rigging or final assembly. create or adapt the relevant skeleton, weights, morph targets, pivots and sockets. Meshy rigging may assist eligible humanoids and quadrupeds; inspect pose and rigging compatibility. Never assume auto-rigging handles wings, frills, stylized sitting anatomy, expressive faces, garments or unusual bodies correctly. Author these in Blender if needed. Specify simple collision proxies separately. Preserve master rig and constraints; bake export-compatible motions.
6. **QA:** compare renders against approved references, front/side/back and ordinary phone camera. Verify geometry, UVs, deformation, material variation, attachment points, contacts, animation transitions and gameplay-specific actions. Validate GLB import and run in a private PlayCanvas test scene. Measure representative physical-device performance before claiming mobile readiness.
7. **Delivery:** Complete the §4.1 applicable gates and record build acceptance evidence; retain native `.blend` master, source references, original generated files, textures, scripts, export settings, asset manifest, test evidence and derived GLB. Use optimized runtime derivatives when justified; never replace the editable master with a compressed export. Keep gameplay semantics and genetic data outside engine-specific rendering assets. Commit bounded work and exact continuation notes per AGENTS.md.

### 4.1 Mandatory Negative Space and Articulation Protocol

**Status: founder-approved, effective December 9, 2026 (D-019).** This subsection is a binding game-wide production standard, including all subsequent builds, independent of the proposed pilot rollout or selected authoring tool. Apply it to each new, imported, regenerated or materially revised 3D asset. Reuse accepted unchanged assets with their existing evidence; do not rebuild the library indiscriminately. If a material defect is discovered in an older asset, record and resolve it before accepting the affected new or revised work. Do not disturb another active writer; adopt the protocol at the next safe checkpoint in ongoing work.

**Two references, one approved design.** Preserve the founder-approved artistic sheet and intended proportions, silhouette, attachment locations, materials and identity. Create and retain a derived technical production sheet, consistent single-view references, or equivalent editable Blender blockout where anatomy, clearances or usable cavities need clarification. For an articulated character, establish a suitable open rest pose with visibly separated appendages, legible joints and exposed attachment roots; a quadruped need not use a humanoid T-pose. For mechanical assets, establish components, pivot axes and travel; for static assets, show required holes, branch gaps and cavities. Use clean front, side and rear views (and detail or three-quarter views where useful); avoid conflicting views, contact shadows that look like bridges, occluding decorations and unrelated panels in generative inputs. A technical derivative is not a new artistic approval request when it preserves approved design. If the tool cannot reliably create the necessary reference, construct the blockout or components in Blender. Retain the intended final pose separately.

**Gate 1 — pre-generation / pre-modeling.** Record the approved reference revision, intended connections versus prohibited bridges, necessary negative spaces, moving parts, attachment roots, expected range of motion, and chosen modeling/rest pose and route. Inspect the technical inputs from relevant views before any credit-consuming operation or final geometry authoring. Do not feed a closed seated, curled, folded or occluded pose into whole-character generation when it conceals required moving geometry. If there is no suitable open reference, use Blender-led or independently generated components; do not rely on later rigging to separate a fused mesh. Static geometry without such requirements may record a concise reason this pose preparation is not applicable. Existing credit authorization, privacy and transfer restrictions remain in force.

**Gate 2 — geometry before rigging or final assembly.** Inspect solid/wireframe views, topology and cross-sections as useful. Verify intended gaps, cavity usability, attachment placement, component boundaries and absence of accidental bridges, intersections or fused surfaces. Use scripted component/adjacency checks, spatial clearance or intersection sampling where meaningful, alongside visual inspection; a single connected-component count is insufficient because legitimate anatomy can share a connected mesh. Preserve intentional root connections and choose separate objects, controlled continuous topology, retopology or modular pieces as appropriate. Avoid global voxel remesh, boolean union, welding, decimation, displacement or felt/fur shells that close required gaps; use local or component-wise operations when necessary. A failed draft must be repaired, rebuilt or rejected before rigging; repeated paid generation requires existing authorization and a justified route.

**Gate 3 — articulation, appearance and export.** Rig only the required controls, joints, weights, pivots, constraints and morphs after Gate 2. Restore the intended artistic pose through the rig or component transforms; maintain the original anatomy and attachment locations. Test relevant extremes, transitions and contacts for intended motion without unwanted stretching, sticking, clipping or deformation. Close contact and designed overlaps may be legitimate; unintended mesh bridges and movement-blocking intersections are not. Verify felt/fur, embroidery, materials, shells, accessories and other visual layers in motion as well as the bare geometry; appearance cannot conceal a geometry failure. Recheck after optimization/export, including GLB import in the actual runtime and representative game-camera views. Static assets use applicable assembly, cavity, silhouette, collision and runtime checks instead of an unnecessary rig.

| Asset class | Technical preparation and critical checks |
| --- | --- |
| Bunny companions (e.g. CH-28) | Extend floppy ears outward/up from their approved crown roots, separate all paws in a suitable standing rest pose, expose wing buds and tail. Preserve ear-root connections only as intended; ears must hang freely in the seated pose and lift independently. Test hop, idle, ear movement and sleep; preserve the original ear attachment rather than moving it to hide fusion. |
| Foxes and bears | Separate fore/hind limbs, expose tail, ears and buds/wings; maintain intended joints and family proportions. |
| Axolotls and winged Blooms | Expose separate gills, fins, limbs, tail and wing structures; use unfolded wings/fin-wings and test folding, flutter and flight where applicable. |
| Residents and player characters | Suitable A/T or other neutral pose; visible arm/leg clearances, hair, garment and accessory attachment interfaces; verify deformation and fit. |
| Clothing, hair and accessories | Expose openings and independent layers; check fit, swapping, sleeve/leg motion, and controlled separation or intentional contact. |
| Furniture, props and cottages | Model doors, drawers, lids, handles and moving panels independently when needed, with clear pivots; preserve openings, traversable interior volumes, collision and travel. |
| Vegetation, terrain and static scenery | Preserve design-critical branch gaps, foliage separations, arches, cavities and paths; segment wind/seasonal parts where necessary. No unnecessary rig or forced separation of intentionally solid geometry. |

**Build acceptance and evidence.** For every subsequent build, identify new or materially revised assets and record the three applicable gate outcomes (pass/fail/not applicable with rationale), reference/master revision, representative multi-view or geometry evidence, relevant motion/cavity tests and runtime export checks in the existing asset record or handoff. A failed or unverified applicable gate blocks acceptance of the affected asset; keep it out of the accepted build or explicitly mark it as an unfinished test fixture, and report the blocker. Do not require redundant founder sign-offs for routine technical checks. Preserve approved masters, record exceptions as blockers or seek explicit founder direction for a consequential deviation, and never claim automated enforcement or test results without evidence.


## 5. Family-specific companion production

Read design sections 4–5 and D-026 through D-029 (recorded on main as D-015 through D-018; renumbered on merge) and newer applicable decisions. Retain the approved hatchling identity and any accepted concept stages. Examine existing authorized masters before generating new ones; earlier Astral Bloom references do not authorize direct asset import. Use original work or explicitly authorized assets only.

Build a lineage contract for each of fox, bear, bunny and axolotl. Shared conventions within a family should cover face landmarks, material channels, naming, anatomy, skeleton semantics, movement and attachment interfaces. Distinct stage meshes or rigs are acceptable if evolution or deformation requires them; don't force one mesh or a morph-only transformation. Preserve stored celestial genetic profile across stages: colours, Moon markings, Mars tail type, side-specific Venus ornamentation, and strongest-contact wing motifs. Implement stage progression and portraits according to approved game design, with no new gates or paid growth.

Budlings need independently expressive wing buds, developed anatomy and carrying ability. Blooms need wings or fin-wings that open, fold, flutter, fly and shelter the creature while resting; separate axolotl gill veils from back fin-wings. Keep all stages lovable and visibly distinct without decorative appendages. Test walk/hop/wiggle, idle, head tilt, sleep/curl, affection, carrying, wing movement and flight where stage-appropriate. Include clothing fit and face consistency checks where supported by gameplay. Do not bake a single chart's decoration permanently into a universal base mesh. Validate alternate genetic profiles with synthetic fixtures.

## 6. Environment and reusable library

Create a small kit of reusable native masters and derived runtime assets as actual playable areas demand them. For cottages, use modular shells, roof/wall visibility strategy, floors, openings, doors, furniture and navigation/collision proxies. Preserve the approved cozy ordinary-room layout and exterior direction. Meshy may assist with a unique decorative façade or furniture item, not determine the traversable layout. Separate interactive pieces such as oven doors, drawers and handles. For foliage, make reusable trunks, branch/canopy clusters and seasonal material or geometry variants; test instancing and wind cheaply. For repeated props, reuse meshes/materials and controlled variants, not one paid generation per instance. Keep visual scale, texel density, silhouettes, material response and lighting coherent across assets.

## 7. Pilot and rollout — gated by actual production need

**Gate A: preflight and routing only.** Report existing asset readiness, missing references, tool connectivity, licensing/privacy, proposed pilot route, bounded credit request, and whether a current assignment would conflict. No generation yet.

**Gate B: one Fox Budling pilot, if founder-authorized and consistent with playable-slice priorities.** Use approved lineage art; compare a cheap Blender-only blockout/control with a Meshy-assisted candidate if justified within allowance. Produce one editable master and runtime export with core expressive movement. Verify the accessory-free silhouette, face, genetic variations, rig and phone-camera readability. Record real effort, task spend and cleanup effort. If a simpler route wins, use it. This is a proposed pilot, not an approval or instruction to interrupt existing work.

**Gate C: representative environment pilot.** When the playable slice needs it, choose one organic or ornamental prop and one modular/interactive asset (e.g., a tree and a cottage door/furniture piece). Compare authoring effort, reuse, interactions and rendering. No need for a new test if equivalent accepted evidence already exists. Test an ensemble scene rather than extrapolating from isolated assets.

**Gate D: selective expansion.** Following founder acceptance of the pilot scope, apply proven methods to assets required by current milestones. Complete companion lineages in dependency order as authorized; build resident, wardrobe and environment kits as required. Do not generate all eight remaining growth forms or every proposed object in advance. Stop and report failures or changed costs; resolve reversible details independently within scope.

## 8. Acceptance and mobile validation

- Art: recognizably matches approved concept, tactile Celestial Folkcraft materials, legible at ordinary phone distance and compelling up close; no fused details or obvious generative artifacts.
- Function: stable rig/weights and deformations, meaningful animation and transitions, accurate pivots, collision and contacts, reusable customization, and correct stage behavior where applicable.
- Technical: inspect topology, normals, UVs, material/texture counts, dimensions, bones, morphs, GLB validity and PlayCanvas import; document actual triangle counts and file sizes. Establish asset-class budgets with representative tests rather than inventing universal limits.
- Mobile: compare representative scene frame times, memory, draw calls, loading, thermal behavior and visual quality on target iPhone; distinguish measured device tests from desktop previews or emulation. Use instancing, LOD, atlases, baked detail and supported texture/mesh compression where tests justify them. Verify compressed runtime support before adoption.
- Evidence: founder visual/functional acceptance within assigned scope is sufficient for that scope. Record separate unmeasured conditions and genuine outstanding checks without reopening accepted work. No production-ready claim based only on a render or successful command.

## 9. Asset records and handoff

Use the founder-approved [Asset Foundry](../asset-foundry/README.md) (D-020) for new or materially revised assets: staged evidence records, local validation, recoverable checkpoints and bounded failure recovery. Expand reusable methods through actual authorized assignments. The existing acceptance and spending rules remain in force.

Use existing repository conventions rather than creating competing folders or parallel truth sources. If none exists, propose a lean manifest before creating a large directory structure. Each asset record should identify ID, category, family/stage, status, source references and revision, license, route, Meshy task/model/credit details if used, editable master and runtime paths/hashes, scale/rig/material contract, export settings, tests and unresolved issues. Keep credentials, player data and real chart fixtures out of git. Preserve generated originals privately; follow AGENTS.md for files over 100 MB, handoffs and one active writer per master. Record consequential decisions in `design/decisions.md` only when actually accepted.

**First response to founder:** give a concise preflight report with a proposed bounded pilot, route, cost/credit cap, required authorizations, dependencies, and the exact next step. State what is verified versus assumed. Do not start paid production simply because this plan was provided.

## References

Repository (check current revisions before work):
- https://github.com/sonomaserena/where-stars-hatch/blob/main/AGENTS.md
- https://github.com/sonomaserena/where-stars-hatch/blob/main/design/game-design.md
- https://github.com/sonomaserena/where-stars-hatch/blob/main/design/decisions.md
- https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2B-character-asset-and-mobile-rendering-pipelines.md
- https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-3/01-technical-readiness/claude-code-blender/accepted-closeout.md

Official tool documentation (reviewed Dec 8, 2026; recheck before implementation):
- Meshy integration: https://docs.meshy.ai/en/api/remote-mcp ; https://docs.meshy.ai/en/api/ai
- Meshy multi-image: https://docs.meshy.ai/en/api/v2/multi-image-to-3d
- Meshy rigging and checks: https://docs.meshy.ai/en/api/v2/rigging ; https://docs.meshy.ai/en/api/v2/rigging/check
- PlayCanvas supported formats: https://developer.playcanvas.com/user-manual/assets/supported-formats/
- PlayCanvas compressed meshes and textures: https://developer.playcanvas.com/user-manual/graphics/meshes/compressed-meshes/ ; https://developer.playcanvas.com/user-manual/optimization/texture-compression/
