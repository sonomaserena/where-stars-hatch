---
name: botanical-foundry
description: Build one animated Where Stars Hatch flower or plant from its art-approved species study, by copying the proven Moonbell/Cosmos pipeline (scripted Blender build, opening/closing morphs, pose-clearance gate, D-063 packing check, PlayCanvas preview). Use for a BOT-### botanical asset with an approved species study. Not for characters, architecture, props or unapproved concepts.
---

# The Botanical Foundry

The botanical lane of the [Asset Foundry](../README.md). It has built two flowers so far. The Moonbell (BOT-020) took 55 minutes with 18 repairs. The Cosmos (BOT-018), built by copying the Moonbell's pipeline, took 8 minutes with 4 repairs. Both are art-approved by the founder, motion included. Both are still technically pending on a real phone.

This skill points at the working scripts. It does not copy them. The canonical pipeline lives in `assets/moonbell/` (the reference) and `assets/cosmos/` (the template to copy). Don't refactor those folders or edit them in place.

## Before you start (2 minutes)

1. Read `AGENTS.md` and this file. The scripts are on the review branch `claude/dreamy-babbage-r798n9`. If `assets/cosmos/` is missing from your checkout, run `git fetch origin claude/dreamy-babbage-r798n9` and work from that branch, or from a branch made from it.
2. Set up the environment. You need Blender 4.3 on PATH, `npm ci` run in `game/`, Playwright with Chromium, and ffmpeg. Check with `blender -v | head -1`.
3. Pick the asset. In `design/asset-register.json`, find `BOT-###-species-study`. Its `status` must be `art-approved`. Hash the PNG with `sha256sum` and record the result. Then read the plan in `concept-art/engine/plans/BOT-###-species-study-r01.md`: the Identity, Growth stages and palette sections.
4. Animate only what the plan shows. If the plan has bud and open stages, build Opening and Closing. If not, build a static plant with Sway only. Never invent canon.
5. Open the concept PNG and look at it. Write down the silhouette landmarks before you write any code.

## Build (target 20 minutes, hard stop at 25)

Run every command from the repository root. `<slug>` is the plant's lowercase name.

```sh
mkdir -p assets/<slug>/preview
for f in build_cosmos.py check_clearance.py export_glb.py render_views.py reproduce.sh compare_concept.py; do
  sed -e 's/cosmos/<slug>/g; s/Cosmos/<Slug>/g; s/COSMOS/<SLUG>/g' assets/cosmos/$f > assets/<slug>/${f/cosmos/<slug>}; done
cp assets/cosmos/check_packed.mjs assets/cosmos/inspect_glb.mjs assets/<slug>/
for f in preview.html run-preview.mjs; do sed -e 's/cosmos/<slug>/g; s/Cosmos/<Slug>/g' assets/cosmos/preview/$f > assets/<slug>/preview/$f; done
sed -i 's#BOT-018-species-study-r01#BOT-###-species-study-r01#g' assets/<slug>/compare_concept.py
```

In `build_<slug>.py`, change only the sections that describe the plant:

- **`COL`**: use the plan's hexes. Where the plan has no hex, sample one from the concept's pixels and say so in the record.
- **`HEADS`, `FORK`, `STEMS`**: where the flowers sit, which way they face and how big they are.
- **The head section**: `cup_point`, `cup_shape`, `cup_topology`, and the layout constants `RAYS`, `NS`, `NW`, `R0`, `Z0`, `TH`.
- **`sepal_point` and `SEPAL_AZ`**: the bracts or sepals.
- **`PEARL_R`, `PEARL_Z`**: the centre or disc.
- **`leaf()` and `LEAVES`**: the foliage.
- **`CLIPS`**: the `sepal=` angle and the timing.

Keep the internal object names `Cup*`, `Pearl*`, `Sepal*`, `Leaf*`, `Stem*`, `Trunk`, `Soil`. The gate, export, preview and Foundry check all look these names up, and using them unchanged is what makes the 8-minute path work.

There is one layout contract. Each `Cup` mesh lists its vertices as group 0 (outer layer, then inner layer), then group 1 (the same). Set `NS, NPHI` in `check_clearance.py` so that `NS * NPHI` equals the vertex count of one layer of one group.

Quick loop, one build plus a few stills, about 15 seconds:

```sh
W=$(mktemp -d)
blender -b --factory-startup --python-exit-code 1 --python assets/<slug>/build_<slug>.py -- $W/b | grep -E "Error|Traceback|BUILD_OK"
blender -b $W/b/<slug>-03-materials.blend --python-exit-code 1 --python assets/<slug>/render_views.py -- $W/r --size 360 --samples 24 --views front,side,threequarter --states closed,open
```

Look at the stills next to the concept, then make one correction pass at most. Then run the gate:

```sh
blender -b $W/b/<slug>-03-materials.blend --python-exit-code 1 --python assets/<slug>/check_clearance.py -- $W/clear.json --step 1
python3 -c "import json,collections; f=json.load(open('$W/clear.json'))['failures']; print(collections.Counter(x['pair'] for x in f).most_common())"
```

Fix the geometry until the gate shows 0 failures. Never hide a contact by moving parts apart or by covering it with a texture.

## Finish (one pass)

1. Run `bash assets/<slug>/reproduce.sh` exactly once. It builds all three checkpoints and runs the gate, the Foundry inspection, the export, the D-063 pack, `validate.mjs glb`, `check_packed.mjs`, the stills, the concept comparison and the PlayCanvas preview. It ends with `REPRODUCE_OK`.
2. Check that the build repeats. Build and export into a temp folder, pack, and compare the SHA-256 hashes against `assets/<slug>/*.glb`. The GLBs must match byte for byte. The .blend files never will, and that's expected.
3. Look at `evidence/concept-vs-render.png`, `evidence/preview/phone.png` and one frame strip from `opening.mp4`.
4. Copy `assets/cosmos/record.json` and `README.md` and rewrite them for the new plant. Update the hashes, the gaps and the repair log, and record the start and end times. Then run `node asset-foundry/validate.mjs record assets/<slug>/record.json preflight` and the same with `geometry`. Leave the runtime gate `pending`, since `accept` is expected to fail until a device test.
5. Commit to your review branch with the required trailer and push. Report the branch and SHA, the files, the receipts, the elapsed time, the repair count, and plan usage, or "not observable" if you can't see it. Don't merge, deploy, swap into production or change approval records.

## Proven techniques

- **Model opening flowers as morphs, not bones.** Bend one parametric surface from bud to open and sample it at openings 0, 0.25, 0.5, 0.75, 1 and 1.05. The 0.5 sample is the base mesh. The others become morph targets, and the animation blends two neighbours at a time. Use bones only for rigid parts: stems, head lift, sepals and bracts.
- **Use two interleaved groups for anything that crosses in motion.** The Moonbell's halves and the Cosmos's even and odd rays each get a group. The odd rays overlap their neighbours from above. The gate's half-against-half test then checks neighbour clearance.
- **Bake every clip per frame from smooth key curves.** The Opening has a 4.5 % overshoot and a settle, and the second flower starts 0.25 s after the first. Sway holds the same sepal angle as the open pose.
- **Use felt from vertex colour.** Add seeded nap noise and the game's felt sheen (`render/playcanvas.js`). Set the unlinked Base Color to white.
- **Mind the scale.** U = 1.30 design units to the metre. Plants stand about 0.45 to 0.5 m. The founder still has to rule on the scale.

## Known pitfalls (each cost a repair)

| Symptom | Cause | Fix |
| --- | --- | --- |
| A rigid hinge opens a cup into "ears" or "wings" | Bones can't bend one surface into a bowl | Use sampled morphs (above) |
| Sepals sink into the cup as it opens | The rotation sign was inverted | Probe one tip's distance from the axis at two poses before you trust a sign |
| The packed animation loses the overshoot | gltfpack stores morph weights unsigned and clamps them to 0..1 | Keep weights in 0..1 by giving the overshoot its own 1.05 target |
| The packed open flower is shaded wrongly inside | gltfpack clamps morph normal deltas to ±1. From a closed base they reached 1.8 | Use a half-open base. `check_packed.mjs` catches this |
| Everything renders 20 % too dark in PlayCanvas | The exporter writes the default 0.8 grey as `baseColorFactor` | Set Base Color's default to white (already in the template) |
| Vertex colour is doubled or missing | Wrong exporter colour options | `export_vertex_color="ACTIVE"`, `export_all_vertex_colors=False` (already in the template) |
| Neighbouring petals or rays cross; bracts sit under the open petals | The geometry is too wide at the base, or the bracts don't fold back far enough | Narrow the bases, stack one group above the other, fold the bracts back further (Cosmos: 38°) |
| The bracts snap at the end of the Opening | Sway used a different sepal angle | Give Sway the open angle |

When the same repair fails twice, stop and change your approach (see the Foundry's [failure playbook](../knowledge/failure-playbook.md)).

## Efficiency rules

- Timebox: 20 minutes is the target, 25 is the hard stop. At the stop, commit what you have as a checkpoint and report the gap. Never extend the time quietly.
- Allow one visual correction pass and one final `reproduce.sh` run. Don't run full repository test suites. Run `asset-foundry/regressions/core.test.mjs` only if you changed Foundry tooling.
- Build no new infrastructure and don't refactor the template. If you change a shared script, it is a new candidate and needs its own validation.
- Spend nothing: no paid generation, no Meshy, no new services.

## Limits and pending gates

- **All runtime evidence so far is emulation.** It comes from headless Chromium with SwiftShader. No plant has run on a phone. Technical acceptance (the record's `runtime` gate) stays pending until a device test.
- **Gaps both plants share:** no texture maps (vertex colour only), no embroidered detail lines, foliage simpler than the concept, and no seasons, spent stage, colony or instancing plan. Neither plant has been placed in the game, and the pearl glow isn't tied to the game's `glow` value.
- **The 8-minute figure** comes from one run by a larger model with the Moonbell work fresh in context. A batch of three by Sonnet is the next planned experiment. It is not yet run, and these numbers are its baseline.
