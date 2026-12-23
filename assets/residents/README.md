# Residents

The people of the garden with bodies of their own. Only the hosted build carries them (`RESIDENTS` in `game/build.mjs`).

- `mrs-birdsong.glb`: CH-02, the body Serena accepted on December 22, 2026, with a face, a finger and a cuff that can act (D-084). Made by [felt-yarn-character](../../asset-foundry/felt-yarn-character/SKILL.md): `make.py ... --act` writes this file from the accepted one.
- `mrs-birdsong-skin.bin`: what her felt skin is made of, worked out from her model ahead of time (D-091). Written by `experiments/felt-birdsong-skin/bake.py`.
- `mrs-birdsong-hat-spring.bin`, `mrs-birdsong-hat-summer.bin`: her rose felt and honey straw hats (D-092). Written by `experiments/felt-birdsong-skin/hats.py`.
- `angler.glb`: CH-01, the Angler (D-100). A copy of `experiments/felt-angler/angler-finished.glb`, which says how he was made. `angler-skin.bin` is his felt skin, written by the skill's `skin.py` from `experiments/felt-angler/angler.json`.
- `angler-rod.glb`: his sculpted rod and cork, thinned for the phone by `experiments/resident-rigs/rod_for_game.py`.
- `button.glb`: CH-03, Mrs. Birdsong's songbird (D-088). Made in [experiments/felt-button](../../experiments/felt-button/README.md) and drawn by the companions' felt studio, so he needs neither the grain nor Draco.
- `pond-frog.glb`: WLD-005, the pond frog (D-107). A copy of `experiments/felt-frog/felt-frog.glb`, drawn by the companions' felt studio like Button.
- `felt-grain.webp`: the close-up felt texture everyone shares.
- `draco/`: Google's unpacker for these files, under the Apache 2.0 license beside it.
