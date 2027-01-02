# Game handoff

**Start here.** The [build plan](../design/build-plan.md) says what's done, what's next, and what's waiting for Serena. We're in Phase 3: the cottage is in the game, and Serena approved the first pass on December 25, 2026. The sculpts have no deadline any more, because Meshy carries on (D-113). The updates below are a dated log, newest first, for how each thing works in the code. **Don't ask Serena anything because an old update says "awaiting" or "ask her".** Most of those were answered long ago. What's really waiting for her is the short list in the build plan. Further down is the original handoff for the hill and Mrs. Birdsong, long since built.

Current integration and custody instructions are in [AGENTS.md](../AGENTS.md). The [branch register](../governance/branches.md) distinguishes current work from the dated handoffs below. Historical D-numbers here use the [playable-slice lineage](../design/playable-slice-decisions.md).

## 3.3 — Tea at home and the last fittings

**Checkpoint B accepted, January 2, 2027.** Serena, on her iPhone: "Test checklist successful." She also found the room cramped, recorded with measurements and the approved way forward in [D-211](../design/decisions.md#d-211--a-roomier-cottage-walked-before-its-built) (build plan 3.14). 3.3 stays open only for the reading-wall shelf. From main `35d3261c` on `claude/happy-curie-qrjazd` ([packet](../design/build-packets/3.2-3.3-finishing-the-cottage.md), [D-210](../design/decisions.md#d-210--tea-at-home-and-the-cottages-last-fittings)). Privately deployed at `d0f8fa88` (build `game-0eae1e9945`; [run 53308632908](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53308632908) passed tests, build, deploy and the privacy gate). The commit that records this changes only these notes.

**Accepted review.** The retired **Test tea at home** checklist opened a fresh pretend garden inside the cottage with the panel shut: pour it yourself, the easy pour, changing your mind and going up to bed, less motion, then the new things one at a time. Again and Next check are on the card. Places → Making tea keeps the same five.

**How.** `core/rooms.js` owns the cup: `tea` is `walk`, `pour` or `ready`, and one check each frame clears it if the kitchen view, your hands or your feet are busy with anything else. `also()` is the way back while the tea has the main button. `app/main.js` puts the ring over the cup and refuses tea during a fade, Photo or Look Closer. `render/cottage.js` makes the steam the first time it's needed and turns it off afterwards. The fittings are in `experiments/lookdev-room/cottage-things.js`, baked by `tools/bake-cottage.mjs`.

**Fit.** The walkable floor is the same 1,830 of the map's 10 cm squares before and after, in the same places. Only one new thing stands on the floor, the basket, and it's on the slab where you couldn't walk. Repacking shifted the existing cloth by 2.2 mm at most and the brass by 0.04 mm.

**Verification.** All tests pass, eight of them new. Hosted desktop Chromium with software drawing, at 390 × 664 and 664 × 390: the checklist by its own buttons, pouring by holding, letting go half-way and carrying on, the button, a tap on the ring, Photo opening mid-pour, stepping back, less motion, dusk, leaving and coming back. The kitchen view and the walk to bed were started by script rather than by double tap. No page errors, and nothing new fetched after the room was open. The steam is at most 12 extra pieces to draw while there's tea, and none otherwise. Single page 15,333,849 bytes, 1,443,367 free; it has no packed cottage.

**Limits.** Not heard or felt on a phone yet. Software drawing was too slow to judge how the steam moves. VoiceOver wasn't run, though the ring and both buttons are ordinary labelled buttons. The reading-wall shelf is outstanding (D-210).

### Build learning

- **Choice:** the steam was drawn three times over before it could be seen. The chimney's own strength vanished against cream and honey. **Next use:** judge a quiet cue at phone size against the colours behind it.
- **Evidence:** unchanged walkable floor on a 10 cm map was reported as proof of fit, and the room still felt cramped. **Next use:** measure the width of each way through, and hold it to the blueprint's 90 cm.
- **Evidence:** a planned place on the front arc of the wall can't be seen indoors, because that wall comes away. **Next use:** check a fitting's angle against the cutaway before measuring anything else.
- **Evidence:** a test view of one object can be blocked by the player. **Next use:** put the player somewhere known first.

## 3.2 — The pair's two stars

**Done · Checkpoint A accepted, January 2, 2027 (Pacific).** From main `e5a2df51` on `claude/wizardly-fermat-pdljvq` ([packet](../design/build-packets/3.2-3.3-finishing-the-cottage.md), [D-209](../design/decisions.md#d-209--the-two-stars-on-the-door)). Privately deployed at `963aa6ef` (build `game-5043a70fcc`; [run 53304573833](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53304573833) passed tests, build, deploy and privacy gate). Serena reported: “Checkpoint A is approved and I did the checklist in test room and it can be cleared.” Her iPhone approval closes 3.2. Full branch history integrated on main; no Checkpoint B (3.3) work started.

**Accepted review.** The retired **Test our door** checklist opened a fresh pretend garden with the panel shut and a fixed view of the door. The card showed the expected colours and bright point. Again, From the path or Close up, Next pair and Next check remain available through the permanent Places → Our door controls.

**How.** `core/pair-emblem.js` turns the saved charts into two palette colours and one of five points, and that is all that goes on to the drawing. `look/doorStars.js` dyes a copy of `doorBrass`'s vertex colours as `cottagePack.js` hands over each weight. `emblem()` in `render/cottage.js` redyes the built weights if the charts change, which only the Test room does live. No change to shapes, packs, hinge, materials or saves.

**Verification.** All 1,023 tests pass, 12 of them new. Against main at the same view, the settled house draws the same pieces (38, 38, 37, 33) and triangles (203,441, 141,617, 92,909, 31,743) at its four weights, and asks for the same files. Hosted desktop Chromium: the whole checklist by its own buttons, with and without Reduce Motion (going in and out was called directly); all five pairs at 390 × 664 and 664 × 390; snow at dusk, rain at night, spring sunset and summer afternoon; each weight and back; an older save opened from the title. No page errors. The player build keeps the Test room shut. Single page 15,329,797 bytes, 1,447,419 free; it has no packed cottage, so its plain stand-in door is unchanged.

**Limits.** Founder visual and functional iPhone review passed; no quantified phone frame timing or separate shimmer measurements were reported. Desktop drawing was too slow to judge the swing's smoothness or shimmer while walking. Mid-swing was not caught in a still, only open and shut. Getting dressed was not opened in the browser; it builds the cottage by the same call. From the starting spot on the path your own head hides the small star, as before.

### Build learning

- **Choice:** the dye fades out before the rim instead of filling the face. Filling it left a hairline of gold that nearly vanished at phone size. **Next use:** judge an edge at 390 wide, not from the mesh.
- **Choice:** more dye reaches the edge at the lighter weights, because simplifying had removed most of the middle points there and the bright point nearly vanished. **Next use:** check any vertex-colour detail at every weight, not only close up.
- **Evidence:** one-frame draw calls for the same view ranged from 152 to 266 while people were still arriving. **Next use:** compare a settled house piece by piece, not one frame of the whole garden.

## 2.9 — The Nest's kettle and spoon

**Done · accepted January 2, 2027 (Pacific).** From main `77c70cea` on `claude/zen-galileo-3w1tyc` ([D-208](../design/decisions.md#d-208--what-you-hear-through-the-nests-wall)). Privately deployed at `d61e6e39` (build `game-e3640f9b96`; [deployment run 53297367258](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53297367258) passed test, build and the access gate, and the address answers 404 without the key). Integrated on `main` with the founder's final approval.

**Completed listening check.** Serena tried the Test room checklist on her iPhone: “Done. Did the checklist in test room and it works I approve”. The sound and visit are accepted; retire only **Test the nest’s kettle and spoon**, keeping **She asks you in** and all permanent Nest scenarios. This closes 2.9 and Phase 2.

**How.** The two captions in `content.js` name their `sound`, and the spoon waits `after` 1.2 s. `nestVisit.js` has both fetched as you set off, plays each once, and stops both in `comeOut`, which early and ordinary goodnights share. `playCue` and `hushCue` in `audio.js` do the sounding: one play at a time, a file that arrives after goodnight never starts, the Sounds switch works mid-sound, and the memory is let go on the way out. Captions, their timing, her voice and everything you see are as they were.

**Verification.** All 1,011 tests pass, eight of them new. In the hosted page in desktop Chromium, launched from the Test room, recording what reaches the speaker: a whole visit, and one with Music off, Sounds switched off and on, and goodnight mid-spoon. Silent with Sounds off, back when it's on, silent again after goodnight. No page errors. Single page 15,327,342 bytes, 1,449,874 spare; it has neither the Nest nor its sounds.

**Acceptance and limits.** Takes and levels were chosen by measurement and then approved by Serena on iPhone. Quantitative phone performance was not separately measured; no additional review required. Software drawing ran the garden slowly, so the scripts hurried the walk and held the visit to real time. ElevenLabs: twelve takes, 372 included credits, no overage.

**Found, not fixed: an older fault, and its own small job.** If your little one goes off to play with her wool (`knitting`) while her question is up, **Go in with her** does nothing for about six seconds. `goToNest` in `game.js` checks `mayAsk` again, and `askable` is false in that mode. Tap her again and it works. It's in the accepted invitation, so this pass left it alone. To see it: start at the Nest with `nest: 'invite'`, and answer 5 to 10 seconds after she asks.

**Build learning.**

- **Choice:** levels set from her murmur, not the music. It measures −44, far below everything else, and the first kettle would have covered it. **Next use:** measure the quietest thing a new sound plays beside, not only the loudest.
- **Choice:** a second round of kettles that asked for the bubbles. The first was nearly all rumble, under the music's pads and beyond a phone. **Next use:** ask for the part of a sound a small speaker can carry.
- **Choice:** raw takes kept out of this public repository, by ElevenLabs' rule on isolated audio files. Earlier raw takes are already here (`experiments/planet-roomier/sound/`, `path-tap-v1-source.mp3`) and were left alone. **Next use:** record IDs and checksums; Serena to decide about the old ones.

## 2.22 — Quiet controls and walking

**Done · accepted January 2, 2027 (Pacific).** From main `597b5c01` on `claude/gifted-cori-wqkkx1` ([D-197](../design/decisions.md#d-197--quiet-controls-and-walking)). Privately deployed at `2cce2c3f` (build `game-a924b65701`; [deployment run 53288497090](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53288497090) passed test, build and the access gate, and the address answers 404 without the key or with a wrong one). Integrated on `main` with the founder's final approval after the sound correction.

**Serena's iPhone review, January 2, 2027.** The checklist mostly passes: the controls, movement and mark are accepted as built. One thing was wrong, the ElevenLabs tap: too loud, clashing with the music, not ambient. It was replaced by Astral Bloom's own tap. Privately redeployed at `4ec02aac` (build `game-f00e2b7a05`; [run 53291037773](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53291037773)), and the gate still answers 404 without the key. Serena rechecked on her iPhone: “Done. The tap sound works well and checklist passes. I approve.” The corrected sound and full checklist are accepted.

*The tap now.* `pathTap` in `audio.js` is `sfx.tap()` from Astral Bloom's `prototype/world/world.js` (commit `f29d4518`, blob `eff64fac`): a sine somewhere from 560 to 650 Hz with one faint partial at 2.6 times it, 0.14 s, a 0.025 s breath of noise, its effects mix and its soft room. Run side by side in Chromium, the two measure within 0.1 dB. Only `TAP.level` is ours. Loudest 0.4 s, K-weighted: garden music about −27 dB, the recorded tap −31, this one about −37. Keeping Astral Bloom's own balance of tap to music would have landed back at −31, as loud as the one she turned down, because its music is some 16 dB quieter than ours. It makes no file and no fetch, sits behind the Sounds switch as before, and the music and every other sound are untouched. To make it softer or louder, change that one number.

**What it does.** The bar holds Our chart, Bond book, **Toolbox** and the door. The Toolbox opens a small tray: Journal, Photo, Closer, Planet and Garden (Reset view in place of the two views indoors). Choosing something, tapping the garden, letting go of the circle or Escape shuts it. While somebody talks, in bed, or before the egg hatches, the bar is away and a small Toolbox in the top corner keeps the sound switches and the camera. Left alone for five seconds the walking circle folds to half its size; a touch brings it back centred under your thumb, so a touch alone goes nowhere.

*Tapping the ground.* A tap on grass or planks you can see walks you there. A new place replaces the old one; the circle, the keys, opening Photo or tapping somebody ends it. The sky, water, anything solid and anything hidden behind something do nothing but let go of whoever the camera had. Buttons for what you pass still appear. It works with your little one in your arms.

**How.** `groundUnder` in `movement.js` finds the place. `strollTo` in `game.js` sends the existing `player.auto` walker there with `then: 'ground'`; `roundIt` plans the way round the cottage and the pond. `walkThere` in `main.js` is the last thing a tap can mean, after people and things. `frame.spot` and `pathMarkMesh` are the mark. `pathTap` in `audio.js` is the sound. Nothing is saved.

**Founder tools** have their own sheet: Test room → **For the founder**, or More → **For the founder** in the live controls. Builds made for players have neither.

**Completed checklist (historical; no repeat required).** Test room → **Test quiet controls and walking**: four checks. Retired only the checklist after acceptance; permanent controls, movement, comparison scenarios and test behaviour remain.

**Turning it off.** Make `canStroll` in `game.js` return false and the ground does nothing, as before.

**Verification.** All 1,002 tests pass (20 new). In desktop Chromium with software drawing, hosted page: closed and open at 390 × 844, 320 × 568 and 844 × 390, no clipped names, nothing overlapping, every target at least 44 px; tap, change of mind, circle, sky, drag, pinch, Photo, Sounds off with Reduce motion, Escape and its focus. The single page opens into the same checklist. No page errors. Single page 15,326,797 bytes, 1,450,419 spare.

**Acceptance and limits.** Serena's iPhone checklist and listening review passed. The game has a Sounds switch and no volume slider, so volume is the phone's own. Quantitative phone measurements, VoiceOver and enlarged browser text were not separately qualified. No further founder review required. ElevenLabs: 20 included credits used for the rejected first sound, no overage; the accepted cue uses no new generation.

**Lessons.** Measure a new sound against the music it plays over, in the game's own mix, before choosing its level. Aim a test tap with the game's own picking before calling a miss a fault: most misses were the fox, sitting where the tap landed. Map where taps land in each starting place before choosing one for a checklist.

## 2.15 — Time together

**Done · accepted January 2, 2027 (Pacific).** Built from main `a4d1151` on `claude/festive-thompson-lndus9`, privately deployed at `331376af` (build `game-e11338e9d6`; [deployment run 53283357689](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53283357689) passed test/build and the access gate). Serena completed Test time together on iPhone Safari: “The checklist worked successfully and I approve. I’m satisfied that it was able to make new poses and movements as well”. She particularly enjoyed the new poses and reactions. Integrated with her acceptance. Petting, admiring, carrying, sitting and bedtime are untouched. The models, outfits, hairstyles and gaits are as they were: no new art, clips or spending.

**What it does.** Pat your little one and the card now offers **Brush** and **Lie in the grass**.

*Lying in the grass.* It comes round beside you, you sit, lean back on your hands and go down, and it settles in its own way: the bear on its back with its feet in the air, the fox on its back as a Hatchling and stretched out chin up as a Budling, the bunny flopped, the axolotl as though it's in a bath. Every so often a cloud turns into something (teapot, snail, boat, whale, hare), you point and it looks. Drag to look about. **Get up** or walk off at any moment. At night there are stars.

*Brushing.* On the felt rug, your finger has the brush and the bristles stay on its coat. Each family leans its own way and has a favourite place: the bear's tummy, the fox's cheeks, the bunny's crown, the axolotl's frills. Budlings do it all more quietly. Its first habit decides the rest (D-206).

**How.** `core/resting.js` has your pose, solved from planted feet and placed hands, and eight fitted poses for them. `core/brushing.js` has what the little one makes of the brush. Neither knows about the engine. `app/clouds.js` draws the clouds, `app/brush-play.js` the rug. `felt.js` gained `near`, which finds the coat under your finger as it's posed in that picture. `activity-stage.js` gained an optional `stroke`; Pebble and Copycat don't use it. `reach` in `reactions.js` takes an optional starting roll and is unchanged without it.

**Completed checklist (historical; no repeat required).** More → **Test time together**: three checks, with **Again**, **Next animal** through all eight, and **Next check**. While you're lying down only the buttons show, along the bottom, so the sky is clear. Animals → Time together and Brushing keep every case for good, including each of the four ways it can take it.

**Turning it off.** Make `canRest` and `canBrush` in `game.js` return false. No button offers either. No saved garden changes.

**Verification.** All 981 tests were run once, in three parts: 980 passed and one caption broke the house voice. It was reworded and that file passed. 61 tests are new and cover all eight animals with and without Reduce Motion, getting up at any moment, walking off, trees, wet weather and nothing being kept. In desktop Chromium with software drawing: the checklist's buttons, both card buttons, a keyboard stroke, all eight lying down and all eight brushed, afro, braids and locs, a skirt, dusk, night and winter. No page errors. Single page 15,320,248 bytes, 1,456,968 spare.

**Acceptance and limits.** The founder's iPhone checklist passed. Quantitative phone timings, VoiceOver, sound by ear and every outfit and hairstyle lying down were not separately qualified; the desktop Budling Bunny was only seen at night. No routine measurement or additional founder review requested. Brushing isn't offered indoors.

### Build learning

- **Choice:** choose the place to lie by what the camera will see, and settle which trees step aside once. **Reason and evidence:** on the first spot tried, leaves filled the whole picture. **Next use:** any held view outdoors.
- **Choice:** let small idle movements die away when a pose ends. **Reason and evidence:** heads snapped up to 20° in one frame on getting up, and 28° when the butterfly left. Tests comparing one frame with the next caught both, and the screenshots hadn't. **Next use:** every new pose or reaction.
- **Choice:** find the coat from the figure as it's drawn that frame. **Reason and evidence:** the brush stays on while it leans, turns and hops. **Next use:** anything you do to it with your finger.

## 2.16 — Carrying them

**Done · accepted January 2, 2027 (Pacific).** Built from main `c33c3b50` with the accepted studio (`claude/sharp-pasteur-dtch0h` at `484cf92a`) merged in. Serena approved the four poses there; nothing about them was redrawn. Private build `game-5da5ced0c6`, deployed tag `917cc262`; [deployment run 53266497098](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53266497098) passed all 919 tests and the unauthenticated access gate. Serena reported: “2.16 is done and passed the Test carrying them checklist. I skipped the measuring thing because it’s optional and I’m not interested in doing those 23 tests everytime and probably won’t use that again”. Record functional acceptance; retire only the completed checklist, retain its scenarios and controls. No phone timings claimed and no further review or benchmark requested. 3.12 and 5.7 are untouched.

**What it does.** Tap your little one and choose **Pick up**. It comes round in front of you, you go down, and up it comes: the bear hugged to your chest, the fox round your neck, the bunny with its chin on your shoulder, the axolotl in both hands. Walk about, talk to people, go indoors. **Put down** is always there. Anything that needs your hands says so instead. Keep walking and after about eleven seconds its eyes start closing; by about twenty it's asleep, and the button says **Carry home**. You walk the whole way back, in at the door and across to its own bed. Steer off at any time and the button comes back. A Budling is too big: both hands, one good heave, and only the front half leaves the ground.

**Its bed.** Being put to bed from your arms is a nap. It never starts growing up, even for a little one who is ready; only the garden cushion does that, when you choose it (D-203). Wake it gently and it follows you again, or go out and it comes along. Nothing about carrying is saved.

**How.** `tools/pack-carrying.mjs` packs the studio's `clips.json` into `assets/carrying/` (1.75 MB to 519 KB, 56 KB compressed; every frame kept). `carry-clips.js` plays them, `carrying.js` runs the lift, hold, nodding off and put-down, `game.js` and `rooms.js` own the garden and the cottage, and the puppet's `settle` in `playcanvas.js` puts the clip on the doll. Reduce Motion uses its own fitted clips.

**Measured on the drawn figures, in the browser.** Palm to nearest fur: at most 9 mm for the fox (standing and walking, two hairstyles, Star Hoodie, and Star Sweater with Reduce Motion), 7 mm bear and 6 mm bunny and axolotl, walking. The first live build was worse: up to 98 mm, because the fox kept swaying his tail and looking about while your hands stayed where the studio put them. In your arms the body now keeps still and the face, ears and breathing stay alive; the fox's head is also quieter, because his chin is in your hand. Long hair is pushed off the fox as you walk: 32 to 56 mm still overlaps, against about 128 mm in the studio with the hair at rest. The accepted snug overlaps remain, the fox's cheek and shoulder most of all. They were looked at in four outfits and read as snuggled. My live reading into cloth and cheek is a rough one (nearest point, not a true depth), so use the studio's figures for those.

**Turning it off.** Make `liftable()` in `main.js` return nothing and stop setting `game.carryMoves`; no button offers it. No saved garden changes.

**Completed checklist (historical; no repeat required).** Test room → More → **Test carrying them** had three checks, with a card that says what is happening and what to look at, **Again** and **Next animal**. Animals → Carrying them keeps the three moments for good.

**Verification.** All 919 tests passed in one run, in two halves (25 new). They include all eight animals and ages with and without Reduce Motion, and a ready-to-grow Hatchling put to bed without growing. Separately, 258 random starts on the planet, hill and dock all got home. In desktop Chromium with software drawing, by the real buttons: fox lifted, walked and put down, Next animal, Again, Next check, the whole way home from the dock into bed, Too big with the bear, and the bunny with Reduce Motion. No errors. Single page: 15,297,505 bytes, 1,479,711 spare. It can carry Hatchlings; the Budlings' Too big clip is only on the hosted page.

**Not measured.** iPhone frame rate (optional benchmark declined), and VoiceOver. Live contact was not measured during the lift or put-down, nor in every outfit and hairstyle. These limitations remain distinct from accepted functionality; do not request another founder test without new material evidence.

### Build learning

- **Choice:** in your arms, the little one's body keeps to the moment the studio fitted the hands to. **Reason and evidence:** its own idle moves pulled it up to 98 mm from your palm; now 9 mm at most. **Next use:** any pose where two characters touch. Measure it live, with both of them idling.
- **Choice:** carrying is slower than walking (0.72 m/s) and turns gently. **Reason and evidence:** at ordinary turning speed the little one swung round like a bag. **Next use:** anything held in both arms.
- **Choice:** Carry home plans a path round benches, water and people. **Reason and evidence:** straight lines stuck behind the bench and behind the Gardener. **Next use:** any long walk the game takes for you.


## 2.21 B — Copycat

**Done · accepted January 2, 2027.** Serena was asked to try Test copycat on her iPhone in the private build at `32b7768f`, and replied: “I approve didn't do the optional report because I didn't feel like it make it approved”. Checkpoint B is accepted and 2.21 is closed. Her reply did not name the animals she played. She chose to skip the optional speed report, so there are no iPhone timings for Copycat; that is a known gap, not outstanding work for her. Only the checklist is retired. The scenario, comparisons, live card, replay and Measure stay. Built on main `5795ecc5`. Nothing here reopens Pebble.

**What it does.** When the little one comes over to copy you, the button says **Play Copycat**. The garden gives way to the felt rug with the two of you on it. Tap yourself, or slide across yourself the way you want to go, and your doll turns with your finger. The little one stops short, looks back worried and waits for as long as you like. Turn again, and it gets it right, comes round to face you and looks pleased. Back to garden works throughout. Before you turn, leaving is the same as ignoring it outdoors; an interruption puts the invitation back. Once you've turned, any way out ends the game once, with its usual rest before the next.

**How.** `garden-games.js` works out each turn in one place (`twirl`) for the garden and the close view, so the mistake, the family's pace, Budlings' stepping feet and the smaller reduced-motion turns are the same in both. `activity-stage.js` no longer knows about pebbles: a game brings its name, its button's words, what it draws and what counts as a touch, and may ask for more than one go. `copycat-play.js` draws it. `playcanvas.js` lets a doll who is on the stage keep moving (hair, skin and clothes) while everybody else stays stopped. `game.pebble` is now `game.invite`; `pebble-measure.js` is `play-measure.js`.

**Turning it off.** Take `copy` out of `CLOSE` in `main.js` and the outdoor button returns. Pebble is separate. No save change.

**Staying outdoors:** Hide and seek, Tall step and the pond, with reasons in [D-204](../design/decisions.md#d-204--which-games-come-up-close).

**Try it again.** Test room → Animals: choose Copycat as the close game, then Garden, Close or Natural. Measure both routes is beside them. It plays 23 rounds by itself in about three minutes (3.2 on the test's clock) and gives one report to copy. The retired checklist had three checks and that as an optional fourth.

**Verification.** All 893 tests passed in one direct run (21 new). They cover all eight animals and ages, with and without Reduce Motion, against the outdoor game frame by frame; waiting without a limit; leaving, interruption and stale invitations; framing on seven screen shapes; and the whole measuring run. Afterwards only the Copy results button moved to a line of its own, and the five affected test files were run again. In desktop Chromium with software drawing: Bunny Hatchling by touch and slide, Bear Budling at night and Fox Budling in landscape by keyboard, Axolotl Budling with Reduce Motion, a Bear Hatchling interrupted mid-turn, leaving early, Next animal, Next check, starting and cancelling Measure, and Pebble again. You came back to exactly the same spot each time. The little one's walk afterwards matches the outdoor game's. Nothing unrelated was drawn while playing. The close picture took 51–55 draws, against Pebble's 10 or so, because your whole doll is in it.

**Not measured.** No iPhone frame rate for Copycat; Pebble's report does not stand in for it. VoiceOver was not tried. Single page: 15,234,080 bytes, 1,543,136 spare (`game-a0748813ce`); it builds but was not opened this time, and has no garden games.

### Build learning

- **Choice:** the doll is about 1.3 times the little one's height on the rug, as in the accepted rug play, not the garden's 2.7. At the true size the little one's face would be tiny. Budlings keep the same proportion. Accepted with the build. **Next use:** any activity with both of you on the stage.
- **Choice:** after its correct turn the little one comes round to face you. Keeping strictly to the outdoor ending hid its happiest face. **Next use:** in a close scene, make sure the last beat is a face you can see.
- **Choice:** run the measuring tool against the real rules on a pretend clock. It caught a wrong estimate (seven minutes, really three) before it reached Serena. **Next use:** any timed Test room run.

## 2.20 — Walking together B

**Done · B accepted on iPhone, January 1, 2027.** A was accepted at `15f83037`. Serena did not accept the first B (`76cd3bac`): “I did see it wander a little bit maybe a step or two but none of the other stuff worked at all.” After the correction deployed at `c042c574`, she completed the six-step B checklist and approved: “Done. The checklist passed and I approve. The interface for the test was better also, I like that it also moves in real time as it does things so I know exactly what to look for”. Retire only Walking together B's checklist; retain its six scenarios, Animals → When you stop and Walk together comparisons, live status, Again and Next animal. Integrate the verified forward branch. 2.20 is Done; 2.21 is next, separate and unstarted.

**What went wrong.** Replaying `76cd3bac` at 390 × 664 through its own buttons: starting the checklist opened the Test room over the bottom half of the screen and covered the Bunny. The one excursion ran behind it, then an 18–32 second cooldown began. Rest added about 4° of pitch and held back the usual lounge, so it could not be told from standing. This shows what that build does; it does not prove what happened on Serena's phone.

**What it does now.**

- **Take a look.** It goes .8–1.4 m, the longest clear way, into the view when nothing particular is near, and turns side-on. Hatchlings put their nose down, look up at you, sniff again and look about. Budlings sniff, then use what they already do: the Bear pats the ground, the Fox bows and pounces, the Axolotl spreads its frills, the Bunny flicks her ears. Then it looks at you and retraces the arc.
- **Rest.** It walks up to 1 m, turns to you and goes down for about 9–15 seconds in a pose it already had: the Bunny Budling's loaf, the nap for everyone else. Both Bears sit back first, as before, then lie on their tummies. They already sit when idle, so sitting alone did not show. `H.dozing` only draws the nap; `hatch.asleep` is never set.
- **Leaving.** When you walk, it gets up in under half a second (`s.hurry`), paws still until it is up, then A takes over. Framing ends the moment but keeps the pose until you walk.
- **Habits.** The idle clock waits during a moment and carries on from where it was. Games, favourites and the other authored moments still win in ordinary play.
- **Test room.** Every choice starts on the cottage path, awake and settled, with the panel shut and a three-second countdown. A card at the top says what it is doing and what you should see, including staying still on purpose, walking away, framing, something else having its attention, or no clear ground. Again, Next animal and Next check replay it. Only this comparison holds back the other moments (`makeTrial` in `together.js`); Natural does not.

**Also changed.** The Bear Budling's hind feet dipped about 13 cm further than at rest into the ground on the way into and out of his accepted nap. They now go out to the sides and tuck. His lying pose is the same, but this shows at any nap.

**Verification.** Privately deployed at `c042c574` from `claude/festive-hopper-4e1yy4`; its workflow's tests, deploy and closed-gate check passed. Build `game-49fcbd3446`. Standalone 15,230,590 bytes, 1,546,626 free under 16 MiB. All 852 tests passed, run directly in two halves. `nearby.test.js` covers all eight pairs: every choice twice from a sleeping start, route and retrace, blocked ground, walking away and framing in each phase (Bunny Hatchling and Fox Budling), ordinary priority, and the skin itself against the ground with and without Reduce Motion. Hosted Chromium at 390 × 664, real buttons and elapsed frames at roughly 2–4 a second: look and rest for all eight pairs, walking away mid-rest for all eight, quiet, walking away mid-sniff and Photo focus with the Bunny Hatchling. The last pass on the final build covered the Bunny Hatchling and both Bears; the other five were seen on builds just before it. No page errors.

**Remaining measurement limits.** Serena accepted the phone appearance and behaviour, including the real-time Test room interface; no instrumented iPhone frame-rate report. Reduce Motion and an ordinary Natural run were not checked in the desktop browser; the full D-185 journey remains unqualified. Jumping to some tight spots by the dock or Moon Garden can leave A unable to settle; the card then says there is no clear ground. The Bear Budling's back can run off the right edge on a narrow screen while he lies down.

### Build learning

- **Compare with how it idles.** A pose that reads well alone may be what the animal is already doing. Measured on the skin with Reduce Motion, the Bear Budling's sit moved about 2 cm from standing; lying down moves about 24.
- **Start from the real button, then keep attention on the action.** Open the comparison as Serena actually will. Simulated steps missed that the panel hid the companion. She explicitly preferred the corrected live countdown/phase/expected observation, Again, Next animal and Next check. Reuse this lightweight pattern in future multi-case Test room reviews: put controls out of the way, show actual state and provide one-tap replay/next case/check; wait until the relevant view is ready. No fixed wait guesses, automatic pass claims, extra gates or retrofitting accepted tests.
- **Check the way down.** A pose can be clean at both ends and still pass through the ground between them.

From the first B:

- **Timing.** A private visit sequence uses the family, age, favourite and ordered habits. Draw once per cycle so a slow frame cannot buy more chances. Reuse the existing nose dip and turn to the doll for rest. Keep the blend off the shared pose to leave authored moments intact. The first comparison uses a first evening because a later return can start asleep. Keep the permanent selectors after retiring only B’s checklist on approval.
- **Return.** Prefer a short retraced arc to a second rotating target. A 4 cm stopping tolerance left small offsets on repeated stops. Brake down to a short final checked step and measure the actual arc. See `game/test/nearby.test.js` for the eight pairs, blocked search, idle priority and interruptions.
- **D-185, separately authorized exit oracle only (`10a0dabe`).** From the approved .65 m back and 1.12 m lateral, nominal gap ≈1.295 m. Allow .18 m arrival with rounding and curvature margin, 1.10–1.49 m and signed lateral −1.32 to −.92 m against final travel. Judge the first half-second with both centres within 1 cm, independent of facing and repeated polls. The [A traces](#220--walking-together-a) clear the unchanged 4 m travel requirement. The old 1.097/−.481 fails and A’s 1.410/−1.147 passes. No route, stall, time, save or memory criteria changed. `node --test tools/journey.test.mjs` passed four tests. Full D-185 journey deliberately unrun and unqualified.

**First B verification (`76cd3bac`).** Build `game-a4ab3a75bb`, standalone 15,226,625 bytes, 1,550,591 free under 16 MiB. `node .claude/hooks/check-changes.mjs` passed changed script syntax then timed out at 120 seconds. Same 49 files passed directly, 555/555 in 174 seconds (from the pending diff, `node .claude/hooks/check-changes.mjs --list > /tmp/list`, then from game/ `node --test --test-reporter=spec --test-concurrency=2 $(cat /tmp/list)`). Isolated synthetic A exit replay passed the signed settle at tick 405, 8.504 m travel and 1.410 m gap. One local hosted Chromium comparison at 390 × 664 with the pretend Bunny Hatchling, simulated 30 Hz updates from B’s first step then Stay quietly at the same place. The five-step guide and four choices loaded. Search → approach → dwell → return travelled .800 m out, peaked at 1.749 m from the doll and returned to the starting point. Quiet stayed planted. Both ended in follow with no reported game errors. No device timing or iPhone acceptance inferred.

## 2.20 — Walking together A

**A accepted on iPhone, January 1, 2027; 2.20 subsequently Done with B.** Serena tested the live private build at `15f83037` and said: “Checkpoint A is done and I did the checklist in test room and they all clear, I approve.” Retire only Walking together A's checklist, keeping the scenario, steps and Animals → Walk together comparisons. Main from `77746697` after the private 2.12 deployment. [Packet](../design/build-packets/2.20-walking-together.md). Only ordinary outdoor follow changes. No B, Bloom, new art, save fields, rig edits or game timing changes. The accepted Test room → Walking together checklist started a fresh pretend garden. Animals → Walk together returns any of the eight pairs to the dock in Play. Try the path, jetty, reversal, both faces, focus and Look here, timer and held moment, Look Closer, cottage and Reduce Motion. Reopen an existing garden and check age and pages. Report pair, route and any slip, snap, lost framing or hitch. Founder acceptance is complete; instrumented iPhone performance remains unmeasured. No specific visual or functional issue was reported, so do not reopen A for desktop-only caveats.

### Build learning

- **Space and ownership.** Chose a travel chord and fixed side over the old facing-relative goal. An ordinary frame claims visit-local state, any other owner discards it. Keep a comfortable resting position when resuming. From game/, `node --test test/together.test.js` covers eight pairs at 30/60 Hz and .09 s, jetty passage, reversal, lag, framing and takeovers. A wide endpoint can be dry on the far bank while the doll is on the planks, so use the trailing slot there. A post blocked even the nearest breadcrumb on the cottage route. A checked bend around its edge let Bunny rejoin. Keep bounded visible steps even far away, with no ordinary warp. When no route is clear, wait.
- **Contact evidence.** Before tuning, `node tools/measure-walk.mjs` skinned the actual eight GLBs at prepared scale with short tails. Normal rest coat width / left forepaw excursion at 1.4 m/s in metres, Hatchling then Budling, were Bunny .424/.278 and .917/.329, Fox .414/.207 and .494/.176, Bear .514/.211 and .631/.270, Axolotl .782/.132 and 1.014/.216. Lowest sampled resting pads within 3.2 mm of floor. Six to eight pins per model. Coat excludes separate ornaments and fibre tips. Identical fixed-speed measurements before and after, including Reduce Motion. Keep the species drivers and subtract their stock bounce as before. Use the paw footprint for planks, not the outer ears.
- **Route evidence.** Add `--route` for a synthetic cottage exit, 60 Hz for 430 ticks to COTTAGE.at(0,12), release within .35 m. Distance integrated from reported speed now matches accepted arc to .0001 m on all eight. Approximate mean world displacement of a low sole sample per frame at 1.4 ± .15 m/s, old → new mm, was Bunny 8.9 → 9.6 and 19.8 → 20.2, Fox 16.2 → 18.6 and 20.2 → 16.2, Bear 19.2 → 27.7 and 21.0 → 25.2, Axolotl 26.8 → 22.2 and 21.0 → 28.2. Different turns, contact phases and small samples (6–27 new) limit comparison. This level-walker approximation includes turns and acceleration. Check Bear and grown Axolotl especially on phone. Reduced poses intentionally suppress stride.

**Verification.** Standalone `game-879626333b` is 15,224,720 bytes (1,552,496 free). Bounded local hosted Chromium comparison at 390 × 664 on `game-0e43366246`, simulated 30 Hz cottage departure and orbit with the actual Bunny rigs, measured gaps 1.35 and 1.58 m, both stopped in follow, no movement during orbit or persistent garden writes. Hatchling image timed out. Resumed with Budling only. The close portrait cropped the outer ear on the left, so check framing at different zooms. Subsequent quirk regression fix routes a long-separated companion around the cottage when all slots fall inside it (see `quirks.test.js`, “walk away”). Synthetic exit measurements unchanged on replay. Full local run initially 820/822, then the missing handoff anchor and repeat quirk both passed on focused rerun. No changes to either original test.

**D-185 boundary.** Same synthetic Bunny Hatchling exit on `77746697` and A, both follow and both speeds zero. Displacement 8.235 → 8.504 m, centre gap 1.097 → 1.410 m, signed lateral −.481 → −1.147 m. The old <1.2 m oracle conflicts with this spacing. Journey files untouched and journey not run. Separate test-change approval required for migration. Keep the travel, stall, timing, save and memory requirements.

**Next:** See the [accepted B record above](#220--walking-together-b). Preserve both checkpoints and the D-185 full-journey qualification boundary.

## 2.12 — Standalone packaging

**To try.** From main `8532dc96`, the standalone page went from 16,777,171 to 15,912,391 bytes (864,825 free under 16 MiB). Build `game-5786076154`. The Fox and Bunny keep their current Budlings. Bear and Axolotl still use their larger Hatchlings offline. (Since then the Fox and the Bunny use theirs too, with 1,555,181 bytes free.) No new character work assigned.

**Build learning.** Compare embedded images across GLBs before trimming content. The player body repeats three images already packed for hair (694,110 raw bytes). The standalone build now uses the hair image table for the body too. The existing loader inflates four image blocks when restoring the body, including one unique image. Check the reconstructed GLBs against their original hashes after any packing change. Hosted assets stay separate.

**Baseline.** Base85 payloads alone included 4,204,800 bytes under `player-*`, 3,160,070 for Hatchlings, 2,585,350 for places, 2,315,970 for shared images, 2,088,615 for the body and 1,397,870 for code. The esbuild metafile still showed faraway and grove renderers (20,354 and 7,543 minified bytes before gzip). Their assets are hosted only. Leave shared code alone.

**Verification.** Headless Chromium with the standalone HTML supplied locally and networking disabled started and returned matching SHA-256 for all 25 original assets and 12 image blocks via `window.__asset`. Hosted Chromium checked the body, buns, places and all four Budlings. All 259 hosted files under `a/` matched baseline. Phone timing and founder review remain unmeasured.

## 2.12 — The grown Bunny

**Accepted · January 1, 2027.** Serena approved the Bunny Budling in the private Development Room on her iPhone (`94f7f997`; marked Accepted there, `lookdev-pbr` at `d1758984`). She then completed Test the grown Bunny on her iPhone (live build from `df36e0cd`, main at `17f455b4`). **Everything passed except how she travels**, which looked like walking and not like recognisable bunny hopping, unlike the Hatchling. Keep everything else as it is: her look, colours, tails, ears, resting poses, garden games, and changing between ages.

**Corrected hop accepted.** Serena retested the privately deployed `d572d7db` (run 53180965113; gate 404 without key) on her iPhone Safari, January 1, 2027: “Bunny budling is approved checklist clear.” Retire `bunny-budling` (three-step walk/run, turn/stop, Hatchling comparison); `bunny-budling-first` remains retired with its six original steps. Preserve both scenarios, all comparisons and permanent controls. All four Budlings are now studio- and game-accepted: 2.12 Done. The first closeout deployment passed 785/786 tests; the ledger's exact approval needed quotation marks for the existing `looks.test.js` guard. The approval record now quotes Serena's words, not a weakened test.

**Why it looked like walking.** The faster she went, the quicker and flatter her hops got. Measured on both models in the garden's own poses, at a walk of 1.4 m/s:

| | Hatchling | Budling before | Budling now |
| --- | --- | --- | --- |
| Hops a second | 2.0 | 3.3 | 2.0 |
| How far her hips rise | 12.2 cm | 3.5 cm | 9.9 cm |
| How much of the time she's off the ground | 55% | 29% | 36% |

**What changed**, all in `budling-bunny-pose.js` (`pace`, `bound`, and how she sets off and stops). Going faster now makes her hops longer before it makes them quicker. Each one can be seen: a low gather, both hind feet pushing together, a short hop, forepaws catching her, hind feet coming in after. Like the Hatchling, she gets ahead in the air and hangs back while she lands, so she doesn't glide. Her ears stream back going up, float out coming down and swing forward when her forepaws stop her. When she stops she finishes that hop, keeps her paws where they landed, and sits. Before, they slid as much as 11 cm.

**What held.** She is never off the ground for more than .2 s or more than 5 cm, as before, and falls as things fall (D-201). Her paws stay planted, her body keeps out of the ground, and every older movement test passes on its original limits. Her model, look, games, the other families and saves weren't touched. Two new tests in `budling-bunny.test.js` fail on the old gait and pass on this one.

**Evidence.** [One hop of each, slow and fast, then a turn and a stop](../assets/bunny-budling/evidence/hop-r02.jpg): headless Chromium on the hosted build, both ages in the real garden, no page errors. The grass and menus are hidden so her feet show, which also leaves the sky dark. All 93 test files pass. The single page is still 15,222,035 bytes and uses her Hatchling, as before. Serena subsequently checked and approved the hop on her iPhone. No separate quantitative speed, heat or memory report.

**How she's put together.** The same way as the Fox. `assets/budlings/budling-bunny-felt.glb` is the studio's file, unchanged. `src/core/budling-bunny.js` dresses her, `src/core/budling-bunny-pose.js` moves her, `src/render/budling-bunny.js` is her cloth: the Hatchling Fox's with each difference written out, sharing his wool drawing because hers is stroke for stroke the same. A test holds every studio pose, step and face to the studio's numbers. The four Hatchlings, the Bear, the Axolotl and the Fox come out identical by fingerprint. Age, charts, genetics and saves are read as before, and her voice is the existing Hearthspeech.

**What's new since the studio, for Serena's eye** ([pictures](../assets/bunny-budling/evidence/garden-r01.jpg)).

- *Colours.* She wears her two people's colours by the Hatchling's rule, but the second goes into her rosy ears and down her front only about half as strongly (`MINGLE`), because CH-28's ears are still rosy. At full strength the linings went flat violet.
- *Pace.* The studio had one slow hop. Here it runs from an amble to a run, paws planted. (Rebuilt after her iPhone check, above.)
- *Left standing:* ears at 6 seconds, a loaf from 14, a look back at her buds from 24.
- *Pounce:* she gathers, then hops at your fingers. Her happy hop and landings come down faster than in the studio (D-201).

**In the game's own movement.**

- *Stretch to nap* goes through sitting, whenever sleep comes, and so does a paw held to her face. Her paw's deepest brush with her cheek wool is .08, from .21 going straight (she is 3 tall).
- *Ears* go at most .085 into her cheek wool and never into her body or the ground.
- *Paws* drift less than .026 m while planted, from .14 to 2.3 m/s. If she's stopped mid-hop she lands it first.
- *Tall step:* high steps, a gather, a hop, all four paws on the boards, and down. *Pebble:* between both paws, standing and walking.

**On the lawn by the cottage.** Everybody near a house stands square to the house, while the lawn there still curves with the planet. Where she sleeps when you arrive that tipped her 17 degrees, so her chin, front paws and ear tips were under the grass. She now leans with the lawn (`lawnUp`), rests her ears on it where it rises (`rise`), isn't pressed flatter by the older sleeping squash, and sleeps .8 m further from the path's stones. **The other families still tip and squash there,** as accepted. It shows on the sleeping Bear as a raised rump. Left alone; offer it to Serena as its own small job.

**If her file can't be fetched,** the larger Bunny Hatchling with two buds stands in, the saved age stays Budling, and the next visit tries again. The single page always uses this stand-in instead of the old sculpt.

**Weight.** Hosted, drawn triangles with wool: 142,800 (Fox 135,286, Axolotl 147,724). Single page 15,222,035 bytes, 1,555,181 free. Of the hosted files under `a/`, only hers changed.

**Evidence.** Headless Chromium on the hosted build: three pairs of colours and three tails in Look Closer, hop, turn, tall step, pebble, stretch, ears, loaf, look back, nap, Hatchling and back, the other three Budlings and back, a blocked download, and the single page with the network off. The nap was looked at again after the lawn fix. No page errors apart from the blocked file. Serena completed the initial phone checklist and accepted all but the gait, then approved the correction as recorded above. Quantitative iPhone speed, heat and memory, actual overnight growth, and independently measured dusk light out in the garden remain unqualified.

**Next assignment:** 2.12 is Done. Serena noted Bunny seems less crowded while following and asked to continue 2.20 for everyone. Source comparison `6264d67f...d3e577ed` shows the new Bunny-specific doorstep offset (-1.28 m rather than -0.45 m to clear her resting ears), tilt with the lawn, idle poses and accepted hop timing. Ordinary follow in `core/game.js` still computes the same shared 0.75 m back / 0.55 m lateral target with stage scaling and follows facing/gaze; no 2.20 controller, stable side or independent wander is implemented. Her new gait may feel less crowded; that observation is not proof of new following rules. Preserve her accepted contact and movement. Rebaseline all eight accepted Hatchling/Budling combinations in [2.20 Checkpoint A](../design/build-packets/2.20-walking-together.md), then B separately. No 2.21 or unrelated changes.

### Build learning

- **Measure a new gait beside the one already loved.** The old checks proved her paws didn't slip and she didn't float, and a scurry passes both. Hops a second and hip rise, next to the Hatchling's at the same speed, showed the fault at once. Reuse for any Budling or Bloom that should still move like its younger self.
- **Look at a sleeping animal where it actually sleeps.** Every number said her ears cleared the ground, because the sums used flat ground. Hiding the ground in the browser showed the buried paws at once. Reuse for anything that lies down: measure against the drawn lawn, turned the way the game turns it (the last two tests in `budling-bunny.test.js`).
- **Hang long ears by gravity, after the pose.** One last step lets each ear hang, keeps it off her cheek and lays it on the ground, so a pose only says what an ear does of its own accord. It carried over to the game unchanged. Reuse for anything long and soft on a moving head.
- **Put the first game picture beside the approved one before tuning movement.** The colour rule was right by test and wrong by eye: her rosy ears had gone violet.

## 2.12 — The grown Fox

**Accepted · January 1, 2027.** Serena approved the Fox Budling in the private Development Room (`7ee1be4b`), then completed his six-step checklist in the private game at deployed main `3b337d5e`: “I had it fix it with the prompt you made and did the checklist in test room successfully. All approved”. This includes the D-201 correction. Retire only **Test the grown Fox**; retain its scenario, steps and permanent controls. 2.12 stays Partly built: only the Bunny remains, awaiting its own assignment. No 2.20 or 2.21.

**How he's put together.** `assets/budlings/budling-fox-felt.glb` is the studio's file, unchanged. `src/core/budling-fox.js` dresses him, `src/core/budling-fox-pose.js` moves him, and `src/render/budling-fox.js` is his cloth: the Hatchling's, with each difference written out as a change, so it stops with an error if the Hatchling's ever moves under it. A test holds every pose, step and face to the studio's numbers. The four Hatchlings, the Bear, the Axolotl and the Bunny Budling came out identical by fingerprint (coat, wool, stitches, poses). No save changes: age, charts and genetics are read as before, and his voice is the existing Hearthspeech.

**What's new since the studio, for Serena's eye.** He wears his two people's colours by the Hatchling's own rule: the first through his coat in curls of its own, the second in his ruff and ear linings, each in an ear stitch and a bud. When one Moon gives a crescent and the other petals, the petals open above the crescent, a little smaller, and the one that would lie under it is left out ([pictures](../assets/fox-budling/evidence/garden-r01.jpg)).

**His cheeks and his buds.** As his cheek comes down or round, the bud on that side is laid further back along his side, and nothing else in the pose changes (`tuck`). How deep they meet, in his units (he is 3.2 tall), all three tails:

| | Before | Now |
| --- | ---: | ---: |
| Asleep | .14 | .04 |
| Lying down, getting up | .20 | .06 |
| Stretch | .16 | .04 |
| Pounce | .11 | .04 |

What it costs: in the bow and the stretch the buds sink a little deeper into the wool of his back (.28, from .24), and the soft end of his brush can graze a bud for a moment as he lies down (up to .17).

**In the game's own movement.**

- *Trot:* planted paws drift less than .026 m from .14 to 2.3 m/s.
- *Hop:* he gathers for .3 s before every jump (bench, cushion, garden seat, tall step), and lands on his own feet. His happy hop is up for a third of a second, .15 m high. His buds still flutter in it and get him nowhere. With reduced motion he simply goes.
- *Pounce:* he runs up on his feet, then pounces the last .25 m at most, up for a third of a second.
- *Tall step:* enabled. Four high steps toward it, the spring, all four paws on the boards, then down again. No paw goes more than .02 m into the wood. He needs no push, so that part stays with the Hatchling.
- *Pebble:* his paws meet its edge to within .036 m, standing and walking, and he sets it down with two paws.
- *Between any two movements* nothing turns more than half a radian in a frame or travels more than .115 m. A thigh used to whip round as he got up; `blend` now keeps the leg from folding that short.

**No Budling flies (D-201).** Serena's correction during this job. Nothing in the code let a Budling fly, but the garden still threw all of them about like Hatchlings. The pounce at your fingers carried the Bear and Axolotl .94 m through the air, and showing off held every one of them up for .7 s, turning. Jumps to a seat all took .55 s however low. Now all four share one short hop (`src/core/hops.js`); they run up before they pounce, hop on the spot to show off, and keep their feet down when they circle or chase their tails. So the accepted Bear and Axolotl move a little differently in those moments. Their looks, poses and games are untouched. The studio's own hop and pounce still hang a beat longer on the Fox's page; the garden plays the same pictures faster.

**Budling games.** All five: Hide and seek, Pebble, Copycat, Somebody in the pond and Tall step. Left standing, he asks you to play, sweeps his brush and later looks round at his buds.

**If his file can't be fetched,** the larger Fox Hatchling with its two wing buds stands in, the saved age stays Budling, and the next visit tries again. The single page now always uses this stand-in, like the Bear's and the Axolotl's, instead of the old fox sculpt. Those shared stand-in buds look dark in daylight; that is older, shared code, left alone here.

**Weight.** Same scene, hosted, drawn triangles with wool: Hatchling 114,292, Bear 131,216, Fox 135,286, Axolotl 147,724. Download 1.88 MB (Bear 1.54, Axolotl 2.61). Standalone page 15,564,426 bytes, 1,212,790 free (864,825 before); its other 36 packed assets and images are byte for byte as they were.

**Not supported, and left out on purpose:** open wings, as in the studio; the Hatchling's hop of surprise by the pond and when you find him; rug play, which stays with Hatchlings.

**Evidence.** Build `game-ab462f25e0`. One hosted pass in headless Chromium, in four parts: two pairs of colours by day and dusk, the trot, tall step, landing, pebble, pounce, bow, nap, Look Closer, Hatchling and back, Bear and Axolotl and back, and a blocked download, then the new pounce again on the Fox, Bear and Axolotl. No page errors apart from that blocked file. **Founder phone review:** Serena completed the checklist and accepted the corrected Fox in the private game. Quantitative iPhone frame rate, heat, memory and overnight growth remain unmeasured. Frame times from a software renderer were not taken.

### Build learning

- Say a grown animal's cloth as the Hatchling's with named changes. It is short, and it fails loudly.
- A hop needs its gather. Without the wait before take-off the spring had to begin in one frame, and every jump in the garden showed it.
- Time a jump by how things fall. Half a second in the air over 13 cm reads as floating, and floating reads as flight.

**Next:** Fox acceptance is complete. Keep D-201's grounded Budling movement and the approved studio pin; do not repeat this integration. The Bunny is the final separately assigned Kit 04; preserve the accepted three, and apply the common hosted fallback and no-flight rule.

## 2.12 — The grown Axolotl

**Accepted · January 1, 2027.** Serena approved the Axolotl Budling in the private studio on her iPhone at `e28db884`, then completed his six-step checklist in the private game at deployed main `f9254647`: “Axolotl budling is done and I did the checklist in test room so it can be removed”. Retire only **Test the grown Axolotl**; keep the scenario, steps and all permanent controls. 2.12 stays Partly built: after him come the Fox and the Bunny. No 2.20 or 2.21.

**How he's put together.** `assets/budlings/budling-axolotl.glb` is the studio's file, unchanged. `src/core/budling-axolotl.js` dresses him, `src/core/budling-axolotl-pose.js` moves him, and `src/render/budling-axolotl.js` is his cloth. His cloth and movements come from his own studio, not from the Bear's. A test compares every pose, step and face with the studio's numbers, with each of his three fins. His buds ride the patch of felt they're sewn to (`SEAT`), so they stay on when he curls up. The four Hatchlings and the Bear came out identical by fingerprint. No save changes: age, charts and genetics are read as before, and his voice is the existing Hearthspeech.

**What's new since the studio, for Serena's eye.** The studio showed him in one rose pink. Here he also wears his two people's colours, by the Hatchling's rule: the first through his coat, the second in his frills, fin and front. A plain tint turned sage and butter neon over his rose, so his shading turns with the colour, as the Hatchling's ruffles do. His cheeks stay his own. The gold crescents on his buds appear when the couple's charts stand opposite; the studio always showed them. When one Moon gives a crescent and the other gives petals, the petals sit a little higher and the small fourth one is left out, because it would lie under the moon ([pictures](../assets/axolotl-budling/evidence/garden-r01.jpg)).

**If his file can't be fetched,** the larger Axolotl Hatchling stands in, the saved age stays Budling, and the next visit tries again. The single page always uses the stand-in.

**Budling games.** Pebble (he gathers it up in both paws, carries it over slowly, sets it down and opens his paws so it rolls to you), Hide and seek, Copycat and Somebody in the pond. When he's left standing he spreads his frills, and later looks back at his buds.

**Measured on his skinned body.** Planted paws drift less than .026 m from .14 to 2.3 m/s. His paws press .034 m into the pebble's edge, the same as in the studio. Between any two movements nothing turns more than .5 radians in a frame or travels more than .115 m. Buds never touch his head. Fin and frills press no deeper than in the approved poses, except that the fin brushes a hind leg by up to .086 m as he lies down (.075 in the approved ones).

| Drawn, or spent | Axolotl Hatchling | Bear | Axolotl |
| --- | ---: | ---: | ---: |
| Felt, triangles | 34,500 | 51,008 | 77,112 |
| Cords and stitches, triangles | 18,528 | 35,448 | 47,360 |
| Loose fibres | 34,000 | 24,500 | 30,000 |
| All of it on screen, triangles | 132,576 | 193,546 | 194,544 |
| On the graphics card | 3.4 MB | 4.1 MB | 5.1 MB |
| Download | 1.05 MB | 1.54 MB | 2.61 MB |
| Getting him ready, in Node | .22 s | .21 s | .26 s |
| Working out a walking pose | .013 ms | .019 ms | .071 ms |

His two unworn fins are left out as he's dressed (6,800 to 13,000 triangles), and his cords have about 18% fewer triangles while staying within half a millimetre of the approved line. Nothing else was thinned. Frame times here came from a software renderer and can't tell the three apart, so they say nothing about a phone.

**Not supported, and left out on purpose:** a hop (so no Tall step, and he beams where the Hatchling jumps), free swimming, the pat after the pebble, and climbing out of the water. Paddling is only in the Test room, in one place by the dock. He goes up to a seat by the lift every companion shares. Rug play stays with Hatchlings.

**Evidence.** Hosted pass in headless Chromium: loading, three fins, four colours, dusk, faces, a nap, paddling, the pebble, the other three games started and finished, Hatchling and back, and a blocked download, with no page errors. Several sets of pictures were retaken because of a signpost, a bush and a jumper. **Founder phone review:** Serena completed the checklist and accepted the Budling; no separate measured iPhone frame rate, heat, memory or overnight-growth report was supplied.

### Build learning

- A tint multiplied over painted rose goes neon in green and yellow. Turn the shading to the new colour and keep only its light and dark.
- Test getting up as well as lying down. A back leg flipped over in one frame until his feet went round with his hips.
- For pictures, hide the player and use the dock path. It's the one clear place.

**Next:** Axolotl acceptance is complete; keep all six historical checklist steps and repeatable controls. Use the approved Development Room's Characters section for new studio previews, and carry forward the measured palette, contact, transition and geometry lessons above. Fox and Bunny remain separate assignments; no 2.20/2.21 until all four families are accepted.

## 2.12 — The grown Bear

**Accepted · January 1, 2027.** Serena approved the Bear Budling in the studio on her iPhone, then completed Test the grown Bear in the hosted private game (deployed main `c74f64f2`), with softer dye flecks. Her words: “I tested the bear budling in test room checklist and I approve remove the checklist”. 2.12 stays Partly built: the Axolotl, Fox and Bunny still need their own felt Budlings and grown games. No 2.20 or 2.21.

**Completed phone checklist (historical; no repeat required):** Test room → Test the grown Bear (six steps). Retire only that checklist; retain its scenario, all six steps and permanent controls: Animals → Age, Movement (looking back at his buds and carrying) and Garden game.

**How he's put together.** `assets/budlings/budling-bear.glb` is the studio's file, unchanged. `src/core/budling-bear.js` dresses and moves him; its poses are the studio's numbers, and a test compares the two. `src/render/budling-bear.js` is the Hatchling's cloth with a short list of swapped numbers, plus his two leaves. The Hatchling's file, wool, stitches, shaders and poses came out identical before and after (checked by fingerprint). No save changes: his age, charts and genetics are read as they always were, and his voice is the existing Hearthspeech at the Budling's pitch.

**Flecks.** About a third of his curls carry the first person's colour, down from nearly half, and each soaks up .62 of the honey instead of .25. Looked at in the garden in all four colours, by day and at dusk ([pictures](../assets/bear-budling/evidence/garden-r01.jpg)).

**If his file can't be fetched** or isn't the right one, the larger Bear Hatchling with its two wing buds stands in, the saved age stays Budling, and the next visit tries again. The single page always uses the stand-in: 16,776,846 bytes, 370 under the ceiling.

**Grown games.** Pebble (he fetches one, rises, carries it over in both paws, sets it down and pats it to you), Hide and seek, Copycat and Somebody in the pond. He steps round instead of spinning, and his head does the leaning that the Hatchling's whole body does, so his paws stay put.

**Measured on his skinned body.** Planted paws drift at most .026 m at any garden pace. The pebble touches both pads to within .012 m and never sinks deeper than .026 m, standing or walking. No joint turns more than .5 radians in a frame between any two movements. His leaves tuck under his head about as far as in the poses Serena approved, and no further.

**Not supported, and left out on purpose:** a hop (so no Tall step, and he beams where the Hatchling jumps), a flutter over a puddle (waits for real puddles, 4.5), a deep play bow, and turning on planted paws. He still goes up to a seat or down by the lift every companion shares, with no climbing pose of his own. Rug play stays with Hatchlings.

**Evidence.** Full suite 717/717. Both builds. Build `game-ab462f25e0`. One hosted pass in headless Chromium: loading, four colours, dusk, the pebble and a blocked download, with no page errors. Two rounds of colour pictures were retaken because a jumper, then a bush, stood in front of him. **Desktop limits:** the overnight growing-up change with the real file and the other three games by eye were not qualified by this browser pass. Serena subsequently completed the in-game checklist and approved. No separate quantitative iPhone Safari performance/heat/memory report or actual overnight-growth report was supplied.

### Build learning

- Let the studio's pose file stay the authority and test the game against it. Copying by hand would have drifted unseen.
- A pace change must not reshuffle which paw goes when. Moving from a run to a walk flicked a front paw .88 radians in a frame, until the pairing eased over a stride or two.
- Fit what he carries to the skinned paws, not the bones. Halfway between his palms put the stone inside them; resting on both pads, it sits right.

**Next handoff:** Bear studio and game acceptance are complete. For the next explicitly assigned family, use the previously surveyed art, family-specific rig and [From an approved studio to the garden](../asset-foundry/README.md#from-an-approved-studio-to-the-garden). Reuse the Bear's studio-to-game lessons above without reopening him or copying his fit to a different species. Keep 2.12 Partly built until all four are accepted; no further family or 2.20/2.21 is authorised by this approval.

## 2.14 — Checkpoint A

**Done · both checkpoints accepted on iPhone Safari (A December 31, 2026; B January 1, 2027).** From approved 2.13 main c952a628. Acceptance requires clock-driven fishing at morning and dusk, seated rest through afternoon and winter, safe unseen departure after dark, a reliable first welcome and frog clue, independent frog discovery, an empty usable bench and no stale props or targets. Check the fitted seat, hands and feet, names, conversation, Look Closer, photos, reload and Reduced Motion. No save changes or new art.

[D-101 §2](../design/decisions.md#d-101--the-nest-and-where-the-angler-goes) and [Living Rhythm §5](../design/living-rhythm.md#5-residents-comings-and-goings). Checkpoint A originally kept CH-01’s everyday clothes in winter; B supplies the winter costume and line. The [winter clothing and seated motion references](../concept-art/characters/CH-01-winter-references.md) are founder-accepted, and built in Checkpoint B below. No hill scene, new home, offline clock, rain shelter (4.5) or wider scheduling (4.7). Leave 2.12 on hold for Claude.

**Founder acceptance.** Serena completed Test angler’s day in the private build game-310a3e0c1c (3083e1f7) and explicitly reported that it checks out and she approves. Functional acceptance of A is recorded; no separate measured phone performance, detailed contact measurements or accessibility report was supplied. Retire only the one-tap checklist; retain the Folk → Angler Schedule options, scenarios and comparisons. The everyday costume and fitted Sit remain accepted; B later added and received approval for the bundled winter costume and line-in-lap motion. 2.12 stays held for Claude pending Serena's next assignment.

**Completed phone checklist (historical; no repeat required).** In the private build start Test room → Test angler’s day. Use Hide to play and Test · number → Next to move on. Approach the bench twice, talk and hold for Look Closer in the afternoon. At dusk ask about the frog, take a photo and sit. Advance to dark while sitting. Stand, go to the hill and return to the dock. Listen and tap the frog, then check the empty bench. Stand before Next. Morning starts up the hill so he can come back unseen. Return to the dock and reload this tab to check the name. For the last step use Folk → Angler → Schedule → Winter dusk (restart). This starts a fresh pretend garden. Hide the controls and turn on Garden → Reduce motion. Check welcome, frog, feet, hands, seat and photo. More → Back to my garden.

**Evidence · December 31, 2026.** Build game-310a3e0c1c. Standalone 16,775,811 bytes after omitting CSS comments from its output. Hosted and standalone builds passed. Focused checks first. The hook passed syntax but timed out at 120 s under software rendering. Its selected 49 test files passed directly (495/495, 251 s). After clarifying when to turn on Reduce motion, live-tests and voice passed again (20/20). The deployment workflow runs the full suite.

Headless Chromium, one Test room checklist, no journeys. A slow warm-up and first capture each needed one longer wait. Verified Sit and resting notes, dusk Fish with props, Photo mode entry, dark Sit with all four props disabled, unseen departure on the hill, morning Lift on return and the afternoon selector. The first view had a diary card across the hands. The clean side view showed the coat seated on the plank, both shoes down and hands clear of the knees, held slightly forward. Foot joints level at 0.102 m and hands at 0.722 m above nominal ground. The packed Sit mesh reaches about 0.018 m below its local plane at the sole. Kept the fitted height to preserve the seat. Winter, save reload, Reduced Motion and frog without him covered in core tests. The subsequent founder phone checklist was accepted as recorded above; no separate photo-quality or hand-contact measurements were supplied.

### Build learning

- The morning sky overlays the 17.2 clock. Read the blend first, then the existing frog dusk (18.4) and Juniper dark (20) thresholds. Keep the even-visit snag for actual fishing. A winter hatchling can still learn stillness by watching the lily pad.
- Packing away the gear and leaving are separate. Use Juniper’s far, non-planet rule with the drawn lens and interaction holds. A culled resident can still be present. See `test/angler-day.test.js`. Keep the frog’s ripple frame independent of rod construction, as the focused frog tests caught.
- Sample CH-01’s fitted Sit endpoint on the same bench anchors and keep MakeRoom’s planted slide. A and B passed founder review. Preserve the winter costume and line-in-lap contact without reopening the accepted schedule.

### Checkpoint B — winter clothes and the line in his lap

**Accepted on iPhone Safari · January 1, 2027. Phase 2.14 Done.** Made to [the two winter sheets](../concept-art/characters/CH-01-winter-references.md), from Codex's saved fit (`checkpoint/ch01-winter-fit`, d6601a2c). No save changes, generation or spending.

**What's there.** In winter the Angler has a sage earflap hat with cream braid, ties and a bobble, a teal scarf, teal mittens, a cream jumper and the olive coat, and sits with a coil of line. A twelve-second round: rest, gather, guide, lay down, look up. Speaking to him brings his hands to rest. He starts again from the beginning. Making room keeps one hand on the line. Reduced Motion holds the rest. Look Closer puts the line away and has its own wave, because the everyday one put his sleeve through the earflap. Other seasons load none of it.

**Where it is.** `src/render/angler-winter.js` dresses him. If a file is missing or doesn't fit, he keeps his everyday clothes. `src/core/lap-line.js` is the line, `lapMoment` in `src/core/angler.js` the round, `angler.lap` in `game.js` its clock. `A.clip` still says Sit, so nothing that reads it changed. The model comes from `experiments/resident-rigs/angler_winter.py`. Hashes, measurements and commands are under `winter` in the [asset record](../assets/angler/asset-record.json).

**Recorded compromises in the accepted build.** The coat is the accepted cardigan, which already had the sheet's pockets, buttons and stitches. It has no separate collar, and the scarf covers that place. The mittens are simple, with a thumb and no fingers. In the hat's shade the sage reads greener than the sheet.

**Evidence.** The five tie collisions reproduced exactly, then cleared. Blender finds the clothes clear in 175 poses, including movements stopped halfway and head turns of 40°. Seat, legs and feet are identical to Sit. All 704 game tests pass. The single page is 16,776,251 bytes of 16,777,216 and doesn't carry the winter model. Headless Chromium, one pass and one retry of shots a message card had covered: every beat, the seat in front of and behind him, making room, Reduced Motion, Look Closer and summer, with no errors. [Pictures](../assets/angler/evidence/winter-b.jpg). Deployed privately from 1b507d6f as game-d73ea7bd04. The deploy ran the full suite and the gate answered 404 without the key. Not seen during desktop qualification: the middle of the wave. Safari acceptance followed below; separate measured phone frame rate in winter remains unrecorded (up to 44,567 more triangles on him, less what they cover). `asset-foundry/rig.mjs` has no profile for his 33 joints, so only its format check counts here (no errors).

**Founder acceptance · January 1, 2027.** Serena completed the six-step Test Angler’s winter checklist on iPhone Safari (game-d73ea7bd04, implementation 1b507d6f), reported that it passed, the outfit is good and the string stays intact, and explicitly approved. Her supplied winter garden screenshot corroborates the rendered outfit. No separate phone timing or accessibility measurements were supplied. Retire only the one-tap checklist; retain the permanent Folk → Angler → Pose beat holds and Schedule → Winter dusk (fresh pretend garden). The accepted everyday variant, schedule, rig and winter assets are unchanged. No repeat review required.

**Seen, and left alone.** With Reduced Motion on, Look Closer held him in the shape of the bench, since a fade never finishes at a standstill. Fixed for winter only. His everyday Look Closer uses the same fade and wasn't checked.

### Build learning, B

- **Move a tie before shortening it.** Codex's shorter ties still met the sleeve. A map of the space round the raised arm showed 70 to 90 mm behind the shoulder, so the same ties sweep back. Map the free space first for any hanging piece. `bonnet()` in `angler_winter.py`.
- **Work a held line out from the hands, don't animate it.** An animated line would come apart in a crossfade. This one is rebuilt from the bones each frame, and the fit check uses the same code. Reuse for anything held in two hands.
- **Look at yarn in the garden's light.** Flecks that looked right in the studio turned the hat mustard and teal outdoors. Heather is .22 on the hat and .20 on the scarf.

### Everyday empty hands · follow-up to accepted 2.14

From main 33b38d6b. Verify palms settle on the knees in afternoon conversation and after packing, the bench hand still plants during MakeRoom, and fishing resumes with connected tackle at dusk. Preserve morning fishing, seated fit, departure and winter.

**To try · January 1, 2027.** 2.14 stays accepted. In the hosted comparison, Morning had tackle and Afternoon intentionally cleared it. Everyday Sit still held his hands forward. Only the arm chains now blend toward open palms, with the left released independently for the plank. Copying LapRest directly left the bare hands high. Pitching both upper arms down 13° brought the nearest hand and trouser vertices from 82–87 mm to 3–5 mm apart on the rigged master at Sit. Keep the lower body and winter clips untouched.

Build game-e4b449caaf on the same game sources after fast-forward to ee6ee5d2. Hosted and standalone builds, 19 Angler tests and the change hook passed. Headless Chromium on locally served hosted files, original and corrected Schedule views with a retry for bare-hand fit. Afternoon dialogue, MakeRoom and the return to dusk fishing showed both hands easing down, the left planting and returning, and the tackle visible again at dusk. Winter showed the approved Lap animation. The final morning capture still caught an empty bench during startup despite Fish and enabled props. The earlier hosted pass showed the fishing pose before the last rest-only adjustment. Software rendering cannot establish phone smoothness. Serena can compare Test room → Folk → The Angler → Schedule, ending with Winter dusk (restart) in a fresh pretend garden. No new checklist.

## 2.13 — The first three look back

December 31, 2026 · **Accepted on iPhone Safari; 2.13 Done.** Main from 2c64f7dc. Check for distinct looks on approach, readable names once per garden only while visible, held with Reduced Motion, no takeover of cameras, movement, wildlife, conversations, photos or chores. Preserve the Gardener and Juniper.

Rollback before save edits. Version 1 at 2c64f7dc uses two checked slots. Only additive introduction bits are at risk. Detect repeat or missing names by reopening a pre-change v1 fixture and a newly encoded garden. Revert the code to this revision if needed, retain both slots and recover a damaged head from the checked alternate or the player's pre-change v1 export. No existing progress needs conversion.

**Founder acceptance.** Serena completed Test looking back and reported that the tests all worked well; explicitly approved on her iPhone (game-2568d9ad9f, implementation abf1467c). Functional review is accepted for the first three residents. No separate quantitative phone performance or VoiceOver result was supplied. Retire only the one-tap launch; retain the Introductions choices, Folk comparisons and ordinary encounters. 6.2 carries the reusable presenter to further residents, preserving the Gardener and Juniper’s accepted greetings. 2.12 remains held for Claude; 2.14 is not authorised by this closure.

**Completed phone checklist (historical; no repeat required).** Private Test room → Test looking back → Hide controls. Start a fresh pretend garden each run. Use Test → Folk → Next for the dock. Leave and return, reload this tab and revisit both places, then repeat from a fresh test with Reduced Motion. The check uses tab storage only. Ordinary gardens remember names with the normal save. 2.12 stays with Claude on hold.

**Evidence.** Hosted game-2568d9ad9f, fallback 16,777,032 bytes. Node change hook syntax passed but the timed test step expired with Chromium active. Recovered with node --test --test-concurrency=2 on the 43 selected files (427 passed, two failures). Restored the exact old garden shape and isolated the Test room name store from dressing. All 77 tests in nook, dressing, introductions, live-tests and save passed on recheck. Separate gate tests 5/5. The 104 focused checks included Gardener and Juniper.

One 390 × 844 Chromium session. After the first frame, suppressed WebGL draw calls in the tab because software rendering took over a minute per frame. Checked DOM labels for Mrs. Birdsong and Button at distinct hill positions, fade, then the Angler held under Reduced Motion through a rod lift, and all three persisted flags after reload. No visual approval, device performance or VoiceOver result implied. The read-only branch checker flags the existing missing ChatGPT and Claude Chat strings in AGENTS.md. No governance edits.

### Build learning

- Writing default false flags broke the exact v1 round trip in dressing.test.js. Write only on display. Absence means unseen, including for people you've talked to. The existing checked store loads these optional fields unchanged.
- A proximity caption could spend a name behind the Test drawer or before a model loads. The hosted presenter in src/app/introductions.js waits for an available pose and on-screen anchor. Each resident has their own clock, using the Gardener and Juniper’s 2.8/3.6 approach and departure distances. For 6.2 reuse that presenter and leave their accepted captions intact.
- The listening gesture normally switches off with motion. Sample its held glasses pose for Mrs. Birdsong and apply the existing head controls to Button and the Angler. Keep the gold line in the DOM, outside the photo canvas and the size-limited fallback. Check pose legibility and spacing on the phone.

## 2.11 — Playing on the rug

December 30, 2026 · **Accepted on iPhone Safari; 2.11 Done.** From main c53076b2, hosted only. 2.10 remains approved. Walk toward the middle of the cottage with an awake Hatchling, then choose Sit on the rug. No score, save field, discovery, growth or outdoor game changes. The first confirmed Mercury line on the full ranked wheel determines the response for this pilot alone. Keep cross-planet selection open.

**Founder acceptance.** Serena completed Test rug play on her iPhone Safari (game-bc7f8cdf1a), explicitly approved it, and reported that it appeared successful. She may have misunderstood some instructions but noticed nothing wrong; she may recheck in the future. Functional review is accepted within the Mercury pilot scope. No individual step-by-step or device-speed measurements were supplied. Retire only the one-tap checklist launch; retain the scenarios, comparisons, and ordinary rug play. To revisit: Test room → Animals → Rug play. Keep future review instructions short and concrete.

**Completed phone checklist (historical; repeatable comparisons remain).** Hide controls, sit, tap a long and a short gap, then Your turn. See the connection ends the sit and lights Mercury. Close the chart. Reopen Test and choose Next, then Hide controls and sit for each comparison. Check the bunny’s extra tap, a quiet fox without a chart link, Interrupt during the axolotl’s reply, then Sleep during another. Walk, turn and try Photo after leaving. Repeat with sound off and Reduce Motion. Animals → Rug play retains the comparisons. Back to my garden ends testing.

**Qualification.** Implementation checkpoint c6a5102c, final build game-bc7f8cdf1a. Change hook selected 27 test files. Only the handoff anchor failed before the section existed, then all three plan checks passed. Final presentation edits passed syntax, six voice checks and both builds (hosted index 112,721 bytes, single 16,776,832 of 16,777,216). Branch register agreed across 81 other heads.

One isolated 390 × 844 touch Chromium session. Slow software rendering timed out at drawer startup. Continued in place with continuous drawing paused and requested frames. Actual taps produced a two-beat echo, highlighted the bear’s Sun conjunction Mercury at wheel index 6, and produced two beats from one with the bunny. The first exit locator picked a hidden Look Closer button. Used the visible Get up and then consolidated the buttons in source. Checked quiet fox, interrupt and sleep with axolotl, return to Idle, Photo and Done, thumbstick travel and pet following. Empty game errors. Local storage contained only the Test room preference. No hardware timing claim.

### Build learning

- An explicit handover lets someone pause to think. An automatic silence threshold would mistake slow playing for a finished rhythm. Six taps hand over automatically. Alternate slightly long and short gaps and add a last beat only on squares and oppositions. The focused timing tests cover slow frames and cancellation. Judge the feel on the phone.
- Reuse the two models on the existing felt stage, sitting back on the kneeling clip instead of floating in a chair pose. Keep room navigation paused and restore the room layer through the existing stage exit. The little rest is local because cottage time waits. No bedtime or growth callback. The first bear frame overlapped faces. A 36° spine correction in the live comparison separated the faces with the bunny, now applied only on this rug. All four comparisons remain available for optional follow-up; owner accepted the functional review without a separate per-family report.
- Use the pretend chart solver rather than injecting a contact. All four families have deterministic comparisons, including a wheel with no Mercury line. Keep the unfiltered index when lighting the wheel.

**Next handoff.** 2.11 is closed; 2.12, Budlings in felt with their own faces and the same games grown up, is the next planned row, not authorised by this acceptance. Preserve the accepted outdoor games and rug pilot. Reuse actual chart-index provenance, visit-only cleanup and deliberate handover where relevant. Carry forward the focused-test-first rule; no repeat qualification of accepted work unless there is specific regression evidence.

## 2.10 — Garden games (04C)

December 30, 2026 · **Accepted on iPhone Safari; 2.10 Done.** A `c2d6ca25`, B `ad8c39e2`, C `10cad020`. From main `013f7b63`; private build `game-87f2fd8208`. Hosted, visit-only. In a pretend garden choose Animals → Garden games after picking a Hatchling. No new assets or rig changes.

**Founder acceptance.** Serena completed Test garden games, confirmed that all worked and were adorable, and explicitly approved them. This closes functional phone review for all five games. No numerical device performance report was supplied. Retire only the completed checklist launch; keep the repeatable Garden games selector, original scenarios and actual gameplay. 2.11 and further phases remain separate.

**Completed phone checklist (historical evidence).** Test room → Test garden games. Pick the named game from Garden games under Animals. Reopen Test and use Next after each. Try looking away, waiting or helping, keeping or returning the pebble, two turns and the pond bow. Repeat any game with another Animal, sound off and Reduce Motion. Walk off midway and check following. Accepted by Serena; no repeat required.

**Qualification.** Synthetic gardens in `test/garden-games.test.js` cover all 20 family and game pairs, the gesture and face sequence, the landing and shore, optional responses, pacing and interruption. The change hook passed all 39 selected test files before Chromium. Both builds passed (`game-87f2fd8208`, hosted index 112,721 bytes, single page 16,776,842 of 16,777,216). The hosted Test room at 390 × 844 showed the checklist and five choices. Software Chromium timed out waiting for live animation, then the browser capture timed out after instrumented advance showed the bear's curious face and five pond draws. The loopback page logged resource failures including a tunnel error and 404s. An instrumented canvas readback showed the willow and player obscuring the comparison. Reframed over water in Test only. The added camera test passed, including release on drag. The corrected frame showed the inverted bear, face, ears and chest in the pond. Projection cleanup confirmed with an empty game error list. No real-time desktop playback, other family desktop visual verdict or device timing inferred; the founder subsequently confirmed the functional iPhone review.

### Build learning

- A. The first jetty plank has a measured 0.19 m top and a dry approach. Use its existing lift and the normal flight with the rise before crossing the lip, including under Reduce Motion. The synthetic step test caught an uninitialised flight clock and a proud face lingering into descent. Give the foot glance time before offering help. Keep the hiding tree solid only while it leaves the player visible.
- B. A contextual body turn gives the player a repeatable gesture without adding a permanent button. Compare body headings while orbiting in the synthetic copy test. The nose nudge uses a dry, checked segment and a separate temporary pebble, with no inventory or Button state.
- C. Draw the existing skinned coat, yarn and face patches into a small projection on the curved pond cap. Skip loose fibres and shadow and share the original mesh buffers and pose uniforms. This avoids a second camera and world pass. Local to the jetty, with reduced movement and no ripple distortion in Reduce Motion. Serena accepted the phone appearance and functional test; frame pacing was not measured. Keep this technique local rather than turning it into a permanent world reflection.

**Next handoff.** 2.10 closed. The next planned row is 2.11, one rug game first; no new work authorised by this acceptance. Carry forward the visit-only controller's optional response and cleanup rules, explicit actual body gestures rather than camera gestures, and the sequential qualification approach. The focused hook passed before the heavyweight browser pass this time; reuse the proved results and avoid a new capture effort just to duplicate Serena's acceptance.

## 2.6 — Garden faces (04B)

December 30, 2026 · **Accepted on iPhone Safari; 2.6 Done** · main from `a9327398` · implementation `b4ce6db1` · build `game-fb8f51ac01`. Only existing Hatchling moments. 2.5, 2.17 and 2.19 stay accepted. No new assets, save fields or Budling reactions.

**Founder acceptance, December 30, 2026.** Serena confirmed the Test garden faces checks were successful and approved. This is functional phone acceptance; no additional frame-rate, memory or timing measurements were reported. Retire the checklist launch only; retain the scenario, permanent Face controls and comparisons. No 2.10 work authorised by this closure.

**Completed iPhone Safari checklist (historical evidence).** Test room → Test garden faces. Leave Face on Natural. Hide controls for each check, then reopen Test and tap Next. Wake the bear and let him stretch. Tap him → Admire three separate times. Watch for two head dips, then a lifted chin, with matching words. Tap the Moon Garden bench with the bunny. Look for contentment, then a softer look toward you, then calm. Stand and let both get down before Next. Repeat with the axolotl, then stand and admire her through the hops. Try with sound off and Reduce Motion too. Finish. Accepted by Serena; no redundant repeat required.

**Checks.** Both builds passed, hosted index 112,721 bytes and single page 16,776,522 of 16,777,216 bytes. The two-minute hook timed out alongside Chromium. From game, `node --test --test-concurrency=2 --test-reporter=spec $(node ../.claude/hooks/check-changes.mjs --list)` passed all 382 tests across 42 selected files before commit, including the synthetic checklist, orchard, habits, frog, snag, reduced wake and Budling smoke. One local hosted Chromium pass at 390 × 844 showed the first instruction and Face picker in the page text at the 90-second timeout. No desktop visual verdict on the reactions or device performance; the founder subsequently confirmed functional phone acceptance.

### Build learning

- **Face and movement.** CH-06 and CH-07, both expression pages, show the return to calm. The hop was blending in a calm face and the axolotl’s routines supplied smiles. Keep the existing body curves and ease the face separately instead of delaying a short reaction until landing. The felt pose tests compare faces and body turns during overlap. Keep the wake smile tied to the end of the actual stretch, including the shorter reduced-motion wait.
- **Words and familiarity.** Read the existing cursor before looking for an available line. Counting skipped traits as visits made the second turn proud in a chartless garden. Describe the head dip in the early lines and keep the chart colours, markings and ears or frills. The synthetic admiration tests cover skipped lines and wraparound. Start with the bear because live family changes share the cursor. Use the bench for repeatable comparisons without overriding Face.
- **Test sequencing.** The timed change hook stalled while Chromium was also running; selected tests passed when rerun separately with concurrency 2. Similar hook timeouts were recorded for [Star Hoodie and Golden Pinafore](../design/handoff-player.md#219--first-six-outfits). Run focused tests before kicking off the bounded rendered pass when sharing limited compute. Keep passing evidence; if a timed hook stops, rerun only the unfinished checks when their identity and results are known. CI remains the deployment gate. This is a resource contention precaution, not a measured model-usage saving.

**Next handoff.** 2.6 is accepted and closed; 2.10 is the next planned row, not started. For any separately assigned companion game job, carry forward the independent face easing and caption/cursor lessons above, reuse established scenarios, and do not reopen accepted faces solely to develop new play interactions.

## 2.5 B — Little films

December 30, 2026 · **Accepted on iPhone Safari; 2.5 Done** · main from `ba439a65` · recovery commit `1f30f9f1` · hosted `game-67a7e8e2ae`, verified deployment at `0a69aa91`. A, 2.17 and 2.19 remain accepted. No 2.6 work started.

**Founder acceptance, December 30, 2026.** Serena confirmed she completed the Test room test and approved B. At her request, Test little films is retired alongside the completed photographs and dressing launches. Keep recording, Photo controls, scenarios and permanent test controls. The firsthand approval closes functional review; no separate measurements of file extension, exact duration, timing or peak memory were supplied.

**Completed checklist (historical evidence).** In the private Test room, choose **Test little films**, then Hide controls. Tap Photo, tap the little one, then Adjust → Little film. Record once silent and once with garden sound selected while the garden is audible. Play each preview and save each file. Reopen both outside Safari, report extension, playback, approximate duration, expected silence or audible garden, and any missing edges, personal details, stutter or reload. Check Cancel, switch away mid-turn, come back and record again. Close, Done and walk. Inside, start near both limits. With Reduce Motion the view should stay steady. Report any unavailable message or need to use Files. A firsthand report is enough.

### Build learning

- **Turn.** Rotate a copy of the composed pose around the selected point at the start, keeping the subject’s initial place in the picture. A short eased arc (30° outside) avoids the speed of a full orbit. A moving subject can wander away. For indoor Portrait use the stage target before aiming the lens and turn 15° toward the room within `reach`, preserving the open side. Reduce Motion holds the starting pose. Keep the normal rigs independent. `test/little-film.test.js` samples the side limits, easing and steady path. Check actual framing and occlusion on the phone.
- **Recording.** One canvas up to 1280 on the long edge at up to 24 fps, after the lens pass. Composite the game sky, scene and A’s crop and thread instead of rendering large stills. Film sound branches off the game master only on request. The live mix goes quiet during preview so it cannot masquerade as recorded sound. Native MP4 first, WebM fallback, check container bytes before naming the file. See [WebKit recording](https://webkit.org/blog/11353/) and [Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/). Recheck the actual file on each target browser. Single page 16,776,222 bytes, 994 spare under 16 MiB.
- **Evidence.** Six focused film tests include simulated native rejection, file labels and a mocked six-second lifecycle with track, mix, buffer and URL cleanup. One local hosted Chromium/SwiftShader run at 390 × 760 launched Test little films and reached the checklist. Playwright timed out after 18 seconds on the Test room toggle before recording. No retries or screenshots. No independently captured desktop recording or measured phone timing, memory, audio or playback results. Serena has since completed and accepted the assigned phone review; do not repeat it. For a future regression check use the drawer’s Hide controls and allow for software rendering.

## 2.5 A — Still photographs

December 30, 2026 · main from `ad3c6986` · **Accepted on iPhone Safari** · [camera controls](../design/camera-interior.md#photo-mode-in-and-out). 2.17 and 2.19 stay accepted. No recording in A.

The hosted build ID is `game-94abb6f72d`.

**Founder acceptance, December 30, 2026.** Serena reports completing the assigned iPhone tests on `game-94abb6f72d`: all were successful. A is accepted, with no further functional approval required. No separate instrumented timings, peak memory measurements or fallback-size measurements were supplied. At her request, both Test photographs and the previously accepted Test getting dressed launches are retired from the menus; permanent controls, scenarios, comparisons and timing remain. B recording was subsequently accepted and is closed in the record above.

**Completed private iPhone Safari checklist** (preserved as evidence, not another request to test):

1. Check the same view on opening Photo. Adjust → Hold moment during a step. Drag and pinch, wait, then release. Check feet, light and time for jumps. Repeat indoors at both limits and with Reduce Motion.
2. With Focus off tap yourself and try Look here. Tap the little one and choose Adjust → Look here. In the orchard try moving Juniper with Focus on. No chat or automatic walk. Turn to see the face.
3. Try all three shapes upright and sideways. Compare the edges, both threads, None, mark on/off and a film against the saved JPEG. Repeat Save or share and cancel the sheet once. Check Photos for a readable file, no interface or personal details and no Safari reload. Check the plain Screen size too. Record any fallback, especially under memory pressure.
4. Cancel the timer at one, hide Safari on a second countdown, then let it fire while walking. Check the tripod you set yourself stays on. Done returns to walking. Spot-check Look Closer’s 4:5 portrait and Planet’s separate JPEG.

### Build learning

- **Hold.** Skip the simulation and stop engine playback. Calling update with zero time could still process taps or events. Only the ordinary camera and cottage stage advance. Keep the D-158 hold separate from a gameplay tap. The Focus-off depth lookup returned null without a lens target, so reuse play picks. Juniper was missing from the catalogue and Button’s frame supplies anchors, not a position. The selected head turns within a small range. Circle in front for a full portrait.
- **Framing.** Centre-crop the existing picture instead of changing the lens. This costs output pixels, especially for Wide on an upright phone. Turn the phone for a larger landscape. Cut during the existing pixel copy to avoid a second full canvas. Honey uses running stitch, Starlight adds tiny corner stars. No thread or mark by default. The single page started at 16,775,337 bytes. Hosted controls keep the final single page at 16,775,837 bytes, 1,379 free.
- **Desktop evidence.** One local hosted Chromium/SwiftShader pass, 390 × 760 touch emulation on `game-092a0ab323`. Camera moved while visit and player clip times held. Cancel restored the borrowed tripod without a print. Story 1044 × 1856 downloaded and inspected, Square 1051 × 1051 and Wide 1040 × 585 decoded. One live JPEG URL per preview, zero after close. PlayCanvas textures rose from 171 to 232 MB while resident assets loaded, so no stable peak or Safari memory claim. Focus-off self and companion taps selected the right subjects, with companion gaze active and no automatic walk. Done cleared gaze, put the lens to sleep and resumed the visit. Desktop used the download path. Final timer extraction, preview stacking and non-subject tap routing followed this pass. Serena subsequently confirmed the assigned phone checks passed; this does not establish numeric Safari memory or fallback-size measurements.

### Original Checkpoint B brief (superseded by the film review above)

> Access sonomaserena/where-stars-hatch on current main. Checkpoint A (game-94abb6f72d) is accepted on iPhone Safari, and its approval and retired checklist are recorded. Do not repeat A. Keep 2.17 and 2.19 closed. Read AGENTS.md, governance/build-learning/SKILL.md, design/build-plan.md §2.5, design/game-design.md “Photographs and little films”, design/camera-interior.md, D-136–138, D-152, D-158 and game/HANDOFF.md §2.5 A. Implement only 2.5 B as a separate recoverable checkpoint. Reuse A’s subject hold, game-only framing and size budget. Make one gentle automated cinematic turn of about six seconds around the subject, using only the approved arc indoors. Respect Reduce Motion. Offer optional game-only audio. Check canvas capture, MediaRecorder and formats at runtime. Prefer native MP4 where supported, label other supported files honestly and explain unavailable recording. See https://webkit.org/blog/11353/ and https://webkit.org/blog/16574/webkit-features-in-safari-18-4/. No heavy encoder, per-frame high-resolution stills, screen, mic, personal overlays or uploads. Preview, save, cancel and clean up on hide, error and exit, releasing tracks, URLs and buffers. Test an actual saved Safari file for playback, duration and audio. Leave that check open if unavailable. Run focused tests, commit and verify main, check automatic private deployment and gate, update handoff and learning. Stop for my review. No 2.6.

> **Update, December 26, 2026, newest: Planet is roomier and livelier, with its own music ([D-142](../design/decisions.md#d-142--planet-roomier-and-livelier), [D-141](../design/decisions.md#d-141--planet-gets-its-own-music)).** Waiting for Serena on her iPhone. Where everybody hangs and what moves is `stage` in `src/render/faraway.js`. What happens when is `wonderAt` in `src/core/faraway.js`, and Test room → **From far away** → **The first small wonder** picks one. The sounds are in `src/platform/audio.js`. Trap: `render/faraway.js` gets only the PlayCanvas names listed in `fine`, and a missing one fails quietly.
>
> **Update, December 26, 2026: the one-minute test and a quieter cottage ([D-140](../design/decisions.md#d-140--measuring-the-slow-parts-and-a-quieter-cottage)).** Waiting for Serena to run the test on her iPhone and iPad: Garden, **Run the one-minute test**, **Copy results**. Sums in `src/core/timing.js`, the test's route in `startTest` in `src/app/main.js`, `R.memory()` in `src/render/playcanvas.js`. Compressing the pictures is ChatGPT's, by crosswalk task. Trap: indoors `draw` skips the garden's things after its first frame (`gardenAway`), so anything new out there that must change while you're inside belongs above that check.
>
> **Update, December 26, 2026: Planet is moving pictures ([D-139](../design/decisions.md#d-139--planet-is-a-paper-theatre)).** Serena accepted it on her iPhone: "It works fine." Nothing is waiting for her. The Starpost ship is in it, on nights when the comet isn't, because only one of them passes each night. The theatre is `src/render/faraway.js`. The old models are only a photo set now, `tools/faraway-set.js`. After changing a shape, follow [the sky's README](../assets/sky/README.md) and look at the pictures beside the models. Two traps. A picture's upload must put the premultiply switch back, or the garden's next upload fails. A piece that runs off the top of the photograph gets cut off, which is how eleven stars went missing once.
>
> **Update, December 26, 2026: the better look is the game itself ([D-138](../design/decisions.md#d-138--the-better-look-is-the-game-itself)).** Serena accepted it on her iPhone. The parts and where they live are in [camera-interior.md](../design/camera-interior.md#the-look-of-ordinary-play). Two traps. Every camera pose carries its own `fov` now, so use that and never `R.wide` for taps. The lens mustn't mind trees, or it pulls in and out all the way down a path.
>
> **Update, December 26, 2026: Photo mode sets itself up ([D-137](../design/decisions.md#d-137--photo-mode-sets-itself-up)).** It waits for Serena on her phone. What it chooses is `setting` in `src/core/lens.js`. The doll's evening light is `FACE_LIGHT` in `src/render/cloth.js`, a number the doll's own materials read, so no real light is added and no shader is made again. Look here is `gaze` in `src/core/game.js` and `src/core/rooms.js`. The garden's captions are hidden in Photo mode, so it has a line of its own (`#photo-tip`).
>
> **Update, December 25, 2026: the second pass, Photo mode and Look Closer ([D-136](../design/decisions.md#d-136--a-portrait-studio-and-a-proper-camera)).** Serena liked it on her iPhone. Sums in `src/core/lens.js`, drawing in `src/render/lens.js`, buttons in `src/app/photo.js`, the picture card in `src/app/print.js`. Three traps. PlayCanvas forgets where it's drawing after `resolve(false, true)`, so `device.activeFramebuffer` is cleared around every lens pass. The canvas is see-through and the sky is page CSS, so the lens paints its own sky (`paintSky`): change one and change both. Anything drawn with a made-up size needs `mi.unmeasured`, or Look Closer stands too far back.
>
> **Update, December 25, 2026: Serena's playtest of the cottage ([D-135](../design/decisions.md#d-135--a-lighter-cottage-a-clear-way-to-the-stairs-and-a-real-bedtime)).** Shadows: only the layer called `the cottage’s shade` may throw them indoors, never `tree shade`. `__wsh.casters()` lists what each layer throws. Shaders are made off to one side after the first picture (`aside`). `rehearse` in `src/render/cottage.js` draws the rooms once unseen. Bed: `bedPose` in `src/core/rooms.js`, the raised quilt is `tuck` in the look-dev room's `cottage-things.js`, the note is `goodnight` in `src/app/main.js`. To see it: Test room, Start, **Going to bed in the Cottage**. **Test anything about loading on a pretend slow phone.** This machine's shaders are ready at once and a phone's aren't, so the residents went missing on hers and never here: before the page loads, add `KHR_parallel_shader_compile` to `getSupportedExtensions` and `getExtension`, and have `getProgramParameter(p, 0x91B1)` say false for a few seconds after `linkProgram`. Hold back the residents' files as well, so the rooms come first. **Serena approved this first pass on December 25, 2026.** The second pass is D-136, above.
>
> **Update, December 25, 2026: the cottage is in the garden, and you can go in ([D-134](../design/decisions.md#d-134--home-the-cottage-goes-in-the-garden)).** Crosswalk task que5ib. It waits for Serena on her iPhone and iPad: Test room, **Outside the Cottage** or **Inside the Cottage**. Its speed on a real phone hasn't been measured, and that comes before the second pass (blur and film looks). The camera: [camera-interior.md](../design/camera-interior.md). After any change to the house's shapes, run `node tools/bake-cottage.mjs`; a test says when it's needed.
>
> **Update, December 24, 2026: the Mitten Spruce is in the garden, and the little one naps in it ([D-121](../design/decisions.md#d-121--the-mitten-spruce-goes-in-the-garden-and-somebody-naps-in-it)).** Serena asked for both, and has seen them there: "Looks good." Where it stands and which way the hollow faces: `SPRUCE` in `src/core/world.js`. The nap: `updateHollow` in `src/core/game.js`. When the tree stays instead of stepping aside: `treesInTheWay` in `src/core/foliage.js`. Its lighter needles and spring growth: `BLADES` and `BURSTS` in `tools/bake-trees.mjs`. Tests: `test/hollow.test.js`, `test/grove.test.js`.
>
> **Update, December 24, 2026: the music and the iPhone's ring switch ([D-118](../design/decisions.md#d-118--the-garden-music-tells-the-iphone-its-music)).** Safari mutes Web Audio with the ring switch unless the page says it's music: `announce` in `src/platform/audio.js` sets `navigator.audioSession.type`. `LOUD` is the music's level. Confirmed on her iPhone: "music was back", and small sounds she hadn't heard before. If it ever goes silent again, ask her for the "Sound:" line in the Test room's results before changing anything else. Tests: `test/audio.test.js`.
>
> **Update, December 24, 2026: the trees cast shade, and their roots hold ([D-117](../design/decisions.md#d-117--the-gardens-trees-accepted-with-shade-under-them)).** She accepts the trees in the garden and asked for shadows; she has seen the shade: "it looks good", with a small lag, "nothing bothersome". `src/render/playcanvas.js` has a second sun, `landSun`, that lights only the `Land` layer: ground, grass, trees and scenery. Residents, the player and little ones keep `sun`, unchanged. Anything new that people stand on or among belongs on `land`. Each tree lends its lightest shape to a layer only that sun sees (`cast` in `src/render/grove.js`), and `alsoShades` lets everyone else's shadow fall on the land too. `SHADE` is how dark it is. `tools/bake-trees.mjs` bends every tree's foot round the planet (`settle`). If her phone struggles, lower `landSun`'s `shadowResolution` first, then `NEAR`. A winter pack is now 2.5 MB to download; on a simulated 20 Mbps line the garden opened in 7.1 seconds against 6.8 before. Pictures: `assets/trees/evidence/garden-shade-and-roots-r01.jpg`.
>
> **Update, December 24, 2026: the trees and bushes are in the garden ([D-116](../design/decisions.md#d-116--the-trees-and-bushes-go-in-the-garden)).** She asked for them. `tools/bake-trees.mjs` packs the look-dev room's trees into `assets/trees/garden/grove-<season>.bin`, 1.3 to 1.9 MB to download, one per visit. `src/core/grove.js` opens a pack and holds each kind's sizes. `buildDecor` in `src/core/world.js` chooses who stands where (`TREES`, `BUSHES`). `src/render/grove.js` draws them, and its `NEAR` and `CLOSEST` are the first things to lower if her phone struggles. If the file is late or missing, plain round trees stand in. Tests: `test/grove.test.js`. Checked in a desktop browser drawing in software: usually 80,000 to 220,000 tree triangles in view, up to about 335,000 in thick wood or from above. Speed on her phone is unmeasured. Beside the room: `assets/trees/evidence/garden-beside-room-r01.jpg`.
>
> **Update, December 24, 2026: Serena loves the trees and bushes, and they now have carved trunks, lanterns and a real winter ([D-114](../design/decisions.md#d-114--trees-and-bushes-loved-and-winter-gets-dressed)).** She has now been through all of them in every season and accepts them. Still only in the look-dev room. One evergreen, T07, has a concept plan and waits for its sheet ([D-115](../design/decisions.md#d-115--the-dressed-trees-accepted-and-one-evergreen-planned)). Next after her word: the garden, as the update below says. Each trunk is about 300 KB and a tree in winter is 70,000 to 100,000 triangles before the lantern, so the garden needs lighter copies.

> **Update, December 24, 2026: trees and bushes are in the look-dev room.** Six trees (T01 to T06) and three bushes (BOT-029, BOT-030, COL-002), in all four seasons: `experiments/lookdev-room/trees.js`, what's short of the sheets in its README. Once she loves them, they replace `roundTree`, `spire`, the orchard's trees, the willow and the bush balls in `buildDecor` (`src/core/world.js`), keeping `TREES` and the stepping aside (D-017), with lighter copies for the far ones and the hour and season light the meadow uses.
>
> **Update, December 24, 2026: Serena's notes on the garden.** She played with the new ground on her phone: "It looks great." Four things came with it. *The wait to open*, "maybe 30 seconds": the two residents' files shared the line with the doll and the little one's; now those two come first, everyone else after (`first` and `later` in `src/app/main.js`), files named after their contents are kept by the phone (`worker/gate.js`), and a person appears whole (`doll.warm`). On a simulated 8 Mbps line the garden opened in 11 seconds rather than 22; her phone isn't measured. *The little one walked on the spot on the bench*: its speed was never set to zero there. Confirmed: it "sits properly on the bench now". *No music*: a phone lets sound start only as a finger lifts, and an interruption ended it for good; every touch now checks (`rouse` in `src/platform/audio.js`, `test/audio.test.js`). Confirmed on her iPhone (D-118). *"Not found" on her iPad*: the address in the bar has no key in it, so it can't be copied across. She can open `/invite` on her iPhone, or use her private link. Confirmed: the invite link opened the game on her iPad, and the look-dev room's private link opened the room. "Not found" means that device has lost its pass, so give her those steps first. Next: trees and bushes, in the look-dev room first.
>
> **Update, December 24, 2026: the ground, grass and moss are in the garden ([D-112](../design/decisions.md#d-112--the-ground-grass-and-moss-go-in-the-garden)).** Serena asked for them and has now seen them there. What grows where: `src/core/meadow.js`. How it looks, by season and hour, and what the phone is handed: `src/render/meadow.js`. New furniture must be in `OBSTACLES`, or in `rooms` in `meadow.js`, or grass grows through it. The bumps in the ground load after the garden opens. Tests: `test/meadow.test.js`. Speed on her phone is unmeasured; the first thing to lower is `tufts`. Trees and bushes are next to match.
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
> - Meshy carries on (D-113): 2,165 credits to spend from a session on December 24. See [Meshy](../research/meshy.md).
> - Peregrine, Fern, Nettle, the Cartographer and Wisp have their clips now (the build plan, December 24) and aren't sculpted. Serena says when.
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

## 2.21 A — Pebble pilot

**Founder acceptance — January 1, 2027 (Pacific).** Serena tested the deployed `4a1f1a1e` in the Test room and reported: “I did the tests in test room and approve .” Checkpoint A is functionally accepted. Retire only the Pebble checklist launch; retain its scenario, comparisons, live guidance, replay and optional measurement. The private deployment run [53253335617](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53253335617) passed Test and build, Deploy, unauthenticated access gate and live-tag update. Matched iPhone evidence was subsequently supplied (see below). Keep shared assets resident; B is eligible for a separate assignment, not started. No further functional approval of A is needed.

Target from the [packet](../design/build-packets/2.21-little-activity-scenes.md) on 116029ff including D-203. Keep spontaneous play outdoors. Join a valid offer once, touch or leave without a deadline, restore the same garden and resume walking and Photo. Verify interruptions, all pairs, retained resources and matched work before review. Phone performance evidence supplied below.

**Accepted · A only.** The retired Test pebble checklist started a fresh pretend visit. Try the outdoor invitation, join and tap, then slide or leave. Again, Next animal and Next check stay on the live comparison. In Animals, Pebble selects Garden, Close or Natural. Use More → Back to my garden. The existing outdoor dispatch is the rollback route (turn off CLOSE_PEBBLE). No save change or unloading.

**Optional measurement.** In Animals tap Measure both routes once with a cool phone, no recording and Low Power Mode off. Keep the same orientation. Progress and Cancel stay visible. Copy results in Animals after completion. It alternates Garden and Close at the dock for first runs and ten warm pairs, then interrupts a separate close reply. First means first in this run, cold only in a fresh session. Data stays local. Each phase has frame interval stats, slow fraction over 34 ms, hitch count over 100 ms, mean draws, submissions, peak shadow draws/updates, world and doll work, render dimensions, root count and engine texture/buffer estimates. Entry, send and exit elapsed times are next-update proxies. No physical presentation timestamp, Safari process memory, thermal sampling or reload detection. Record those separately if known. Compare matched dimensions and steady intervals before drawing conclusions. Serena completed this measurement; see results below. No repeat of A is requested.

### Matched iPhone Safari evidence — January 1, 2027 (Pacific)

Serena supplied the completed local report at 9:59 PM PT after her independent functional approval. Build `game-21d71f0725` verified against the [checklist-retirement deployment](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53255198942) at `71b9c7b8` (872 tests, zero failures; private gate passed). Actual iPhone Safari 18.7.5 / iOS 18.7, viewport 375 × 547 CSS pixels, DPR 2, matched render dimensions 525 × 765, Bunny Budling, spring, dry afternoon, held clock, Reduce Motion off. All 23 cycles complete (one first run and ten warm runs per route, one separately interrupted close reply). First is first in the report, not verified cold. The following is an aggregate of Serena's actual report, not total Safari process memory or a browser simulation.

| Warm reply (median across 10 cycles; range) | Garden | Close |
| --- | ---: | ---: |
| FPS | 37.76 (37.22–39.35) | 59.05 (58.58–59.14) |
| Per-cycle p95 frame ms | 31 (30–32) | 17 (17–17) |
| Mean draws per frame | 163.16 (162.18–163.53) | 11.52 (11.52–12.44) |
| Worst frame per cycle, ms | 32.5 (32–49) | 57.5 (53–79) |
| Reply hitches over 100 ms | 0 | 0 |
| Send latency proxy ms | 28 (25–33) | 15.5 (15–17) |
| Settled return FPS | 38.37 (36.89–39.18) | 38.92 (37.96–40.08) |

Close replies reduced median draws by **92.9%** and increased median FPS by 56.4%. All ten warm close replies had zero world steps and zero unrelated submissions. Two doll callbacks per reply coincide with restoration at the sampled boundary; ready-stage and interrupted-reply doll callbacks were zero. Warm entry proxy 26.5 ms median (17–105); warm exit 25.5 ms (21–31). First entry 1,099 ms, first close reply 54.58 FPS with one 276 ms hitch, first exit 78 ms and first settled return 26.84 FPS. Record these first-run costs, not just warm medians. The interrupted reply lasted 415 ms with zero world/doll work; exit proxy 58 ms and settled 38.31 FPS.

Engine estimates (texture / buffer MiB): at first garden idle 262.420 / 101.305, after first garden 262.420 / 104.274, after first close 266.420 / 104.279. All ten warm settled garden/close cycles and the interrupted return stayed exactly at 266.420 / 104.279 with 453 roots. Thus +4.000 MiB textures and +2.974 MiB buffers over initial sample (about +6.974 MiB total of the two reported counters), no observed continued drift, no demonstrated memory reduction. These are engine estimates only; do not interpret as total process memory. Physical presentation, temperature, Low Power Mode status and actual process peak were not reported. Warm p95 benefit is clear despite the close route's occasional larger worst frame around the boundary. **Decision:** supporting evidence for the retained-world approach and small, separately assigned B adaptations; no selective unloading or promise of lower total memory. Start Copycat only when assigned; preserve the outdoor fallback and measure its own cost where relevant. Keep Pebble's approval and this completed report; do not repeat this benchmark for unchanged A.

### Build learning

- Founder experience: the measurement control was hidden inside the live Animals drawer in an eligible pretend garden. Serena had to hunt for it after completing the functional checklist, and the full run took substantial time. For future activity adapters, make any necessary phone check directly reachable from one clearly labelled Test room launch, with progress, Cancel and one-copy output; show estimated duration and distinguish automated evidence from the founder's brief feel check. Do not require her to manually reproduce cycles, troubleshoot menus or repeat already accepted A. Use the long paired measurement when it answers a real performance question, not as a rote preflight. Preserve qualification criteria; adjust measurement scope only with evidence and separate authorization where needed.
- Borrow the participants and pause world work. On local Chromium/Mesa at 390 × 664 during development (game-aeee6ca62c), garden approach 193 draws vs 10 settled close. Over 158 further layer submissions the visit stayed at 9.6834 s and doll counter at 133, unrelated stage submissions zero. Roots changed from 450 to 451 during late loading. These are spot samples on a very slow software renderer, not matched phone cycles or evidence of a memory saving. Check warm drift before reuse.
- The cold portrait capture showed parchment before the shaders appeared. The same stage showed the Bunny, rug and stone at 720 × 390. Use foreground shader preparation for the borrowed stage and enable the projected button after postrender. Retain the outdoor fallback for failures.
- The later-evening fixture showed a doormat sleep caption while the replay was already walking. Use a first evening for the checklist as in 2.20 B. Keep real phase cues separate from optional measurement.

**Verification · 2 January 2027.** Integrated over 7143d3a5, preserving D-203 and all intervening studio and art planning. Hosted game-e55c7fc568, code 3,943,052 bytes and index 113,760. Standalone same ID, code 3,410,828 and index 15,233,755 bytes (1,543,461 spare). The change hook finished syntax but hit its 120 s test limit. The direct full run covered the selection and passed 872/872. After readiness and timing refinements the focused rerun passed 103/103 (activity-stage, tryout, live-tests, voice, garden-games, build-plan, stage and rug). Offline Chromium with only the standalone HTML supplied opened the garden, no pilot launch, and Look Closer returned. Hosted development controls exercised checklist, Next check, join, rotate, tap, automatic return, Photo controls including timer cancellation and film panel, Look Closer, walking in the cottage to Copycat, getting up, measurement progress, cancellation and report text. No recorded film or real phone test claimed. Controlled clock test checks the 23-cycle sequence. Serena's functional report and matched Safari results are recorded above. No B or phase closure.

**Integration.** Pilot commit 03cf40fa on 7143d3a5. The local full and focused runs preceded the intervening planning updates. GitHub run 53252808941 then caught a broken build-plan reference introduced in 7143d3a5. The 2.16 row now leads to the local branch register, which links to the same verified external handoff. No studio integration. On the final hosted build, Chromium confirmed the portrait at 390 × 664, ready focus, Escape, Again, slide followed by synthetic pagehide, Garden roll and the visible close exit. A deliberately cancelled desktop measurement reached the second reply. Garden logged 159.8 mean draws over 10 reply frames with 30 simulation steps and 20 doll callbacks. Close logged 10 draws over 19 frames with zero world steps, doll callbacks and unrelated submissions. This partial run tests the recorder, not matched performance. Founder acceptance and later matched Safari evidence are recorded above.
