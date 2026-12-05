# P3-04C — Busy planet stress test: Babylon.js and PlayCanvas

**Status:** complete. The founder ran Busy planet in both engines on iPhone on December 4, 2026, PlayCanvas first, and reported "Done". Both engines ran with no errors. By measurement PlayCanvas was smoother again, with more frames and far fewer slow ones. Asked afterwards, the founder first named Babylon.js as smoother, then clarified that they weren't sure: walking simply felt easier in it. The engines move the doll at the same speed. A shared defect, fixed on December 5, could make walking look slow on one run and not another. Babylon.js prepared the dolls faster again. PlayCanvas stays the lead candidate. No engine is selected, and Gate 2 stays open.
**Authority:** the founder's assignment of December 4, 2026 ("do P3-04C, the busy-planet stress test"), within the [D-005](../../../design/decisions.md) authorization for private comparative prototypes. No spending, infrastructure or engine selection.
**Baseline:** [P3-04A](P3-04A-planet-doll.md), accepted. The jog cycle, [P3-04B](P3-04B-jog-assignment.md), stays on hold.

## Why this test

In P3-04A, PlayCanvas was steadier on the founder's iPhone in all three runs, and Babylon.js prepared the doll faster. The baseline scene is light, so both engines stayed well above 30 fps. This test loads the same planet more heavily, in the way the game will: more scenery and more animated characters at once. It shows whether the gap widens, holds or closes under load.

## What was built

The source is in [experiments/phase-3/gate-2/planet-doll](../../../experiments/phase-3/gate-2/planet-doll/README.md). The **Busy planet** variant sits beside the baseline on the same page. The menu offers both engines in both variants, with Busy planet first.

| | Planet (baseline) | Busy planet |
| --- | ---: | ---: |
| Trees in the groves | 32 | 68 |
| Bushes | 46 | 92 |
| Dolls | 1 | 3 |
| Stage triangles (planet and scenery) | 88,172 | 129,092 |
| Triangles per doll | 195,675 | 195,675 |
| Triangles in the scene | 283,847 | 716,117 |

- **Denser groves.** The baseline scenery is unchanged in Busy planet: its mesh is byte-identical to the baseline, checked by hashing both builds. A second pass of the same seeded builder then adds trees at 1.3 m spacing, down from 2.3 m. It also adds bushes, kept 0.8 m apart. Both stay off the paths and away from the four places. The baseline builder asks for 34 trees and places 32, so the busy groves hold 2.1 times as many.
- **Two wandering dolls.** Both copies come from the one doll embedded in the page, so the page did not grow. Each copy has its own skeleton and animation state, and shares geometry and materials. One copy walks the loop of places one way and the other walks it the opposite way. Each pauses at every place, for 3.5 s and 5 s. Their Walk and Idle cycles start a third and two thirds of the way through, so no two dolls move in step. They walk at the player's speed and clip rate, with the same shared walking and push-back code.
- **Getting past the bench.** The dock bench and the pond leave a gap narrower than the doll's clearance. A wanderer heading straight for the cottage jammed there in simulation. A wanderer that makes no progress for half a second now veers aside for 1.2 s and then heads on. In a 10-minute simulation, both wanderers lapped steadily: 36 and 33 arrivals, about one veer per lap. The player's doll is steered by hand and is unaffected.
- **Matched across engines.** The variant keeps the baseline's lights, camera, 30-second test and results card. The copies receive shadows but cast none in either engine, so the shadow map still covers only the player's doll, as in the baseline. They use each engine's normal frustum culling. Babylon's player doll keeps its baseline setting, which draws it even off-screen.
- **Results card.** It names the variant and gives the doll, tree and bush counts. It also gives the scene's triangle count, worked out from the shared geometry and the doll file, so it is the same number in both engines. Babylon's own per-frame triangle counter was left out: it includes the shadow pass, and PlayCanvas's release build has no equivalent, so the two figures would not be comparable.

## Published page

Private artifact **Planet doll test**, slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b`, <https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>, owner-only.

- Version `1796412686-928d`, build `planet-0e9d43c690`, replacing `1796394870-6fa3` (build `planet-83c6eff0e2`). This is the build the founder tested.
- Version `1796430278-58ff`, build `planet-5509e6be09`, published December 5 with the leg-pace fix only. Page 14,651,636 bytes, SHA-256 `b80cbb2fdebea8cf38e434945b91f7b787a9e3af18bd46d150bd93f974b70632`, confirmed on the server.
- One self-contained page, 14,651,520 bytes (under the 16 MiB limit), SHA-256 `42ca0e4d4806c276badf63a613d6e00f45b275a76512833aef7eef53830bf3e9`. After publishing, the server listed that size and hash for the live file.
- Doll: `h-doll-light.glb`, SHA-256 `08640765…a1ace0`, verified before building. All five files in `assets/doll` matched their recorded hashes.

The baseline variant changed in only two ways: its results card gains the variant, count and triangle lines, and its menu buttons are relabelled. Its scene, timing and controls are the same as the accepted P3-04A build.

## Evidence

### Founder iPhone run (December 4, 2026)

The founder ran build `planet-0e9d43c690` (artifact version `1796412686-928d`) in the Claude iOS app (`Claude/1.261123.51`, iPhone OS 18.7), on the same phone and screen as P3-04A: 375 × 571 at 2×, drawn at 750 × 1142, on LTE. PlayCanvas ran first, at 2:28 PM, and Babylon.js second, at 2:30 PM. The figures are copied from the results cards in the founder's screenshots. Each engine was run once.

| Busy planet | Babylon.js 9.38.0 | PlayCanvas 2.24.2 |
| --- | --- | --- |
| Average frame rate, 30-second test | 35.1 fps (1,054 frames) | 39.4 fps (1,184 frames) |
| Typical frame (median) | 27.0 ms | 25.0 ms |
| Slowest 5% of frames | 38.0 ms | 34.0 ms |
| Worst frame | 142 ms | 82 ms |
| Frames slower than 30 fps | 13.0% | 3.5% |
| Draw calls per frame | 30 | 40 |
| Engine start to world built | 204 ms | 149 ms |
| Three dolls prepared in engine | 602 ms | 1,789 ms |
| Doll unpacked from the page | 135 ms | 96 ms |
| Doll fingerprint | matches | matches |
| Errors | none | none |

"Page open to first picture" (16.5 s for PlayCanvas, 8.2 s for Babylon.js) includes time on the menu, as in P3-04A, so it isn't a loading measurement. The two engines count draw calls differently, so those figures are not comparable with each other.

**Founder report (founder-confirmed).** "Done", with the four screenshots. The battery went from 70% to 68% across the two runs.

The four questions about feel were not answered at the time. The founder didn't see them: they sit on the menu below the engine buttons, so on a phone the test starts before they come into view, and the message announcing the test didn't repeat them. They were asked in chat on December 5, and the founder answered:

- **Which felt smoother with the crowd about?** "Babylon".
- **Livelier, or just busier?** "Busier but only because they're the same person doing the same thing, will probably be livelier with the residents and wildlife and other things".
- **Anything stutter, pop in, go blank or reload?** "No".
- **Did the phone get warm?** "Yes".

**The founder's clarification (December 5).** "Idk if it was actually smoother but walking was a lot easier it's slower in the Play one." The founder is not sure Babylon.js was smoother. The difference they noticed was in walking: it felt easier in Babylon.js, and slower in PlayCanvas.

**Walking speed checked against the code.** The two engines move the doll at the same speed:

- Both hand the shared walking code the real time between frames, capped at 0.1 s. Babylon.js's step comes from the page clock in its adapter. PlayCanvas's comes from its application tick (`playcanvas` 2.24.2: the frame time, clamped to `maxDeltaTime` 0.1, times a `timeScale` of 1).
- At the phone's 35–40 fps the cap never applies, so the doll covers about 1.0 m/s at full stick in both.

An attempt to confirm this with a timed walk in headless Chromium failed. Software rendering ran at 4–7 fps, below the cap, which made the two engines equal for the wrong reason, and a controlled-clock version did not hold page time steady. The equal speed is established by code inspection, not by measurement.

**A shared defect found on the way.** The walk clip's pace was fixed at the moment walking began: 2.8 times the clip's own speed at a full push, and half that for a push of half or less. A thumb that starts gently, as it usually does, left the legs at half pace for the whole walk while the doll moved at full speed. Whether that happened depended on the first touch, not on the engine, so it can make one run look sluggish and the next look normal.

This was fixed on December 5: the clip's pace now follows the stick throughout. In a headless check, both engines and both variants played 1.4 at a gentle push, 2.8 after a full push and 1.0 once stopped, with no errors. The engines' own speed calls (`speedRatio` in Babylon.js, `anim.speed` in PlayCanvas) were checked by code inspection.

**What remains unexplained.** The founder's sense that walking was easier in Babylon.js is not explained by the engines' walking speed. Two hypotheses, both untested:

- The leg-pace defect struck the PlayCanvas run and not the Babylon.js one.
- PlayCanvas ran first, while the founder was still finding their way through the denser groves, where trees push the doll back.

**Against the baseline.** The closest baseline is the third P3-04A run: build `planet-83c6eff0e2`, same phone and app, also PlayCanvas first.

| | Babylon.js, baseline → busy | PlayCanvas, baseline → busy |
| --- | --- | --- |
| Average frame rate | 39.8 → 35.1 fps (−12%) | 52.0 → 39.4 fps (−24%) |
| Typical frame | 25.0 → 27.0 ms | 18.0 → 25.0 ms |
| Slowest 5% | 34.0 → 38.0 ms | 26.0 → 34.0 ms |
| Worst frame | 41 → 142 ms | 51 → 82 ms |
| Frames slower than 30 fps | 4.9% → 13.0% | 0.1% → 3.5% |
| Doll(s) prepared | 423 → 602 ms | 648 → 1,789 ms |

**Inference.** The scene carried 2.5 times the triangles of the baseline, and two more skinned, animated dolls. Under that load:

- PlayCanvas still delivered more frames: 12% more, down from 31% in the baseline run. It lost more of its average than Babylon.js did. Part of its baseline lead in average frame rate therefore didn't hold once the scene got heavy.
- On steadiness, which is what a player feels as stutter, the gap widened. Babylon.js had nearly four times PlayCanvas's share of slow frames (13.0% against 3.5%), and a worst frame of 142 ms against 82 ms.
- Babylon.js prepared the three dolls about 1.2 s faster, continuing its lead on preparation from every P3-04A run.
- Neither engine held 60 fps or 40 fps on this phone at this load. Both stayed above 30 fps on average, so the scene remained playable.

This is one run per engine, with thermal state uncontrolled. Babylon.js ran second, on a phone warmed by the first test, which may account for part of its slow-frame share. In P3-04A, though, PlayCanvas kept its lead in steadiness when Babylon.js ran first, so running order is unlikely to reverse this result.

### Measured locally

This was measured in headless Chromium with software rendering (SwiftShader) and no GPU, on build `planet-0e9d43c690` and the build just before it, which differed only in the triangle line. Frame rates there say nothing about phones and are not evidence.

| | Babylon.js 9.38.0 | PlayCanvas 2.24.2 |
| --- | --- | --- |
| Busy planet loads, no page errors | yes | yes |
| Doll fingerprint | matches | matches |
| Both wanderers walking after 10 s | yes | yes |
| Draw calls, start view, Busy planet | 30 | 28 |
| Draw calls, start view, baseline | 16 | 9 |
| Baseline still loads, no page errors | yes | yes |

The wanderers covered less ground in Babylon (1.3–2.1 m in 6 s, against 3.9–4.0 m in PlayCanvas). Software rendering ran Babylon at about 4 fps, below the 10 fps at which the shared code caps each frame's step. A phone frame rate won't reach that cap.

### Observed in local renders

In the wander and planet views, both engines draw the denser groves and both wandering copies. One copy stood by the cottage door and one by the pond. Culling did not hide them. The copies' positions differed between the engines in these captures because of the frame-rate cap above.

### Not checked

- The page in the artifact viewer emulation. The delivery path is unchanged from the accepted build, and the founder's run confirmed it on the phone.
- A second founder run with Babylon.js first. It was offered as optional. It isn't needed for the result above, for the reason given there, and is not planned unless the founder wants it.

## Testing protocol (founder, iPhone)

The page's menu carries these steps:

1. Open Busy planet in PlayCanvas and wait for the dolls.
2. Wander for a minute, find the other two dolls, and try Planet to see all three.
3. Tap Run test and leave the phone alone for 30 seconds.
4. Copy the results and send them, then do Babylon.js the same way.
5. If the founder is willing, repeat later with Babylon.js first.

Then four questions, answered in the founder's own words:

- Which engine felt smoother with the crowd about?
- Did the planet feel livelier, or just busier?
- Did anything stutter, pop in, go blank or reload?
- Did the phone get warm?

## Conclusion and next step

**Research ordering.** PlayCanvas stays the lead candidate and Babylon.js the alternate.

- PlayCanvas led on measured frame delivery in all four runs, and on steadiness under load.
- Babylon.js led on model preparation in every run.

On December 5, after the founder's first answer, this record briefly treated the two engines as equals. The founder's clarification removed the reason: they are not sure Babylon.js was smoother, and the walking difference they noticed does not come from the engines. This remains a research ordering. No engine is selected, and Gate 2 stays open.

**For the next comparison page.** Time free play as well as the scripted test, so that the numbers cover what the founder actually feels. That change is cheap and shared by both engines. It belongs in the next test page built for the comparison, and it is not queued on its own.

**On the crowd.** The founder found the planet busier rather than livelier, because the wanderers are copies of one person doing one thing. They expect residents, wildlife and other varied life to make it feel lively. That is a design observation, not an engine result. It fits the game's planned cast.

Neither engine came near 60 fps with three full-weight dolls. That points at the doll's weight more than at either engine. A slimmed doll would be the larger lever, and it stays with issue #7, unauthorized. Nothing further in this comparison is queued. The jog cycle, P3-04B, waits for the founder's go.

## Unresolved

- The three dolls are 587k triangles between them. That is far above any likely production budget, and it is what this test is meant to load. Production slimming stays with issue #7 and remains unauthorized.
- Wanderers don't avoid each other or the player's doll; they can pass through one another. That has no bearing on rendering load.
- The thermal state of the phone is not controlled; running order is varied instead, as in P3-04A.
