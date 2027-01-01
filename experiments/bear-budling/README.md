# Bear Budling studio

The Woodland Bear a year on (CH-30), built for phase 2.12 from the [clean packet](../../design/build-packets/2.12-01-bear-budling.md). Serena resumed 2.12 for this bear only.

**Where he stands: accepted by Serena in the studio, January 1, 2027.** She tested the private page on her iPhone and approved the Bear. That covers his sculpt, rig, proportions, embroidery and expressions; keep all of them. She asked for one change on the way into the game: soften the dye flecks. His look and play in the garden are a separate check.

![The approved sheet above, this bear below](../../assets/bear-budling/studio-comparison.jpg)

## His page

The Cloudflare Worker `wsh-bear-budling`, behind a private link, like the fox's. Without the key it answers 404. The key is never committed. `python3 publish.py` updates the page and keeps the link; `--new` makes a new key and prints the new link once.

## How he was made

1. `cut_views.py` crops the four approved views from the sheet. Nothing is redrawn.
2. One Meshy sculpt came from those four views, for 20 included credits. The [record](../../assets/bear-budling/meshy/01a2d086-c233/task.json) and untouched sculpt (`model.glb.xz`) are kept beside it. Unpack it to `model.glb` there before step 3.
3. `segment.py` scales the sculpt and finds its parts. `pieces.py` wraps clean quads round each one and closes them where they're hidden, so the limbs can part.
4. `build_model.py` adds the family's 21 bones at his own joints, his wool colours, baked shade, stitches, ear patterns, Moon marks, three tails and the face. It writes `bear-budling.glb`.
5. `blender -b -P master.py` writes the [editable master](../../assets/bear-budling/bear-budling-master.blend): every piece as quads on its bones, a second copy with the limbs parted, and the sculpt thinned for reference.
6. `build.sh` makes the page (after `npm install`). `compare.py` makes the picture above. `check.py` measures the movements. `contacts.py` feeds `asset-foundry/rig.mjs`.

The Python needs numpy, scipy, trimesh, embreex, scikit-image, fast-simplification, Pillow and Playwright.

**The model:** 51,552 triangles and 25,884 points, 1.5 MB. Zones are the Hatchling's, plus 11 for the raised paw beans. The two buds are a second small mesh, `bud.L` and `bud.R`, hung from `chest` and hinged by `bud` in a pose. A page frame draws about 345,000 triangles, against about 332,000 for the Hatchling's page.

## What was checked

| Check | Result |
| --- | --- |
| [Rig check](../../assets/bear-budling/evidence/rig-check.json) with glTF validation | Pass. No format errors or warnings, and every sewn join holds. It replays the **Hatchling's** paw pat and stretch, so its three warnings (crossing triangles, and one stretch of .034 against .033) come from poses he won't wear. |
| [His own movements](../../assets/bear-budling/evidence/movement-check.txt), 28 of them | His paws stay out of his head except bashful, where the hand is meant to touch his chin. On all fours the buds tuck about .15 under the back of his head (his head is 2 wide). |
| Walking paws | They slide .09 to .12 while planted, out of a .80 stride. |
| The live page at phone size, in Chromium | Opens with the key, and refuses no key and a wrong key. Blink, walk and nap work there, and chart choices in the same build opened locally, with no errors. |
| iPhone Safari, real speed and heat | **Not checked.** Only Serena's phone can say. |

**Movement range (D-188).** Shown on the page: sit, walk, nap, belly sit, stretch and yawn, paw pat, looking back at his buds, carrying, thirteen faces and neutral. Tried in the studio only: low sniff, crouch, reach, lying on his side, lying on his back. **Not supported yet:** a deep play bow, where the buds press .26 into the back of his head. Turning on planted paws isn't tested.

## Where he differs from the sheet

- The front and back views disagree about how far the buds reach, and a single leaf can't do both. His show a little less from the front than the drawing.
- The sheet's side and three-quarter views swap the ear patterns. His stay put: scallops on his own left, the sprig on his right.
- Loose curls, like the Hatchling's, stand in for the sheet's tighter knitted nubs.
- The plume tail is smaller and plainer than drawn.
- Three toe beans a paw, as in the front view. The three-quarter view draws four.
- From the side, his front paws stop at his soles. The sheet has them reaching a little past.
- CH-30 draws no eyebrows, so he has none. The Hatchling keeps his.
- The page opens in the sheet's honey wool. "As the game dyes him" shows the Hatchling's dye, and its flecks look stronger on him.

## Build learning

- **Felt on early beats clay for judging.** Three faults (buds too small, head too small through the lens, stitches missing) only showed once he was dressed and set beside the sheet enlarged.
- **Sew an ear to the head in the weights.** The joins slid until the points nearest the head belonged to the head.
- **On all fours, move the head forward and fold the buds back.** Turning the head upright alone pushed it .46 into the buds.

## Picking this up

> Continue phase 2.12, Bear Budling only, on `claude/sweet-sagan-7np0ke`. Read `AGENTS.md`, `design/build-packets/2.12-01-bear-budling.md` and `experiments/bear-budling/README.md`. The studio page is built and was waiting for Serena. Her words: [paste them here]. If she asked for changes, make them in `experiments/bear-budling`, rerun `check.py` and `rig.mjs`, run `publish.py` (no `--new`) and stop for her again. If she said yes, record it first. Then put only this Bear in the game: `assets/budlings/budling-bear.glb`, hosted, with the larger Hatchling as the stand-in; saved ages, both people's charts and the grown games kept; Test room controls and one short checklist; the single page under 16 MiB. Run the focused tests, one hosted pass, deploy privately, check the gate and mark it To try. Keep 2.12 Partly built. No Axolotl, other families, 2.20 or 2.21.
