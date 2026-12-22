# Where Stars Hatch Asset Foundry

Founder-approved internal toolkit (D-020). It exists to remove repetitive work during the playable-slice build. It is not a separate engine, service, dependency, or standalone project. Read [AGENTS.md](../AGENTS.md) and the [mandatory negative-space standard](../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol). The artistic target is the founder's latest word, then her approved art. An existing model is never the target ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)).

## Start here on every new or materially revised 3D asset

For anything players see, follow the [Folkcraft Flow](folkcraft-flow/SKILL.md) (D-078). It gives the order of work and when Serena looks. The steps below are the technical checks inside its steps 3 and 5.

1. Verify the current assignment, source revision, tool versions, permissions, approved master and remaining credit limit. Reuse proven components first.
2. Copy [asset-record.json](templates/asset-record.json) into the existing asset's working/record directory (not the template); fill the actual contract, allowed connections, clearances and motion. Keep paths relative to the repo root. Record a fresh evidence path and note for each pass. Before paid generation or final modeling, run the preflight record check.
3. Make the cheapest open blockout/technical reference and save an immutable checkpoint. Inspect geometry, use the Blender report, and record additional asset-specific clearance/attachment evidence. Run the geometry record check before rigging. Repair or reject failed geometry.
4. Rig and test actual motions/contacts, then apply materials. Save separate recoverable checkpoints for geometry, articulation and surface work. For static assets explain why articulation is inapplicable; runtime and geometry checks remain mandatory.
5. Render consistent front, profile, rear, detail and game-camera views as applicable, with a neutral/clay view and final material view; use fixed framing/lighting between revisions and verify material intersections. Compare side by side with the approved art, or the newer look she has chosen, at the same angle and size. Preserve the master and export GLB from a disposable copy. Inspect the exact runtime candidate and record PlayCanvas import, gameplay/animation and applicable phone evidence.
6. Pack the runtime GLB for the phone with `game/tools/pack-model.mjs` (D-063), baking in any edit the game would otherwise make to its raw data at load. Keep the unpacked GLB, validate the packed one and render both in the same poses before the build takes it ([method](../research/asset-delivery/README.md)).
7. Record hashes for the editable master, runtime GLB and packed GLB, run acceptance checks, and use the normal handoff. Do not accept affected assets with failed/unverified applicable gates. Report gaps or retain clearly marked unfinished fixtures only. Founder visual/functional acceptance remains governed by AGENTS.md.

For an approved botanical species study, the [Botanical Foundry](botanical-foundry/SKILL.md) is the proven fast path: copy the Moonbell/Cosmos pipeline, change only the plant, gate it, pack it, preview it (D-067).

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
