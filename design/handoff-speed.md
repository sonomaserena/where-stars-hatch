# Handoff: speed on Serena's iPhone

December 27, 2026. For a fresh session, Claude Code or Codex. Serena has reopened speed work (build plan 8.8).

## Build learning · 8.8 hosted loading, December 31

[Audit and ranked next pass](../research/hosted-loading-8.8.md) at `31b21f42`. Measure the current player and companion waits first. `8ef49d4a` already removed the stand-in after the reports below. Separate normal input from the timed walk’s Planet prefetch. Keep D-135 room preload because dressing also uses the furnished house. The audit alone had no new phone result or implementation. 2.12 stays on hold for Claude.

## Rank 1 loading report

Acceptance on main from audit `bc67d5c2` — bounded founder-only observations with no extra requests or stored personal data. Check shared promises, retries, transfer and ambiguous cache evidence, streamed unpack boundaries, preparation stages, ordinary input and door control separately from scripted waits. Preserve D-135 and the 16 MiB page. iPhone evidence pending the next private build.

**To try · iPhone evidence pending the next authorised private build.** No deployment, speed claim or founder acceptance. Main source build `game-51948e150d`. In game/, `node --test test/{loading,speed,timing,landscape-cache,cottage,build-plan}.test.js` passed 27 checks. `node build.mjs` produced 16,776,907 bytes (309 spare), `node build.mjs --host` produced a 113,122-byte index and 3,559,553-byte module. The hosted `--players` module omits the collector. No browser or journey run.

1. In iPhone Safari use **Test room → Set up a garden**. Under **Where and when** choose In the garden, Winter, Dry, Sunset, Hold the light still and Later: Angler resting, Mrs. Birdsong knitting. Under **You** go straight to the garden. Under **The little one** choose Bunny and Hatchling. Use the same look, network and cool power conditions throughout. Tap **Play this**. This reload starts a pretend session and may already reuse title downloads. Label cache state unknown unless independently established. Never clear garden data for this test.
2. Hide the controls with **Hide** if open. As soon as possible hold the stick into open ground until you see movement. Tap **Go inside** once, try moving inside, then **Go outside**. Note any early Goodnight screen instead of entry, stalls, visual or sound issues, companion behaviour and reloads. If necessary retry once when the cottage appears.
3. **Garden → For the founder → Loading report → Copy results**. If selected, choose Copy. Paste privately with the visible response and any pauses. Save the report before reloading. Reload that same tab once with settings unchanged, repeat and label the second report warm attempt. Keep a confirmed cold/warm comparison pending if the first was unverified. No timed test needed.

### Build learning

- The separate report avoids general Results' personal fields. First 160 asset calls in request order and up to two door visits, local to the page. Reuse means the loader already held a promise. A unique fetch timing in the request window can show network or cache evidence. Missing or ambiguous evidence stays unknown. Landscape reuse has independent marks. Only the post-response tail of streamed inflation is observable. The fibre callback includes tile work before assembly. Neither measures CPU time.
- `firstFrame` and delayed `pictured` are markers. First moved frame follows actual player displacement under steering and the draw call. Observe screen response separately. Door tap to entry includes approach, entry to furnished captures remaining room wait, control follows transition unlock. Scripted readiness and Planet waits belong only to the benchmark.
- The first offline build exceeded the limit by 1,292 bytes. Kept hosted-only diagnostics out of the offline path where possible and omitted standalone loader comments from generated offline HTML. Retain the exact size check on every change. No compression or preload change.

**Resume** — Phase 8.8 Rank 1 only on main, audit bc67d5c2, approved light residents and ASTC intact. Read AGENTS.md, governance/build-learning/SKILL.md, this handoff and research/hosted-loading-8.8.md. Record iPhone evidence [paste reports and observations or pending]. Respect unknown cache evidence, D-135 and ordinary versus benchmark waits. Stop before deployment or optimisation. 2.12 on hold for Claude.

## The job

Get the garden and the cottage to at least 30 pictures a second on Serena's iPhone, without spoiling the look. Everything is in `main`.

## Where it stands

Baseline phone run, D-152. iOS 18.7, 375 × 547 at 2×, build game-c47db955d0, autumn, already drawing at 85%.

| Place | Pictures a second | Typical picture |
| --- | --- | --- |
| Garden | 25.7 | 38 ms |
| Cottage, two visits | 20.1, 22.7 | 45, 44 ms |
| Planet | 59.4 | 17 ms |

- **Garden:** leaving out the people saved 8 and 11 ms. No other garden reading agreed with itself between passes.
- **Cottage:** leaving out the walls and roof saved 12 and 11.5 ms, and drawing half as fine saved 13.5 and 11.5. That suggests the cost there is in the pixels.
- **Loading:** the longest stop was 3.3 s, 15 s in, as the Moon Garden, the cottage's rooms and the Gardener arrived.
- **Not measured:** anywhere beside the Gardener or Juniper. The timed test never goes there.
- The restarts are fixed (D-152). Don't bring back second copies of pictures and shapes.

## Step 1 on main, December 27, 2026

Private build game-ac96197947, main 991ccc05. Deployment 52104407785 passed the private gate and the deployed tag matched. Focused skin and timing tests, hosted build and change check passed. Chromium at the dock counted 252,950 player triangles, zero looking away with the player still enabled. The player layer restored after omission. This checks drawing only. Serena’s phone results follow.

Measured before editing at 3e7a935a. Triangles in each source GLB and its replacement skin, respectively (not additive or phone timings): player 249,342 / 5,746, Mrs. Birdsong 301,957 / 8,580, Angler 335,877 / 7,292, Gardener 311,341 / 15,147, Juniper 312,152 / 27,358. Each adds up to 90,000 fine wool triangles. Distance already thins these fibres to as little as 14%. Clothing and loose wool can still draw at full detail. Outside Planet the distance cutoffs are 9 for Birdsong and Angler, 13 for Gardener and 11 for Juniper. Warm-up temporarily overrides hiding.

Skin and fine wool bypassed camera checks even behind the camera. Both now skip drawing only when a padded box around all posed skin and fibres misses the view. No changes to hair, look settings, hats or shadows. No visible simplifications approved.

The same two-minute test uses the scenery comparison slots for individual people. At the garden stop it lists loaded people and submitted triangles (off means disabled), then times each enabled person's camera layer twice. This includes the layer's alpha pass and excludes shadow and animation costs. The old combined people reading includes other layers too. No new stops. Serena confirmed people appeared normally during her walk. Visual check passed.

**iPhone follow-up, game-ac96197947, winter.** Garden 28.0 fps (35 ms typical, 53.4% of frames slower than 30 fps), free play 26.6 fps. Higher than autumn’s 25.7 fps timed garden, but the seasons differ and one run cannot isolate the gain. Still below 30. No errors.

- People together saved 6.5 / 6.5 ms when omitted. Angler 3.5 / 2.0 ms (338,836 triangles), player 5.0 / −2.5 ms (259,976), so the player result is inconclusive. Gardener, Mrs. Birdsong and Juniper were off at the comparison stop. No individual times for them.
- Planet 58.7 fps. Cottage 21.6 / 22.0 fps. Omitting the shell saved 13.5 / 19.0 ms. Largest hitch 1,251 ms at 1 s. Graphics memory returned to 427 MB after both visits.
- Stop here. Next assignment, if authorized in a fresh session, is step 2. No visual changes approved.

## Step 2 on main, December 27, 2026

From c9823acd. The phone's shell comparison includes other house parts beyond the walls and roof. At the default indoor angle the front wall is already off. Both back wall and plaster remain, with no evidence either can safely go. The full roof still used a shader with conditional discard, which can prevent early rejection of hidden pixels even when the fade removes nothing. This is a possible cost, not an isolated phone measurement.

6d4188e2 uses the ordinary cloth at full opacity and keeps the same partial fade. Chromium at 375 × 547, 1×, with the winter packs and instrumented stand-in materials, counted 8 enabled roof meshes (77,293 triangles before camera clipping) assigned fade materials at full opacity before, zero after. Partial fades at 0.45, 0.65 and 0.3 retained all eight and the roof switched off at zero. Two visits created 7 fade materials instead of 14. No wall, geometry, resolution or look setting changes. 35 focused cottage, rooms, stage and felt tests passed, as did the hosted build and change check.

Private deployment 52107521324 passed including the closed gate, and remote deployed matched 6d4188e2. Serena’s iPhone confirmed build game-2d922c01e3.

**Step 2 iPhone follow-up, winter.** Same screen and iOS. Cottage 23.9 / 22.6 fps (42 / 44 ms typical), up from 21.6 / 22.0. Both below 30. One run cannot isolate the roof change. Omitting the shell still saved 12.5 / 17.5 ms and half resolution saved 9 / 12.5 ms. Other cottage comparisons changed sign. Graphics memory held at 410 MB through both visits and returns. No errors. Roof fade appearance not reported.

Garden 25.7 fps, player alone enabled at comparison (6.5 / 6 ms saved). Planet 59.0 fps. Two long pauses in free play deserve separate investigation. At 21 s, 5,073 ms coincided with Moon Garden, Gardener and rooms ready. At 62 s, 4,557 ms indoors with no cause identified. Stop here. Step 3 needs a fresh assignment.

## Winter phone test after 2.4, December 27, 2026

For a later speed pass, at Serena's word. Nothing was changed because of it. Build game-46300f81c2, main 59ef2ce6. Same phone, iOS 18.7, 375 × 547 at 2×, drawing 750 × 1094, so not softened when the report was made. PlayCanvas 2.24.2, music on, 49 compressed textures and no original ones, no errors. Her births, companion and play history are left out, because this repository is public.

| Place | Pictures a second | Typical | Slowest 5% | Worst | Slower than 30 fps | Step 2 run, same day |
| --- | --- | --- | --- | --- | --- | --- |
| Free play, 403 s | 12.8 | 52 ms | 183 ms | 1,602 ms | 81.5% | |
| Garden, 25 s | 14.0 | 67 ms | 111 ms | 128 ms | 100% | 25.7 |
| Planet, 5 s | 54.4 | 16 ms | 22 ms | 328 ms | 1.5% | 59.0 |
| Cottage, first visit | 8.6 | 98 ms | 157 ms | 1,602 ms | 100% | 23.9 |
| Cottage, second visit | 6.4 | 159 ms | 193 ms | 213 ms | 100% | 22.6 |

Milliseconds saved by leaving something out, two passes:

| Left out | Saved | Full picture |
| --- | --- | --- |
| Garden: all the people | 42.0 / 46.5 | 103.3 |
| Garden: the player (279,110 triangles) | 18.0 / 14.0 | 105.0 |
| Garden: the Angler (355,024 triangles) | 15.5 / 18.0 | 110.8 |
| Garden: doll shade | 6.0 / 6.5 | 112.8 |
| Garden: half resolution | 27.0 / 33.5 | 110.2 |
| Cottage: room shade | -5.5 / 14.0 | 170.8 |
| Cottage: half resolution | 77.0 / 74.0 | 173.0 |

The Gardener, Mrs. Birdsong and Juniper were off. Cottage ground, furniture and shell had too few frames to compare.

- **Scene:** world 179,131 triangles, grass and moss in view 8,932, 112 trees, 269 draw calls, 4,526 triangles in Planet.
- **Loading:** title at 2,056 ms, doll unpacked at 2,185 ms, dolls prepared in 2,057 ms, Play to first picture 11,483 ms. Cottage door 1,800 ms, then 366 ms.
- **Long stops:** 1,486 ms at 1 s (doll ready, first picture), 686 ms at 20 s (Button ready), 382 ms at 199 s (nightcap), 1,240 ms at 200 s, 513 and 905 ms at 334 s, 482 ms at 342 s, 1,602 ms at 344 s indoors.
- **Graphics memory:** 413 MB in the garden, 438 in Planet, 414 after each cottage visit. Nothing piles up.

**What it may mean.** The cottage slowed even more than the garden, and half resolution now saves 74 to 77 ms there, against 9 to 12.5 in step 2. That points at drawing on the phone. Serena confirmed the phone heated up. That makes heat the leading explanation, but it isn't proven, and more work for the phone could also be what heated it. Low Power Mode and screen recording weren't noted.

**What went in between the two tests** (6d4188e2 to 59ef2ce6, from the Git history). Serena named the first two as the ones to look at.

1. **Inside the Nest** (2.9, D-156): e0c49ea2 and 7bf7d6f3. `game/src/core/nestVisit.js`, `hill.js`, `game.js`.
2. **The marmalade pass:** a867f65f. `game/src/render/marmalade.js`, with hooks in `felt.js` and `playcanvas.js`. From reading the code, the jam on the sleeve and the face is made the first time it's wanted and switched off afterwards. Check on the phone that it really is off in the garden and cottage.
3. **Garden voices:** 26a30c6f. Sound only.
4. **The camera** (2.4, D-158): 59ef2ce6, the build tested here.

Neither the Nest nor the marmalade has been timed on its own.

**Checked against 2.4.** In Node on a cloud computer, the game's own sums took 0.04 to 0.05 ms a picture before and after 2.4, standing, walking, beside the Angler and on the bench. So the camera sums aren't the cause. What the stitched ring costs to draw on the phone wasn't measured.

**First thing next time:** update the test (step 1 under [Order](#order)). Then repeat it on a cool phone, with Low Power Mode off and nothing recording, before changing how the game draws. If it's still slow, compare builds from before and after the Nest and the marmalade, each from a cool start. Then ask why the picture hadn't softened (`game/src/core/pace.js`) at these speeds.

## Updated phone tests · December 27, 2026

Step 1 from main 1fe5f3b3. Hosted game-f6f5043b95 and the repository change check passed. An accelerated Chromium walkthrough of the long route with WebGL draw calls suppressed reached both visits, both residents, the Nest and the repeat. Both marmalade flags read off, on after the visit, then off after reset. This checked the route before final reporting tweaks, not performance. No change to the game's drawing or its pace settings.

**Next, on a cool iPhone.** Leave Low Power Mode and recording off. Open Garden → For the founder → Run the two-minute test. Keep the game in view. Tap Copy speed report, then Return to my game. The tab reloads into a disposable winter garden at 18:00 and reloads again to return. The test has no persistent store or account writes. It leaves any Test room choices in place. Only ordinary saved progress survives a reload.

- The first six seconds of the same walk repeat at the end. Compare both drawing sizes and rates. A slowdown can suggest heat but cannot prove it. The walk, Planet and both cottage visits keep their original schedule. Each comparison takes at least 0.6 seconds, extending to eight frames or 2.4 seconds on slow phones.
- The report records play time before launch, setup, drawing sizes, changes of scale, comparisons, hitches and graphics memory. It leaves out personal history. Use this report instead of Results and questions.
- On a separate cool start, Long speed test adds the Gardener, Juniper and the actual Nest visit. Check sleeve and face before the visit, after leaving (marmalade lasts that evening), and after resetting the garden. Both tests are also in Test room → More.

## Winter baseline and next steps

December 28, 2026. Serena supplied both winter reports from game-f6f5043b95 (14926958). Same iPhone, iOS 18.7. The long test hit the model timeout. Use it as supporting evidence only. Both reported zero errors. Initial temperature and Low Power Mode unknown.

| Measurement | Short | Long (incomplete) |
| --- | ---: | ---: |
| First picture after reload | 39.69 s | 31.68 s |
| First six seconds, full size | 11.0 fps | 12.5 fps |
| Garden walk, full size | 13.0 fps | 11.4 fps |
| Planet | 57.8 fps | 59.0 fps |
| Cottage visits | 16.5 / 20.1 fps | 21.4 / 20.9 fps |
| Repeat | 24.5 fps at 70% | 20.5 fps at 100% |

The short repeat drew about half the pixels. The long repeat improved at the same size after loading. Neither proves overheating. Memory settled at 411 MB after both cottage visits. First door took 1.83–1.88 s, second 0.38–0.40 s. Gardener 20.7, Juniper 19.7, Nest 23 fps. Both marmalade marks were off during the slow walk and both cottage visits, on after the Nest and off after reset. That makes drawing the marks an unlikely cause. The cost of the Nest itself hasn't been isolated.

## Pass 1 phone results and pass 2

December 28, 2026. Serena, game-9bbf332fac (482c87d0), same winter route, iPhone Safari 18.7.5, 375 × 547 at 2×. Phone warmed during testing. Both completed with zero errors. Starting temperature, power mode and perceived softness unknown. Entries are fps with median / p95 ms at ending drawing size.

| Scene | Short | Long |
| --- | --- | --- |
| First six seconds | 9.2 (76 / 299) 85% | 14.5 (60 / 118) 100% |
| Garden walk | 14.0 (51 / 138) 85% | 12.1 (63 / 157) 100% |
| Planet | 58.8 (17 / 17) 85% | 58.6 (17 / 17) 100% |
| Cottage first | 19.9 (49 / 63) 70% | 20.7 (48 / 60) 70% |
| Cottage second | 21.2 (47 / 52) 70% | 22.2 (47 / 51) 70% |
| Repeat | 26.8 (38 / 46) 70% | 15.7 (58 / 81) 70% |

100 / 85 / 70% = 750 × 1094 / 637 × 929 / 525 × 765. Changes from walk start (seconds → %), short 3→85, 7→70, 11→85, 61→70, 65→85, 71→70. Long 3→100, 61→85, 65→70. Short walk +1 fps vs baseline, median down 10 ms but p95 up 13 ms. Cottage +3.4 / +1.1 fps. Repeat +2.3 at the same ending size as the old repeat. Long vs incomplete baseline +0.7 garden, −0.7 / +1.3 cottage. Gardener 19.0, Juniper 18.2, Nest 20.5, all down. Marmalade behaved as before. Memory again reached 440 MB and settled at 411. Scale, loading and heat confound comparisons.

Short / long seconds after reload to first picture 18.00 / 76.54 (baseline 39.69 / 31.68), then 17.04 / 38.64 to walk. Doll unpacked at 6.66 / 20.75, engine to world 8.54 / 42.46. First door 1.79 / 1.80, second 0.39 / 0.37. Opening hitches 1.65 / 6.09 s, walk 2.13 / 2.06 s, another 1.35 / 1.29 s at game clock 59 / 172 s. Cause unresolved. Omitting people saved 14.5–21 ms, shell 10–21.5 across four samples. Shadows inconsistent. Savings overlap.

**Pass 2, game-79855e3b5e.** Local CPU profile put 38% of samples in path distance during world construction. Bound short-range searches, reuse grass distances and stop identical ground iterations. Hosted terrain and planting run in a worker alongside startup with local fallback. Skip repeated invisible camera draws for prepared resident pieces. No new scales or art changes. Compare first picture from reload, including work before engineStart. Check landscapeReady vs landscapeFallback. Timed hitches now include nearby activity, not proof of cause. Loose body wool and roof replace the two shade probes within the same test length. Check both samples against adjacent frames. The roof includes its attached ceiling, and wool excludes hair. Only request a short run first.

## Pass 2 phone results and pass 3

December 28, 2026. Serena, game-79855e3b5e (13e2ad80), same winter short route, iPhone Safari 18.7.5. Zero errors. She felt warming between choosing Test player hands and restarting for the short test. It cooled immediately and stayed cool through the run. No measured temperature or power mode. The slower second cottage visit alone cannot establish throttling.

| Scene | fps (median / p95 ms) | Ending size | fps change vs pass 1 / original |
| --- | --- | --- | --- |
| Opening six seconds | 16.7 (49 / 126) | 637 × 929 | +7.5 / +5.7 |
| Garden walk | 18.4 (45 / 86) | 525 × 765 | +4.4 / +5.4 |
| Planet | 58.6 (17 / 17) | 525 × 765 | −0.2 / +0.8 |
| Cottage first | 26.1 (40 / 51) | 525 × 765 | +6.2 / +9.6 |
| Cottage second | 22.0 (47 / 51) | 525 × 765 | +0.8 / +1.9 |
| Repeat six seconds | 27.3 (37 / 45) | 525 × 765 | +0.5 / +2.8 |

85% at 2 s, 70% at 8 s, then steady. Walk median / p95 improved from 61 / 125 originally and 51 / 138 last time, but ending pixels were 49% of full size and 68% of pass 1’s ending size. Compare the 70% repeat and both 70% visits with pass 1 most directly. Loading and cache differ. Walk 93.2%, visits 56.9% / 93.1% and repeat 68.3% of frames missed 30 fps. Memory 335 → 405 → 440 → 411 MB, same peak and plateau.

First picture 39.69 → 18.00 → 7.974 s across short runs. Title 0.746, decor 1.939, doll unpacked 4.134, landscapeReady and engineStart 4.541, world 4.696 (155 ms after engine start), doll ready 6.622, creature files 6.660. Player files 4.173 → built 12.232 → ready 13.273. Nest 18.662, Angler 20.131, cottage 21.877, walk 22.534 (14.56 after first picture vs 17.04), rooms 23.753. Doors 1.825 / 0.368 s remain close to both earlier runs. Opening hitch 1.119 s vs 1.65, player build 368 ms. Walk 400 / 1427 / 331 ms at 20 / 21 / 24 s near Birdsong, Button and Juniper, worst down from 2.13 s. Later 308 / 359 ms at 57 / 58 s and 574 ms indoors at 66 s. Nearby events suggest where to investigate, without assigning cause.

People saved 15 / 15.5 ms (player 6 / 5, Angler 8 / 5), generated loose body wool −1 / −2, half resolution 1.5 / 3.5. Leave wool density alone. Cottage shell 12 / 22.5, roof with ceiling 13 / 10.5, furniture 7 / 7, ground 3 / 0.5, half resolution 11 / 16. Overlapping samples. No new visual approval.

**Pass 3, game-c6e5669d36 (d3f9f1d2).** [Private deployment and visitor gate](https://github.com/sonomaserena/where-stars-hatch/actions/runs/52206121332) passed. Live tag verified. Button wool and yarn alone took about 250 ms together in a local Node sample. Hosted companions and Button now generate their original streams in a worker while the browser paints the texture. Button’s canvas strokes span frames. Local generation remains the fallback. Shared felt shading skips noise at zero grain weight and outside the possible snow transition, including on the roof. Same textures, scale rules, hair, geometry and shadow passes. The earlier wool test omitted only generated body fibres. At the same test length, isolate resident hair, the separate Loose wool material (coat fibres), knit fuzz and cutaway shingles. Compare each pair with its own full frames.

## Order

1. **First batch, game-9bbf332fac from 482c87d0.** The first logged scale changes came at 65 and 59 seconds. During preparation a failed trial could block scaling until a scene change. No pre-walk scale history was recorded to prove that happened here. Below 25 fps the game can now test the existing 70% step against the original baseline if 85% falls short, and retry once after two slow windows. Keep the 7% benefit requirement and restore the previous setting otherwise. No new drawing sizes or art changes. Hosted downloads now decompress as they arrive. The test rechecks the cottage, player and warmed Angler after fetching Planet, allows up to 15 more seconds, names anything missing and keeps an incomplete flag. It lists startup milestones and withholds the repeat difference at mismatched sizes.
2. **Superseded by [the cool run with the light dolls](#cool-run-with-the-light-dolls).** Planned for game-c6e5669d36: one cool short run, recording and Low Power Mode off. Check creatureFibres / buttonFibres or fallback, first picture, time to walk, the 20–24 s hitch cluster, both doors and visits, repeat and drawing sizes. Check for pauses, softness or missing details. Use the long route only after a promising short run.
3. **Sustained rendering.** Aim for typical frames ≤33.3 ms and fewer slow frames. Use matching probes to target hidden work first. Keep the approved look. Never add omission savings.

**Pass 1 local checks.** Both builds compiled. The repository change check passed (build plan, gate, meadow, pace, speed and voice). A Node check fed the hosted loader all 180 assets in chunks and matched every unpacked SHA-256 against the manifest. See the phone follow-up above.

## Rules that matter here

- Savings nobody can see can go straight in. If anything could look different, show Serena before and after at the same angle and size first.
- Don't change the look numbers in `felt-yarn.js`, `felt-skin.js` or `fiber_pass.py`, and never reshape hair (D-075).
- Pushing `game/**` publishes to her private game. Check that the tag `deployed` is an ancestor first. Put `[skip ci]` on changes to notes only.
- Never call a frame rate fixed from a desktop reading.

## Where to look

- `game/src/app/main.js`: `startTest` (the timed test) and `showResults`
- `game/src/render/playcanvas.js`: `without` (leaves one thing out), `loadResident`, `fine`
- `game/src/render/felt-yarn.js` and `felt-skin.js`: how people are drawn. `game/src/look/cottageHouse.js` and `game/src/render/cottage.js`: the cottage
- `game/src/core/pace.js`: when the picture softens. `game/src/render/spare.js`: what D-152 lets go of
- Earlier measurements: D-140 in `decisions.md`

## Keep the session small

Follow the [shared usage rules](../AGENTS.md#keep-the-session-small). After each speed step, update this handoff and push it with the verified work. Suggest a fresh session for the next step.

## Reuse the landscape on repeat visits

December 28, 2026 · D-169 · 8.8. The hosted build checks one disposable IndexedDB record before starting the landscape worker. A match restores terrain, meadow, scenery meshes, trees, bushes, collision points, orchard links, signs and counts together. Changes to any build source, the season or the chair offset require generation again. Only a successful replacement evicts the previous record. The single-page build still generates locally. No birth, progress, settings or account data enters the cache.

Look for `landscapeCached` in the short report on a hit. After generation, `landscapeWrite` and `landscapeStored` or `landscapeSkipped` describe the optional write after the first picture. A slow read falls back after 700 ms. A hidden page or less than 48 MiB estimated free origin quota skips the write. That margin allows space for the replacement and other data. The browser can evict the copy.

The isolated lab measured 1,454 ms to generate and 59 ms to restore the winter landscape in desktop Chromium, medians of six. These cover only preparation. For phone timing compare the same build and season, one generated and one cached visit. Check first picture, time to walk, pauses around the write, signs, tree shaking and entry to the cottage. Keep the first-launch iPad graphics loss investigation separate. No change to drawing resolution, materials or resident routines.

Local check for game-add2d94fa1. In a synthetic winter orchard visit in software-rendered Chromium (240 × 350, 1×), landscape ready after reload was 2,841 ms on generation and 601 ms on reuse. First frames were 8,791 and 8,815 ms respectively. This pair shows no first-picture improvement. Both had 118 trees and matching orchard links. Build, season and seat invalidation, transaction rollback, low quota and rejection of a malformed record passed in browser storage checks. No Apple hardware results yet.

## Tablet startup

D-170, main from 770a01cd. Touch screens with a short side of at least 600 CSS pixels start at up to 900,000 drawing pixels. After 12 seconds of play with at least 90% of frames under 20 ms and none at or above 100 ms, allow 20% more pixels, up to the original 2× ceiling. The existing pace adjustment still applies. Speed runs hold the startup budget.

Hosted game-95b1b5ba22 reached first frame in software Chromium with a winter orchard and Afro hair at 810 × 1080, touch, 2×. Canvas writes went through 821 × 1095, 821 × 821 and 1095 × 821 on rotation. An injected WebGL loss at playerReady appeared on the title after reload. A generated winter meadow at seatFront 0.17 reserved 43,512 fewer close instances (2.66 MiB of matrices and 0.33 MiB of indices). The bound includes patch spread. This measures capacity, not total device memory or frame rate.

Try Play Test once on the ninth-generation iPad. Check whether the garden appears and walking works. If it reloads, capture the title or error in that tab. A previous loading step can also reflect an ordinary early reload. Only a WebGL loss event writes the separate loss note. Memory numbers are PlayCanvas estimates. No device result yet.

## Light dolls

D-171, December 28, 2026 · 8.8. Accepted by Serena and in the game. [At walking distance](../experiments/walking-copies/side-by-side.jpg), [close to](../experiments/walking-copies/up-close.jpg) and [heads, full build beside light build](../experiments/walking-copies/heads.jpg).

| | Triangles | Shadow | File |
| --- | --- | --- | --- |
| Player with buns | 249,342 → 95,503 | 122,026 → 7,261 | 4.00 → 3.12 MB |
| Player's body, for the other styles | 159,060 → 69,290 | 60,098 → 3,588 | 2.83 → 2.19 MB |
| Afro | 94,180 → 58,747 | 81,180 → 2,774 | 0.68 → 0.52 MB |
| Puffs | 91,457 → 45,616 | 78,457 → 2,044 | 0.62 → 0.44 MB |
| Locs | 63,777 → 33,034 | 40,777 → 1,293 | 0.59 → 0.48 MB |
| Braids | 96,545 → 73,352 | 83,545 → 3,966 | 0.79 → 0.68 MB |
| Angler | 335,877 → 110,879 | 234,180 → 10,635 | 4.53 → 3.50 MB |

The felt fibres made at run time come on top. By the engine's own count, a garden visit with locs in desktop Chromium held 18 MB less in shapes and 10 MB less in pictures. These are counts, not timings.

The hair keeps more than the first walking copies did, because these are seen in Look Closer too. The first setting left braid ends pointed and coils flat.

- `tools/bake-light.mjs` makes the files, `core/shade.js` holds the shadow format, `render/shade.js` puts the shadow on.
- **Phone run, game-2ce745ff0e, December 28.** iPhone, iOS 18.7.5, very hot, after 213 s of play with the full dolls. Marked incomplete because the Angler and cottage were still loading when the walk began. In the garden the typical frame went from 157 to 130 ms and from 174 to 128 ms with the copies, about 36 ms shorter. The slowest frames there overlap loading hitches. In the cottage the pairs were 64 / 65 and 117 / 128 ms, no gain, while the phone slowed by nearly half within the comparison. Walk 7.1 fps against 18.4 in the previous recorded run, first picture 58.6 s against 8.0, title 2.6 s against 0.75. The title comes before any doll loads, so the whole phone was already slow. Low Power Mode isn't known. Don't compare this run with cool ones.
- **Cool phone run, game-4ea5e9f656, December 28.** See [the comparison](#cool-run-with-the-light-dolls).
- **Left alone:** the neighbours still cast full shadows when they're near, about 200,000 triangles a frame in the garden view, and trees make up most of what's left in the land shadow. Mrs. Birdsong, the Gardener and Juniper have since had [the same treatment](#light-neighbours).
- **Found in passing, and older than this change:** a pretend garden that starts at the dock can log "The Nest: Cannot read properties of undefined (reading 'show')".

## Cool run with the light dolls

December 28, 2026. Serena, game-4ea5e9f656 (05a81841), winter short route, iPhone Safari 18.7.5, 375 × 547 at 2×. Zero errors, complete. The phone lay on a very cold counter, so this is close to a best case for heat. Low Power Mode and charging not stated. Compared with game-79855e3b5e, the last recorded cool run, where the phone also stayed cool. No phone run was recorded for game-c6e5669d36.

| Scene | Before: fps (median / p95 ms) | Light dolls | Slower than 30 fps |
| --- | --- | --- | --- |
| Opening six seconds | 16.7 (49 / 126) 85% | 16.1 (47 / 158) 70% | – / 94.0% |
| Garden walk | 18.4 (45 / 86) 70% | 27.4 (32 / 58) 70% | 93.2 → 34.8% |
| Planet | 58.6 (17 / 17) 70% | 59.4 (17 / 17) 70% | – / 0.3% |
| Cottage first | 26.1 (40 / 51) 70% | 26.5 (39 / 46) 70% | 56.9 → 73.1% |
| Cottage second | 22.0 (47 / 51) 70% | 25.2 (40 / 47) 70% | 93.1 → 87.1% |
| Garden repeat | 27.3 (37 / 45) 70% | 31.6 (32 / 42) 70% | 68.3 → 34.2% |

Percentages after the times are ending drawing size. The repeat is the fairest pair: same size throughout, everything loaded, 5 ms shorter. The walk flatters the change, because the earlier one spent its first 8 seconds at larger sizes and this one was at 70% from the start. Leaving people out now saves 11 / 11.5 ms against 15 / 15.5. The first cottage visit is level. The second held its speed this time, which fits a cooler phone as well as it fits lighter dolls. Graphics memory peaked at 428 MB against 440 and settled at 394 against 411. Several other changes landed between the two builds (new hair, D-168 to D-170), so not all of this is the dolls.

**Loading got slower.** First picture 18.0 s against 8.0, then 32.9 s to walk against 14.6. Title was level at 0.69 s. The saved landscape was ready at 1.06 s, then everything waited for the stand-in doll (`doll`, 3.4 MB packed) until 11.03 s, against 4.13 before. That file didn't change. The new player's files followed 64 ms later, so they were probably already on the phone. Companion fibres took 3.2 s, against at most 1.3. Player files to built took 14.6 s against 8.1. Pauses of 4.3 s at the first picture and 5.8 s near cottageReady, moonGardenReady and roomsReady. Cause not found, and one run can't show whether it repeats. First question for a loading session: does the garden need the stand-in doll at all before opening, when the felt player replaces it?

## Light neighbours

D-171, December 28, 2026 · 8.8. Mrs. Birdsong (`mrs-birdsong-r02`), the Gardener and Juniper. Serena saw full beside light and said yes. [Timed on her phone](#long-run-with-the-light-neighbours). Pictures: [Mrs. Birdsong](../experiments/walking-copies/neighbours-birdsong.jpg), [Gardener](../experiments/walking-copies/neighbours-gardener.jpg), [Juniper](../experiments/walking-copies/neighbours-juniper.jpg), [hats, knitting and telescope](../experiments/walking-copies/neighbours-garden-birdsong.jpg), [tools, twig and strap buttons](../experiments/walking-copies/neighbours-garden-gardener-juniper.jpg).

| | Triangles | Shadow | File |
| --- | --- | --- | --- |
| Mrs. Birdsong | 301,957 → 169,081 | 13,481 | 4.81 → 4.02 MB |
| Gardener | 311,341 → 160,248 | 13,824 | 4.82 → 3.98 MB |
| Juniper | 312,152 → 177,733 | 14,927 | 5.79 → 4.83 MB |

They keep more than the player and the Angler, because Serena asked for them to hold up right up close. What looks different: half the flyaway wool, a thinner haze on the knitting, and a few straighter edges on curls and folds with the camera very near.

What the older settings broke, and what `bake-light.mjs` does about it for these three (`NEIGHBOURS`):

- White nicks where honey yarn meets silver, and under her collar. Each cloth is thinned alone, so every point on an open edge is now pinned.
- A cream speck between two moons on the apron. Scraps of the picture up to 12 triangles are pinned, and the picture counts when points are chosen.
- Curls like bent pipe. Hair is held to half the old distance.
- Daylight at the top of her boot. Two triangles there are flat until she moves, and Draco throws flat ones away. They're put back with one corner 0.3 mm out (`gussets`).
- Her turned cuff and its mend are hidden most of the time, so they stay out of the shadow list and cast their own when they're out.

Checked in desktop Chromium, full beside light: every side close to, walking, sitting, greeting, kneeling and blinking, Button on all four hats, and each prop in hand. The short speed test's garden view has all three switched off, so its garden number may not move. Judge them near the Nest, the Moon Garden and the orchard.

The Angler has 351 of those flat triangles in his cloth, all with corners that move almost together, and was baked without the pinning. Nothing has been seen wrong with him. Look there first if a nick ever shows.

## Long run with the light neighbours

December 28, 2026. Serena, game-7e8c002065 (efa3ae1e), winter long route, cool phone, iPhone Safari 18.7.5, 375 × 547 at 2×. Zero errors, complete. Low Power Mode and charging not stated. The only earlier complete long run is game-9bbf332fac, on a phone that warmed as it went.

| Scene | Before: fps | Now: fps (median / p95 ms) | Slower than 30 fps |
| --- | --- | --- | --- |
| Beside the Gardener | 19.0 | 28.5 (36 / 40) 70% | 58.9% |
| Beside Juniper | 18.2 | 27.2 (37 / 42) 70% | 72.4% |
| Inside the Nest | 20.5 | 30.9 (32 / 37) 70% | 25.4% |
| Garden repeat | 15.7 at 70% | 31.1 (32 / 40) 70% | 29.4% |

The gain can't be credited to the light neighbours alone. The phone was cooler, and passes 2 and 3 and the light player and Angler all landed in between. The repeat matches the short cool run (31.6), as it should with the neighbours switched off. Leaving out the Gardener now saves 3.5 / 6 ms and Juniper 7.5 / 11. Nobody measured that with the full dolls. Mrs. Birdsong was never timed alone.

- **Opening and first walk:** 11.9 and 16.0 fps, against 16.1 and 27.4 in the short cool run. Part of the walk was drawn at full size, and people were still arriving: Mrs. Birdsong was ready 5 s into it, Button 12 s in.
- **Cottage:** 21.5 (85%) then 24.1 (70%). With the garden near 30, it's now the slowest place once everything has loaded. Shell 14.5 / 18 ms, furniture 8 / 18.5, half resolution 15.5 / 8.5.
- **Memory:** peak 410 MB, settled at 375, against 428 and 394 in the short cool run.
- **Loading is still slow, a second time.** First picture 20.3 s, then 30.1 to walk. The wait for the stand-in doll repeated (landscape 2.29 s, doll 9.47). Companion fibres took 4.3 s and player files to built 18.7.
- **Long pauses:** 3.7 s at the first picture, 3.3 s in the walk with birdsongReady the nearest event, 2.2 and 1.0 s on going into the Nest. Earlier builds also paused as people arrived, so this doesn't show the light copies caused it or rule it out.

- **Poor signal.** Serena says her phone service is bad and things often freeze on it. That can lengthen loading, but it doesn't explain the frame rates or, by itself, the long pauses, since files arrive in the background. `dollUnpacked` counts downloading and unpacking together, so the report can't tell them apart. The player's files came 89 ms after the doll (64 ms last time), too fast for a download, so they were already on the phone. The doll probably was too, but that isn't shown. **First step for loading:** time downloading and unpacking separately, say whether each file came from the phone, and note Wi-Fi or mobile data.

The short test isn't needed after this. It hides all three neighbours.

**Next for speed:** loading, in a chat of its own. Start with the stand-in doll question in [the cool run](#cool-run-with-the-light-dolls), then the pause when Mrs. Birdsong arrives and the one at the Nest door. The cottage comes after.

## Bounded route and texture follow-up (D-185)

Founder approved December 31, 2026. In the next authorised 8.8 work, after the existing loading/cottage priorities or when a relevant regression gives a reason, qualify these separately. Do not restart 2.12, open another phase, automatically run a long browser suite, or replace iPhone review.

**One real-control journey.** See [local journey](#local-journey) for the command and evidence. Inspect existing world obstacle geometry, cottage controls, `homeRoute`, Test room and speed-tooling first. Use a repeatable synthetic garden and actual game input/movement (not teleporting past obstacles): reach the cottage, enter, pass the little one's bed, climb and descend the stairs, exit, walk a representative garden route and confirm the companion can follow/rejoin. Use deterministic starting position, season/seed and family/stage, normal walking, fixed input and time budgets, and a valid save/scene restore. Record waypoint/time, player and companion positions, input and scene state, failed clearance/stall time and exceptions; assert real progress, valid transitions, no duplicate doll/companion, no save corruption or unbounded frame/memory accumulation. Distinguish environmental slowness from a navigation stall or expected pause. Calibrate thresholds from the actual known route, not another game's fixed numbers. Reuse existing obstacle and sphere math; a new NavMesh or physics engine is not required. Use one ordinary hosted/synthetic browser pass with a screenshot only where a failure needs it, one retry at most per failed capture, a bounded focused regression for the underlying cause and a short reproducible route report. Never alter player data or remove necessary obstacles to make the test pass. Keep the qualified route available for later relevant changes and one pre-outside-playtest run in 8.9; human/iPhone tests remain authoritative.

**Keep approved compression; profile the next bottleneck.** [Texture review](texture-review/README.md) confirms the existing hosted worker's ASTC 4×4 colour/normal plus R8 roughness/AO route was approved on iPhone, is default on supported devices and falls back to originals. The December 20 [KTX2 trial](../research/asset-delivery/README.md#textures-ktx2-december-20) is separate; coarse variants showed felt and specular artefacts, and it was not adopted. Establish the actual cold/warm asset, decoded/graphics memory and worker conversion cost first. Compare identical scene, device, camera, resolution and thermal/load conditions, with close stitch/skin views as well as ordinary play. Retain accepted shader/material/texture quality and the original fallback. Only where measurements identify a real bottleneck, qualify a single selective packing/streaming, memory release or encoding change; include decoder bytes, network transfer, transcode time, peak and settled memory, frame-time median/p95, loading/return time and battery/thermal observations as applicable. No universal texture/LOD target, KTX2 migration, blanket quality reduction or 60-fps requirement; the established iPhone target is at least 30 fps without spoiling the look. Preserve the 16 MiB single-page cap. Keep evidence and roll back any change that degrades the accepted appearance or reliability. No optimisation is being claimed by this planning entry.


### Local journey

From the repository root with the game's locked packages installed and Playwright/Chromium available, run `node tools/journey.mjs`. The [driver](../tools/journey.mjs) builds the hosted copy and serves it on loopback in a fresh browser context. Keep this development check outside the private deployment paths. Run `node --test tools/journey.test.mjs game/test/{movement,rooms,cottage,growth,speed,build-plan}.test.js` in Bash for focused checks.

Use Test room's winter sunset, dry weather, first evening, Bunny Hatchling, default game/chart seeds 7/11, UTC and 390 × 664. W approaches from the doorstep start, the stick steers to the mat, around the bed, across the loft and back, and out along the dock path. Click the visible door, stair and exit actions. Require both stair crossings, one enabled player and companion, an intact synthetic garden and a settled follower within 1.2 m (0.75 m behind, 0.55 m sideways plus the game's 0.25 m stopping tolerance). Test room suppresses durable saves, so round-trip copies through the save codec and check that no persistent garden appears.

Each JSON line gives elapsed ms, input, scene/floor, player and companion (unit vectors outdoors, x/z metres indoors), frame count and graphics bytes. A 4 cm advance resets the stall watch. Require 20 rendered frames and 2.5 seconds without progress before calling a movement stall. Wait separately for loading and actions. This short check supplements the normal speed route, sustained memory measurements and real iPhone review. Repeat once on the 8.9 candidate before invitations.

#### Build learning

**8.8 D-185 · qualification incomplete on def0e38d.** Local Chromium/SwiftShader, two CPU cores. The first attempt stopped on a network error at load. Keep external font CSS offline and check the fallback meshes, since their empty parent remains enabled. The one retry loaded in 213.9 s, reached the mat at 327.8 s, entered at 351.5 s and passed the bed at 520.4 s. At 553.9 s the stair action had started. At 666.1 s the driver exhausted 1,500 polls, having advanced 12 more frames to stair x/z (1.531, −0.830), speed 1.15 m/s, companion (2.785, −0.135). One of each character, zero observed blocked stick frames, graphics 275,160,711 picture and 85,364,108 shape bytes. No observed game exception or navigation stall. No screenshot.

Count stick changes once per rendered frame instead of charging every poll. The [synthetic regression](../tools/journey.test.mjs) reproduces the slow sample cadence. Each leg has a four-minute wall budget, with five minutes for initial readiness and 35 minutes overall in browser. Stationary frames under stick input are a proxy, not contact telemetry. The memory guard flags a doubling from exit to rejoin, a coarse check only.

**8.8 D-185 · 31 December 2026 · frame budget cleared the ascent on `fca64f8d`. Full journey unverified.** All 42 focused checks above passed, including 1,500 polls over 12 slow frames. One authorised local hosted run of `node tools/journey.mjs` (Chromium 156/SwiftShader, two CPU cores) reached readiness at 111.3 s, approach at 121.4 s, mat at 241.5 s, entry at 252.9 s, beside the bed at 307.3 s and past it at 364.4 s. The stair action reached the stairs at 383.6 s (frame 86), the loft at 453.0 s (100) and the landing at 481.5 s (105). No input exhaustion, movement stall or game exception was reported.

At 511.7 s the stick reached the loft-edge distance target with floor already `stair` and no visible action. Last observation (frame 110) had player x/z (0.7997, −1.0705), speed 0.782 m/s, companion (0.0598, −1.1197), one of each, fallback off, one stationary stick frame across the run, 275,160,711 picture and 85,364,364 shape bytes. The next `room:stairs` click found “Go downstairs” hidden and timed out after 90 s at 601.8 s (exit 1). The timeout report repeats the last sample. It cannot establish what moved during the wait.

Retain the frame budget. If separately authorised, inspect the floor and action at the loft edge before assuming a second click is available. Descent, exit, dock walk, rejoin and final save identity and graphics checks remain unverified. Initial synthetic save check passed. No retry or deployment. No iPhone evidence or phase acceptance. Keep 2.12 on hold.
