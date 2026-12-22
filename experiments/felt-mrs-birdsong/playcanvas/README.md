# Mrs. Birdsong in PlayCanvas

December 22, 2026. Serena asked for the viewer in the game's own engine, on ordinary `StandardMaterial`, so its light and materials match the game. **A viewer only. Nothing in `game/` has changed, and she hasn't accepted the look yet.**

![Approved art, then this viewer from the front, side and back, then closer](look.jpg)

**Her page:** `felt-birdsong-test` on Netlify (deploy `6b2aa95376a301bb50ac891e`), locked to Serena's team login. This viewer is at the root, and the three.js version is kept at `/first.html`. To update it, deploy a clean folder holding `dist/index.html`, `dist/mrs-birdsong.glb`, `dist/first.html` (the page one folder up, built) and a `netlify.toml` that publishes `dist`.

## What's here

- `index.html`: the whole viewer. PlayCanvas 2.24.2 from jsDelivr, the game's version, with the game's ACES tone curve, sRGB and `#f7efe5` behind her.
- `mrs-birdsong.glb`: 226,392 triangles, 13.8 MB, the doll's bones and five clips. Head and body each have 2048 px colour and normal maps and a 1024 px occlusion map. Eyes, glints, lashes and glasses are separate nodes under `Head`.
- `bake_maps.py` makes it from [felt-mrs-birdsong.glb](../felt-mrs-birdsong.glb). `light_fit.py` and `dye_fit.py` compare her with the sheet inside the engine. `shot.py` takes the pictures.

## Serena's settings

On every cloth material: `useSheen`, `sheenGloss` 0.25, `gloss` 0.12, `metalness` 0, `bumpiness` 1.4, `aoIntensity` 1.2, and a sheen that is the material's own colour, warmed and lightened. All were read back from the running engine.

Left to us, and chosen here:

- **Sheen strength 0.42.** At full strength it hazes over the dark lines between stitches.
- **The glasses and the glints in her eyes are skipped.** Brass is metal, and the glints are light.
- **Key** (1, .91, .82) at 0.85 with blurred shadows, **fill** (.74, .84, 1) at 0.30, **sky** (.84, .75, .70). Rounded from a fit against the sheet.

## Worth knowing for the next resident

- **`glossInvert` must be off.** A GLB stores roughness, so 0.12 otherwise comes out nearly polished. The game already does this for the doll. The same goes for `sheenGlossInvert`.
- **`bumpiness` and `aoIntensity` do nothing without maps.** They scale a normal map and an occlusion map, so both had to be baked.
- **The game's tone curve shifts colour.** Peach goes yellow and honey goes mustard. `DYE` in `bake_maps.py` corrects each cloth, so other lights may need another look.
- **Metal goes black with nothing to reflect.** The brass is mostly painted.
- **Turn off `twoSidedLighting` for loose fibres,** or half of them are lit from behind and look like dark prickles.

## Different from the game

- The game draws its felt companions with their own shaders, not `StandardMaterial`. Residents, still played by the doll, do use it, so this is the resident route.
- The studio lights here aren't the garden's. She hasn't stood in the garden, at dusk or by a lantern.
- The game uses hard-edged `PCF3` shadows. These are blurred `VSM` ones.

## Different from the sheet

Everything in [the list one folder up](../README.md#different-from-the-sheet-or-missing). Also: her back reads darker than drawn because the key light is in front, and her hair is a little more golden.

## Checked

Desktop Chromium, software rendering, against a local copy of the engine with the same checksum as jsDelivr's: four sides, walk, wave, blink, the look over her glasses, dragging, and every button at 375 × 640 and 393 × 760, with PlayCanvas's debug build reporting no errors. **Not checked:** a real phone, Safari, speed or memory. At 13.8 MB she is too heavy for the game as she is.
