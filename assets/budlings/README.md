# Budlings

Each family's second stage (design section 5), built under the [hybrid asset plan](../../research/hybrid-asset-production-plan.md) and [D-036](../../design/decisions.md). Like the hatchlings, every budling is one skinned model with no materials. Its head is its own Budling sheet's, not its hatchling's (D-038). The game paints its felt from the pair's genetics and places its face. All four bring their own buds, and a Hatchling standing in gets two made in code. The game fetches a budling only for a companion of that family that has grown up. A family without its own budling yet keeps its hatchling, drawn larger, as a stand-in.

| File | SHA-256 | Made from |
| --- | --- | --- |
| `budling-fox.glb` (482,352 bytes) | `704fe1afa7044411d4e7225cdaa61a4aa7a5ac2653722f217c7f6a948bd42997` | **Retired January 2027, kept as a record; no build carries it.** A Meshy draft from CH-34 (task `01a25a05`, 20 credits), head and all, mirrored, with its carved face smoothed and a brush tail made in Blender (D-038). It is fused, rigged and exported by `fox/scripts/build_budling.py`. |
| `budling-fox-felt.glb` (1,876,756 bytes) | `3f5dc627c83acf90641678d06b7ee222a814c066b23cf83d50690afaccbde48e` | The fox Serena accepted in the studio, copied unchanged from `experiments/fox-budling/fox-budling.glb`. His sculpt, master and scripts are listed in [his studio record](../../experiments/fox-budling/README.md). Hosted game only. |
| `budling-bear.glb` (1,536,912 bytes) | `463c864ba2c68dc51cffaabb9709d3bb6876798b95f80b8f01c2eeab9096d28a` | The bear Serena accepted in the studio, copied unchanged from `experiments/bear-budling/bear-budling.glb`. His sculpt, master and scripts are listed in [his studio record](../../experiments/bear-budling/README.md). Hosted game only. |
| `budling-axolotl.glb` (2,613,516 bytes) | `a5d978b1937c5c8f61f6e643bfd7a947094eb1b13ef86c7ba35a92529a9df6ce` | The axolotl Serena accepted in the studio, copied unchanged from `experiments/axolotl-budling/axolotl-budling.glb`. His sculpt, master and scripts are listed in [his studio record](../../experiments/axolotl-budling/README.md). Hosted game only. |
| `budling-bunny.glb` (482,560 bytes) | `a491d8746e62bd8248a916880c3cfc8662ff8740cf36a45b16be1d1c19186cd3` | **Retired January 2027, kept as a record; no build carries it.** A Meshy draft from CH-28 (task `01a25d62`, 20 credits), mirrored, with its carved face smoothed and its petal buds kept (D-040). It is fused, rigged and exported by `bunny/scripts/build_budling.py`. |
| `budling-bunny-felt.glb` (1,954,396 bytes) | `37981368b2035f156d4c551eccc603e16392304862923363b100acaed0ca3070` | The bunny Serena accepted in the studio, copied unchanged from `experiments/bunny-budling/bunny-budling.glb`. Her sculpt, master and scripts are listed in [her studio record](../../experiments/bunny-budling/README.md). Hosted game only. |

`fox/` holds the editable master (`budling-fox.blend`), the build report (`budling-fox.json`), the CH-34 crops sent to Meshy with their record (`reference/`), the Meshy task as delivered (`meshy/01a25a05/`) and these scripts:

- `build_budling.py`: the build
- `pose_check.py`: poses the model with the game's own math, outside the game
- `turntable.py`: renders models side by side, in clay, painted felt or flat silhouette (`--standard` keeps the painted colours true, for setting beside a sheet)
- `preview.mjs`: paints a model with the game's own code and bakes in its face and buds, for `turntable.py --paint`
- `poses.json`: the poses `pose_check.py` checks, from the game's own `creaturePose`
- `bud_clearance.py`: counts wing-bud vertices inside the felt, for a `preview.mjs` GLB against each `pose_check.py` pose
- `part_clearance.py`: counts triangles of a moving part (ears, buds) that cross the still felt, for a model against each `pose_check.py` pose

`bunny/` holds the same kinds of files for the bunny (`budling-bunny.blend`, `budling-bunny.json`, `reference/`, `meshy/01a25d62/`), with its own `scripts/build_budling.py` and `scripts/poses.mjs`, which writes its `poses.json`. It uses the fox's other scripts as they are. Its record is [Bunny Budling](../../research/budlings/bunny-budling.md).

The current model's record is [revision 1](../../research/budlings/fox-budling-revision.md); the route, spend and earlier negative results are in [the pilot record](../../research/budlings/fox-budling-pilot.md). Never overwrite the hatchling files these are built from. A rebuild with changed bytes is a new model: record its checksum here, in `game/src/core/creatures.js` and in `game/build.mjs`.
