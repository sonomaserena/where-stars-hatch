# Felt bear: pass-off

**Assignment, December 22, 2026.** Serena asked for the Bear Hatchling to be built the way the bunny and the axolotl were, in a fresh chat. The bear is the third through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) and part of step 04A in the [rollout](../../design/visual-rollout.md). Work through step 4, her first look on her phone, then **stop until she loves it**. After that, bring the bear into the game (steps 5 to 7).

The rebuild is authorized. Spending money or credits, buying anything and making anything public aren't.

Nothing is built yet. Steps 1 and 2 are done: the sheets are approved, the clips are in, and both have been read below.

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

## The face

Fourteen faces, drawn on patches that follow the head, as the other two do it. The axolotl's list of 19 numbers is the newest, and adds a one-sided smirk to the bunny's 18. What's different here:

- **The mouth patch has to follow the muzzle,** which is far more curved than a cheek. Check the open mouth from the side.
- **The nose stays put** while the mouth opens beneath it.
- **The eyebrows are always there,** small and rust-coloured. They tilt for determined, bashful, proud and pouty. The other two only draw brows when a mood needs them.
- **The ears barely move.** The bear's feelings are in its eyes, mouth, cheeks, the tilt of that heavy head, and its paws. Don't borrow the bunny's folding ears.
- Its own left eye winks for mischievous. For bashful, its own right paw comes up to its cheek.

## How it moves

The bear is the slow, steady one: "broad soft paws, deliberate steps, big stretches" ([game design](../../design/game-design.md#families)).

- **Getting around is the slow deliberate step** on all fours, head up, one heavy paw at a time. The turnaround sheet's second gesture has the tip of its tongue out, which is worth keeping. The game's player moves briskly, so it needs a quicker version that still feels heavy.
- **The hop is for being happy.** Take its timing from the study: a slow crouch, a little over half a second in the air, a soft sink and a blink.
- **The big stretch** is both paws up and a huge yawn. It's the bear's signature.
- **The paw pat:** head down, patting the ground with one broad paw.
- **The nap** is curled up with its chin on its paws and its ears round and up. The nap clip's long floppy ears and eyelashes are mistakes.
- **A pat** from the player gets its own small happy answer, slower than the others'.

## What the couple's charts change

The leaves, scallops, crescent and colours on the sheets belong to a sample couple. In the game the charts choose:

- **Colours.** On the sheet's colour pairs, the coat only leans a little and still reads as a honey bear. The ear linings and belly carry the strong colour. The pairs don't all follow one rule, so settle it with the plan's: the first person in the coat, the second in the belly and ear linings.
- **Venus, one pattern in each ear:** a teardrop, a leafy sprig, scallops round the lining, or a wave. The first person's is on the bear's own left, as with the bunny.
- **Moon marks:** rosier cheeks, dark freckles, three pale gold petals with a drop beneath them, or a gold crescent.
- **Mars tail:** the pom-pom sitting short, on an upward curl, or at the end of a long sweep.

## Where to start

Copy the bunny's folder, [`felt-bunny/`](../felt-bunny/README.md). It has the same kind of body: separate pieces, curls, lined ears with patterns, and a pom-pom with three tails. Take from [`felt-axolotl/`](../felt-axolotl/README.md) the 19-number face, `hop`, `rock` and `stretch` in `pose.js`, and the face patches drawn a hair nearer so lumps in the felt never poke through (`faceV` in `main.js`).

Go in the flow's order: shape in plain felt first, then colours, face, wool, stitching. Put it beside the sheet every round (`round.py`), and finish with one pass at phone size (`phone.py`). Commit to main as you go.

Read "Traps already met" in the bunny's notes and the two "taught us" lists in the flow. Most of what went wrong before is written there.

## Showing Serena

She only has a phone, and it can't open Claude artifacts. Make a new project on her Netlify account, `felt-bear-test`, on the team `hollisaine-sonoma`. New ones there start locked to her login. Check that the lock is on for the whole project, and leave it on. Deploy from a clean folder holding only `dist/index.html` and a `netlify.toml` that publishes `dist`, then confirm that opening the page without her login answers 401. Leave `felt-bunny-test`, `felt-axolotl-test` and `axolotl-faces-test` alone.

The page needs turning, sitting, walking, hopping, a nap, a stretch, a pat and every mood, on the same cream backdrop. Send her the link, and pictures in the chat beside the sheet. Write to her in warm plain sentences. In the same message, tell her what to look at first and anything from the sheets that's missing or different.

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
