# The game

For current contributor instructions, retrieve [AGENTS.md on main](https://github.com/sonomaserena/where-stars-hatch/blob/main/AGENTS.md). See the [integration record](../governance/branches.md) for the private release workflow and the [playable-slice decision lineage](../design/playable-slice-decisions.md) for historical game references.

The first playable slice of Where Stars Hatch ([D-013](../design/decisions.md), [D-015](../design/decisions.md)): **the first evening at the dock.** Your hatchling and you walk from the cottage over the rise to the pond, where the Angler is fishing. The Angler shifts along the bench to make room, the little one hops up beside them, the frog under the dock starts singing at dusk, and if you go and look he goes into your field journal. Then you sit for a while and walk home in the dark.

**Coming back.** Every later evening opens on what the hatchling was doing while you were away, in turn: asleep on the doormat (it wakes with a stretch when you come to it, and its diary line follows), already on the Angler's bench keeping your spot, or down by the reeds watching the lily. On even evenings the Angler is working a snag out of their sleeve first; once the line is free they settle into a receptive pause, and one personal question can sit under an ordinary line. The questions and answers are Volume I's Conversational Curiosity: the hat they once caught, the tune they hum, and on a later evening the tune's ending. What you've heard is saved with the garden, one personal opening per evening, never during a snag, and "Just sitting" uses nothing up.

**Up the hill** ([D-019](../design/decisions.md)). Once the frog is found and dusk has come, a lamp lights on the stargazing hill and the hatchling sets off along the path past the pond. Mrs. Birdsong is up there. Before dusk she is in her chair knitting or reading a mystery aloud. At dusk she sets her telescope and, once it's clear, offers you a look at the real sky tonight. Her lines and her Conversational Curiosity are Volume I's, the household mystery included.

**Trees step aside** ([D-017](../design/decisions.md)). You walk straight through trees. Any tree you walk into, that brushes the camera, or that hides you or the hatchling melts away and comes back once it's clear.

## Layout

- `src/core/` holds the game: world, movement, sky clock and the real sky for the telescope, residents' lines, the evening's rules (`game.js`, with Mrs. Birdsong's in `hill.js`) and saves. It is plain JavaScript with no PlayCanvas and no browser calls, so it runs and is tested in Node (D-014).
- `src/render/playcanvas.js` sets up the scene. Modules in `src/render/` and `src/look/` use PlayCanvas directly or through objects passed to them. Keep the core testable without the engine and use native features where they help ([D-168](../design/decisions.md#d-168--build-for-playcanvas)).
- `src/platform/` holds the browser pieces: Web Audio music, sounds and voices, unpacking the doll, and the account copy of the garden (`account.js`).
- `src/core/chart.js` is the chart engine (two natal charts and their synastry), `birth.js` turns a local birth time into an exact instant, and `places.js` searches the birthplace list. All three run in Node too (D-020).
- `src/app/main.js` joins them: input, the HUD and cards, saving, the results card. `births.js` is the birth form and `chartview.js` is Our chart (wheel and list).
- `tools/build-places.mjs` makes `assets/places/places.bin` from GeoNames, and `tools/chart-reference.py` makes the chart tests' reference positions from JPL DE440s (Skyfield). Neither runs in the build.
- `index.html` is the page shell. `build.mjs` writes `dist/index.html`, one self-contained page (code, doll, bunny and the birthplace list embedded, gzip and base85; the code comes first so the title shows while the rest arrives), because iPhone browsers can't fetch a private page's separate files.

## Saves

A garden save is a versioned envelope (`where-stars-hatch/garden`, version 1) with a checksum. It's written to whichever of two slots the head pointer doesn't name, read back and checked, and only then does the head move, so a failed write leaves the last good save in place. Loading falls back to the other slot if the newest is damaged. The Garden menu exports a copy as a file and imports one, showing a preview before anything is replaced.

Each save is also mirrored to the player's own private document in the private host's store (D-018), because the host gives every published version fresh page storage. On opening, the title waits a few seconds for it, then plays the newer copy by save number. Only that player can read it. Anything named in `LOCAL_ONLY` (birth data, when charts arrive) never leaves the device. Outside the host, the game saves on the device only, as before.

## Build and test

```sh
npm install
npm test        # saves, the whole evening played through, and the no-PlayCanvas-in-core rule
npm run build   # dist/index.html, with its build ID
```

The build refuses a doll that doesn't match the recorded file, `assets/doll/h-doll-slim-half-light-packed.glb` (SHA-256 `b2e1a09db6d3a84800d3ed2f4e80418d1457624b0e2d72c5e6847a83b8fe59f9`), the light doll packed for phones (D-063). Pack a new model with `node tools/pack-model.mjs IN.glb OUT.glb` before the build takes it. Add `#fps` to the page address for a frame-rate pill. The results card (Garden menu) times free play and a 30-second scripted run.

## Stand-ins

Mrs. Birdsong has her own body in the hosted build (D-083). The single-page build still uses the tinted doll for her.

What's finished and what isn't is in the [build plan](../design/build-plan.md). All four Hatchlings are the felt ones (D-079, D-080, D-095, D-096), and the pond frog is felt too (D-107). The older built-in placeholder bunny remains only as a fallback if a model fails to load. The fox and bunny Budlings have models that don't match their sheets yet, and the bear and axolotl Budlings are enlarged stand-ins. In the hosted build the Angler (D-100) and Mrs. Birdsong (D-083) have their own bodies. In the single-page build they, like the player, are the test doll (D-012). The Angler is a second copy, recoloured, with a straw hat and rod. Mrs. Birdsong is a third, in lavender and sage, with round brass glasses, honey-silver buns and the season's hat. The dock, cottage, trees, telescope and hill furniture are simple built shapes. The lines come from [Volume I](../design/narrative/Volume-I-Founding-Residents.md). Music, sounds and voices are generated in the browser and can each be turned off.

## Published

Build `game-b931b79007` (commit after `9321112`), `dist/index.html` SHA-256 `1e1bf6a0d7dfff9c3f7bd7464c9b09c2257d73fd5a7eeb1ec414c332d878975a`, is on the private test page as version `1796471689-4256`, owner-only, with the host's downloads feature declared for saving a garden copy.

## Founder test, December 8, 2026: accepted

The founder played build `game-b931b79007` on their iPhone (iOS 18.7, in the Claude app, 375 × 571 at 2×, over LTE) and confirmed the slice works. Their answers: the lantern drew them over the rise to the dock; the Angler making room and the little one hopping up was "very cute"; they would walk back tomorrow; nothing felt off (tapping, darkness, speed, stutter, heat). They met the Angler, found the frog, and sat on the bench for 25 s in a 161 s evening.

The results card measured: free play 8,478 frames over 163 s, 51.9 fps average, typical frame 18.0 ms, slowest 5% 24.0 ms, 0.4% of frames slower than 30 fps; the 30-second test 53.1 fps average, slowest 5% 25.0 ms, worst 31.0 ms, none slower than 30 fps. Page open to title 5,341 ms, Play to first picture 1,984 ms, no errors. Two things are measured but not explained: one 1,558 ms frame during free play (cause unknown: a card opening, a save or the app pausing are all possible, and the founder noticed no stutter), and the 5.3 s to the title screen, most likely the 9.6 MB page arriving over LTE.

## Published, December 8, 2026: the second evening

Build `game-aedd976fa8` (commit `4a0c997`), `dist/index.html` SHA-256 `6af32fac23c90136fbd575b5e3374a6cecfe60c0c1b305bec45aeaede654ad3a`, is on the private test page as version `1796723409-7806`. It loads the founder's existing garden, so their next visit is the second evening.

## Founder test, December 8, 2026: second evening accepted

The founder played build `game-aedd976fa8` on the same iPhone and confirmed it works. Their answers: coming back felt as if the place had carried on without them; the hatchling asleep on the doormat made them smile; the Angler feels like someone they're getting to know; nothing felt off. The results card recorded evening 2, the doorstep return, the Angler's line freed into the pause, and 70 s played. The founder talked with the Angler in a first run that evening, then reopened the page to run the timed test. That second opening started again at evening 2 with nothing heard, so the first run's progress did not come back when the page was reopened. **Open issue:** the cause is not known (an unsaved first run, storage the viewer didn't keep, or the two openings using different storage are all possible). Build `game-468afba285` (commit `47e3d75`, `dist/index.html` SHA-256 `288a6527d75b29907778d35ce58a3ee4a29e39686e8316fbde0437e14219228d`, private page version `1796724239-3132`) adds which save each opening loaded, the saves written this session, and a short note of each evening to the results card, so the next run shows whether progress carries over. This does not affect acceptance.

Measured: free play 3,966 frames over 72 s, 55.1 fps average, typical frame 17.0 ms, slowest 5% 23.0 ms, worst 894 ms, 0.6% of frames slower than 30 fps; the 30-second test 57.0 fps average, slowest 5% 24.0 ms, worst 79 ms, 0.4% slower than 30 fps. Page open to title 4,652 ms, Play to first picture 1,739 ms. The card reported "Failed to start the audio device"; the founder attributes it to their phone and asked for it to be ignored.

## Published, December 8, 2026: the sculpted bunny

Build `game-3810c9c108` (commit `33372db`), `dist/index.html` SHA-256 `48fe80158f2a8d2dab2364c7c534c667f2c09083c3b37d311581333a43e37473` (10.2 MB), is on the private test page as version `1796724733-be84`.

## Founder test, December 8, 2026: the sculpted bunny accepted

The founder checked the bunny on iPhone: "it's there and adorable," and they loved the little sound it makes when you tap it. Their one note was about the trees, which stopped you when you walked into them. They asked for trees that disappear as you walk into them, as Astral Bloom's did. That is D-017, below.

## Published, December 8, 2026: trees step aside

Build `game-ae707b58b2` (commit `8fe0f64`), `dist/index.html` SHA-256 `2a2501b55d9b4862c97a1b8dec301185ae760e3cacb9a60c268e5ac41789d32f` (10.2 MB), is on the private test page as version `1796725960-6a61`. Checked headless: 23 tests pass, and walking with the keyboard straight at a tree carried the player 7.4 m through and past it. Trees in front of the camera melted away and came back once clear.

## Founder test, December 8, 2026: trees accepted

The founder played the tree build (`game-ae707b58b2`) on iPhone. Trees got out of the way the way Astral Bloom's did, and they "kind of melted". The founder never lost sight of themself or the bunny, and nothing felt off. Results card: free play 55.6 fps average over 77 s, 0.3% of frames slower than 30 fps; 30-second run 51.8 fps, worst frame 33 ms; 82 draw calls, 32 trees.

**Open, not blocking: saves did not carry over.** The card read "Saves: opened new" and "Evenings: 1" on a phone that had played earlier evenings. The likeliest cause is that the host gives each published version fresh page storage, so local saves don't survive a new build. That is an inference and hasn't been tested. It fits the earlier oddity (evening 2 with nothing heard). See the handoff.

## Published, December 8, 2026: the hill and Mrs. Birdsong

Build `game-db064f4979` (commit `c6296ae`), `dist/index.html` SHA-256 `3c1edf32b7e27dbeb2ea0f984047629ef899b0b11177388474f74806176e0d80` (10.2 MB), is on the private test page as version `1796728034-7273`. The page now declares the host's `db` and `user` capabilities beside `downloads`, for the account copy of the garden (D-018). Checked headless, with the results below. Nothing here has been tested on a phone yet.

- 36 tests pass.
- Carry-over: three openings with fresh page storage and a simulated account store came back as evenings 1, 2 and 3, each opening the account copy.
- The hill: a whole scripted evening ran cottage, dock, frog, hill, telescope and home with no page errors. The eyepiece showed the Seven Sisters, because the Moon is new tonight.
- Draw calls: 62, down from 82.

This build starts the founder's garden afresh once more, because the earlier builds' saves live in their own page storage. From this build on, the next build should find the garden. The results card's "Account copy" line will show whether it did.

### Founder test, December 8, 2026: the hill build

The founder played `game-db064f4979` on iPhone (iOS 18.7, over LTE) and **accepted the hill and Mrs. Birdsong**. They gave these answers:

- After the frog, the lamp drew them up the hill, and the way was clear.
- Mrs. Birdsong felt like someone in the middle of her own evening, and they liked all of her lines.
- Looking through the telescope was "nice and interactive".
- "All of it" on the hill made them curious.
- After closing and reopening the page, the garden came back.
- Nothing felt off: taps, darkness, speed, stutter and heat were all fine.

That reopen was within the same build. It is the first real use of the account copy: "opened the account copy, save #68", evenings 1 to 3 intact. The test across a new build comes with the next publish.

They noticed two things:

- The stone step at the cottage door floated. Fixed below.
- The stand-in for Mrs. Birdsong looks bad. She is the player's doll, retinted, with the hat, buns and glasses added, so this is expected until she has her own character model.

Results card, as reported:

- Free play: 1,603 frames over 34 s, 47.2 fps average, typical frame 20.0 ms, slowest 5% 30.0 ms, worst 408 ms, 0.9% of frames slower than 30 fps.
- 30-second test: 48.1 fps average, worst 70 ms, 0.8% of frames slower than 30 fps.
- Scene: 91 draw calls at the cottage door.
- Timing: page open to title 12,651 ms; Play to first picture 2,209 ms.
- Errors: none.

Measured but not explained:

- The frame rate is about 8 fps lower than the tree build's 55.6. A third doll is the likeliest cost, but this hasn't been profiled.
- The 12.7 s to the title is more than twice the earlier 4.7 to 5.3 s. It may be LTE, or the account lookup now holding the title's buttons for up to 7 s, but that hasn't been separated yet.

The founder noticed no slowness.

## Published, December 8, 2026: the cottage step

Build `game-f4724c2efd`, `dist/index.html` SHA-256 `9db7db7e00e86bd051f68d0e58cb1201f7f3fb99fc7045c5abb39d7c94114ca8` (10.2 MB), is private page version `1796729602-f287`.

The door step was one flat block on the cottage's flat frame. The planet falls away 20 to 40 cm under it, so it hung in the air. It is now two stone steps that reach into the ground. The pots beside the door had the same fault and now stand on the ground itself. This was checked headless from three angles, and 36 tests pass.

This is also the first new build since D-018. Opening it should bring back the founder's garden from the hill build, and the card should read "opened the account copy".

The founder opened the step build on iPhone and confirmed the step looks fine (accepted, December 8, 2026).
The founder confirmed that this new build brought back the three evenings from the hill build. This is the first carry-over across builds, and it confirms D-018 on the real host.

## Published, December 8, 2026: two births and the chart

Build `game-33e5623805`, `dist/index.html` SHA-256 `cd60b9b3c1b275d177d4653037cf3b9e35ab1a341f2e65137447a94bd8fd1317` (12.8 MB, under the 16 MiB cap), is private page version `1796730879-4031`. This is round one of the front door (D-020):

- **Play** now opens the births. Each person gets a name, a birth date, a birth time or "I don't know the time", and a birthplace. Then both charts are shown, with the choice to keep the births with the account too (off by default, D-018).
- **Return to garden**, for a garden from before the charts, asks for the births and offers **Later**.
- **Our chart** sits in the top bar, with a wheel to tap and a full list.
- **Try a sample couple** fills in two made-up people.

Round two is the stars falling, the egg and the hatching.

Checks:

- 44 tests pass.
- Chart engine against JPL DE440s: the eight reference births agree within 18″ for every planet and 0.4″ for the Ascendant and Midheaven.
- Time zones: daylight saving, Britain's 1968–71 offset, India, Nepal and Samoa's skipped day, plus times that happened twice and times that never happened.
- Place search: 237,731 places, all 394 time zones known to the device.
- Headless run-throughs: a new player entering two births by hand (one in a fall-back hour), the sample couple, and an existing three-evening garden choosing Later, then entering births with one unknown time and ticking the account copy. No page errors. The garden's evenings carried through, and the births and the account choice survived reloading.
- Locally, the title showed 0.8 s after the page opened, with the code now first in the page. On the phone, the account lookup still holds the buttons for up to 7 s.
- The results card reports only whether births were entered, whether times are known and where they're kept. It never shows names, dates, times or places.

Credits: places from GeoNames (geonames.org), CC BY 4.0, credited under the birthplace field. Positions from astronomy-engine 2.1.19, MIT.

### Founder test, December 8, 2026: two births and the chart accepted

The founder played `game-33e5623805` on iPhone and accepted it, answering each question:

- Entering the births was neither confusing, fiddly nor slow.
- The birthplace search found their places.
- Our chart's signs and degrees matched the chart site they trust.
- The wheel and list made sense, and nothing they tapped failed to respond.
- The choice to keep births with the account read clearly.
- Nothing felt off: tapping, opening speed, stutter and heat were all fine.

## Published, December 8, 2026: the egg and the hatching

Build `game-05ce56b79e`, `dist/index.html` SHA-256 `6a67d76f435df39d16f4d7c7fa1c0d11cd2134501cbbc02a080914f61a453424` (12.85 MB), is private page version `1796747270-1b6a`. The SHA-256 was confirmed with list_files. This is round two of the front door (D-021):

- The title has two falling stars and a lullaby that starts at the first touch.
- A garden with births and no hatchling begins with the stars falling, the felt egg, three warmings, the lotus opening and the hatchling hopping out to meet the player.
- The name is written in stars, with a card saying who it hatched from.
- The founder's existing garden has births but no hatchling, so it plays the hatching once on their next return.

Checks:

- 49 tests pass.
- Headless run-throughs with no page errors:
  - the sample couple through to meeting the hatchling ("Baku": air strongest, water and air stars);
  - a reload with no second hatching;
  - a three-evening garden without a hatchling getting the opening in place of its return scene.
- The results card has a new "Hatching" line with the name, the family, the elements and when it hatched. It shows no birth details.

### Founder test, December 8, 2026: the egg and the hatching accepted

The founder started a new game on iPhone with `game-05ce56b79e` and accepted round two, answering each question:

- They saw the two stars meet on the title, and the lullaby started at their touch. "It was lovely."
- They could follow the stars down. The only issue: the egg landed in a bush, which hid it.
- It was clear what to do with the egg, and the warmings seemed to build. The opening was partly hidden by the same bush. They asked whether the egg always lands in the same place and suggested in front of the cottage.
- The hop, the name in stars and the card landed the meeting, and the name suited the hatchling.
- Nothing felt off: length, tapping, stutter and heat were all fine.

## Published, December 8, 2026: the egg lands before the cottage steps

Build `game-96ac6ace48`, `dist/index.html` SHA-256 `4c2ed661acbab968b7f23b588385c2fba9510c14f5758f6865b14294668135f2`, is private page version `1796749668-8894`. The SHA-256 was confirmed with list_files.

Yes, the egg landed in the same place every time: beside the path, against the same bush. It now lands on the path 0.55 m in front of the cottage steps, where bushes and flowers never grow. For the opening the player stands 2.6 m down the path and turns to face it, with the camera down the open path and the lit door behind the egg.

A new test checks that the spot is on the path and clear of trees. 50 tests pass. A headless run-through had the egg, the lotus and the meeting all in clear view, with no page errors.

## Published, December 8, 2026: Mrs. Birdsong's chart question

Build `game-86003567f2`, `dist/index.html` SHA-256 `ec709fba1e99c5f0c0f5c1c1eb26f656a8275c5c3fa6e41e28e1aeb2039e9c81` (12.85 MB), is private page version `1796751337-1f3e`. The SHA-256 was confirmed with list_files. An earlier publish the same minute, `1796751321-6d73`, still had round two's results-card questions and was replaced at once.

- "What did you notice about our charts?" is the first choice when you talk to Mrs. Birdsong in a garden with charts, except while she's at the telescope (D-022).
- She gives one real contact in her own words. **Show me** opens Our chart at that contact.
- She works through the eight strongest contacts across evenings, certain ones first.

Checks:

- 53 tests pass.
- Headless run with the sample couple:
  - the question was on offer;
  - she answered "Wren's Mercury sits straight across the sky from Rowan's Venus, almost exactly…";
  - Show me opened the wheel on Mercury opposition Venus, 0°03′ from exact;
  - no page errors.
- The results card's hill line now counts the chart questions and names the last contact by planets and aspect only, never names or degrees.

### Founder test, December 8, 2026: the chart question accepted

The founder played `game-86003567f2` on iPhone and accepted it, answering each question:

- The question was easy to find.
- What she noticed matched their real charts, and Show me opened the wheel on the same two planets.
- Asked several times, each answer sounded like her, and none read as a verdict on the two of them.
- Nothing felt off.


## Published, December 8, 2026: the orchard

Build `game-72e61ca1b3`, `dist/index.html` SHA-256 `8e523c437e9e65e2ee5a5ea38c9ae4593c62369ef304c8090876c2182398fada` (12.86 MB), is private page version `1796753621-ece3`. The SHA-256 was confirmed with list_files. An earlier publish two minutes before, `1796753470-9748` (build `game-fe26c1286e`), had the orchard without its sounds and was replaced.

- The orchard on the path home is rebuilt as the design describes and dresses for the real season (D-023). In December it is winter: bare branches, frost and stored apples under the basket's roof.
- Shake a tree; take an apple from the basket (or, in autumn, one a shaken tree drops); give it to your hatchling.
- The results card has an orchard line: the season, this evening's shakes and apples shared, and the running totals.

Checks:

- 57 tests pass.
- Headless run-throughs in spring, autumn and winter (and a layout look in all four seasons) had the shake, the falls, the apple in the hand, the gift eaten and no page errors. The autumn run had an apple fall, bounce and get sniffed, and confirmed the rustle and thump sounds play.
- The opening, the chart question and the return evenings were run again with no change.

### Founder test, December 8, 2026: the orchard, first look

The founder played `game-72e61ca1b3` on iPhone:

- The orchard read as an orchard in winter: bare branches touched with frost, stored apples under the basket's roof.
- **Shaking a tree showed nothing.** Standing at the trunk to shake it faded the tree away (D-017), so the shake couldn't be seen.
- **The apple didn't sit in the hand properly**, but giving it was "an adorable gesture" and the hatchling ate it.
- The fourth question (anything off) wasn't answered.

## Published, December 8, 2026: the orchard, the shake in view and the apple held out

Build `game-e7d084ddfe`, `dist/index.html` SHA-256 `c2e8e065cc08be5add56f3b9645311e05c6417d57b2f97f35b3e182437f75552` (12.86 MB), is private page version `1796756051-45ec`. The SHA-256 was confirmed with list_files.

- **The shake.** Shaking a tree now brings the camera up the row from the avenue's mouth for about three seconds, with you and the tree side by side. The shaken tree stays solid, and any tree hiding it steps aside. Trees now hang from a pivot at the foot of the trunk, so the shaken tree rocks and settles. Walking off ends the shot at once.
- **The apple.** The doll has no carrying clip, so his right arm is turned after each animation frame into a held-out pose, solved from the skeleton by two-bone IK. The apple rests on top of his hand in front of him. Cupping it in both hands was tried first: his short arms can't reach clear of the thick sweater, and the apple vanished into it.

Checks:

- 58 tests pass. The new one checks that a shaken tree in either row stays solid, sways, is seen from more than 4 m back, and is let go afterwards.
- Headless shots in winter and autumn showed the shake in full view. The carried apple was photographed from the front, the side and the game camera.
- The opening, the chart question and the orchard sounds were run again, with no page errors.

### Founder test, December 8, 2026: the orchard accepted

The founder played `game-e7d084ddfe` on iPhone (375 × 571 at 2×) and accepted it, answering each question:

- Shaking a tree can now be seen: the tree rocking, the frost coming down, the hatchling sneezing. It felt like a small good moment.
- The apple looks right held out in his hand as he walks it over.
- Nothing felt off.

Results card:

- Free play: 241 s at an average of 52.5 fps, typical frame 18.0 ms, 0.3% of frames slower than 30 fps.
- 30-second test: 47.8 fps.
- Orchard: winter, 4 shakes and 1 apple shared that evening; 6 shakes, 3 apples from the basket and 2 shared in all.
- Saves: the account copy carried across the new build (save #196).
- No errors.

**Founder acceptance, December 8, 2026.** The orchard (D-023) is accepted on iPhone.

## Published, December 9, 2026: the four hatchling families

Build `game-0ed52635f2`, `dist/index.html` SHA-256 `0f0e48a19fb4ef52a3f2f9628d5d5b37a63e1c1e351d663d91ae2686f95cde5d` (14.69 MB), is private page version `1796780120-ef6c`. The SHA-256 was confirmed with list_files.

- The fox, bear and axolotl are in the game (D-024). Each garden hatches, and shows, the family its charts chose. The bunny is no longer a stand-in.
- A garden whose hatchling first came out as the stand-in gets one line, once, when the little one is awake and beside you.
- The results card's Hatchling line names the family's file and checks it. The stand-in note is gone.

Checks:

- 63 tests pass.
- Headless runs:
  - all four families close up, from the front and the side;
  - a bear through the whole hatching scene;
  - a returning garden with a bear hatched under the stand-in: doormat, wake, then the line;
  - the opening, chart question and orchard runs again.
- No page errors in any run.

### Founder test, December 9, 2026: the four families accepted

The founder played `game-0ed52635f2` on iPhone and accepted it, answering each question:

- Rimi is a bear now, and the line that notices it landed.
- It looks and moves as if it belongs in the garden.
- The page didn't seem slower to open.
- Nothing felt off.
- Founder note: in the four-family picture, the fox and bear read as nearly the same colour. The founder expects the genetics pass, which colours each hatchling from the synastry, to vary them anyway.

Results card:

- Free play: 174 s at an average of 48.5 fps, with 0.4% of frames slower than 30 fps.
- 30-second test: 48.5 fps.
- Draw calls: 96.
- Page open to title: 7.1 s, against 3.8 s on the orchard build. This is one sample, and the founder noticed no difference. Watch it on the next build.
- No errors.

**Founder acceptance, December 9, 2026.** The four hatchling families (D-024) are accepted on iPhone.


### Published December 9, 2026: the genetics pass (D-025)

Page version `1796782787-6c20`, build `game-9dcb69ad33`, `dist/index.html` 14,699,665 bytes, SHA-256 `eabdc13a9ace4870ede690cbbd2768f7132c4d0e6ca5c205e1acc79d1d8e6648` (confirmed on the host after publishing).

What's new:

- The hatchling's felt leans toward both people's element colours.
- Each Moon leaves a mark: rosy cheeks, freckles, crown spots or a gold crescent.
- The closest Mars contact shapes the tail: a curl, a sweep or a short tail.
- Petting offers Look Closer: a close view above a sheet that traces each trait to its placement, with See the connection into Our chart.
- A hatchling that hatched before this pass is noticed once in its new felt.

Checks:

- 72 tests pass.
- Headless renders of all four families with every kind of mark and tail.
- A run-through of pet, offer, Look Closer, both kinds of See the connection, and closing.
- The opening, chart question, orchard, shake and founder-case (Rimi) runs again.
- No page errors in any run.
- Limit: with the sheet open, the headless browser's screenshot lagged behind the canvas. Reading the canvas directly showed the hatchling framed above the sheet. The founder's phone is the real check.

Questions for the founder:

1. Open your garden and walk up to your hatchling. Has its felt taken on a little of each of your colours, and did the line about it land?
2. Pet it, then tap Look closer. Can you see all of it above the sheet, and do the lines about its felt, markings and tail ring true to your charts?
3. Tap a See the connection. Does Our chart open on the right Moon or contact?
4. Anything that felt off: hard to tap, too slow, a stutter, a warm phone?

### Founder test, December 9, 2026: the genetics pass accepted

The founder played page version `1796782787-6c20` on iPhone and accepted it, answering each question:

- Rimi's felt took on a little of each of their colours, and the line about it landed.
- After petting, Look Closer showed all of Rimi above the sheet. The lines about its felt, markings and tail ring true to their charts.
- See the connection opened Our chart on the right Moon or contact.
- Nothing felt off.

This also settles the headless limitation noted at publish: on the phone, the hatchling shows above the open sheet.

**Founder acceptance, December 9, 2026.** The genetics pass (D-025) is accepted on iPhone.

### Published December 9, 2026: Venus ornaments, the favourite spot and the saved profile (D-030)

Page version `1796790776-488f`, build `game-a7ae0a36bf`, `index.html` SHA-256 `1458b991e82442485df714735a959602481a45dd7a67169c94aa76614fdb73ef`, 14,703,615 bytes, confirmed on the page after publishing.

- Each person's Venus embroiders an ornament on their side: inside the left and right ears, or on an axolotl's frills. Each is in that person's colour, shaped by the Venus's element (fire teardrop, earth sprig, air scallops, water waves), and moves with the ear.
- The strongest contact gives the hatchling a favourite spot. Stand still near it and the little one trots over and settles there; the first time each evening a line says so.
- Look Closer has a line for each ornament and for the spot, each with See the connection.
- The hatchling's look is saved as a versioned profile the night it hatches, so it never changes and appears the same on another device. Older hatchlings get theirs on the next visit.
- The hatchling stands on the jetty's planks instead of sinking into them.

Checks:

- 77 tests pass.
- Headless renders of both ornaments on all four families, and of the hatchling settled at the end of the jetty.
- A run-through of Look Closer with both Venus links and the spot's link.
- The opening, chart question, orchard, shake and founder-case (Rimi) runs again.
- No page errors in any run.

Questions for the founder:

1. Walk up to your hatchling and look at its ears (or an axolotl's frills). Is there a little embroidered ornament on each side, each in one of your colours, and can you make out its shape?
2. Pet it and tap Look closer. Do the new lines about its ears and its favourite spot ring true, and does See the connection open the right Venus or contact?
3. Walk to the favourite spot Look closer names and stand still nearby for a little while. Does your hatchling trot over and settle there, and does it feel like its own place?
4. Anything that felt off: hard to tap, too slow, a stutter, a warm phone?

### Founder test, December 9, 2026: Venus ornaments, favourite spot and saved profile accepted

The founder played page version `1796790776-488f` on iPhone and accepted it, answering each question:

- Each side shows a small embroidered ornament in one of their colours, and its shape is readable.
- The new Look Closer lines about the ears and the favourite spot ring true, and See the connection opened the right Venus or contact.
- At the favourite spot Look Closer named, the hatchling trotted over and settled there, and it felt like its own place.
- Nothing felt off.

**Founder acceptance, December 9, 2026.** D-030 is accepted on iPhone.

Founder note for the next round: Look Closer should be a viewer rather than a live-game moment, like a character creator or a creature index. The hatchling should sit on its own stage where you can zoom in and turn it to see every side, beside a field-notebook page. Astral Bloom's Look Closer is the reference. Its one fault was showing the axolotl line's growth silhouettes for every species; each family's silhouettes should be its own.

### Published December 9, 2026: Look Closer becomes a stage (D-031)

Page version `1796792406-eb2d`, build `game-fcd9df1bc1`, `index.html` SHA-256 `c9eca519eff7b622510a49ecd6540dfc62c62a36d4c950ff697a30596f19e6ee`, 14,712,143 bytes, confirmed on the page after publishing.

- Look Closer pauses the evening and shows the hatchling on a felt rug in a pool of light. Drag to turn it, pinch or use Face, Full and Back to zoom, and tap for a wiggle.
- Field notes beside it: every trait with See the connection, what it's doing right now, its family's own Hatchling, Budling and Bloom silhouettes, and name and pronouns.
- Press and hold on the hatchling opens it too.

Checks:

- 80 tests pass.
- Headless renders of all four families on the stage, in portrait and landscape.
- A run-through of pause, See the connection, rename, reset, Escape and close.
- The browser regressions pass, with no page errors.

Questions for the founder:

1. Pet your hatchling and tap Look closer (or press and hold on it). Does it feel like the stage you wanted: the little one on its rug, the evening paused behind it, its field notes beside it?
2. Drag to turn it all the way round, then try Face, Full and Back, and a pinch. Does it turn and zoom the way you expect, and does anything look wrong from any side?
3. Under Growing up, do the Budling and Bloom outlines look like your family's own line? Try a See the connection and the Name and pronouns box too.
4. Anything that felt off: hard to tap, too slow, a stutter, a warm phone?

### Founder test, December 9, 2026: Look Closer as a stage accepted

The founder played page version `1796792406-eb2d` on iPhone and accepted it, answering each question:

- It feels like the stage they wanted: the little one on its rug, the evening paused behind it, its field notes beside it.
- It turns and zooms the way they wanted, and nothing looks wrong from any side.
- The Budling and Bloom outlines look like their family's own line, and See the connection and the Name and pronouns box work.
- Nothing felt off.

**Founder acceptance, December 9, 2026.** D-031 is accepted on iPhone.

### Published December 9, 2026: quirks, their encounters and the Bond Book (D-032)

Page version `1796794908-a248`, build `game-23b61ed9e7`, `index.html` SHA-256 `452e1bf65aa0de2f95e86aca65d7c8b63e30ab73b78f8115ec1c1ffaa63f9d25`, 14,722,930 bytes, confirmed on the page after publishing.

- Three quirks per hatchling, from the pair's squares and oppositions. A pair without enough of them gets labelled stand-ins.
- Ten habits, each found through a small encounter. The little one does the thing, you respond with the action button or a tap, and the Bond Book gains a page. Two pages an evening at most.
- The Bond Book button sits at the top of the screen: one scrapbook page per quirk, with a drawing, the real contact and See the connection. Look Closer lists the quirks understood so far.

Checks:

- 90 tests pass, ten of them new.
- All ten habits rendered in the browser, from first caption to saved page, then the Bond Book and See the connection.
- The browser regressions (opening, chart, orchard, shake, Rimi, Look Closer) pass, with no page errors.

Questions for the founder:

1. Spend an evening with your hatchling and stop now and then: on the path, by the pond, on the hilltop, in the orchard, on the bench at dusk, and after a cuddle. When it starts one of its habits, can you tell what it's doing, and does responding feel like a small warm moment rather than a chore?
2. Open the Bond Book from the top of the screen or from the card. Does it feel like a scrapbook of getting to know it? Does the line about where each quirk came from ring true for the two of you? Try See the connection.
3. You can find two pages an evening, so the third waits for another evening (go in for the night and come back). Does that pace feel right, too slow or too fast?
4. Anything that felt off: a habit you couldn't see, a button hard to tap, a stutter, a warm phone?

### Founder test, December 9, 2026: quirks and the Bond Book, with two changes asked for

The founder played page version `1796794908-a248` on iPhone and answered:

- When the hatchling does one of its habits, it doesn't seem to do anything physically; the habit shows only in the caption. Responding feels like a warm moment.
- The Bond Book feels like a scrapbook of getting to know it, the lines about where each quirk came from ring true, and See the connection works.
- Two pages an evening is too fast. If the Bond Book leads to the next growth phase, players should spend a good deal of time with the little one between phases. The Bond Book, like everything else, may need more pages as the world grows (more residents, more astrology), possibly in a later pass.
- Nothing else felt off.

**Founder acceptance, December 9, 2026.** The Bond Book's pages, their wording and See the connection are accepted. The habits' visibility and the pace are revised in D-032's revision below.

### Published December 9, 2026: habits you can see, and a slower Bond Book (D-032, revised)

Page version `1796797300-42ef`, build `game-ee9a45a1a4`, `index.html` SHA-256 `ca29305dce8418e16a9cd6d1d8bd0b5ff314dc16c5f182d6eeecbdb47f67b4ba`, 14,724,424 bytes, confirmed on the page after publishing.

- Body language for the hatchling, used by every habit: it leans forward or back, tilts to one side, holds its ears up or flat and stands taller. The hops and circles are bigger.
- One page an evening, never on the evening it hatches, from two and a half minutes into an evening. The first page needs 10 minutes together and each later page 20 minutes more.
- For testing, the Garden menu's "Show me a habit now" lets the next habit show at once and says where to find it.

Checks:

- 90 tests pass. The every-habit test now also requires each habit to hold a posture and all but the two still ones to keep moving, and the pace has its own test.
- Browser renders of the quieter habits with their postures.
- The opening, Rimi, Look Closer and orchard regressions pass, with no page errors.

Questions for the founder:

1. Open the Garden menu and tap "Show me a habit now". It tells you where to go; go there and wait a moment. Can you see the little one doing its habit now, in its body (leaning, digging, preening, staring, stretching up), without needing the caption? Try it a few times to see different habits.
2. Without the shortcut, a page now takes its time: one an evening at most, never on the evening it hatches, a couple of minutes into an evening, and only after about ten minutes together for the first page and twenty more for each after that. That's close to an hour over at least four evenings before all three pages are found. Does that feel like the right amount of time with it before it grows, or should it be longer still?
3. Anything that felt off: a habit you still couldn't see, a button hard to tap, a stutter, a warm phone?

### Founder test, December 9, 2026: habits you can see, and the slower pace, accepted

The founder played page version `1796797300-42ef` on iPhone. The habits now show in the little one's body, the pace is right, and nothing felt off. **D-032 is accepted as revised.** They added two notes, which became D-033: the tap card could only be closed by choosing Look closer, and the buttons along the top would soon crowd the screen, as they once did in Astral Bloom, whose bottom toolbar solved it. They'd also like more choices on the tap card, such as Admire, and later a "Go to bed" late at night, when the little one goes into the cottage and curls up on a mat in your bedroom.

### Published December 9, 2026: Admire, a tap card you can dismiss, and the pocket toolbar (D-033)

Page version `1796799016-063a`, build `game-f9dc44aecf`, `index.html` SHA-256 `bd9f608965c1dbecf31588237100fd85461184540cec4d917cfadb5f612252dd`, 14,728,498 bytes, confirmed on the page after publishing.

- Tapping the little one offers Look closer and Admire. A tap anywhere else closes the card.
- Admire: the camera comes round in front of it, it sits up, turns slowly all the way round and looks back, beaming. A line notices its coat, markings or ornaments. There are five lines, given in turn.
- One toolbar along the bottom, adapted from Astral Bloom's pocket toolbar: Our chart, Bond book (count as a badge), Journal, Go inside. The joystick, action buttons and captions sit above it.

Checks:

- 93 tests pass. The three new ones cover Admire's posture, its five different lines (frills, not ears, for an axolotl) and its return to following, Admire being refused in the middle of a habit, and Go inside walking you to the door and ending the evening.
- In the browser at 375×667, 390×844 and 667×375: the toolbar, joystick, action buttons, captions and tap card measured with no overlaps. An outside tap closes the card. Admire was rendered through its turn in portrait and landscape, and the camera returns afterwards.
- The opening, chart question, orchard, tree shake, Rimi and Look Closer regressions pass, with no page errors.

Questions for the founder:

1. Tap the little one, then tap anywhere else on the screen. Does the card go away the way you'd expect? Tap it again and choose Admire. Do you see it sit up, turn all the way round for you and look back pleased, and does the line underneath notice something that's really true of it (its ears or frills, its coat, its markings, the little ornament it wears)? Try it four or five times.
2. The books and the door now live in one bar along the bottom: Our chart, Bond book (with its count), Journal and Go inside. Is everything easy to find and easy to tap with your thumb, and does it stay out of the way of the joystick and the buttons above it?
3. Anything that felt off: a button that's hard to reach, the camera swinging somewhere odd, a stutter, a warm phone?

### Founder test, December 9, 2026: Admire, the tap card and the pocket toolbar accepted

The founder played page version `1796799016-063a` on iPhone. A tap anywhere else closes the card. Admire shows the little one sitting up, turning all the way round and looking back pleased, and its lines notice things that are really true of it. The bottom bar is easy to find and to tap with a thumb, and it stays clear of the joystick and the buttons above it. Nothing felt off. **D-033 is accepted.**

## The private Cloudflare deployment (D-034)

Live at `https://where-stars-hatch.neptune-archives.workers.dev`, behind a private-link gate. The address alone gives a 404, and the founder has the link with its key. Built from source revision `game-38d093a10b` (hosted page `index.html` SHA-256 begins `6cb282d829287c65`, matching the live page). Cloudflare version `9baef2f0-0852-4d95-abdf-550456de16cc`.

- Build: `node build.mjs --host` writes `dist-host/`: the page, the code and the packed assets as separate, content-named files.
- Deploy: `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npx wrangler@4.172.1 deploy` from `game/`, with the founder's approval. `wrangler.jsonc` serves `dist-host/` through `worker/gate.js`. Version addresses are off.
- **Deploying from GitHub (D-037), the usual way from now on.** Push to any branch, and `.github/workflows/deploy.yml` tests, builds `dist-host/` and runs `wrangler deploy` on GitHub, where the upload works normally. It needs the repository secret `CLOUDFLARE_API_TOKEN` (GitHub: Settings, Secrets and variables, Actions); without it the run changes nothing. It deploys only a push whose history includes the live build, kept in the tag `deployed`, so an older or parallel branch can't replace newer work: merge the live commit in first. It runs only when the game or its models change, one deploy at a time, then checks the address still answers 404 without the key. A session needn't deploy by hand: push, then check the run under the repository's Actions tab.
- **Deploying from a cloud session (December 9), when GitHub can't be used.** The session's proxy puts the Cloudflare token on every request to Cloudflare's API, including the one where wrangler sends its short-lived ticket for uploading new files. Cloudflare refuses that upload (401), and a plain deploy stops before anything changes. Until that is fixed, `node deploy-bundle.mjs index.html game.<hash>.js a/<new asset>` writes `dist-deploy/`. The files Cloudflare already holds stay static assets, and the new ones travel inside the Worker, wrapped round the unchanged gate. Deploy it with the same command plus `--config dist-deploy/wrangler.jsonc`. The Worker is capped at 3 MB compressed. Wrangler keeps `GATE_KEY` on every deploy. Afterwards, check the secrets list, the live version, 404 without the key, and the deployed Worker's modules against `dist-host/`.
- **Playtester links (D-059).** On a phone that's already let in, open `https://where-stars-hatch.neptune-archives.workers.dev/invite` and copy the link it shows. It lets a playtester in without the founder's key. To shut every playtester out, raise `GUEST_ROUND` in `worker/gate.js` and deploy; the founder's link keeps working.
- The link's key is the Worker secret `GATE_KEY`. To change it, run `npx wrangler@4.172.1 secret put GATE_KEY` with a new random value of 32 bytes or more, then give the founder the new link. The old link and every old cookie stop working.
- The garden lives only in the browser's storage there. There is no account copy.
- Checks on December 9: locally through `wrangler dev`, then against the live address. Without the key, every path returns 404; a wrong key or a forged cookie also returns 404. The key sets the cookie and redirects to a clean address. The page, code and models then load: the title is ready in about a second, place search works, the doll and hatchling match their recorded SHA-256, Save a copy downloads a file, and the garden survives a reload. No page errors.

Questions for the founder:

1. Open your private link on your iPhone. Does the game open, and does it feel as quick to start as the old test page, or quicker? Start a fresh garden and play a little: does everything behave as before?
2. Close Safari, then come back to the same address later (from your history or a bookmark). Does it open straight into your garden, without asking for anything?
3. Anything that felt off: a slow load, a missing picture or sound, a stutter, a warm phone?

### Founder test, December 9, 2026: the Cloudflare deployment accepted

The founder opened the private link on iPhone: "Looks good from the link!" **D-034 is accepted.** From now on, each round is deployed to Cloudflare, and the founder tests it through the same link.

## Published, December 9, 2026: growing up to Budling (D-036)

Build `game-bfbf44d99c` is live on the private Cloudflare deployment as version `53f7fc1e-18da-4954-b8fb-fb7ff2be4db1`. Its hosted page, `dist-host/index.html`, has SHA-256 `a263d9a742a573bfcbed1af97c6eac96b7d96189d92f1cc8343b72fb1a722d39`. It was deployed with `deploy-bundle.mjs`, embedding the page, the code and the fox budling. The page module inside the deployed Worker, downloaded afterwards, has the same SHA-256, and so do the code and the model.

- **Growing up.** After the last Bond Book page, the little one gets sleepy and walks you home to a cushion by the door, where you tuck it in. It wakes bigger, in the morning or on your next visit, with two wing buds in your two colours. It stands for a new pencil mark on the doorframe and gets a Bond Book portrait, and now it can carry an apple in its mouth. The founder menu's "Grow it up now" (tap twice; it's for good) makes it sleepy at once.
- **The Fox Budling** has a model of its own: the fox hatchling's head on a grown body, with a brush tail, made with Meshy (20 credits) and Blender ([pilot record](../research/budlings/fox-budling-pilot.md)). The other families grow with their hatchling drawn larger as a stand-in.
- **"See the fox budling" and "See the bunny budling"** in the founder menu show each budling made so far on Look Closer's stage, in your garden's colours, whatever family your own little one is (your own grown family's button hides). Nothing in the garden changes.
- The results card's creature line is now "Companion".

Checks:

- 108 tests pass.
- Headless runs:
  - the whole growth flow for a fox at 390×844, 375×667 and 844×390: walking home, tucking in, the morning, both buds, the doorframe, portraits and the apple;
  - the preview from a bear garden, after which the garden's save still has no fox in it;
  - the growth flow and the preview again through the gate, served locally by the same Worker with a throwaway key.
- Live: every path returns 404 without the key, and with a wrong one. `GATE_KEY` is still set, and the new version takes all traffic.
- No page errors in any run.

Questions for the founder:

1. In the Garden menu, under For the founder, tap "See the fox budling". Does it look like the fox you met at hatching, only grown, and is it still soft enough to love?
2. Its tail is a long brush with a cream point now, like the concept sheet's. Does that feel right, or too much tail?
3. When you're happy to let your own little one grow up (it's for good), tap "Grow it up now" twice, follow it home and tuck it in. When it wakes, does the morning feel like a real moment, and can you see both buds?

## Published, December 17, 2026: the hearth, the first real sound (D-058)

- When you tap "Go in for the night", a real wood fire now crackles under the goodnight card: an edited field recording (SRC-036, CC0, ceich93) that Serena chose in the Sound Conservatory. It fades in over 3 s, loops without a seam and fades when you leave the card. The Sounds switch turns it off.
- The cottage has no interior or clock yet; the fire moves inside when there is one.
- The recording is in the hosted (Cloudflare) build only. The single page leaves it out for room.

Checks:

- `test/loop.test.js`: 4 pass (padding trim, silence, overlapping starts, equal power).
- Headless Chromium, hosted build, as a returning synthetic garden: the fire is fetched only when the card opens, plays at its set level, crosses its 55 s loop point, and stops after "Stay out a little longer". No page errors. Its level was measured against the night garden music in the same browser.

Questions for the founder:

1. On your phone, go in for the night and listen for a minute. Does it feel like you've come in by the fire?
2. Is it the right loudness under the music, or should it come closer or step back?

### Founder test, December 17, 2026: the hearth accepted

Serena, after going in for the night on her phone: “It feels like sitting by the fire, the level is right.” The fire stays at gain 1.6 under the goodnight card until the cottage has an interior.

## Published, December 20, 2026: the cottage clock (D-060)

- When you tap "Go in for the night", a real small clock now ticks beside the fire under the goodnight card: an edited field recording (SRC-061, CC0, Yuval) that Serena chose in two listening rooms. It fades in with the fire, loops at exactly 58 of its own beats so the tick stays even across the loop point, and fades when you leave the card. The Sounds switch turns it off.
- It sits 8 dB under the fire, the balance of the cottage studies Serena accepted in Round 5A. Both move inside when the cottage has an interior.
- The recording is in the hosted (Cloudflare) build only.

Checks:

- `test/loop.test.js`: 5 pass, including the new fixed-length loop span.
- Headless Chromium, hosted build: fire and clock play together at gains 1.6 and 1.1, the clock crosses its 58 s loop point, and both stop when turned off. No page errors. The clock's level was set from file RMS, not measured in the browser. Its seam timing was checked offline from the decoded file.

Questions for the founder:

1. On your phone, go in for the night and listen for a minute. Does the clock sound like it's ticking on a shelf by the fire?
2. Is it the right loudness against the fire, or should it come closer or step back?

### Founder test, December 20, 2026: the clock, too loud

Serena, after going in for the night on her phone: “The clock is actually pretty loud could be softer and more ambient. It does feel like a clock by a fire tho I think.” The character is right. The level steps back about 7 dB, from gain 1.1 to 0.5, so the clock sits roughly 15 dB under the fire by file RMS. A sparse tick sounds louder than its average level suggests, which is why the RMS balance from the code-built studies came out too loud. The new level waits for her next listen.


## Published, December 20, 2026: the cottage greybox (D-061)

- The goodnight card has a new button, **Look around inside**. It takes you into a plain, true-size blockout of the round cottage: walls, floor, a loft over the back third, a curved stair up the right wall, the door and round windows. The fire and the clock play inside. Plans and measures: [the greybox record](../design/cottage-greybox.md).
- Walk with the stick, drag to turn the view, pinch to come closer. Tap the stairs, or the action button at their foot or on the landing, to climb or come down; you can also walk them. The toolbar's door button reads **Go outside** while you're in.
- Coloured see-through shapes show where each room's things will go, with labels, a second person by the fire and the largest companion in its nook. **Zones** at the top hides them.
- The wall pieces nearest the camera hide so you can see in, and the loft lifts away while you stand under it.

Checks:

- `test/cottage.test.js`: 5 pass. Measures against the brief, where you can and can't stand, tap-to-travel up to the loft and back down, walking to the fire with the stick, and the meshes and labels.
- Headless Chromium, single-page build, 390 × 844: entered from the game, climbed to the loft and back by tap-to-travel, walked to the fire with the on-screen stick, turned the view, went back outside. No page errors. Screenshots were checked for legibility; one hint card that followed the player in and two colliding labels were fixed.
- Not checked: a real phone, landscape, or the hosted build in a browser.

Questions for the founder:

1. Does the room feel like the right size for the two of you and the little one?
2. The fire sits in a low nook under the loft. Snug, or should it stand in the tall open part of the room?
3. Is the stair easy to use, both walking and tapping?

## Published, December 20, 2026: the packed doll (D-063)

- The doll is the same doll, packed smaller: its download drops from about 6.8 MB to 4.9 MB, so the game should open a little sooner. Nothing about how it looks or moves is meant to change.
- `tools/pack-model.mjs` packs any model the same way, and `test/doll.test.js` checks the walk fix for both kinds of doll. [Trial record](../research/asset-delivery/README.md).

Checks:

- `npm test`: 130 pass, including `test/doll.test.js` (3). `pack-model.mjs` reproduces the recorded packed doll byte for byte.
- The Asset Foundry's starter GLB check now accepts the empty placeholder buffer a packed model carries (regression added, 18 assertions pass), and passes both dolls.
- Headless Chromium, hosted build `game-04f7781ea6`, 390 × 844: a fresh garden opened, the doll loaded with all seven clips, the player, angler and hatchling drew, and the doll's Root stayed at z = 0 through the Walk clip. No page errors.
- Not checked: a real phone, the single-page build in a browser, or every animation played through in the game.

Questions for the founder:

1. Does the game open at least as quickly as before?
2. Does the boy look and move exactly as he did, walking, jogging, sitting and waving?

### Founder test, December 20, 2026: the packed doll accepted

Serena, on her phone: “He looks great.” D-063 is accepted for how the boy looks and moves. Load time wasn't reported and isn't a remaining obligation.

## Published, December 20, 2026: the house voice (D-064)

- About eighteen small lines now follow [Celestial Storybook English](../design/celestial-storybook-english.md): semicolons became full stops or commas, “toward” became “towards”, your hatchling's diary says “when I am happy”, and it is “a felt bear” rather than “a little felt bear”. The setting “Cozy garden decorations” is now **Lantern strings**. Nothing else changed.
- `test/voice.test.js` checks every player-facing line on each push: words kept out, exclamation marks, semicolons, British spelling, and no contractions in the hatchling's diary.

Checks:

- `npm test`: 136 pass, including the six voice checks. No browser pass, since only text changed.

## Published, December 21, 2026: the axolotl's frills trail its turns

- When the axolotl hatchling turns, its frills swing back against the turn and their tips lean further. When it stops, they spring back, overshoot a little and settle, roots first and tips last. It works both in the evening and in Look Closer (drag it round, or tap Back and Full). Reduced motion keeps the frills still. The motion comes from the Muse paddle study and Muse's rig sheet ([design/animation-references](../design/animation-references/README.md)). The settings are in `TRAIL` in `src/core/creatures.js`.
- The lowest frill on each side trails as one piece, because its end bone carries no felt.

Checks:

- `test/creatures.test.js`: 13 pass, including three new tests: the frill chains in the rig, the spring (it trails, settles roots first, ignores jumps, stays still under reduced motion), and the pose. GitHub's deploy run: 144 pass, build `game-b040dfaf91`, and the address answers 404 without the key.
- Browser: the axolotl turned to its back and front again, filmed through the game's own renderer and creature code (a test page, not a full evening). The frills trail and settle, and none clip into the face. The built page loads to the title with no errors.
- Founder test, December 21: Serena tried it on her phone and approved it ([D-070](../design/decisions.md#d-070--the-axolotls-frills-trail-its-turns-the-animation-workshops-first-pilot-step-accepted)).

## Published, December 20, 2026: the hatching and the Bond Book (D-065)

- The hatching now speaks in the Storyteller's lyrical voice: two stars let go of the sky, braiding their light, and come down as one egg, warm as a held hand. The meeting card shows the name, then “In the middle of the flower, someone new.”
- Each Bond Book page now explains its habit as an old tale about the planets, with both people's planets named and the real astrology term at the end.

Checks:

- `npm test`: 136 pass, including the rewritten page test and the voice check with no exceptions left for the hatching. Build `game-3c2c2385b2`. No browser pass of the hatching itself.

## The Test room

In the private build, Test room (on the title and beside Garden) opens a pretend garden with any animal, age, face, movement, look, season, light, Moon or evening. The choices live in `src/core/tryout.js`, the panel in `src/app/testroom.js`, and `test/tryout.test.js` checks them. The pretend garden is kept in memory only, so the garden saved on the device isn't written. Add a choice there whenever something new varies between players ([D-073](../design/decisions.md#d-073--the-test-room)). `node build.mjs --host --players` keeps the room shut.
