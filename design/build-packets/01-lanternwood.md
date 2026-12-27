# 01 · Lanternwood and the Mothkeeper

Build LM-02 first, then fit CH-19 on site. Follow [phase 6.2](../build-plan.md) for graduation order. Serena confirmed all existing resident sculpts are approved. Use the existing Mothkeeper sculpt. This packet covers implementation and leaves playtest results open.

[Five-lot dimensional check](../lot-fit.md) · Use the local positions below for blockout. All dimensions are in metres.

## Art references and fit

LM-02 supplement r01: [The wood from the other side](../../concept-art/places/LM-02-supplement-r01.png) · [How it's put together](../../concept-art/places/LM-02-supplement-r01-page-2.png) · [A night in the wood, and a winter](../../concept-art/places/LM-02-supplement-r01-page-3.png)

Mothkeeper CH-19 [turnaround](../../concept-art/characters/CH-19-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-19-expressions-r01.png)

Keep the original LM-02 composition. Encircle the open grass with flat rosy stepping stones. Space six star-glass lanterns on crooks around the ring, with Glowbells at its edges. Face the sage bench toward the path. From the grass, look up through the canopy gap and verify an unobstructed view of the stars. Walk the complete ring and preserve the lawn for stargazing. Check each solid fitting against the approach and the build envelope before locking the layout.

Check ordinary daylight with lights off, then dusk with lanterns and Glowbells lit. In winter keep the evening lights, hide moths and suppress moth-specific lines. Count the six fixed lanterns separately from the Mothkeeper’s carried prop.

All trial dimensions, reaches and sightlines need in-game verification. Defer phone benchmarks until [build-plan 8.8](../build-plan.md) resumes.

## Stake out the clearing

From [placement](../lot-resident-placement.md) at f713caf, in metres. Read n = SITES.lanternwood.n (normalized [0.1087, −0.8373, 0.5359]). Face q = legs[1].points[29] on dock → hill. Use f = norm(q − n·dot(q,n)), right = cross(n,f). Map (x,z) to norm(15n + x·right + z·f) and sample groundRise for each foot.

- Direct great-circle spur to q, 6.87 m or 6.81 s walking. Reverse to enter. Preserve a 1 m central lane. Clearing radius 4.60 m, nearest reserved edge gap 5.80 m to Whispering Grove.
- Centre the 6 × 4.5 grass oval at (0,0). The 0.90 walking strip takes the outer span to 7.80 × 6.30. Keep the entire circuit flat and walkable. Replace the rear block with six crooks at (±4.10,0) and (±2.45,±2.95), allowing 0.10 base radius. Centre the 1.90 × 0.60 bench at (0,−3.60), facing +z. Outer ground limit 4.20. Fit trees outside the circuit and test real trunks before adding them.
- Use 2.70 posts, 0.45 lanterns with bases at 2.00, 0.60–1.00 Glowbells and a 0.50 seat. The nominal head margin is 0.30 above a 1.70 doll. Turn hooks away from tall hats and the Mothkeeper’s moving pole. Leave a 4 m opening above the centre and check the seated view.
- Host A (−0.8,1), Fern B (0.8,1), player P (0,2). Face P solo, each other when paired. Allow 0.25 m idle motion, then recenter. At the inward limit only 0.05 m separates the actor origin from the lane edge. Bias idle outward if the coat or pole enters the lane. Test body widths before dressing the foreground.

## Sheets and inventory

| Reference | Bring into the fit test | Check before export |
|---|---|---|
| [LM-02](../../concept-art/places/LM-02-lanternwood.png) and [T02](../../concept-art/environment/trees-and-ground-cover.png) | Reuse suitable tree, ground cover and luminous planting modules behind A/B. Leave a clear view from P. | Compare against LM-02. Check low branches and foliage at the rim. |
| [CH-19](../../concept-art/characters/CH-19-the-mothkeeper.png) and [sculpt lineup](../../experiments/resident-sculpts/six-sculpts.jpg) | Approved tall, stooped figure, low locs, ribbon and beads, split indigo coat, embroidered lining, plum knit, trousers and slippers. Reuse the hand rig and turn, lean and settle clips where they fit. | Follow side/back indigo. Raised sleeves give the wing shape. Keep six workshop takes private as motion references. |
| [Volume II §3 H](../narrative/Volume-II-Wider-Community.md) | Separate hooked pole and painted-glass lantern, small folding notebook, runtime glow. Use an actual moth for sightings. | PRP-008 and WLD-002 are reserved IDs. Verify files and visual review before binding. Check existing assets first and show Serena any new mesh before use. |

### Fit before polish

1. Scrub walk, full turn, stoop and rise on the slope. Watch locs against collar, knees through split hem and slipper contact. Inspect front, profile and player camera.
2. At A sweep the entire hook and swinging lantern through carry, hang, cup and lean. Check canopy overhead, glass against sleeve, B’s face and player passage. Move the hanger deeper or shorten the reach before locking the scene. Switch hand to hanger once at contact. Verify one carried lantern and six fixed lanterns after interrupt and reload.
3. Park the pole before two-handed notebook work. Test page closure, finger contact, sleeve yawn and arms raised. Return to neutral before a guest arrives. On interruption release the prop and hand target together.

## First meeting · proposed staging using Volume II lines

At dusk, settle at A after breakfast. Let the player walk past. On Talk, pause observation, tip the head toward the player and hold the sleepy half-smile. Use the first applicable greeting, then one optional observation. Allow dismissal at every page.

| Condition | Subtitle spoken by the Mothkeeper | Hearthspeech |
|---|---|---|
| First dusk greeting | Good morning! Lovely evening, isn't it? | puzzled |
| Other available first meeting | Hello. I'm just getting settled. | greeting |
| Moth visible on the lantern at page advance | There, by the lantern. Have a look at the wings. | talk |
| Otherwise | Some of the little creatures are much easier to see after dark. | talk |
| Later return after cooldown | Hello again! Have you had a pleasant day? | puzzled |

Turn toward the moth only while present. Resume observation on close. Remember a delivered greeting per player, leave discovery to Field Journal and keep guidance accessible independently. Use they/them in player-facing references.

In game/src/core/game.js mirror byGardener, talkGardener and speaker using the live actor’s position, heading and eye height. Offer below 1.9 m, act below 2.1 m, recheck below 2.4 m after walking. Busy acknowledges briefly. Daytime rest may allow ordinary conversation. Away removes model and prompt.

Use speaker key `mothkeeper` for every row. Pass text and zero-based page to [feeling](../../game/src/core/hearthspeech.js). In game/src/app/main.js follow loadResident and gardenerAct for face timing, createSpeech, playCall and closerFor for playback. Stop the prior call on advance or dismissal. Keep the [whisper-soft voice](../hearthspeech-voice-pass.md) in Test room until live.

Run solo until Fern and their route are live. When both are eligible and free, reserve A/B together, route Fern via the loop and wait for both to settle. Allow one shared observation per visit. Release both marks on interruption or departure. Defer Hollow and Moonmirror visits until those destinations are live.

## Acceptance record

- [ ] Walk both directions at dusk and night, including rain and winter. Block P, interrupt a visit and leave during speech. No stuck actors or stale prompts.
- [ ] Orbit and zoom from P and both sides. Keep eyes, hands and moth readable without glare or canopy clipping. Check tool reach and lane clearance with largest avatar.
- [ ] Verify silent, reduced-motion and voiced pages, readable subtitles at phone width, correct speaker, no false sighting or duplicate journal credit.
- [ ] Save and reopen before greeting, after greeting and during a visit. Restore time-appropriate availability, memory and one copy of each prop. Clear stale reservations.
- [ ] When phone testing resumes, record iPhone model, iOS, build and matched baseline/solo/guest FPS on the same route. Record dips during glow and speech, compare with baseline and report regressions with camera position. Confirm voice on speaker and obtain in-game acceptance.
