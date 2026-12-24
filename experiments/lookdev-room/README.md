# The look-dev room

A page for judging the PBR textile library (`assets/textures/pbr/`) by eye, on a phone, before any of it goes near the game. Built December 24, 2026, for crosswalk task t3u2rr. **Serena has opened it on their phone, but nothing here is approved.** The game doesn't import any of it.

- `materials/textileRegistry.js`: the cloths and the snow, each tied to its maps by exact filename, with the numbers from the task.
- Four hair wools, from crosswalk task hwb4f1, fetched only when somebody opens **Cloths** or picks one under **Hair wool**.
- `materials/felt.js`: PlayCanvas's own material and sheen, with fuzz, soft light, warm shade, fine fibres, dye, snow, season and rain added.
- `lighting/storybookRig.js`: the golden sun, the sky and ground light, the haze, and the rainy evening.
- `main.js`, `page.html`: the room and its drawer. `setDollSkinTone(hex)` is new and lives here. The game has no such function.

In the room: the test doll, the Angler's tackle box, Mallow's recipe book, a stump with moss, a wicker basket of yarn, and a ball for every cloth. To add a cloth, put its maps in `assets/textures/pbr/` and a line in the registry (with a `color` for its ball); the **Cloths** view makes room for it. There's no Meshy cottage or stump in the repository, so the box and book stand in for the cottage and the stump is made in code. **With Mrs. Birdsong** stands her beside the doll from the game's own files and locked numbers. **Her own light** switches to the studio light she was approved in, though the shadows on the ground are drawn a little differently.

## Where it departs from the task, and why

- `mat_yarn_braid_ao.jpg`, `mat_wicker_reed_ao.jpg` and `mat_hair_locs_twists_ao.jpg` arrived inside out, with raised strands dark. The shader turns them over. The files are untouched.
- Each roughness is the cloth's average. The map's own average is divided out first, or 0.92 would come out nearer 0.75.
- Dyes are brought down by a third (`even`) so a swatch looks like itself in full light. Without that the deepest skin came out about 30% too bright and read as mid-brown. The forehead now measures within about 12% of the CH-10 swatch in each colour for seven of the tones. The deepest is 4% up in red and 18% down in blue, so a little warmer than its swatch.
- Fuzz fades on very dark cloth. Cream fuzz was turning black hair grey.
- Snow stays off the doll's hair, where it looked like salt.
- The knit and the hair let their depth maps darken sunlit cloth too. PlayCanvas leaves that off, which is most of why the knit looked flat.
- The doll's own hair is one flat near-black, darker than Black on CH-11, and it hid the new wools. They're dyed Black or Dark brown from that sheet instead. **Yarn, as before** still has the old colour.
- The painted wood came with no depth map, so its grain is darkened from the bump map, and the stump's grooves from its own shape.
- No bump or tiling was given for the metal, so those two are guesses (0.30 and 4).

## What to look at

Beside Mrs. Birdsong the library's knit now shows its cables, but they're still printed on, not raised, and its skin has no loose wool. Maps can't give the thick, raised yarn on CH-10: hers is modelled. 

The same goes for hair. On CH-11 a coil, a loc and a braid are thick, separate ropes of wool. The doll has one short coily crop, so all four wools sit on that shape. Locs and twists shows most. `mat_hair_braids` is a very fine jersey (Poly Haven's `knitted_fleece`), with no plait in it, and `mat_hair_coils_tight` is a suiting bouclé with a faint window-pane check. Real braids and locs have to be modelled.

The library looks strongest on wicker, braid, moss, painted wood and brass.

## Running it

`npm ci` in `game/`, then `bash build.sh`. `node check.mjs` checks the library against its numbers and files. `node shots.cjs OUT '[{"name":"a","view":"doll"}]'` takes pictures. `node phone.cjs OUT drawer`, `hair`, `cloths` and `birdsong` press the buttons at iPhone size.

**December 24, 2026, on Serena's iPhone:** the first build drew the doll's hair and nothing else. Every part with bones was missing, shadow included, while Mrs. Birdsong was fine. It couldn't be reproduced here, so the cause isn't proven. The two things that set the doll apart from models known to draw on that phone were taken out: a shader hook in the step that bends the body, and 32-bit triangle lists. The page now also looks to see whether the body is really on screen. If not, it tries the game's own doll file, then PlayCanvas's plain shader, and says so at the bottom of the drawer. `?way=1` and `?way=2` show those two on purpose. Once, in a run that switched to the second, the skin came out redder and blotchier; nine more runs didn't repeat it.

Checked in a desktop browser pretending to be a phone, with software drawing. **Speed, warmth and memory on a real iPhone or iPad haven't been measured.** The library's maps take about 120 MB of graphics memory, and the hair about 65 MB more once it's fetched.

Its private page is `wsh-lookdev-room` on Cloudflare, published with Serena's OK on December 24, 2026. Pushing a change to `lookdev-pbr` republishes it through `.github/workflows/deploy-lookdev-room.yml`. `python3 key.py` makes new links. Serena's link and the guest link (made for Gemini) are separate: raise `GUEST_ROUND` in `worker.js` to shut guests out without touching hers. `node --test gate.test.mjs` checks the lock.
