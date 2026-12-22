# Felt axolotl

The look the axolotl Hatchling is being rebuilt to reach ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)). Built outside the game on December 22, 2026. The game uses this model and these shaders ([D-077](../../design/decisions.md#d-077--the-felt-axolotl-joins-the-game)). Its copies are `assets/hatchlings/hatchling-axolotl-felt.glb`, `game/src/core/felt.js` and `game/src/render/felt.js`.

![Sitting, blinking, walking and napping, in the light coat](look.jpg)

**Serena accepted this model on her phone, December 22, 2026** ("She is so freaking precious"), after "This is what I want" for the look itself. She saw no significant difference between the light and full coats, so the light coat is the one to use.

- `shape.py`, `build_model.py`: her shape, colours, shading, bones, and where her eyes, yarn and stitches go. They write `felt-axolotl.glb`.
- `felt-axolotl.glb`: 32,500 triangles, 28 bones, painted felt colours. Colour alpha is the baked soft shadow. `_ZONE` marks head, body, tail and frills. Thread lines and eye positions are in `extras`.
- `main.js`: the felt surface, the loose wool, yarn, stitches and eyes. three.js, for the test page only. `pose.js` holds the movement and has no engine in it.
- `shot.py` and `phone.py`: stills for judging a round, and one pass of the whole page at phone size.
- `build.sh` makes `dist/index.html`. It needs `npm install` first. Rebuilding the GLB also needs numpy, scikit-image and fast-simplification.

**Weight.** The light coat draws about 260,000 triangles with 34,000 fibres, against about 1.4 million for the version she approved. The full coat has 120,000 fibres. Neither has been timed on a phone. The game thins the wool as she gets smaller on screen.

## In the game

![Garden by day, dusk and night, Look Closer at night, carrying an apple, tucked in, four colour pairs, and her Bond Book portrait](in-game.jpg)

Checked December 22, 2026, in the built game through the Test room, in desktop Chromium with software rendering at phone size: afternoon, sunset, dusk, night, Look Closer by day and night, the doormat nap, the cushion and blanket, wing buds, a carried apple, a hatching, and growing up with its Bond Book portrait. All fourteen expressions were drawn in the game’s renderer. No page errors.

**Serena accepted the look in the game, on her phone, December 22, 2026:** "She looks so good!" How she was made is now the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md).

**Not checked:** speed on a phone, and the Foundry's measured clearance tests. Clearance was judged by eye from these pictures and the earlier test page.

## Engine check

December 22, 2026, PlayCanvas 2.24.2 with the game's camera settings (ACES, sRGB), desktop Chromium with software rendering, 720 × 1280, light coat. Four poses compared with the three.js page: sitting, blinking and walking matched exactly to two decimals (mean difference 0.00 out of 255), and the nap differed by 0.06. It covers a plain backdrop only: no garden, no garden light, no phone.

`engine-check/playcanvas.js` is the drawing side. Bundle it with esbuild (`playcanvas`, `three`, `.b64` as text), load it on a page with canvases `c` and `g` and `window.__TEST={}`, pose with `AXO.show(...)`, then call `PCSHOW()`.
