# 05 · Mushroom Hollow and Fern

After [Whispering Grove](04-whispering-grove.md), build the Hollow and fit Fern at the fairy ring. Moonmirror follows. [Approved placement](../lot-resident-placement.md) makes the Hollow Fern’s home base. The ring dimensions and scene sequence below are blockout proposals.

[Five-lot dimensional check](../lot-fit.md) · Use the local positions below for blockout. All dimensions are in metres.

## Art references and fit

LM-07 supplement r01: [Upstairs and downstairs](../../concept-art/places/LM-07-supplement-r01.png) · [How it's put together](../../concept-art/places/LM-07-supplement-r01-page-2.png) · [Looking up, looking down](../../concept-art/places/LM-07-supplement-r01-page-3.png)

Clover CH-23 [turnaround](../../concept-art/characters/CH-23-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-23-expressions-r01.png) · Fern CH-25 [turnaround](../../concept-art/characters/CH-25-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-25-expressions-r01.png)

Use the [BOT-037 habitat composition](../../concept-art/environment/BOT-037-habitat-composition-r01.png) for the ring. LM-07 shows two levels together. Under D-129 keep the upper Whispering Tree and root steps in [the Grove](04-whispering-grove.md) and shape the Hollow as the lower shallow dip. Carry the low mossy bank and roots into this clearing. Frame the dip with the broad old stump, fallen log, ferns and violet-grey stones. Preserve the open view from P.

Arrange existing fungi modules in broken, uneven arcs with a bare centre and a clear way in. The circular bound below measures maximum extent only. Leave gaps, vary the spacing and aim Fern at a visible cap. Check the actual slope, kneeling reach and sightline with the log and stump in place. In winter clear mushroom targets and keep the broken outline with the supplement’s smooth pebbles where available.

All trial dimensions, reaches and sightlines need in-game verification. Defer phone benchmarks until [build-plan 8.8](../build-plan.md) resumes.

## Stake out the spur

Use [world.js](../../game/src/core/world.js) and metres on the 15 m sphere. Read n = SITES.mushroomHollow.n, normalized from (0.9079, 0.3875, −0.1597). Radius 3.40, diameter 6.80, nearest reserved edge Nettle’s Gate 5.78 away.

From centre, normalize each XYZ turn below and traverse the shorter great-circle arcs in order. End at legs[1].points[16] on dock → hill. Reverse the full sequence on arrival.

~~~
0.9591839, 0.2651726, 0.0982328
0.9373537, 0.247572, 0.2451046
0.8971037, 0.1218237, 0.4246928
0.8194157, 0.1358781, 0.5568618
0.7402861, 0.1961006, 0.643056
0.6781352, 0.1671091, 0.7156865
0.666755, 0.0715479, 0.7418347
~~~

The eight segments total 22.232 m, about 22.01 s at player walking speed. The final join is approximately (0.508442, −0.203215, 0.836774). Use the live sample. Retain every bend and recheck obstacle clearance before smoothing. Yield on single-file stretches. Do not time an encounter from the estimated walk duration.

Face the **first turn** q. Use f = norm(q − n·dot(q,n)), right = cross(n,f). Map local (x,z) to norm(15n + x·right + z·f) and sample groundRise at each foot. Keep the central approach 1 m wide.

## Ring and sightlines

- Put the broken ring at (−1.04,−1.25), outer radius 0.95 including caps, and the 2 m stump at (+1.04,−1.25), height 0.60. Their bounds leave 0.13 between them. Keep that gap decorative. Approach from the open front. Use a 0.70 thick fallen log along x from −0.55 to +0.55 at z −2.65 with rounded ends adding 0.35 each. Outer limit 3.06. Keep the low bank outside the sightline. Treat the 0.90 drop as the shared woodland relief, not an extra pit below the Grove’s bank.
- Fern A (−0.8,1), Clover B (0.8,1), player P (0,2). Allow 0.25 idle travel, biased outward with a basket. Face P solo. Return to marks and face one another before paired speech.
- **Kneeling trial.** A is 1.31 from the nearest edge. Approach a visible front cap along x = −1.04, stopping at z = −0.30 plus measured kneeling reach. Check knees, hat, adjacent caps and basket. Put down the basket on the outer side before leaning. Return to A for Talk.

## Sheets and inventory

| Source | Reuse and fit |
|---|---|
| [LM-07 Grove and Hollow](../../concept-art/places/LM-07-grove-and-hollow.png) | Reuse existing woodland ground cover, stump and fungi modules. BOT-037 identifies the fairy ring. Confirm its export and seasonal visibility. Keep any stump outside the ring footprint and remeasure both bounds. |
| [CH-25 Fern](../../concept-art/characters/CH-25-fern.png) · [Volume II §9](../narrative/Volume-II-Wider-Community.md) | Use the approved proportions, hat and hushed forward posture. Reuse hand controls, basket, sketch materials and available kneel and rise actions. Keep a loose scene sample separate from rooted scenery. |
| [CH-23 Clover](../../concept-art/characters/CH-23-clover.png) | Reuse the Grove actor and crouch. Keep the notebook stowed during the shared observation. |

[Serena’s approvals](../approvals.md) cover all existing meshes and sculpts. The [build plan](../build-plan.md) lists Fern’s clips and no completed sculpt. Check for a newer export before making one. Show any new mesh to Serena before inclusion.

## Fit before final placement

1. Scrub the approach, kneel, fan, sniff, recoil and rise on the slope. Check the hat against caps in front and branches behind. Watch fingers through the entire fanning arc. Keep the recoil clear of Clover.
2. Carry the basket through each bend. Test both hands hugging it, then park it on the outer side away from P before kneeling. Check handle against chin and hat brim. Release grip targets before adjusting the hat or sketching.
3. Inspect from P at phone width. Keep Fern’s eyes and the observed cap visible together. If an authored sample is available, preserve the three apologies before handling it. Leave rooted fungi, player plants, gifts and journal state untouched. No eating, identification advice, spore effects or collectible specimens.

## First meeting · an afternoon acquaintance

Let Fern kneel beside a visible mushroom and address it quietly. The player can pass. On Talk, finish the gesture, return to A and turn toward the player. Use the afternoon greeting only in the afternoon. Elsewhere use a time-neutral welcome. Allow dismissal after every line.

| Standalone page zero | Speaker | Subtitle | Mood |
|---|---|---|---|
| Passing, actual mushroom present | fern | Well, you're looking particularly interesting today. | greeting |
| First afternoon Talk | fern | Oh, hello. Lovely afternoon for looking at things. | greeting |
| Other available Talk | fern | I always enjoy having another pair of eyes. | greeting |
| Afternoon rest | fern | I'm giving the afternoon my undivided attention. | greeting |

Offer “Why do you talk to mushrooms?” only after the player witnessed Fern addressing one. Let a small smile arrive on the last page.

| Reply page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | fern | Oh, I've always talked to things. | greeting |
| 1 | fern | Find it quite pleasant. | talk |
| 2 | fern | The conversations are wonderfully uncomplicated. | reply |

Track greeting delivery separately from witnessed behavior. Preserve per-player cooldowns and dismissed topics. In winter hide decorative fungi and their prompts together. Switch to observing the woodland or resting under shelter. Keep Talk available when Fern is free. Never grant discovery credit from dialogue.

### Clover’s daylight visit

Choose one host before dispatch. When Fern hosts, route Clover from Grove join [1][21] along the loop to [1][16], then reverse the Hollow spur. Require both schedules and weather to permit the visit. Reserve A/B together. Recheck the visible mushroom on arrival. With both actors settled, Fern looks down toward it and Clover speaks first.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | clover | What are you doing? | puzzled |
| 1 | fern | Making an acquaintance. | talk |

Clover crouches beside Fern and Fern brightens. If the target disappears, skip the exchange and resume ordinary activity. Release reservations on departure or interruption. Allow one encounter per visit. Keep the longer shape discussion for the Grove. Run solo until both actors are live.

For woodland trips, Workshop wood visits and selected moth evenings, use the host packet and destination availability. Clear the Hollow prompt while Fern is away. No duplicate actor at home.

## Wiring and acceptance

In game/src/core/game.js follow byGardener, talkGardener and speaker with live position, heading and eye height. Offer Talk under 1.9 m, act directly under 2.1 m and recheck under 2.4 m after walking. In game/src/app/main.js follow loadResident and gardenerAct for timing. Switch createSpeech, playCall and closerFor per page. Use [feeling(text, page)](../../game/src/core/hearthspeech.js) and [revised voices](../hearthspeech-voice-pass.md). Keep Fern quiet with apologetic dips and Clover light. Stop speech on advance or dismissal.

- [ ] Walk all eight segments both ways. Block P, interrupt travel and change weather mid-route. Check yielding, timeouts, no shortcuts and recovery without duplicate prompts.
- [ ] Orbit and zoom from the approach, P and both sides. Check hat, basket, hand reach, caps and inspection targets in rain, winter and dusk.
- [ ] Test speaker changes, readable phone subtitles, silent play, reduced motion and free departure. Confirm solo and winter scenes with no fungi visible.
- [ ] Save and reopen mid-route, mid-kneel and after the exchange. Check one basket, correct current location, released reservations, remembered lines and unchanged inventory.
- [ ] When phone tests resume, record iPhone model, iOS, build and matched baseline, solo and paired FPS. Note dips entering the ring and switching speakers. Check voice on speaker and record in-game acceptance.
