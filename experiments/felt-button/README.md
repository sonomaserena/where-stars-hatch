# Felt Button

Mrs. Birdsong's songbird (CH-03), as his own character ([D-086](../../design/decisions.md#d-086--the-beret-and-button-on-his-own), [D-087](../../design/decisions.md#d-087--button-made-in-felt)). He comes through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) like the axolotl and the bunny.

**Where he stands, December 22, 2026: on his test page, waiting for Serena's first look.** He isn't in the game, and shouldn't go in until she loves him. No Meshy credits were used.

![The CH-03 views, the model from the same sides, then What was that, One sharp scold, Where did it go, hopping, flying and napping](look.jpg)

## What's here

- `bird.py`, `build_model.py`: his shape, colours, shading, bones and where his rope, stitches and eyes go. They write `felt-button.glb` (40,084 triangles, 32 bones, 1.1 MB). `hug.py` works out how his wings wrap round him without sinking in.
- `button.js`: his marking, wool, rope, faces and movement, with no engine in it. `cloth.js`: his felt, wood and eyes.
- `main.js`, `page.html`, `build.sh`: the test page. It runs on PlayCanvas and **the game's own felt studio** (`game/src/render/felt.js`), so he'll look the same in the game. To bring him in, move `button.js` and `cloth.js` into `game/src`.
- `round.py` takes pictures beside the sheet. `phone.py` presses every button at phone size.

## How he's made

- **Separate felt pieces that overlap:** body, two wings, three tuft feathers, three tail feathers, two feet, and a beak in two halves that opens.
- **His marking is a sum, not paint.** `cream()` in `button.js` says where the cream is, and `cloth.js` has the same sum. Change both together.
- **Each wing has a plump oval and five long feathers.** Folded, the feathers shrink to nothing inside the oval. As it opens they grow and fan out behind the rope.
- **In the hug, the wings show their inner side,** which has its own row of stitches. That's how the sheet keeps the rope along the bottom.
- **A pose is a flat list of numbers,** so any two mix. The list is at the top of "how he moves".

## From his clips

The hop, wingbeat, sleep, bend and head tilt follow [the seven takes](../../design/animation-references/README.md#ch-03-button--motion-study-seven-takes). The scold keeps his eyes round, as the sheet does. The angry eyes in the clip were left out on purpose.

## Different from the sheet, or missing

- The drawn wool falls in bigger, clearer V's. His is finer and more tousled.
- From straight on, more of each wing's outer face shows in the drawing. The drawing turns the wings toward us from every side, which a solid shape can't do.
- His tail hangs lower from the side than drawn, so that it shows as three feathers from behind.
- "Where did it go?" has him bent over with his foot barely lifted, not held up to look under.
- **Not made yet:** the letter, the pebble, turning in hops, looking back over his shoulder, shaking off a drip, gripping a rail or a brim, take-off and landing, and one foot tucked up.
- **His size in the game** isn't settled. Start at 0.30 with his tuft (D-086).

## Checked

Desktop Chromium, software rendering: four sides beside the sheet, six faces, the hop, wingbeat and nap frame by frame, and the page at 375 × 640, 393 × 760 and 430 × 850. Every button and a drag worked, with no page errors. Crown, back, side and breast colours were within a few shades of the sheet when measured. **Not checked:** a real phone, Safari, speed, or the Foundry's measured clearance tests.

## Traps already met

- The wing's own axes are mirrored, so its triangles must be turned round. Left alone, you look through the front of the wing at its inside, and it reads as a hole.
- Thin edges throw off crumbs of felt. `biggest()` keeps one piece.
- A half-closed eye with a flat lid looks cross. Close it quickly and curve it only at the end.
- An open beak shows cream behind it. The felt there turns dark as the beak opens.

## His page

`felt-button-test` on Serena's Netlify account, locked to her team login. Live since December 22, 2026 (deploy `6b2b713d636d3b27b9310679`). To update it, run `build.sh` and deploy a folder holding only `dist/index.html`.
