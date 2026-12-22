# Where Stars Hatch: motion references 01
21 December 2026 · Lantern Workshop · Muse video studies supplied by Serena Sonoma

**Status:** The files are reference and never ship. Use them to animate approved characters. When Serena loves the look in one, that look becomes the target ([D-075](../decisions.md#d-075--the-art-leads-the-model-follows)); the felt axolotl below is the first. The original MP4s are stored here unchanged. These source files are outside the game and Studio deployment paths. Audio, reuse rights and runtime behavior were not evaluated.

## CH-21 Bramble — Listens to Wood
File: [bramble-listens-to-wood.mp4](bramble-listens-to-wood.mp4). Read with the approved CH-21 Identity Turnaround, r01.

Borrow: turn the scrap over between both hands, lift it to the ear, then pause with the eyes briefly closed. The deliberateness is the point. Give it a restrained little smile rather than the big grin near the end, and lower the wood naturally back to idle. Keep the game camera still. Preserve Bramble's approved cap, beard, plaid and apron.

## CH-21 Bramble — Listens to Wood, readable take
File: [bramble-listens-readable-01.mp4](bramble-listens-readable-01.mp4). Added December 22, 2026. Made by Pilcrow, Serena's Muse, to the [workshop's brief](../../research/animation-workshop.md): five seconds, 720 × 1280, still camera, whole body, plain cream, no dialogue. Image-to-video from the CH-21 sheet. Stored unchanged.

Borrow: the lift, the return to rest, and the apron settling just after the body. Don't copy the second hand at the ear, the slightly long legs or the orange pencil. The measured timing is in [Bramble's list of moving parts](../../assets/bramble/moving-parts.md#timing).

## CH-07 Axolotl Hatchling — Paddle, Turn, Settle
File: [axolotl-paddle.mp4](axolotl-paddle.mp4). Read with the approved CH-07 hatchling design; do not inherit Budling or Bloom wings.

Borrow: small paddles, a tail sweep that initiates the turn, gills that follow and settle, and ripples that fade after the body stops. Keep the established white zigzag stitching shown in the concept sheet; it was not introduced by Muse. Use the approved character art for gill contour and material. The clip is a motion reference, not a redesign. Treat the pink palette as this example, not a change to game variations. Recreate the water response separately from the character animation.

## CH-07 Axolotl Hatchling — Head turn, readable take
File: [axolotl-turn-readable-01.mp4](axolotl-turn-readable-01.mp4). Added December 22, 2026. Made by Pilcrow, Serena's Muse, to the [workshop's brief](../../research/animation-workshop.md): five seconds, 720 × 1280, still camera, whole body, plain cream, no dialogue. Image-to-video from the CH-07 hatchling turnaround. Stored unchanged.

Read frame by frame, times approximate:

| Time | What happens |
|---|---|
| 0.5–0.95 s | The head turns to the other side. The eyes close as it starts and open before it arrives |
| 1.0–1.45 s | The head has stopped. The near frills swing on forward, past their place, and hang there |
| 1.1–1.25 s | The tail moves in behind the body, after the head has stopped |
| About 1.6 s | The frills are back in place |
| 2.5–3.0 s | The head turns back with another blink. The frills barely swing |
| 3.6–4.5 s | The tail lifts and settles, with a third blink |

Borrow: the blink during each turn, and the tail moving after the head. Both are built for every family, and accepted on Serena's phone (December 22, 2026, [D-072](../decisions.md#d-072--hatchlings-blink-as-they-look-round-and-their-tails-follow-late)): `TURN_BLINK` and `TAIL_TRAIL` in `game/src/core/creatures.js`. In the clip only the head turns. In the game the whole body does, so the tail trails the body and comes into line about half a second after it stops.

Don't copy the frill timing. The two turns disagree: a big forward swing on the first, almost none on the second. During the turns the frills don't visibly trail, though the brief asked for it. The same turn put through the game's `makeTrail()` trails during the turn, carries the tips about 17° past their place and settles about a second after the head stops. That motion was accepted on Serena's phone ([D-070](../decisions.md#d-070--the-axolotls-frills-trail-its-turns-the-animation-workshops-first-pilot-step-accepted)) and stays as it is.

## CH-07 Axolotl Hatchling — Turn, filmed from the game
File: [axolotl-turn-in-game-02.mp4](axolotl-turn-in-game-02.mp4). Made by Claude Code, December 22, 2026, for the workshop's dress rehearsal. This is our own motion going out to Pilcrow, not a Muse clip. Five seconds, 30 frames a second, 720 × 1280, silent, still camera, plain cream. It replaces a first take with the same motion, filmed before the glazed shine on the coats was fixed (`81ae3df`).

It shows the game's own hatchling model, felt, eyes and motion code, turning at 2.5 radians a second, the speed it uses to look round at you. The cream backdrop, the lighting and the soft shadow under it were set up for the film. The game's random blinks are left out, so both blinks belong to the turns.

| Time | What happens |
|---|---|
| 0.5–1.0 s | The whole body turns to the other side |
| 0.7–0.9 s | It blinks |
| About 1.5 s | The frills and tail have settled |
| 3.55–4.05 s | It turns back |
| 3.75–3.95 s | It blinks again |
| About 4.5 s | The frills and tail have settled |

## CH-07 Axolotl Hatchling — The same turn in felt, by Muse
File: [axolotl-felt-dress-rehearsal.mp4](axolotl-felt-dress-rehearsal.mp4). Made by Pilcrow, Serena's Muse, December 22, 2026, from the clip above, with the CH-07 sheet for the look. Five seconds, 24 frames a second, 720 × 1280. One take, inside the subscription. Stored unchanged. **Serena loves this look, and it is what the axolotl Hatchling is being rebuilt to reach** ([D-075](../decisions.md#d-075--the-art-leads-the-model-follows)). The file itself is reference and doesn't ship.

Compared frame by frame with our clip:

- **Kept:** both turns start and stop within about one frame (0.04 s) of ours. Both blinks fall inside their turns. The camera holds still.
- **Not confirmed:** how closely the frills' swing and settling match. Pilcrow reports that they survived. The swing is small in both clips, and the outlines don't show it clearly.
- **Different from our model, and right:** (the approved CH-07 sheet has the ruffles, trim, peachy pink and brown eyes too) frills larger and more ruffled, with pale wavy trim; softer, peachier pink; brown eyes; mauve cheeks; and the figure slightly wider in the frame. Partway into the first blink, the half-closed eyes look briefly cross.

Our clip was filmed before the eyes were set against the cheeks (`81ea93b`), so its bulging eyes are out of date.

## CH-06 Bunny Hatchling — Motion study
File: [bunny-hatchling-motion-reference.mp4](bunny-hatchling-motion-reference.mp4). Made by Pilcrow, Serena's Muse, December 22, 2026, from the approved CH-06 turnaround and expression sheets. Thirty seconds, 24 frames a second, 720 × 1280, still camera, plain white. Stored unchanged. Serena says the clip is good. Claude Code read it from stills twice a second, with the first hop, the landing of the second and the turn read closer. Times are approximate.

| Time | What happens |
|---|---|
| 0–2 s | Rest |
| 2–7.5 s | Three hops, facing right |
| 7.8–9.3 s | Two quick hops bring it round to face left. The back shows for about a third of a second |
| 9.5–11.5 s | Curious: head tilted, one ear folded |
| 12–13 s | Happy |
| 13.5–15 s | Sleepy, both ears down |
| 15.5–17 s | Startled |
| 17.5–18.5 s | Content, paws tucked to the chest |
| 19–21.5 s | One ear folds, then the other |
| 22.5–27 s | Nap, waking at the end |
| 27.5–30 s | Shakes out and returns to rest |

Borrow: the ears on landing. They trail behind in the air. When the front paws touch down they swing forward over the face, furthest about a quarter second later, and stand up again about half a second after touchdown. The first two hops both do this, so the timing can be trusted. Borrow the sleepy ears and the one-ear fold too.

It starts and ends in the same pose, at the same angle and nearly the same size, about 25 pixels further right. The ear patterns aren't a guide to anything; the charts set those (see below).

## CH-28 Bunny Budling — Motion study
File: [bunny-budling-motion-reference.mp4](bunny-budling-motion-reference.mp4). Made by Pilcrow the same day, in the same format, from the approved CH-28 turnaround and the corrected expression sheets. Stored unchanged. Serena says the clip is good. Read the same way, with the first hop, the turn and the startled and content faces read closer.

Borrow: the heavy ears. They stream back in the hop, float up as the body comes down, and drop to the cheeks about a quarter second after the front paws land. Borrow the way each ear lifts and bends on its own (19.5–21.5 s), and the flat-out nap with an ear over the paws (23.5–27.5 s).

The wing buds hold up. They sit at the shoulders in every still, and never close across the chest like a collar.

Don't copy:

- **The face after about 15 seconds.** The startled face gains eyelashes, eyebrows and whites around the eyes. The sheet has plain dark ovals. They return for the ear folds (19–22 s), then the lashes come back in the nap and stay to the end. Take every expression from the sheet.
- **The ending.** It starts on all fours at three-quarters and ends sitting upright, feet forward, nearly facing us, with half-closed eyes. It can't loop.

## Both bunnies — the markings change sides
In the first hop of each clip, the near ear's scallops turn into teardrops. The Budling's near bud turns from lavender to peach at the same moment, about 2.7 seconds in.

The cause is in the approved turnarounds. On both sheets, the front view puts the teardrops on the bunny's own left ear. The three-quarter and side views face right, so they show its right side, yet they draw the left ear's teardrops there. CH-28 does the same with the peach bud. Muse followed one view and then the other.

**The patterns belong to the couple, not to the bunny.** For every companion, the charts choose the ear or frill pattern, the wing-bud colours, the Moon marks and the tail, as [`traits.js`](../../game/src/core/traits.js) and [the CH-28 plan](../../concept-art/engine/plans/CH-28-turnaround-r01.md) set out. The sheets only show one invented pair: a fire Venus's teardrops on the first person's side, the creature's left, and an air Venus's scallops on the second person's side, its right. Don't model any of these patterns or colours as fixed.

What stays fixed is whose side is whose. The game already keeps the first person's pattern on the left and the second person's on the right, so the swap in the clips changes nothing we take from them. Use the clips for movement and the charts for markings.

## First implementation check
Prototype one small loop, starting with Bramble's lift and listening pause. Compare silhouette and timing at normal game zoom and on a phone before calling it ready. No new game assets were created by this handoff.

[The Animation Workshop](../../research/animation-workshop.md) makes this a standing step (adopted, D-071).
