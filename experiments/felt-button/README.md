# Felt Button

Mrs. Birdsong's songbird (CH-03), as his own character ([D-086](../../design/decisions.md#d-086--the-beret-and-button-on-his-own), [D-087](../../design/decisions.md#d-087--button-made-in-felt)). He comes through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) like the axolotl and the bunny.

**Where he stands, December 22, 2026: in the hosted game ([D-088](../../design/decisions.md#d-088--button-joins-the-hill)).** Serena, on this page: "He's adorable so far," and then "He's good to go." She hasn't seen him in the game yet. No Meshy credits were used.

![The CH-03 views, the model from the same sides, then What was that, One sharp scold, Where did it go, hopping, flying and napping](look.jpg)

## What's here

- `bird.py`, `build_model.py`: his shape, colours, shading, bones and where his rope, stitches and eyes go. They write `felt-button.glb` (40,084 triangles, 34 bones, 1.1 MB). `hug.py` works out how his wings wrap round him without sinking in.
- **His own two files now live in the game,** and this page uses them from there: `game/src/core/felt-button.js` (his marking, wool, rope, faces and movement, with no engine in it) and `game/src/render/felt-button.js` (his felt, wood and eyes). `assets/residents/button.glb` is the game's copy of `felt-button.glb`. After a rebuild, copy it over and update its hash in `game/build.mjs` and `design/looks.json`.
- `main.js`, `page.html`, `build.sh`: the test page, on PlayCanvas and the game's own felt studio.
- `props.js`: the pebble, letter and rail he uses on the page. The game has its own.
- `round.py` takes pictures beside the sheet. `phone.py` presses every button at phone size.

## How he's made

- **Separate felt pieces that overlap:** body, two wings, three tuft feathers, three tail feathers, two feet, and a beak in two halves that opens.
- **His marking is a sum, not paint.** `cream()` in the core file says where the cream is, and the render file has the same sum. Change both together.
- **Each wing has a plump oval and five long feathers.** Folded, the feathers shrink to nothing inside the oval. As it opens they grow and fan out behind the rope.
- **In the hug, the wings show their inner side,** which has its own row of stitches. That's how the sheet keeps the rope along the bottom.
- **A pose is a flat list of numbers,** so any two mix. The list is at the top of "how he moves".

## From his clips

The hop, wingbeat, sleep, bend and head tilt follow [the seven takes](../../design/animation-references/README.md#ch-03-button--motion-study-seven-takes). The scold keeps his eyes round, as the sheet does. The angry eyes in the clip were left out on purpose.

## Different from the sheet, or missing

- The drawn wool falls in bigger, clearer V's. His is finer and more tousled.
- From straight on, more of each wing's outer face shows in the drawing. The drawing turns the wings toward us from every side, which a solid shape can't do.
- His tail hangs lower from the side than drawn, so that it shows as three feathers from behind.
- **Looking back** goes a little past his shoulder, not all the way round. Further than that, the wool on his back stretches.
- **On the pebble**, some of it shows between his feet. In the clip he hides it completely.
- **His size** in the game is 0.30 with his tuft.

## His little scenes

![The pebble, the letter, one foot tucked on a rail, and looking back](scenes.jpg)

`pebbling`, `posting`, `perched`, `turning`, `back`, `shiver` and `fly` in the core file each take a time in seconds and give a pose. `letterAt` says where the letter is, held or dropped. Flying starts with a crouch and a jump, and the wings fold last when he lands.

Two extra joints between his body and head (`neck1`, `neck2`) share out every turn and tilt.

## Checked

Desktop Chromium, software rendering: four sides beside the sheet, six faces, the hop, wingbeat, nap, pebble and letter in stills, and the page at 375 × 640, 393 × 760 and 430 × 850. Every button and a drag worked, with no page errors. Crown, back, side and breast colours were within a few shades of the sheet when measured. **Not checked:** a real phone, Safari, speed, or the Foundry's measured clearance tests.

## Traps already met

- The wing's own axes are mirrored, so its triangles must be turned round. Left alone, you look through the front of the wing at its inside, and it reads as a hole.
- Thin edges throw off crumbs of felt. `biggest()` keeps one piece.
- A half-closed eye with a flat lid looks cross. Close it quickly and curve it only at the end.
- An open beak shows cream behind it. The felt there turns dark as the beak opens.

## His page

`felt-button-test` on Serena's Netlify account, locked to her team login. Live since December 22, 2026 (deploy `6b2b743b0775855914d57222`). To update it, run `build.sh` and deploy a folder holding only `dist/index.html`.
