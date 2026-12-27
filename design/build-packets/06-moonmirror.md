# 06 · Moonmirror Clearing and Wisp

After [Mushroom Hollow](05-mushroom-hollow.md), build a clearing worth visiting even when Wisp is away. Nettle’s Gate follows. The [approved route](../lot-resident-placement.md) stays fixed. The stone positions and seat footprint below are a proposed fit for the approved artwork.

## Set out the approach

On the [15 m planet](../../game/src/core/world.js), read n = SITES.moonmirror.n, normalized from (−0.7295, −0.3918, 0.5607). Clearing radius 3.60 m, diameter 7.20 m. The nearest reserved edge is Railway, 6.47 m away.

From centre, normalize each XYZ turn below and follow the shorter great-circle arcs to legs[1].points[6] on dock → hill. Reverse all five segments on arrival.

~~~
-0.4434704, -0.3782608, 0.8125594
-0.2826374, -0.2978398, 0.9118155
-0.0717697, -0.1517324, 0.9858125
0.109964, -0.0557473, 0.992371
~~~

The spur is 17.39 m to centre, about 17.22 s walking. From the cottage steps to P allow 34.0 s walking or 17.2 s jogging along the proposed route. The narrowest sampled centreline clearance is 0.602 m. Keep the 1 m lane clear and yield before passing at bends.

Face the first turn q. Set f = norm(q − n·dot(q,n)), right = cross(n,f). Map local metres (x,z) to norm(15n + x·right + z·f). Sample groundRise separately under each stone, seat contact and standing mark.

- Wisp A (−0.80,1), Mothkeeper B (+0.80,1), player P (0,2). P is 1.27 m from each actor. Allow up to 0.25 m of idle drift, recentering before a paired scene. Use the projection of Wisp’s hover for ground distance and the live eyes for framing.
- Keep the view from P through the middle to the seat open. A visitor carrying a lantern must park the pole outside this sightline before settling at B. Leave the approach free for players who walk past.

## Sheets and reusable pieces

| Reference | Build and fit |
|---|---|
| [LM-10 Quiet Places](../../concept-art/places/LM-10-quiet-places.png) · [Nettle’s gate](../../concept-art/places/LM-10-supplement-r01.png) · [Construction](../../concept-art/places/LM-10-supplement-r01-page-2.png) · [Meadow and clearing](../../concept-art/places/LM-10-supplement-r01-page-3.png) | Use the clearing panels and [scale notes](../../concept-art/engine/plans/LM-10-supplement-r01.md). The mirror is eight pale stones with silvery threads sunk into moss. Keep the ground dry. Reuse one stone module with varied rotation and the existing seating behavior for the low mossy seat. |
| [BOT-029 Moonleaf shrub](../../concept-art/environment/BOT-029-species-study-r01.png) | Cluster around the perimeter. Keep one canopy opening, the path mouth and the seated view clear. Check mature leaf spread before fixing the planting. |
| [CH-27 Wisp](../../concept-art/characters/CH-27-wisp.png) · [turnaround](../../concept-art/characters/CH-27-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-27-expressions-r01.png) | Preserve the pearl felt face, bead eyes, curled lavender tuft, scalloped mantle, side flaps and tapered cream fringe. Compare beside the 1.70 m player. The [turnaround](../../concept-art/engine/plans/CH-27-identity-turnaround-r01.md) gives no measured height. Keep Wisp floating without feet, wings or held props. |
| [CH-19 Mothkeeper](../../concept-art/characters/CH-19-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-19-expressions-r01.png) | Reuse the [Lanternwood actor and prop handling](01-lanternwood.md). Keep one actor and one carried lantern across travel. |

[Existing meshes are approved](../approvals.md). The [build plan](../build-plan.md) records clips for Wisp. Check for an existing export before making one. Show Serena any new mesh before inclusion.

## Ring and seat fit

Use 5 m as the outside diameter. Centre the ring at (0,0.35). For i = 0…7 set θ = (2i + 1)π/8 and place each 0.90 m stone at (2.05 sin θ, 0.35 + 2.05 cos θ). The half-step rotation leaves an opening on the viewing axis. Adjacent edges are 0.669 m apart, narrower than the lane. Make every stone flush and walkable across its full width. Exclude them from solid collision and verify the player never has to squeeze between them.

Place the 0.45 m high seat at (0,−2.32), facing +z. Test a 1.50 × 0.48 footprint. Its corners reach 2.668 m within the 2.70 solid limit. The flush ring reaches 2.827 m within the 3.60 clearing. The closest stone is only 0.087 m from the seat footprint. Check the worn lip and moss against that gap. Keep the space in front usable for getting up. If the actual mesh exceeds the allowance, refit the seat and rerun the [checker](../check-lot-fit.mjs).

1. Scrub sitting, rising and a hatchling resting beside the seat. Check slipper contact, knees and the camera in both directions. Wisp may settle a few steps away when the hatchling actually sleeps. Keep the exit open.
2. Scrub hover, full tilt, startled dimming and sleepy tuft tuck. Check fringe clearance over the ground and seat at the lowest bob. Keep the eyes readable against both bright and dark stones. Reduced motion uses held poses.
3. On ordinary clear nights let one stone catch moonlight at a time as the hours pass. On a clear full-moon night light all eight. In daylight or cloud leave the stones plain. Tie the effect to the existing sky state. Wisp’s fixed pearl-and-amber glow changes intensity independently. Neither the ring nor sitting summons Wisp.

## First meeting · a little while together

Follow [Volume II §11](../narrative/Volume-II-Wider-Community.md). Allow rare, recurring visits under quiet conditions. Celestial events may influence an appearance. Keep ordinary encounters possible without a required phase or countdown. Most visits can end with observation alone.

When present, Wisp is already watching the clearing. As the player reaches P, pause the bob and turn gently. On tap, tilt and hold. Show the neutral description below, then resume the activity. A sudden approach may cause a brief dim and withdrawal. End cleanly, with no penalty or chase. Offer at most one of these questions on a receptive visit and allow dismissal at every step.

| Trigger | Actor | Visible text | Audio |
|---|---|---|---|
| Tap and tilt | wisp | Wisp watches you for a moment. | Silent description |
| “Would you like some company?” and Wisp remains | wisp | Wisp stays where they are. | Silent description |
| “Have you always been here?” after a glance across the landscape | wisp | Wisp doesn't answer. | Silent description |
| “Do you like it here?” during quiet rest | wisp | Wisp settles a little closer to the ground. | Silent description |
| Mothkeeper notices Wisp at the ring | mothkeeper | Oh. Hello there. | greeting, page 0 |

Use the existing [Wisp recording](../hearthspeech-voice-pass.md) unchanged for eligible nonverbal sound only. Never pass descriptions or player questions to speech synthesis, mouth timing or a Wisp dialogue bubble. Give the player the same information muted. Keep Wisp’s history undefined. Skip water and reflection lines here.

### Mothkeeper visit and wiring

Require both actors present and free. Route the Mothkeeper from Lanternwood via dock–hill samples 29 → 6 and the reversed Moonmirror spur. Reserve A/B together. Once settled, the Mothkeeper speaks once, then continues observing. Wisp can stay or leave. Release both marks on exit or interruption. Keep the scene optional and the clearing usable solo.

In game/src/core/game.js follow byGardener, talkGardener and speaker for presence and reach. Offer below 1.9 m, act below 2.1 m and recheck below 2.4 m after walking. Cancel a stale prompt if Wisp withdraws. Store only personally witnessed moments per player. Preserve cooldowns without a trust score or repeat-tap reroll.

In game/src/app/main.js use loadResident and the live eye target. Route only the Mothkeeper’s spoken row through createSpeech, playCall and closerFor with [feeling](../../game/src/core/hearthspeech.js). Stop on dismissal. Keep descriptive pages independent of audio completion.

## Acceptance record

- [ ] Walk all five segments both ways, cross the stones, sit and rise. Check both approaches with a blocked P and a departing visitor.
- [ ] Orbit at arrival, P and seated height. Check the canopy opening, pole, eye line and all eight light states across daylight, cloud, ordinary night and full moon.
- [ ] Test Wisp absent, solo, paired and withdrawing. Verify silent captions, reduced motion, phone-width subtitles and the Mothkeeper’s voice. No required question or event.
- [ ] Save and reopen during travel, while seated and after withdrawal. Restore current sky, eligible presence and witnessed memory. Clear stale prompts and reservations.
- [ ] At the iPhone performance checkpoint record device, iOS, build and matched empty, solo and paired FPS. Compare one lit stone with eight, check glow and camera dips, and record in-game acceptance separately.
