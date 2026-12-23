# Felt fox

The Fox Hatchling, fourth and last through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) and part of step 04A in the [rollout](../../design/visual-rollout.md). Serena asked for it on December 23, 2026.

**Where it stands: built, waiting for Serena's first look.** Nothing in the game has changed. Don't start there until she loves it.

![The CH-04 turnaround on the left, the model on the right](look.jpg)

[Every face](faces.jpg), [the poses](poses.jpg) and [what the charts change](charts.jpg), each beside the sheet.

## Its page

**Not on Netlify yet.** `wsh-fox-test` exists on Serena's Netlify account (team `serena-sonoma`, site `234a5daa-ab98-4bef-802f-5b4901e3bb65`), locked to her login, and it's empty. Netlify refused the upload on December 23, 2026: "account credit usage exceeded". That's her second account to run out. Don't buy credits without her OK. Her private Cloudflare is the free alternative, and a new page there needs her yes, as the game and the Studio did.

Until then the page is a private Claude page called "Felt fox test", which she can open on a computer. Her phone couldn't open those the last time she tried.

To put it anywhere, run `build.sh` and publish a clean folder holding only `dist/index.html`, plus a `netlify.toml` that publishes `dist` if it's Netlify. Check that it answers 401 without a login. Leave the bunny's, axolotl's, bear's and Mrs. Birdsong's pages alone.

## What's here

- `shape.py`, `build_model.py`: its shape, colours, shading, bones, stitches, ear patterns, Moon marks and face patches. They write `felt-fox.glb`, and need numpy, scikit-image and fast-simplification.
- `felt-fox.glb`: 50,112 triangles, 28 bones. Colour alpha is the baked soft shadow. `_ZONE` marks 0 head, 1 body, 2 tail, 3 ear wool, 4 ear lining, 5 nose, 8 bib, 9 front legs, 10 hind legs. `_CUT` says how far each point is from the edge of the second felt: cream mask, cocoa socks, cream tail tip. Threads, patterns, marks and face patches are in `extras`.
- `main.js`: the felt surface, 26,000 loose curls, yarn and the drawn face. three.js, for the test page only. `pose.js` holds the movement and the moods, with no engine in it.
- `round.py turn|dark|plain|faces|poses|moves|wear` puts the sheet beside the model. `colours.py` compares colours at the same spots. `look.py` is closer. `phone.py` presses every button at phone size. `pictures.py` makes the tall pictures for Serena.
- `build.sh` makes `dist/index.html`, after `npm install`.

A frame draws about 336,000 triangles, against about 332,000 for the bear.

## How it was made to do it

- **The two colours meet along a line in the model, not a painted one.** `_CUT` runs through zero at the edge, and the wool's own height rags it, so the cream mask meets the orange in tufts.
- **There's one tail,** built straight, with six bones. The short tail, the curl, the sweep, the hop and the blanket are all poses of it (`TAILS`, `HANG`, `STREAM`, `FLICK`, `PROUD` in `pose.js`).
- **The hop is the clip's.** The tail hangs as the body rises, streams level as it drops, snaps upright on landing and sinks back over about half a second. Each bone hears the news a little after the one before (`late`).
- **The pounce is its signature:** down in front, up behind, a wiggle, and off. The trot puts opposite paws down together, with the tail floating behind.
- **The nap turns the whole fox** (`yaw`) and turns the head back to us. The tail comes round its left side toward its chin.
- **The face is the bear's 24 numbers,** except that each eyebrow has a tilt and how much it shows. A calm fox has none.

## Traps met

- Don't lengthen a chain of bones by stretching the first one. The stretch turns with the bends and squashes the curl. Move each bone along instead (`SEG`).
- Turning a tilted body with a bone rolls it over. Turn the whole animal, then unturn the head.
- Half-closed eyes looked cross again until the lids sloped down and out.
- Long loose wool at the ear edge hides the rolled rim. It's shorter there than anywhere else.
- A seam running under a Moon mark shows as a scratch across it. It stops short of the crescent and the petals.

## Different from the sheets, or missing

- **The two sheets draw different foxes.** The body comes from the turnaround: cocoa paws, a small felt bib, stitched seams, thick ear rims. The expression sheets show cream toes, a cream belly and no bib, so only faces, poses and ear positions come from them.
- The far ear is nearly edge-on from three-quarters, and less of the eye shows from the side. The sheet turns both toward us.
- The eyes are a little larger than drawn, on purpose. The outline is fuzzier than the sheet's.
- The chin is still darker than drawn, by about 30 out of 255, and the lower paws by up to about 27. The brow of the mask is paler, by up to about 34 in blue.
- In the nap, the orange of the tail is mostly behind it, the tip stops beside the chin rather than under the nose, and the paws show less than drawn.
- In the bow, more of the front legs shows than on the sheet, and less of the raised rump.
- The teardrop pattern is the fan of drops from the turnaround. The small chart panel shows one drop.
- The page wears only the sample couple: a wave, a fan of drops, the crescent and the curled tail. The other patterns, marks and tails are in the model and in `charts.jpg`. It has no colour pairs. Those are measured from the sheet when it goes into the game.

## Checked

Desktop Chromium, software rendering, December 23, 2026: four views, fourteen faces, the poses above, and the hop, trot, pounce and tail sweep in steps, all judged by eye. The page was run at 375 × 640 with every button, every mood and a pat, with no page errors, and the buttons fit at 393 × 760 and 430 × 850 too. After that run the nap's paws moved forward, and those were looked at in stills. Forehead, ear lining, blush, bib and leg are within about 20 of the sheet out of 255.

**Not checked:** a real phone, Safari, speed, how far the paws slide in the trot, and the Foundry's measured clearance tests. At 375 × 640 the ear tips leave the top of the screen at the height of a hop.

## If she loves it

Bring it into the game unchanged, from the bear's two files (`felt-bear.js` in `game/src/core` and `game/src/render`). The trot needs a quicker version for the garden, as the bear's walk did. Read the clip notes again first: [CH-04 motion study](../../design/animation-references/README.md#ch-04-fox-hatchling--motion-study-four-takes).
