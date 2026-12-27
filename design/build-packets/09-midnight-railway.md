# 09 · Midnight Railway and the Cartographer

After [Far Meadow](08-far-meadow.md), fit the lookout and survey stop. Keep [D-033](../midnight-railway.md) and the [build plan](../build-plan.md) milestones separate. The map stop works by day, during absences and on nights without a train. The railway is a rare sight on a walk. No boarding, tickets, station complex, travel menu or required audience.

## Approach from the home bend

Use [approved placement](../lot-resident-placement.md) on the [15 m planet](../../game/src/core/world.js). Read n = SITES.railway.n, normalized from (−0.8107, 0.4612, 0.3607). Radius 3.60 m, diameter 7.20 m. Leave the 0.316 m gap beside the Moon Garden apron completely empty, including foliage, portal backs and hidden track.

From centre normalize the two XYZ turns below and follow three shorter great-circle arcs to legs[4].points[24] on HOME_BEND. Reverse to arrive. Using the old straight home leg would route through the cottage.

~~~
-0.6498194, 0.7517966, 0.1119675
-0.6265245, 0.7777457, 0.0507804
~~~

The pedestrian spur measures 10.99 m to centre, 10.88 s walking. From the cottage steps to P allow 18.7 s walking or 9.4 s jogging. Minimum sampled centreline clearance is 0.589 m. Preserve a 1 m lane and yield at the bends.

For first turn q set f = norm(q − n·dot(q,n)), right = cross(n,f). Map local metres (x,z) to norm(15n + x·right + z·f). Sample groundRise for feet and track supports.

- Cartographer A (−0.80,1), Peregrine B (0.80,1), player P (0,2). Each speaker stands 1.27 m from P. Allow up to 0.25 idle drift away from the lane. Recenter before a shared scene. Start the survey walk along the pedestrian spur.
- From P a speaker can hide a portal. Leave (0,0.35) open as an optional closer view. Both projected rays to the mouths pass clear of the standing marks. Never pull the camera there or require the player to stay. Keep the public walk entirely in front of the track.

## Approved sheets and inventory

| Reference | Use at fit review |
|---|---|
| [PRP-031 locomotive](../../concept-art/places/PRP-031-locomotive-turnaround-r01.png) · [PRP-032 carriage](../../concept-art/places/PRP-032-carriage-turnaround-r01.png) | One rounded steam engine and two instances of one coach. Preserve mulberry or sage paint, muted brass, tiny celestial details, warm windows and gentle steam. Resolve inconsistent side views against the hero before fixing wheel, rod, bogie and window counts. |
| [ARC-015 track](../../concept-art/places/ARC-015-track-modules-r01.png) · [ARC-016 portals](../../concept-art/places/ARC-016-portal-construction-r01.png) | Share rails, sleepers and two instances of the covered arch. Dress each end with existing woodland pieces. Keep the rear baffle opaque from orbit. |
| [ARC-017 route](../../concept-art/places/ARC-017-route-composition-r01.png) · [encounter states](../../concept-art/places/ARC-017-encounter-states-r01.png) | Use the lighting and concealment studies. D-033 governs the geography and consist. Use one continuous visible stretch between portals. Leave the globe walkable around it. |
| [CH-18 original](../../concept-art/characters/CH-18-the-cartographer.png) · [turnaround](../../concept-art/characters/CH-18-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-18-expressions-r01.png) | Tall, long-striding figure with side braid, two pencils, teal vest and cream meridian scarf. Keep map tube, ribbon-tied folio, compass, pencils and scarf tails separate. Use the current globe’s geography on the paper. |
| [CH-24 Peregrine](../../concept-art/characters/CH-24-identity-turnaround-r01.png) · [expressions](../../concept-art/characters/CH-24-expressions-r01.png) | Reuse the Far Meadow actor. Carry the original round lute low and clear of the map. |

[Existing meshes are approved](../approvals.md). The six railway sheets are concept references. Check current exports before commissioning missing pieces and show Serena any new mesh before inclusion.

## One scale for a moving train

The [railway notes](../midnight-railway.md) flag incompatible annotations. A 0.38 m engine cannot clear a 0.14 m arch or 0.12 m rear opening. The following dimensions are **proposed blockout values**, using the 1.70 m player as reference. Keep the engine about 22% of player height. Do not apply the illustrated 12 cm doll ratio or model gauge to the globe.

| Part | Trial dimensions in metres |
|---|---|
| Track bed including portal shells | x ±2.15, z −1.05 ±0.38. Farthest corner 2.582 inside the 2.70 build radius. |
| Rail path | Straight along x at z −1.05, level in a common tangent frame. Trial 0.16 gauge. Match wheel spacing to the same rail datum. |
| Engine and coaches | Engine length 0.50, each coach 0.38, two coupling gaps of 0.04. Total 1.34. Limit moving width including rods to 0.30 and height above rail to 0.38. |
| Portal mouths | x ±1.55. Maintain a clear rectangular core 0.44 wide × 0.50 high through each bore, including the rear. Put the arch curve above that core. Allow 0.07 each side and 0.12 overhead. |

1. Use a shared straight rail datum. Sample terrain at each sleeper and fit the bank below it. The globe curves away by roughly 0.15 m along a 2.15 m half-span. Avoid copying the conflicting grade annotations. The fore edge is z = −0.67, leaving 1.02 to the optional viewing point.
2. Run the nose from the first mouth until the tail clears the second. Travel is 3.10 + 1.34 = 4.44 m. At 0.0987 m/s this gives about 45 s visible within the 30–60 s target. Rotate each wheel by distance divided by its rolling radius. Scrub rod extremes, flange contact, coupling slack and coach corners. A curve or grade change requires a new sweep.
3. A whole train cannot park inside a 0.60 m shell. Clip individual vehicle geometry behind opaque returns at x ±1.95, 0.40 inside each mouth. Suppress clipped lights, shadows and steam. Never spawn or reset a complete visible train. Check the reverse angle, low camera, overhead and Little Universe for leakage.
4. Keep the bed inaccessible from the viewing lawn without obstructing the path. No moving collision, automatic camera, locked crossing or expanding the site into the Moon Garden. Check both portal views with full foliage, scarf, map and lute before locking the route.

## First meeting · the turning home

Follow [Volume II §2](../narrative/Volume-II-Wider-Community.md). At A the Cartographer looks along the real home bend, measures the horizon with a thumb and turns the folio toward the player. Let the player pass. On Talk lower the folio before greeting. If the prop is missing, use the horizon gesture alone.

| Standalone page zero | Speaker | Subtitle | Mood |
|---|---|---|---|
| Passing a recognized landmark | cartographer | Ah. There it is. | greeting |
| Free first Talk | cartographer | Hello there. Having a good wander? | puzzled |
| Actually folding the map | cartographer | Hang on. Let me get this folded. | greeting |
| Lunch break | cartographer | I'm having my lunch. Everything else can manage for a minute. | greeting |
| Clear day on return | cartographer | Hello! Lovely day for a wander. | greeting |

When receptive, offer “Why did you start making maps?” Glance toward the turn between pages. Let the player leave at any time.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | cartographer | I kept finding lovely places and having a terrible time explaining where they were. | greeting |
| 1 | cartographer | Then I started drawing them. Much easier to show somebody the turning. | talk |

Keep Map, rotation, Find me and existing discovery rules available without an encounter. At the illustrated folio milestone extend the same map with live landmarks. Never reveal undiscovered places or another player’s private position.

### Survey and visitor fit

Test the long stride through both bends, the pencil-to-lip gesture and the folio turn. Keep the braid clear of the tube, scarf out of the hinge and fingertips on the paper. Account for both pencils on removal and return. Stow the compass before unfolding the map. Resume a neutral pose after interruption.

On a reciprocal visit route Peregrine from leg 2 sample 29 via the orchard and home bend. Reserve A/B together. Use the [Far Meadow wandering exchange](08-far-meadow.md) only once per eligible visit across both sites, preserving speakers and cooldowns. Release both marks before departure. Skip the exchange if either resident is away. A train can pass independently of both.

Use byGardener, talkGardener and speaker in game/src/core/game.js with live eye height and heading. Offer below 1.9 m, act below 2.1 m and recheck below 2.4 m after walking. Follow loadResident and gardenerAct in game/src/app/main.js. Switch createSpeech, playCall and closerFor by speaker using [feeling](../../game/src/core/hearthspeech.js) and the [measured Cartographer voice](../hearthspeech-voice-pass.md). Stop on dismissal. Keep personally witnessed dialogue separate from garden discoveries.

## Schedule and acceptance

Use a versioned garden schedule with one or two candidate nights per week, bounded windows and one identity per occurrence. Shared viewers agree on the event. Reopen within a window at the current phase. Skip expired events without replay or reroll. Keep the train absent between runs. Gate AUD-016/017 whistle and rolling steam to a real pass, fading with distance and concealment. No timetable, alert, reward deadline or required late-night play.

- [ ] Walk the spur both ways with a blocked P. Check both portal mouths and the Moon Garden edge. Test map use without a train or resident.
- [ ] Scrub the full consist in both bores. Check wheel contact, all cameras, weather, night lighting and steam. Confirm no visible reset or off-event whistle.
- [ ] Check silent play with warm light and visible train, a reduced-motion still alternative, readable phone subtitles and voluntary departure.
- [ ] Save and reopen before, during and after a run. Verify shared occurrence, no backlog, one visitor, released reservations and unchanged discoveries.
- [ ] At the iPhone checkpoint record device, iOS, build and matched idle, passing and paired FPS. Inspect draw cost at both mouths. Record camera, prop and in-game acceptance separately.
