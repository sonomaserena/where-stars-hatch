# Felt bunny

The Bunny Hatchling, second through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md). Serena said yes to making her on December 22, 2026.

**Where it stands, December 22, 2026: in the game ([D-079](../../design/decisions.md#d-079--the-felt-bunny-joins-the-game)), and accepted there by Serena: "She looks great in the game and moves smoothly."** About the test page she had said: "She looks great! I can’t tell anything looks off to me." The game's copies are `assets/hatchlings/hatchling-bunny-felt.glb`, `game/src/core/felt-bunny.js` and `game/src/render/felt-bunny.js`.

![The CH-06 sheet, the model at the same size, then delighted, mischievous, bashful, hopping, napping and stretching](look.jpg)

## What's here

- `shape.py`, `build_model.py`: her shape, colours, shading, bones, stitches, ear ornaments, and the patches her face is drawn on. They write `felt-bunny.glb`. They need numpy, scikit-image and fast-simplification.
- `felt-bunny.glb`: 44,314 triangles, 23 bones. Colour alpha is the baked soft shadow. `_ZONE` marks head, body and legs, tail, ear wool, ear lining, nose and the stalks of the two longer tails, which the test page leaves out. Threads, all four ear patterns, face patches and the ear's own axes are in `extras`.
- `main.js`: the felt surface, 32,000 loose curls, yarn, eyes and mouth. three.js, for the test page only. `pose.js` holds the movement and the moods, with no engine in it.
- `round.py turn|faces|poses|dark` puts the sheet above the model at one size. `zoom.py` is closer. `phone.py` presses every button at phone size.
- `build.sh` makes `dist/index.html`, after `npm install`.

A frame draws about 328,000 triangles, against about 260,000 for the axolotl.

## How she was made to do it

- **Pieces, not one skin.** Legs, body, head, ears and tail are separate shells that overlap, like a sewn toy. The armpits stay open, so the paws can reach her cheeks without tearing.
- **The face is drawn, not modelled.** Two eye patches and one mouth patch follow her head, and 18 numbers draw them: for each eye lid, cheek, slant, brow and size; for the mouth open, wide, curve, o, wobble, sideways and tall; then blush. Every mood is a row in `MOODS`, and any two mix. This is what the axolotl needs next.
- **Each ear has four bends**, given as bend, lean and twist along the ear itself, so both ears take the same numbers.
- **The hop** lasts 1.34 seconds. Front paws land at 0.60, the ears are furthest forward at 0.85 and up by about 1.1, as in the motion study. She only travels while she's in the air.

## Checked

Desktop Chromium, software rendering, December 22, 2026: all four views, all thirteen moods and four poses beside the sheet, the hop frame by frame, a dark backdrop, and the page at 375 × 640, 393 × 760 and 430 × 850. Every button and a pat worked, with no page errors and nothing off the screen. Forehead, cheek and paw colours are within a few shades of the sheet.

That covers the test page. Clearance was judged by eye.

## Different from the sheet, or missing

- Seen from the side or three-quarters, the far ear is nearly edge-on. The sheet turns both ears toward us from every angle, which one solid shape can't do.
- Her wool curls are finer than the turnaround's big swirls, closer to the expression pages. The ear rims are lumpier and less plaited.
- Her eyes are slightly larger than drawn, on purpose.
- The awake loaf and the whole ear flopping sideways have no button.
- The test page shows only the sample couple: scallops and teardrops, a short tail, cream felt. The game has the rest.

## What to match

- **The sheet leads:** [CH-06 turnaround](../../concept-art/companions/CH-06-hatchling-turnaround-r01.png), with [its expressions, page 1](../../concept-art/companions/CH-06-hatchling-expressions-r01.png) and [page 2](../../concept-art/companions/CH-06-hatchling-expressions-r01-page-2.png).
- **The film:** [the motion study](../../design/animation-references/bunny-hatchling-motion-reference.mp4) and [its notes](../../design/animation-references/README.md#ch-06-bunny-hatchling--motion-study). Serena says the clip is good. She hasn't said its look is the target, so where the two differ, follow the sheet.
- **How finished it should feel:** the [felt axolotl](../felt-axolotl/README.md), whom Serena loves.

The [CH-06 plan](../../concept-art/engine/plans/CH-06-hatchling-turnaround-r01.md) says the old model is the shape to match. [D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows) overrides that. Don't start from `hatchling-bunny.glb`.

## What makes this one the bunny

Read from the sheet:

- Warm cream wool, `#F8DCC2`, never white. The wool is short, dense and pebbly, more like tight little curls than the axolotl's long flyaway threads.
- A round head as wide as the body, sitting low on it with almost no neck, and very full cheeks that push out past the face.
- Tall soft ears, thick and rounded, with a puffy rolled rim around a pink felt lining (`#EEB39F`).
- Dark brown eyes, `#583D29`, medium-sized, set wide and low, with one clear highlight. A tiny pink nose and a small w of a mouth.
- Peach blush, brushed on wide and soft.
- Running stitches in caramel thread: down the forehead, over the crown, down the back, around the body and along the ear rims.
- Small paws together in front, round back feet, and a pom-pom tail that is woollier than the rest.

Serena loved big, low eyes and round cheeks on the axolotl. The bunny's drawn eyes are smaller than the axolotl's, so begin at the sheet's size and go up only a little.

## How it moves

- **It hops, and doesn't waddle.** The ears stream back in the air, swing forward over the face about a quarter second after the front paws land, and stand up again by half a second. The first two hops agree, so trust that. Keep the hop tucked and small, as on the expression sheet. The clip stretches the body out and shows long thin back legs, which the sheet doesn't have.
- **Each ear moves on its own.** It needs a root, a middle and a tip, because the sheet folds one ear halfway for mischievous and confused, and drops both for sleepy, bashful and pouty.
- **The nap** is a loaf, chin down, with the ears fallen forward.
- **Paws lift** to the face for bashful and overhead for the sleepy stretch, so keep the armpits open and give the front legs two joints.

## What the couple's charts change

The patterns and colours on the sheet belong to a sample couple. In the game, the charts choose the felt colours, the Venus pattern stitched in each ear (first person on the bunny's own left), the Moon mark, and the tail: the pom-pom sitting short, on an upward curl, or on a long sweep. The clip swaps the ear patterns partway, so ignore them there.

## In the game

![Garden by day, sunset, dusk and night, Look Closer by day and night, napping, tucked in, three colour pairs, a sweeping tail, and one hop](in-game.jpg)

Checked December 22, 2026, in desktop Chromium with software rendering: the built game through the Test room at phone size (following the player, an egg, ready to grow up, the morning after, and the Budling in Look Closer) with no page errors; the garden at four times of day; and the pictures above. The axolotl's moods drew pixel for pixel the same before and after, and both Budlings' prepared models are identical. The full test suite was run once.

**Not checked:** speed on a phone, Safari, and the Foundry's measured clearance tests.

## Traps already met

- Paint the colours as they're seen. The shaders write the final colour themselves, so nothing should convert it again.
- Yarn drawn with its triangles wound backwards looks inside out.
- Half-closed eyes look cross unless the lid curves only near the end of the blink.
- In PlayCanvas, declare vertex inputs yourself, start custom ones at `SEMANTIC_ATTR2` when position and normal are in use, and declare one uniform per line. Meshes shared between two animals need `incRefCount()`.
- Pale cream on cream is hard to see. Check the outline against a darker backdrop as well.
- Loose wool must stay clear of the eyes and mouth.
- Two colours can mix to brown. `fresh()` fixes it.
- A mirrored ear needs its turning axis mirrored and all three of its angles reversed.
- Loose curls in a darker shade of the same colour look grey. Shift them toward caramel.
- Strong light and dark in the wool tile reads as freckles or bread crust. Keep the tile quiet and let the loose curls do the work.
- An ear facing outward crosses the other one when it swings back. Twist it forward as it goes.
- Leave room for the buttons on short phones (`NAV` in `main.js`).

## Her page

`felt-bunny-test` on Serena's Netlify account, set up like `felt-axolotl-test`, locked to her login. Live since December 22, 2026 (deploy `6b2a6536b50885b23da3ee21`, from the model before the extra tails and ear patterns were added; she looks the same); opened without her login, it answers 401. To update it, run `build.sh` and deploy a folder holding only `dist/index.html`.
