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

## CH-07 Axolotl Hatchling — Motion study, four takes
Files: [the study](CH-07-axolotl-hatchling-motion-study-r01.mp4) (30 s), [the turnaround](CH-07-axolotl-hatchling-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-07-axolotl-hatchling-motion-study-face-r01.mp4) (15 s) and [the loops](CH-07-axolotl-hatchling-motion-study-loop-r01.mp4) (20 s). Made by Pilcrow, Serena's Muse, December 22, 2026, from the approved CH-07 turnaround and expression sheets. 24 frames a second, still camera, cream backdrop. Stored unchanged. Serena approved sending them and caught the frill going wrong in the loops. Claude Code read all four from stills twice a second, with the frills, hops, yawn, wiggle, naps and faces closer. Times are approximate.

**These are for her expressions and movement only.** Her felt model is finished and accepted ([D-077](../decisions.md#d-077--the-felt-axolotl-joins-the-game)). Where a clip draws her differently, change nothing on the model.

**Don't copy:**

- **The frill in the nap loop, 18.4–19.5 s.** This is the one Serena caught. The top frill on the viewer's right curls into a knob, opens into a ragged claw with loose threads, then turns back into a frill. It ends standing up, so the nap doesn't loop either. Only 17.9–18.3 seconds is safe.
- **The frills in the breathing loop.** After each blink, at about 1–1.4 and 3–3.3 seconds, all six flick forward. The near three bunch up and their stitching smears. It's far too big for breathing. The gentle ripple she has in the game is better.
- **The way into the nap, 16.6–17.8 s of the loops.** She lands in a belly flop, her tail leaves the picture, and it comes back as a lump.
- **"One frill at a time."** Neither take manages it. In the study, all three near frills fold together at 12.2–12.6 and 13.4–14 seconds. In the face take, a folding frill brings its neighbour along. Single frills do lift alone, at 11.6–11.8 seconds in the study and 13.3–13.5 in the face take. Use those lifts and work out the folds on the rig.
- **The frills in the study's yawn, 20.8–22.4 s.** The far ones vanish behind her head and the near ones are cut off by the picture's edge. The sheet's stretch shows all six. Her raised paws also cross the lower frills, so check that they clear on the rig.
- **The tail in the face take.** It swaps sides behind her body, once in about a sixth of a second (11–11.2 s).
- **The study's sleepy face and nap.** With her lids half down at 9 seconds she looks cross. In the nap at 25.5–27.8 seconds her face is pressed down and frowning. The sheet's sleepy face has closed, curved eyes and a little smile.

**Borrow:**

- **The frills in the hop.** They press down as she rises, fly up as she falls and settle as she lands. The tail does the same. It holds for the hops in the study (2–4 and 23.5–25.2 s) and the loops, so the timing can be trusted. She is off the ground for about a third of a second, and hops about every 0.6 seconds. `feltPose()` in `game/src/core/felt.js` has a waddle but no hop.
- **The burst of delight**, 7.5–8 s in the study. The frills tuck in for an instant, then spring wide as her mouth opens.
- **The startle**, 10 s in the study. The frills fly up and the tail lifts with them.
- **The happy wiggle**, 8.8–12 s in the loops. She rocks from side to side, about 1.4 seconds for there and back, lifting the paw on the light side. The game's wiggle is about three times faster. Pilcrow calls the tail a counter-sway, but it shows on the side she leans to and is hidden the rest of the time, so don't rely on it.
- **The splash hop**, 13.8–16.5 s in the loops, arms flung wide. There is no water in the clip; the sheet has it.

**Which take to use for each face on the sheet:**

| Face | Where |
|---|---|
| Happy | Study, 15.5–16.8 s |
| Delighted | Face, 3.2–4.7 s |
| Curious | Face, 2–2.8 s |
| Surprised | Study, 10–10.3 s, or face, 10–11 s |
| Pouty | Face, 7–7.8 s. All six frills hang down clearly |
| Bashful | Two halves: the smile from the face take (5–6.3 s), the lowered frills from the study (18–18.8 s). The study's own mouth makes her look worried |
| Affectionate | Close to it: face, 11.7–13.8 s |
| Sleepy | The loops, 17.9–18.3 s |
| Yawn | Face, 8.3–9.8 s, for the mouth and frills. Study, 19.2–20.6 s, for the paws. The mouth opens wider than any on the sheet |
| Mischievous, Determined, Confused, Proud | Not filmed. Work from the sheet. The wink and the brows are only there |

The stitching on the frills changes between scallops and waves, and the study ends facing the other way. Neither matters: the charts set the stitching, and the study isn't a loop. No retake is needed.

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

## CH-05 Bear Hatchling — Motion study, four takes
Files: [the study](CH-05-bear-hatchling-motion-study-r01.mp4) (30 s), [the turnaround](CH-05-bear-hatchling-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-05-bear-hatchling-motion-study-face-r01.mp4) (15 s) and [the loops](CH-05-bear-hatchling-motion-study-loop-r01.mp4) (15 s). Made by Pilcrow, Serena's Muse, December 22, 2026, from the approved CH-05 turnaround and expression sheets. 24 frames a second, still camera, cream backdrop. Stored unchanged. Pilcrow reports that Serena reviewed the set, had the study retaken because an ear had grown long like a bunny's, and approved sending it. Claude Code read all four from stills twice a second, with the hops, ears, nap and faces closer. Times are approximate.

The study:

| Time | What happens |
|---|---|
| 0–2.3 s | Rest |
| 2.5–9.5 s | Three hops, nearly on the spot. The first two land sitting, the third on all fours |
| 10.5–13 s | Turns to the other three-quarter view and sits |
| 16–17 s | Curious |
| 17.5–18.5 s | Happy |
| 19.5–20.3 s | Sleepy |
| 20.5–21.5 s | Startled |
| 22.5–23.2 s | Content |
| 23.5–25.7 s | Lifts one paw, then the other |
| 26–27.8 s | Nap, flat on its belly with its cheek on its paws |
| 28–30 s | Wakes, shakes out and sits |

**Borrow:**

- **The hop.** A slow crouch, a little over half a second in the air, then a soft sink and a blink on landing. All three hops agree, so the timing can be trusted.
- **The steady ears.** In the hops they tip a little and come straight back. That suits [the approved plan](../../concept-art/engine/plans/CH-05-hatchling-expressions-r01.md): "its ears stay round and barely move."
- **The whole turnaround.** It shows both sides, the back seam and the pom-pom, and ends where it began. It also keeps the leaf on the bear's right ear all the way round. The sheet's three-quarter and side views put the scallops there.
- **The face take**, for blinks and mouth shapes. It starts and ends on the same face.
- **0–9.2 s of the loops.** Breathing and a hop on all fours, back to nearly the same picture. Use it for the body, not the ears.

**Don't copy:**

- **The nap loop's ears.** At about 12 seconds both ears fold over and go long, like a puppy's, and stay that way to the end. The part that repeats most cleanly (12.5–14.25 s) has them. The ears also flop on take-off and landing at 5.9 and 7.2 seconds. The sheet's sleeping bear keeps its ears round and up.
- **The study's ears from 20.5 to about 27.8 seconds.** During one blink they shrink and the scallops vanish. Both are back when it wakes. Take ear size from the turnaround.
- **Eyelashes and eye whites.** The nap loop has lashes. The startled face has whites in the study and the face take, and small lashes in the study. The sheets have neither.
- **The study's nap framing and ending.** One ear leaves the picture from 26 to 29 seconds. It ends facing the opposite way from its opening, so it can't loop.

Not seen in the stills: the tail or an ear moving on its own. The contact sheet, proportions, prompt, settings and allowance the template asks for weren't in Pilcrow's report. No retake is needed; the sheets and the plan answer everything the clips get wrong.

**The takes show two versions of the bear, because the sheets do.** The turnaround and loops follow the turnaround sheet: a small heart-shaped belly patch, cream stitching and no eyebrows. The study and face follow the expression sheets: a long belly panel with a rust-coloured seam, and small stitched eyebrows. The leaf also changes from a cream sprig to green felt, but that belongs to the charts. For the build, take the body from the turnaround sheet, which is the ledger's target, and the eyebrows from the expression sheets, because the faces need them. Show Serena that choice at the first look.

## CH-04 Fox Hatchling — Motion study, four takes
Files: [the study](CH-04-fox-hatchling-motion-study-r01.mp4) (30 s), [the turnaround](CH-04-fox-hatchling-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-04-fox-hatchling-motion-study-face-r01.mp4) (15 s) and [the loops](CH-04-fox-hatchling-motion-study-loop-r01.mp4) (15 s). Made by Pilcrow, Serena's Muse, December 22, 2026, from the approved CH-04 turnaround r01 and expression sheets r02. 24 frames a second, still camera, cream backdrop. Stored unchanged. Pilcrow reports that Serena reviewed each take and approved sending the set. Claude Code read all four from stills twice a second, with the hops, turn, tail, nap and faces closer. Times are approximate.

The study:

| Time | What happens |
|---|---|
| 0–3 s | Rest, tail wrapped round to the front |
| 3.2–8.6 s | Three hops, nearly on the spot |
| 9.4–11.5 s | Two small hops bring it round to the other three-quarter view, and the tail wraps again |
| 12.5–13.5 s | Curious |
| 14–15 s | Happy |
| 16 s | Sleepy |
| 17–17.5 s | Startled |
| 18–19 s | Content |
| 19.5–21.3 s | One paw lifts and the ear on that side folds |
| 21.5–22 s | The tail sweeps from one side to the other |
| 22.5–27 s | Nap, curled up with the tail round the front |
| 27.5–30 s | Wakes, jumps up and sits |

**Borrow:**

- **The tail in the hop. This is the best thing here.** It hangs down behind as the body rises, streams out level as the body drops, and flicks upright just as the paws land. It sinks back over about half a second. All three hops do it, so the timing can be trusted. The hop spends a little under half a second in the air, with a blink before and another on landing.
- **The tail in the turn.** The body goes round first. The tail streams out behind, flicks up on landing, then wraps to the front.
- **The study's nap**, with the tail drawn round like a blanket, as on the sheet.
- **The one-ear fold** at 19.5–22 seconds.
- **0–4 s of the loops** for breathing. It repeats cleanly. The whole stretch from 0 to 9.3 seconds, with three hops, also comes back to nearly the same picture.

**Don't copy:**

- **The turnaround's tail.** From about 2 to 2.5 seconds there are two: one in front and one behind. After that it keeps changing place. From the back it lies low, where the sheet has it standing up the back. Use this take for the head, ears, body and back seam, and the sheet for the tail.
- **The nap loop's ears.** Both fold flat from about 11 to 13 seconds as it lies down. Then they stand up again with leaves embroidered in them. The nap doesn't close cleanly either; use the study's.
- **The sleepy face.** With the lids half down it looks cross. The sheet has closed, curved eyes and both ears drooping right down, which no take shows.
- **The study's content face**, which is half-lidded and sly. The face take has it right, with the eyes closed in happy arcs.
- **Small extras.** The turnaround has little brown eyebrows its sheet doesn't, and the startled face has eye whites.
- **The study's ending.** It faces the opposite way from its opening, so it can't loop.

The ear patterns are on opposite sides in the loops and the other takes. The charts set those, so it doesn't matter. The contact sheet, proportions, prompt, settings and allowance weren't in Pilcrow's report. No retake is needed.

**The two fox sheets disagree, and the clips follow the turnaround.** The turnaround has cocoa paws, a small felt bib, stitched seams and thick ear rims. The expression sheets were drawn from the old game model: cream toes, a cream belly and no bib. For the build, take the body from the turnaround, which is the ledger's target, and only the faces and ear positions from the expression sheets.

## CH-34 Fox Budling — Motion study, six takes
Files: [the study](CH-34-fox-budling-motion-study-r01.mp4) (30 s, 1280 × 720), [the turnaround](CH-34-fox-budling-motion-study-turnaround-r01.mp4) (12 s), [the face](CH-34-fox-budling-motion-study-face-r01.mp4) (15 s), and three loops of 6 s each: [breathing](CH-34-fox-budling-motion-study-loop-breathing-r01.mp4), [hop](CH-34-fox-budling-motion-study-loop-trot-r01.mp4) and [nap](CH-34-fox-budling-motion-study-loop-nap-r01.mp4). Made by Serena in Google Flow, December 27, 2026, and handed over by Pilcrow, who reports they were made from the approved CH-34 turnaround r01 and expressions r02. 24 frames a second; every take but the study is 640 × 360. Stored unchanged. Claude Code read all six from stills two to six times a second (the study's quiet stretches once a second). Times are approximate.

**Nothing here stops the build, and no retake is needed.** Three things would send it wrong if copied:

1. **The turnaround grows a second tail.** It slides out from behind the first at about 4 seconds, and both stay in view until about 11: all of the back view and the whole second side. Extra wing buds appear from about 4 to 5.5 seconds too. Trust this take only for its first 3.9 seconds, and for the head, ears and body after that. The fox has one tail and two buds. Take the tail's root, its back view and the buds' places from the [sheet](../../concept-art/companions/CH-34-turnaround-r01.png).
2. **The study is two takes joined, and the fox changes at the join.** The picture cross-fades at about 14.7–15 seconds. Afterwards the fox is smaller, slimmer and paler, its round eyes have irises and lashes, it has eyebrows, and its shoulders show more than two buds. Use everything after 15 seconds for movement only. Never match its size, colour, eyes or buds.
3. **The body stretches in the air.** In the study's hops and the hop loop, the short round body goes long and level at the top of each leap. Keep the model's own proportions and get the reach from the legs and a small lean. Don't lengthen the spine to match.

The study:

| Time | What happens |
|---|---|
| 0–2 s | Rest, facing us, tail curled up at its side |
| 2.2–6.5 s | Turns to three-quarter and makes three leaps, nearly on the spot |
| 6.5–8 s | Sits, and the tail sinks to the floor |
| 8.5–11 s | Turns round through the back view to the other three-quarter, with one tail throughout |
| 11–14.7 s | Holds still |
| 14.7–15 s | The join |
| 15.2–16.3 s | One ear folds, then the other from 16.5 to 18.5 s |
| 17.5–18.5 s | Sleepy, while the tail passes behind to the other side |
| 18.8–20 s | Startled, ears out to the sides |
| 21.5–24.7 s | Eyes closed, content, tail wrapped to the front |
| 25–27 s | Tips over, curls up and naps, for only about a second |
| 27–30 s | Wakes, shakes its head and sits |

**Borrow:**

- **The tail in the hop.** It trails low as the body rises, levels out as the body comes down, stands up just after the front paws land, then sinks. All three leaps in the study do it, and so do all three in the hop loop, so the timing can be trusted. The fox Hatchling's tail does the same, so it can stay a family habit.
- **The hop loop from about 2.25 to 3.25 seconds**, for one full leap, landing to landing.
- **The breathing loop.** It ends almost exactly where it starts. It also has a head tilt and a happy play bow with the tail thrown up (3–4.5 s). For breathing alone, use the first half second or so and the last second.
- **The play bow** itself, which is close to the sheet's Playful pounce.
- **The nap loop**, for the closed eyes and the tail tip lifting and settling. It closes cleanly.
- **The face take** for curious, delighted, sleepy, startled and content.
- **The ear folds** in the study, for where each ear bends.

**Don't copy:**

- **The hop loop as a whole.** It starts with the tail curled up and ends with it lying low, so the tail would jump at the repeat.
- **The nap loop's pose.** The head stays propped up, and there are too many buds on the near shoulder. The sheet's fox lays its cheek down on its paws and tail.
- **The bashful face** (10–11.5 s of the face take). It has heavy lids and lashes, and no paw at the mouth. Use the sheet.

**Not in any take:** the opened-out buds in the sheet's Bud flutter, or the affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the expression sheet. The ears leave the top of the picture at the height of the study's leaps and in the face take's head tilt, so read ear movement from the hop loop.

The ear patterns and bud colours change sides between moments. The charts set those, so it doesn't matter.

**For the fox Bloom (CH-35), next:** the turnaround is the take to watch. Ask for exactly one tail in every frame and check it from the side view onward, then count the wings the same way. Four wings give the clip more to duplicate than two buds did. If the long study has to be extended, compare the eyes and size on either side of each join. Leave more room above the ears for the leaps.

## CH-30 Bear Budling — Motion clips, four takes
Files: [getting up and walking](CH-30-bear-budling-01-getting-up-and-walking-r01.mp4), [practising with its buds](CH-30-bear-budling-02-practising-with-its-buds-r01.mp4), [faces](CH-30-bear-budling-03-faces-r01.mp4) and [stretch, yawn, sleep](CH-30-bear-budling-04-stretch-yawn-sleep-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-30-bear-budling.md), and named in Drive by Pilcrow. Stored unchanged, under their Drive names. Claude Code read all four from stills three times a second, and the walk, buds, head turn, bashful face and lying down from four to twelve times a second, against the [turnaround](../../concept-art/companions/CH-30-turnaround-r01.png) and [expressions](../../concept-art/companions/CH-30-expressions-r01.png) r01. The sound wasn't checked. Times are approximate.

**All four are usable, and no retake is needed.** In every still there are two ears, one tail and never more than two buds. The ears stay round, the eyes stay solid, and the bear stays in the picture. These are the steadiest companion clips so far. Four things would send the build wrong if copied:

1. **Claws.** Small dark claws show on the paws in the walk and the yawn, and dark toe lines in the other front-paw poses. The sheets have none. Its front paws end in soft, rounded toes.
2. **The bear grows as it lies down.** Asleep, its face is about a fifth bigger than when it sat. Use the pose and the timing. Take the size from the model.
3. **The head turns too far.** In the buds clip it goes to a full side view while the body still faces away, and it looks past the buds, not at them. The sheet's Buds parting turns the body a little too, and the bear really looks. Follow the sheet.
4. **A brown cord joins the two buds** in that same clip. It's a faint crease in the sheet. Leave it out.

| Clip | Time | What happens |
|---|---|---|
| Walk | 0–0.9 s | Sits and breathes |
| | 0.9–2.3 s | Leans, front paws down, hips up by about 1.7 s, and the head comes up last |
| | 2.5–6.5 s | Walks |
| | 6.5–7.4 s | Stops, with the near front paw still resting on its toes |
| | 7.4–8.4 s | Sits back down, then blinks and stays still |
| Buds | 1.4–2.7 s | The buds lift and sink |
| | 3–6.5 s | They lift higher, ease to halfway and hold |
| | 5.4–6 s | The head turns, with a blink on the way |
| | 6.6–7.7 s | The buds lift highest of all, then drop |
| | 8.2–8.7 s | The head turns back, with another blink |
| | 8.6–10 s | The tail wags, and is still going at the end |
| Faces | 0.9–2.5 s | Curious |
| | 2.5–3.8 s | Delighted |
| | 4–5 s | Startled, then a blink |
| | 5.5–6.9 s | Bashful |
| | 7.1–8.4 s | Calm |
| | 8.5–10 s | Delighted again, which nobody asked for |
| Sleep | 0.3–2.5 s | Paws pass the face, reach up, and a huge yawn |
| | 2.6–3.3 s | Paws down, heavy eyes |
| | 3.3–4.6 s | Turns a little to one side, front paws down, then tummy, then cheek. The eyes close last |
| | 5–10 s | Asleep |

**Borrow:**

- **The walk.** One full stride takes about a second and a half, and the pattern repeats, so the timing can be trusted. The back paw lifts first, and the front paw on the same side follows just after. Then the other side goes. That gives the bear its slow roll. It walks on the spot, so its feet slide back under it. That makes it easy to loop, but the game has to move the bear forward to match its feet.
- **Getting up and sitting down.** Weight goes onto the front paws first, then the hips rise, and the head is last.
- **The buds' hinge.** They swing from their inner ends and only the outer tips rise. They do it three times the same way, and they stay closed.
- **The tail's wag**, quick and small, side to side.
- **A blink in the middle of each head turn**, as the hatchlings already do (D-072).
- **Delighted and startled**, which match the sheet closely, and how each one arrives and leaves.
- **The yawn**, which is the sheet's Sleepy stretch in motion, and the whole way down to sleep.
- **The sleeping pose:** cheek on its paws, facing us, one back leg stretched out behind. The sheets don't draw one.

**Don't copy:**

- **The bashful face.** It smiles, with its paw beside its cheek. The sheet's bear has lowered lids, a small worried mouth and a paw near its chin.
- **Curious**, for the mouth. The sheet gives it a small open one. The head tilt is good.
- **The half-closed eyes** at 2.6–4.3 s of the sleep clip. They have heavy lids and pale glints beneath. The sheet's Sleepy is two simple closed curves.
- **The sleeping breath.** The back moves by only a pixel or two, about once every three and a half seconds. Keep the slow pace and make the rise big enough to see on a phone. The ear twitch we asked for can't be made out.

**Not in any take:** the Broad paw pat, carrying the basket, or the affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the sheets. The bear faces right in the walk with the lavender bud nearest us. That comes from the sheet's own side view, which disagrees with its front and back. The charts set the colours, so it doesn't matter.

The bear Budling has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-32 Axolotl Budling — Motion clips, five takes
Files: [walking](CH-32-axolotl-budling-01-walking-r01.mp4), [paddling](CH-32-axolotl-budling-02-paddling-r01.mp4), [practising with its buds](CH-32-axolotl-budling-03-practising-with-its-buds-r01.mp4), [faces](CH-32-axolotl-budling-04-faces-r01.mp4) and [settling to sleep](CH-32-axolotl-budling-05-settling-to-sleep-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made by Serena in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-32-axolotl-budling.md) and their corrected pictures. Stored unchanged, under their Drive names. Claude Code read all five from stills three times a second, and the main actions six to eight times a second, against those pictures and the [expressions](../../concept-art/companions/CH-32-expressions-r01.png) r01. The sound wasn't checked. Times are approximate.

**Serena is finished with this set, so don't ask for retakes.** The body is right at last. In every still it has three frills on each side (three in all from the side), one tail growing from the rump, rounded paws and no claws. Everything below that went wrong can be put right in the build. Five things would send it wrong if copied:

1. **Startled has white eyes** with tiny pupils, 5.1–6.1 s of the faces clip. The sheet keeps its solid dark eyes and a very small round mouth. Take the little hop, and nothing from the face.
2. **The bud in the paddling clip is a different bud.** It sits halfway down the back like an open water lily, with its crescent perched on top. Ignore it. The buds stay closed, just behind the neck, with the crescent stitched on the side.
3. **The buds grow green stems** when they lift in the buds clip, and their tips open far enough to show a dark inside. Keep the lift small. The buds loosen at the tips, stay closed and have no stems.
4. **The tail blanket comes away from the body.** At 2.7–3.4 s of the sleep clip the tail folds into a separate-looking cone, and it covers only one front paw. Keep the idea and build it from the real tail, still joined at the rump, across both paws.
5. **The felt looks cracked** close up, like dry earth. Take the surface from the sheet.

| Clip | Time | What happens |
|---|---|---|
| Walk | 0.6–1 s | A blink as it pushes up onto its feet |
| | 1.3–6.2 s | Walks on the spot, the tail held off the floor |
| | 6.3–7 s | Dips its head, blinks and sits. The tail is still up |
| | 7–7.4 s | The head comes up and the tail settles last. Then it's still |
| Paddle | 0.6–3.9 s | Paddles |
| | 4–5.3 s | Glides, front paws stretched ahead and back paws trailing |
| | 5.7–6.3 s | The eyes close, then curve into two happy arcs |
| | 6.3–10 s | Floats, smiling |
| Buds | 1.1–1.4 s | The buds pop up and drop back |
| | 1.6–2 s | A much smaller flutter |
| | 2.2–6.2 s | They lift, hold, then drop back quickly |
| | 4.2–4.4 s | All six frills fold in |
| | 4.5–4.9 s | They spring out wide, and have relaxed by about 6 s |
| | 7.1–8.7 s | The tail swings to one side and back, and the hips go with it |
| Faces | 1–2.4 s | Curious, with a blink going in and another coming back |
| | 3–4.2 s | Delighted, up on its back legs |
| | 5–6.2 s | Startled |
| | 7–8.4 s | Sleepy |
| | 8.5–10 s | Calm |
| Sleep | 0.3 s | A slow blink |
| | 0.9–1.7 s | Front paws lift, reach forward and land. The tummy goes down |
| | 1.9–3.4 s | Heavy eyes, while the tail swings round to the front |
| | 3.5–10 s | Asleep |

**Borrow:**

- **The frills' flare** in the buds clip, the best thing in the set. They fold in first, spring out past their resting place, then relax. It can serve for any big feeling.
- **The end of the walk.** Head down, body down, head up, and the tail lands last.
- **The paddle.** Each front paw reaches forward, sweeps down and back, and starts again after about a second and a half. The two front paws take turns. Then the long glide with its front paws stretched out.
- **The happy float**, for whenever it's in the pond.
- **Delighted.** It bounces up off its front paws, then drops back. The closed, curved eyes match the sheet.
- **Sleepy.** The head tips a little to one side and sinks, and the top frills droop with it.
- **Lying down.** Front paws reach out first, then the tummy.
- **The sleeping breath.** About one every three seconds, with the head and frills rising and sinking just enough to see. It can loop.
- **The tail as a blanket.** It belongs to this animal alone.

**Don't copy:**

- **The order of its feet in the walk.** The front and back paws drift out of step with each other. The [bear's walk](#ch-30-bear-budling--motion-clips-four-takes) has a pattern that can be trusted. Use that, with shorter steps and a waddle, which can't be seen from the side here.
- **The stiff tail** in the walk and the paddle. It hardly moves. It should sway a little later than the body, and sweep from side to side in water. The hatchling's [paddle](axolotl-paddle.mp4) shows that better.
- **How high it floats.** Its whole back and half its tummy are dry. The hatchling sits lower in the water.
- **Curious**, for the eyes. They show white at the edge as it looks sideways. The sheet's tilt is bigger, with solid eyes.
- **Delighted's mouth**, which is wide and nearly black. The sheet's is small and round, with a coral tongue.
- **The half-closed eyes** at 1.9–3.4 s of the sleep clip. They look cross. The sheet's Sleepy is two simple closed curves.

**Not in any take:** the Splash hop, the Happy wiggle, the arms-up Sleepy stretch, or the happy, affectionate, mischievous, determined, bashful, confused, proud and pouty faces. Take those from the expression sheet, but not its number of frills. It draws four on each side.

The axolotl Budling has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-33 Axolotl Bloom — Motion clips, six takes
Files: [walking](CH-33-axolotl-bloom-01-walking-r01.mp4), [wings from behind](CH-33-axolotl-bloom-02-wings-from-behind-r01.mp4), [drifting in place](CH-33-axolotl-bloom-03-drifting-in-place-r01.mp4), [up and down again](CH-33-axolotl-bloom-04-up-and-down-again-r01.mp4), [faces](CH-33-axolotl-bloom-05-faces-r01.mp4) and [asleep under its wings](CH-33-axolotl-bloom-06-asleep-under-its-wings-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made by Serena in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-33-axolotl-bloom.md) and their corrected pictures. Stored unchanged, under their Drive names. Claude Code read all six from stills three times a second, and the walk, wings, drift, lift-off and falling asleep six to eight times a second, against those pictures and the [expressions](../../concept-art/companions/CH-33-expressions-r01.png) r01. The sound wasn't checked. Times are approximate.

**Serena is finished with this set, so don't ask for retakes.** The frills stay three on each side, the two wings stay two and separate, there is one tail, and there are no claws. Five things would send the build wrong if copied:

1. **The wings lose their colours when they fold or she lies down.** From behind, both backs turn green. Asleep, both turn grey. Each wing keeps its own colour, front and back.
2. **She doesn't sleep under her wings.** The near one folds down over her back at 2.9–4.6 s, then lifts off again and stays up. Follow the sheet's Sheltered sleep: a wing arched over her like a canopy, and the tail brought round in front.
3. **She stands up like a person to fly**, 1.3–6.5 s of the up and down clip, with her tail between her back legs, shrinking to a scrap. She should lift off level, as in the drifting clip, with the tail streaming out behind.
4. **The tail turns into a thick lizard's tail** with a fin along its edge in the sleep clip. It's layered silk from the rump to the tip.
5. **The felt looks cracked** close up, mostly on the head, as the Budling's does. Take the surface from the sheet.

| Clip | Time | What happens |
|---|---|---|
| Walk | 0.7–1.5 s | A blink, then the hips rise and she's standing |
| | 2–6.6 s | Walks almost on the spot, with the tail trailing on the floor |
| | 7–7.8 s | Stops and blinks. The tail lifts, then settles last |
| Wings | 0.8–2 s | The wings close behind her back |
| | 2–3.4 s | They stay closed |
| | 3.5–4.8 s | They open |
| | 6.2–7.3 s | All six frills curl in, then open again |
| | 7.2–9.3 s | The tail sweeps to one side, back past the middle, and rests |
| Drift | 0–10 s | One slow wingbeat after another, with a blink at 2.3 and 9.3 s |
| Up and down | 0.9–1.5 s | Front paws leave the floor, then the back paws |
| | 1.5–6.2 s | Hovers |
| | 6.3–7 s | Back paws land, then front paws, and she sits |
| | 7–8.3 s | The tail sweeps out from behind her and settles |
| Faces | 0.9–2.5 s | Curious |
| | 2.6–4.8 s | Delighted. The mouth closes first and the eyes stay happy |
| | 5–6.4 s | Startled |
| | 6.5–8.2 s | Bashful, with a blink as the paw comes down |
| | 8.3–10 s | Calm |
| Sleep | 0.6 s | A slow blink |
| | 1–2 s | Front paws slide forward and her chest goes down |
| | 2–3 s | Her back end swings out to one side, and she stretches out long |
| | 3.9–4.2 s | The eyes close |
| | 5.6–10 s | Asleep |

**Borrow:**

- **The walk.** One full stride takes about two and a half seconds, and it repeats, so the timing can be trusted. A front paw goes first, then the back paw on the other side. The other front paw and the other back paw follow almost together. It's slower and grander than the bear's.
- **The tail on the floor**, dragging a little behind every step. It's the last thing to stop.
- **The wings' hinge.** They swing back from the shoulders until they stand upright, nearly touching, behind her back. They take a little over a second each way.
- **The drift**, the best thing in the set. The wings rise and sink about once every second and a half. The body barely bobs, and one long wave runs down the tail about every two and a half seconds. The two rhythms don't match, which is what makes it look like floating.
- **The landing.** Back paws, front paws, sit, and then the tail arrives.
- **Curious.** A big, slow tilt of the whole head, held for a full second. It's bolder than the sheet's and suits her.
- **Startled.** The eyes stay solid and the mouth is a small round O.
- **Bashful.** The head dips, and a paw comes up beside the cheek as on the sheet.
- **Lying down.** Front paws first, then she turns onto her side and stretches out. It shows how long she is.
- **The sleeping breath**, about one every three and a half seconds. It can loop.

**Don't copy:**

- **The size of the wingbeat** in the drift, if it looks like flapping in the game. The sheets have her drifting more than flying. The far wing also disappears behind her head on each downbeat.
- **Delighted's mouth**, which is wide and nearly black. The sheet's is small and round, with a coral tongue.
- **The white edges** on her eyes when she looks down in Bashful. They're solid dark brown.

**Not in any take:** the Splash hop, the Happy wiggle, the arms-up Sleepy stretch, or the happy, sleepy, content, affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the expression sheet, but not its number of frills.

The axolotl Bloom has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-35 Fox Bloom — Motion clips, six takes
Files: [walking](CH-35-fox-bloom-01-walking-r01.mp4), [wings from behind](CH-35-fox-bloom-02-wings-from-behind-r01.mp4), [flying in place](CH-35-fox-bloom-03-flying-in-place-r01.mp4), [up and down again](CH-35-fox-bloom-04-up-and-down-again-r01.mp4), [faces](CH-35-fox-bloom-05-faces-r01.mp4) and [asleep under its wings](CH-35-fox-bloom-06-asleep-under-its-wings-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made by Serena in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-35-fox-bloom.md). Stored unchanged, under their Drive names. Claude Code read all six from stills four times a second, and the walk, flutter, flight and lift-off eight to twelve times a second, against the pictures and the [expressions](../../concept-art/companions/CH-35-expressions-r02.png) r02. The sound wasn't checked. Times are approximate.

**No retakes needed.** There are four wings, two ears and one tail throughout, and no claws. The wings keep their gold and coral when they close. Four things would send the build wrong if copied:

1. **She grows by more than a third** in the first four and a half seconds of the walk. Take the steps, not the size.
2. **She hovers sitting up**, 2.4–5.6 s of the up and down clip, with her paws tucked and her back feet showing. The sheet's First flight is level, with the tail behind, and so is the flying clip.
3. **Her wings don't cover her when she sleeps.** One gold wing stands up behind her head, and the coral pair hangs to the floor on the other side. On the sheet's Sheltered sleep, a wing lies over her back like a blanket and her chin is down on her paws.
4. **A pale square of paper** shows behind her in most clips. It came from the starting pictures.

| Clip | Time | What happens |
|---|---|---|
| Walk | 1–3.8 s | A blink, then four steps with the front paws |
| | 3.5–4.5 s | Stops, and the tail swings up and settles last |
| | 7–8.7 s | Lifts her wings and chin a little, and the tail swishes once |
| Wings | 0.5–2 s | The wings close behind her back |
| | 2–3 s | They stay closed. The upper pair nearly touches |
| | 3–4.5 s | They open |
| | 5.9–7.2 s | Two quick flutters. The prompt asked for three |
| | 8.2–9.7 s | The tail tip flips over to the other side and back |
| Fly | 0–10 s | Flies in place, open-mouthed until 2.9 s, then smiling |
| Up and down | 1–1.9 s | Crouches low, and the wings lift |
| | 1.9–2.4 s | Springs up as they sweep down |
| | 2.4–5.6 s | Hovers |
| | 6–6.2 s | Front paws land, then the back paws, and her head and chest dip |
| | 6.1–7 s | The tail stands straight up, then sinks as she sits |
| | 8.2–10 s | A small shake of the wings, a blink and a tilt of the head |
| Faces | 1–2.2 s | Curious |
| | 3–4.9 s | Delighted, with the mouth open at 3.3–3.9 s |
| | 5.1–5.9 s | Startled |
| | 7.1–8.5 s | Bashful |
| Sleep | 1–1.5 s | Blinks and turns to lie down |
| | 1.5–3.3 s | The tail swings right round to the front |
| | 4.3–4.8 s | The wings come down and the eyes close |
| | 4.8–10 s | Asleep |

**Borrow:**

- **The walk.** One full stride takes about a second and a third, light and neat. A front paw and the back paw on the other side move almost together. It's nearly twice as quick as the axolotl Bloom's.
- **The flight.** A little more than one wingbeat a second. The body rises and sinks once every two seconds, and the tail sweeps down and up in the same time.
- **The spring.** The crouch is low and long, nearly a second, and the jump is over in half that. This is the best take-off in the companions' clips.
- **The landing.** Front paws first, chest dips, tail shoots up like a bottle brush, then she sits. It's unmistakably a fox.
- **The wings' hinge.** All four swing back until they stand upright behind her, with the lower pair a little wider apart.
- **The two flutters**, about two thirds of a second each.
- **Curious.** A big tilt with one ear high, held for most of a second.
- **Startled.** Solid dark eyes, a small round mouth and ears straight up. Her front paws lift off the floor, which the sheet doesn't show. It's a lovely addition.
- **The tail coming round** before sleep, in one long sweep along the floor, to lie across her front.
- **The sleeping breath**, about one every two and a half seconds.

**Don't copy:**

- **Delighted's mouth**, which is a thin dark smile. The sheet's is open and coral inside.
- **The white edges** on her eyes when she looks away in Bashful. They're solid dark.
- **The coral wings turning brown** underneath in the sleep clip.

**Not in any take:** the Playful pounce, the Sweeping plume walk, the Sleepy stretch, or the happy, sleepy, content, affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the expression sheet.

The fox Bloom has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-29 Bunny Bloom — Motion clips, six takes
Files: [hopping](CH-29-bunny-bloom-01-hopping-r01.mp4), [wings from behind](CH-29-bunny-bloom-02-wings-from-behind-r01.mp4), [flying in place](CH-29-bunny-bloom-03-flying-in-place-r01.mp4), [up and down again](CH-29-bunny-bloom-04-up-and-down-again-r01.mp4), [faces](CH-29-bunny-bloom-05-faces-r01.mp4) and [asleep under its wings](CH-29-bunny-bloom-06-asleep-under-its-wings-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made by Serena in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-29-bunny-bloom.md). Stored unchanged, under their Drive names. Claude Code read all six from stills four times a second, and the first hop, the closing wings and the landing eight to twelve times a second, against the pictures and the [expressions](../../concept-art/companions/CH-29-expressions-r01.png) r01. The sound wasn't checked. Times are approximate.

She has two long ears, one round tail and no claws throughout. Four things would send the build wrong if copied:

1. **She grows a second pair of wings** in the wings from behind clip. White streamers come off the edges at 0.9 s, and when the wings open again at 3.5 s there are four. They stay to the end. **Use only the first 3.4 s**, without the streamers. A retake isn't needed: opening is the same move backwards, and the fox and axolotl Blooms have the opening and the flutter.
2. **Her sleeping wings are the wrong colours.** Both turn lavender on top with a peach layer below, and gain extra stars. On the sheet's Sheltered sleep, one wing is lavender and the other is peach. The tent shape is right.
3. **Her peach wing goes out of sight after she lands**, from 7.1 s of the up and down clip, and the lavender one lies on the floor. Both should come back to rest, open.
4. **A second shadow** slides up from the bottom of the flying clip at about 9.2 s. Stop before it.

| Clip | Time | What happens |
|---|---|---|
| Hop | 1–2.4 s | First hop. The second takes off at about 3.4 s and the third at 5.6 s |
| | 6.7–7.9 s | The ears swing forward and settle |
| | 7.8–10 s | Sits with her eyes closed |
| Wings | 0.7–2.2 s | The wings close behind her back |
| | 2.2–3.3 s | They stay closed. The ears show on either side |
| Fly | 0–9.2 s | Floats in place, facing us, smiling |
| Up and down | 0.8–1.8 s | Closes her eyes and crouches. The wings lift |
| | 1.8–2.3 s | Rises as the wings sweep down |
| | 2.3–6.2 s | Hovers, with her back feet showing |
| | 6.3–6.7 s | Back paws land, then front paws |
| | 6.7–7.4 s | The ears come down last |
| | 7.4–10 s | One dandelion seed lifts off, and she watches it go |
| Faces | 1.1–2.1 s | Curious |
| | 3–4.1 s | Delighted |
| | 5.1–6.1 s | Startled |
| | 7.1–8.6 s | Bashful |
| Sleep | 1–2.2 s | Lies down, and the ears spread out on the floor |
| | 3–4.5 s | The wings fold over her, and her eyes close |
| | 4.5–10 s | Asleep |

**Borrow:**

- **The hop**, the best thing in the set. She dips for a third of a second, spends half a second in the air and lands on her front paws, then her back paws. She sits for most of a second before the next one. A hop comes about every two seconds.
- **The ears in the hop.** They trail back as she rises, float above her head as she comes down, then drop, swing forward past her face and settle. They finish more than half a second after her paws.
- **The flight.** One wingbeat about every second and a half, with the ears lifting and falling a little behind.
- **The hover** in the up and down clip, tucked up with her back feet showing. The wings beat about once a second. She flies upright, as on the sheet.
- **The seed.** It lifts off the lavender wing, drifts across in front of her and up to the other side, and her whole head follows it.
- **Curious.** The upper ear swings out sideways as her head tilts.
- **Delighted.** Both ears float out level.
- **Startled.** Both ears fly straight up, then flop back down. The eyes stay solid dark.
- **Lying down.** Chest first, chin on her paws, and the ears spread on the floor like a skirt.
- **The tent.** Both wings swing up, over and down on either side of her face. It's Sheltered sleep, in motion.
- **The sleeping breath**, about one every four seconds, the slowest of the Blooms so far.

**Don't copy:**

- **The eyelashes** in Bashful and when she sleeps. She has none.
- **The tail hanging below her** in the hover, at 5.5–6.1 s. It belongs at her back.

**Not in any take:** the Ear twitch, the Loaf with her eyes open and wings at rest, the Sleepy stretch, or the happy, sleepy, content, affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the expression sheet.

The bunny Bloom has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-31 Bear Bloom — Motion clips, six takes
Files: [getting up and walking](CH-31-bear-bloom-01-getting-up-and-walking-r01.mp4), [wings from behind](CH-31-bear-bloom-02-wings-from-behind-r01.mp4), [flying in place](CH-31-bear-bloom-03-flying-in-place-r01.mp4), [up and down again](CH-31-bear-bloom-04-up-and-down-again-r01.mp4), [faces](CH-31-bear-bloom-05-faces-r01.mp4) and [asleep under its wings](CH-31-bear-bloom-06-asleep-under-its-wings-r01.mp4). Each is 10 s, 640 × 360, 24 frames a second. Made by Serena in Google Flow, December 27, 2026, from [these prompts](../../research/google-flow/CH-31-bear-bloom.md). Stored unchanged, under their Drive names. Claude Code read all six from stills four times a second, and the walk, the landing and the end of the flight eight or more times a second, against the pictures and the [expressions](../../concept-art/companions/CH-31-expressions-r01.png) r01. The sound wasn't checked. Times are approximate.

He has two round ears and one pom-pom tail throughout. Six things would send the build wrong if copied:

1. **He has claws** in every clip but the faces, though the prompts said none. The sheet's paws are soft and round.
2. **His wings turn into layers** when they open in the wings from behind clip. From 3.5 s a plain green leaf covers the leafy green wing, and it stays to the end. **Use only the first 3.4 s.** A retake isn't needed: opening is the same move backwards.
3. **The wings change colour.** In the flying clip the lavender wing gets a green leafy edge and a green tip. In the walk, the near wing is lavender on one face and green on the other. Green is one wing and lavender is the other, front and back.
4. **The flying clip cuts to his back** for its last four frames, at 9.8 s. Stop before it.
5. **His wings flap at every step of the walk.** They should rest along his sides and only bob.
6. **He ends the walk about a third bigger** than he began.

| Clip | Time | What happens |
|---|---|---|
| Walk | 0.9–2.1 s | Leans forward, puts his front paws down and gets up |
| | 2.2–6.7 s | Walks |
| | 7.4–8.4 s | Stands still |
| | 8.5–9.4 s | Sits back down |
| Wings | 0.8–2.2 s | The wings close behind his back |
| | 2.2–3.3 s | They stay closed |
| Fly | 0–9.8 s | Hovers, facing us, upright from about 2 s |
| Up and down | 0.5–1.5 s | Looks up, then gets onto all fours |
| | 1.5–2.1 s | The wings lift |
| | 2.1–2.4 s | Pushes off as they sweep down |
| | 2.4–5.8 s | Hovers with his paws dangling |
| | 5.9 s | Both back paws land |
| | 6.8–7.3 s | Wobbles on one foot |
| | 7.3–7.7 s | Sits down with a bump |
| Faces | 1–2.4 s | Curious |
| | 3–4.1 s | Delighted |
| | 5.4–6.1 s | Startled |
| | 7.1–8.6 s | Bashful |
| Sleep | 1.2–2.2 s | Lies down on his tummy, chin on his paws |
| | 2.3–3.9 s | The wings lift, curl at the tips and come down over him |
| | 4.3–4.5 s | The eyes close |
| | 4.5–10 s | Asleep |

**Borrow:**

- **Getting up.** Head down, paws out, then his bottom comes up last. It takes over a second and looks like effort.
- **The walk.** The two legs on one side swing together, then the two on the other, so he rolls from side to side. One full stride takes about two seconds.
- **The weight of the flight.** One big, slow wingbeat about every two seconds, with the wing tips bending late. The body sinks deeply and rises again each time.
- **The landing**, the best thing in the set. Both back paws land and he stands there, wings sweeping down past him. Then one foot comes up, his arms go out, he tips over backwards and lands on his bottom.
- **Delighted.** Both arms fly open, with an open mouth.
- **Startled.** Arms out, a small round mouth and solid dark eyes.
- **Bashful.** One paw to his cheek, with his wings pulled in round him like a cloak. The sheet doesn't show the wings doing that, and it suits him.
- **Lying down**, and **the leaf tent**: green on one side, lavender on the other, as on the sheet.
- **The sleeping breath**, about one every three and a half seconds. The tent rises and falls with it.

**Don't copy:**

- **The stalk** standing up from the top of the tent. On the sheet the two wings meet in a smooth dome.
- **The thin ruff** in the up and down and faces clips. The sheet's is deep and layered.
- **The wings hanging behind him** between faces, at 4.2–5.3 s. They rest open.

**Not in any take:** the Broad paw pat, the Belly sit, the Sleepy stretch, or the happy, sleepy, content, affectionate, mischievous, determined, confused, proud and pouty faces. Take those from the expression sheet.

The bear Bloom has no model in the game yet, so it isn't in [the looks ledger](../looks.json).

## CH-02 Mrs. Birdsong — Motion study, six takes
Files: [the study](CH-02-mrs-birdsong-motion-study-r01.mp4) (30 s), [the turnaround](CH-02-mrs-birdsong-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-02-mrs-birdsong-motion-study-face-r01.mp4) (15 s), [the loops](CH-02-mrs-birdsong-motion-study-loop-r01.mp4) (25 s), [the telescope](CH-02-mrs-birdsong-telescope-r01.mp4) (10 s) and [the beret and the mend](CH-02-mrs-birdsong-beret-mend-r01.mp4) (12 s). Made by Pilcrow, Serena's Muse, December 22, 2026. 24 frames a second, cream backdrop. Stored unchanged. Pilcrow reports that Serena approved the plan and had the telescope retaken, because the eyepiece was on her nose. Claude Code read all six from stills twice a second, with the walk, hands, props, glasses and hat closer. Times are approximate.

She is the first resident filmed. She walks, sits and holds things, so the notes end with what her own model will need.

**Borrow:**

- **The walk**, 2–5 seconds of the study. Small, unhurried steps, about one every three-quarters of a second. The opposite arm swings, and her head barely bobs. She walks nearly on the spot, so take the rhythm from here and set the distance in the game.
- **The raised finger**, 21–22.8 seconds of the study. It goes up quickly, holds for more than a second with her mouth just open, then folds away as she blinks. That is the "raised finger slowly folds back down" of [Volume I](../narrative/Volume-I-Founding-Residents.md), though the story wants the fold slower.
- **Over the glasses**, 3.5–6.3 seconds of the face take. Her head dips, the glasses slide down, and her eyes come up over the rims. Then one finger pushes them back up. This is the best thing in the set, and it matches the turnaround sheet.
- **Knitting**, 10.5–14 seconds of the loops. Her left hand and needle stay nearly still while the right needle dips in and out, about once every three-quarters of a second. The piece swings a little with each stitch.
- **Reading aloud**, 15.8–21 seconds of the loops. She turns a page, then lifts her free hand to make a point.
- **The sip**, 22.3–24 seconds of the loops. Her eyes close before the cup arrives and stay closed after it comes down. For the loose-stitch joke, stop the cup halfway.
- **The telescope.** She steps in, both hands go to the mount, and the eyepiece sits at her eye, in front of the lens of her glasses. She turns away to laugh, then goes back for another look.
- **Straightening the beret**, 1.5–4 seconds of the last take. Both hands go up together. Button opens his wings to keep his balance as the hat moves under him, and folds them when it settles.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Quiet neutral | Face, 0–1.5 s |
| Glad you came | Face, 2.5–3 s, with the head tilt |
| About to interrupt | Study, 21.3–22.3 s. Not the face take. |
| A good mend | Beret and mend, 7–9 s |
| Private laugh | Face, 8–9 s. The sheet keeps her mouth closed. |
| A doubtful alibi | The sheet. Every take lowers both lids; the sheet lifts one brow and looks sideways. |
| Letting you finish | The sheet. The takes look tired or told off, and the plan asks for "attentive rather than chastened". |

**Don't copy:**

- **The eyes at 12.8–13.7 seconds of the face take.** They turn into white eyes with brown irises. Hers are plain black ovals. Pilcrow's report doesn't mention this one.
- **The mend.** It's a small cross on the outside of her cuff, and she only strokes it. On her sheets it's a row of stitches on the inside, and she turns the cuff back to see it. The whole joke is that the work is on the reverse. Borrow the lowered head and the stroking hand, and take the cuff from the sheet.
- **The beret going through her bun.** At about 2.6–2.8 seconds one bun shows through the knitting. The hat begins between her buns and ends covering them both.
- **Sitting, in the study.** She looks sad and her boots hang off the floor. Use the loops, where she looks content. Set the chair height so her feet rest on the ground, as on the sheet.
- **Two fingers at the telescope.** From 5.4 to 6.8 seconds she holds up two. She raises one.
- **Things that come and go.** The chair slides in and out of the study. The yarn ball disappears at 14.4 seconds of the loops, the book arrives from beside the chair, and the cup appears from behind the book. In the game each needs a place to be picked up from and put down.
- **Marks.** A brown patch sits on her sweater from 18.5 seconds of the study, and grey-brown strands run down one sleeve in several takes. Her buns turn yellower in the loops. Small lashes come and go; on the sheets they appear only when she looks over her glasses.
- **The loops as loops.** Only the standing and the knitting repeat. The walk there stutters at about 6–6.5 seconds.

**Where her sheets disagree:** on the turnaround sheet, "Four hats, worn" leaves her buns showing at the sides, and "Straightening the beret" hides them. Claude Code's reading is to keep them showing for all four hats, because the buns are her outline. Serena hasn't been asked.

**What her own model will need**, from these takes and her sheet:

- A pointing finger that moves apart from the rest of her mitten hand.
- Hands that can hold two needles, a book, a cup handle and the telescope mount.
- Glasses as a separate piece that can slide down her nose, with eyes that can look up over them.
- A left cuff that turns back to show its inside.
- Each hat as a separate piece that sits between the buns, with a spot on the beret where Button stands and moves with it.
- Shoulders and sleeves loose enough for both hands to reach her head.

No retake is needed. The cuff is the one gesture the clips don't show, and the sheet draws it clearly. The contact sheet, proportions, prompt, settings and allowance weren't in Pilcrow's report.

## CH-01 The Angler — Motion study, six takes
Files: [the study](CH-01-angler-motion-study-r01.mp4) (30 s), [the turnaround](CH-01-angler-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-01-angler-motion-study-face-r01.mp4) (15 s), [the loops](CH-01-angler-motion-study-loop-r01.mp4) (20 s), [making room](CH-01-angler-making-room-r01.mp4) (10 s) and [the snagged line](CH-01-angler-snagged-line-r01.mp4) (12 s). Made by Pilcrow, Serena's Muse, December 22, 2026. 24 frames a second, 720 × 1280, cream backdrop. Stored unchanged. Pilcrow reports that Serena viewed each take and approved sending them, and that making room was taken twice, because the rod lay over the empty seat the first time. Claude Code read all six from stills twice a second, with the slide, the knee taps, the snag and the seated feet closer. Times are approximate. Left and right are the Angler's own.

**Borrow:**

- **Making room**, 3.3–5.6 seconds. The best thing in the set. The left hand goes flat on the bench first. Then the right foot steps out, the body follows and the left foot closes up, and the whole thing happens again. The hand stays planted all the way through and afterward. It takes about two seconds. The game slides them over in 1.3, in one glide with no feet, so this is worth copying even before they have their own model.
- **The look at the empty seat**, 6.3–8 seconds. They tip their head toward it, smile, blink, and only then look away.
- **The snag**, 0–7 seconds. Both hands work close at the button, with the head bowed so the brim hides half the face. The loop comes off at about 3.5 seconds and rides straight onto the left wrist. They hold that arm out and look at it before the right hand comes across to lift the line away. The pause is the joke.
- **Lifting the rod tip**, 11–12.3 seconds of the loops. The forearm does it, the body leans back a little, and the cork swings and settles after the tip has stopped.
- **The walk**, 4.8–9.5 seconds of the loops. Small steps with the opposite arm swinging. They walk on the spot, so set the distance in the game.
- **The turn**, 7.3–9.5 seconds of the study. The ribbon tails stream out behind and drop about a second after the body stops.
- **The brim touch**, 15.5–17 seconds of the study. Right hand, eyes closing, chin down.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Quiet neutral | Face, 0–0.5 s |
| Making room | Face, 2.5–3.5 s |
| Snagged line | Face, 4.5–5.5 s |
| A ripple | Face, 6.5–7 s |
| Caught humming | The sheet. The clip adds whites to the eyes and looks straight ahead. |
| Glancing sideways | Face, 10–11.5 s |
| At ease | The sheet. It leaves the eyes half open; the clip shuts them. |

**Don't copy:**

- **The end of the snag.** At about 7.3 seconds the line comes apart. One end hangs from the right hand and the cork sits on the other knee with its own short piece. It has to stay one line.
- **The rhythm of the taps**, 15–18.5 seconds of the loops. The hand and its lift are good, but the ending doesn't read as two taps, a rest and one more. Take the count from [Volume I](../narrative/Volume-I-Founding-Residents.md). The sideways glance after it, from 19.1 seconds, is right.
- **Hovering feet.** Seated in the study, 20.5–24.5 seconds, their shoes float just off the ground. In every other seated take they rest on it.
- **The breathing loop**, 1–3.5 seconds. A breeze gets in, and lifts the ribbons and the open cardigan. Keep it as a reference for wind.
- **Green cuffs.** A knit cuff shows at the sleeves from about 11.5 seconds of the study. The turnaround sheet has none.
- **Things out of frame.** Once they've slid over, the cork, the ribbons and sometimes the right hand are cut off at the edge.
- **The rod held upright**, in making room. It's like a walking stick there. In the game the rod is out over the water, so it has to stay clear of the empty seat from that position.
- **The bench.** Its length and colour change from take to take. Use the turnaround sheet's.

**What their own model will need**, from these takes and the sheet:

- A hand that grips the rod and a hand that lies flat on the bench.
- Arms that meet at the upper button, and a right arm that reaches the brim.
- Legs that step sideways while seated.
- Two ribbon tails that trail on their own, and a cardigan that hangs open and swings.
- Eyes that can slide to the side and show a sliver of white, with lids that can stop halfway.
- A line that can loop round a button and then a wrist, and still be one line.

No retake is needed. The contact sheet, prompt and settings weren't in Pilcrow's note, which says the set stayed inside the subscription.

## CH-03 Button — Motion study, seven takes
Files: [the study](CH-03-button-motion-study-r01.mp4) (30 s), [the turnaround](CH-03-button-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-03-button-motion-study-face-r01.mp4) (15 s), [the loops](CH-03-button-motion-study-loop-r01.mp4) (20 s), [the short flight](CH-03-button-short-flight-r01.mp4) (8 s), [the letter](CH-03-button-letter-r01.mp4) (10 s) and [the pebble](CH-03-button-pebble-r01.mp4) (12 s). Made by Serena's Muse, December 22, 2026. 24 frames a second, 720 × 1280 (the face is 720 × 920), cream backdrop. Stored unchanged. Muse reports that Serena approved each take, and that a second try at the flight was dropped because he came out much smaller and the rail moved. Claude Code read all seven from stills at least twice a second, with the hops, wingbeats, flight, letter and pebble closer. Times are approximate. Left and right are Button's own.

**Borrow:**

- **The pebble**, the whole take. He hops over it and lands on top of it. He looks one way and then the other. At 5.4 seconds he folds nearly in half to look under his own breast, and picks up a foot to see better. Nobody asked for the foot, and it's the best thing in the set. He backs off, finds the pebble with his beak open in delight, hops straight back on top of it, and stands there very upright from 10.5 seconds.
- **The hop**, 5.4–9.1 seconds of the loops. A small crouch, both feet leaving together, about half a second in the air. The wings lift a little on the way down, and the tuft bends back on the way up and springs forward on landing. He rests for up to half a second between hops.
- **The flight**, 1.4–6 seconds. A deep crouch, then a jump, with the wings opening as he leaves the ground. He beats them about twice a second, going almost straight up. His feet reach forward for the rail before he lands. The wings fold last.
- **The wingbeat**, 10.8–13.6 seconds of the loops. About two beats a second. The open wing is the one on [his character sheet](../../concept-art/characters/CH-03-button.png), with the lavender edge in front and the feathers hanging behind it.
- **Letting go of the letter**, 4.7–6.9 seconds. He leans his whole body to lower it, opens his beak, and keeps looking at it for a moment after it's down.
- **The look back**, 13–14.5 seconds of the study. Only the head turns. The body stays pointed away.
- **Falling asleep**, 15–18.5 seconds of the loops. The wings wrap round his front, he sinks, and the tuft flops over last.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Quiet perch | Face, 0–1 s |
| What was that? | Face, 2.5–3.5 s |
| Did you see? | The sheet. The clip barely changes from quiet perch. |
| One sharp scold | Face, 6.5–7 s |
| Where did it go? | Face, 9–10 s |
| I'll make room | The sheet. The clip shows whites round the eyes and looks lost. |
| Settled | Face, 13–14.9 s |

**Don't copy:**

- **The wing that helps with the letter**, 4.6–6.7 seconds. His far wing comes round and steadies the envelope like a hand. The beak does this job alone.
- **The angry eyes**, 25.4–27.5 seconds of the study. After the scold his eyes go flat and slanted under a brow line, and they stay that way while he stands on one foot. His expression sheet keeps them round.
- **The foot he tucks**, same place. It sticks out to the side. On the sheet it goes up into his belly.
- **The turn**, 9.5–12.5 seconds of the study. He steps round, one foot after the other. In the game he should turn in hops.
- **The raised wing**, 15.5–18.5 seconds of the study. The lavender edge becomes a ring round a cream patch, with loose feathers outside it. Use the wing from the flight.
- **The jumps in the study.** He grows as he hops, shrinks at about 9.3 seconds, and changes direction between one frame and the next at about 23.4 and again near 28. Take each movement separately.
- **The pebble that disappears.** There's nothing under the lifted foot, and the pebble isn't there again until he has hopped back at about 7.5 seconds. In the game it stays where it is and he hides it.
- **The end of the flight.** At about 6.7 seconds he shifts and his felt changes texture. Stop at 6.5.
- **The tuft.** It splits into extra strands in the scold and shrinks to almost nothing at the end of the sleep loop. It's always three feathers.

Muse's note calls the flight path unreliable and says he jumps back partway. Stepping through it twelve times a second, Claude Code found no jump. He rises, hovers above the rail and drops onto it. It goes up and not across, so a longer flight still has to be worked out in the game.

**What his own model will need**, from these takes and the sheets:

- Wings that fold flat, open to show separate feathers, and wrap round his front.
- A body that bends far enough for the beak to point back under the breast.
- Feet that leave the ground together, tuck, reach and grip.
- A tuft and a tail that move late, with a tuft that can flop and a tail that can fan.
- A beak that opens, and one fixed place at its tip where a letter's corner can hang and swing.
- Round, dark eyes that blink and close into curves, with no brows.

No retake is needed. Button has no model of his own in the game yet, so he isn't in [the looks ledger](../looks.json). The contact sheet, prompt and settings weren't in Muse's note, which says nothing was bought.

## CH-20 Juniper — Motion study, six takes
Files: [the study](CH-20-juniper-motion-study-r01.mp4) (30 s), [the turnaround](CH-20-juniper-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-20-juniper-motion-study-face-r01.mp4) (15 s), [the loops](CH-20-juniper-motion-study-loop-r01.mp4) (20 s), [losing count](CH-20-juniper-losing-count-r01.mp4) (12 s) and [the pencil](CH-20-juniper-pencil-r01.mp4) (12 s). Made by Serena's Muse, December 22, 2026: the study on one account and the other five on another. 24 frames a second, cream backdrop. The study is 720 × 1280 and the rest are 720 × 960. Stored unchanged. Muse reports that Serena approved every take and that nothing was made twice. Claude Code read all six from stills twice a second, with the walk, run, counting and pencil closer. Times are approximate. Left and right are Juniper's own.

The boots, cuffs, pencil and leaf stay on their proper sides in every take, all the way round the turn.

**Borrow:**

- **Losing count**, the whole take. The right hand holds the basket handle from start to finish. The left finger touches an apple about once a second, four times. The head comes up at 4.5 seconds and the finger is still pointing when the wave begins. Afterward they look down, the finger goes to their chin and the mouth makes a small round "oh". Then a smile, and they start again.
- **The shrug**, 2.5–2.9 seconds of the pencil. After the front pockets come up empty, they hold out both palms. Nobody asked for it, and it's just right.
- **Hunting through the pockets**, 0.5–6.2 seconds of the pencil. Front pockets with both hands, then the right side, then the left. They lean into each side and stick out that foot.
- **The wave**, 13.3–17.3 seconds of the study. The whole arm goes up from the shoulder, the body tips away from it, and the eyes squeeze shut.
- **The walk**, 5–10 seconds of the loops. A step about every 0.6 seconds, heel first, with the opposite arm swinging. The curls bounce a little after each step.
- **The run**, 10.1–12.5 seconds of the loops. A step a little faster than every 0.4 seconds, leaning forward, mouth open, both boots off the ground between steps. This is the run for a rolling apple.
- **Not standing still**, 20.5–23.9 seconds of the study. They hop from boot to boot with their arms out. We asked for rocking from heel to toe, and this has more of Juniper in it.
- **Sitting**, 15–20 seconds of the loops. Hands on knees, both boots flat on the ground.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Orchard neutral | Face, 0–1 s |
| Whole-hearted hello | Face, 2.5–4 s |
| Twenty-four | Face, 5–6 s |
| Where was I? | Losing count, 9–10 s. In the face take they look worried instead of puzzled. |
| Was it Button? | Face, 10.5–11.5 s |
| The pencil! | The pencil, 10.5–11.9 s. In the face take it comes out sly. |
| You remembered? | Face, 13.5–14.9 s |

**Don't copy:**

- **The smile that comes too soon**, 10.2 seconds of the pencil. They're smiling before the hand gets there, and it lands just under the pencil. In the game the fingers should touch it, everything should stop for a moment, and then the smile.
- **Two stumbles in the run**, at about 12.7 and 14.2 seconds of the loops. The legs skip and the same boot leads twice.
- **The side pockets**, 3–6.2 seconds of the pencil. A pocket opens at each hip. The sheet has two in front and two behind.
- **The bend**, 25–27.5 seconds of the study. They fold at the waist with nearly straight legs. For a crouch, use losing count and the bent side view on the turnaround sheet.

**What their own model will need**, from these takes and the sheets:

- A left hand that can point one finger, and a right hand that closes round a basket handle.
- Arms that reach the front pockets, the back pockets and the top of the head.
- Knees and hips that crouch properly, with the wide trouser legs folding cleanly.
- A run as well as a walk.
- Loose curls that follow the head a moment late, with the pencil and leaf fixed to the hair.
- Apples that stay in the pockets when they're patted.
- Brows that move separately, and eyes that can slide sideways and show a sliver of white.

No retake is needed. Juniper has no model in the game yet, so they aren't in [the looks ledger](../looks.json). The contact sheet, prompt and settings weren't in Muse's note, which says nothing was bought.

## CH-19 The Mothkeeper — Motion study, six takes
Files: [the study](CH-19-mothkeeper-motion-study-r01.mp4) (30 s), [the turnaround](CH-19-mothkeeper-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-19-mothkeeper-motion-study-face-r01.mp4) (15 s), [the loops](CH-19-mothkeeper-motion-study-loop-r01.mp4) (20 s), [the lantern and the moth](CH-19-mothkeeper-lantern-moth-r01.mp4) (15 s) and [the dance step](CH-19-mothkeeper-dance-step-r01.mp4) (10 s). Made by Serena's Muse, December 22, 2026: the first three on one account and the last three on another. 720 × 960, 24 frames a second, cream backdrop. Stored unchanged. Muse reports that Serena approved every take and that nothing was bought. Claude Code read all six from stills twice a second or closer, with the sleeves, walk, dozing, moth and dance closer still. Times are approximate. Left and right are her own.

**Borrow:**

- **Waiting for moths**, 17–23 seconds of the study. The arms rise in about a second and a half, stay out for about three, and come down again. She looks up and hardly moves. The open sleeves match "Stretch" on the turnaround sheet.
- **The yawn**, 24.75–27.5 seconds of the study. The right sleeve comes up over her mouth, her eyes close, and it lasts about two seconds.
- **The walk**, 6.3–10.3 seconds of the loops. One step a second, heel first, with small arm swings. Two steps make a clean loop.
- **Dozing on the lantern pole**, 12–16.5 seconds of the loops. Her eyes close first, then her cheek tips onto the pole and stays there about two seconds.
- **Turning a page**, 17.5–18.4 seconds of the loops, sitting cross-legged with both shoes on the ground.
- **The moth**, 6.5–11 seconds of the lantern take. It comes in from the side, hangs in the air by the pole, dips under the lantern, rises between it and her face, and settles on the lantern's cap. Then it folds its wings and stays. Only her eyes follow it.
- **Leaning in**, 12–13.4 seconds of the lantern take. A small tilt from the waist, hands still folded.
- **The dance**, the whole take. A look to the right, a look to the left, eyes closed, arms out, one knee up, then two turns with the coat and twists swinging out behind. At 6.2 seconds both arms sweep to one side and she's in a different dance. At 7.5 she stops with her left foot up and looks at it. The foot comes down on its heel, she thinks, and the private joke arrives at 8.7.
- **A breeze**, 1.5–3.5 seconds of the loops and 8.5–10.5 seconds of the lantern take. The coat hem and twists lift and settle while she stands still. We didn't ask for it, and it would suit an evening in Lanternwood.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Sleepy neutral | Face, 0–2 s |
| Good morning | Face, 3–4.5 s |
| Just about to settle | Face, 5.5–7 s |
| Oh, you're early | Face, 8–9.5 s |
| A private joke | Face, 10.8–11.5 s |
| Not quite noon | Face, 12–13 s |
| Two tonight | Face, 13.8–14.9 s |

**Don't copy:**

- **The cut in the study**, 15.4 seconds. She's walking to one side, and in the next frame she's back in the opening pose. Muse's note doesn't mention it. Read the two halves separately.
- **The sleeves after they come down**, 22.5–24.5 seconds of the study. The lilac lining stays on the outside, as if they'd turned inside out. They should fall closed and show indigo.
- **The lantern hanging still**, 5–6.5 seconds of the lantern take. It should swing a little when she lets go, then settle.
- **The eyes and teeth in the lantern take.** Whites show beside the eyes, and the smile at 13.6 seconds has a row of teeth. Use "two tonight" from the face take.
- **The empty hand at the edge**, 18–22 seconds of the study. Her left hand leaves the frame when the arms are widest.

**What her own model will need**, from these takes and the sheets:

- Sleeves with their own movement, wide enough to open at shoulder height and fall closed with the indigo outside.
- A coat split at the back whose hem swings out on a turn, and long twists, beads and bow tails that arrive after she does.
- Eyelids that rest half closed, close slowly and open wider for "oh, you're early".
- A neck that tips sideways, for listening and for dozing.
- A right hand that holds a ring overhead, and two hands that close round a pole.
- Knees that fold to sit cross-legged, and a leg that lifts for the dance.
- The lantern, hooked pole and notebook as separate things she can pick up and leave behind. The lantern needs its own small swing.

No retake is needed. She has no model in the game yet, so she isn't in [the looks ledger](../looks.json).

## CH-17 The Gardener — Motion study, six takes
Files: [the study](CH-17-gardener-motion-study-r01.mp4) (30 s), [the turnaround](CH-17-gardener-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-17-gardener-motion-study-face-r01.mp4) (15 s), [the loops](CH-17-gardener-motion-study-loop-r01.mp4) (20 s), [the seedling](CH-17-gardener-seedling-r01.mp4) (15 s) and [two colours](CH-17-gardener-two-colours-r01.mp4) (15 s). Made by Serena's Muse, December 22–23, 2026: the first four on one account and the last two on another. 720 × 960, 24 frames a second, cream backdrop. Stored unchanged. Muse reports that Serena approved every take, that two colours was remade once at her request, and that nothing was bought. Claude Code read all six from stills three times a second (the turnaround twice), with the cuff, walk, watering, kneeling and leaning closer still, and found no cuts except the three between the loops. Times are approximate. Left and right are their own.

**Borrow:**

- **Kneeling to a seedling**, 3.3–6.7 seconds of the seedling take. The left hand gathers the apron first, then the right knee goes down, then the left. The hand keeps hold of the cloth the whole time they're down there.
- **Getting up again**, 11.3–13.3 seconds of the same take. Right foot flat, right hand on the raised knee, a push, and the apron drops back into place. It takes two seconds and shows their age kindly.
- **A better angle**, 4.6–7.8 seconds of two colours. Hands go behind the back, the whole body tips toward the flowers, and the right foot lifts behind to balance. They hold it for two seconds. It matches the pose on the sheet.
- **The change of mind**, 12–15 seconds of two colours. Arms fold, a long doubtful look, a blink, then one brow and one corner of the mouth go up.
- **Turning a cuff**, 16.5–18 seconds of the study, and again at 25.7–27.5. The right hand works at the left cuff while they look down at it. The ochre that shows there is on the sheet too.
- **Come and look**, 23–25.3 seconds of the study. The arms unfold and the right hand opens out to the side, palm up.
- **The walk**, 5.6–11.6 seconds of the loops. Two steps take about a second and a quarter, and the same pose comes round each time, so it loops cleanly. The wrap's tails bob behind the neck.
- **Watering**, 11.6–16.7 seconds of the loops. The can tips from the wrist and elbow, pours for three seconds, and comes down to hang by their side.
- **A quiet rest**, 16.7–20 seconds of the loops. Eyes closed, hands in the lap, and only the head and breath moving.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Quiet neutral | Face, 0–1.7 s |
| Pleased to see you | Face, 2–3.7 s |
| That shouldn't work | Two colours, 1–3 s |
| I rather like it | Face, 7.3–10 s |
| A little embarrassed | Face, 10.5–11.7 s |
| A good colour | None. Use the sheet. |
| Come and look | Face, 13.4–15 s |

**Don't copy:**

- **The sad version of "that shouldn't work"**, 4.3–6.7 seconds of the face take. The forehead folds and the mouth turns right down, which reads as grief. The sheet shows mild doubt, and two colours has it.
- **"A good colour" with the eyes shut**, 12–13 seconds of the face take. It repeats "pleased to see you". On the sheet they're looking down at the colour with the mouth a little open.
- **The full spins in the study**, 10.3–15 and 27.7–29.2 seconds. We asked for a turn to the other side and got a whole circle twice.
- **The apron flaring by itself**, 1–1.7 seconds of the loops, with nobody moving.
- **The hand passing through the seedling**, 7.5–10 seconds of the seedling take. Fingers should reach the soil beside the stem.
- **The last smile in the seedling take**, 13.7–15 seconds. The mouth opens, the cheeks crease and the eyes lose their highlight, so it looks like someone else. Use "come and look".
- **The sparkles over the plants**, 13.5–16 seconds of the loops. Water is enough.

**What their own model will need**, from these takes and the sheets:

- An apron skirt with its own movement that a hand can gather at one side, and that rides over a raised knee without the leg coming through.
- Knees that fold flat enough to kneel on both, and a hip that lets one leg lift behind in a lean.
- Arms that fold across the chest, meet behind the back and reach the ground from a kneel.
- Two short wrap tails at the nape that swing a little late. The top knot stays put.
- Brows that move separately, and a mouth that can lift at one corner.
- A right hand that holds a watering can, and the can as a separate thing with its own tilt.

No retake is needed. They have no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-21 Bramble — Motion study, first four takes
Files: [the study](CH-21-bramble-motion-study-r01.mp4) (30 s), [the turnaround](CH-21-bramble-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-21-bramble-motion-study-face-r01.mp4) (15 s) and [the loops](CH-21-bramble-motion-study-loop-r01.mp4) (20 s). Made by Serena's Muse, December 23, 2026. 720 × 960, 24 frames a second, cream backdrop. Stored unchanged. Muse reports that Serena approved each one, that none was remade and that nothing was bought. Its video limit stopped the last two takes, the missing chisel and making room, so [those were made in Google Flow](#ch-21-bramble--their-own-two-scenes-from-google-flow). Claude Code read all four from stills (once a second for the study, about three every two seconds for the rest), with the pockets, back, side-eye, walk and sanding closer still. The only cuts seen are between the loops. Times are approximate. Left and right are their own.

**Borrow:**

- **Patting the pockets**, 17–22.5 seconds of the study. The body bends from the hips, the shoulders roll forward and the elbows go out so that short arms can reach. The hands pat in turn, not together.
- **Easing the back**, 24.7–27.5 seconds of the study. The right hand goes behind to the small of the back, the chest comes up and the chin lifts. They hold it for two seconds.
- **Looking up**, 22.5–23 seconds of the study. The head comes up first and the shoulders follow.
- **The walk**, 5.4–11.6 seconds of the loops. Two steps take about a second and a third, with short arm swings, and the stiff apron rocks from side to side with each step.
- **Sanding**, 11.6–17.2 seconds of the loops. The left hand holds the plank, the right pushes a folded sheet along the grain and draws it back, and the shoulder does the work.
- **A mug of tea**, 17.2–20 seconds of the loops. Eyes closed, both hands round the mug, boots flat.
- **The back of the apron**, 3.7–5 seconds of the turnaround. Two crossed straps meet at one brass button, as on the sheet.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Workshop neutral | Face, 0–1 s |
| Nearly got this | Study, 18–21 s, or the sanding loop |
| Business as usual | Face, 5–7 s |
| Where is my chisel? | Face, 7.7–9.6 s, for the tilt of the head and the brow only |
| A little, perhaps | Face, 10–11.5 s |
| You remembered | Face, 13–13.5 s |
| Worth keeping | Face, 13.5–14 s |

**Don't copy:**

- **The whites of the eyes**, 7.5–9.6 seconds of the face take. The sheet has solid dark ovals. Turn the head instead of sliding the eyes.
- **The worried "nearly got this"**, 1.9–4.4 seconds of the face take. The brows tip up in the middle and it reads as sadness. The sheet shows concentration, and the bent head in the study has it.
- **The open mouth**, 11.9–13 seconds of the face take. "You remembered" is a small closed smile.
- **The chest pocket changing shape**, 18–22 seconds of the study. It turns into a squiggle while they bend, then comes back.
- **The missing nod**, 23–24.5 seconds of the study. We asked for one and it's barely there.

**What their own model will need**, from these takes and the sheets:

- A bend at the hips with shoulders that roll forward, so the hands reach the big pockets without longer arms.
- A right arm that goes behind the back.
- A stiff apron that rocks as one piece, a moment late, and lies over the knees when they sit.
- Brows that move separately, and a mouth corner that lifts under the moustache. The beard stays almost still.
- Eyes that stay solid, with the head doing the looking.
- Tool handles fixed in the pockets.

No retake is needed. Bramble has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-21 Bramble — Their own two scenes, from Google Flow
Files: [the missing chisel](CH-21-bramble-missing-chisel-r01.mp4) (15 s) and [making room](CH-21-bramble-making-room-r01.mp4) (15 s). Made by Serena in Google Flow, December 23, 2026, from pictures and [one prompt each](../../research/google-flow/CH-21-bramble.md). 1280 × 720, 24 frames a second, cream backdrop, with sound we don't use. Stored unchanged. Claude Code read both from stills twice a second, with the hands, the faces and the stool closer still, and found no cuts. Times are approximate. Left and right are their own.

**Borrow:**

- **Reaching for what isn't there**, 2.5–7 seconds of the missing chisel. The left arm goes out, the hand pats the bare bench, lifts, pats again and stops. The head turns to look a moment after the hand has given up.
- **Who took it?**, 9.5–13.5 seconds of the missing chisel. The chin comes up, the head tips to one side, one brow lifts and one corner of the mouth follows. They hold it for about three seconds. The eyes stay solid because the head does the turning, so use this and not the side-eye in the face take.
- **Noticing a friend**, 1.5–3 seconds of making room. Eyes closed and chin down, then the head lifts and the brows go up with it.
- **Come and sit**, 7.8–10.5 seconds of making room. The left hand lifts off the stool, pats the seat, pats it again and comes home to the knee.
- **The smile at the end**, 13.3–15 seconds of making room. The eyes close into two small curves and the shoulders settle.

**Don't copy:**

- **The stool tipping**, 6–7.3 seconds of making room. The near legs lift off the floor and it lands almost where it started. In the game it should slide a short way with every leg down.
- **The pocket pat in the missing chisel**, 7.5–8.7 seconds. The hand lands on the front of the apron, above the pocket. Use the study.
- **The thumb on the wood**, 0.5–2 seconds of the missing chisel. It's over too quickly, and Bramble stands too straight. The sanding loop has the right bend.
- **The bench**. It's paler and smoother than the one on the sheet, and the plank hangs over its end.
- **The tool handles coming and going** in making room. They stay put on the sheet.

No retake is needed. That completes Bramble's six.

## CH-22 Mallow — Six takes, from Google Flow
Files: [moving about](CH-22-mallow-motion-study-r01.mp4) (15 s), [the turnaround](CH-22-mallow-motion-study-turnaround-r01.mp4) (10 s), [the face](CH-22-mallow-motion-study-face-r01.mp4) (15 s), [rolling dough](CH-22-mallow-motion-study-loop-r01.mp4) (10 s), [the quiet offer](CH-22-mallow-quiet-offer-r01.mp4) (15 s) and [making it worse](CH-22-mallow-made-it-worse-r01.mp4) (8 s). Made by Serena in Google Flow, December 23, 2026, from [these prompts](../../research/google-flow/CH-22-mallow.md). 24 frames a second, cream backdrop, with sound we don't use. The first five are 640 × 360 or 360 × 640. The last is 1280 × 720 and 8 seconds because Flow ran low on credits and switched to a lighter model, Veo 3.1 Lite. Stored unchanged. Claude Code read all six from stills twice a second, with the tray, the rolling pin and the flour closer still. The only cut found is in the face take, at 12 seconds. Times are approximate. Left and right are their own.

**Borrow:**

- **Can't bear to look**, 4.5–9.5 seconds of the quiet offer. The head turns right away to the side, the body follows a little and takes the tray along, and they hold it for about three seconds before the head creeps back. Six pastries stay six throughout.
- **Smoothing the apron**, 7.3–9 seconds of moving about. The chin drops, both hands meet at the waist and slide down and apart.
- **A very small wave**, 10.8–13.2 seconds of moving about. The left hand comes up beside the shoulder with the elbow tucked in, and goes straight back down.
- **Making it worse**, 1.3–5.3 seconds of that take. Eyes closed, the right hand rubs the cheek in small strokes, and a neat white dab becomes a wide smear.
- **They know**, 6–8 seconds of making it worse. They look down at both floury hands, look up, and the mouth goes flat and wobbly. Hold that.
- **The walk**, 2–6.5 seconds of moving about. Short, low steps with quiet arms.
- **The turn**, 0.7–6.5 seconds of the turnaround. The knot, both tails and the crossed straps match the sheet.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Bakery neutral | Face, 0–1.5 s |
| Just a little longer | None. Use the sheet |
| A tiny taste | Face, 4.5–5.7 s |
| A little surprise | Face, 6.5–7.7 s |
| Oh! It worked | Face, 8.5–9.7 s |
| A little more pepper | Face, 10–11.9 s |
| Flour again | Face, 12.5–15 s |

**Don't copy:**

- **The worried "just a little longer"**, 2–4 seconds of the face take. The brows tip up in the middle and it reads as sadness, as Bramble's did. The sheet has them drawn down.
- **The whites of the eyes and the lashes** in the face take and at the end of the quiet offer. Keep solid dark ovals.
- **The rolling pin going up and down.** It presses the dough where it lies and hardly travels. In the game it should roll away and come back. The dough also gets flatter, so the last frame doesn't meet the first.
- **The tray staying close.** It moves sideways with the body and is never really held out. In the game the arms should reach toward the player.
- **The jump closer** at 12 seconds of the face take.

**Missing from the short take:** the second cheek, the dropped shoulders and the helpless smile. The joke lands without them, so they can be animated by hand if we want them.

**What their own model will need**, from these takes and the sheets:

- Hands that reach the cheek, meet at the waist and hold a tray level at both ends.
- A neck that turns far enough to look right away while the tray stays put.
- Brows that pull down as well as lift, and a mouth that can go flat and wobbly.
- Bandana tails and hair ends that follow a moment late.
- Flour on the cheek that can change from a dab to a smear.

No retake is needed. Mallow has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-23 Clover — Seven takes, from the Gemini app
Files: [a question](CH-23-clover-a-question-r01.mp4), [the beetle](CH-23-clover-the-beetle-r01.mp4), [running](CH-23-clover-motion-study-loop-r01.mp4), [walking and waving](CH-23-clover-motion-study-r01.mp4), [four faces](CH-23-clover-motion-study-face-r01.mp4), [three more faces](CH-23-clover-motion-study-face-2-r01.mp4) and [the turnaround](CH-23-clover-motion-study-turnaround-r01.mp4). Made by Serena in the Gemini app, December 23, 2026, from [these prompts](../../research/google-flow/CH-23-clover.md). Each is 10 seconds at 24 frames a second, 1280 × 720 or 720 × 1280, on a cream backdrop, with sound we don't use. Stored unchanged. Claude Code read all seven from stills twice a second, with the skid, the wave, the run, the beetle and the satchel closer still. No cuts found. Times are approximate. Left and right are their own.

**Borrow:**

- **The skid**, 2–3.5 seconds of the question. The arms fly straight out, the front boot lands on its heel, the mouth goes round, and they rock there for most of a second before folding forward. This is Clover in one movement.
- **Hands on knees, leaning in**, 3.5–6 seconds of the question. The whole body tips toward the friend, face wide open.
- **The hop**, about 6.5 seconds of the question. Both boots leave the floor, then they go straight back to hands on knees.
- **Leaving the beetle be**, 1–10 seconds of that take. The hands never leave the knees. A held breath, then a small smile, then the eyes close.
- **The satchel** in the run. It swings out behind and settles late with every stride.
- **The wave**, 6.5–7.7 seconds of walking and waving. The right arm swings straight out to the side and up, and the whole body leans away from it.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Explorer neutral | Four faces, 0–3 s |
| It moved! | Four faces, 3.5–4.7 s |
| Wait. I'm counting. | Four faces, 6–7.2 s |
| Wait, I know! | Four faces, 8.3–10 s |
| I worked it out! | Three more faces, 0–3.3 s |
| Can I look again? | Three more faces, 4–6 s |
| Look how little | Three more faces, 6.5–10 s |

**Don't copy:**

- **The satchel changing hips.** It hangs on the left hip in the walk and on the right in the run, the question and the beetle. The turnaround take shows two satchels at once, at 3.3–3.8 seconds. The sheet's front, side and back views all put it on the left hip, so that's where it goes. The sheet's crouching poses draw it on the other side.
- **The turn.** They face the right edge, jump round to the back at about 4 seconds, and come home by the same side, so we never see their left side. Use its front and back, which match the sheet, and the sheet for the rest.
- **The whites of the eyes and the lashes** in the run, the walk and the turnaround. Keep solid dark ovals, as in the two face takes.
- **The speed.** The run is closer to a jog, and they walk in before the skid. In the game Clover should be quicker than everyone else.
- **The run's join.** The last frame is at a different point in the stride from the first. Cut the loop between two matching footfalls.
- **The beetle walking home.** It goes a few steps toward the leaf's tip, then ends exactly where it began.

They stand and bend to the beetle rather than crouching. That works, and it's easier to animate. The full crouch is on the sheet if we want it.

**What their own model will need**, from these takes and the sheets:

- Knees and hips that bend far enough for hands on knees, and arms long enough to reach them.
- Arms that lift straight out from the shoulder without dragging the vest.
- A satchel and strap of their own that swing late, and hair puffs that bounce a little.
- Brows that pull down and together as well as lift, and eyelids that lower halfway.

No retake is needed. Clover has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-24 Peregrine — Seven takes, from Serena
Files: [out of tune](CH-24-peregrine-out-of-tune-r01.mp4), [a bird's tune](CH-24-peregrine-birds-tune-r01.mp4), [playing](CH-24-peregrine-motion-study-loop-r01.mp4), [strolling and saying hello](CH-24-peregrine-motion-study-r01.mp4), [four faces](CH-24-peregrine-motion-study-face-r01.mp4), [three more faces](CH-24-peregrine-motion-study-face-2-r01.mp4) and [the turnaround](CH-24-peregrine-motion-study-turnaround-r01.mp4). Made by Serena, December 23, 2026, from [these prompts](../../research/google-flow/CH-24-peregrine.md). Each is 10 seconds at 24 frames a second on a cream backdrop, with sound we don't use. Out of tune, a bird's tune and the stroll are 640 × 360. The playing and the faces are 1280 × 720, and the turnaround is 720 × 1280. Stored unchanged. Claude Code read all seven from stills twice a second, with the tuning, the stop, the playing and the turn closer still. No cuts found, though the turn jumps. Times are approximate. Left and right are their own.

**Borrow:**

- **Stopping for a bird**, 1.8–3.5 seconds of a bird's tune. The left boot comes down on its heel and stays there, toe in the air, while the head lifts. Only then does the left hand float out and up to the ear.
- **Listening**, 3.5–10 seconds of the same take. They hardly move. At 7 seconds the eyes close and the smile settles.
- **Tuning**, 2.3–6.8 seconds of out of tune. One brow goes up, the mouth goes wry, and the left hand slides along the neck to the pegs and works there with the head tipped to listen.
- **Playing**, 7.5–10 seconds of the same take. The left hand is back on the neck, the right hand strums, the eyes are closed and the body sways. Use this for the playing hands.
- **The hello**, 7–8.3 seconds of the stroll. The right hand comes up no higher than the shoulder, with the head tipped and a big open smile.
- **The stroll**, 2–6 seconds of the same take. Low, loose steps. The braid, the bells and the scarf's tail follow late.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Trail neutral | Four faces, 0–1.5 s |
| Hold that note | Four faces, 2.5–3.5 s |
| One more time | Four faces, 5–6 s |
| There it is | Four faces, 7–10 s |
| Stay awhile | Three more faces, 3–3.5 s |
| That'll do | Three more faces, 4–6.5 s |
| I know that tune | Three more faces, 7–10 s, with the eyes opened wider, as on the sheet |

**Don't copy:**

- **The playing take's pose.** They stand in front of the stone instead of sitting on it, and the left hand stays up on the pegs for the whole tune. For the seated loop, take the pose from the sheet's "finishing the phrase" and the hands from the end of out of tune. The sway and the strum are still useful.
- **The turn.** As with Clover, they jump round to the back, at about 3.75 seconds, and come home by the same side. We never see their left side. The front, right side and back match the sheet.
- **The clothes in the close-ups.** The sleeves are short, and three more faces adds a band across the jumper and a tassel to the bells. Dress them from the turnaround.

The eyes stayed solid and dark in every take, full length included.

**What their own model will need**, from these takes and the sheets:

- A left hand that holds the neck, travels up to the pegs and also reaches the ear, and a right hand that crosses the body to the strings.
- The lute as its own object, held still enough for both hands to meet it.
- An open coat with panels that part when they sit, and stay clear of the lute.
- A braid with three bells, and a scarf tail, that each swing late.
- Brows that move separately, and eyelids that lower halfway.

No retake is needed. Peregrine has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-25 Fern — Eight takes, from Serena
Files: [the recoil](CH-25-fern-recoil-r01.mp4), [the apology](CH-25-fern-apology-r01.mp4), [good afternoon](CH-25-fern-good-afternoon-r01.mp4), [fanning](CH-25-fern-motion-study-loop-r01.mp4), [walking and touching the hat](CH-25-fern-motion-study-r01.mp4), [four faces](CH-25-fern-motion-study-face-r01.mp4), [three more faces](CH-25-fern-motion-study-face-2-r01.mp4) and [front to back](CH-25-fern-motion-study-turnaround-r01.mp4). Made by Serena, December 24, 2026, from [these prompts](../../research/google-flow/CH-25-fern.md). Each is 10 seconds at 24 frames a second on a cream backdrop, with sound we don't use. The walk and front to back are 720 × 1280 and the rest are 1280 × 720. Stored unchanged. Claude Code read all eight from stills twice a second, with the recoil, the kneeling, the leaf and the hat closer still. No cuts found, but four faces fades between two framings at 2 seconds. Times are approximate. Left and right are their own.

**Borrow:**

- **The recoil**, 1.5–7.5 seconds. The sniff is a deep bend at the waist with a heel lifting. They come up and stand wide-eyed for nearly a second, the face crumples first, and only then do the hands fly up and the left boot kick out. They hold it for two seconds or more. The wait before the kick is the joke, so keep it.
- **The peep**, 7.5–10 seconds of the same take. Boot down, still holding their nose, brows up, sneaking a look at the mushroom.
- **The three bows**, 0.5–7.5 seconds of the apology. Each goes lower than the last, and the third stays down longest. The hat tips with the head and never comes near the floor or the mushroom. A pat of the chest and a contented blink close it, at 8.5–9 seconds.
- **The introduction**, 3.5–8.5 seconds of good afternoon. Kneeling, a slow nod with the eyes shut, then the head tips to listen.
- **Fanning**, from 1 second on. About one stroke a second, all from the forearm and wrist, while the rest of them barely moves.
- **Touching the hat**, 7–9 seconds of the walk. The left hand comes up from the side and two fingers meet the brim. Then the head dips.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Hollow neutral | Four faces, 0–1.5 s |
| How distinguished | Four faces, 2.5–4 s |
| Oh. Dear. | Four faces, 5–6.5 s |
| My apologies | Four faces, 7.5–10 s |
| Let's have a look | The sheet. The clip tips the brows up in the middle, so it looks worried |
| You noticed! | Three more faces, 4–6 s |
| Between us | Three more faces, 7.5–10 s |

**Don't copy:**

- **The eyes in the wide scenes.** The recoil, the apology and good afternoon give them whites, freckles and lines round the nose. The sheet has solid dark ovals and a smooth face. Lines belong only to "Oh. Dear."
- **The long legs** in the walk and front to back. The sheet's legs are about a third shorter below the jumper. Build from the turnaround.
- **The drop to the knees**, 1.3–1.8 seconds of good afternoon. Both knees go down together and the boots leave the floor. Put one knee down, then the other.
- **The leaf on the mushroom.** At the bottom of each stroke it dips over the cap. Leave some air between them.
- **The clothes in the close-ups.** Four faces loses the scalloped hem and laces the boots, and three more faces knits cables into the jumper. The other takes have the jumper right.

The hat stays a hat, and Fern stays a person, in every take.

**What their own model will need**, from these takes and the sheets:

- A wide hat fixed to the head, with room for it to tip forward in a deep bow, and to clear the shoulders when they lean back.
- A deep bend at the waist, with a scalloped hem that can swing away from the trousers.
- Knees that fold all the way to the floor, and boots that fold behind.
- Hands that reach the nose, the chest and the brim, and one that can hold a leaf.
- Brows that tip up in the middle and pull down, eyelids that lower halfway, and a shut, wrinkled face for "Oh. Dear."

No retake is needed. Fern has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-26 Nettle — Three takes, from Serena
Files: [hadn't noticed](CH-26-nettle-hadnt-noticed-r01.mp4) (15 seconds), [had one spare](CH-26-nettle-had-one-spare-r01.mp4) and [you can stay a little longer](CH-26-nettle-stay-a-little-longer-r01.mp4) (10 seconds each). Made by Serena in Flow, December 24, 2026, from [these prompts](../../research/google-flow/CH-26-nettle.md). All three are 640 × 360 at 24 frames a second on a cream backdrop. Stored unchanged. The first resident filmed as one long clip and two short ones. Claude Code read all three from stills twice a second, with the arm fold, the turn, the parcel and the hand on the stone closer still. No cuts found. Times are approximate. Left and right are their own.

**Borrow:**

- **Caught**, 3–6 seconds of hadn't noticed. The right mitten holds the earmuff off the ear while the left toe taps. The eyes open and the mouth goes round, and everything else stays exactly where it was, toe in the air, for well over a second. Then the earmuff drops, the arms come in, the eyes shut, and the head turns away last. The whole cover-up takes less than a second.
- **The toe starting again**, 7.5–8.5 seconds. Arms still folded, face still turned away, and the smile creeps in after the toe does.
- **The goodbye nod**, about 13.5 seconds. Eyes shut, a small dip of the head, then a barely-there smile.
- **The parcel**, 0.5–4 seconds of had one spare. Both hands set it down, one stays behind to nudge it straight.
- **Nothing to see here**, 4.5–9.5 seconds. A look back over the shoulder with one hand still on the parcel, then both mittens into the pockets. The round mouth lasts until the hands are hidden, and only then comes the smile.
- **Making room**, 3–7.5 seconds of you can stay. A shuffle along the stone, one boot and then the other. The left arm opens wide and comes down to rest on the empty place.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Afternoon | The sheet |
| A quiet afternoon | The sheet. The folded arms at 6–7.5 s of hadn't noticed are right, but the frown is milder |
| Caught out | Hadn't noticed, 3.5–5 s |
| Rather nice | Had one spare, 8.5–10 s |
| Deep contentment | Hadn't noticed, 0–3 s, and you can stay, 0–1.5 s |
| Doing something | The sheet |
| You can stay | You can stay, 7.5–10 s |

**Don't copy:**

- **The stepping.** Where they move most, all three hold each pose for two frames. Take the order and the length, and let the game move smoothly.
- **The turn at 12.2 seconds** of hadn't noticed. After two or three steps they flip from facing one way to the other in a single step. Turn them through the front.
- **The parcel's hop**, about 3 seconds in. It tips and lifts off the post when it's nudged. Slide it.
- **The second lavender**, which fades in beside the step at 3 seconds, and the rest of the fence in had one spare. Neither is on the sheet.
- **The thin pale rim round the eyes**, and the freckles. The sheet has neither.

They don't pat the stone. The hand rests there, and it says the same thing more quietly. Either will do.

**What their own model will need**, from these takes and the sheets:

- An earmuff that comes off the collar with the hand and goes back to it.
- Sleeves full enough to fold across a big coat without sinking into it.
- Pockets a mitten can slide into, or a pose that hides the wrist behind the pocket's edge.
- An ankle that taps on its own, with the heel down.
- A coat that opens over the knees when they sit.
- Hands that can hold a parcel and a cup.

No retake is needed. Nettle has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-18 The Cartographer — Three takes, from Serena
Files: [checking the fold](CH-18-cartographer-checking-the-fold-r01.mp4) (15 seconds), [letting them lead](CH-18-cartographer-letting-them-lead-r01.mp4) and [an unhurried lunch](CH-18-cartographer-unhurried-lunch-r01.mp4) (10 seconds each). Made by Serena in Flow, December 24, 2026, from [these prompts](../../research/google-flow/CH-18-the-cartographer.md). All three are 640 × 360 at 24 frames a second on a cream backdrop. Stored unchanged. Claude Code read all three from stills twice a second, with the fold, the walk and the pointing closer still. No cuts found. Times are approximate. Left and right are their own.

**Borrow:**

- **The fold**, 0.5–7.5 seconds of checking the fold. Half closed, open again, and a long look with the brows down. Then the whole map opens wide, folds in on itself, and gets pressed flat. The win comes last: eyes shut, chin up, map held out in front of them like a certificate.
- **The map going away**, 8–9 seconds. Right hand to the right-hand lower pocket, and one pleased pat.
- **The hello**, 12–15 seconds. The left hand comes up open to shoulder height and rocks a little from the wrist.
- **The pointing**, 0.8–4.5 seconds of letting them lead. The arm goes up fast and sure. The head comes round to the friend, and the arm stays out for about two seconds, forgotten, before it drops. That wait is the joke, so keep it.
- **After you**, 5–6 seconds. The other hand opens low, palm up, and then they go.
- **Working out the sandwich**, 0–4.5 seconds of lunch. The head tips one way and then the other, the sandwich turns, and they lean down to it.
- **Fancy that**, 6.5–9.5 seconds. The head lifts, the mouth goes round for a good second, and the smile takes its time. The sandwich never moves.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| Easy neutral | Letting them lead, 5–5.5 s |
| Good to see you | Checking the fold, 12–15 s |
| Checking the fold | Checking the fold, 2–3.5 s. The sheet's lids are lower |
| Best of three? | The sheet |
| There I go again | Letting them lead, 4.5–5 s |
| Fancy that | Lunch, 6.5–7.5 s |
| I'll come along | Letting them lead, 8.5–10 s |

**Don't copy:**

- **The second braid.** From about 9.8 to 12 seconds of checking the fold, another one hangs down their back. There is one braid, in front of the right shoulder.
- **The scarf changing sides**, 1.3–2.2 seconds of letting them lead. It flies out on the left and then comes back on the right. Both ends hang on the right.
- **The map changing size** as it opens. Pick one size and one set of folds.
- **The stepping** in the fold and the pointing. The walks in both takes are smooth.
- **The pencils.** All three takes follow the picture they were given, with three in the open end of the tube. The turnaround has two, tucked in the hair behind a closed tube, so build that.

**What their own model will need**, from these takes and the sheets:

- A braid and two scarf ends that swing separately and settle late, clear of the strap, the tube and the arm.
- A tube fixed to the back that stays out of the hair when the head tips.
- A map in two or three shapes, open, half folded and folded, swapped while the hands cover it.
- Hands that can point, open flat, and hold a map or a sandwich between them.
- Brows that pull down together and tip up in the middle.

No retake is needed. The Cartographer has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## CH-27 Wisp — Three takes, from Serena
Files: [behind the tree](CH-27-wisp-behind-the-tree-r01.mp4) (15 seconds), [a moth nearby](CH-27-wisp-moth-nearby-r01.mp4) and [a little while together](CH-27-wisp-little-while-together-r01.mp4) (10 seconds each). Made by Serena in Flow, December 24, 2026, from [these prompts](../../research/google-flow/CH-27-wisp.md). All three are 640 × 360 at 24 frames a second. The moth is on dusk blue and the other two are on cream. Stored unchanged. Claude Code read all three from stills twice a second, with the dimming, the hiding and the nightcap closer still. No cuts and no held frames found. Times are approximate. Left and right are the picture's.

**Borrow:**

- **The float.** Always a slow bob, never quite still. The body tips the way it's going, the fringe streams out behind, and both come level after it stops. This is Wisp's walk.
- **The peep**, 0–3.5 seconds of behind the tree. The whole body tilts to look, curl and all, before any of it moves out.
- **Seen**, 5–8.5 seconds. A slow blink, a tiny round mouth, and the amber goes down over about two seconds until only a trace is left. The warm patch on the floor goes with it. They hang there, and it creeps back after the next blink.
- **Lighting up**, 5–6.5 seconds of a moth nearby. The light starts in the fringe and the lowest layers, climbs to the face, and spreads on the floor underneath. The eyes close once it reaches them.
- **Following the moth**, 1–3 seconds of the same take. The body turns first, and the flaps and the fringe swing round after.
- **The nightcap**, 3.5–5.5 seconds of a little while together. The curl leans, folds over the forehead, and flops down one side. The eyelids close as it lands.

**Which take for each face on the sheet:**

| Face | Where |
|---|---|
| At rest | Behind the tree, 4–5 s |
| Shy wonder | A moth nearby, 2–5 s |
| Startled and dimmed | Behind the tree, 6.5–8 s. The sheet's felt goes greyer |
| Little gladness | A moth nearby, 6–10 s |
| Uncertain tilt | Behind the tree, 2.5–3 s and 9.5–10.5 s |
| Quiet attention | The sheet |
| Sleepy tuft | A little while together, 5.5–10 s, for the timing. Take the shape from the sheet, where the hood comes down over the brow |

**Don't copy:**

- **Going behind the tree and coming back out on the same side**, 13–15 seconds. The prompt asked for the other side. The game can send them all the way round.
- **The glow getting brighter on the floor as they fall asleep**, from 5 seconds of a little while together. It should sink to an ember.
- **The curl's end crossing from one side to the other** as it falls, about 4.5–5 seconds. Pick one side.
- **The rabbit.** They stand in for a sleeping hatchling, as on the sheet.

**What their own model will need**, from these takes and the sheets:

- No skeleton like the residents'. One body that floats and tilts, with a short chain of bones in the curl, enough to stand up and to fold right over.
- Layers of felt that lag a little, two flaps that swing, and a fringe that streams. The hatchlings' shared follow-through is worth trying here first.
- An amber light inside the lower layers that can go from almost out to filling the face, with a matching glow on the ground. Brightness only, never a new colour.
- Eyelids that close to a line and to a happy curve, and a mouth that can go from a dot to a small round O.

No retake is needed. Wisp has no model in the game yet, so they aren't in [the looks ledger](../looks.json).

## First implementation check
Prototype one small loop, starting with Bramble's lift and listening pause. Compare silhouette and timing at normal game zoom and on a phone before calling it ready. No new game assets were created by this handoff.

[The Animation Workshop](../../research/animation-workshop.md) makes this a standing step (adopted, D-071).
