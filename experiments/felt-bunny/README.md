# Felt bunny: pass-off

**Assignment, December 22, 2026.** Serena said yes to the Bunny Hatchling as the second character through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md). Work through step 4, her first look on her phone, then stop until she loves it. After that, bring the bunny into the game (steps 5 to 7). The rebuild is authorized. Credits, purchases and public release aren't.

Nothing is built yet. Steps 1 and 2 are mostly done below.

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

## The mouth: build it properly this time

The expression sheets show open mouths, a surprised o, a wink, a frown, a crooked mouth and small brows. The game can't do any of that yet. `game/src/core/expressions.mjs` only has lids, head tilt, ear lift and smile width, so the axolotl's face does less than her CH-07 sheet too. Give the bunny a mouth that opens and frowns, eyes that close separately, and stitched brows for the few moods that need them. Then give the same to the axolotl. Serena has been told about the gap.

## What the couple's charts change

The patterns and colours on the sheet belong to a sample couple. In the game, the charts choose the felt colours, the Venus pattern stitched in each ear (first person on the bunny's own left), the Moon mark, and the tail: the pom-pom sitting short, on an upward curl, or on a long sweep. The clip swaps the ear patterns partway, so ignore them there.

## Starting from the axolotl's work

- **Copy the approach** from [`felt-axolotl/`](../felt-axolotl/README.md): `shape.py` (rounded shapes blended into one body, and painted colour), `build_model.py` (mesh, bones, stitches, GLB), `main.js` (felt, wool, yarn and eyes), `pose.js` (movement), `page.html` and `build.sh`. The general parts are the blending helpers, meshing, baked shade, stitch projection, GLB writing, felt texture and wool. The head, frills, body and tail are hers.
- **Judge each round** with `shot.py` (stills of the test page), then `phone.py` (every button at phone size). Put stills beside the sheet at one size every time.
- **Going into the game:** `FAMILIES.bunny` in `game/src/core/creatures.js` becomes a `felt: true` entry like the axolotl's. `wool()`, `fresh()` and `game/src/render/felt.js` can be shared. `prepareFelt()`, `yarn()` and `feltPose()` in `game/src/core/felt.js` assume frills, so split out what both need. Keep the old GLB, unused.

**Traps already met**

- Paint the colours as they're seen. The shaders write the final colour themselves, so nothing should convert it again.
- Yarn drawn with its triangles wound backwards looks inside out.
- Half-closed eyes look cross unless the lid curves only near the end of the blink.
- In PlayCanvas, declare vertex inputs yourself, start custom ones at `SEMANTIC_ATTR2` when position and normal are in use, and declare one uniform per line. Meshes shared between two animals need `incRefCount()`.
- Pale cream on cream is hard to see. Check the outline against a darker backdrop as well.
- Loose wool must stay clear of the eyes and mouth.
- Two colours can mix to brown. `fresh()` fixes it.

## Showing Serena

Her phone can't open Claude artifacts. The axolotl's page is on her Netlify account as `felt-axolotl-test`, locked to her login. Make a second one the same way, `felt-bunny-test`, and leave the lock on. Leave the axolotl's page alone. Include turning, sitting, hopping, napping, a pat, a few moods, and the axolotl's soft cream backdrop.

Tell her in plain words what to look at, and anything that's missing.
