# P3-04A — Planet doll test: Babylon.js and PlayCanvas

**Status:** accepted by the founder, December 4, 2026 ("I'd say this was pretty successful"), after three iPhone runs on builds `planet-9a16375ede`, `planet-89d287e1bc` and `planet-83c6eff0e2`. Both engines ran smoothly. PlayCanvas was steadier in all three runs, and Babylon.js readied the doll faster. Acceptance covers this test only: Gate 2 stays open, and no engine is selected.
**Date:** December 4, 2026.
**Authority:** founder authorization of December 4, 2026, item 5 ([D-005](../../../design/decisions.md)). It covers private comparative prototypes on Claude-hosted pages with non-sensitive test data. It does not cover spending, production implementation or architectural commitment.

## Why this test

The round planet is now a fixed requirement ([D-001](../../../design/decisions.md)), so the engine comparison has to show how each candidate carries the defining experience: a doll you care about, walking over the curve of a small world until home sinks behind the horizon and comes back round. This test puts the same doll on the same planet in both web engines, so that differences come from the engine and not from the scene.

## What was built

The source is in [experiments/phase-3/gate-2/planet-doll](../../../experiments/phase-3/gate-2/planet-doll/README.md).

- **The stage.** Both engines draw one shared, deterministic scene: a 7 m planet and a stage of about 88k triangles in all. The stage holds a cottage, a pond and jetty, a telescope hill, an orchard, about 30 trees in loose groves, bushes and flower patches.
- **Movement and camera.** Walking on the sphere, obstacle push-back, and a camera that keeps the surface "up" and never enters the cottage are all shared.
- **The doll.** The test uses a light copy (`h-doll-light.glb`, SHA-256 `08640765…a1ace0`, 13,235,220 bytes) made under [D-007](../../../design/decisions.md) from the frozen doll (`h-doll.glb`, SHA-256 `bc65c7fd…4bb5`, 49,905,296 bytes, unchanged). The copy travels inside the page, gzip-compressed and base64-encoded, and the page checks its fingerprint after unpacking.
- **The page.** It has a menu, the two engine views, a 30-second scripted test and a results card with a Copy button.
- **Engine-specific deviations.** Each is needed to keep the two outputs equivalent, and each is documented in the experiment README: triangle winding (Babylon), light-unit calibration, and how the shadow component is imported (Babylon).

The page is published as a private artifact, **Planet doll test**, at <https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>, now at version `1796394870-6fa3`, build `planet-83c6eff0e2`: one self-contained page. The first tested version was `1796392480-4121`, build `planet-9a16375ede`. The first version, `1796386330-c96e`, carried the full 66 MB doll. It is visible only to the owner.

## Evidence so far

The headings below separate what was measured, what was observed and what is inferred.

### Founder iPhone test (December 4, 2026)

The founder ran the full protocol on build `planet-9a16375ede` (artifact version `1796392480-4121`) in the Claude iOS app (`Claude/1.261123.51`, iPhone OS 18.7). The user-agent string doesn't name the model. Earlier records name the founder's test phone as an iPhone SE (2nd generation). The screen was 375 × 571 at 2× (drawn at 750 × 1142).

These figures are copied from the page's results card. Each engine was run once.

| | Babylon.js 9.38.0 | PlayCanvas 2.24.2 |
| --- | --- | --- |
| Average frame rate, 30-second test | 47.1 fps (1,415 frames) | 54.1 fps (1,623 frames) |
| Typical frame (median) | 21.0 ms | 19.0 ms |
| Slowest 5% of frames | 26.0 ms | 21.0 ms |
| Worst frame | 110 ms | 40 ms |
| Frames slower than 30 fps | 0.4% | 0.1% |
| Draw calls per frame | 16 | 12 |
| Engine start to world built | 104 ms | 115 ms |
| Doll prepared in engine | 391 ms | 1,695 ms |
| Doll unpacked from the page | 78 ms | 90 ms |
| Doll fingerprint | matches | matches |
| Errors | none | none |

The card's "page open to first picture" (15.5 s and 37.8 s) includes the time spent on the menu before an engine was tapped, so it isn't a loading measurement.

**Second run (build `planet-89d287e1bc`, same phone and app, December 4, 2026).** This time PlayCanvas ran first and Babylon.js second, the reverse of the first run.

| | Babylon.js | PlayCanvas |
| --- | --- | --- |
| Average frame rate | 43.7 fps (1,312 frames) | 51.5 fps (1,546 frames) |
| Typical frame | 22.0 ms | 20.0 ms |
| Slowest 5% | 30.0 ms | 25.0 ms |
| Worst frame | 63 ms | 53 ms |
| Frames slower than 30 fps | 1.8% | 0.1% |
| Draw calls | 16 | 15 |
| Doll prepared in engine | 401 ms | 1,549 ms |

PlayCanvas stayed ahead on every frame measure with the order reversed, so running order doesn't explain its lead. Both engines ran a little slower than in the first run. Babylon.js again prepared the doll about 1.1 s faster.

**Founder observations (founder-confirmed).**

- Both engines worked, and the founder noticed no difference between them.
- The walking is very slow in both. That comes from the shared design, not from either engine.
- Camera drag and pinch are too sensitive in both: a slight shake turns or zooms the view. This is also shared.
- The quality is "fantastic", with refinement expected later.

**Inference.** On this phone and scene, PlayCanvas delivered about 15% more frames, a tighter slowest-5% figure and a much milder worst frame. Babylon.js prepared the doll about 1.3 s faster. Both stayed well above 30 fps. Neither held the display's 60 fps at 2× pixel ratio.

The margin comes from one run per engine. Thermal state and background activity were not controlled, although PlayCanvas ran second, on a phone already warmed by the first test.

**Changes after the test.** These are shared by both engines, in version `1796393861-dc0c`, build `planet-077d62ea64`:

- **Walk.** It is quicker: clip rate 2.2 with ground speed 35% ahead of the stride, about 0.69 m/s, up from 0.33. A round trip now takes about a minute, at the cost of slight foot slide. A proper brisk walk or run clip would need separately authorized animation work.
- **Menu buttons.** The founder reported that both engine buttons took "a little wrestling" to start, and a long press selected the button text instead. The cause is shared and is not an engine difference: the script that wires up the buttons sat after the 14.6 MB of packed data, so the menu was visible before it worked. In version `1796394166-651f`, build `planet-89d287e1bc`, the script comes before the data, and a tap during delivery shows "Still receiving the test…" and starts by itself. The buttons no longer select text. A test that delivered the page slowly confirmed this: a tap made mid-delivery started the engine with no error.
- **Walk pace, second step.** After the second run the founder found the walk "still a little slow" and pointed to the earlier prototype as the preferred pace (D-008). In version `1796394870-6fa3`, build `planet-83c6eff0e2`, the clip rate is 2.8 and ground speed runs 55% ahead of the stride, about 1.0 m/s, a lap in about 45 s. Foot slide is now visible and is accepted for this test. The pace the founder wants needs a jog cycle authored for the doll.
- **Camera gestures.** They are calmer: a 12 px dead zone before turning, an 8% threshold before zooming, and gentler response. In an automated check, a 7 px drag was ignored and an 80 px drag turned the camera.

**Third run (build `planet-83c6eff0e2`, same phone and app, December 4, 2026).** PlayCanvas ran first, at 6:40, and Babylon.js second, at 6:41.

| | Babylon.js | PlayCanvas |
| --- | --- | --- |
| Average frame rate | 39.8 fps (1,195 frames) | 52.0 fps (1,559 frames) |
| Typical frame | 25.0 ms | 18.0 ms |
| Slowest 5% | 34.0 ms | 26.0 ms |
| Worst frame | 41 ms | 51 ms |
| Frames slower than 30 fps | 4.9% | 0.1% |
| Draw calls | 16 | 9 |
| Engine start to world built | 167 ms | 89 ms |
| Doll prepared in engine | 423 ms | 648 ms |
| Doll unpacked from the page | 105 ms | 90 ms |
| Doll fingerprint | matches | matches |
| Errors | none | none |

The "page open to first picture" figures (42.6 s for PlayCanvas, 13.2 s for Babylon.js) again include time on the menu. The PlayCanvas figure also includes receiving the 15 MB page over LTE, because it ran first after opening. Neither is a loading measurement.

Babylon.js had its lowest average and its highest share of slow frames so far. It ran second, on a phone warmed by the first test, which may account for some of the drop. Its worst frame was milder than PlayCanvas's this time, the only measure on which it led in any run. PlayCanvas prepared the doll in 648 ms, well under its earlier 1.5–1.7 s, so the preparation gap narrowed to about 0.2 s. The cause of that change is not known.

**Founder observations, third run (founder-confirmed).** The walk "seems much faster". The founder agrees that a brisk walk or run cycle is the next step for movement, when it comes up. Otherwise "it's pretty good", and the founder judged the test "pretty successful".

**Across the three runs.** PlayCanvas averaged 51.5–54.1 fps with 0.1% slow frames every time. Babylon.js averaged 39.8–47.1 fps with 0.4–4.9% slow frames. PlayCanvas led on average frame rate, typical frame and slow-frame share in every run, whichever engine went first. Babylon.js prepared the doll faster in every run, by between about 0.2 and 1.3 s. Thermal state was not controlled in any run.

### Measured locally

This is headless Chromium on a server with software rendering (SwiftShader) and no GPU. Frame rates from this setup say nothing about phones and are not evidence.

| | Babylon.js 9.38.0 | PlayCanvas 2.24.2 |
| --- | --- | --- |
| Draw calls, start view | 16 | 9–16 (PlayCanvas counts vary between runs) |
| First frame after page load | about 4.3–5.1 s | about 4.1–5.5 s |
| Doll fingerprint check | matches | matches |
| Page errors | none | none |

Bundle sizes are 3.9 MB for Babylon and 2.1 MB for PlayCanvas, before compression.

### Checked in the artifact viewer

The menu renders. Opening an engine loads its code from the artifact. The doll downloads and decodes, and the fingerprint check passes. The 3D view itself could not be drawn there, because that check runs without WebGL. This is a limit of the check, not of the page.

### Observed in local renders

These are observations, not a verdict:

- **Matched surfaces.** After calibration, the cottage wall and the grass render within about 5% of each other in the two engines.
- **Skin.** The doll's skin reads darker and flatter in Babylon. PlayCanvas shows more sheen on the cheeks and nose.
- **Hair.** Babylon's hair shows more fine, sparkly noise. PlayCanvas's is softer.
- **Shadows.** Both show the doll's shadow.

All of this may look different on a real phone GPU.

### Founder observations

**Loading.** On the first version, the founder's iPhone was still loading after more than six minutes, so the founder stopped. The cause was not diagnosed on the phone. The likely causes are the 66 MB download and the doll's two 4096 px textures. The light copy cuts the download to about 18 MB, and the loading screen now shows megabytes received and flags a stalled connection after 20 seconds. Locally, the doll is ready about 0.7–1.4 s after the engine starts, against 2.5–3.6 s with the full doll.

**Stuck on "Starting…".** On the light-copy version (`1796388386-5257`), the founder's iPhone SE (2nd generation) again never got past the page's first status line, "Starting…". This was in Safari on claude.ai, on LTE through two different carriers, after the founder had freed storage. That line comes before the doll download, so the engine code itself never started. Neither storage nor bandwidth explains it. A page defect hid the cause: the error banner sat underneath the loading panel. Version `1796392001-852e` (build `planet-1d38e1c225`) makes three changes:

- Every failure is shown on the loading panel, together with the browser's details.
- The engine code is fetched like any other file, with a progress display.
- The page tries three ways of starting the code, in this order: a blob module, an inline module, then a direct module import.

In the artifact viewer check, the first way started the engine and the doll downloaded. Whether the same holds on the iPhone is untested.

**HTTP 403 on iPhone: the cause.** On version `1796392001-852e` the new error display showed the reason, in Safari (iOS 18.7, desktop-site mode) and in the Claude iOS app alike: `Could not download the engine code (./babylon-app.js): HTTP 403`, and the same for PlayCanvas.

A probe in the artifact viewer emulation (December 4, 2026) showed how the host authorizes a page's own separate files. It uses a credentialed request: with cookies the request returned 200; with `credentials: 'omit'` it returned 403, for both JSON and JavaScript. The page runs in an embedded cross-site frame, and iPhone browsers block cookies there. So on iPhone every relative file request is refused, and only the page document itself loads.

This is a property of the hosting route, not of either engine or of the founder's phone. It explains all three failed attempts. Version `1796392480-4121` (build `planet-9a16375ede`) is a single self-contained page of 14.6 MB, under the 16 MiB limit, holding:

- both engine bundles, gzip-compressed and base64-encoded
- the light doll, packed the same way

In the viewer it makes no requests besides the page itself, and the engine starts.

**Consequence for later phone tests on this route.** Anything an iPhone test needs must travel inside the page document, up to 16 MiB. A heavier test needs another private delivery route, which would be a new decision.

**The first stage.** The founder saw early screenshots of the first stage and judged it cheap and messy. That was correct. The first stage was a quick measurement scaffold:

- The doll was taller than the cottage and the trees.
- There were 85 jagged low-poly trees.
- The sky was flat.
- The pond sat across the path.
- Babylon showed a different sky colour.

The stage was rebuilt before publishing:

- Everything is now scaled to the doll.
- There are fewer, rounder trees in groves.
- The cottage has a door, round windows, a lantern and a chimney.
- The pond sits beside the path with a jetty and lily pads.
- The sky is a gradient shared by both engines.

A routed timed walk and camera collision with the cottage were added at the same time. The stage is still a test set, not the game's art direction. Authored environment art is a separate, later question.

## Testing protocol (founder, iPhone)

The page carries these steps:

1. Open the page (about 15 MB) and choose an engine.
2. Walk all the way round the planet with the joystick, watching the cottage sink and return.
3. Look around: drag to turn, pinch to zoom, and try Closer, Wave and Planet.
4. Tap Run test and leave the phone alone for 30 seconds.
5. Copy the results and send them.
6. Repeat with the other engine.

Then answer four questions in your own words:

- Which engine felt smoother?
- Which doll looked nicer?
- Did it feel like a little world?
- Did anything go blank, reload or make the phone warm?

The founder's answers are recorded as founder-confirmed observations. The copied results carry the instrumented numbers: frame-time median, p95, worst frame, share of frames over 34 ms, load timings, draw calls and the device's screen details.

## Unresolved

- The phone results come from three runs per engine on one phone, with thermal state and background activity uncontrolled. They rank the engines for this scene; they are not a performance budget.
- The tested phone's model is taken from earlier records. The user-agent string doesn't name it.
- Lighting is matched on matte surfaces only. Material differences on the doll are part of what is being compared.
- Godot Web remains eligible. It is not part of this pair, which covers the two web engines the founder approved for private demonstration.
- The light copy is a test-delivery measure under D-007, not a production texture budget. Production optimization stays with issue #7 and remains unauthorized.
- Whether the first version's six-minute stall came from the download or from the phone unpacking 4096 px textures is not known. If the light copy still struggles, the loading screen's figures will tell which.

## Recommended next actions

1. **Default next step.** Treat PlayCanvas as the lead candidate for the next Gate 2 step, and keep Babylon.js as the alternate. This is a research ordering, not a selection. The steadier frames matter more for a game you walk around in than the one-off 1.3 s difference in preparing the doll.
2. Make one bounded stress variant to separate the engines more clearly on the same phone: a denser grove and two or three dolls on the planet. It stays within the single-page 16 MiB limit and needs no spending or infrastructure.
3. Author a jog or skipping run cycle for the doll, to reach the pace the founder prefers (D-008). This is a Blender authoring task. Its assignment, [P3-04B](P3-04B-jog-assignment.md), is drafted and held for the founder's go-ahead.
4. Refining the art direction of the doll and the world remains a later, separate stage.
