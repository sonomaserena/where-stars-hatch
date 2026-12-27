# 07 · Nettle’s Gate

After [Moonmirror](06-moonmirror.md), build the garden boundary and fit Nettle on both sides. Far Meadow follows. The gate stays shut throughout. The player’s visit ends at the gate, including when the camera follows a resident home. Keep the garden private.

## Walk from the orchard side

Use [approved placement](../lot-resident-placement.md) on the [15 m planet](../../game/src/core/world.js). Read n = SITES.nettlesGate.n, normalized from (0.4208, 0.4044, −0.8121). Radius 3.40 m, diameter 6.80 m. The Bakery is the nearest reserved edge, 3.21 m away.

Normalize these XYZ turns from centre and follow the six shorter great-circle segments to legs[3].points[13]. Reverse to enter. From the cottage pass the Bakery junction at sample 18 first. Keep the entrances distinct.

~~~
0.0755907, 0.3727403, -0.9248517
-0.1060129, 0.2419268, -0.9644857
-0.327181, 0.2395892, -0.914084
-0.4178749, 0.2712522, -0.8670656
-0.5544631, 0.3647229, -0.7480294
~~~

The spur is 21.79 m to centre, 21.58 s walking. From the cottage steps to P allow 43.9 s walking or 22.2 s jogging. Keep the 1 m lane open. Its centreline has only 0.571 m sampled clearance at the tightest point. Yield before turns.

With first turn q, use f = norm(q − n·dot(q,n)), right = cross(n,f). Map local metres (x,z) to norm(15n + x·right + z·f). Sample groundRise under boots, posts and each chair leg. Nettle A (−0.80,1), visitor B (0.80,1), player P (0,2). Each speaker is 1.27 m from P. Face P solo. Limit idle drift to 0.25 m away from the lane and recenter before paired speech.

## Art and inventory

Use [LM-10 Quiet Places](../../concept-art/places/LM-10-quiet-places.png) with the approved supplement pages [Over the gate](../../concept-art/places/LM-10-supplement-r01.png), [Construction](../../concept-art/places/LM-10-supplement-r01-page-2.png) and [Meadow and clearing](../../concept-art/places/LM-10-supplement-r01-page-3.png). The [scale notes](../../concept-art/engine/plans/LM-10-supplement-r01.md) give heights beside a 1.70 m doll. Plan widths and offsets below are fit proposals.

| Source | Pieces and reuse |
|---|---|
| LM-10 and [game design](../game-design.md) | Round sage gate with carved leaf, latch and worn ring, flat diamond-carved posts, flowering hedge and a glimpse of one wall. Include arched window, heart-cut blue-sage shutters and apple-rose and lavender box. No full house, interior, knock or Enter prompt. |
| [CH-26 Nettle](../../concept-art/characters/CH-26-nettle.png) · [turnaround](../../concept-art/characters/CH-26-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-26-expressions-r01.png) | Keep the heavy olive coat, plum embroidery and mittens, quilted lining and rose earmuffs. Reuse hand controls. Earmuffs rest at the neck outside the listening pose. |
| [Mallow](../../concept-art/characters/CH-22-identity-turnaround-r01.png) · [Bramble](../../concept-art/characters/CH-21-identity-turnaround-r01.png) | Reuse their live actors, tray and cup grips. Instance the chair twice. Give the path chair one parent at a time, grass or peg. Check existing teapot, mugs, book and scene parcel before commissioning pieces. |

[All existing meshes are approved](../approvals.md). The [build plan](../build-plan.md) lists Nettle’s clips. Check for a current sculpt before starting one. Show Serena newly made meshes before inclusion.

## Closed gate fit

- Centre the threshold at (0,−1.05). Keep the gate, posts and hedge inside x ±1.92 and z −1.27 to −0.83. Arch height 1.90, hedge 2.20, posts 1.40. Test the tea post near x = −0.82. Keep the opposite post free for eligible parcels.
- Trial chairs at (−0.82,−0.54) on the path and (−0.82,−1.56) in the garden. Each occupies 0.48 × 0.42, with seat at 0.40 and back at 0.80. Sit back to back with the gate between. Check both reach the pot while standing. The chair backs have only 0.08 to the hedge envelope. Scrub coat tails, elbows, bib and standing turns. Move the chair before stretching a grip.
- Fit wall and box together within 1.00 × 0.36 at (0.76,−1.91). Farthest corner 2.44 from centre, inside the 2.50 solid limit. Test a mitten reaching the box, the latch check, crossed arms and the coat opening. Check the hanging chair above the grass against the latch, post and head.
- **Private retreat.** From A walk around the left end via (−2.48,0.25), (−2.48,−1.52), (−2.35,−1.79) to (−1.54,−1.79). This reaches the garden side beside the chair. The [fit checker](../check-lot-fit.mjs) sweeps a 0.40 m radius along the segments. Fit the final sit separately. Check the actual coat, hedge leaves and camera before smoothing. Remove the prompt on withdrawal. Keep player navigation and camera targets outside.

## First meeting · an afternoon at the latch

Use [Volume II §10](../narrative/Volume-II-Wider-Community.md). Nettle checks the latch, straightens a board and steps to A. A passerby gets a nod or the passing line. On Talk, Nettle uncrosses one arm and glances over. Give the player room to leave. Pick one applicable page below.

| Standalone page zero | Speaker | Subtitle | Mood |
|---|---|---|---|
| Afternoon passing | nettle | Afternoon. | greeting |
| Free first Talk | nettle | Hello. Having a wander? | puzzled |
| Busy at the window box | nettle | Just doing something. | greeting |
| Privacy request in the afternoon | nettle | I'm having a quiet afternoon. | greeting |
| Later invitation when receptive | nettle | You can stay a minute, if you like. | greeting |

Chair on peg means privacy. Suppress further personal prompts, including on repeated taps. A chair on the grass leaves room for company. Keep essential help available elsewhere. During a later receptive conversation, “Why do you live out here?” may open this optional sequence.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | nettle | Like it out here. | greeting |
| 1 | nettle | Can hear myself think. Things are where I left them. Plenty to keep me occupied. | talk |
| 2 | nettle | Rather suits me. | reply |

### Visits on separate occasions

Reserve A/B together only when both schedules and Nettle’s availability permit. Wait until both arrive. Release marks, props and prompts on interruption or departure. Play once per visit. Run solo until the relevant guest is live.

**Mallow’s delivery.** From [Bakery](02-bakery.md) join 18 walk to join 13 and reverse the gate spur. Settle at B with a real scene offering. After page 1 Mallow indicates the pastry. No tasting, purchase or inventory change.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | mallow | I've tried something a little unusual. | greeting |
| 1 | nettle | Have you? | puzzled |
| 2 | nettle | Might be quite nice, that. | reply |

**Bramble’s tea.** Follow [Volume III](../narrative/Volume-III-A-Living-Community.md). Start with Nettle already inside and the spare chair down. Reserve the chairs in place of the standing marks. Bramble sits on the path side after page 1. End in companionable silence. Keep the gate shut and the camera outside.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | bramble | Mind if I sit? | puzzled |
| 1 | nettle | Chair's there. | talk |
| 2 | nettle | Kettle's still warm. | reply |
| 3 | bramble | Lovely. | talk |

## Wiring and acceptance

Follow byGardener, talkGardener and speaker in game/src/core/game.js. Offer Talk under 1.9 m, act under 2.1 m and recheck under 2.4 m after walking. Recheck privacy and side of gate before distance. Never route the player to a private actor. In game/src/app/main.js use loadResident, live eye height and gardenerAct timing. Switch createSpeech, playCall and closerFor per subtitle. Use [feeling(text,page)](../../game/src/core/hearthspeech.js) and [Nettle’s dry, spare voice](../hearthspeech-voice-pass.md). Stop playback on dismissal.

Remember personally witnessed moments per player. Keep hearing Peregrine, witnessing Nettle listen and Nettle voluntarily discussing it separate. Only animate the earmuff and foot tap during a real performance. Preserve solitude without scores, gossip or repeated requests. Keep the gatepost parcel separate from player property.

- [ ] Walk both ways from the two junctions, block P and interrupt a retreat. Test rain, winter, absence and solo play. Gate stays closed.
- [ ] Orbit and zoom from P and both sides of the public lane. Check hedge occlusion, hand reach, chair swaps and the post. No view behind the wall.
- [ ] Check phone subtitles, speaker changes, silence and reduced motion. Respect privacy without relying on hearing or a tiny gesture.
- [ ] Save and reopen during tea, delivery and solitude. Restore current availability, one spare chair, one pot and no duplicate parcel or stale reservation.
- [ ] At the iPhone checkpoint record model, iOS, build and comparable empty, solo and visiting FPS. Capture dips at the hedge, chair change and speaker transitions. Record in-game acceptance separately.
