# Axolotl Budling studio

The Pond Blossom axolotl a year on (CH-32), built for phase 2.12 from [packet 02](../../design/build-packets/2.12-02-axolotl-budling.md), following the accepted [Bear](../bear-budling/README.md).

**Where he stands: accepted by Serena in the studio, January 1, 2027.** She tested the private studio on her iPhone at `e28db884`: “I tested the private studio on my iPhone and approve him.” That covers his sculpt, fitted face, six frills, two closed buds, three fins, sleep poses and movements; keep all of them. Serena subsequently completed the Axolotl's six-step Test room checklist in the private game and accepted him on January 1, 2027 (deployed main `f9254647`) ([handoff](../../game/HANDOFF.md#212--the-grown-axolotl)).

![The approved sheet, the corrected views, and this axolotl](../../assets/axolotl-budling/studio-comparison.jpg)

## His page

The original Cloudflare Worker `wsh-axolotl-budling` remains behind its private link as historical preview evidence. For future assigned revisions use the owner-only [Development Room Characters publishing steps](https://github.com/sonomaserena/where-stars-hatch/blob/lookdev-pbr/experiments/lookdev-room/README.md#publishing-a-resident-or-budling) (D-200); no new Workers or key changes. The key is never committed.

## How he was made

1. `cut_views.py` prepares the three corrected views: exactly three frills a side, one fin, two closed buds. They outrank the sheet where it draws a fourth frill or a second tail.
2. One Meshy sculpt came from those views for 20 included credits, after a Bear sculpt had been fetched again, matched by checksum and opened in Blender. The [record](../../assets/axolotl-budling/meshy/01a2d0ea-f4f7/task.json) and untouched sculpt are kept. Unpack `model.glb.xz` to `model.glb` beside it before step 3. No retry and no other purchase.
3. `segment.py` scales the sculpt and finds its parts. `pieces.py` makes clean quads for each: head, body, limbs, paws with sewn toes, six frills, three fins and the bud.
4. `build_model.py` adds the family's 28 joints at his own places, his colours, baked shade, cords, seams, pearls and face. It writes `axolotl-budling.glb`.
5. `pose.js` is every movement, free of the page. `skin.mjs` runs it in Node, and `check.py` measures it. `drape.py` fits the long fin over his sleeping paws.
6. `blender -b -P master.py` writes the [editable master](../../assets/axolotl-budling/axolotl-budling-master.blend).
7. `npm install`, then `build.sh`, makes the page. `compare.py` makes the picture above. `phone.py` presses every button at iPhone size.

**The model:** 2.6 MB, 42,030 points. Wearing one fin he draws 77,112 triangles with the long sweep, 71,888 with the short one and 70,952 with the curl, before wool and thread. The Bear's whole file has 51,552, so weigh this before he joins the garden. From nose to rump he is 2.52, where half the width of his head is 1. SHA-256 is at the top of the [movement record](../../assets/axolotl-budling/evidence/movement-check.txt).

## What was checked

| Check | Result |
| --- | --- |
| glTF validation (2.0.0-dev.3.10) | No errors or warnings. `asset-foundry/rig.mjs` has no axolotl profile, so its joins are measured by `check.py` instead. |
| Walking paws | On the ground two thirds of each round, with no slide to speak of (.0002). |
| Buds, in every pose and all three fins | Always sewn on. They stay out of his head, except .057 when he lies on his side, which is studio only. |
| Paws and head | Only bashful touches, on purpose, by .018. |
| Sleep | Paws on the ground. The fin folds into the back of his rump, out of sight: .45 for the long sweep, .25 short, .10 curl. |
| Carrying | The stone rests on his pads and clears his tummy. It presses .10 into the soft paws. |
| The page at iPhone size, in Chromium | Every movement, face and chart choice works. No errors and no sideways scroll. |
| iPhone Safari, speed, heat and memory | Not measured. Serena's test is the first real phone. |

**Movement range (D-188).** On the page: sit, walk, nap with each fin, paddle, stretch and yawn, wiggle, flaring his frills, looking back at his buds, carrying, neutral and thirteen faces. Studio only: climbing out of the pond, low sniff, crouch, reach, rising, turning, lying on his side. **Not supported:** a hop, and free swimming around a pond. Paddling in one place shows the waterline and the stroke, no more. **Not tested:** turning on planted paws on the move, and speed changes while walking.

## Where he differs from the art

- His felt is smooth, with loose fibres. The art's wool is crinkled all over.
- The fin is thinner and more open. The art's is a deep, billowing ruffle that stands higher from the side.
- The buds sit wider apart from behind than drawn. The front view shows them beside his neck and the back view shows them nearly touching, and one pair can't do both. The front won.
- Each bud wears a second crescent, so a moon shows from the front as well as from behind.
- The frill cords are a little busier than the drawing.
- His hind legs splay a little more in profile.
- His freckles are four to a cheek, on a soft blush.

## Build learning

- **Ask the check about every sewn thing.** The buds looked fine from the front while one floated off his back in the nap. The first fix then pushed the other into his cheek. Measure both faults together, for every pose.
- **Hang a small piece from the patch it's sewn to.** A single bone isn't enough where the body twists. `SEAT` in `build_model.py` holds the two blends.
- **Judge petals from the side too.** The frills matched from the front, yet read as rabbit ears in profile. Turning each one outward along its length fixed it without changing the front.

## Picking this up

Studio and private-game acceptance are complete. Reopen only for a specific regression or founder request. For a future studio revision use the shared Development Room; repeat only affected evidence. Reuse the lessons in [Garden after studio approval](../../design/build-packets/2.12-studio-to-game.md). In the game, `bud.L` and `bud.R` must follow `SEAT`, not the chest alone.
