# Bunny Budling studio

The pearl-cream lop a year on (CH-28), built for phase 2.12 from [packet 04](../../design/build-packets/2.12-04-bunny-budling.md), following the accepted [Bear](../bear-budling/README.md), [Axolotl](../axolotl-budling/README.md) and [Fox](../fox-budling/README.md).

**Where she stands: accepted by Serena in the studio, January 1, 2027.** She tested her in the Development Room on her iPhone and approves her, at `94f7f997`. That covers her shape, felt, face, lop ears, pom, longer tails and two closed buds; keep all of them. She is in the private game, fully accepted there the same day after Serena retested the corrected hop at deployed `d572d7db` ([handoff](../../game/HANDOFF.md#212--the-grown-bunny)). What the studio shows is not what the game adds: her two people's colours, her pace, her pounce and her place on a sloping lawn.

![The approved sheet above this bunny](../../assets/bunny-budling/studio-comparison.jpg)

## Her page

Development Room → Characters → Bunny, behind the owner's key (D-200). It is published from pinned commit `94f7f997` through the catalogue on `lookdev-pbr` (`6cb96c97`, run 53167609215). Live, the room, this page and its script all refuse no key, a wrong key, a made-up guest link and a forged cookie. The room's own tests, with a stand-in key, show the owner gets in and a real guest link does not reach Characters. Opening the live page with the real key is Serena's to do; no agent holds it. She has no Worker or key of her own.

## How she was made

1. **The old sculpt was set aside.** `salvage.py` put it beside CH-28. Its ears are one piece with its cheeks for most of their length and it has four buds, so no ear could lift on its own. It is kept untouched in `assets/budlings/bunny/`.
2. `cut_views.py` prepares the sheet's four views. One Meshy sculpt came from them for 20 included credits, after an earlier sculpt had been fetched, matched by checksum and opened in Blender. The [record](../../assets/bunny-budling/meshy/01a2d1ff-e9ac/task.json) and untouched sculpt are kept. No retry and no purchase. Unpack `model.glb.xz` beside itself before step 3.
3. `segment.py` scales the sculpt and finds its parts. `pieces.py` makes clean quads: head, body and limbs from the sculpt. Each ear is two sheets of felt built along its own curve, sewn to her head only at the root. The pom, the two longer tails and the buds are built by hand.
4. `build_model.py` adds the bunny family's 23 joints at her own places, colours, baked shade, seams, plaited ear rims, embroidery and face. It writes `bunny-budling.glb`. `go.sh` runs steps 3 and 4 and the page.
5. `pose.js` is every movement, free of the page. Its `finish()` lets each ear hang, keeps it off her cheek and lays it along the ground. `skin.mjs` runs it in Node, `check.py` measures it, `look_at.sh` measures all three tails side by side, and `slide.mjs` checks her paws on the page's ring of hops.
6. `blender -b -P master.py` writes the [editable master](../../assets/bunny-budling/bunny-budling-master.blend).
7. `npm ci --ignore-scripts`, then `build.sh`, makes the page. `compare.py` makes the picture above, `phone.py` presses every button at iPhone size and `voice.py` counts her voice.

**The model:** 1.95 MB, 29,842 points and 68,640 triangles drawn before wool and thread, with 34,000 strands of wool in the studio.

## What was checked

Distances are in her own units: half the width of her head is about 1. Full numbers are in the [movement record](../../assets/bunny-budling/evidence/movement-check.txt).

| Check | Result |
| --- | --- |
| glTF validation | No errors or warnings. |
| Hop | Hind feet push, forepaws land at .84 s, hind feet at .94 s, and she comes 1.20 forward. Planted forepaws slide .004, hind feet .043 as they roll off her toes. Turning on the page's ring adds no slide. Her buds flutter and stay closed (D-201). |
| Ears after a hop | They stream back, float as she drops and are home about .31 s after her forepaws land. The packet asked for about .25. |
| Ears on their own | One folds, lifts or flicks while the other hangs. Both droops, head turns and tilts: at most .07 into her cheek's wool, never into body, arms, legs or buds. |
| Nap and loaf | She lies flat, both ears along the ground, one beside her forepaw (.17 away, wool touching). She gets up from either into sitting or a hop. |
| Tall step | One paw at a time, three down, no measurable slide. Separate from the hop. |
| Carrying | Her own gait on her hind feet, no measurable slide. Both pads meet the pebble, which rests against her tummy and stays clear of both ears. |
| Joins | Ears, arms, legs, tails and buds stay sewn in every pose and change of pose, with all three tails. In the hop a bud's root lifts .02 as it lies back. |
| Buds | Up to .12 into the wool of her head when she lifts them in practice, .10 in the hop, .03 lying down. |
| Changes of pose | Only stretch straight to nap brushes a paw through her cheek (.21). The page always sits her up between the two; the game must do the same. |
| Faces | Neutral and thirteen from r01, with blink and fades. |
| Charts | Four colours a bud, four ear stitches a side, four Moon marks, three tails: all 23 choices pressed. |
| Voice | The family's own Hearthspeech, unchanged. Once per cue, silent when muted, and no network requests. |
| Page at 390 × 844 | Fits, every button at least 40 px, no errors. With reduced motion on, she holds still. |

**Studio-only positions measured:** reach, crouch, side settle, rise, turns each way. **Not tested:** a real iPhone, its speed and warmth, or anything in the game.

## Where she differs from the sheet

- Her wool is the family's small curls. The sheet has short plaited stitches all over.
- The sheet's three-quarter and side views put the drops and peach bud on her other side. Front and back win: peach and drops on her own left, lavender and scallops on her own right.
- Her buds sit high on her back, as the back view has them, so less of them shows from the front.
- In the loaf her ears spread out on the ground. The sheet drapes them closer and crosses her paws.
- Her pom is whiter than the sheet's, and her blush a little paler.

## If she needs changing

Shape is in `pieces.py`, colour and joints in `build_model.py`, movement in `pose.js`, wool and face in `main.js`. Run `go.sh`, then `look_at.sh`, then look.
