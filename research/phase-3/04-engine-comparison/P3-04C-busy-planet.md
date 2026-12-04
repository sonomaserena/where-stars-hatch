# P3-04C — Busy planet stress test: Babylon.js and PlayCanvas

**Status:** built, checked locally and published, December 4, 2026. Waiting for the founder's iPhone runs. No phone results yet.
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

- Version `1796412686-928d`, build `planet-0e9d43c690`, replacing `1796394870-6fa3` (build `planet-83c6eff0e2`).
- One self-contained page, 14,651,520 bytes (under the 16 MiB limit), SHA-256 `42ca0e4d4806c276badf63a613d6e00f45b275a76512833aef7eef53830bf3e9`. After publishing, the server listed that size and hash for the live file.
- Doll: `h-doll-light.glb`, SHA-256 `08640765…a1ace0`, verified before building. All five files in `assets/doll` matched their recorded hashes.

The baseline variant changed in only two ways: its results card gains the variant, count and triangle lines, and its menu buttons are relabelled. Its scene, timing and controls are the same as the accepted P3-04A build.

## Evidence so far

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

### Not yet checked

- Any phone run.
- The page in the artifact viewer emulation. The delivery path is unchanged from the accepted build, but this version wasn't opened there.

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

## Unresolved

- The three dolls are 587k triangles between them. That is far above any likely production budget, and it is what this test is meant to load. Production slimming stays with issue #7 and remains unauthorized.
- Wanderers don't avoid each other or the player's doll; they can pass through one another. That has no bearing on rendering load.
- The thermal state of the phone is not controlled; running order is varied instead, as in P3-04A.
