# Doll skin — MAT-015

Founder approval: December 11, 2026 (D-042). The material that the faces, necks and mitten hands of the player and every human resident are made of. It sits in Soft textiles (COL-MAT-01) beside felt, knit, yarn, linen, woven fabric and embroidery. Its concept sheet is [MAT-015-surface-study](../concept-art/engine/plans/MAT-015-surface-study-r01.md).

> **Changed by Serena, December 22, 2026 (D-089).** Of the felt axolotl: "It has the perfect amount of the hand crafted Celestial Folkcraft look." Of the people: "the residents still aren't there yet when looking at Mrs. Birdsong, moreso just her skin really." She wants their eyes and faces to look handmade, "not sharp like a drawn marker."
>
> The target for people's skin and faces is now the hatchlings' cloth. That replaces the lines below that call for a finer, flatter felt with a barely visible grain and no fuzzy halo. Everything about tones still holds: one felt for all eight, only the dye changes, and deep skin stays rich, never ashy. So do the blush, freckles and seams.
>
> **What to bring over from the axolotl:**
>
> - Long, loose, tousled fibres lying across the skin, a little lighter and a little darker than it, and a soft fringe where the head meets the sky.
> - Slight unevenness in the dye, as hand-felted wool has, and cheeks that look brushed on.
> - Eyes sewn in dark brown thread running out from the middle, with a soft uneven rim, and a stitched glint. No flat black.
> - The mouth as one strand of twisted yarn laid on the felt. Lashes, brows and closed eyes as single threads.
> - Glasses that look like wrapped wire or waxed thread, thinner than a marker line.
>
> **Accepted on Mrs. Birdsong, December 23, 2026:** "Yes that is exactly what was missing." It's `game/src/render/felt-skin.js` (D-091). The player now has all eight tones, Deep proved first (D-160). Serena accepted them on her iPhone, December 27, 2026.
>
> The shape of the face, hair, clothes and light stay as they are. Done on Mrs. Birdsong ([rollout](visual-rollout.md), step 04P). The player is next, step 2.3 of the [build plan](build-plan.md).

## What it is

A fine, dense wool felt, needle-finished smooth: the skin the approved [CH-10 player base](../concept-art/wardrobe/CH-10-player-base-and-skin-tones.png) already shows. It is matte, with a faint fibre grain you notice in Look Closer and lose at Wander distance, where it reads as soft, warm and unshiny. It is finer and flatter than the hatchlings' plush felt with its short even nap, so the residents look sewn and the hatchlings look stuffed.

Skin carries none of plastic gloss, painted-vinyl smoothness, realistic pores, knit stitches or fuzzy halo.

## One material for every tone

All eight CH-10 tones, very light to deep, are the same felt. Fibre density, grain size, nap height and roughness never change between tones; only the dyed colour does. Build it as one shared fibre (normal and roughness) with a tinted base colour, so the rule holds by construction.

CH-10 drifts here: its two deepest tones carry coarser, more mottled fibre than the lightest. Don't copy that drift. Keep the faces, colour and blush of CH-10 as they are.

## Deep tones stay rich

Fibre catches light and can scatter it as a pale haze, which turns deep felt dusty or ashy. So:

- Fibre highlights take their colour from the tone itself, as a warm sheen. They are never grey or white flecks.
- Deep skin keeps its warmth and depth in day, dusk and night light, including inside the lavender shadow pools.
- Skin stays clearly separated from hair, clothing and the background at every tone.

The deepest tone is the first proof of any skin material, not the last.

## Faces and hands

- **Blush:** dry-brushed into the felt, tuned to each tone, deeper rose on deeper skin (existing rule).
- **Freckles:** tiny French knots in a thread a few steps deeper than the skin.
- **Beauty mark:** a single small knot.
- **Age lines** (for example Bramble's smile lines): fine single-strand embroidery, never sculpted creases.
- **Stubble:** a short patch of darker, brushed-up nap. Beards stay yarn.
- **Eyes and mouth:** the established face language unchanged: dark oval eyes with a white highlight and a small smile line. Up close they read as tight satin-stitch and a single embroidered line.
- **Seams** show only where a doll maker would close the fabric: the mitten thumb, the cuff and collar joins, and the back of the head under the hair. Never across the face.

## Scope

All human dolls: the player (CH-10) and the human residents. It does not cover the hatchlings, budlings and blooms (their own plush felt), Button (felt and wool bird) or Wisp (gauze). Runtime textures arrive with the game-wide textured-materials pass (D-039); until then this is the target that pass and every new resident sheet must meet.
