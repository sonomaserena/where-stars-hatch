# Residents

The people of the garden with bodies of their own. Only the hosted build carries them (`RESIDENTS` in `game/build.mjs`).

- `mrs-birdsong.glb`: CH-02, the body Serena accepted on December 22, 2026, with a face, a finger and a cuff that can act (D-084). Made by [felt-yarn-character](../../asset-foundry/felt-yarn-character/SKILL.md): `make.py ... --act` writes this file from the accepted one.
- `mrs-birdsong-skin.bin`: what her felt skin is made of, worked out from her model ahead of time (D-091). Written by `experiments/felt-birdsong-skin/bake.py`.
- `mrs-birdsong-hat-spring.bin`, `mrs-birdsong-hat-summer.bin`: her rose felt and honey straw hats (D-092). Written by `experiments/felt-birdsong-skin/hats.py`.
- `angler.glb`: CH-01, the Angler (D-100). A copy of `experiments/felt-angler/angler-finished.glb`, which says how he was made. `angler-skin.bin` is his felt skin, written by the skill's `skin.py` from `experiments/felt-angler/angler.json`.
- `angler-rod.glb`: his sculpted rod and cork, thinned for the phone by `experiments/resident-rigs/rod_for_game.py`.
- `button.glb`: CH-03, Mrs. Birdsong's songbird (D-088). Made in [experiments/felt-button](../../experiments/felt-button/README.md) and drawn by the companions' felt studio, so he needs neither the grain nor Draco.
- `pond-frog.glb`: WLD-005, the pond frog (D-107). A copy of `experiments/felt-frog/felt-frog.glb`, drawn by the companions' felt studio like Button.
- `gardener.glb`: CH-17, the Gardener (D-146, D-147). A copy of `experiments/felt-gardener/gardener.glb`, with the Moon Garden movements added by `experiments/resident-rigs/gardener_garden.py`. `gardener-skin.bin` is their felt skin.
- `gardener-tools.glb`, `gardener-props.json`: their trowel, watering can and seed tray, and where each one is during each movement. Written by `experiments/felt-gardener/props.py` and `gardener_garden.py`.
- `juniper.glb`: CH-20, Juniper (D-150). The look-dev model with one more movement, Basket, for the orchard's own basket. Rebuild it with `OUT=x.glb QUICK=1 python3 experiments/resident-rigs/juniper_moves.py`, then `python3 experiments/felt-juniper/clips.py x.glb experiments/felt-juniper/juniper.glb OUT`. `juniper-skin.bin` is their felt skin, and `juniper-twig.glb` is the twig from `experiments/felt-juniper/juniper-props.glb`.
- `player-bare.glb`, `player-bare-skin.bin`: the same player without the buns, for every other hairstyle (D-166). Written by `experiments/player-yarn/bare.py`.
- `player-hair-afro.glb`, `player-hair-puffs.glb`: the Full Afro and Afro puffs. Made by [hair.py and pack.mjs](../../experiments/player-yarn/README.md#make-a-style).
- `felt-grain.webp`: the close-up felt texture everyone shares.
- `draco/`: Google's unpacker for these files, under the Apache 2.0 license beside it.
