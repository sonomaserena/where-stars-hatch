# The residents' first sculpts

Started December 23, 2026, for [the resident plan](../../research/resident-rigging-plan.md). These are raw material: grey shapes with no colour, wool, bones or movement.

![Approved art on the left, the sculpts on the right](six-sculpts.jpg)

**Where they stand: Serena hasn't seen them yet.** Seven sculpts, 140 credits. 645 of 785 were left.

| | What's right | What isn't |
| --- | --- | --- |
| The Angler | Weave, curls, stitching. Legs and arms free. | A third button. Sleeves lost their flare. The cardigan is one solid with the sweater. |
| The Gardener | Knit, pockets, moons, crossed straps | The wrap sits straight where it should sweep sideways. Trouser legs joined. No legs inside the apron, so no kneeling yet. |
| The Mothkeeper | The coat is hollow and clear of her legs. Sleeves hang open. Beads and bow. | Her twists turn soft and wavy around the face. |
| Juniper | Curls, patches, pockets, pencil and leaf. Legs and arms free. | The nose is too long. One tiny loose scrap. |
| Bramble | Cap, beard, tools, crossed straps. The apron front hangs free at the hem. | Nothing large |
| Mallow | Bandana, hair, daisies. Apron front and back hang free. | Trouser legs joined |

## How to make the next one

1. Add them to `WHO` in `cut_views.py` and run it. It cuts the front, side and back from the approved sheet, cleans the paper and floor shadow, and parts the legs. **The gap was too thin for the Gardener and Mallow. Make it wider for anyone whose hem hides the crotch.**
2. Push the pictures. Meshy reads them from GitHub at that commit.
3. Send them to `multi_image_to_3d`: `meshy-7.5`, `t-pose`, no texture, 200,000 triangles. 20 credits.
4. `fetch.sh` saves the sculpt, slices it (`gaps.py`) and draws it (`clay.py`). Trust the slices over the picture. The Angler's first try (`01a2a381`) looked right and was fused from the ankles up.
