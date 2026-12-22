# Mrs. Birdsong in PlayCanvas

December 22, 2026. Serena asked for the viewer in the game's own engine, on ordinary `StandardMaterial`, so its light and materials match the game. **A viewer only. Nothing in `game/` has changed, and she hasn't accepted the look yet.**

![Approved art, then this viewer from the front, side and back, then closer](look.jpg)

![Closer: cheek, white strands, knit and bun](near.jpg)

**Her page:** `felt-birdsong-test` on Netlify (deploy `6b2ab62dbec4aae217a4553a`), locked to Serena's team login. This viewer is at the root, and the three.js version is kept at `/first.html`. To update it, deploy a clean folder holding `dist/index.html`, `dist/mrs-birdsong_textured.glb`, `dist/yarn-grain.jpg`, `dist/felt-grain.jpg`, `dist/first.html` (the page one folder up, built) and a `netlify.toml` that publishes `dist`. **After every deploy, check that the login covers all projects.** On December 22 the setting read "non-production only" after a deploy and had to be set back to all. Whether the page was open before that isn't known.

## What's here

- `index.html`: the whole viewer. PlayCanvas 2.24.2 from jsDelivr, the game's version, with the game's ACES tone curve, sRGB and `#f7efe5` behind her.
- `mrs-birdsong_textured.glb`: what the viewer loads. 357,948 triangles, 22.9 MB.
- `mrs-birdsong.glb`: the step before it, without the fine wool or the fuzz.
- `bake_maps.py` makes `mrs-birdsong.glb` from [felt-mrs-birdsong.glb](../felt-mrs-birdsong.glb), and works out which way the wool runs along every strand. `fiber_pass.py` runs in Blender 4.3.2 and makes the textured one, in about four minutes.
- `light_fit.py` and `dye_fit.py` compare her with the sheet inside the engine. `shot.py` and `near.py` take the pictures.

## Serena's settings (second round, December 22)

Up close she still looked like smooth clay. She asked for this, and all of it was read back from the running engine:

- **In Blender:** fine Noise and Voronoi fibres at tiling 80 to 120 in the normal map on skin, hair, trousers and sweater. A twisted ply along the yarn. Stronger occlusion in the knit, under her bangs and round her collar. Two thin fuzz shells on her buns, sweater and cheeks.
- **In PlayCanvas:** `bumpiness` 1.8, `aoIntensity` 1.5, `useSheen` with `sheenGloss` 0.35 in cream and lavender. The glasses are a darker brown at `gloss` 0.4. `gloss` 0.12 and `metalness` 0 on cloth stay from the first round.

Chosen here:

- **Occlusion never goes below 0.40 in the map.** At `aoIntensity` 1.5, anything lower turned the grooves tar black.
- **Her skin's fibres are about a third as deep as the yarn's.** Any deeper and her forehead looked like stubble.
- **Sheen brightness is 0.26 to 0.52,** by cloth. At full strength it hazes over the stitches.
- **The fuzz uses alpha to coverage, not strict hashing.** Hashing (`?fuzz=hash`) looks like sand up close.
- **The new pictures and shells go into her original file.** Blender's exporter would rebuild her skeleton and clips.
- **Key** (1, .91, .82) at 0.85 with blurred shadows, **fill** (.74, .84, 1) at 0.30, **sky** (.84, .75, .70).

## Worth knowing for the next resident

- **`glossInvert` must be off.** A GLB stores roughness, so 0.12 otherwise comes out nearly polished. The game already does this for the doll. The same goes for `sheenGlossInvert`.
- **`bumpiness` and `aoIntensity` do nothing without maps.** They scale a normal map and an occlusion map, so both had to be baked.
- **The game's tone curve shifts colour.** Peach goes yellow and honey goes mustard. `DYE` in `bake_maps.py` corrects each cloth, so other lights may need another look.
- **Draw yarn fibres from the strand's direction, not from texture coordinates.** Coordinates stretch and fold on a knit, and the fibres came out as wood grain. `spin()` in `bake_maps.py` pulls noise out along the strand instead.
- **Look at the normal map after a bake.** For several rounds the fibres reached only the colour, because a comment had swallowed the line that joined them to the normal.
- **Metal goes black with nothing to reflect.** The brass is mostly painted.
- **Turn off `twoSidedLighting` for loose fibres,** or half of them are lit from behind and look like dark prickles.

## Different from the game

- The game draws its felt companions with their own shaders, not `StandardMaterial`. Residents, still played by the doll, do use it, so this is the resident route.
- The studio lights here aren't the garden's. She hasn't stood in the garden, at dusk or by a lantern.
- The game uses hard-edged `PCF3` shadows. These are blurred `VSM` ones.

## Different from the sheet

Everything in [the list one folder up](../README.md#different-from-the-sheet-or-missing). Also: her hair and sweater strands are chunkier and fewer than drawn, her glasses are darker than the sheet's because Serena asked for that, and her lashes stay up when she blinks. Her back reads darker than drawn because the key light is in front, and her hair is a little more golden.

## Checked

Desktop Chromium, software rendering, against a local copy of the engine: front, side and back, four close looks, and every button at 393 × 760 with PlayCanvas's debug build reporting no errors. The buttons also fit at 375 × 640. `asset-foundry/validate.mjs` passes. **Not checked:** a real phone, Safari, speed or memory. At 22.9 MB she is far too heavy for the game as she is.
