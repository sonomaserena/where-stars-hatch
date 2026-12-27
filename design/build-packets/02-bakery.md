# 02 · Little Bakery and Mallow

After [Lanternwood](01-lanternwood.md), set out LM-06 and fit CH-22 before moving on to Workshop. [Serena’s approvals](../approvals.md) cover all existing meshes and sculpts, the revised voices and the placement plan. Reuse them. The trial dimensions and scene cuts below are implementation proposals.

## Art references and fit

LM-06 supplement r01: [Behind the half-door](../../concept-art/places/LM-06-supplement-r01.png) · [How it's put together](../../concept-art/places/LM-06-supplement-r01-page-2.png) · [A bakery day](../../concept-art/places/LM-06-supplement-r01-page-3.png)

Mallow CH-22 [turnaround](../../concept-art/characters/CH-22-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-22-expressions-r01.png) · Juniper CH-20 [turnaround](../../concept-art/characters/CH-20-identity-turnaround-r01.png) and [expressions](../../concept-art/characters/CH-20-expressions-r01.png) · [Juniper’s original sheet](../../concept-art/characters/CH-20-juniper.png)

Follow the [open-front design](../game-design.md). The player stays outside the half-door. Show the whole shallow alcove through the open upper half, with no Enter prompt or deeper interior. Keep the rounded cream and fieldstone body, golden knitted thatch, chimney, pink and cream awning, picture-only croissant sign and bench. Place the oven on the right under the chimney and the worktable at the back. Keep the neat pastries on the sill while Mallow offers the experimental tray over the half-door.

**Resolve scale before dressing.** The [LM-06 proportions](../../concept-art/engine/plans/LM-06-supplement-r01.md) start with a 1.7 m doll, a 5.1 × 3 m body, 1.2 m alcove and 1.2 m sill and lower door. With the front at z = −0.30, a rectangular rear corner reaches 4.17 m from centre, outside the 2.90 m build radius. The 3.60 × 1.80 trial only tests clearance. Compare a doll-scale mockup with the actual rounded silhouette. Test the door swing, oven access, work stroke, tray reach and Juniper’s basket under the awning. If they conflict, review the site envelope and repeat path and neighbour checks before changing placement. Preserve the proportions and all signature props.

All trial dimensions, reaches and sightlines need in-game verification. Defer phone benchmarks until [build-plan 8.8](../build-plan.md) resumes.

## Approach and work area

Use the [placement spec](../lot-resident-placement.md) and [world.js](../../game/src/core/world.js). All distances are metres.

- Read n = SITES.bakery.n, normalized from (0.5276, 0.6283, 0.5718). From the centre go through q = norm(0.2552417, 0.7027606, 0.6640627) to legs[0].points[26] on the cottage–dock leg. Follow both shorter great-circle arcs in reverse on arrival. Keep the bend. Total 7.23 m, about 7.15 s walking.
- Face the bend. Set f = norm(q − n·dot(q,n)), right = cross(n,f). Map local (x,z) to norm(15n + x·right + z·f) and sample groundRise at each foot. Clearing radius 3.80, cottage edge gap 3.67. Leave that gap open.
- Keep every permanent solid including eaves, sign and counter within x² + z² ≤ 2.90² and z ≤ −0.30. Threshold (0,−0.30). Try a 3.60 wide × 1.80 deep envelope centred at (0,−1.20). Rear corners reach 2.77, leaving 0.13 radial margin. Shrink the block if projections exceed it.
- Mallow A (−0.8,1), Juniper B (0.8,1), player P (0,2). Keep |x| ≤ 0.50 clear on approach. Face P solo and each other when paired. Recenter after idle motion of at most 0.25. Restrict inward sway if the carried silhouette crosses the lane.
- Face the counter toward A. The nearest legal counter edge is **1.30 m from A**, beyond the idle allowance. For kneading, place Mallow inside the alcove at the back worktable, offset from its front edge by measured comfortable reach. Fit both palms to the work surface with feet planted. Release the work pose and use A for outdoor conversation and the inside of the half-door for tray service. Keep collision and prompts on the moving actor.

## Sheets and reusable pieces

| Source | Inventory and handling |
|---|---|
| [LM-06 Little Bakery](../../concept-art/places/LM-06-little-bakery.png) | Fit the frontage, service window, sill, counter and oven-check sightline together. Check existing set pieces before making anything. Preserve the threshold and reserve space above the delivery side for the basket handle. |
| [CH-22 Mallow](../../concept-art/characters/CH-22-mallow.png) · [approved sculpt lineup](../../experiments/resident-sculpts/six-sculpts.jpg) | Use Mallow’s existing sculpt and shared hand controls. Keep the sheet’s bowl, table and window frame in the set, separate from the actor. Reuse available turn, glance, settle and reach poses. |
| [Volume II §7](../narrative/Volume-II-Wider-Community.md) | Tray and pastry for tasting, flour and dough for prep, spoon or rolling pin for matching actions, notes for recipe work, book for rest. Reuse orchard apples and a separate basket instance for Juniper. FOD-004, PRP-003 and PRP-005 are catalogue reservations. Check actual exports before binding. |

Record the source mesh for each prop used. Show any newly made mesh to Serena before inclusion. Keep scene food independent of player apples, gifts, feeding, purchases and Bloom Day.

### Fit checks before locking the frontage

1. Scrub window peek, flour dust, knead and oven check at the work position. Check eye line above sill, wrists through the full stroke, elbows against jambs and head under the frame. Adjust the work surface before stretching the rig.
2. From inside the half-door test the two-hand offer, averted eyes and peek as seen from P. Check tray corners against clothing and the player. Park the tray before the tiny bite and head tilt. Release hand targets on dismissal.
3. Walk Juniper from the bend to B with apples. Sweep the loaded basket through the turn and set-down under the eaves. Check raised handle against sign, sill and roof. Stage it on the outer side of B, with its entire swept width clear of P and the lane. If clearance fails, set down outside the overhang before turning. Never duplicate the orchard basket’s gameplay state.

## First meeting and voice wiring

Let the player pass freely. With a real scene pastry, Mallow takes a tiny bite, tilts their head and pauses. On Talk, finish the safe hand release and face the player. Use the ordinary welcome even if no pastry exists. Leave space for the player to end the conversation after one page.

| Trigger | Speaker | Subtitle | Mood |
|---|---|---|---|
| Optional passing bite | mallow | Oh. That's interesting. | greeting |
| Busy with hot work, defer meeting | mallow | Just a little longer. | greeting |
| First available Talk | mallow | Oh, hello. Lovely to see you. | greeting |
| Optional second page during a break | mallow | I thought I'd do absolutely nothing for a while. | talk |
| Later return after cooldown | mallow | Hello again. I've had a few ideas since we last spoke. | greeting |

Record the greeting only after delivery. If the player witnessed an experiment, later allow “What were you trying earlier?” During quiet reading, offer “What do you like reading?” Let Mallow answer “Adventure stories, mostly.” then “Especially the ones where something rather alarming happens.” Keep questions optional and remember only witnessed events per player.

### Juniper’s apple visit

Run solo until both actors and the route are live. Reserve A/B together when both schedules permit. Route Juniper from the orchard via the loop and bakery spur. Wait for the basket to be down and both actors free. Use one continuous page sequence.

| Page | Speaker | Subtitle | Mood |
|---|---|---|---|
| 0 | juniper | What are you making today? | puzzled |
| 1 | mallow | I'm trying something a little different. | talk |
| 2 | juniper | Oh, brilliant! What is it? | puzzled |
| 3 | mallow | I'm still deciding. | talk |
| 4 | juniper | Oh, even better! | pleased |

Mallow smiles. Release both marks on exit or interruption. Limit the exchange to once per visit. For reciprocal errands use orchard guest (1,−0.6) with Juniper home (−1,−0.6). Defer Nettle’s delivery until the gate is live.

In game/src/core/game.js follow byGardener, talkGardener and speaker. Offer Talk under 1.9 m, act directly under 2.1 m and recheck under 2.4 m after walking. Revalidate availability. Remove prompts while away. Use morning prep, afternoon tasting or rest, dusk cleanup or walks and rainy reading as eligible contexts.

In game/src/app/main.js follow loadResident and gardenerAct for face timing. Route createSpeech, playCall and closerFor to the current speaker and eye height. Use the [approved revised Mallow voice](../hearthspeech-voice-pass.md) and [feeling(text, page)](../../game/src/core/hearthspeech.js). Stop speech on advance or exit. Passing, busy and return lines each start at page zero.

## Acceptance record

- [ ] Walk the bend both ways with player and delivery traffic. Block P, interrupt prep and leave during the exchange. Verify safe recovery, accessible tools and a complete solo visit.
- [ ] Orbit and zoom from the bend, P and both sides. Check eyes, tray, roof, basket and subtitle clearance in rain, autumn and winter.
- [ ] On iPhone when testing resumes, record model, iOS, build and matched baseline, solo and guest FPS along the same route. Note worst dips at window approach and speaker changes. Check revised voices on speaker.
- [ ] Check silent and reduced-motion play, readable phone subtitles, speaker changes and free dismissal. Verify the reading topic works independently of baking.
- [ ] Save and reopen before greeting, after greeting and mid-delivery. Verify cooldowns, witnessed memory, one basket, released reservations and unchanged inventory and Bloom Day progression.
