# The sky from far away

`garden/` is what the game fetches when you look at your planet from far away ([D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home)). None of it is made by hand:

- The `.bin` files are everybody in the sky and the handmade planet in each season. `node game/tools/bake-faraway.mjs` packs them from the shapes in the [look-dev room](../../experiments/lookdev-room/README.md#the-planets).
- `sky-*.webp` is the combed wool, one for each pair of colours. `cloud-*.webp` is the cloud that parts. `game/tools/bake-faraway-sky.cjs` paints them.
- `files.json` is the list the build checks. After a change, run `node game/tools/bake-faraway.mjs list`.

No Meshy, no credits, and nothing from outside the project.
