# Budlings

Each family's second stage (design section 5), built under the [hybrid asset plan](../../research/hybrid-asset-production-plan.md) and [D-036](../../design/decisions.md). Like the hatchlings, every budling is one skinned model with no materials. The game paints its felt from the pair's genetics, places its face and grows its two wing buds in code. The game fetches a budling only for a companion of that family that has grown up. A family without its own budling yet keeps its hatchling, drawn larger, as a stand-in.

| File | SHA-256 | Made from |
| --- | --- | --- |
| `budling-fox.glb` (482,256 bytes) | `ae740535e50bea8a6aa3236b15cef443855f6a6f970ab67b5d2c828ae23dac8b` | The fox hatchling's own head, the body of a Meshy draft from CH-34 (task `01a25a05`, 20 credits) and a brush tail made in Blender. It is fused, rigged and exported by `fox/scripts/build_budling.py`. |

`fox/` holds the editable master (`budling-fox.blend`), the build report (`budling-fox.json`), the CH-34 crops sent to Meshy with their record (`reference/`), the Meshy task as delivered (`meshy/01a25a05/`) and three scripts:

- `build_budling.py`: the build
- `pose_check.py`: poses the model with the game's own math, outside the game
- `turntable.py`: renders models side by side, in clay, painted felt or flat silhouette

The route, tests, spend and negative results are in [the pilot record](../../research/budlings/fox-budling-pilot.md). Never overwrite the hatchling files these are built from. A rebuild with changed bytes is a new model: record its checksum here, in `game/src/core/creatures.js` and in `game/build.mjs`.
