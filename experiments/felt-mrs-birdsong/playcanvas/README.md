# Mrs. Birdsong in PlayCanvas

December 22, 2026. Serena asked for the viewer in the game's own engine, on ordinary `StandardMaterial`, so its light and materials match the game. **A viewer only. Nothing in `game/` has changed, and she hasn't accepted the look yet.**

![Approved art, then this viewer from the front, side and back, then closer](look.jpg)

![Closer: cheek, white strands, knit and bun](near.jpg)

**Her page:** `felt-birdsong-test` on Netlify (deploy `6b2ac198f6ca56c11b535676`), locked to Serena's team login. This viewer is at the root, and the three.js version is kept at `/first.html`. To update it, deploy a clean folder holding a `netlify.toml` that publishes `dist`, and in `dist`: `index.html`, `mrs-birdsong_mobile.glb`, `felt-grain.webp`, `draco/`, and `first.html` (the page one folder up, built). **After every deploy, check that the login covers all projects.** On December 22 the setting read "non-production only" after a deploy and had to be set back to all. Whether the page was open before that isn't known. It held after the next deploy.

## What's here

- `index.html`: the whole viewer. PlayCanvas 2.24.2 from jsDelivr, the game's version, with the game's ACES tone curve, sRGB and `#f7efe5` behind her. `?full` loads the big file, where it's present.
- `mrs-birdsong_mobile.glb`: what the viewer loads. 299,184 triangles, 3.5 MB, with Draco shapes and WebP pictures. Head colour is 2048 px, the other colours and normals are 1024, occlusion is 512.
- `mrs-birdsong_textured.glb`: the full version it's made from, 20.9 MB. `mrs-birdsong.glb` is the step before, without the fine wool or the fuzz.
- To rebuild, in order: `bake_maps.py`, `fiber_pass.py` (Blender 4.3.2, about four minutes), `slim.mjs`.
- `yarn_fit.py`, `light_fit.py` and `dye_fit.py` compare her with the sheet. `shot.py`, `near.py` and `blink.py` take the pictures.
- `draco/`: Google's Draco 1.5.9 unpacker (Apache-2.0), unchanged.

## Serena's settings (third round, December 22)

She loves the face, cheeks and stray edge fuzz: "look amazing now". **Leave those alone.** The yarn looked engraved, "almost like carved wood", and the back of her head was too dark.

| | Skin, trousers, boots | Hair and sweater |
| --- | --- | --- |
| `bumpiness` | 1.8 | 0.68 |
| `aoIntensity` | 1.5 | 0.7 |
| `sheenGloss` | 0.35 | 0.43 |
| Sheen | cream, 0.26 to 0.50 | cream or lavender, 0.50 to 0.72 |

- **Softer relief:** fibres and plies are blurred before Blender bakes them.
- **Warm hollows:** the grooves are dyed brown in her hair and plum in her sweater. `StandardMaterial` can only occlude toward black, so the yarn also swaps in a one-line `aoDiffuseOccPS` that occludes toward the same colours. **The game would need that line too.**
- **A warm back light** (1, .88, .76) at 0.75 from behind and above, with no shadow. It can't reach her face.
- **Her blink is a blend shape called `blink`** on the eyes, glints and lashes. There was no eyelid bone or shape before, only eyes that squashed.
- **Her glasses** are gloss 0.4 and a darker brown than the paint alone, to allow for the back light.
- **Her hairline** has 1,300 short white hairs over the seam between hair and forehead.

From the first two rounds: `gloss` 0.12 and `metalness` 0 on cloth, two fuzz shells on buns, sweater and cheeks (alpha to coverage, because strict hashing looks like sand), occlusion never below 0.40 in the map, and skin fibres a third as deep as the yarn's.

## Worth knowing for the next resident

- **`glossInvert` must be off.** A GLB stores roughness, so 0.12 otherwise comes out nearly polished. The game already does this for the doll. The same goes for `sheenGlossInvert`.
- **`bumpiness` and `aoIntensity` do nothing without maps.** They scale a normal map and an occlusion map, so both had to be baked.
- **The game's tone curve shifts colour.** Peach goes yellow and honey goes mustard. `DYE` in `bake_maps.py` corrects each cloth, so other lights may need another look.
- **Draw yarn fibres from the strand's direction, not from texture coordinates.** Coordinates stretch and fold on a knit, and the fibres came out as wood grain. `spin()` in `bake_maps.py` pulls noise out along the strand instead.
- **Look at the normal map after a bake.** For several rounds the fibres reached only the colour, because a comment had swallowed the line that joined them to the normal.
- **PlayCanvas drops blend shapes from Draco pieces,** without saying so. `slim.mjs` leaves the blinking pieces uncompressed.
- **Slimming can merge materials that look the same in the file** but are told apart by name in the viewer. Keep names unique.
- **Match the sheet with numbers.** `yarn_fit.py` showed the mid-tones were right and only the hollows were wrong.
- **Metal goes black with nothing to reflect.** The brass is mostly painted.
- **Turn off `twoSidedLighting` for loose fibres,** or half of them are lit from behind and look like dark prickles.

## Different from the game

- The game draws its felt companions with their own shaders, not `StandardMaterial`. Residents, still played by the doll, do use it, so this is the resident route.
- The studio lights here aren't the garden's. She hasn't stood in the garden, at dusk or by a lantern.
- The game uses hard-edged `PCF3` shadows. These are blurred `VSM` ones.

## Different from the sheet

Everything in [the list one folder up](../README.md#different-from-the-sheet-or-missing). Also: her hair and sweater strands are chunkier and fewer than drawn, the white hair at the back is paler, her hair is a little more golden, and her glasses are darker because Serena asked for that.

## Checked

Desktop Chromium, software rendering, against a local copy of the engine, on the small file: front, side and back, four close looks, the blink, and every button at 393 × 760 with PlayCanvas's debug build reporting no errors. The buttons also fit at 375 × 640. `asset-foundry/validate.mjs` passes for both files. **Not checked:** a real phone, Safari, speed or memory.
