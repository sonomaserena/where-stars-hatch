# Mrs. Birdsong in the hatchlings' felt

Rollout step 04P ([D-089](../../design/decisions.md)). December 23, 2026. **Serena accepted it December 23, 2026: "Yes that is exactly what was missing."** In the game since D-091.

She asked for the residents' skin to be as handmade as the felt axolotl's, with eyes and faces that aren't "sharp like a drawn marker." This is Mrs. Birdsong with that done, beside how she was and beside the axolotl.

![Before, now, the axolotl; whole, close, laughing](look.jpg)

- **What changed:** the felt on her face and hands, her eyes, glints, lashes, smile, open mouth and glasses. All of it is in [`game/src/render/felt-skin.js`](../../game/src/render/felt-skin.js), which goes on over her when she's loaded. Her model file is untouched.
- **What didn't:** the shape of her face, her hair, knitting, trousers, boots, hats and the light on them. `felt-yarn.js` is unchanged.
- **How:** 15,000 loose fibres in the axolotl's drawing, scaled to her head (`K`), over the axolotl's matted wool. Her blush and nose come from her own picture, smoothed (`soften`). `tone` is her skin as seen in daylight. The wool takes its pale fibres from the skin's own colour, for deep tones later. Deeper tones have been tried on a test doll ([picture](deep-tones.jpg)). To give this skin to anyone else, use [the felt and yarn skill](../../asset-foundry/felt-yarn-character/references/skin.md).
- **Different from the sheet:** her nose is softer edged than drawn, and her glasses are twisted waxed thread where the sheet has smooth brass wire.
- **`hats.py`** makes her spring and summer hats (D-092), fitted to her hair from `data/hair.f32`.
- **`bake.py`** works out her skin ahead of time and writes `assets/residents/mrs-birdsong-skin.bin`, which the game and this page both read.
- **Not checked:** a phone's speed.

## Her page

`felt-birdsong-test` on Serena's Netlify account, team `hollisaine-sonoma`, site `24d74faa-f673-4d6f-a20b-980e7d702da9`, locked to her team login. Run `build.sh`, then publish `dist/` without `test.html`. It replaced the earlier viewer, whose files are in [felt-mrs-birdsong](../felt-mrs-birdsong/README.md).

**Moved December 23, 2026.** That account ran out of credits, so Serena connected her other Netlify account. Her page is now `wsh-birdsong-test`, team `serena-sonoma`, site `e6f8fa7a-fb96-4a53-9bb2-1fe5aeb3ef96`, at first locked to her team login. The old address still shows the first, slower version. Serena opened the live page to anyone with the address the same day, because Netlify kept asking her to sign in even on the right account. That's her choice: leave it open.

`round.py` takes pictures. `phone.py` presses every button at phone size.
