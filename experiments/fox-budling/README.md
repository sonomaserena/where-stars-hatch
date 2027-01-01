# Fox Budling studio

The Marigold Ember fox a year on (CH-34), built for phase 2.12 from [packet 03](../../design/build-packets/2.12-03-fox-budling.md), following the accepted [Bear](../bear-budling/README.md) and [Axolotl](../axolotl-budling/README.md).

**Where he stands: accepted by Serena in the studio, January 1, 2027.** She tested him in the Development Room on her iPhone and approves his appearance, at `7ee1be4b`. That covers his shape, felt, face, roped ears, ruff, brush and two closed buds; keep all of them. Serena subsequently completed his six-step checklist in the private game and approved him on January 1, 2027 (deployed main `3b337d5e`), including the grounded hopping correction (D-201) ([handoff](../../game/HANDOFF.md#212--the-grown-fox)).

![The approved sheet above this fox](../../assets/fox-budling/studio-comparison.jpg)

## His page

Development Room → Characters → Fox, behind the owner's key (D-200). It is published from pinned commit `7ee1be4b` through the catalogue on `lookdev-pbr` (first at `418a41a8`, run 53154122643; marked Accepted since). Live, the room, this page and its script all refuse no key, a wrong key, a made-up guest link and a forged cookie. The room's own tests, with a stand-in key, show the owner gets in and a real guest link does not reach Characters. Opening the live page with the real key is Serena's to do; no agent holds it. He has no Worker or key of his own.

## How he was made

1. **The old sculpt was set aside.** `salvage.py` put it beside CH-34: open wings, a ball for a tail, a wide flat head and fused legs. It could make neither the silhouette nor the trot.
2. `cut_views.py` prepares the sheet's four views. One Meshy sculpt came from them for 20 included credits, after an earlier sculpt had been fetched, matched by checksum and opened in Blender. The [record](../../assets/fox-budling/meshy/01a2d195-9fbd/task.json) and untouched sculpt are kept. No retry and no purchase. Unpack `model.glb.xz` beside itself before step 3.
3. `segment.py` scales the sculpt and finds its parts. `pieces.py` makes clean quads: head, body, limbs and brush from the sculpt, with pointed cheek tufts. The sculpt grew four buds and a solid ruff, so the ruff is ten overlapping leaves on a collar and each bud is eight wrapped petals, built by hand.
4. `build_model.py` adds the family's 28 joints at his own places, colours, baked shade, seams, ear cord and face. It writes `fox-budling.glb`. `go.sh` runs steps 3 and 4 and the page.
5. `pose.js` is every movement, free of the page. `skin.mjs` runs it in Node, `check.py` measures it, and `look_at.sh` measures all three tails side by side.
6. `blender -b -P master.py` writes the [editable master](../../assets/fox-budling/fox-budling-master.blend).
7. `npm ci --ignore-scripts`, then `build.sh`, makes the page. `compare.py` makes the picture above, `phone.py` presses every button at iPhone size and `voice.py` counts his voice.

**The model:** 1.9 MB, 28,117 points and 68,794 triangles drawn before wool and thread, with 34,000 strands of wool in the studio. The garden draws the same 34,000 and weighs less than the Axolotl ([numbers](../../game/HANDOFF.md#212--the-grown-fox)).

## What was checked

Distances are in his own units: half the width of his head is about 1, and he is 3.2 tall. Full numbers are in the [movement record](../../assets/fox-budling/evidence/movement-check.txt).

| Check | Result |
| --- | --- |
| glTF validation | No errors or warnings. `asset-foundry/rig.mjs` has no fox profile, so `check.py` measures his joins. |
| Trot | Opposite paws land together, down half of each stride, with no measurable slide. |
| Tall step | One paw at a time, three down, no measurable slide. Separate from the trot. |
| Pounce | Forepaws land at 2.74 s and hind paws at 2.92 s. Paws slide no more than .02. His body doesn't lengthen in the air. |
| Hop | 2.45 s. The brush trails, levels, rises after landing and settles. Paws slide up to .05 as he takes off and lands. |
| Ruff | Never climbs to his mouth in any pose, and stays sewn on. While he lies down it brushes one paw. |
| Joins | Ears, arms, thighs, brush and buds stay sewn in every pose and change of pose, with all three tails. |
| Buds | Clear in most poses. Lying down, one presses up to .21 into his cheek on the way and .14 once asleep; .16 in the stretch and .11 in the pounce. In the garden each bud is laid back as his cheek comes near, which brings those to about .04–.06. |
| Carrying | Both pads meet the pebble, which stays .2 clear of his bib. |
| Faces | Neutral and thirteen, from r02 only, with blink and fades. |
| Charts | Four colours a bud, four ear stitches a side, four Moon marks, three tails: all 23 choices pressed. |
| Voice | The family's own Hearthspeech, unchanged. Once per cue, silent when muted, and no network requests. |
| Page at 390 × 844 | Fits, every button at least 40 px, no errors. |

**Studio-only positions measured:** reach, crouch, side settle, rise, turns each way. **Not supported:** open wings; the buds lift and flutter but never open. **Studio evidence only:** the original pounce was on the spot. Subsequent phone approval and garden measurements are in the game handoff; phone speed, warmth and memory remain unmeasured.

## Where he differs from the sheet

- His wool is the family's small curls, like the Bear's and Axolotl's. The sheet combs longer strands.
- The sheet swaps his buds and ear stitches between views. The front and back win: butter and the wave on his own right, peach and the drops on his own left.
- His brush stands higher behind him than in the sheet's back view, and the cream edge is softer.
- His blush is paler than the sheet's.

## If he needs changing

Shape is in `pieces.py`, colour and joints in `build_model.py`, movement in `pose.js`, wool and face in `main.js`. Run `go.sh`, then `look_at.sh`, then look.

**Learned on this one.** Let the sculpt give volumes and build layered trim (ruff, buds) by hand. Measure a low pose early: sunk paws and buried buds showed in numbers before anyone saw them. Put the build beside the sheet at the same angle before finishing, because that is what caught the buds and the brush.
