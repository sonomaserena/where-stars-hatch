# Felt Mrs. Birdsong

The first resident through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md). December 22, 2026.

**Where she stands: Serena accepted her look on December 22, 2026: "Mrs. Birdsong looks amazing now—do not change any of her texture or lighting numbers!" She has been in the hosted game since that day ([D-083](../../design/decisions.md#d-083--mrs-birdsong-joins-the-game)), waiting for Serena's second look.** How she's made is now a skill for everyone else: [felt-yarn-character](../../asset-foundry/felt-yarn-character/SKILL.md). Round 1 was the same body in plain colour. Serena, the same day: "she definitely doesn't look like how she should as far as textures and stuff". Round 2 is this page.

![Approved art above, the model below](look.jpg)

[Closer: face, knit, trousers and boots, bun](near.jpg). [Round 1's walk](first-walk-r01.mp4), kept as a record.

## Her page

`felt-birdsong-test` on Serena's Netlify account, team `hollisaine-sonoma`, locked to her team login. Live since December 22, 2026. Its front page is now [the PlayCanvas viewer](playcanvas/README.md), which says how to update it. The three.js page described here is at `/first.html`.

## What's here

- `build_model.py` turns the [Meshy draft](../../assets/mrs-birdsong/meshy/01a29e55/task.json) into `felt-mrs-birdsong.glb`: 120,000 triangles, the doll's 16 bones and five clips. Colour alpha is the baked shadow. `_FLOW` is the direction the fibres run, and its fourth number is the material: 0 skin, 1 honey yarn, 2 silver yarn, 3 knit, 4 ribbing, 5 trousers, 6 boots. Seams, eyebrows, smile and eye patches are in `extras`. It needs numpy, scipy, opencv, trimesh, embreex and fast-simplification.
- `main.js`: the cloth, 36,000 loose fibres, thread, eyes, glasses and poses. three.js, for the test page only.
- `shot.py` makes the comparison pictures. `phone.py` presses every button at phone size. `build.sh` makes `dist/index.html`, after `npm install`.

A frame draws about 351,000 triangles, against about 332,000 for the bear.

## How the yarn was made, for the next resident

- **Don't copy this one: deepen the draft first** (`carve`). Serena ruled it out for everyone after her, because it thickens strands. It left her hair about 4% thicker than Meshy made it and her stitches about 17%. Meshy's knit is the right pattern but too shallow to hold a shadow. Each strand is pushed out and each groove in, measured against the same surface ironed flat. Nothing else made as much difference.
- **Find the fibre direction from the shape.** A strand bends most across itself, so the fibres run the other way, turned 16 to 24 degrees for the twist of spun yarn. Ribbing is told to run straight, because the roll of a hem confuses it.
- **Comb noise along that direction** (`comb`). The steps must be smaller than the noise's grain, or the fibres break into dots.
- **Decide colour a strand at a time.** Votes travel along a strand and stop at the creases, so honey meets silver where one strand ends.
- **Draw the dark line between strands.** The sheet does, and it is what makes knitting read from far away.
- **Keep loose fibres short.** The first try used long ones and she turned to mohair with no visible stitches. Skin gets short flat fibres and no halo ([doll skin](../../design/doll-skin.md)).
- **Open the arms in the drawing before Meshy** ([open_reference.py](../../assets/mrs-birdsong/scripts/open_reference.py)), and keep the doll's resting turns while binding each limb along her own.

## Different from the sheet, or missing

- Yarn strands in her hair are fatter and fewer than drawn, and the gaps between the sweater's columns are wider and darker.
- Eyes are slightly larger than drawn. Eyebrows show their twist more.
- Cheek freckles aren't made.
- On the back of her head, silver and honey still blend into each other in a few places.
- Mitten hands only: no raised finger, thumb or grip. No knitting, book, cup, chair or telescope.
- Her face can blink and look over her glasses. The seven faces on her expression sheet aren't made. Her smile doesn't move.
- No hats, no Button. The mended cuff, the raised finger and her expressions were added for the game ([D-084](../../design/decisions.md#d-084--mrs-birdsongs-face-finger-and-cuff)); this folder's file doesn't have them.
- Walk and wave are the doll's, with her arms brought in 15 degrees when she isn't waving. Her own walk is in the [clip notes](../../design/animation-references/README.md#ch-02-mrs-birdsong--motion-study-six-takes).

## Checked

Desktop Chromium, software rendering: four views, two moments of the walk, the wave, the blink and the look over her glasses. The page was run at 375 × 640 with every button, and its buttons fit at 393 × 760 and 430 × 850, with no page errors. **Not checked:** a real phone, Safari, speed, PlayCanvas, deep skin tones (the skin recipe asks for the deepest first), and the Foundry's measured clearance tests.
