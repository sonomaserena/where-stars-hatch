# The sky from far away

`garden/` is what the game fetches when you look at your planet from far away ([D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home)). None of it is made by hand:

- The `pic-*.webp` files are photographs of everybody in the sky, one piece at a time, and of the handmade planet in each season. `-late` is a night when everyone's asleep. `pieces.json` says where each one hangs and what moves it.
- They're taken from `shapes/`, which the game never fetches. After a change to a shape, run these three from `game/`, in order:
  1. `node tools/bake-faraway.mjs` packs the shapes from the [look-dev room](../../experiments/lookdev-room/README.md#the-planets).
  2. `OUT=/tmp/far node tools/photograph-faraway.cjs` takes the pictures, about six minutes for all sixteen nights.
  3. `python3 tools/faraway-pictures.py /tmp/far` makes them small and writes the list.
- `sky-*.webp` is the combed wool, one for each pair of colours. `cloud-*.webp` is the cloud that parts. `game/tools/bake-faraway-sky.cjs` paints them.
- `files.json` is the list the build checks. After a change, run `python3 game/tools/faraway-pictures.py list`.

- `far-basket.webp`, `far-galaxy.webp`, `far-yarn.webp` and `far-tumble.webp` are the roomier Planet's new things (D-142), and `far-spots.json` says where each is on the basket's sheet. They're made by [`pack.py`](../../experiments/planet-roomier/pack.py): ElevenLabs pictures drawn from the approved art, thread drawn in code, and 24 photographs of the astronaut going head over heels. After a change, copy them here from its `pics/` and run `python3 game/tools/faraway-pictures.py list`.

No Meshy.
