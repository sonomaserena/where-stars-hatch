# Phase 8.8 · What holds up the garden?

31 December 2026 · Read-only audit of main `31b21f42`. The remote `deployed` tag at `8506afbe` has identical `game/` and `assets/` trees. This is a source trace plus local file measurements and [existing iPhone evidence](../design/handoff-speed.md#cool-run-with-the-light-dolls). No live request trace, new phone run or journey. Paths below start in `game/`, with module paths relative to `game/src/`.

**First decision — measure the current opening.** The 3.4 MB packed stand-in used to block opening. Commit `8ef49d4a` removed that path on December 29. Current `build.mjs` has no standalone `doll` entry. The “doll” in `loadResident` is the working character. Removing it would remove the player. No current phone saving can be inferred from the old wait.

## What the phone showed

December 28, winter, cool iPhone Safari 18.7.5. Seconds from reload except the two intervals and the additional wait to the scripted walk.

| Build / route | Landscape / old doll ready | First picture | Player files → built | Companion fibre interval | Picture → test walk | Graphics peak / settled MB |
|---|---:|---:|---:|---:|---:|---:|
| 4ea5e9f656 short | 1.06 cached / 11.03 | 18.0 | 14.6 | 3.2 | 32.9 | 428 / 394 |
| 7e8c002065 [long](../design/handoff-speed.md#long-run-with-the-light-neighbours) | 2.29 / 9.47 | 20.3 | 18.7 | 4.3 | 30.1 | 410 / 375 |

Player files followed the doll by 64/89 ms. Parallel requests, weak signal and combined download/unpack marks prevent cache attribution. Intervals overlap. The short run paused 5.8 s near cottage/Moon Garden/room readiness. The long run paused 3.3 s near Birdsong and 2.2/1.0 s entering the Nest. Proximity alone cannot identify the cause. Graphics estimates exclude much of Safari's memory.

No matched current cold/warm phone pair. [Desktop winter evidence](../design/handoff-speed.md#reuse-the-landscape-on-repeat-visits) found generation vs reuse at 2,841 vs 601 ms to landscape, yet 8,791 vs 8,815 ms to first frame. A faster stage can leave the opening unchanged.

## Hosted path and lifetimes

1. **Title.** `build.mjs:asset` lists hashed files. `index.html` imports code, then `__asset/read` fetches requested keys, streams gzip inflation and reverses byte planes for companions. `worker/gate.js` permits private immutable one-year caching of hashed code and packs. A browser hit can still cost inflation, verification, decode, upload and shader work. `kept` shares promises, evicts failures, hair and results over 1,000,000 bytes, and clears five seconds after Juniper's completion path. `src/app/main.js:spent` clears consumed byte slots separately. Neither frees live engine objects. D-152 `src/render/spare.js` already discards eligible uploaded CPU copies.

2. **Parallel starts.** At module evaluation `playerNow` asks for `src/core/you.js:filesFor` (body, scalp skin, grain, Draco JS/WASM and one saved/default hair). One seasonal grove starts too. A charted/hatched save starts one family/stage via `platform/companion-file.js:readCompanion` with integrity check and one-use bytes. Otherwise `first` settles immediately. Moss normal and hat request follow `first`. Places load once on the birth form. Sound starts on interaction, with clip requests and decoded buffers governed separately by `src/platform/audio.js`.

3. **Player and world.** Direct `begin` awaits IndexedDB scenery (build/season/seat, 700 ms fallback), worker generation on miss or local fallback, then `openScene → makeScene`. Successful generation schedules an optional write after the picture. Dressing instead calls `openNook` first and needs the player **and furnished cottage** before showing the nook. The garden reuses them. A changed early hairstyle can cause a new `playerNow` batch. `src/render/playcanvas.js:loadResident` shares decoder and grain, loads containers and builds felt skin. `prepare-player.js:preparePlayer` checks every visible forward shader with writes suppressed, up to 15 s. The chosen extra outfit is prefetched. `src/render/player-outfit.js:readyOutfit` requests it again at wear (normally shared), with any skin then. Face and attachments complete before playerReady. `lightShadows` requests matching shades asynchronously. Swaps prepare replacements before releasing old assets. Tray pictures are separate from wearable models.

4. **First garden picture.** Ground and meadow install, moss can arrive later. Grove gets up to five seconds here before plain trees and late replacement. After game creation resolves growth, `readyCreature` consumes the correct model, prepares the look and awaits `loadCreature`. For eligible felt, `src/app/fibres-worker.js` transfers wool/yarn geometry while `src/render/felt.js:prepareTile` paints on the main thread. Per-kind tiles and strand data persist. Custom cloth/frog and worker failure (8 s timeout) have local paths. The fibre mark includes preparation and tile wait and precedes final build. Preserve seeded strokes and Button's yielded batches. Input binds before `step` marks firstFrame. `pictured` follows another animation frame and 60 ms. Neither proves a displayed walking response.

5. **Walking and door.** Title downloads proceed independently. After `first`, player files or a five-second timer unlock cottage + season + Starpost pair → interior → Angler → Birdsong → Gardener → Juniper. Frog and Button branch after their people’s files. Hill/Nest trials reverse the first pair and destination trials can advance work. These promises mean bytes. Normally `raiseCottage` waits for `pictured`, then `furnishHouse/furnishRooms` builds once. `src/render/cottage.js:rehearse` draws three quiet views while still and hands-off. `enterCottage` waits if necessary, with a message after 500 ms. Keep D-135/D-140 preload, shared furnishing and return reuse. Angler builds after picture, Birdsong on approach or idle, Button after her hat, Gardener and Juniper in stages. `warmResident` adds two pieces per frame. Hidden residents remain available. **Only the benchmark** in `runSpeed` waits up to 25 s for cottage/player/Angler, prefetches Planet for up to 40 s and rechecks for 15 s. Ordinary play has its own opening and input conditions.

6. **Optional visits.** After the first pair's files, Nest downloads and builds even without a visit, potentially before firstFrame. Waymarks and Moon Garden also use that milestone, the latter requiring the cottage. Nest is visible outdoors with multiple distances and animated props. Keep it available on approach and return. Look Closer reuses actors and stage. Planet gathers four transition clouds three seconds after the pair, retaining decoded images and blob URLs. Otherwise `src/app/faraway.js:hang` requests only `src/core/faraway.js:filesFor` for tonight. Close calls `src/render/faraway.js:drop` to destroy the scene, textures and paints. Keep cancellation and reopen paths. Only consider delaying cloud decode to quiet time with immediate tap priority if measured contention outweighs first-tap delay (900 ms cloud wait cap).

## File measurements

Decimal MB, rounded. Read existing inputs using Node 24 and the hosted `build.mjs` groups, companion `shuffle` and `gzipSync` level 9. Packed is file payload before HTTP overhead. Source is after inflation, before runtime conversion. Rows overlap and represent different routes.

| File or group | Source | Packed |
|---|---:|---:|
| Nest + boulder + scope | 7.84 | 5.76 |
| Winter cottage batch including Starpost | 6.67 | 5.18 |
| Interior | 3.41 | 2.28 |
| Winter grove (one season) | 5.35 | 4.17 |
| Angler / Birdsong / Gardener / Juniper GLBs only | 3.50 / 4.02 / 3.98 / 4.83 | 2.79 / 3.23 / 3.26 / 3.79 |
| Six player inputs with default buns | 4.57 | 3.72 |
| Body alone / buns alone / shaved alone | 2.19 / 1.62 / 0.14 | 1.67 / 1.62 / 0.14 |
| One extra outfit GLB, range | 0.37–0.98 | 0.35–0.95 |
| Bunny hatchling / Budling | 1.27 / 0.48 | 0.59 / 0.27 |
| Places / four clouds | 5.30 / 1.13 | 2.07 / 1.12 |
| Cottage ∩ Nest, 19 cloth maps / two common snow maps | 4.52 / 0.55 | 4.51 / 0.55 |

`playcanvas.js:cloths` shares one `clothStudio` across buildings, waymarks, Moon Garden and tools. `cloth.js:need` shares pending maps and textures by file. Of these two buildings, only the cottage uses planks and only the Nest uses moss. Eight textiles overlap. Terrain's separate moss normal path deserves a decode count before any consolidation. Keep approved hosted ASTC/R8 and original fallbacks. A 1024² RGBA8 wool tile implies 4 MiB base or about 5.33 MiB with full mips, a layout estimate only. Count CPU arrays, decoded images/audio, working copies and GPU resources separately.

## Ranked implementation choices

1. **Attribute waits on the current build.** High decision value, high confidence, small effort, low visual/gameplay risk, no direct speed claim. In `index.html:read/__asset`, `src/app/main.js:mark/makeScene/readyCreature/runSpeed` and `src/core/speed.js:launchLine`, add bounded local founder-only timings. Separate promise reuse, request start, headers, Resource Timing responseEnd, inflate completion and unshuffle. Streaming overlaps transfer. Report only observable tail after responseEnd. Mark ambiguous Safari cache evidence unknown. Bracket player build, shader wait, outfit and creature preparation separately. The existing fibre callback gives a pre-assembly boundary, not worker CPU time. Keep renderer code untouched. Pass if synthetic hit/miss/missing timing and retry cases produce ordered, privacy-safe output with unchanged requests, fallbacks and play. No raw URLs, identities or save contents.

2. **Overlap direct player setup with landscape on a confirmed miss.** Potentially high opening benefit, medium confidence, modest effort, medium risk from competing CPU and peak allocations. In `main.js:begin`, once the landscape worker is running, start the existing singleton `openScene` and await both with handled failures before terrain installation. Skip nook reuse, cache hit and local fallback. Potential gain is bounded by the shorter overlapping interval before contention. Require earlier first movement on misses, unchanged hit and dressing paths, one player, no additional peak, frame stalls or slower early door. Drop if the phone shows no benefit.

3. **Avoid a redundant pack copy.** Moderate transient benefit, high confidence in the copy, medium effort and low-to-medium ownership risk. `src/look/pack.js:readPack` slices typed input. `cottagePack` keeps readers for house, season and rooms even after `spent`. `nestPack.js:openNest` uses the same reader. For exclusively owned, immutable full buffers only, reuse the backing store. Shape indices are views into the pack. Keep copying partial, mutable or uncertain inputs. Verify identical decoded shapes, indices, instances and cutaways, offset isolation and lower transient allocation. The largest individual slice is 7,489,148 bytes for nest.bin. Copies need not coexist. No settled RAM reduction assumed.

**iPhone decision check for a future authorized pass.** Compare one known cold and one warm launch of the same private build, synthetic winter save, look, network and cool power conditions. Record browser reuse evidence separately from landscape hit/write, title, Play, nook if applicable, first displayed garden, first responsive step, worst pause by arrival, early door tap to controllable interior and return. Compare graphics peak/settled and available process memory, reloads or context loss. Check fidelity, walking, companion, sound and save continuity. For optional work check first open, cancel, return and re-entry for stalls or retained growth. Use ordinary play for input latency. No journey rerun required.

For future focused activities, fetch unique props on intent, share the existing cast, cloth and sound owners, cancel stale work and release only scene-owned entities, URLs and textures on exit or failure. Follow Planet's teardown and verify stable repeated entry before adding retention. Keep the private gate and 16 MiB single page. No art, mesh, renderer, compression, dependency or phase changes.


## Paste-ready pass

> Phase 8.8 only, sonomaserena/where-stars-hatch. Read current main AGENTS.md, governance/build-learning/SKILL.md, design/handoff-speed.md and research/hosted-loading-8.8.md. Base audit 31b21f42, approved light residents and ASTC intact. Implement rank 1 only, bounded local founder timings for hosted asset reuse, transfer, unpack, preparation, normal input and door waits. Keep unknown cache status explicit and timed walk separate. Preserve D-135, all caches, lazy paths, approved visuals, motion, lighting, sound, saves, gameplay, private gate and 16 MiB page. No renderer, mesh, compression or dependency changes. Use focused synthetic checks and size verification. Record iPhone evidence [paste report or pending]. Commit and verify on main, then stop before deployment, journey reruns or optimization. Leave 2.12 on hold for Claude.
