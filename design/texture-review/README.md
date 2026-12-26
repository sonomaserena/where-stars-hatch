# The winter doll in the garden

In **Test room**, set **Textures** to **Compressed**, choose **Noon** or **Dusk**, and tap **Play this**. Open Test room again to check whether compression is active. Switch to **Original** with the same choices to compare the cheek colour, curve of the smile, cream stitches and raised green loops. Back to my garden restores everyday play, which uses compression by default on supported devices. Serena approved the look on iPhone and reported smoother movement.

## Original on the left, compressed on the right

Each pair uses the same camera, idle pose and light. These are captures from the game canvas. The sky behind it is a separate layer. The garden and companion can move. Noon uses the first daylight key of the game's evening lighting curve.

| View | Noon | Dusk |
| --- | --- | --- |
| Walking distance | ![Daylight, whole doll](noon-walk.png) | ![Dusk, whole doll](dusk-walk.png) |
| Face and sweater | ![Daylight portrait](noon-near.png) | ![Dusk portrait](dusk-near.png) |
| Stitch detail | ![Daylight stitches](noon-knit.png) | ![Dusk stitches](dusk-knit.png) |

## What the phone loads

Both versions use the same JPEG, PNG and WebP sources. The game converts them in a worker, one at a time. It keeps 4×4 ASTC blocks for colour, face and normal maps, with independent weights for the two normal directions. The blue normal component is averaged within each block. This is lossy, especially on raised stitches. Colour mips are averaged in linear light. Roughness and ambient occlusion keep the exact red samples in R8. Packing those two maps together would use the same two bytes per texel and require changes to sampling and loading. No material settings, sizes, shadow targets or geometry changed.

The earlier prebuilt ASTC trial added about 6.9 MiB to a cold visit. Basis in KTX2 would require a transcoder and alternative encoded assets. This version instead spends CPU time encoding the maps on each load and needs no second asset set or external decoder. It does not establish a loading speed win. On unsupported devices or a conversion error the game uses the original image. The diagnostic `__wsh.R.textureReport()` lists conversions, fallbacks and cumulative worker time.

Both modes share the residents' felt grain and their identical seeded wool tile. The original skin map is still available if either stand-in is visible or dressing fails. Once all three replacements succeed the renderer detaches and releases it.

## Measurements

December 26, 2026. The reference was ab9de01e, the new hosted build game-b4f153ee47. PlayCanvas `__wsh.R.memory()` counts in MiB (1,048,576 bytes), rounded independently. The difference is 240.1 MiB, or 44.7% of the original total.

| Winter garden | Textures | Other buffers | Total |
| --- | ---: | ---: | ---: |
| Before step 3, ab9de01e | 463.7 | 73.1 | 536.8 |
| Shared textures, Original | 431.6 | 73.1 | 504.7 |
| Shared textures, Compressed | 223.6 | 73.1 | 296.7 |

Chromium with SwiftShader, 384 × 440 CSS pixels, winter axolotl, held afternoon, starting garden. Each run waited for the dressed player, Angler, Mrs. Birdsong, Nest and furnished cottage. The allocation harness suppressed WebGL draw calls during warm-up to avoid rasterizing every frame in software. It left uploads, scene logic and PlayCanvas accounting active. These are allocation figures, not peak process memory, frame rates or measurements on an Apple device. The separate rendered trials reached the garden with no game errors. An unthrottled draw path with software rendering recorded 504.7 MiB with original images and 296.7 MiB compressed at the character and rooms checkpoint.

The worker handled 37 maps with no fallback in this scene, including 26 cloth maps, three player maps and eight resident maps. The rendered compressed run spent 5.56 seconds cumulatively on the worker including bitmap decoding and scheduling under CPU contention. This overlaps other work. Phone startup and battery cost remain unmeasured.

Cold local HTTP payload, excluding headers and third-party requests, counted the same 53 asset responses (38,311,145 bytes) plus the hosted HTML and game script. The total was 41,370,416 bytes before and 41,374,910 bytes after in either mode, an increase of 4,494 bytes before HTTP compression. With gzip level 6 on the page and script those totals are 39,214,013 and 39,216,158 bytes. Network compression on the private host can differ.

As a separate codec check, ARM's ASTC decoder read the generated top levels. Per-channel RMS errors in 8-bit units were 0.39/0.56/0.78 for the face, 1.94/2.15/1.83 for the knit colour and 3.92/3.97/6.16 for the knit normal. Serena reported that the compressed doll looked indistinguishable on her iPhone and movement felt smoother.
