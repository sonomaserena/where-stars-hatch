# Where Stars Hatch Asset Foundry

Founder-approved internal toolkit (D-020). It exists to remove repetitive work during the playable-slice build. It is not a separate engine, service, dependency, or standalone project. Read [AGENTS.md](../AGENTS.md) and the [mandatory negative-space standard](../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol). The artistic target is the founder's latest word, then her approved art. An existing model is never the target ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)).

## Start here on every new or materially revised 3D asset

For anything players see, follow the [Folkcraft Flow](folkcraft-flow/SKILL.md) (D-078). It gives the order of work and when Serena looks. The steps below are the technical checks inside its steps 3 and 5.

1. Verify the current assignment, source revision, tool versions, permissions, approved master and remaining credit limit. Reuse proven components first.
2. Copy [asset-record.json](templates/asset-record.json) into the existing asset's working/record directory (not the template); fill the actual contract, allowed connections, clearances and motion. Keep paths relative to the repo root. Record a fresh evidence path and note for each pass. Before paid generation or final modeling, run the preflight record check.
3. Make the cheapest open blockout/technical reference and save an immutable checkpoint. For organic or skinned assets, follow [Rig-ready shape to game mesh](#rig-ready-shape-to-game-mesh) before expensive surface work. Inspect geometry, use the Blender report, and record additional asset-specific clearance/attachment evidence. Run the geometry record check before rigging. Repair or reject failed geometry.
4. Rig and test actual motions/contacts and the applicable [future movement readiness range](#future-movement-readiness), then apply materials. Save separate recoverable checkpoints for geometry, articulation and surface work. For static assets explain why articulation is inapplicable; runtime and geometry checks remain mandatory.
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

### Future movement readiness

Founder-approved, December 31, 2026 ([D-188](../design/decisions.md#d-188--rig-for-the-next-movement)). The rig should support foreseeable play beyond today's clip list. This is part of the existing pre-surface articulation gate, not another production pass or founder approval.

- Before modelling or revising a deforming character, identify a small species-appropriate movement range from approved motion studies and planned activities (2.20/2.21, resident activities and gardening). In the existing asset record, note the joints, weight regions, attachment clearances and contacts required for the assigned motions and a few foreseeable poses. Distinguish **demonstrated**, **unverified** and **unsupported** motion; a bone's presence alone proves nothing. Keep the editable master, fitted rest rig, names, transforms, weights, pose setup and export recipe recoverable.
- On the provisional mesh, reuse actual rig and pose helpers for a bounded range check: turn and look, crouch/reach/stretch, settle into and rise from rest, step onto/along terrain, carry or grip where anatomically intended. For companions consider paw lift/pat, sniff, playful pounce/roll or equivalent, and independently bending ears, tail, frills or buds appropriate to their family and age. For residents/player consider seated bends, reaching a work surface, held tools, both-hand gestures and natural gait. Do not add impossible movements (e.g. Budling flight), distort proportions, require every pose for every species, or author unassigned gameplay/finished clips. A few meaningful extreme and transition poses in the studio suffice for headroom; correct failing required or foreseeable poses before decoration, recording any genuinely out-of-range action and why.
- Check the complete moving surface, not a bare skeleton: folds and openings, limb and neck clearance, weights on stitches, skin, facial patches, loose fibres and attachment roots, planted paws/feet and held-object contacts. Match rig space and weights; watch for intersections, gaps, severe stretch, sliding or floating. Test the packed runtime candidate in applicable game motions in the normal gate. Use existing measured checks and one useful visual comparison; no exhaustive permutations or screenshot loops. Apply the Animation Workshop's [key-pose, contact and grip timing methods](../research/animation-workshop.md#key-poses-contact-and-grip-timing) (D-189) to the difficult motion window, not another approval gate.
- The player uses the proven 22-joint shared rig (one spine, Head, limb chains, grouped mitten fingers/thumbs and grip anchors). Reuse its bind contract; it is not a full articulated human hand or multi-segment spine. Hair's independent sway and removable outfits/exposed skin bind to the appropriate live joints. For a new player motion add a targeted compatibility check across the default and every affected approved garment, representative hair types and held/attached accessories; prioritize skirts, hoods, straps, cuffs, neckline, long hair and exposed seams as relevant. Reuse the seven-clip regression evidence for unchanged motions. Test the motion, not every colour permutation. If weights or pose constraints can solve a problem, prefer those over changing the rig. A truly necessary joint addition or bind-space change needs a scoped migration plan, including old outfit/hair compatibility and rollback, before any body replacement.
- Apply first to the clean Bear Budling assignment **when Serena resumes it**; retain its established species rig and distinct folded bud articulation. Review the simpler legacy Bunny Budling rig in its separately assigned 2.12 appearance work or before an assigned activity needs a new motion. Accepted characters, outfits and hairstyles are not reopened merely to future-proof them; evaluate the actual new motion first, repair only demonstrated gaps. No extra spend, new phase, blanket rig rebuild or new dependency.

**D-194 — reuse the fitted rig.** Follow [reusable rigs, placed contacts and clip sources](../research/animation-workshop.md#reusable-rigs-placed-contacts-and-clip-sources-d-194). Verify rest/bind space and motion mapping; use targeted Blender IK as an authoring aid, then bake/check actual deformation. Consider [Meshy's own fitted-rig pilot](../research/meshy.md#in-this-project) for one newly assigned compatible, approved source before other auto-riggers. Transfer only demonstrably useful weights/pivots to our required rig; never replace accepted player/resident or species skeletons. No blanket auto-rig, speculative spend or extra gate; Bear's D-187 hold remains.

### Rig reports inside geometry and articulation (D-188–194)

At provisional binding and on each raw/packed export, run from the repo root with the locked game dev tools (`npm ci --prefix game --ignore-scripts`), Node 24 and Blender on PATH. For D-190 use an existing local `gltf-validator` or isolate the reviewed Apache-2.0 build outside the repository. No candidate leaves the machine.

```sh
# Optional local D-190 setup, once
npm install --prefix /tmp/rig-format --ignore-scripts --no-audit --no-fund gltf-validator@2.0.0-dev.3.10
export NODE_PATH=/tmp/rig-format/node_modules
# One command per candidate
node asset-foundry/rig.mjs player assets/residents/light/player-bare.glb
node asset-foundry/rig.mjs bear assets/hatchlings/hatchling-bear-felt.glb
# A Budling: substitute the actual candidate path
node asset-foundry/rig.mjs bear /path/to/bear-budling.glb
```

Keep JSON with the asset record's checkpoint evidence. Exit 1 means measured failure (including format errors), 2 means incomplete without a known failure. Check unverified/skipped fields even on failure. Review warnings and visual limits at the existing gate. The single-skin profiles check ordered parents, finite nonsingular binds and one four-slot influence set on skinned triangles. Player uses wardrobe binds and rest TRS. Bear permits refitted translations with matching inverse binds. Raw, bundled Draco and EXT_meshopt decoding supplement Khronos where compressed payloads are opaque.

Blender evaluates linear skinning in local Y-up space at centre ±1/60 s. Player replays reference Greeting (1 s) and Plant (1.2 s), Bear uses live paw impact (.82 s) and stretch (2 s). Values are maxima divided by rest height. Inspect edge extension, separation of coincident vertices (split), frame-to-frame displacement of one supporting sole point, and deviation of one highly weighted point from rigid attachment. Review welded boundary edges and new nonadjacent triangle intersections vs bind geometry. Counts depend on topology. Limits in [contacts.py](validators/contacts.py) are rounded fixture observations per motion. They flag changes, cannot certify holes or penetration, and need recalibration on different proportions. Check actual floor, sliding over longer steps, face, fibres, folds, carried objects and leaf/ear clearance visually. Static extras, shader deformation, morphs and fitted stage-specific motion are outside this replay.

For known contacts append a JSON file path, e.g. `[{"pose":"paw","vertices":[12,34],"maxGap":0.003}]`. Replace example IDs with the two intended attachment points in decoded skinned node/primitive order, zero-based and concatenated. Set the allowed distance from the fit as a fraction of height. Re-map after packing. Exceeding it on any sampled frame fails.

**Build learning (f8ee45ba inputs, Blender 4.3.2).** Reuse the two bind policies above. Default player pose differs from bind, and intentional layers can separate or cross. Keep explicit contact failures distinct from heuristic warnings. [Focused regressions](regressions/rig.test.mjs) exercise both fixtures and damaged binaries. D-190 dev.3.10 reports light player (59a3316f) 1 error (skin without mesh at /nodes/31/skin), 8 warnings, Draco unsupported by Khronos. Bear (060b7bd8) has 0 errors and 42,032 zero-weight joint warnings. Preserve these accepted files. No new character qualification or 2.12 work.

### From an approved studio to the garden

Learned on the Bear Budling, January 1, 2027, and again on the Axolotl and the Fox, for the family still to come. It adds to their own kits and doesn't authorise starting one. The working example is `game/src/core/budling-bear.js`, `game/src/render/budling-bear.js` and `game/test/budling-bear.test.js`.

**Bring these in the kit,** because the garden needs all of them: the model and its SHA-256; its floor, top and height in metres; the eye, cheek, mouth and nose points; where wool grows and where it's cropped; one pose file with no page code in it; and a plain list of what this animal can't do yet.

**Order of work**
1. Record Serena's yes, then copy the model unchanged. If a byte has to change, it goes back to the studio.
2. Before touching the Hatchling's code, take a fingerprint of its coat, wool, stitches, shaders and poses. Let it accept the Budling's numbers, and take the fingerprint again. It must match.
3. Keep the studio's pose file as the authority. Carry its numbers across and test every pose against it.
4. Give the walk the garden's pace. The studio step was made for about .14 m/s, and the garden asks for 2.3 or more. Lengthen and quicken the stride together, and keep a planted paw going back exactly as fast as the animal goes forward.
5. Register it for the hosted game only. Add the hash in `creatures.js`, `build.mjs`, `assets/budlings/README.md` and `looks.json`, its maker in `fibres-worker.js`, and its choices in `tryout.js`.
6. Look at the dye in the garden, by day and at dusk, in all four colours. Flecks that look lively on a plain page look like speckles out there.

**What cost time**
- *The single page has almost no room* (370 bytes). Write the `HOST` check out where it's used. Kept in a variable, the bundler couldn't see it, and 18 KB of Bear slipped into the page.
- *Something carried* has to be fitted to the skinned paws with the real prop, then measured standing and walking.
- *Going from fast to slow* shows faults that neither pace shows alone. Test every movement into every other, frame by frame.
- *The Hatchling's play leans and hops with its whole body.* A bigger animal sinks its paws that way. Let its head do the leaning, have it step round to turn, and leave out a game it has no movement for.
- *Dye over a painted colour* goes neon in green and yellow. Turn the shading to the new colour and keep its light and dark (`turned` in `budling-axolotl.js`).
- *A hop* needs its gather. Hold the jump back while he crouches (`springs` in `game.js`), and bring him down as fast as things fall (`hops.js`). Budlings never fly (D-201).
- *Getting up* needs testing as much as lying down. When the hips swing right round, the back feet have to go with them.
- *Pictures:* hide the player, wake the animal, start a game to put it on open ground, and check what stands between it and the camera before taking a whole set.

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

**Full format check (D-190).** Reuse [Khronos glTF Validator](https://github.com/sonomaserena/a-common-place/tree/main/extracted/glTF-Validator) (ACP `res-65beb4922a074b6a45f3`) as a development-only companion to the existing Foundry check. D-063's original and packed doll passed 2.0.0-dev.3.10 with known warnings; this is not qualification of today's characters. On the next separately assigned character export, check tool availability/license/version, qualify against one known-good export and one deliberately malformed fixture, then run once on the new raw GLB and applicable packed export before the browser pass. Keep a compact report of errors/warnings, file hash and version; distinguish supported checks from compressed-data or project-specific metadata limitations. Do not silently suppress errors, block on documented harmless baseline warnings, transmit proprietary files, add to the game bundle or rebuild accepted assets. Preserve custom rig/motion/appearance checks and report unavailable validation as unverified. Promote a small reusable local wrapper only after it works; don't expand shared CI or install a second pipeline as part of the current hold.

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

Wider glTF validation (D-190), selective compression, broader pose-clearance checks, contact sheet rendering, family master/rig/material libraries and build/CI integration are incremental follow-ups after actual environment validation. Measure benefits against comparable assignments; no fabricated productivity gains. Rollback tooling changes with normal git history without deleting validated assets or evidence.
