# The numbers, and why they're those numbers

Accepted on Mrs. Birdsong, December 22, 2026. Locked. These are the yarn, clothes and baked felt. What her skin and face look like now is in [skin.md](skin.md).

## In PlayCanvas (`game/src/render/felt-yarn.js`)

| | Felt: skin, trousers, shoes | Yarn: hair, sweater |
| --- | --- | --- |
| `bumpiness` | 1.8 | 0.68 |
| `aoIntensity` | 1.5 | 0.7 |
| `sheenGloss` | 0.35 | 0.43 |
| Glow | cream, 0.26 to 0.50 | cream on hair and lavender on knit, 0.50 to 0.72 |
| Hollows | the engine's own | warm brown on hair, plum on knit |

Everything is `gloss` 0.12 and `metalness` 0, with `glossInvert` and `sheenGlossInvert` off. Glasses are `gloss` 0.4 in dark brown.

- **Why yarn is so much softer than felt:** at the felt numbers her hair looked "almost like carved wood".
- **Warm hollows:** a standard material can only shade a groove toward black. One replaced shader function, `occludeDiffuse`, shades it toward a colour instead.
- **Back light:** (1, .88, .76) at 0.75, from behind and above, with no shadow. It can't reach the face.
- **Fuzz** uses alpha to coverage. Strict alpha hashing looked like sand up close.
- **Dark cloth:** cream fuzz over deep skin or black hair goes ashy. Below a brightness of 0.14 the glow fades and takes the cloth's own colour. Everything on Mrs. Birdsong is brighter than that, so nothing of hers moved.

## In the bake

- **Fibres:** Noise at tiling 100 and 120 and Voronoi at 80 and 118, gently swirled so they don't line up.
- **Skin fibres are a third as deep as the yarn's.** Any deeper and a forehead looks like stubble.
- **Fibres and plies are blurred before they become relief,** by 0.7 and 1.8 texels.
- **Occlusion never goes below 0.40.** Lower turned grooves tar black.
- **Two fuzz shells,** 0.0055 and 0.0120 off the surface, thinner over thin strands. They fade out of the grooves, and triangles nobody could see are dropped.

## How the twist finds its size

`strand_width.py` walks round each strand from one crease to the next. Mrs. Birdsong's strands are the yardstick: 0.119 in her hair, 0.114 in her white hair, 0.098 in the knit and 0.114 in the ribbing.

- The twist scales straight with the strand. The fine fibres scale with its square root, because real wool fibres don't shrink much on thin yarn.
- The relief scales too, so a thin strand keeps its roundness.
- If a twist would be too fine for the map to hold, it fades out instead of breaking into dots. The build prints how much of the yarn it could hold.
- Anything more than 2.6 times her width is treated as smooth cloth.
- On made-up strands from 0.02 to 0.14 wide, the measured size rose in step with the real one, within about 15%.

## Lessons that cost a round

- **Draw fibres along the strand's direction, not from texture coordinates.** Coordinates stretch and fold on a knit, and the fibres came out as wood grain.
- **Open the normal map after a bake.** For several rounds the fibres reached only the colour, because a comment had swallowed the rest of a line.
- **PlayCanvas drops blend shapes from Draco pieces** without a word. `slim.mjs` leaves the blinking pieces uncompressed.
- **Slimming can merge materials** that look alike in the file but have different names. Keep names unique.
- **PlayCanvas 2.24 ignores a light's private mask.** A light for one character needs a layer of its own.
- **Measure colours against the sheet.** Guessing overshot twice. Measuring showed only the hollows were wrong.
- **Points that belong to no triangle** stall the shadow step. `dress.py` drops them.
- **When refactoring, compare pixels and bytes.** Mrs. Birdsong came out identical, but only after a comparison caught a shadow rule that had been dropped as useless.
