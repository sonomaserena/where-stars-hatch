# Felt bear

The Bear Hatchling, third through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) and part of step 04A in the [rollout](../../design/visual-rollout.md). Serena asked for him on December 22, 2026.

**Where he stands: accepted outside the game, and not in it yet.** Serena, December 23, 2026, of his test page: "he looks good in the test." Next is step 5 of the flow, bringing him in unchanged. Nothing in `game/` has changed so far. Spending and buying aren't authorized.

**To bring him in,** start from the bunny's two files, `felt-bunny.js` in `game/src/core` and `game/src/render`:

- His cloth and wool in PlayCanvas, matching this page.
- The couple's two colours, which `fresh()` keeps clear, then the four ear patterns, three Moon marks and the tails. They're in the model, but this page wears only one of each.
- All fourteen faces, and a moment in the game that calls for each.
- His sit, walk, hop, nap and paw pat, joined to what hatchlings do in the garden. The walk here is slow, so the game needs a quicker one. The game's posing also needs `w` (below).
- The Test room, `design/looks.json`, both builds, and a second look from Serena.

![The CH-05 turnaround on the left, the model on the right](look.jpg)

[Every face](faces.jpg), [the poses](poses.jpg) and [what the charts change](charts.jpg), each beside the sheet.

## His page

`felt-bear-test` on Serena's Netlify account, team `hollisaine-sonoma`, locked to her login for the whole project. Live since December 22, 2026 (deploy `6b2a90a4812c7165e796ec9e`). Opened without her login, it answers 401. To update it, run `build.sh` and deploy a clean folder holding only `dist/index.html` and a `netlify.toml` that publishes `dist`. Leave `felt-bunny-test`, `felt-axolotl-test` and `axolotl-faces-test` alone.

## What's here

- `shape.py`, `build_model.py`: his shape, colours, shading, bones, stitches, ear patterns, Moon marks, tails and face patches. They write `felt-bear.glb`. They need numpy, scikit-image and fast-simplification.
- `felt-bear.glb`: 48,009 triangles, 21 bones. Colour alpha is the baked soft shadow. `_ZONE` marks 0 head, 1 body, 2 pom-pom, 3 ear wool, 4 ear lining, 5 nose, 6 and 7 the stalks of the curled and sweeping tails, 8 muzzle, 9 front legs, 10 hind legs. Threads, the four Venus patterns, three Moon marks and the face patches are in `extras`.
- `main.js`: the felt surface, 24,500 loose curls, yarn and the drawn face. three.js, for the test page only. `pose.js` holds the movement and the moods, with no engine in it.
- `round.py turn|dark|plain|faces|poses|moves|nap|wear` puts the sheet beside the model. `colours.py` compares colours at the same spots. `look.py` is closer. `phone.py` presses every button at phone size. `pictures.py` makes the tall pictures for Serena.
- `build.sh` makes `dist/index.html`, after `npm install`.

A frame draws about 332,000 triangles, against about 328,000 for the bunny.

## How he was made to do it

- **The face is 24 numbers.** The first 19 are the axolotl's, in the same order. Then come his own five: tilt and height for each eyebrow, his own left first, and the tip of his tongue.
- **The muzzle is its own piece,** a bump blended onto a thin oval patch that follows his face. Without the patch, its edge has a sharp corner from the side. Its lower half drops as the mouth opens (`jaw` in `main.js`), and the drawing drops with it.
- **`w` in a pose** is a turn about x made before the others. When his body tips forward, `w` stands a leg or his head up straight again. The bunny and axolotl don't have it, so the game's posing code needs it.
- **The walk plants each paw** (`plant` in `pose.js`): it works out where the joint is and puts the paw exactly on the ground, so he doesn't hover or slide much. One stride takes 1.95 seconds and carries him 0.92 units. The game needs a quicker version.
- **`trunk` and `bust`** carry only his torso, so it can flatten when he's on all fours without squashing his legs or head.
- **The torso is round underneath,** below the ground. The shader flattens it while he sits. Cut flat, it looked sliced when he lay down.
- **The cream patch, soles and pads are drawn in the shader** (`patchAt`, with a twin in JavaScript for the loose wool), so the edge can be ragged.
- **Shade near the ground** (`low` in `main.js`) follows him as he moves. It isn't baked in, so a lifted paw isn't dark.

## Traps met

- Hard-edged locks in the wool tile look like carved wood. Blur them, and keep about a third of the grain.
- The forehead needs quieter wool, or the locks read as wrinkles.
- Loose curls hide the creases between his pieces. They thin out where the baked shade is dark.
- Stretching a short band of leg smears its wool. Spread the bend over a longer stretch.

## Different from the sheets, or missing

- **The two sheets draw slightly different bears.** The body, heart-shaped patch and cream stitching come from the turnaround, and the eyebrows from the expression sheet. The green leaves and pink scallops on the expression sheet weren't used.
- The sample couple's colour pairs (sage and lavender) aren't made. The game's colour code will do them.
- The page wears only the sample couple: a sprig, scallops, the crescent and a short tail. The other patterns, marks and tails are in the model and in `charts.jpg`.
- From three-quarters the far ear is nearly edge-on, and from the side less of the eye shows. The sheet turns both toward us.
- A hind foot peeks out beside each front paw in the calm sit. From the side, the thigh and paw are less distinct than drawn.
- His outline is fuzzier than the sheet's neat, knobbly one.
- In the paw pat, the cream is under the paw, not over the toes. The soles are smaller and rounder than drawn. The wave has no hook at its end.
- Eyes are slightly larger than drawn, on purpose.

## Checked

Desktop Chromium, software rendering, December 22, 2026: four views, fourteen faces, seven poses, the hop and walk frame by frame, and the open mouth from the side. The page was run at 375 × 640 with every button, every mood and a pat, with no page errors. The buttons fit at 393 × 760 and 430 × 850 too. Forehead, cheek, chin, muzzle and paw-top colours are within about 18 of the sheet out of 255. The lower paws and haunches are lighter than drawn.

**Not checked:** a real phone, Safari, speed, and the Foundry's measured clearance tests. Clearance was judged by eye.

## What to match

- **The body:** the [CH-05 turnaround](../../concept-art/companions/CH-05-hatchling-turnaround-r01.png). It leads.
- **The faces and poses:** the expression sheet, [page 1](../../concept-art/companions/CH-05-hatchling-expressions-r01.png) and [page 2](../../concept-art/companions/CH-05-hatchling-expressions-r01-page-2.png).
- **The movement:** four clips, with [notes on what to use and what not to copy](../../design/animation-references/README.md#ch-05-bear-hatchling--motion-study-four-takes). Read those notes before opening a clip. Some of the clips' ears are wrong.
- **How finished it should feel:** the [felt bunny](../felt-bunny/README.md) and [felt axolotl](../felt-axolotl/README.md). Serena loves both.

The CH-05 plans call the old model the shape to match. [D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows) overrides that. Don't start from `hatchling-bear.glb`.

**The two sheets draw slightly different bears.** The turnaround has a small heart-shaped belly patch, cream stitching and no eyebrows. The expression sheet has a long belly panel, a rust-coloured seam and small stitched eyebrows. Take the body, patch and stitching from the turnaround, and the eyebrows from the expression sheet, because the faces need them. Tell Serena about that choice at her first look.

## What makes this one the bear

Read from the sheets:

- **Warm honey brown,** not mustard and not yellow. Pixel readings are about `#F5A049` on the lit forehead and `#D27C2B` in shade. Measure again as you go.
- **Fat, swirling wool.** The curls are bigger and softer than the bunny's, laid over each other like wood shavings.
- **A big round head,** wider than the body, sitting right down on it with no neck. Full low cheeks.
- **Big round ears, set wide,** each about half as wide as the head. They're thick, with a plump rolled rim, cream running stitches along it, and a rust-rose felt lining.
- **A cream muzzle that sticks out.** It's a short soft bump in smooth felt, with a brown nose sitting on top like a button, a short line down from it, and a small wide smile. This is the one part neither the bunny nor the axolotl has.
- **Tall oval dark brown eyes,** close to the muzzle, with one soft highlight near the top. They're small beside the axolotl's. Start at the sheet's size and go up only a little.
- **Peach-pink blush,** wide, low and outside the eyes.
- **A cream belly patch** with a ragged woolly edge.
- **Broad heavy paws.** Two stitched lines on each make three toes. The soles and paw pads are cream.
- **A cream pom-pom tail,** knobbly, low on the rump.
- **Cream running stitches** down the forehead, over the crown and down the back.

**It sits two ways, so the legs have to allow both.** The turnaround's calm sit has the front paws together on the ground between two big haunches. The expression sheet's belly sit is back on its rump, soles facing us and front paws free. Build the legs as separate overlapping pieces from the start, with the hind legs able to swing forward.

## How he moves

The bear is the slow, steady one: "broad soft paws, deliberate steps, big stretches" ([game design](../../design/game-design.md#families)). Built: the calm sit, belly sit, slow walk with the tip of his tongue out, happy hop (timed from the study: a slow crouch, 0.57 seconds in the air, a soft sink and a blink), curled nap, big stretch with a yawn, paw pat, and a slow lean when he's patted. His ears barely move. Don't give him the bunny's folding ears.

## What the couple's charts change

The leaves, scallops, crescent and colours on the sheets belong to a sample couple. In the game the charts choose:

- **Colours.** On the sheet's colour pairs, the coat only leans a little and still reads as a honey bear. The ear linings and belly carry the strong colour. The pairs don't all follow one rule, so settle it with the plan's: the first person in the coat, the second in the belly and ear linings.
- **Venus, one pattern in each ear:** a teardrop, a leafy sprig, scallops round the lining, or a wave. The first person's is on the bear's own left, as with the bunny.
- **Moon marks:** rosier cheeks, dark freckles, three pale gold petals with a drop beneath them, or a gold crescent.
- **Mars tail:** the pom-pom sitting short, on an upward curl, or at the end of a long sweep.

## After she loves it

The model, colours and shaders go into the game unchanged. The bunny's commit `eac9e5a` and the axolotl's `945cbdf` show every file that changes. For the bear:

- `game/src/core/felt-bear.js` and `game/src/render/felt-bear.js`, modelled on the bunny's two. The face patches are shared, in `render/felt-face.js`. Add the bear to `CLOTH` in `render/felt.js`.
- `FAMILIES.bear` in `core/creatures.js` becomes a `felt: 'bear'` entry. `prepareCreature` and `creaturePose` choose by that name, and today they only know the bunny and everyone else.
- The model's fingerprint goes in `creatures.js`, `build.mjs` (which also lists the families whose file ends in `-felt`) and `design/looks.json`. Keep the old GLB, unused.
- The game lifts every hatchling a little with each step unless its bones say `hops`. The bear's feet should stay on the ground.
- Moments that call for a move arrive as `stretch`, `cheer`, `rock` and `drowsy`. `LONG_STRETCH` in `core/game.js` holds a waking hatchling still until its yawn is done. Add the bear.
- The Test room's Movement choice is for the axolotl only. Open it to the bear.
- There is no bear Budling yet, so the game draws the Hatchling larger with wing buds. Check it still looks right.
- Some tests treat the bear's ears and tail as the old model's (`test/traits.test.js`, `test/creatures.test.js`).

Pushing a change to `game/` or the hatchlings' model files updates her private game by itself. Run the full test suite once, just before that push. Then give her the second look, record her words in the ledger, and update step 04A in the rollout. The fox is the last of the four.
