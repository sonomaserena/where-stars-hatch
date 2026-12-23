# The residents' first sculpts

Started December 23, 2026, for [the resident plan](../../research/resident-rigging-plan.md). These are raw material: grey shapes with no colour, wool, bones or movement.

![Approved art on the left, the sculpts on the right](six-sculpts.jpg)

**Where they stand:** Serena saw this first round and asked for the redos and separate pieces below. She hasn't said any of them is right yet. Thirty-four sculpts so far, 580 credits, 205 of 785 left. That's kept for Clover, Peregrine, Fern, Nettle, the Cartographer and Wisp (120) and for their coats, poncho and satchel (about 80).

| | What's right | What isn't |
| --- | --- | --- |
| The Angler | Weave, curls, stitching. Legs and arms free. | A third button. Sleeves lost their flare. The cardigan is one solid with the sweater. |
| The Gardener | Knit, pockets, moons, crossed straps | Trouser legs joined. No legs inside the apron, so no kneeling yet. |
| The Mothkeeper | The coat is hollow and clear of her legs. Sleeves hang open. Beads and bow. | Her twists turn soft and wavy around the face. |
| Juniper | Curls, patches, pockets, pencil and leaf. Legs and arms free. | The nose is too long. One tiny loose scrap. |
| Bramble | Cap, beard, tools, crossed straps. The apron front hangs free at the hem. | Nothing large |
| Mallow | Bandana, hair, daisies. Apron front and back hang free. | Trouser legs joined |

## Second round

![Art on the left, sculpts on the right](second-round.jpg)

- **Mallow** (`01a2a391-9126`): legs free. Use this one.
- **The Gardener** (`01a2a391-6492`): legs free. The apron is still solid inside. The head is replaced below.
- **The Mothkeeper:** use the head-only sculpt (`01a2a396-b501`) on the first body (`01a2a388-73a3`). The whole-body retake (`01a2a391-7a94`) turned her hands into balls. The two small side bows come off, because the sheet has one big bow whose ends show from the front.
- **The Angler's cardigan** (`01a2a392-9fca`): hollow, open sleeves, two buttons, the flare is back. It was sculpted with the arms down and hasn't been fitted.
- **The Gardener's trousers** (`01a2a392-afb5`): two free legs, for kneeling. Nobody has drawn what's under the apron, so the picture was a guess.

These have since been joined: see [Handwork](#handwork).

## Props, and the Gardener's head

![Art beside sculpts](props.jpg)

- **The Gardener's head** (`01a2a3a3-6f31`): Serena chose curls on the crown, as in the side view. Leaving the back picture out gave the best result, the same plump curls all round. The knot at the nape is missing and comes from the body sculpt. Two tries with a painted-in back came out pebbly and ragged.
- **Basket** (`01a2a3a0-69e8`), **watering can** (`01a2a3a0-7a9f`), **tray** (`01a2a3a0-8824`), **pole** (`01a2a3a0-a36b`) and **cork** (`01a2a3a0-bd1b`): good. Handles and hook are open. The pastries are joined to the tray.
- **Lantern** (`01a2a3a0-95ef`): the leading is neat at the front and wanders at the sides. Repeat the front panel round.
- **Rod** (`01a2a3a0-b0a1`): made at a third of its length, because Meshy loses thin things. Stretch it by 3. The line still has to be made.

None of it has been sized to a hand yet.

## Smaller props

![Art beside sculpts](small-props.jpg)

- **At half price** (`meshy-smart-topology-latest`, 10 credits, 15,000 to 20,000 triangles) hard things come out crisp, often in separate parts: tackle box (`01a2a3ac-800e`), tool roll (`01a2a3ac-8fb2`), trowel (`01a2a3ad-b356`), seed tray (`01a2a3ad-c104`), chisel (`01a2a3ad-cdda`), hammer (`01a2a3ad-db84`), sheathed knife (`01a2a3ad-e7e2`) and recipe book (`01a2a3ae-0130`).
- **Check the seams before baking.** Only the seed tray, chisel, hammer and full-price mitt are fully closed. The tool roll has the most open edges (1,344), then the recipe book (218), knife (136), tackle box (38) and trowel (37).
- **It fails on soft and stitched things.** The first oven mitt came out torn, so use the full-price one (`01a2a3ae-0f3d`). The notebook (`01a2a3ad-f4b5`) is lumpy: make it by hand.
- **Also by hand:** Juniper's apple (its picture is ready) and pencil, Mallow's rolling pin (picture ready), and the recipe book's ribbon loop and flower.

## Handwork

![Approved art on the left, the joined models on the right](handwork.jpg)

Each script rebuilds its model from the untouched sculpts. They need trimesh, rtree and manifold3d. The results are in `assets/<name>/joined/`, in closed pieces that can move apart from each other.

- **The Mothkeeper** (`join_mothkeeper.py`): her good head on her good body, with a hidden neck inside the collar. The big bow, beads and twist ends come from the body sculpt. The bow is a third wider, so its ends show from the front as drawn.
- **The Gardener** (`join_gardener.py`): curls, nape knot, a hollow apron and real trousers inside it.
- **The Angler** (`join_angler.py`): the cardigan they were already wearing, hollowed out sleeves and all, over a sweatered body. The separate cardigan wasn't needed. The third button is off.
- **Juniper** (`fix_juniper.py`): shorter nose, scrap gone. The neck shows a little more than drawn, so settle the head when the bones go in.

Slice every join. The Gardener's apron looked finished from outside while it was still solid, and the Angler's cardigan was paper-thin behind the pockets.

### Props by hand

![Drawings beside the finished props](handmade-props.jpg)

`props_by_hand.py` makes eleven props in `assets/<name>/props/`. It also needs pymeshfix. Name one prop to rebuild just that one.

- **Built new from the drawings:** Juniper's apple and pencil, the rolling pin, the notebook, and the Angler's rod with its line. Stretching the short rod sculpt by three would have smeared the bamboo joints.
- **Part sculpt, part new:** the lantern (one good pane, carried round), the recipe book (new ribbon, flower and stitches), the tool roll (new canvas under the sculpt's strap and buckle) and the knife (new handle in the sculpt's sheath).
- **Sculpts with a hole closed:** tackle box and trowel.

An automatic hole-closer reported the tool roll as mended when it had eaten most of it. Look at every repair. Only the notebook opens. Props still need sizing to a hand.

Nobody has been moved yet. Serena has been sent the four joined models and hasn't commented yet.

## Mrs. Birdsong's second body

![Your art, the new sculpt, and its head close up](../../assets/mrs-birdsong/evidence/CH-02-second-sculpt-beside-art.jpg)

`01a2a45f`, December 23, 2026, 20 credits, 185 left. For her rebuild (D-103); the one in the game is untouched. Her pictures come from `birdsong_views.py`: the legs are taken whole from the art and leaned apart, because cutting the gap had sliced the inside off both boots. Her legs, arms and thumbs are free. Her hair strands are broader and smoother than drawn, as on her first sculpt. Serena asked for a sculpt of her head alone, to get closer.

![Her art, the hair from the body sculpt, and her head alone](../../assets/mrs-birdsong/evidence/CH-02-head-beside-art.jpg)

`01a2a464-head`, 20 credits, 165 left. The strands are narrower and cut deeper, and the buns read as wound yarn. They are still smoother than drawn. Its face has a soft dent where the glasses were painted out, and the head is flatter front to back than the art. Serena said yes to hair from this one on the body from `01a2a45f`.

![The joined body in clay, under her art](../../assets/mrs-birdsong/evidence/CH-02-joined-beside-art.jpg)

`join_birdsong.py` joins them (r01): one even stretch matches the art front and side, and the dents left by the glasses, brows and smile are laid flat. The body sculpt had a **second thumb** hidden behind each front one, because the front and back drawings both show a thumb; it only shows from underneath, and it's gone. `experiments/resident-rigs/birdsong_prepare.py` makes the light, bendable copy (r02): 132,570 triangles, hair strands within 1% of the sculpt's width.

## How to make the next one

1. Add them to `WHO` in `cut_views.py` and run it. It cuts the front, side and back from the approved sheet, cleans the paper and floor shadow, and parts the legs. Where a hem hides the crotch, a wedge is too thin: add them to `RETAKE`, which moves the legs apart from the hem down and adds the three-quarter view. `pieces.py` makes pictures of single garments and heads, and `props.py` of props. When two views disagree, leave one out.
2. Push the pictures. Meshy reads them from GitHub at that commit.
3. Send them to `multi_image_to_3d`: `meshy-7.5`, `t-pose`, no texture, 200,000 triangles. 20 credits.
4. `fetch.sh` saves the sculpt, slices it (`gaps.py`) and draws it (`clay.py`; add `head` to compare hair). Trust the slices over the picture. The Angler's first try (`01a2a381`) looked right and was fused from the ankles up.
