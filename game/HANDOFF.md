# Game handoff

**Start here.** The [build plan](../design/build-plan.md) says what's done, what's next, and what's waiting for Serena. We're in Phase 2, and next in it is the Nest, when she says go. Clover and the other sculpts have a deadline of their own, December 27. The updates below are a dated log, newest first, for how each thing works in the code. **Don't ask Serena anything because an old update says "awaiting" or "ask her".** Most of those were answered long ago. What's really waiting for her is the short list in the build plan. Further down is the original handoff for the hill and Mrs. Birdsong, long since built.

Current integration and custody instructions are in [AGENTS.md](../AGENTS.md). The [branch register](../governance/branches.md) distinguishes current work from the dated handoffs below. Historical D-numbers here use the [playable-slice lineage](../design/playable-slice-decisions.md).

> **Update, December 24, 2026, newest: the ground, grass and moss are in the garden ([D-112](../design/decisions.md#d-112--the-ground-grass-and-moss-go-in-the-garden)).** Serena asked for them and hasn't seen them there yet. What grows where: `src/core/meadow.js`. How it looks, by season and hour, and what the phone is handed: `src/render/meadow.js`. New furniture must be in `OBSTACLES`, or in `rooms` in `meadow.js`, or grass grows through it. The bumps in the ground load after the garden opens. Tests: `test/meadow.test.js`. Speed on her phone is unmeasured; the first thing to lower is `tufts`. Trees and bushes are next to match.
>
> **Update, December 24, 2026: the small speech card is in the game ([D-108](../design/decisions.md#d-108--the-small-speech-card)).** Serena tried it and accepted it. The card: `src/app/speech.js`. Pages, and where the camera goes: `src/core/speech.js`. The card tells the game what's on it through `speak` and `spoken` in `src/core/game.js`. A new resident who talks needs an entry in `speaker` there, and `beats` on their longer lines. Anything new that pops up should start with `if (speech.wait(...)) return;`. Tests: `test/speech.test.js`. **Next:** the Nest in 3D (D-105) when Serena says so, or the camera that holds on to someone (04V).
>
> **Update, December 23, 2026: the felt pond frog is on its lily ([D-107](../design/decisions.md#d-107--the-felt-frog-takes-over-the-lily)).** Serena, on its test page: "It moves smoothly put it in the game." In the garden, December 24: "already seen in game and approved this". Movement: `src/core/felt-frog.js`. Drawing: `src/render/felt-frog.js` and `drawFrog` in `src/app/main.js`. When it hops: `hopAbout` in `src/core/game.js`. Tests: `test/pond-frog.test.js`. This doesn't change what comes next, below.
>
> **Update, December 23, 2026, newest: Mrs. Birdsong's second body is in every garden ([D-103](../design/decisions.md#d-103--mrs-birdsong-and-the-player-made-again-and-the-little-one-goes-in-too)). Start here.** Serena, after seeing both: "Yes the new Birdsong can replace the one in game." When she moves and what she holds: `src/core/birdsong.js` and `drawHer` in `src/app/main.js`. Tests: `test/birdsong.test.js`. To go back to the first body, revert the commit that made the switch; her files are still in `assets/residents`. Checked only in a desktop browser drawing in software, so ask how she runs on Serena's phone.
>
> **Clover, only when Serena says to start.** She's holding Clover for a fresh chat. Clover isn't sculpted, and nothing has been spent on them.
> - Sheet: `concept-art/characters/CH-23-clover.png`. Seven clips: `design/animation-references/CH-23-clover-*.mp4`.
> - Begin at step 1 of [the resident skill](../asset-foundry/make-a-resident/SKILL.md), and read [what Mrs. Birdsong taught](../asset-foundry/make-a-resident/references/bones-and-movements.md#what-mrs-birdsong-taught) before the bones. Clover has a child's proportions, a satchel and their own run, so measure every joint from the sheet.
> - Meshy has 165 credits and ends December 28 (D-098). Mrs. Birdsong took 40.
> - Peregrine, Fern, Nettle, the Cartographer and Wisp still wait for their clips. Anyone without clips on December 27 is sculpted from their sheet.
>
> **Update, December 23, 2026, earlier: the Angler is accepted ([D-100](../design/decisions.md#d-100--the-angler-joins-the-game)).** Serena played with him: “he's perfect, you did well.” The garden no longer waits for residents before it opens (`expecting` in `src/app/main.js`, `warm` in `src/render/playcanvas.js`), and he has a Look Closer page. Ask how the opening feels on her phone. Next, in her order: sculpt Mrs. Birdsong again with [the resident skill](../asset-foundry/make-a-resident/SKILL.md) and rebuild her, keeping her skin and face; the six residents without clips aren't sculpted until their clips arrive or it's December 27; then the player (D-103). The plans in D-101 to D-103 aren't built, apart from the frog being “it”. When he moves and why: `src/core/angler.js`.
>
> **Update, December 23, 2026: both people's colours show on the fox and the bear ([D-097](../design/decisions.md#d-097--both-peoples-colours-show-on-the-felt-fox)).** Serena tried him in the game and couldn't see Rowan's lavender. `DYE`, `STRANDS`, `SOAK` and `SILK_DEPTH` in `src/core/felt-fox.js` set how much of it shows. The bear had the same shyness and, with her yes, has the same cure (`DYE`, `STRANDS`, `SOAK`, `THREAD` in `src/core/felt-bear.js`). Serena accepted both the same day, so all four felt Hatchlings are done.
>
> **Update, December 23, 2026: the felt fox is in the game ([D-096](../design/decisions.md#d-096--the-felt-fox-joins-the-game)).** All four Hatchlings are felt now. Serena accepted the fox on his test page ("He looks great!"). When she accepts him there, put her words in `design/looks.json`. Colours, marks, wool, faces, trot and moves: `src/core/felt-fox.js`. Drawing: `src/render/felt-fox.js`. His moments in the garden: `H.pounce` and `H.swish` in `src/core/game.js`. Tests: `test/felt-fox.test.js`. Checked only in a desktop browser drawing in software, so speed and Safari are unknown. If Look Closer is slow, lower `CURLS` in `src/core/felt-fox.js` first.
>
> **Update, December 23, 2026: the felt bear is in the game ([D-095](../design/decisions.md#d-095--the-felt-bear-joins-the-game)).** Serena accepted him in the game: "He's adorable and looks great in game! I love his walk." One small thing to fix in passing: the first two times he's admired he looks bashful, while the caption says he lifts his chin. She hasn't said whether Look Closer runs smoothly. If it doesn't, lower `CURLS` in `src/core/felt-bear.js` first. Colours, marks, wool, faces, step and moves: `src/core/felt-bear.js`. Drawing: `src/render/felt-bear.js`, through the studio in `src/render/felt.js`. Why he makes each face: `src/core/feelings.js`, for the bear only until step 04B. Tests: `test/felt-bear.test.js`. Checked only in a desktop browser drawing in software, so speed and Safari are unknown.
>
> **Update, December 23, 2026: Mrs. Birdsong has the hatchlings' felt and a Look Closer page ([D-091](../design/decisions.md#d-091--mrs-birdsongs-felt-skin-joins-the-game-with-a-page-of-her-own)).** Serena, on her test page: "Yes that is exactly what was missing." Skin and face: `src/render/felt-skin.js`, put on in `loadResident`. Page: `birdsongStage` and `birdsongNotes` in `src/app/main.js`, words in `BIRDSONG.notes`. Her spring and summer hats came the same night ([D-092](../design/decisions.md#d-092--mrs-birdsongs-spring-and-summer-hats)): `experiments/felt-birdsong-skin/hats.py` makes them and `felt-skin.js` draws them. After a change, put the new hashes in `build.mjs`. Serena, in the game: "She looks good." Her hair and hats get a later pass, step 04R (D-093). The skin is in the felt-yarn-character skill now, for anyone (D-094). **Next:** bring the bear into the game. Serena has accepted his test page, and `experiments/felt-bear/README.md` lists what's left. **Test pages:** the `hollisaine-sonoma` Netlify team ran out of credits on December 23, 2026, so new ones go in Serena's `serena-sonoma` team (free plan), locked to her login. Publish sparingly there, and don't buy credits without her OK.
>
> **Update, December 23, 2026: Button has his questions and his own Look Closer page ([D-090](../design/decisions.md#d-090--buttons-questions-and-his-page)).** Serena saw him on the hill the night before: "He looks great." Of these: "Just tested button and he's great!" Poses: `found`, `again` and `room` in `src/core/felt-button.js`. When and why: `ask` and `question` in `src/core/songbird.js`. Screen: `offerButton`, `buttonStage` and `buttonNotes` in `src/app/main.js`. **Serena's order ([D-089](../design/decisions.md#d-089--faces-first-smaller-speech-a-steadier-camera-and-people-in-the-hatchlings-felt), rollout step 04P):** Mrs. Birdsong's skin and face in the axolotl's felt. Done, see above. Then the bear and fox, then the small speech card and the camera.
>
> **Update, December 22, 2026: Button is on the hill ([D-088](../design/decisions.md#d-088--button-joins-the-hill)).** Serena said "He's good to go" on his test page. Where he is and why: `src/core/songbird.js`. How he looks and moves: `src/core/felt-button.js` and `src/render/felt-button.js`. `drawButton` in `src/app/main.js` finds her hat and puts him on it. Tests: `test/songbird.test.js`. He adds about 90,000 drawn triangles and seven draw calls. Checked only in a desktop browser drawing in software, so ask how smoothly the hill runs with both of them. If it doesn't, simplify his body in `experiments/felt-button/build_model.py` first: his loose wool is already thinned to his size.
>
> **Update, December 22, 2026: Mrs. Birdsong has her faces, her raised finger and her mended cuff ([D-084](../design/decisions.md#d-084--mrs-birdsongs-face-finger-and-cuff)). Start here.** Serena accepted them on her phone: "She comes out well and the expressions and movements are noticeable." She hasn't seen what came after: the camera that makes room for her while she talks (`birdsongPose` in `src/core/game.js`) and her hand at the telescope. She hasn't said whether the hill runs smoothly. What she does and when: `src/core/acting.js` and `perform` in `src/core/hill.js`. What moves: `src/render/acting.js`. Test room, "Mrs. Birdsong", holds any face or repeats any gesture. Her winter hat ([D-085](../design/decisions.md#d-085--mrs-birdsongs-winter-hat)) and her beret ([D-086](../design/decisions.md#d-086--the-beret-and-button-on-his-own)) came next, and Serena hasn't said how they look yet. Still to make: the rose felt hat and the straw hat. Button gets his own model, and his spots on her hats are measured.
>
> **Update, December 22, 2026: Mrs. Birdsong's own body is in the hosted game ([D-083](../design/decisions.md#d-083--mrs-birdsong-joins-the-game)).** Serena, in the game: "She's pretty good actually!" She hasn't said whether the hill runs smoothly on her phone, so ask. Checked only in a desktop browser drawing in software, so speed, memory and Safari are unknown. On the hill she adds about 460,000 drawn triangles a frame, shadows included, and 26 draw calls. If she runs slowly, draw her fuzz only up close first. If she looks off, change `SOFT` in `src/render/playcanvas.js`, never `felt-yarn.js`.
>
> **Update, December 22, 2026: the axolotl's faces and moves are in the game ([D-080](../design/decisions.md#d-080--the-axolotls-faces-and-moves-join-the-game)). Start here.** Serena accepted them on the test page, and in the game on December 23, 2026. Moods and moves: `src/core/felt.js`. Face: `src/render/felt.js` and `felt-face.js`. The game asks for her moves through `stretch`, `cheer`, `rock` and `drowsy` on `frame.hatchling`. `creaturePose` takes `expression`, and in ordinary play nothing passes one yet.
>
> **Update, December 22, 2026: the felt bunny is in the game ([D-079](../design/decisions.md#d-079--the-felt-bunny-joins-the-game)). Start here.** Serena accepted her in the game: "She looks great in the game and moves smoothly." If she ever runs slowly, lower `CURLS` in `src/core/felt-bunny.js` first. Core: `src/core/felt-bunny.js` (colours, marks, curls, faces, hop). Drawing: `src/render/felt-bunny.js`, through the studio in `src/render/felt.js` that she shares with the axolotl. Tests: `test/felt-bunny.test.js`. Next, with Serena's word: a felt bunny Budling.
>
> **Update, December 22, 2026: the felt axolotl is in the game ([D-077](../design/decisions.md#d-077--the-felt-axolotl-joins-the-game)). Start here.** Serena accepted the look on her phone, December 22, 2026: "She looks so good!" She hasn't said whether Look Closer runs smoothly, so ask. If it doesn't, lower `FIBRES` in `src/core/felt.js` first. Core: `src/core/felt.js` (colours, marks, wool, yarn, pose). Drawing: `src/render/felt.js` (`KEEP` sets how much she dims at night). Tests: `test/felt.test.js`. The nap (D-074) no longer applies to her. The fox, bunny and bear, and both budlings, still differ from their sheets ([ledger](../design/looks.json)). Rebuild them with the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md) (D-078), one at a time. **The Bunny Hatchling has since been done.** The others wait for her word.

> **Update, December 22, 2026, later: the art leads, the model follows ([D-075](../design/decisions.md#d-075--the-art-leads-the-model-follows)).** All four hatchlings have drifted from Serena's approved sheets ([side by side](../design/look-check/2026-12-22-hatchlings-against-sheets.jpg)). Don't read "accepted" in any note below as approval of a model's colours, eyes, shape or material. The axolotl Hatchling is being rebuilt [outside the game](../experiments/felt-axolotl/README.md) to the felt look Serena chose; no model in the game has changed yet. Before showing her any companion work, put it beside its sheet.

> **Update, December 22, 2026: hatchling looks and the Test room.** All of this is on main and deployed to the private test page.
>
> - **Awaiting Serena's phone check, not yet accepted:** the matte coats (`81ae3df`: PlayCanvas inverts gloss on imported models, so the felt had been near-polished), Look Closer's brighter lights (`56d744c`, `STAGE_LIGHT` in `src/render/playcanvas.js`), the hatchlings' eyes set against their cheeks (`81ea93b`, `face.seat` in `src/core/creatures.js`), and the Test room ([D-073](../design/decisions.md#d-073--the-test-room)). Record each one she accepts in the decision log.
> - **Test room.** `src/core/tryout.js` holds the choices and makes the pretend garden. `src/app/testroom.js` is the panel. Checked in a browser at phone size with eight different gardens; the saved garden was unchanged after each. Not yet seen on a phone.
> - **New, awaiting Serena's phone check: the nap ([D-074](../design/decisions.md#d-074--the-companions-felt-gets-a-nap)).** Every hatchling and both budlings now have loose fibres standing off the felt. Lengths and light directions are in `src/core/nap.js`, the drawing and its settings (`NAP`) in `src/render/nap.js`, and `growNap` in `src/render/playcanvas.js` puts it on. Ask how it looks and whether Look Closer stays smooth: up close it took three to four times as long to draw in software here, and it has not been timed on a phone. The quickest saving is fewer layers in `NAP.layers`.
> - **Back from Muse: the axolotl's turn in felt.** Serena loved it (December 22), which closes step 4 of the [Animation Workshop pilot](../research/animation-workshop.md).
> - **Offered, not authorized:** building Bramble's model. Bramble's felt maps are in `assets/bramble/materials/`.
> - **Substance 3D for Blender** is available to every session ([setup](../asset-foundry/substance/README.md)). It connects; making maps from a real `.sbsar` is untested. Serena said this is not the go-ahead for Bramble.
> - **Talking with Serena.** She is the founder and the originator of the workshop. Write to her in plain, natural prose, and don't hand her prompts to run.
>
> **Update, December 10, 2026: the founder approved the Bunny Budling in round 1. They asked to hold the remaining budlings, so don't start the bear (CH-30) or the axolotl (CH-32) until they ask.**
>
> **Update, December 10, 2026: the Bunny Budling (D-040), Gate D's first family, round 1 of at most 2, awaiting the founder's yes.** `assets/budlings/budling-bunny.glb`, SHA-256 `a491d874…186cd3`, from Meshy task `01a25d62` (20 credits, balance 825 to 805), built by `assets/budlings/bunny/scripts/build_budling.py` (two builds, identical bytes). Its petal buds are its own felt with their own bones; its lop-ear swing is capped by `bones.earIn`. 0 ear or bud crossings in twelve poses with `assets/budlings/fox/scripts/part_clearance.py`. The founder menu now has a button per budling. Record: `research/budlings/bunny-budling.md`. **Next:** on the founder's yes, the bear from CH-30, then the axolotl from CH-32, one at a time, at most two rounds each.
>
> **Update, December 10, 2026: the founder accepted the Fox Budling in game after round 2 (deployed by run 48434153455, commit `009bd16`). Gate D is next.**
>
> **Update, December 9, 2026: round 2 of the Fox Budling (D-038): the wing buds.** The founder accepted round 1 except for the buds, which didn't match CH-34 and had felt poking through. They are now folded wings of four gold-veined almond feathers (`budMesh`/`budRest` in `src/core/props.js`, placement in `prepareCreature`), measured at 0 bud vertices inside the felt in all ten test poses with `assets/budlings/fox/scripts/bud_clearance.py`. The model is unchanged. Record: `research/budlings/fox-budling-revision.md`, round 2. This was the last revision round. **Next:** on the founder's yes, Gate D (bunny CH-28, bear CH-30, axolotl CH-32, about 20 credits each).
>
> **Update, December 9, 2026: deploys now go through GitHub (D-037).** `.github/workflows/deploy.yml` deploys any push that changes the game, provided its history includes the live build (tag `deployed`; until the first run, `f81aa70`). The founder added the repository secret `CLOUDFLARE_API_TOKEN`, and the first GitHub deploy (run 48413569302, attempt 2) published commit `485bd64` as version `0cb5bcaa-b9ca-46d2-9f8c-8b608aad723e`: tests, build, deploy, 404 without the key and the `deployed` tag all passed, and `GATE_KEY` is still set. `deploy-bundle.mjs` remains the fallback from a session. Sessions push, then check the run in the Actions tab.
>
> **Update, December 9, 2026: the Fox Budling now follows CH-34 above the shoulders (D-038), round 1 of at most 2, awaiting the founder's yes.** Branch `claude/fox-budling-concept-redesign-ak2d1i`. The model is `assets/budlings/budling-fox.glb`, SHA-256 `704fe1af…bd42997`, made from the draft's own head, mirrored, with ember rims, cream cups, ruff and lower face, and cocoa paws. The tail is unchanged. No credits were spent. Record: `research/budlings/fox-budling-revision.md`. **Next:** on the founder's yes, Gate D builds the bunny (CH-28), bear (CH-30) and axolotl (CH-32), each from its own sheet with the same recipe (about 20 credits each). If they ask for changes, there is one round left. If it still isn't right after that, stop and report why.

> **Update, December 9, 2026: growing up to Budling (D-036) is live as Cloudflare version `53f7fc1e-18da-4954-b8fb-fb7ff2be4db1`, build `game-bfbf44d99c` (hosted page SHA-256 `a263d9a7…1a722d39`, matching the deployed Worker), awaiting the founder's test.** Branch `claude/hatchling-to-budling-kmcarq`.
>
> - **What's in it.** The growth moment: sleepy after the last Bond Book page, home to the cushion, tucked in, waking bigger with two buds; then the doorframe mark, the portraits and the apple carried in its mouth. It lives in `src/core/growth.js` and `game.js`, with the drawing in `src/app/main.js`. Gate B's Fox Budling, `assets/budlings/budling-fox.glb`, SHA-256 `ae740535…2dac8b`, is built by `assets/budlings/fox/scripts/build_budling.py`. The founder menu has "See the fox budling" for founders whose own companion is another family.
> - **Spend.** One Meshy task, `01a25a05`, cost 20 credits, taking the balance from 845 to 825. Nothing else was spent. The record is in `research/budlings/fox-budling-pilot.md`.
> - **Deploying from here.** A plain `wrangler deploy` fails at the asset upload, because the proxy replaces wrangler's upload ticket with the account token. Use `node deploy-bundle.mjs index.html game.<hash>.js a/<new asset>`, then deploy with `--config dist-deploy/wrangler.jsonc`. The game README's hosting section has the full steps and the checks. A lasting fix needs the environment's Cloudflare secret to leave that one request alone, or the founder to deploy once from their own machine; either way, plain deploys work again afterwards. `GATE_KEY` is unchanged.
> - **Next.** Record the founder's answers to the three questions on the results card. Gate D, the bunny, bear and axolotl budlings, waits on the founder's view of the pilot: the same recipe, about 20 credits each. Keep the hatchling files unchanged. After that come the Budling's cellar recipe and the Bloom.
>
> **Update, December 9, 2026: the founder accepted the private Cloudflare deployment (D-034) on iPhone; it is now the test build. Next: the Hatchling-to-Budling milestone (design section 5, Budling).** Meshy credits for the Budling models are authorized under the hybrid asset plan (D-035): run the Gate A preflight, then the Gate B Fox Budling pilot, without asking again. Record each task's spend.
>
> **Update, December 9, 2026: the game is deployed privately on the founder's Cloudflare account (D-034).** It's at `where-stars-hatch.neptune-archives.workers.dev`, behind a private-link gate (`game/worker/gate.js`, key in the Worker secret `GATE_KEY`). The founder has the link; the address alone gives a 404. Build with `node build.mjs --host`, deploy with `npx wrangler@4.172.1 deploy` from `game/` (see the game README). The Cloudflare account is one the founder made for Claude and ChatGPT to manage directly, and they chose to keep the token they shared (founder decision, December 9). It is saved as this environment's network secret for `api.cloudflare.com`, so sessions here can deploy without asking. Run wrangler with `CLOUDFLARE_API_TOKEN=proxy-injected` (the proxy supplies the real token) and `CLOUDFLARE_ACCOUNT_ID=4a2df916bb8abcd3bd9d13d9c043ca3e`. It is never in the repository. The Claude test page (version `1796799016-063a`) stays until the founder confirms the Cloudflare version. Next: the Budling, whose models need the founder's choice of Meshy (credits) or hand-modelling in Blender.
>
> **Update, December 9, 2026: D-033 was accepted by the founder on iPhone (page version `1796799016-063a`).** Next: the Budling, which needs new models for four families, and the page has about 2 MB of room left, so the private Cloudflare hosting plan comes first. It is written up for the founder's approval, and nothing has been deployed.
>
> **Update, December 9, 2026: D-033 (Admire, a tap card that closes on an outside tap, and the pocket toolbar) is published as page version `1796799016-063a`, build `game-f9dc44aecf` (SHA-256 `bd9f6089…2252dd`, confirmed on the page), awaiting the founder's test.** The founder accepted D-032 as revised (version `1796797300-42ef`). Admire is `admire()`/`updateAdmire()`/`admirePose()` in `src/core/game.js`, with its lines in `HATCHLING.admire` in `src/core/content.js`. The toolbar is `nav#pocket` in `index.html`, with the `--pocket` offset that keeps the stick, pad and cards above it, and `pocketState()` in `src/app/main.js`. Next: the founder's answers. After that, the sleepy walk home and the Budling growth once all pages are found. "Go to bed" (9 PM–6 AM, a mat in the bedroom) waits for the cottage interior.
>
> **Update, December 9, 2026: D-032 revised after the founder's test and published as page version `1796797300-42ef`, build `game-ee9a45a1a4` (SHA-256 `ca29305d…7b4ba`, confirmed on the page), awaiting the founder's test.** The founder accepted the Bond Book's pages, wording and See the connection. They asked for habits you can see (now body language: `hatch.pose` pitch, roll, ears and tall, set by each habit in `updateQuirk`) and a slower pace (`PACE` in `game.js`: one page an evening, never the hatching evening, 150 s into an evening, 600 s together for the first page and 1,200 s more for each later one; time together is `garden.bond.together`). The founder's menu has "Show me a habit now" (`act('quirk:test')`). 90 tests and the browser regressions pass. Next, after their answers: the sleepy walk home and the Budling growth once all pages are found. Later, more Bond Book pages as residents and astrology arrive.
>
> **Update, December 9, 2026: quirks, their encounters and the Bond Book (D-032) are published as page version `1796794908-a248`, build `game-23b61ed9e7` (SHA-256 `452e1bf6…f9d25`, confirmed on the page), awaiting the founder's test.** Quirk selection and page text live in `src/core/quirks.js`, the words in `BOND` in `content.js`, and the encounters in `game.js` (`startQuirk`, `updateQuirk`, `respondQuirk`). The quirk list is kept on `garden.hatched.quirks` and the pages found in `garden.bond.pages`. 90 tests and the browser regressions pass. Next, after their answers: once all pages are found, the sleepy walk home and the Budling growth. The page is 14.72 MB of 16 MiB.
>
> **Update, December 9, 2026: Look Closer as a stage with field notes (D-031), page version `1796792406-eb2d`, build `game-fcd9df1bc1`, was accepted by the founder on iPhone.** D-030 (Venus ornaments, favourite spot, saved profile) was accepted on iPhone. The stage is a separate PlayCanvas layer (`R.stage` in the renderer), and the world pauses while it is open. Silhouettes live in `src/core/silhouettes.js`, one line per family. 80 tests and the browser regressions pass. Next, after their answers: quirks from the hard aspects, with the encounters and the Bond Book.
>
> **Update, December 9, 2026: the genetics pass, second part (D-030), is published as page version `1796790776-488f`, build `game-a7ae0a36bf` (SHA-256 `1458b991…fb73ef`, confirmed on the page), awaiting the founder's test.** It adds the Venus ear and frill ornaments, the favourite spot from the strongest contact, and the saved, versioned genetic profile (appearance only, mirrored with the account; no signs or birth data). 77 tests and the browser regressions pass. The questions are on the results card and in the game README. Next, after their answers: quirks from the hard aspects, with the encounters and the Bond Book (the Budling gate). The page is 14.70 MB of 16 MiB.
>
> **Update, December 9, 2026: the genetics pass, first part (D-025), page version `1796782787-6c20`, was accepted by the founder on iPhone.** `main` has been merged into this branch, bringing in the companion growth design, the hybrid asset production plan and four decisions, renumbered D-026 to D-029. The Budling and Bloom concept sheets CH-28 to CH-35 are in `concept-art/companions` with review notes. Next: the genetics pass, second part.
>
> **Hybrid asset production plan (research/hybrid-asset-production-plan.md).** Consult it for any companion, resident, wardrobe, building, vegetation, furniture or prop asset. Gate A facts from this session's container, December 9:
>
> - Blender 4.3.2 is installed at `/usr/local/bin/blender`.
> - No Meshy connection is configured.
>
> The genetics work so far needs no new assets: marks, ornaments and tints are built in code on the existing hatchling GLBs. No generation, spending or pilot has been authorized. The Fox Budling pilot (Gate B) waits for the founder's go-ahead.
>
> **Update, December 9, 2026: the four hatchling families (D-024) (page version `1796780120-ef6c`, build `game-0ed52635f2`) were accepted by the founder on iPhone. Next: the genetics pass (design section 4).** The page is 14.69 MB of its 16 MiB, so the next large asset needs the hosting plan: a private deployment on the founder's existing free Cloudflare account (they hosted Astral Bloom there), written up for their approval before anything is deployed.
>
> **Update, December 8, 2026: the orchard (D-023), page version `1796756051-45ec`, build `game-e7d084ddfe`, was accepted by the founder on iPhone.** The first look found the shake invisible (the tree faded) and the apple badly placed in the hand; both are fixed (see the game README). After their answers: the fox, bear and axolotl hatchling families. **Hosting:** the founder already has a free Cloudflare account (they hosted Astral Bloom on it). When the real character models push the page past the 16 MiB private-page limit, write a migration plan to a private Cloudflare deployment starting from that account, and get the founder's approval before deploying anything.
>
> **Update, December 8, 2026, earlier: Mrs. Birdsong's chart question (D-022), page version `1796751337-1f3e`, build `game-86003567f2`, was accepted by the founder on iPhone. Next: the orchard. Hosting outside the private page is an open founder decision; see the founder conversation of December 8.**
>
> **Update, December 8, 2026, later: front door round two (the egg and the hatching, D-021) was accepted by the founder on iPhone.** The egg now lands in front of the cottage steps instead of in a bush (page version `1796749668-8894`, build `game-96ac6ace48`). Next, after their answers: Mrs. Birdsong's chart question, then the orchard. The fox, bear and axolotl models come later, with a page-size plan.
>
> **Update, December 8, 2026: built, published and accepted by the founder on iPhone.** The cottage-step fix is live as page version `1796729602-f287`; its first opening carried the founder's three evenings across the new build, confirming D-018. Front door round one (two births and Our chart, D-020) is published as page version `1796730879-4031` and was accepted by the founder on iPhone. Next is round two: the title's falling stars and lullaby, the egg and the hatching from the Astral Bloom scene (D-016). After that come Mrs. Birdsong's chart question and then the orchard.
>
> Earlier note: Branch `claude/trusting-cerf-yxvfun`. The save carry-over fix is D-018 and the hill is D-019. Build `game-db064f4979` is private page version `1796728034-7273` (see [the game README](README.md#published-december-8-2026-the-hill-and-mrs-birdsong)). Next steps:
>
> 1. Record the founder's answers and results card in `game/README.md` and under D-018 and D-019.
> 2. On the next build, confirm that the "Account copy" line shows the garden carried over (`opened the account copy`). That is the first real test of D-018 across a new build.
> 3. Then the orchard.
>
> The text below is the original handoff, kept as it was.

December 8, 2026. Repository `sonomaserena/where-stars-hatch`, branch `claude/engine-comparison-handoff-k20yx9`, from the commit that adds this file. Read [AGENTS.md](../AGENTS.md), then [the game README](README.md), then this.

## Where things stand

The first playable slice is an evening at the dock, built in PlayCanvas 2.24.2 (D-011, D-013, D-015). The founder has accepted four rounds on iPhone, all at about 52–56 fps:

- the first evening;
- coming back on a later evening (doorstep, bench and reeds scenes; the Angler's snag; Conversational Curiosity);
- the sculpted CH-06 bunny hatchling (D-016);
- trees you walk through that melt away when they are in the way (D-017).

Each acceptance is recorded in `game/README.md` and under its decision in `design/decisions.md`.

The live private test page is artifact `8315fdc5-e859-4836-b599-aeb4f0ecf52b`, version `1796725960-6a61`, build `game-ae707b58b2`. Its `dist/index.html` SHA-256 is `2a2501b55d9b4862c97a1b8dec301185ae760e3cacb9a60c268e5ac41789d32f`.

## The assignment

Build the next pass: **the stargazing hill and Mrs. Birdsong.** Extend the loop from the dock up to the hill at dusk, where Mrs. Birdsong sets up her telescope. The founder tests it on iPhone and answers the results-card questions.

Read these first:

- [Volume I](../design/narrative/Volume-I-Founding-Residents.md), "Mrs. Birdsong · The woman who wants the next chapter", sections A–H. It is canon for her voice, her roughly 70/30 everyday-to-guidance rhythm, her Conversational Curiosity, and the Mr. Birdsong rules.
- The Angler's section of Volume I, for their standing debate with her about whether fish appreciate the stars.
- [The game design](../design/game-design.md), sections 3 (the loop: cottage, dock, hill, orchard; the telescope's silhouette draws you uphill), 7 (residents, her day, three ways of speaking) and 10 (look and sound, including her rising-whistle voice).

What already exists:

- `PLACES.hill` is at `fromLatLon(-48, 115)`, on the far side of the planet. It has a stand-in telescope and an obstacle in `game/src/core/world.js`.
- The path loop already runs dock → hill → orchard.

Sensible defaults, to change if the work shows better:

- **Her model.** She is a stand-in built from the test doll, the way the Angler is: recoloured, with round brass glasses, an oversized knit and a hat. Her real character comes later.
- **The lure.** Once the frog is found, the telescope silhouette and something lit on the hill draw you on from the dock.
- **Her lines.** One ambient line or gesture as you approach. She is distracted at the telescope, as section 7 says. Tap her for ordinary talk; after that, follow her Curiosity rules.
- **What waits for charts.** Her chart question ("What did you notice about our charts?") needs the chart engine (D-016), which isn't in yet. Leave it out. Don't fake it.
- **Mr. Birdsong** shows only through objects: a second teacup, enormous slippers, a crossword. The player's question about him follows Volume I exactly, if it fits this pass.
- **Tests.** Keep everything in `src/core` engine-independent and covered by `node --test`, as the existing tests are.

## How to build, check and publish

- In `game/`, run `npm install`, `npm test` (23 pass at handoff) and `npm run build`. The build writes `dist/index.html`, one self-contained page of about 10.2 MB (the host limit is 16 MiB). It checks the doll and bunny files against their recorded SHA-256s.
- Check headless with the pre-installed Playwright Chromium.
  - Serve `dist/` with `python3 -m http.server 8765 --bind 127.0.0.1`. Stop the server afterwards.
  - `window.__wsh.game` exposes the game for scripted placement. `player.w.n` is the position, `player.w.f` the facing, and `camera.heading` the camera direction; set `player.auto = null` first.
  - Seeding `localStorage` with an init script reproduces a returning player.
- Publish with `publish_files` to the artifact above:
  - pass `base_version` (the live version) and `index.html` pointing at `game/dist/index.html`;
  - then confirm the SHA-256 with `list_files`;
  - the `downloads` capability is already declared (for exporting a garden copy). Don't redeclare it unless the capabilities change.
- Put the pass's questions on the results card in `game/index.html` (the `<ol>` under "Tell me, in your own words"), and ask the same questions in the message.
- Record each publish and each founder test in `game/README.md`. Record decisions as short entries in `design/decisions.md`. Commit with only the `Claude-Session:` trailer: no model names in commits or files. Push only to this branch, with `git push -u origin`, retrying with backoff. No pull request unless asked.

## Open items

1. **Saves don't survive a new build. Recommend fixing this pass.** The last results card read "Saves: opened new" on a phone that had played earlier evenings. The likeliest cause is that the host gives each published version fresh `localStorage`. That is an inference and hasn't been tested.
   - The host's `db` capability keeps per-person state between visits (see `describe_capabilities`). The recommended fix is to mirror the garden save to `db` per-person state and keep `localStorage` as the local copy. Load whichever is newer by `seq`.
   - The save holds no birth data today. Before charts arrive, birth data must stay local-first (AGENTS.md): it must not go into `db` without an informed opt-in. That is a privacy decision to bring to the founder with a recommendation.
   - Without the fix, every new build resets the founder's garden.
2. **Stand-ins.** The player and the Angler are the test doll (D-012). Their real characters, and Mrs. Birdsong's, are still to be made. Trees, cottage, dock, frog and bench are simple built shapes. The art-direction pass remakes them in the game's own look (design section 10). Don't polish them now.
3. **The bunny's chart tint isn't applied**, because there are no charts yet. The bunny wears its own cream felt.

## Later

The order of what comes next is in the [build plan](../design/build-plan.md). The list that stood here is done, apart from the seasonal nights and residents' own days (Phase 4) and a hatching that's more fun (Phase 8).

## Boundaries

Keep the game private: the founder plays through the private test page. Ask the founder before releasing to players, spending money, buying assets or deploying publicly. Never overwrite the doll or hatchling files in `assets/`. Use synthetic data only.

Founder bandwidth (AGENTS.md): decide routine things yourself. Don't send menus of options. Escalate only real money, privacy, public release or identity, each with a recommendation and a default. Write to the founder in conversational prose; use they/them for the founder, and "he" for the doll.
