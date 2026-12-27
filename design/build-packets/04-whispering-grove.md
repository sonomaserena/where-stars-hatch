# 04 · Whispering Grove and Clover

After [Workshop](03-workshop.md), build the Grove and fit CH-23. [Approved placement](../lot-resident-placement.md) makes this Clover’s daylight base. Fern lives at Mushroom Hollow, next in the build order. The Grove works solo. The sample layout and scene cuts below are proposals.

[Five-lot dimensional check](../lot-fit.md) · Use the local positions below for blockout. All dimensions are in metres.

## Art references and fit

LM-07 supplement r01: [Upstairs and downstairs](../../concept-art/places/LM-07-supplement-r01.png) · [How it's put together](../../concept-art/places/LM-07-supplement-r01-page-2.png) · [Looking up, looking down](../../concept-art/places/LM-07-supplement-r01-page-3.png)

Clover CH-23 [turnaround](../../concept-art/characters/CH-23-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-23-expressions-r01.png) · Fern CH-25 [turnaround](../../concept-art/characters/CH-25-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-25-expressions-r01.png)

Use the [T05 Whispering Tree turnaround](../../concept-art/environment/T05-species-turnaround-r01.png) for the Grove’s focal tree. Preserve its sweeping curve, broad mossy root arch and pale leaf undersides visible in a breeze. Place three worn root steps on the low bank and provide a continuous gentle route around them to the same destination. Walk both routes and check the arch against the camera and the tallest avatar.

D-129 separates the two levels pictured on LM-07. Keep the upper bank and tree here and the shallow dip and broken BOT-037 ring in [Mushroom Hollow](05-mushroom-hollow.md). Carry the moss and root treatment between sites. Fit the tree and accessible route first. Use the tree roots for observation. Keep the stump in the Hollow.

All trial dimensions, reaches and sightlines need in-game verification. Defer phone benchmarks until [build-plan 8.8](../build-plan.md) resumes.

## Approach and drawing stop

Use metres on the 15 m sphere in [world.js](../../game/src/core/world.js).

- Read n = SITES.whisperingGrove.n, normalized from (0.8391, −0.2357, 0.4903). Face q = legs[1].points[21] on dock → hill. Follow the direct shorter arc between centre and join, 5.62 m or 5.56 s walking. Reverse for arrivals. Clearing radius 4.40, diameter 8.80. Lanternwood is the nearest reserved edge, 5.80 away.
- Set f = norm(q − n·dot(q,n)), right = cross(n,f). Map (x,z) to norm(15n + x·right + z·f). Sample groundRise for each foot. Keep the 1 m approach centred on x = 0 open.
- Clover A (−0.80,1), Fern B (0.80,1), player P (0,2). Face P solo. Recenter after idle travel of at most 0.25 and face each other for visits. Keep the notebook on the outer side during idle. At maximum inward drift the actor origin clears the lane by only 0.05.
- Use the later T05 scale from [LM-07](../../concept-art/engine/plans/LM-07-supplement-r01.md). The 4.90 high tree spans 5.80. Centre its projected crown at (0,−0.95), radius 2.90, giving a 3.85 outer limit. Reserve a trunk and root core 2.60 × 1.60 at (0,−1.65). Shape the arch through it, 2.10 clear above the walking surface. Check low branches above P and the entire route. The 2 m stump belongs in the Hollow.
- Draw at (−1.30,0.35) facing the roots. Keep tall fronds outside the view from P. For the 0.90 bank rise use 0.25 + 0.25 + 0.40 root steps. Trial a separate 1 m wide walk around the left side from (−2.10,1.50) via (−2.10,−2.40) and (−1.90,−3.10) to (0,−3.10). Round the corner, measure actual grade and test continuous walkability. No step or jump required. Keep the elevated path clear of the arch and recalculate headroom after sculpting the bank.

## Sheets, meshes and props

| Reference | Reuse and checks |
|---|---|
| [LM-07 Grove and Hollow](../../concept-art/places/LM-07-grove-and-hollow.png) · [ground cover](../../concept-art/environment/trees-and-ground-cover.png) | Reuse woodland trees, fern clusters and path-edge plants. BOT-027 is the broad fern catalogue entry. Confirm the actual export. Keep the fairy ring in the Hollow. |
| [CH-23 Clover](../../concept-art/characters/CH-23-clover.png) · [Volume II §6](../narrative/Volume-II-Wider-Community.md) | Fit the young naturalist’s springy stance, crouch, toe bounce and whole-body lean. Reuse hand controls. Bind notebook and magnifier separately. Use a sketching implement only with the matching grip. |
| [CH-25 Fern](../../concept-art/characters/CH-25-fern.png) | Reuse Fern’s observation pose when available. For the paired scene both actors must see the same irregular specimen. Keep it in place. |

[Serena approved all existing meshes and sculpts](../approvals.md). The [build plan](../build-plan.md) lists Clover’s motion references and reserves sculpting for a separate session. Check for a newer export before scheduling work. Show any newly made meshes to Serena before use.

## Pose checks before dressing the lot

1. Scrub the last walking stride, skid, crouch and rise on the actual slope. Check soles, knees, clothing and clear space behind the hips. Keep the roots visible above the near fronds from player height.
2. Test the page opening through the full sketch stroke. Check wrist contact and page corners against the torso and knees. Close and stow the notebook before switching to the magnifier. Check the rim against cheek and brow during the lean.
3. Test a question lean and toe bounce with Fern at B and the player at P. Keep heads and props separate. Use Clover’s live eye height for the camera. Reduced motion can hold a still pose with the same subtitle.
4. Reserve the raised-hand triumph for an eligible loose natural object. Never pick up wildlife. On interruption clear grip targets and restore one copy of each scene prop.

## First meeting · the notebook

On a daylight visit Clover pauses over a sketch. Let the player pass. On Talk, Clover looks up and leans forward. Allow dismissal after the greeting. Offer “What are you drawing?” only while sketching. Hold the page still for the last line so the joke works without a camera cut.

| Standalone page zero | Speaker | Subtitle | Mood |
|---|---|---|---|
| First Talk | clover | Hello! Have you found anything interesting today? | puzzled |
| Busy counting, defer greeting | clover | Wait. I'm counting. | greeting |
| No supported discovery | clover | I'm just having a look around. | greeting |
| Rest after walking | clover | My legs are tired. The rest of me isn't. | greeting |

| Drawing page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | clover | A detective. | greeting |
| 1 | clover | He's a beetle. He's supposed to be looking for a biscuit. | talk |
| 2 | clover | He's sitting on it. | reply |

Record the greeting on delivery and the completed story only after page 2. Preserve cooldowns and allow dismissed topics to recur. The beetle belongs to the story. Only a real discovery can update the Field Journal. Leave observation and guidance available without following Clover.

## Fern visits

Choose one host per visit. For a Grove visit, keep Clover here and route Fern from the Hollow via its spur, the loop and the Grove spur. Reserve A/B together only when both schedules, weather and story allow. Wait for both to settle with hands free. Use the following [Fern relationship exchange](../narrative/Volume-II-Wider-Community.md) only with a visible subject that genuinely has a piece missing. Otherwise retain independent observation.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | fern | An extraordinary little individual. | greeting |
| 1 | clover | What kind is it? | puzzled |
| 2 | fern | I'm particularly interested in its shape. | reply |
| 3 | clover | Oh! It's got a bit missing. | talk |
| 4 | fern | Yes! | pleased |
| 5 | clover | Why? | puzzled |
| 6 | fern | An excellent question. | reply |

Leave Clover time to look. Release both marks on departure or interruption. Suppress a second scene that visit. On a separate eligible daylight outing Clover can visit Fern at the Hollow and rest afterward. Keep the Grove prompt off while Clover is away.

## Implementation and acceptance

Follow byGardener, talkGardener and speaker in game/src/core/game.js. Offer below 1.9 m, act below 2.1 m and recheck below 2.4 m after walking. Revalidate activity and target on arrival. In game/src/app/main.js follow loadResident and gardenerAct for face timing. Switch createSpeech, playCall and closerFor per speaker. Use [feeling(text, page)](../../game/src/core/hearthspeech.js) and [revised voices](../hearthspeech-voice-pass.md), light and chime-soft for Clover, quiet with apologetic dips for Fern. Stop previous speech on advance or exit.

- [ ] Walk both directions, block P, interrupt a crouch and try simultaneous visits. Check daylight, dusk, rain, winter, absence and solo operation.
- [ ] Orbit and zoom from the join, P and both sides. Check eye line, notebook, visible targets and tool reach. Confirm no frond obscures an inspection prompt.
- [ ] Test subtitles at phone width, speaker switches, silent and reduced-motion play, free dismissal and no false journal credit.
- [ ] Save and reopen mid-sketch, after the punchline and during travel. Verify memory, current schedule, unique props, released marks and no duplicate actors.
- [ ] When testing resumes on iPhone, record model, iOS, build and matched baseline, solo and guest FPS. Capture dips entering foliage and switching speakers. Check voice on speaker and record in-game acceptance.
