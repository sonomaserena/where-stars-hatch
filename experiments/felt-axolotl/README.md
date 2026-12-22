# Felt axolotl

The look the axolotl Hatchling is being rebuilt to reach ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)). Built outside the game on December 22, 2026. Nothing in the game uses it yet.

![Sitting, blinking, walking and napping, in the light coat](look.jpg)

**What Serena has approved:** the sitting version's look ("This is what I want"), which had the full coat and no skeleton. **Awaiting her phone check:** this lighter model, its light coat, and the walk, nap and pat.

- `shape.py`, `build_model.py`: her shape, colours, shading, bones, and where her eyes, yarn and stitches go. They write `felt-axolotl.glb`.
- `felt-axolotl.glb`: 32,500 triangles, 28 bones, painted felt colours. Colour alpha is the baked soft shadow. `_ZONE` marks head, body, tail and frills. Thread lines and eye positions are in `extras`.
- `main.js`: the felt surface, the loose wool, yarn, stitches and eyes. three.js, for the test page only. `pose.js` holds the movement and has no engine in it.
- `build.sh` makes `dist/index.html`. It needs `npm install` first. Rebuilding the GLB also needs numpy, scikit-image and fast-simplification.

**Weight.** The light coat draws about 260,000 triangles with 34,000 fibres, against about 1.4 million for the version she approved. The full coat has 120,000 fibres. Neither has been timed on a phone.

**To bring her into the game**

1. Redraw the felt surface and wool in PlayCanvas. The three.js shaders don't carry over as they are, and the game's filmic tone mapping shifts pinks cooler, so match the colours on screen, not by number.
2. Thin the coat further when she is small on screen, and use the full coat only in Look Closer.
3. Keep the accepted motion (D-070, D-072), and wire up expressions, inherited colours, Moon marks, frill ornaments and tails from CH-07. None of those exist here.
4. Run the Asset Foundry's articulation and phone checks. Only the starter GLB check has been run (`validate.mjs glb`, passed).
