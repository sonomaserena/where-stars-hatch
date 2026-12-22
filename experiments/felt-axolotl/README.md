# Felt axolotl

The look the axolotl Hatchling is being rebuilt to reach ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)). Built outside the game on December 22, 2026. Nothing in the game uses it yet.

![Sitting, blinking, walking and napping, in the light coat](look.jpg)

**Serena accepted this model on her phone, December 22, 2026** ("She is so freaking precious"), after "This is what I want" for the look itself. She saw no significant difference between the light and full coats, so the light coat is the one to use.

- `shape.py`, `build_model.py`: her shape, colours, shading, bones, and where her eyes, yarn and stitches go. They write `felt-axolotl.glb`.
- `felt-axolotl.glb`: 32,500 triangles, 28 bones, painted felt colours. Colour alpha is the baked soft shadow. `_ZONE` marks head, body, tail and frills. Thread lines and eye positions are in `extras`.
- `main.js`: the felt surface, the loose wool, yarn, stitches and eyes. three.js, for the test page only. `pose.js` holds the movement and has no engine in it.
- `build.sh` makes `dist/index.html`. It needs `npm install` first. Rebuilding the GLB also needs numpy, scikit-image and fast-simplification.

**Weight.** The light coat draws about 260,000 triangles with 34,000 fibres, against about 1.4 million for the version she approved. The full coat has 120,000 fibres. Neither has been timed on a phone.

**To bring her into the game**

1. Bring the felt, wool, yarn and eye shaders into `game/src/render/` as they are. PlayCanvas draws them identically (see the engine check), and the filmic tone mapping doesn't touch them. Feed them the garden's light, so she dims at dusk and glows by a lantern with everything else.
2. Thin the coat further when she is small on screen, and use the light coat everywhere, Look Closer included.
3. Keep the accepted motion (D-070, D-072), and wire up expressions, inherited colours, Moon marks, frill ornaments and tails from CH-07. None of those exist here.
4. Run the Asset Foundry's articulation and phone checks. Only the starter GLB check has been run (`validate.mjs glb`, passed).

## Engine check

December 22, 2026, PlayCanvas 2.24.2 with the game's camera settings (ACES, sRGB), desktop Chromium with software rendering, 720 × 1280, light coat. Four poses compared with the three.js page: sitting, blinking and walking matched exactly to two decimals (mean difference 0.00 out of 255), and the nap differed by 0.06. It covers a plain backdrop only: no garden, no garden light, no phone.

`engine-check/playcanvas.js` is the drawing side. Bundle it with esbuild (`playcanvas`, `three`, `.b64` as text), load it on a page with canvases `c` and `g` and `window.__TEST={}`, pose with `AXO.show(...)`, then call `PCSHOW()`.
