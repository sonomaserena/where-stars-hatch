# Felt axolotl

The look the axolotl Hatchling is being rebuilt to reach ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)). Built outside the game on December 22, 2026. The game uses this model and these shaders ([D-077](../../design/decisions.md#d-077--the-felt-axolotl-joins-the-game), [D-080](../../design/decisions.md#d-080--the-axolotls-faces-and-moves-join-the-game)). Its copies are `assets/hatchlings/hatchling-axolotl-felt.glb`, `game/src/core/felt.js` and `game/src/render/felt.js`.

![Sitting, blinking, walking and napping, in the light coat](look.jpg)

**Serena accepted this model on her phone, December 22, 2026** ("She is so freaking precious"), after "This is what I want" for the look itself. She saw no significant difference between the light and full coats, so the light coat is the one to use.

- `shape.py`, `build_model.py`: her shape, colours, shading, bones, and where her eyes, yarn and stitches go. They write `felt-axolotl.glb`.
- `felt-axolotl.glb`: 34,500 triangles, 28 bones, painted felt colours. Colour alpha is the baked soft shadow. `_ZONE` marks head, body, tail and frills. Thread lines, eye positions and the face patches are in `extras`.
- `main.js`: the felt surface, the loose wool, yarn, stitches and drawn face. three.js, for the test page only. `pose.js` holds the movement and has no engine in it.
- `round.py faces` and `round.py moves`: her faces and movement beside the sheet, in one picture. `shot.py` and `phone.py`: stills for judging a round, and one pass of the whole page at phone size.
- `build.sh` makes `dist/index.html`. It needs `npm install` first. Rebuilding the GLB also needs numpy, scikit-image and fast-simplification.

**Weight.** The light coat draws about 263,000 triangles with 34,000 fibres, against about 1.4 million for the first version she approved. It hasn't been timed on a phone. The full coat is gone from the page. The game thins the wool as she gets smaller on screen.

## Faces and movement

![Each face from her expression sheet, with hers beneath it](faces.jpg)

![Stretch, wiggle, hop and the delighted burst, after four poses from the sheet](moves.jpg)

Built December 22, 2026, from the expression sheet (`concept-art/companions/CH-07-hatchling-expressions-r01.png` and its second page) and the four clips in the [motion study](../../design/animation-references/README.md#ch-07-axolotl-hatchling--motion-study-four-takes). **Serena accepted them on the test page the same day: "She's perfect!"**

- **Kept:** her shape, colours, wool, frills, brown eyes, small mouth, waddle, nap and the wiggle when she's patted.
- **New:** thirteen moods, a hop in place for excitement, a slow wiggle, and a stretch with a yawn. Her eyes and mouth are now drawn on soft patches that follow her head, as the bunny's are.
- **Changed on her body:** her front legs are separate pieces, so she can lift her paws. The surface is the same, but the front paws came out slightly paler, and they have pale soles and pink pads.
- **Differs from the sheet:** no splash under the hop, no freckles, and each frill moves as one piece without folding. Her eyes stay brown and larger than the sheet's navy ones, as Serena accepted them.

**Where to see it:** `axolotl-faces-test` on Serena's Netlify account, locked to her login. Live since December 22, 2026 (deploy `6b2a7b59ecf3cfdf6b67d193`). Opened without her login, it answers 401. The accepted page, `felt-axolotl-test`, is unchanged. To update the new one, run `build.sh` and deploy a folder holding `dist/index.html` and a `netlify.toml` that publishes `dist`.

**Checked** in desktop Chromium with software rendering, at 375 × 640: every button and mood, a pat, no page errors, nothing off the screen. Old and new stills of sitting, side, back, blinking, walking and napping were compared by eye. **Not checked:** a real phone, Safari, speed, and the Foundry's measured clearance tests.

**In the game**, December 22, 2026. Her poses are in `game/src/core/felt.js`, and her face is in `game/src/render/felt.js`, on patches she shares with the bunny (`felt-face.js`).

![Waking with a yawn, a hop when admired, delighted, bashful at night, rocking, and three in Look Closer](faces-in-game.jpg)

Checked in the built game through the Test room, in desktop Chromium with software rendering at phone size: waking, being admired, four faces, the rock, and Look Closer by day and night, with no page errors. The bunny is drawn exactly as before. The hop after an apple and the rock in her favourite spot were run in the game's code and do happen, but weren't photographed there. **Not checked:** a real phone, or speed. Serena hasn't seen these in the game yet.

## In the game

![Garden by day, dusk and night, Look Closer at night, carrying an apple, tucked in, four colour pairs, and her Bond Book portrait](in-game.jpg)

Checked December 22, 2026, in the built game through the Test room, in desktop Chromium with software rendering at phone size: afternoon, sunset, dusk, night, Look Closer by day and night, the doormat nap, the cushion and blanket, wing buds, a carried apple, a hatching, and growing up with its Bond Book portrait. All fourteen expressions were drawn in the game’s renderer. No page errors.

**Serena accepted the look in the game, on her phone, December 22, 2026:** "She looks so good!" How she was made is now the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md).

**Not checked:** speed on a phone, and the Foundry's measured clearance tests. Clearance was judged by eye from these pictures and the earlier test page.

## Engine check

December 22, 2026, PlayCanvas 2.24.2 with the game's camera settings (ACES, sRGB), desktop Chromium with software rendering, 720 × 1280, light coat. Four poses compared with the three.js page: sitting, blinking and walking matched exactly to two decimals (mean difference 0.00 out of 255), and the nap differed by 0.06. It covers a plain backdrop only: no garden, no garden light, no phone.

`engine-check/playcanvas.js` is the drawing side. Bundle it with esbuild (`playcanvas`, `three`, `.b64` as text), load it on a page with canvases `c` and `g` and `window.__TEST={}`, pose with `AXO.show(...)`, then call `PCSHOW()`.
