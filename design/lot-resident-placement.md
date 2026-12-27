# Lots and resident meeting places

[Assignment](lot-resident-placement-spec-request.md) · [current fit and travel audit](lot-fit.md) · [World geometry](../game/src/core/world.js) · [Site survey](site-survey-reserved-clearings.md)

Keep eight D-129 centres and use the revised orchard-side Bakery. Use the existing Moon Garden and orchard. A home anchor is where a routine starts or resumes. Residents may leave, visit another anchor or be away altogether. Only the Nest is a resident house.

The game supplies the centres, radii and existing routines. Use the approach directions, spurs, building limits, standing marks and meeting rules below for implementation.

## Set out the lots

Use metres on the 15 m sphere. Read each centre directly from SITES[key].n. These are the inputs to v.norm, in world XYZ order.

~~~
bakery   -0.2510, 0.5100, -0.8227
workshop   -0.0334, -0.2787, -0.9598
lanternwood   0.1087, -0.8373, 0.5359
whisperingGrove   0.8391, -0.2357, 0.4903
farMeadow   -0.5077, -0.7882, -0.3477
mushroomHollow   0.9079, 0.3875, -0.1597
moonmirror   -0.7295, -0.3918, 0.5607
nettlesGate   0.4208, 0.4044, -0.8121
railway   -0.8107, 0.4612, 0.3607
~~~

The join column gives two zero-based indices into legs[leg].points[sample] in world.js. Leg 0 goes from cottage to dock, 1 dock to hill, 2 hill to orchard, 3 orchard to the cut and 4 around the house on HOME_BEND. Expose those samples from the path builder. Using ways for the last bend would send walkers through the house.

For setting out the route, measure from centre through the listed XYZ turns in order to the join. Normalize every turn and interpolate each segment along the shorter great circle. Reverse for arrivals. The front of each lot looks toward its first turn, or the join for a direct spur. With n the centre and q that first target, use f = norm(q − n·dot(q,n)), right = cross(n,f). Local (x,z) maps to norm(15n + x·right + z·f). Sample groundRise there for feet. Face entrances along +z. Keep this frame fixed when dressing the lot.

| SITES key | Radius / diameter | Build radius | Closest plot and edge gap | Cottage centre distance | Join | Spur m / walk s | Turns from centre |
|---|---|---|---|---|---|---|---|
| bakery | 3.8 / 7.6 | 3.50 | nettlesGate 3.21 | 15.53 | 3, 18 | 7.71 / 7.64 | -0.5047796, 0.5771494, -0.6419472 |
| workshop | 3.8 / 7.6 | 2.90 | bakery 5.23 | 27.80 | 2, 21 | 4.88 / 4.83 | direct |
| lanternwood | 4.6 / 9.2 | 4.20 | whisperingGrove 5.80 | 38.45 | 1, 29 | 6.87 / 6.81 | direct |
| whisperingGrove | 4.4 / 8.8 | 3.85 | lanternwood 5.80 | 27.13 | 1, 21 | 5.62 / 5.56 | direct |
| farMeadow | 5 / 10.0 | 4.10 | workshop 5.66 | 37.18 | 2, 29 | 7.30 / 7.23 | direct |
| mushroomHollow | 3.4 / 6.8 | 3.06 | nettlesGate 5.78 | 17.59 | 1, 16 | 22.23 / 22.01 | 0.9591839, 0.2651726, 0.0982328 → 0.9373537, 0.247572, 0.2451046 → 0.8971037, 0.1218237, 0.4246928 → 0.8194157, 0.1358781, 0.5568618 → 0.7402861, 0.1961006, 0.643056 → 0.6781352, 0.1671091, 0.7156865 → 0.666755, 0.0715479, 0.7418347 |
| moonmirror | 3.6 / 7.2 | 2.70 | railway 6.47 | 29.60 | 1, 6 | 17.39 / 17.22 | -0.4434704, -0.3782608, 0.8125594 → -0.2826374, -0.2978398, 0.9118155 → -0.0717697, -0.1517324, 0.9858125 → 0.109964, -0.0557473, 0.992371 |
| nettlesGate | 3.4 / 6.8 | 2.50 | bakery 3.21 | 17.32 | 3, 13 | 21.79 / 21.58 | 0.0755907, 0.3727403, -0.9248517 → -0.1060129, 0.2419268, -0.9644857 → -0.327181, 0.2395892, -0.914084 → -0.4178749, 0.2712522, -0.8670656 → -0.5544631, 0.3647229, -0.7480294 |
| railway | 3.6 / 7.2 | 2.70 | moon 0.32 | 16.37 | 4, 24 | 10.99 / 10.88 | -0.6498194, 0.7517966, 0.1119675 → -0.6265245, 0.7777457, 0.0507804 |

Distances use world.dist, 15 × acos(clamped dot). Sum segments before dividing by WALK_SPEED (1.010036 m/s) or JOG_SPEED (2 m/s). Times cover the join to centre at steady speed. At the Bakery the centre is inside the body. Stop at the half-door after about 6.56 m (6.50 s), or at P for conversation. Cottage distances are direct arcs for scale, not routed journeys. Use the [walk audit](lot-fit.md) for door-to-destination times.

**Footprint defaults.** For lots 01–09 use the [calculated exceptions and clearance checks](lot-fit.md) and their packet coordinates. Use the following general limits wherever a packet gives no exception. The table’s build radius includes the projected crown in the Grove and the fixed lantern bases in Lanternwood. Keep permanent solids inside the build radius (r less 0.90 m), in the rear half z ≤ −0.30. Centre the front threshold at (0,−0.30). Fit every corner, roof projection and colliding prop inside that circle. For a rectangular block of depth D the maximum width is 2√(buildRadius² − (D+0.30)²). Use the same envelope for a woodland focal group, with low walkable planting elsewhere. Keep the front half open for work and conversation and a 1 m wide approach centred on the spur. Trim or relocate edge foliage locally before treating the rim as walkable. Preserve the bakery gap and leave the narrow strip beside the railway empty.

**What was checked.** Compared all 36 reserved pairs and each against cot (cottage 5.9), Nest (4.6) and moon (Moon Garden room 3.35). Tightest reserved pair is Bakery–Nettle’s Gate at 3.21 m. The railway has just 0.32 m beyond the Moon Garden apron. The earlier survey used the bed diameter and did not report this gap.

Run `node design/check-lot-fit.mjs` from the repository root. The [audit](lot-fit.md) covers all nine spurs, the Bakery stop and Nettle’s revised approach. Keep the other seven spurs unchanged. Route from the loop to P before branching to a speaker. Stop short of building walls.

This checks ground routes through existing scenery. Bushes can enter the outer band. The Bakery uses local transplants to preserve the original planting elsewhere. Recheck actual foliage, door swings, camera, avatar passing and prop bounds with each finished lot. Do not smooth a bend without repeating the segment test.

## Where people stand

At Little Bakery use A (−0.8,2.45), B (+0.8,2.45) and P (0,3.45). End the public spur at (0,1.15). On every other new lot place the host at A (−0.8,1), visitor at B (+0.8,1) and player approach at P (0,2). A and B face one another during a meeting. Otherwise face the player on approach. Both are about 1.28 m from P. The revised Bakery marks clear existing proxies by at least 1.15 m. The other original marks cleared at least 1.73 m. Start with a 0.25 m idle radius around A or B, returning to the mark before a paired clip. Travel uses the path network, independent of this small idle range. Keep P and the central lane free. Do not place two people on one mark.

[Living Rhythm §5](living-rhythm.md#5-residents-comings-and-goings) sets routine themes. The table gives the first shared scene for each new host. Each lowercase key is also the Hearthspeech ID. Use the host's A for conversation and the packet’s work position for work, B for the named guest and P for Talk. Reuse listed scenery where available. Future props are fitting targets pending asset review.

| Host and home | Frequent stops and timing | First meeting and dressing |
|---|---|---|
| mothkeeper · lanternwood | Evening and night, rest or away by day. Visit the Hollow ring | Fern at B observing moths. Keep luminous planting behind them |
| mallow · bakery | Prep, counter, rest, orchard errands | Juniper at B with apples. Half-door faces the approach, keep delivery basket off lane |
| bramble · workshop | Bench, material trips to Grove, breaks | Fern at B with gathered wood. Bench and tool sweep behind threshold |
| fern · mushroomHollow | Fairy ring, Grove, weather-linked woodland outings | Clover at B. Reuse BOT-037 fungi modules around an open sightline. Allow selected evenings with moths |
| clover · whisperingGrove | Short daylight nature walks to Hollow, then rest | Fern at B. Use fern clusters and a drawing stop clear of the lane |
| wisp · moonmirror | Celestial conditions, irregular returns. Quiet observation at A | Mothkeeper at B only when both present. Keep the viewing axis open. Follow [packet 06](build-packets/06-moonmirror.md) for flush stones and silent descriptions |
| nettle · nettlesGate | Selective visits, retreat around the hedge | Mallow at B for a delivery. Hedge, gate and glimpsed wall with window box only. Keep the gate shut. Use the [private retreat route](build-packets/07-nettles-gate.md) |
| peregrine · farMeadow | Music visits, picnic stop, multi-day absences | Cartographer at B. Place picnic things behind the performers, leave room for the instrument |
| cartographer · railway lookout | Map the loop, visit Meadow, occasional trips away | Peregrine at B. Map stop outside the track. Preserve voluntary viewing and both portal sightlines |

### Keep the two existing places

- **gardener** — [Moon Garden](../game/src/core/moonGarden.js) SITE at cottage offsets (−6.70,7.60), turn 0°, scale 1. Bed radius 2.15, diameter 4.30, room diameter 6.70. Keep the west-facing bench free. Use MOON_GARDEN and [gardener.js](../game/src/core/gardener.js) standing/STANDS, with no random jitter. Start kneeling 195°/2.47 m, water 120°/2.47, tray 150°/2.47, rest facing out 210°/2.32. Follow PATH 2.62. Reuse fitted trowel, can and tray. Omit winter watering. Preserve the current radial Talk approach from the cottage side via open grass. Pause visits during tool transitions. Poor-weather shelter is a design goal. Do not add planting here.
- **juniper** — PLACES.orchard at fromLatLon(8,235), on the loop. Use ORCHARD.at with +z toward cottage. No separate circular reservation. Preserve four trees at x ±1.75, z 0.55 and 2.65, their 0.95 shake offsets, basket (−1,1.6), bench (1.05,1.6), fences and future music box (−2.35,1.6). Daytime home (−1,−0.6), guest Mallow (1,−0.6), player (0,−1.5). Keep idle within 0.20 m. Face the basket when working. Visit (0,1.6) briefly for gathering, yielding to through traffic. Reuse orchard fruit and basket, avoid duplicating props. Take the loop to the bakery spur for errands. Reconcile with Claude's fitted poses before moving anything.

## Wiring and release checks

1. Model engageable, busy, travelling and away separately. Busy gives a short acknowledgement. Away removes the model and all prompts. Restore the appropriate current scene on return. Leave important guidance available elsewhere. No exhaustive player timetable.
2. For a shared scene require both schedules, weather and story flags to allow it. Reserve A and B together. Route the visitor via their spur, loop and host spur. Yield on single-file sections. Start only after both reach their marks and neither is speaking or holding an incompatible prop. Release the reservation on departure or interruption. Keep a visit flag to prevent immediate repeats. Let the player join or walk past.
3. Follow [game.js](../game/src/core/game.js) byGardener, talkGardener and speaker. Use the moving actor's position, heading and eye height. Gardener offers Talk under 1.9 m when free, acts directly under 2.1 m and rechecks under 2.4 m after walking. Use these as initial player thresholds for new actors, separate from NPC scene triggers. Revalidate presence and availability on arrival. Preserve dialogue cooldowns and choices.
4. Put authored lines beside GARDENER in core/content.js. Pass the row key as voice through the speech card, speaker, teller and spoken lifecycle. Match it in [hearthspeech.js](../game/src/core/hearthspeech.js) residents and [main.js](../game/src/app/main.js) createSpeech, playCall and closerFor. Add live actor loading and facial timing following loadResident and gardenerAct. Switch speaker per line. Keep unbuilt voices in Test room. Follow the [voice revision](hearthspeech-voice-pass.md), including Wisp's retained recording and iPhone listening review.
5. Preserve existing Birdsong, Angler and Button routines. Test day, dusk, night, wet weather, winter, absence, simultaneous arrivals, a player blocking P and save/reopen. Walk each approach both ways on device. Check camera, tool reach, subtitles, voice and frame rate before graduating each resident.

## Build order and placement decisions

Follow the [build plan](build-plan.md) through Gardener acceptance, iPhone performance checks and Juniper. Then build Lanternwood, Bakery, Workshop, Whispering Grove, Mushroom Hollow, Moonmirror, Nettle’s Gate, Far Meadow and Railway in that order. Fit each place and its host together. Enable a visit once both residents and the destination are live. Until then, run the host’s solo routine.

**Fern starts in Mushroom Hollow.** Living Rhythm ties Fern to fungi, weather and evening encounters at the fairy ring. Keep the ring as their regular work site. Send Fern to Whispering Grove for woodland gathering and visits with Clover.

**Clover starts in Whispering Grove.** The Grove has a 5.56-second walk to the loop at player speed, compared with 22.01 seconds from the Hollow. That gives Clover a short daytime route for drawing and observing plants. Use Clover’s drawing stop in the Grove or Fern’s ring in the Hollow. Choose one host per visit so the two never set off to find each other at the same time.

**The Cartographer starts at the railway lookout.** Use railway A as the map stop and the pedestrian spur to the home bend as the start of the surveying round. Keep the map stop available even when no train runs. Place the [Midnight Railway](midnight-railway.md) track and portals behind the meeting area. Fit the rolling stock and portal openings together before locking the track. Keep A, B, P and the approach outside the train’s swept area. The Wandering Path uses the walking network for chance meetings and needs no additional lot.

Use the listed frontages, footprint limits, idle ranges and guest pairings. Fit building depth to the actual mesh within the envelope. Use the routine conditions above and existing dialogue cooldowns. Allow one shared scene per pair per visit. When a resident leaves, clear their prompt and release both marks before resuming solo routines.
