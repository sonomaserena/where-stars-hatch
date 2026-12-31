# Where Stars Hatch Asset Foundry

Founder-approved internal toolkit (D-020). It exists to remove repetitive work during the playable-slice build. It is not a separate engine, service, dependency, or standalone project. Read [AGENTS.md](../AGENTS.md) and the [mandatory negative-space standard](../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol). The artistic target is the founder's latest word, then her approved art. An existing model is never the target ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)).

## Start here on every new or materially revised 3D asset

For anything players see, follow the [Folkcraft Flow](folkcraft-flow/SKILL.md) (D-078). It gives the order of work and when Serena looks. The steps below are the technical checks inside its steps 3 and 5.

1. Verify the current assignment, source revision, tool versions, permissions, approved master and remaining credit limit. Reuse proven components first.
2. Copy [asset-record.json](templates/asset-record.json) into the existing asset's working/record directory (not the template); fill the actual contract, allowed connections, clearances and motion. Keep paths relative to the repo root. Record a fresh evidence path and note for each pass. Before paid generation or final modeling, run the preflight record check.
3. Make the cheapest open blockout/technical reference and save an immutable checkpoint. For organic or skinned assets, follow [Rig-ready shape to game mesh](#rig-ready-shape-to-game-mesh) before expensive surface work. Inspect geometry, use the Blender report, and record additional asset-specific clearance/attachment evidence. Run the geometry record check before rigging. Repair or reject failed geometry.
4. Rig and test actual motions/contacts, then apply materials. Save separate recoverable checkpoints for geometry, articulation and surface work. For static assets explain why articulation is inapplicable; runtime and geometry checks remain mandatory.
5. Render consistent front, profile, rear, detail and game-camera views as applicable, with a neutral/clay view and final material view; use fixed framing/lighting between revisions and verify material intersections. Compare side by side with the approved art, or the newer look she has chosen, at the same angle and size. Preserve the master and export GLB from a disposable copy. Inspect the exact runtime candidate and record PlayCanvas import, gameplay/animation and applicable phone evidence.
6. Pack the runtime GLB for the phone with `game/tools/pack-model.mjs` (D-063), baking in any edit the game would otherwise make to its raw data at load. Keep the unpacked GLB, validate the packed one and render both in the same poses before the build takes it ([method](../research/asset-delivery/README.md)).
7. Record hashes for the editable master, runtime GLB and packed GLB, run acceptance checks, and use the normal handoff. Do not accept affected assets with failed/unverified applicable gates. Report gaps or retain clearly marked unfinished fixtures only. Founder visual/functional acceptance remains governed by AGENTS.md.

For an approved botanical species study, the [Botanical Foundry](botanical-foundry/SKILL.md) is the proven fast path: copy the Moonbell/Cosmos pipeline, change only the plant, gate it, pack it, preview it (D-067).

## Rig-ready shape to game mesh

Founder-approved workflow improvement, December 30, 2026. Use inside the existing geometry/articulation gates, not as another approval stage. It supplements the resident and outfit skills, the Animation Workshop, and the Folkcraft Flow; their art, filming, rig, qualified material and phone-acceptance contracts stay authoritative. Do not reopen accepted assets or interrupt a current assignment to retrofit this.

**Choose the route before modelling.**
- For a new complex organic character/anatomy, establish silhouette and character in a sculpt/master first. Follow the [current tool routing](../governance/making-art.md#hybrid-asset-production): default to an approved-view Meshy draft for genuinely new complex organic characters when available, followed by Blender refinement; reuse an appropriate approved master or give a brief specific reason for a better qualified Blender-only route. Keep the original source and untouched editable master. Build a deliberately deformation-ready game mesh from it; retopology makes new usable topology, while baking transfers fine surface information. Decimation alone is not evidence of good deformation.
- For a variant of an established body, preserve its proven topology, rig, bind space and weights wherever compatible; subdivide a copy for sculpt detail if needed, and transfer changes back. For the player's removable outfits, use the existing controlled garment grids/copy-and-fit pipeline, keeping the 22-joint live skeleton, slots and weight/bind contract in [Make an outfit](make-outfit/SKILL.md). A dense sculpt is not compulsory for a simple garment, prop or successful procedural method. Companions may retain intentional overlapping sewn pieces and their species-specific rigs; never fuse components merely to obtain a single sculpt.
- For static or hard-surface work, use the existing simplest capable Foundry route. Record why deforming topology is not applicable.

**Geometry, before expensive surface work.**
1. Pin the approved views and motion references; make a neutral open blockout. Capture comparable front/profile/rear and difficult-detail views at the same size, with clay, silhouette and wire overlays where useful. Record proportions, material boundaries, intentional gaps and articulation/attachment points before polishing. Stop and fix shape drift at this stage.
2. For the game mesh, plan edge flow around actual moving joints (elbows, knees, neck, shoulders/armpits, hips/groin, wrists, ankles; face, paws, wings or tail where applicable). Use reasonably even deforming quads and sufficient supporting loops on either side of bends when the route permits, not a universal loop or polygon count. Maintain closed intended surfaces, garment returns and cavities; preserve hair, raised details, delicate openings and separate pieces. Check nonmanifold/degenerate geometry, seam alignment, normals and correspondence to the high master; triangulate and inspect the exported copy rather than changing the editable source.
3. Bind a provisional game mesh and run early deformation checks *before* UV/bake/decoration. Check matching body/garment/embroidery/fuzz weights, exposed skin joins and silhouette, using the actual target rig and hardest relevant motions. Flag excessive edge stretch/compression, holes, interpenetration, unintended separation and contact drift; inspect flagged poses visually, since neither a metric nor a green script alone establishes fidelity. Fix the topology or weights at their source instead of hiding an anatomical error under a taller collar, cloth or fibres. Retain testable checkpoints. For WSH players use the seven actual clips plus bed/lie and carried grip as relevant, without adding bones or altering accepted hairstyles; for residents and companions use their own clips and contact contracts.
4. Only after geometry passes, unwrap/bake in matching space (normal/AO or other supported maps as needed). Inspect seams, bake projection/cage misses, UV/tangent consistency and map colour space. Keep actual silhouette, felt nap, loose wool, tufted edges and prominent raised stitching in geometry where approved art or Look Closer needs it. Move only suitable microdetail into maps; never replace the handmade look with smooth plastic. Compare high master, low mesh and final baked candidate at matching camera/lighting, both normal garden framing and close views. Use existing material/tint contracts and live garden colour checks; no global shader changes. Budget all rendered geometry/fibres plus maps, download and runtime memory, not only base mesh triangles.
5. Run the applicable final motion/contact checks, including feet on terrain, grip, loop closure and transitions; compare packed/light exports to the same approved shape and rendered poses. Reuse existing Test room and device checks. Save evidence once, avoid screenshot loops, and disclose missing/failed checks. Preserve current founder acceptance gates.

### Bounded qualification before wider reuse

On the next separately assigned complex resident or companion, with approved art and required motion reference, qualify this route on **one** representative asset. Do not start a pilot now merely because this guidance is approved. Retain existing accepted masters and runtime unchanged; work in the assignment's disposable experiment/checkpoint. Compare with a relevant existing WSH workflow, using the same framing, rig and material target where possible. Record source/runtime triangle and fibre counts, texture/GLB size, shape and pose outcomes, real browser/phone frame time and memory where available, time/repair attempts, and actual differences from the reference. No universal speed or polygon target, no claim of automatic success, no new spending or extra founder sign-off. Use the existing asset record and [Build learning](../governance/build-learning/SKILL.md) handoff; promote only qualified reusable helpers. If a script is unavailable or the route fails, report it and retain the existing qualified approach. Do not mark a technique proven until evidence exists.

For the implementing session: first inventory existing Blender/GLB validators, pose, contact and render helpers (including the resident-rig and wardrobe experiments) and reuse what works. Add only missing, parameterized checks with focused fixtures. Calibrate warnings to this rig, model, scale and motion; avoid arbitrary thresholds inherited from another project. Use existing approved art and material references, no dependency installation or copying external scripts without review. Stop after the bounded qualification, evidence and next-session handoff; no automatically triggered production rebuilds or deployment.

**Research provenance (not a dependency):** [Southclaws' sculpt-to-game discussion](https://x.com/southclaws/status/2137628757951209720) and [claude-character-pipeline](https://github.com/thefoolofemmaus/claude-character-pipeline) informed the separation of sculpt, retopology, baked detail and early pose tests. The external skill's demonstrated human/Godot example is not WSH qualification; its creature route, coordinate system, skeleton assumptions, thresholds and external Blender dependencies must not be treated as established here. [Blender's retopology documentation](https://docs.blender.org/manual/en/dev/modeling/meshes/retopology.html) explains the underlying distinction. No third-party code or assets incorporated.

## Runnable starter tools

From repository root, with the already available Node.js runtime (no npm install required):

```sh
node asset-foundry/regressions/core.test.mjs
node asset-foundry/validate.mjs record path/to/asset-record.json preflight
node asset-foundry/validate.mjs record path/to/asset-record.json geometry
node asset-foundry/validate.mjs glb path/to/candidate.glb
node asset-foundry/validate.mjs record path/to/asset-record.json accept
```

Use the existing verified Blender executable, a trusted project master and a fresh report path:

```sh
blender -b path/to/master.blend --python-exit-code 1 --python asset-foundry/validators/inspect_blend.py -- path/to/new-report.json
```

Repeat --expect-object NAME and --expect-bone NAME for relevant contracts. The Blender diagnostics report base topology, mesh component counts, boundary/nonmanifold edges, zero-area faces, materials and bone names. These metrics do not establish whether anatomical regions are correctly separated or whether evaluated poses intersect. Add targeted geometry/motion tests for each new failure mechanism; do not rely on connected-component counts.

The Node checks enforce evidence-path existence, hashes, mandatory record statuses and basic self-contained GLB structure. They are intentionally conservative for project GLBs: external/data-URI resources are rejected. They do not validate the full glTF specification, file semantics, animation correctness, actual evidence content or artistic quality. A green result is necessary for these checks, never sufficient for asset acceptance. The CLI is a local check; no CI/deployment hookup is enabled.

## Canonical visual systems

D-022 requires the [visual specification](../design/visual-spec.md) and [staged rollout](../design/visual-rollout.md): concept engine, seasonal and decorative systems, expressions, personalized natural/symbolic sky, and integration. Follow the existing material and asset gates; qualify reusable production methods incrementally. Do not mistake required design scope for already implemented functionality.

The [playable garden handoff](integration/README.md) records the pinned candidate, local reproduction and outstanding device/art checks.

## Celestial Folkcraft visual development

Use the [visual-development pipeline](rendering/visual-development.md), [material library](materials/library.json), [Blender starting recipes](materials/blender_recipes.py), [lighting/quality profiles](rendering/quality-profiles.json) and [garden benchmark](rendering/garden-benchmark.md). These are starting recipes and measurement inputs, not already accepted visuals. Run `node asset-foundry/regressions/visual.test.mjs` after changing the library or profile contract. Preserve original approved artwork and existing masters; do not require the founder to author technical texture maps or production derivatives.

## Reuse and grow, as needed

- [Component helpers](builders/components.py): independent mesh creation and safe unrigged pivot placement. Blender execution still needs qualification in the authoring environment.
- [Substance 3D in Blender](substance/README.md): setup and connection check for Adobe's add-on, from Serena's Drive. Making maps from a material is still untested. Also covers Adobe's materials library and its terms.
- [Failure playbook](knowledge/failure-playbook.md): bounded retries and prevention patterns. Record reproducible cases in regressions alongside actual fixes.
- Existing reference scripts: [Blender readiness suite](../research/phase-3/01-technical-readiness/claude-code-blender/suite), [jog motion checks](../experiments/phase-3/gate-2/planet-doll/jog), [doll optimization](../experiments/phase-3/gate-2/planet-doll/slim). Inspect for applicability; preserve original research evidence. Prefer adapting a proven script to a new explicit contract over copying it blindly.
- Add reusable rigs, material recipes, vegetation/architecture modules and standardized rendering/export wrappers only as actual asset assignments exercise and qualify them. Keep editable family masters in existing assets paths; avoid a second asset library. CharacterForge and Software Foundry are reference sources, not mandatory dependencies.

## Rollout and verification

Initial release is a bounded foundation: shared instructions, manifest, GLB/record checks, regression fixtures, Blender diagnostics and component helper, visual review procedure and failure recovery. The exact next suitable authorized asset should exercise these tools, measure credits, elapsed time, repair attempts and first-pass outcomes, and promote only demonstrated helpers. Run regression tests when tooling changes. No broad refactoring, speculative asset generation, additional paid service, package installation, public deployment or replacement of accepted masters that already match their approved art.

External full glTF validation, compression, automated pose-clearance checks, contact sheet rendering, family master/rig/material libraries and build/CI integration are incremental follow-ups after actual environment validation. Measure benefits against comparable assignments; no fabricated productivity gains. Rollback tooling changes with normal git history without deleting validated assets or evidence.
