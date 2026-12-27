# 08 · Far Meadow and Peregrine

After [Nettle’s Gate](07-nettles-gate.md), fit the meadow and Peregrine’s travelling stop. The Railway follows. Keep the view across the grass open when Peregrine is away for several days. The meadow is a place to rest, with no stage or permanent musician’s house.

## The walk and the marks

Use the [approved placement](../lot-resident-placement.md) on the [15 m planet](../../game/src/core/world.js). Read n = SITES.farMeadow.n, normalized from (−0.5077, −0.7882, −0.3477). Clearing radius 5 m, diameter 10 m. The nearest reserved edge is Workshop, 5.66 m away.

From the hill–orchard leg take q = legs[2].points[29] directly to centre along the shorter great-circle arc. Reverse to leave. The spur is 7.30 m or 7.23 s walking to centre. From the cottage steps to P via the orchard allow 47.6 s walking or 24.0 s jogging. Keep the 1 m lane free. The narrowest sampled centreline clearance is 1.53 m.

Face q. Set f = norm(q − n·dot(q,n)), right = cross(n,f). Map local metres (x,z) to norm(15n + x·right + z·f). Sample groundRise at both boots, trunk, basket and across the fabric.

- Peregrine A (−0.80,1), Cartographer B (0.80,1), player P (0,2). Both speakers are 1.27 m from P. Face P solo and each other for the shared exchange. Allow up to 0.25 m idle drift away from the lane and recenter before speech.
- **Playing position** (−1.70,0.50). A trial 0.90 m radius for the musician and lute leaves 0.30 to the lane and 0.55 to the closest blanket edge. At A the same sweep would extend 0.60 into the lane. Lower the instrument before moving to A. Keep the audience free to walk on.
- **Shade tree** (0,−1.85). Reserve a 0.75 radius for the trunk and root core. Start at 6.80 high beside a 1.70 player. Check the real broad crown and low branches from P, both blanket positions and the approach. Keep the sky visible above the musician.
- **Picnic** at (−1.85,−1.85) or (+1.85,−1.85). Use one 1.80 square blanket, edges parallel to the local axes. Both positions leave 0.20 to the trunk proxy. Far corners reach 3.889 within the 4.10 build radius. These positions are alternatives. Select the shaded side at scene setup. Move the blanket around the trunk only after everyone stands and the basket is lifted. If the transition is unavailable, change positions between visits.

## Sheets and inventory

Use [LM-10 Quiet Places](../../concept-art/places/LM-10-quiet-places.png) with [supplement page 1](../../concept-art/places/LM-10-supplement-r01.png), [construction](../../concept-art/places/LM-10-supplement-r01-page-2.png), [meadow and clearing](../../concept-art/places/LM-10-supplement-r01-page-3.png) and [scale notes](../../concept-art/engine/plans/LM-10-supplement-r01.md). The heights and blanket size come from the art plan. The offsets, root radius and playing sweep are blockout estimates.

| Reference | Reuse and fit |
|---|---|
| [COL-035 meadow](../../concept-art/environment/COL-035-meadow-composition-r01.png) · [G01 grass](../../concept-art/environment/G01-patch-study-r01.png) | One low spreading tree, rolling grass, loose wildflower drifts and large clouds. Reuse planting modules. Keep the direct spur and low foreground. Leave room for butterflies and the view from a seated player. |
| [CH-24 original and lute](../../concept-art/characters/CH-24-peregrine.png) · [turnaround](../../concept-art/characters/CH-24-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-24-expressions-r01.png) | Use the original round-bodied lute for the crescent and hardware. Keep the central bell braid separate from the long left rear scarf fringe. Preserve coat openings, ink cuffs and boots. Use the existing hand controls and paper strip for supported actions. |
| [Cartographer](../../concept-art/characters/CH-18-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-18-expressions-r01.png) · [Mallow](../../concept-art/characters/CH-22-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-22-expressions-r01.png) | Reuse live actors. Fold the map before walking together. For lunch use the cream and mulberry check blanket, round-lidded basket, half loaf and two apples. Keep props separate from player inventory. |

[Existing meshes are approved](../approvals.md). The [build plan](../build-plan.md) records Peregrine’s clips. Check for a current export before making a sculpt. Show Serena newly made meshes before inclusion.

## Pose tests before locking the layout

1. Scrub carry, settle, tune, sway, pause and rise with the full lute. Measure the far tuning peg and elbow at both extremes. Check neck grip, picking hand, soundboard against coat and seated knee clearance. Move the playing position outward if necessary and rerun the [checker](../check-lot-fit.mjs).
2. Test listening with the head turned. Keep the braid bell out of the scarf and the fringe out of the instrument. Support the lute before releasing either hand to write or fold paper. Interrupt at each handoff and check for a single instrument.
3. Drape the blanket to the curved ground. Check knees, boots and basket lid at both positions. Keep the curve of flattened grass from earlier lunches subtle. In winter use the approved paired snow impressions and departing prints when available. Avoid a permanent picnic in snow.

## First meeting · somewhere to come back to

Use [Volume II §8](../narrative/Volume-II-Wider-Community.md). Peregrine pauses and listens. If a bird actually calls, turn toward it. Otherwise let the musician look across the meadow. On Talk, finish the current phrase, settle the lute, then face the player. Let a greeting be a complete encounter. No question or listening requirement.

| Standalone page zero | Speaker | Subtitle | Mood |
|---|---|---|---|
| First free Talk | peregrine | Hello there. Having a good wander? | puzzled |
| Actual nearby sound, after the pause | peregrine | There's a lovely sound over there. | greeting |
| Concentrating between phrases | peregrine | Hang on. Nearly remembered it. | greeting |
| Rest with room beside them | peregrine | Come and have a sit, if you like. | greeting |
| Return after a trip | peregrine | Good to see you. What have you discovered lately? | puzzled |

At quiet rest offer “What do you do besides playing music?” Give the last line a small, rueful smile. No paper prop is required for the conversation.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | peregrine | I quite like folding paper. | greeting |
| 1 | peregrine | I'm very good at beginning a bird. | talk |
| 2 | peregrine | Finishing one takes a bit more concentration. | reply |

### The Cartographer stops by

When the lookout and both actors are live, choose one host. Route the Cartographer from the Railway via its spur and the loop to leg 2 sample 29. Reserve A/B, wait for both to settle and keep the map and lute out of the lane. Use this proposed speaker order for the approved exchange.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | cartographer | Where were you headed? | puzzled |
| 1 | peregrine | Can't quite remember. | talk |
| 2 | cartographer | Enjoying yourself? | puzzled |
| 3 | peregrine | Very much. | talk |
| 4 | cartographer | Mind if I come? | puzzled |
| 5 | peregrine | Please do. | talk |

Let Peregrine choose the direction. Release both marks before walking, or immediately on interruption. Limit the scene to once per visit. A reciprocal Railway visit waits for another occasion. Keep solo visits possible throughout.

### Lunch on another afternoon

Use the [Volume III](../narrative/Volume-III-A-Living-Community.md) resting scene when the Cartographer and Mallow are both free. Reserve the blanket separately and release it before a gathering. If food props are unavailable, play the conversation at rest without food. This small lunch does not start the Long Lunch event.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | cartographer | I do enjoy a lunch that takes most of the afternoon. | greeting |
| 1 | mallow | We could stay a little longer. | talk |
| 2 | cartographer | Excellent suggestion. | reply |

## Wiring and acceptance

Follow byGardener, talkGardener and speaker in game/src/core/game.js. Offer Talk below 1.9 m, act below 2.1 m and recheck below 2.4 m after walking. Use live positions, heading and eye height. Clear home prompts while Peregrine visits the orchard, wanders or is away. Restore the current routine on return without attendance streaks.

In game/src/app/main.js follow loadResident and gardenerAct timing. Switch createSpeech, playCall and closerFor per page using [feeling(text,page)](../../game/src/core/hearthspeech.js) and the [approved voices](../hearthspeech-voice-pass.md). Keep Peregrine’s delivery clear and wind-bright. Stop prior speech on dismissal. Keep existing music controls and Our Song intact. Use only available approved performance cues. Otherwise use the quiet resting scene. Preserve Nettle’s privacy and the Angler’s listening moments. Record only personally witnessed callbacks with existing cooldowns.

- [ ] Walk both directions with the lute carried and stowed. Block P, interrupt tuning and leave during the joint walk. Verify no actor or prop duplicates.
- [ ] Orbit from the join, P and seated height. Check sky, flower height, scarf, tuning pegs and shade at both lunch positions. Check winter and rain.
- [ ] Test muted play, stable reduced-motion poses, phone subtitles, correct speakers and no speech over performance. No sound-only clues or progress gates.
- [ ] Save and reopen while away, mid-conversation and during lunch. Verify one blanket, current availability, released reservations and unchanged player food.
- [ ] At the iPhone checkpoint record model, iOS, build and matched empty, solo and paired FPS. Check dips from grass, moving shade and actor changes. Record in-game acceptance separately.
