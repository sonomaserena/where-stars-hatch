# 03 · Bramble’s Workshop

After [Little Bakery](02-bakery.md), fit the open-front Workshop and CH-21 together. Whispering Grove follows. [Serena’s approvals](../approvals.md) cover the placement, all existing meshes and sculpts, and revised voices. The blockout dimensions and scene sequencing below are proposals for the builder.

[Five-lot dimensional check](../lot-fit.md) · Use the local positions below for blockout. All dimensions are in metres.

## Art references and fit

Use LM-04 as legacy modular guidance. It establishes no finished Workshop mesh. Fit the actual alcove to the approved Bramble sculpt. Verify the apron and tool sweep through the full bend and recovery, then check wood-to-ear contact without stretching the arm. Keep the player outside the open front.

All trial dimensions, reaches and sightlines need in-game verification. Defer phone benchmarks until [build-plan 8.8](../build-plan.md) resumes.

## Set out the lot

Use [placement](../lot-resident-placement.md) and [world.js](../../game/src/core/world.js). Units are metres.

- Read n = SITES.workshop.n, normalized from (−0.0334, −0.2787, −0.9598). Face q = legs[2].points[21] on hill → orchard. Direct shorter great-circle spur, 4.88 m or 4.83 s walking. Reverse to arrive. Radius 3.80, diameter 7.60, nearest reserved edge Bakery 5.23 away.
- Use f = norm(q − n·dot(q,n)), right = cross(n,f). Map (x,z) to norm(15n + x·right + z·f) and sample groundRise for each foot. Keep a 1 m wide central approach clear.
- The [game design](../game-design.md) calls for a shallow open front. Players see the work from outside. Keep the player collision boundary at the threshold (0,−0.30), without an Enter prompt. Give Bramble a clear route out to A.
- Fit every permanent projection inside x² + z² ≤ 2.90² and z ≤ −0.30. Try a 3.20 wide × 2.00 deep envelope centred at (0,−1.30). Rear corners reach 2.80, leaving about 0.10 radial margin including any trim. Measure the eaves before fitting walls.
- Bramble A (−0.8,1), Fern B (0.8,1), player P (0,2). A and B are 1.60 apart and each is about 1.28 from P. Allow at most 0.25 idle travel, biased away from the lane. Return to marks before paired speech. Face P solo or one another when paired.

**Bench trial.** Put the workpiece near (−0.8,−1.20) with Bramble side-on. The limiting distances to the trial shell are 0.80 left, 0.90 forward and 1.10 back. A 0.70 radius tool sweep leaves just 0.10 on the left before subtracting wall thickness. Measure elbow and tool tip together. Rotate or shift the bench if they exceed the budget. Leave the central exit open when the tool is down. Test a 2.10 clear lintel against a 1.70 doll and Bramble’s actual cap and carried log. LM-04 supplies no measured finished shell here.

## Sheets, meshes and props

| Reference | Reuse and fit |
|---|---|
| [LM-04 building kit](../../concept-art/places/LM-04-building-kit.png) | Use compatible timber, roof, posts and trim for the alcove. Fit bench, work surface and resting stool as separate pieces. Keep the window of view from P open. |
| [CH-21](../../concept-art/characters/CH-21-bramble.png) · [turnaround](../../concept-art/characters/CH-21-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-21-expressions-r01.png) | Use the approved sculpt. Preserve cap, beard, rolled cuffs, apron pockets, straps and missing coat button. Keep pocket tools attached to the apron. Follow the sheet for proportions. |
| [Moving parts](../../assets/bramble/moving-parts.md) · [rig plan](../../research/resident-rigging-plan.md) | Reuse the hand controls and Gardener apron work where compatible. Bind a loose wood sample, matching work tool and tea mug separately. Check existing exports for stool, wood, log and birdhouse before enabling those actions. |
| [CH-25 Fern](../../concept-art/characters/CH-25-fern.png) | Use gathered scene wood for a visit. Keep one instance per piece through carry and set-down. No player materials change hands. |

Record the mesh source for each active prop. Show Serena any newly made mesh before inclusion. A missing optional prop can wait with its activity.

## Pose checks in rig-test order

1. **Listen.** Lift wood to the right ear with the right hand. Rest the left on the apron. Test roughly 100° elbow flexion against the rolled cuff, beard and cap. Shared clips reach only about 52°. Follow the second reference’s lift and return with the first’s longer listening pause. Keep Talk responsive during the pause.
2. **Pat pocket.** Roll the same-side shoulder forward to reach without stretching the arm. Check fingers against fixed tools and keep the missing button absent.
3. **Sit with tea.** Check both grips, mug rim against beard, apron over lap and stool contact. Park the mug before standing.
4. **Work.** Test about 40° of forward bend mostly at the hips. Inspect beard, bib, crossed straps, bench edge and full tool sweep from both sides.
5. **Travel.** Try Walk, Sit and Greeting with Root adapted. Check foot contact on the spur and clearance under the lintel with a carried log. On interruption release grip targets and restore each prop once.

## First meeting and speech

Use [Volume II §5 and Fern’s relationship notes](../narrative/Volume-II-Wider-Community.md). Early morning brings inspection, morning sanding, afternoon work or tea, dusk settling and rain under shelter. On a first morning approach, Bramble runs a thumb along the grain, listens and nods. Let the player pass. On Talk, lower the sample, set it down and step to A. Give the greeting a small look up. Let the player end there.

| Trigger | Speaker | Subtitle | Mood |
|---|---|---|---|
| Optional passing observation with wood | bramble | Lovely piece, that. | greeting |
| Mid-stroke acknowledgement only | bramble | Nearly got this. | greeting |
| First free morning Talk | bramble | Morning. Having a wander? | puzzled |
| Other free greeting | bramble | Good to see you about. | greeting |
| At rest with room to sit | bramble | Come and have a sit, if you've a mind to. | greeting |

Each row starts its own page zero. Record a meeting only on a delivered greeting. During receptive work conversation offer “Have you always liked making things?” If selected, start a new exchange.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | bramble | More or less. Made something when I was young that somebody kept using for years. | greeting |
| 1 | bramble | Rather liked that. | talk |

Let the expression soften on the last page. Save only heard lines per player. Respect cooldowns and leave dismissed topics available later. Keep Button’s mischief, orchard music and the missing-button story independent. Only authored loose props qualify for mischief. Deliveries take precedence.

### Fern brings wood

Run solo until Fern, the route and both schedules are live. Fern’s home is Mushroom Hollow. Bramble’s Grove material trips are separate. Reserve A/B together, route via the loop and spur, wait for the wood to be secure and the tool parked, then turn to the sample.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | bramble | Awkward bit of wood, this. | greeting |
| 1 | fern | Oh, splendid. | talk |
| 2 | bramble | Didn't say it was no good. | reply |
| 3 | fern | Of course not. Look at this bit. | talk |

Allow one exchange per visit. Release both marks on exit or interruption. No repair service, crafting transaction or required errand.

In game/src/core/game.js follow byGardener, talkGardener and speaker using live position, heading and eye height. Offer below 1.9 m, act below 2.1 m and recheck below 2.4 m on arrival. Keep the destination outside the threshold. Recheck availability and remove prompts when away.

In game/src/app/main.js follow loadResident and gardenerAct for face timing. Switch createSpeech, playCall and closerFor with the speaker each page. Use [feeling(text, page)](../../game/src/core/hearthspeech.js) and the [gruff, warm Bramble voice](../hearthspeech-voice-pass.md). Stop prior speech on advance or dismissal.

## Acceptance record

- [ ] Walk both ways, block P, interrupt a stroke and leave mid-visit. Confirm the player stays outside and Bramble can exit. Check solo work and tea without Fern.
- [ ] Orbit from the join, P and both sides in rain, dusk and winter. Keep hands, listening pose and faces readable under the roof. Check tool reach and camera clipping.
- [ ] Verify phone subtitles, speaker changes, silent play and reduced motion. Allow dismissal throughout. Confirm no automatic camera move.
- [ ] When phone tests resume, record iPhone model, iOS, build and matched baseline, solo and visiting FPS on the same walk. Capture dips at tool motion and speaker changes. Listen on speaker.
- [ ] Save and reopen during work, after greeting and mid-visit. Check current routine, heard memory, one sample, tool ownership, released marks and unchanged gifts, letters and inventory.
