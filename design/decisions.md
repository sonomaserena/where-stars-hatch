# Design decision log

Short records of consequential design and product decisions: what was decided, why, and what it does not settle. Newest last. Routine, reversible choices made within approved direction are not logged here; they live in the documents they shape.

## D-001 · The round planet is fixed

**December 4, 2026. Founder decision.** The small, fully walkable spherical planet is a fixed part of the game's creative identity and a non-negotiable design requirement. The engine comparison must evaluate how well each candidate supports it. Dimensions, movement, camera, coordinates, environmental composition and technical construction are left to design and research, provided the defining experience (walking over the curve until home sinks behind the horizon, and coming back round to it) survives.

## D-002 · The Resident Character Bible is preserved in full

**December 4, 2026. Founder decision.** All three narrative volumes are canonical documents in this repository, with their prose, characterisation, dialogue, relationships, mysteries, traditions and encounter scripts preserved. The design document refers to them rather than repeating them. Provenance and checksums are in [narrative/README.md](narrative/README.md). Only internal links to the old repository were repointed to the pinned archive, so they keep working.

## D-003 · Commercial sustainability and monetization

**December 4, 2026. Founder decision.** Income for the creator is a legitimate measure of success, and commercial planning happens in preproduction. The protections (free growth; free privacy, accessibility, recovery and security; no predatory mechanics; a complete core without purchase pressure) are firm, and they are not a ban on paid content. The core experience is complete and freely accessible, and premium offerings may accompany the public release. The Observatory stays a planned premium offering with $5.99 as its provisional reference price, and additional gardens stay a planned paid offering. Research refines their shape, price and timing but does not remove them or make them free. Details are in [commercial-sustainability.md](commercial-sustainability.md).

This replaces the inherited Astral Bloom stance that the first version would be a complete free game, with paid content built only after free-game signals came in.

## D-004 · Sorting of the Astral Bloom blueprint

**December 4, 2026. Founder approved the Keep, Rethink and Leave behind classifications** in the [sorting list](../research/design-intake/astral-bloom-sorting-list.md), subject to D-001 to D-003, and delegated the remaining small ambiguities. How they were resolved:

- **Venus and visible traits.** The old ear data never matched the family shapes. Left as an open design question in the design document (section 4), rather than inherited.
- **Trait assignments.** The Moon-to-markings and Mars-to-tail mapping is kept as design. The old rules protecting existing Astral Bloom saves, names and invite links are dropped, because Where Stars Hatch has no existing players and no player data transfers.
- **The pocket toolbar and globe map.** Kept as requirements (core actions always one tap away; a live illustrated map), not as the old layouts.
- **Spotlight stage timing, production order and test methods.** Kept out of the design document. They belong to production planning and test plans.
- **Visual-fidelity roadmap and the hair and garment workstream.** Treated as research questions for Phase 3, not design content.
- **Deferred features.** Several deferred ideas (deeper decorating, shared activities, the Lantern Festival) are now also listed as premium candidates under D-003, without changing their deferred status.

## D-005 · Private hosting for the engine demonstrations

**December 4, 2026. Founder authorization.** The Babylon.js and PlayCanvas doll demonstrations may be published as private Claude-hosted pages for founder testing on iPhone, using non-sensitive test assets and data, with no real player information, birth records, credentials or unnecessary external services. This replaces the earlier public preview route, which stopped working when the repository became private. It authorizes private comparative prototypes only, not engine selection or production work.

## D-006 · Working mode while founder bandwidth is limited

**December 4, 2026. Founder direction, recorded in [AGENTS.md](../AGENTS.md).** Agents resolve routine, reversible decisions themselves, choose the strongest supported option when several are reasonable, record consequential decisions here with their reasons, and escalate only substantial irreversible changes, actual spending, security or privacy risks, public deployment, or fundamental changes to the game's identity. An escalation comes with a clear recommendation and a default.

## D-007 · A light copy of the doll for phone testing

**December 4, 2026. Founder authorization.** The first private test page took more than six minutes on the founder's iPhone and still had not finished, so the founder approved a lighter test copy of the doll. It is made by [light-doll.py](../experiments/phase-3/gate-2/planet-doll/light-doll.py) from the frozen doll, which stays unchanged. Geometry, rig, animation and materials are copied exactly. Only the texture pictures change: they become JPEG, the two 4096 px skin maps drop to 2048 px and the roughness maps to 1024 px. The file falls from 49.9 MB to 13.2 MB (SHA-256 `08640765…a1ace0`). Both engines get the same copy, so the comparison stays fair, and at phone size it looks the same as the full doll in local renders. This covers the private engine test only. Production optimization (issue #7) stays a separate, unauthorized question.

## D-008 · Founder notes from the planet doll test

**December 4, 2026. Founder direction, given after testing the planet doll on iPhone and comparing it with the earlier Astral Bloom prototype** (deployed at `astral-bloom.neptune-archives.workers.dev`; source archived at commit `f29d451` of the Astral Bloom repository).

- **Walking pace.** The earlier prototype's brisk pace is preferred. Its character covered about two body heights a second, with a lap of about 22 s on a planet of radius 12 (prototype code: speed 3.4 units/s). The test doll's walk is too slow even when sped up. This is recorded in the design document, section 3. It needs a jog or run cycle authored for the character.
- **Art style.** The earlier prototype's style is preferred, with room to improve, and the test doll's quality is judged fantastic. Both are inputs to the later art-direction stage (section 10).
- **Hatchlings.** The creatures developed for the earlier prototype's hatchling phase are favoured references for the four families (section 4).
- **The cottage.** The outside stays. The inside is rethought: the ring of wedge-shaped rooms echoing a synastry wheel did not feel like a real home. The twelve houses now live in the corners and furniture of ordinary rooms (section 9).

None of this authorizes reusing the prototype's code or assets. It sets direction for new work. (For the hatchling creatures, this is superseded by D-016: they come in.)

## D-009 · Soothing ambient music and gentle sound

**December 4, 2026. Founder direction, given after the third planet doll test.** The game needs music and small sound effects, as the earlier prototype had. The music stays ambient and should be soothing enough to calm an anxious or restless mind and make a player want to settle in. The prototype's browser-generated music and sounds are the liked reference. They are the project's own work, so there is no third-party rights question, but keeping them or writing new music is left to the audio stage, under the working principles in the design document, section 10. Sound stays optional: every clue and conversation remains readable with it off (section 2).

## D-010 · Project files live in the repository

**December 4, 2026. Founder direction.** The repository is private, and it is where the project's files belong. Meshy-derived meshes, Blender masters and game files are committed to it, starting with the doll in [assets/doll](../assets/doll/README.md). They had been kept out of Git and stored only in temporary session workspaces, which meant every new session either lost them or had to rebuild them. Files over GitHub's 100 MB limit will need their own plan when one appears. Masters are still never overwritten.

## D-011 · PlayCanvas for the next prototype stage

**December 5, 2026. Founder decision, after the engine comparison ([closeout](../research/phase-3/04-engine-comparison/closeout.md)).** PlayCanvas is the engine for the next prototype stage, and Babylon.js is kept as the fallback. Across four rounds on the founder's iPhone, PlayCanvas gave the steadier frames every time, including with three dolls on the Busy planet. Babylon.js prepared the doll faster every time. The founder liked both and disliked nothing in either. The doll's weight mattered more than the engine, and the slimmer doll is now the test doll. Godot Web passed basic screening but was not part of this pair and is not being pursued further unless PlayCanvas runs into a blocker. This decision chooses the engine for prototyping. It does not by itself authorize production implementation, spending, deployment or a final art direction; each of those still needs its own go-ahead. The same day the founder approved merging the engine-comparison branch into `main`.

## D-012 · The doll is the test character; the next stage builds

**December 5, 2026. Founder direction.** The dressed doll from P3-03H, used in every engine test, is the shared representative character; its half-weight copy is the test doll from now on. The next stage builds the first PlayCanvas prototype slice directly: a one-page plan written alongside the work, not a separate approval round, and the founder tests the result on their iPhone. Production release, spending and public deployment still need their own go-ahead. Records stay lean: no write-up longer than it needs to be.

## D-013 · Start building the game

**December 5, 2026. Founder direction.** Feasibility is closed and development starts now: build the foundational playable slice in PlayCanvas, one small complete loop of the game, made to keep and grow. The roadmap's separate architecture and standards steps fold into the build; decide them as the work needs and record only what matters. No more experiment rounds unless a real blocker calls for one. The game stays private; release to players, spending and public deployment each still need the founder's go.

## D-014 · PlayCanvas as the production engine, browser first

**December 5, 2026. Founder decision.** PlayCanvas is the production engine, not only the prototype engine. The game targets the browser first, tested on the founder's iPhone through the private page, and an App Store app is the later route, by packaging the browser game as a complete, offline-capable app. Apple's acceptance is not guaranteed. Native engines (Godot, Unity) were never ruled out on merit: they need Mac and Apple build infrastructure this project doesn't have, and the web loop already works.

Two rules apply from the first build, so the Astral Bloom mistake of being locked into one engine can't repeat:

- **Engine-independent core.** Game logic and content (residents, schedules, dialogue, astrology, progression, saves) live in plain code and data with no PlayCanvas imports. PlayCanvas only draws, animates and plays sound, behind a thin layer. Changing engines would mean rewriting that layer, not the game.
- **Robust saves from day one.** Versioned saves, written safely so a failed write can't corrupt the last good one, with export and import so a player can keep a copy. iPhone browsers can clear data from sites that haven't been used in a while; saves must survive that through export and, later, the packaged app.

## D-015 · The first slice is the first evening at the dock

**December 5, 2026.** The first playable loop is one evening: walk from the cottage over the rise to the pond, where the Angler makes room on the bench and your hatchling hops up beside them, hear the frog start at dusk, look and add him to the field journal, sit, and walk home in the dark. It was chosen because it holds what a player should love about the game in a couple of minutes: a resident who notices you, a small life you find by paying attention, and a place worth coming back to. The code lives in [game/](../game/README.md): the core (world, rules, content, saves) is plain JavaScript with no PlayCanvas, and one renderer file draws it, as D-014 requires. Saves use a versioned, checksummed envelope written to two alternating slots with a head pointer, with export and import. The Angler, the hatchling and the frog are stand-ins until their own art exists. **Accepted December 8, 2026:** the founder played it on their iPhone and confirmed it works, and answered yes to all three feel questions, including that they would walk back tomorrow ([evidence](../game/README.md#founder-test-december-8-2026-accepted)). **Second evening accepted December 8, 2026:** the return scenes and the Angler's later evenings, confirmed on the founder's iPhone ([evidence](../game/README.md#founder-test-december-8-2026-second-evening-accepted)).

## D-016 · The Astral Bloom chart engine, creatures and field notes come in

**December 8, 2026. Founder direction.** Three things from the earlier Astral Bloom prototype come into this game instead of being remade from scratch: its chart engine, the hatchling creatures, and the Field notes page you get when you tap the creature and zoom in. This is an exception to the default of not inheriting old code and assets. Where they are, at archive commit [`f29d451`](https://github.com/sonomaserena/astral-bloom/tree/f29d4518f5477c657517b55b853785903fb47620/prototype): the engine is `prototype/hatch/chart.js` (real planetary positions with astronomy-engine 2.1.19, MIT licensed, whole-sign houses and synastry); the creatures are the sculpted versions, not the earlier round ones built in code: `prototype/world/models/hatchling-{fox,bear,bunny,axolotl}.glb`, the Meshy-sculpted models the founder approved and accepted on iPhone on November 28, 2026 (SHA-256 fox `9dfa2054…`, bear `d8904835…`, bunny `808dada7…`, axolotl `806e15ff…`, matching the Astral Bloom workshop registry); the page is `renderSpotNotes` in `prototype/world/world.js`. They come over when the work needs them, checked rather than copied blind: provenance and generation terms for each model from the Astral Bloom workshop registry, the engine reshaped into the plain-code core and tested against known charts (D-014), and the page rewritten as the hatchling's Look Closer page (design section 9). Until then nothing has been copied. **Added December 8, 2026:** the Astral Bloom egg and hatching scene (CH-13, built in code from the approved eight-band, eight-petal spec, founder-accepted on iPhone on November 28, 2026; `prototype/world/world.js` at `f29d451`) comes over too, as the starting point for the game's opening, to be made more fun (design section 4).

## D-017 · Trees step aside

**December 8, 2026. Founder direction, from the sculpted-bunny playtest.** Trees should get out of your way the way they did in Astral Bloom, instead of stopping you. You now walk straight through every tree. A tree you walk into, one that brushes the camera, or one standing between the camera and you or your hatchling, stipples away in about a third of a second and comes back once it's clear. The idea comes from Astral Bloom's canopy fade (`prototype/world/world.js` at `f29d451`, `updateCanopyOcclusion`). It differs in two ways. First, the whole tree goes, trunk included, because there is no longer a trunk to bump into. Second, nothing is left behind: a faint ghost was tried first, and the stipple of a tree close to the camera lay over the whole view like a grey veil. Each tree is its own mesh sharing one dithered material, so it stays opaque and depth-sorted, with no see-through sorting errors. The rules for when a tree fades are in `game/src/core/foliage.js`, outside the engine (D-014). Trees still keep bushes and flowers from growing under them, so the planet's layout is unchanged. Buildings, the bench, the lantern and the telescope stay solid.

**Founder test, December 8, 2026: accepted.** On iPhone the trees got out of the way as Astral Bloom's did and "kind of melted"; nothing hid the player or the bunny, and nothing felt off.

## D-018 · The garden is kept with the player's account

**December 8, 2026.** Saves now survive a new build. The tree playtest opened a new garden on a phone that had played earlier evenings, and the likeliest cause is that the private host gives each published version of the page its own storage. The garden is therefore mirrored to a private per-player document in the host's store, which survives republishing. Only that player can read it; the page's owner can't. On opening, the page plays whichever copy is newer by save number, and later saves carry on from it. Device storage stays as the local copy, export and import stay as the player's own backup, and a page with no account copy works exactly as before. It was checked headless across three openings with fresh page storage and a simulated account store. It has not yet been checked on the real host across a new build; the next build after this one will show it, and the results card now reports the account copy. The founder's garden from earlier builds can't be carried in, because it lives in the old version's storage. This build starts once more from a new garden.

**Privacy rule, recommended to the founder.** This is only about where a copy of the birth data is kept, not about whether players give it. Entering both births is how every new game begins (design sections 4, 6 and 12). No birth data exists yet. When charts arrive, birth data stays on the device by default: the save names it as local-only (`LOCAL_ONLY` in `game/src/core/save.js`), it is stripped before mirroring, and the device's copy is kept when the account copy wins. Putting it in the account copy needs the player's informed opt-in, offered when they enter their birth details, with an explanation of where it goes and who can read it. The recommendation is to keep this default and add the opt-in with the chart work. Unless the founder says otherwise, that is what happens. **Founder decision, December 8, 2026:** adopted. The opt-in is built together with birth entry, so a player who agreed never has to re-enter births on a new build or phone.

**Confirmed across a new build, December 8, 2026.** The founder opened the cottage-step build (`game-f4724c2efd`, a new published version) on iPhone, and the three evenings from the hill build came back. The account copy carries the garden across builds as intended.

## D-019 · The stargazing hill and Mrs. Birdsong

**December 8, 2026.** The evening now runs from the dock up to the hill, where Mrs. Birdsong keeps her telescope (design 3 and 7, Volume I). Her logic is in `game/src/core/hill.js`, outside the engine.

- **Her evening.** Before dusk she sits in her chair with tonight's quiet occupation. Odd evenings she knits and turns the cuff over to admire it. Even evenings she reads a mystery aloud and does the dog's part in a growl. At dusk she gets up and sets the telescope, and while she's at it she is distracted. A tap gets "A moment. It's just coming clear." and no questions. Once it's clear she offers a look, then goes back to her chair.
- **Her talk.** Her lines are canon from Volume I, with one ambient line or gesture per activity as you come near, and ordinary talk on a tap in every state. Two new lines follow her voice rules: the grandson's name, and a setup for the left-sleeve theory. Her ordinary pool is eight everyday lines to two guidance lines (true sky tips), and the telescope invitation is a third guidance beat. Her Conversational Curiosity follows section E: the cuff question after seeing the cuff, the dog's voice and who did it first, and letting a story finish. One opening per evening, two at most in a quiet break, none at the telescope, and dismissing doesn't reroll.
- **Mr. Birdsong.** He shows only through objects: a second cup, enormous slippers and a half-done crossword, none of them labelled or tappable. **Where is Mr. Birdsong?** turns up on about a third of quiet encounters, before any introduction. It gets one line from the fifteen, never one of the last six used, and records nothing. A test checks that no other pool mentions him.
- **The telescope shows the real sky.** It shows tonight's Moon when it is really up in the evening, at its real age. Otherwise it shows a target really well placed on that month's evenings: the Pleiades from October to March, Mizar and Alcor in April and May, Albireo in summer. Northern hemisphere is the default until the player's is known. On December 8, 2026 the Moon is new, so she shows the Seven Sisters. Her chart question waits for the chart engine (D-016) and is left out rather than faked.
- **The lure.** Once the frog is found and dusk has come, the hill lamp lights. A warm glow rises in the haze above the hill, tall enough to clear the planet's curve from the path past the pond. A one-time hint names it, and the hatchling hops a little way along the path and looks back for you. On a 7 m planet nothing on the hill can be seen from the bench itself, so the hatchling carries the first step.
- **Small things.** If you stand about near her knitting, the hatchling goes to look, and she tilts it so the little one can see (Volume I, F). Residents out of sight are switched off, which brought draw calls from 82 to 62. Her hat follows the real season. In December it is the slate-blue pompom.
- **Stand-ins.** She is the test doll again, recoloured, with round brass glasses, two honey-silver buns, the season's hat, needles or a book, and the doll's own clips. Her raised finger, the cup and the look over her glasses are carried by captions until she has her own model and gestures. Her chairs, table and telescope are simple built shapes for the art pass to remake.

**Founder acceptance, December 8, 2026.** The founder played the hill build on iPhone and accepted it: the lamp drew them up the hill, Mrs. Birdsong felt like someone in the middle of her own evening, every line landed, and the telescope was "nice and interactive". Her body is a stand-in (the player's doll, retinted) until she has her own model.

## D-020 · The front door: two births and the chart

**December 8, 2026.** The founder's direction is that the game is reached through the births: title, then both people's births, then the hatching. Round one builds the births and the chart. The egg and the hatching follow in round two, then the orchard.

- **Chart engine.** Rebuilt from the Astral Bloom engine (D-016) as plain code in `game/src/core/chart.js`.
  - Inputs and outputs:
    - Apparent positions on the true ecliptic of date (tropical), from astronomy-engine 2.1.19 (MIT).
    - The Ascendant and Midheaven, from apparent sidereal time and the true obliquity.
    - Whole-sign houses.
  - Accuracy, against JPL DE440s through Skyfield on eight synthetic births from 1958 to 2010: within 18″ for every planet and 0.4″ for the angles. The reference instants are UT1, because birth clocks before 1972 kept civil time.
  - A saved chart carries its engine version, `chart-1`, and is never silently recalculated.
- **Unknown times.**
  - The chart is cast for local noon, with no angles or houses.
  - Planets that change sign that day are marked.
  - Aspects to the Moon are marked as depending on the time.
- **Time zones.**
  - The birthplace's IANA zone history, as shipped on the device, turns local clock time into an instant.
  - A time that happened twice asks which it was.
  - A time that never happened offers what a running clock would have shown.
- **Birthplaces.**
  - All 237,731 GeoNames populated places (cities500, CC BY 4.0, credited in the form) are built into a 5.3 MB list, 2.1 MB gzipped, that travels inside the page.
  - The list is searched on the phone, so nothing typed is sent anywhere. Other spellings are included for places of 100,000 or more people.
  - Coordinates are rounded to 0.01°, which moves the angles by under a minute of arc.
  - This was chosen over an online lookup for privacy, and over the per-prefix files Astral Bloom fetched because the private host can't serve separate files to iPhones.
- **Synastry.** Aspects with orbs: conjunction and opposition 7°, square and trine 6°, sextile 4°, plus 1° when the Sun or Moon is involved and minus 2° for an angle. Pairs of outer planets and pairs of angles are left out.
- **Privacy and records.**
  - Births and charts stay on the device unless the player ticks "Also keep our births with my account" (D-018). Unticking removes them from the account copy at the next save.
  - The form asks the player to check with the other person before using their details.
  - The results card never shows birth details.
- **Page loading.** The game's code now comes first in the page and starts at once. The doll, bunny and place list follow, and each is waited for when needed. The page grew from 10.2 to 12.8 MB.
- **Not yet:**
  - the title's stars and lullaby, the egg and the hatching (round two);
  - Mrs. Birdsong's chart question;
  - correcting a birth after the garden has begun;
  - hatchling traits drawn from the charts.

**Founder acceptance, December 8, 2026.** The founder entered two births on iPhone and accepted round one. Entering them was easy and the birthplace search found their places. Our chart's signs and degrees matched the chart site they trust. The wheel and list made sense, and the choice to keep births with the account read clearly.


## D-021 · The front door, round two: the falling stars, the egg and the hatching

December 8, 2026. Round two of the front door the founder approved (D-020). A garden that has both charts and no hatchling now opens with the hatching, rebuilt from the Astral Bloom scene and its approved egg (CH-13, D-016).

- **The scene.**
  - Two stars, one in each person's colour, spiral down over the garden with sparkling trails.
  - They land beside the path as one felt egg, with a flash and a bounce.
  - Three warmings bring a glow and a wiggle, then a stitched crack of light along the seam facing the camera, then light through every seam.
  - The petals fold open into a lotus. The hatchling rises out of it, the egg sparkles away, and the hatchling hops round to meet the player, who turns and waves.
  - Its name is written in stars, and a card says who it hatched from: "Wren's water and Rowan's air."
  - While the egg is on the path the player stands still, the clock waits and the walking controls are hidden.
- **What the charts pass on** (`src/core/hatching.js`). Elements are weighted as in Our chart.
  - The family comes from the element strongest across both charts: fire for the fox, earth for the bear, air for the bunny, water for the axolotl.
  - Each egg and star colour comes from one person's own strongest element.
  - The name is two or three soft syllables, seeded by one person's Moon and the other's Venus. The same births always give the same name.
  - All of this is saved as `garden.hatched` and shown on the results card. That record is game state, not birth data, so it goes to the account copy.
- **Stand-in.** The bunny hatches whatever the family is. The fox, bear and axolotl models would add about 3 MB to a 12.8 MB page with a 16 MiB cap, and each needs its own preparation. They come in a later round with a size plan. The results card says when a garden's family is not yet the bunny.
- **The egg** (`src/core/egg.js`). It is the CH-13 spec rebuilt as plain geometry: eight felt bands in a 0.46-turn spiral, braided cords on every seam, and seed stitches. The petals hinge at 23% of the height and open to 72°, untwisting as they go. Positions are re-uploaded only when the petals move.
- **The camera.** It stands behind the player's shoulder with the egg beside the path, because the cottage sits behind the player. A view from the side was tried and didn't fit a portrait phone. When they meet, it eases in so the two of them sit above the card.
- **Gardens from before.** A returning garden that has births but no hatchling gets the hatching in place of its return scene and diary card. The founder's own garden will play it once on their next visit.
- **Title and sound.**
  - Two small stars, honey and lavender, fall to meet over the planet on the title. They stay still under reduced motion.
  - An original music-box lullaby, in D major and in three, starts at the first touch on the title. It plays through the births and the egg, then gives way to the garden music.
  - New sounds: the stars falling, the landing, knocks on felt, a warm swell and a sparkle.
- **Reduced motion.** The egg is already waiting on the path, with no stars falling.

Checks: 49 tests pass, five of them new for the hatching. Headless run-throughs with no page errors covered a new garden through to meeting the hatchling, a reload with no second hatching, and a three-evening garden without a hatchling getting the opening.

**Founder acceptance, December 8, 2026.** The founder started a new game on iPhone and accepted round two. The title's stars and the lullaby were "lovely". The stars, the warmings, the meeting and the name all landed. The one issue was that the egg came down in a bush beside the path, in the same place every time. At the founder's suggestion it now lands on the path in front of the cottage steps, and the player turns to watch it with the lit door behind (page version `1796749668-8894`). The change is within the accepted scope and needs no second test.

## D-022 · Mrs. Birdsong's chart question

December 8, 2026. Her stable chart action from Volume I ("Stable chart action") and design 3, now that the chart engine exists (D-020). It replaces the gap left in D-019.

- **Where it is.** "What did you notice about our charts?" is the first choice whenever you talk to her and the garden has charts. That includes evenings with no personal question and evenings after one has been asked. She doesn't offer it while she's at the telescope, which keeps her rule of no questions there.
- **What she says.**
  - One observation from the pair's real synastry, in her voice: the two names, the two placements, the aspect told plainly, and how close it is in words. For example: "Wren's Mercury sits straight across the sky from Rowan's Venus, almost exactly. I like to look from both ends of the telescope stand before I settle on anything."
  - The canon line "Those two make a corner. Shall we look?" is said only of a real square, and a test holds it to that.
  - No line claims destiny or judges the relationship, and a test checks every answer against that too.
  - The first time a garden asks, she adds: "What it means is yours to decide. I only notice things."
  - If there is no contact, she says so honestly.
- **Which contact.** She works through the eight strongest contacts in turn, one each time she's asked. The cursor is saved, so a later evening brings the next one. Contacts that depend on an unknown birth time come last, and when she gives one she says to "hold that one loosely". Astral Bloom always showed the single strongest contact; turning through them gives a returning pair something new.
- **Show me** opens Our chart on the wheel at the same contact, with both placements and the line between them lit and the exact degrees and orb beneath.
- **Not yet:** the yarn from square aspects that she knits into clothes for the hatchling, and the household hints the narrative volumes hold for later.

Checks: 53 tests pass, three of them new for the chart question. A headless run had the question, her answer and Show me opening the wheel at the matching contact, with no page errors.

**Founder acceptance, December 8, 2026.** The founder tested the chart question on iPhone and accepted it. The question was easy to find, her observations matched their real charts, and Show me opened on the same two planets. Every answer sounded like her, and none read as a verdict on the pair.


## D-023 · The orchard

December 8, 2026. The fourth place on the loop (design 3), rebuilt from the stand-in trees into the composition the design describes: four apple trees in two rows with wide, low crowns, a woven basket, a modest bench, a few short fence pieces, clover, and a reserved spot for the music box.

- **The real season.** The orchard dresses for the player's actual date: blossom in spring, small green apples in summer, crimson and gold apples with windfalls in autumn, bare branches touched with frost in winter. The season is read on the device and goes nowhere. For now it assumes the northern hemisphere; a southern-hemisphere player sees the opposite season. Choosing the hemisphere without asking for a location is open.
- **An apple in every season.** The basket sits under a little roof and always holds stored apples, so a winter evening still has an apple to give. The design ties apples to the earth Moon's comfort food (design 5); this gives that a real source.
- **Shaking a tree.** Stand by a trunk and shake it. What comes down follows the season: petals, leaves, a glitter of frost. In autumn a shaken tree can let go of an apple that falls, bounces and rolls, up to three an evening; after that the tree "is keeping the rest". The hatchling hops over to sniff a fallen apple, and you can pick it up.
- **Giving an apple.** Carry it in your hand to the hatchling and give it. The hatchling turns it round and eats it in three bites, and the evening's goodnight card remembers it. The lines say what the hatchling does, never what it feels, as its other lines do.
- **Sound.** A rustle when you shake, a thump when an apple lands, small bites, and birds in the branches until dusk.
- **The woodland stays put.** The orchard draws on its own random sequence and adds its obstacles after the woodland is placed, so every existing tree, bush and flower stands exactly where it did, in every season. A layout test checks this.
- **The save** gains an orchard record (shakes, apples taken, apples shared), filled in for existing gardens.
- **Not yet:** Juniper, the orchard keeper; the music box; sitting on the bench; apples for the Moon comfort-food meals.

Checks: 57 tests pass, four of them new for the orchard. Headless run-throughs in all four seasons had the shake, the falls, taking an apple, the apple in the hand, the gift eaten and the goodnight line, with no page errors.

**After the founder's first test, December 8, 2026.** The orchard read rightly as winter. Two things were fixed:

- **The shake couldn't be seen.** Standing at the trunk faded the tree (D-017). Now a shake takes the camera up the row for about three seconds and keeps the shaken tree solid. Trees hiding it step aside, and the tree itself rocks about the foot of its trunk.
- **The apple didn't sit in the hand.** He now holds it out in front of him on his right hand. The pose is solved from the doll's skeleton, because the doll has no carrying clip. When the real characters arrive, a carrying clip should replace it.

That is page version `1796756051-45ec`.

**Founder acceptance, December 8, 2026.** The founder retested `1796756051-45ec` on iPhone and accepted the orchard. The shake is visible and felt like a small good moment, the apple looks right in his hand, and nothing felt off. The results card showed 52.5 fps in free play and no errors.

## D-024 · The four hatchling families

December 9, 2026. The fox, bear and axolotl join the bunny, so every garden now hatches the family its charts chose (D-021), not the bunny stand-in. D-016 already brought all four sculpted models in.

- **The models.** `hatchling-fox.glb`, `hatchling-bear.glb` and `hatchling-axolotl.glb` are copied byte for byte from the Astral Bloom archive at `f29d451`. Their SHA-256s match those recorded in D-016, and their provenance is in [assets/hatchlings](../assets/hatchlings/README.md). No new generation or spending was needed.
- **Felt, face and movement.** These are ported from Astral Bloom's `SCULPT_FAMILY`, which was tuned against these exact files:
  - the fox is russet with a cream belly, muzzle and tail tip, and its ear tips sway (its rig is seated, with no legs);
  - the bear is honey with a cream belly and muzzle, its hind feet step and its ears stay still;
  - the axolotl is rose with deeper frills that sway, and all four legs paddle.
  - The fox and bear have their noses painted into the felt. The axolotl's frills needed one new mask shape, an ellipsoid.
  - As with the bunny, the egg-colour tint, the stitches and the freckles from Astral Bloom are left out for now.
- **Size.** All four travel in the page, which grows from 12.86 MB to 14.69 MB against the 16 MiB limit. Only the hatched family is prepared on the device. There is room for little else, so the next large asset needs the hosting plan (the founder's Cloudflare account, with approval before deploying).
- **Gardens from before.** A garden that hatched a fox, bear or axolotl while the bunny stood in now shows its own family. The first time the little one is awake and beside you, one line notices it: "Rimi looks more like itself tonight: a little felt bear, the way your stars said." Gardens from before the charts keep the bunny.
- **Words.** The one hatchling line that mentions ears says "frills" for an axolotl.

Checks: 63 tests pass, five of them new. Each new family has a test for its recorded file, painted felt, every bone it moves, a face the right way up, and bounds matching its mesh. Others cover choosing the family and the line that notices it once. Headless runs had all four close up, a bear rising from the lotus in the hatching, the founder's case replayed (a bear hatched under the stand-in), and the orchard and chart question unchanged, with no page errors.

**Founder acceptance, December 9, 2026.** The founder tested the four families on iPhone and accepted them. Rimi showed as a bear, the line noticing it landed, it looks and moves as if it belongs, and the page didn't seem slower to open. The founder noted that the fox and bear felts are close in colour. The genetics pass, which colours each hatchling from the synastry (design section 4), is expected to vary them.


## D-025 · What the charts give the hatchling

December 9, 2026. The genetics pass (design section 4), first part. Beyond its family, each hatchling now takes its look from the two charts, as a child takes after two parents. Every trait can be traced back to the placement or contact that made it.

- **Felt.** One colour from each person: the colour of their own strongest element (fire peach, earth sage, air butter yellow, water lavender), the same colours the falling stars and the egg already use. The first person's colour goes into the main felt, the second into the belly, inner ears, muzzle or frills. The lean is deliberately gentle, about a third of the way, so a lavender fox still reads as a fox. Two people with the same element give one colour, felted through.
- **Markings.** Each Moon leaves a mark of its element, in that person's colour:
  - a fire Moon gives deeper, rosier cheeks;
  - a water Moon gives freckles across the top of each cheek;
  - an earth Moon gives soft spots on the crown;
  - an air Moon gives a little gold crescent on the forehead.
  - If both Moons share an element, the single mark comes through larger and deeper. A Moon that could change element with an unknown birth time is marked "hold this one loosely".
- **Tail.** The tail comes from the closest Mars contact between the charts, preferring ones that don't depend on a birth time. An easy contact (conjunction, trine, sextile) gives a tail that curls up. One with push in it (square, opposition) gives a longer tail that sweeps and is never quite still. No Mars contact gives a short, sweet tail. The tail's length is set in the rig and its curl and swing in the movement.
- **Look Closer** (design 9). Petting the little one offers a card: "Rimi sits still for you a moment. Look closer." It then sits facing a camera that comes down beside it, above a sheet with its name, family and hatch date, then a line each for its felt, markings and tail saying where each came from. Under each, See the connection opens Our chart: on the Moon or Moons for a marking, and on the Mars contact for the tail. The sheet never shows birth details.
- **Gardens from before.** A hatchling that hatched before this pass now wears its colours. Once, when it is awake and beside you, a line notices it: "Rimi's felt has taken on a little of each of you tonight. Pet it, then look closer to see where each part came from." New hatchings start with their colours and never hear it.
- **Not yet:** quirks and the favourite spot (design section 4's other traits), and stitches.
- **The tables** start from the Astral Bloom prototype's (the tint table, the freckle and spot placements, the curl). Their amounts and shapes were retuned here against renders of all four families.

Checks: 72 tests pass, nine of them new. They cover:

- the inheritance rules and lines;
- the felt leaning toward each colour while staying its family's;
- every mark pinned in place on all four families;
- the tail's length, curl and swing;
- the one-time line;
- the closer view holding the little one still and letting it go.

Headless renders cover all four families with every kind of mark and tail. A run-through covers the sample couple's pet, offer, Look Closer, both See the connection links and closing.

One limit of the headless check: with the sheet open, the browser's screenshot showed the scene from before the camera moved. Reading the canvas directly showed the hatchling in place. The founder's phone is the real check.

**Founder acceptance, December 9, 2026.** The founder tested page version `1796782787-6c20` on iPhone and accepted the genetics pass. Rimi's felt took on a little of each of their colours and the line about it landed. Look Closer shows all of it above the sheet, and the felt, markings and tail lines ring true to their charts. See the connection opened Our chart on the right Moon or contact, and nothing felt off.

*Numbering note.* The next four decisions were recorded on `main` on December 8, 2026 as D-015 to D-018, while the build branch had already used those numbers for D-015 to D-025. They were renumbered D-026 to D-029 when the branches were merged on December 9, 2026. Their text is unchanged apart from cross-references.

## D-026 · Companion growth silhouettes and persistent celestial genetics

**December 8, 2026. Founder approval.** The Hatchling, Budling and Bloom remain cute juvenile plush-like creatures with distinct silhouettes, family-specific development and initial relative height targets of 100%, 125% and 150%. The Bloom is slightly elongated with distinctive botanical/insect-inspired wings; the four families have specific shape, material and wingspan targets. Venus now determines side-specific ear/frill ornamentation, superseding the open question in D-004. The Moon markings, Mars tail, coat colours, Venus ornaments and aspect/planet wing motifs belong to a stable genetic profile established at creation and revealed across growth. Preserve every stage's portrait and develop stage-specific affectionate animations. See [game design, sections 4–5](game-design.md#4--the-hatchling) for the approved details.

The rationale is emotional attachment, recognisable continuity and personalised visual discovery. Numerical modeling targets remain subject to validation against existing concept art, family anatomy and mobile-camera readability. Existing play-earned growth milestones remain unchanged; this approval does not establish new progression gates or authorize production asset work.

## D-027 · Companion growth rituals and lifelong companionship

**December 8, 2026. Founder approval.** Preserve the existing play-earned milestones and refine their presentation: discover all personality quirks through encounters and illustrated Bond Book pages, tuck the Hatchling in and reveal the Budling on an optional bedtime-to-morning transition or next visit; then discover the chart-personalized cake recipe, gather ingredients through five distinct aspect encounters, bake and decorate interactively and celebrate Bloom Day with the residents. The transformation reprises the egg's two-star dance and concludes with a first flight. Bloom unlocks elevated discoveries and magical companionship; an optional annual Bloom anniversary adds a keepsake portrait. See [game design, section 5](game-design.md#5--growing-up).

Growth remains free, permanent, without XP, streaks, currency, mandatory elapsed time or penalties. Solo play, asynchronous shared candles, accessible alternatives, interruption-safe saves and clearly labelled symbolic fallbacks for uncertain or absent qualifying contacts keep the path completable. The goal is emotional attachment and meaningful exploration, including after Bloom. Specific sextile/trine interaction examples remain playtest candidates; Our Song remains exploratory. No production implementation or deployment is implied by this design approval.

## D-028 · Ambitious companion evolution with recognizable lineage

**December 8, 2026. Founder direction and concept acceptance.** Companion stages are distinct fantastical evolutions, with Pokémon cited for the ambition of the transformation rather than its art style. Each stage must have an immediately recognizable silhouette, meaningful anatomical development visible even without wings or accessories, emotional payoff, persistent celestial genetics, and permanent cuteness. The D-026 size and proportion numbers are starting modeling targets rather than artistic ceilings; the existing growth mechanics and genetic mappings are unchanged. This direction applies to companions, not gradual human aging.

The founder accepted the bunny lineage (CH-28 and CH-29) and the bear lineage (CH-30 and revised CH-31 Clover Guardian) in the December 8 concept discussion. Do not reopen those designs for this standard; apply it to the remaining fox and axolotl concepts. See [game design, section 5](game-design.md#growth-silhouettes-and-proportions) for the artistic acceptance criteria. This records concept approval; it does not add the conversation's image files or authorize production assets, spending or deployment.

## D-029 · Axolotl aquatic evolution and visual parity

**December 8, 2026. Founder-approved creative decision.** The Water family receives a deliberately ambitious celestial water-dragon evolution with its own plush, botanical and aquatic material language. Retain the established Hatchling. The Pond Blossom Budling has a fuller teardrop body, webbed paws, petal-like gills, a broad scalloped tail fin and two folded water-lily wing buds. The Moonveil Dragon Bloom has a deeper curved body, substantial paws, layered flowing gill veils, separate paired back fin-wings and a silk-like tail fin; it remains recognizably an adorable axolotl. The gill veils and back wings are distinct structures, preserving D-026's wing-bud and celestial genetics continuity. Use axial nose-to-rump length for initial growth targets (100%, 135%, 165%), subject to modeling validation. Preserve all other families, inherited traits and growth mechanics. See [game design, section 5](game-design.md#axolotl-aquatic-evolution).

The founder explicitly approved the full aquatic evolution direction on December 8, 2026, following the delegated design proposal. This approval settles the underlying family appearance, not acceptance of any future concept sheet or production model. The stage nicknames are working art labels. No image, asset or gameplay implementation is authorized by this record.

**December 9, 2026.** The founder supplied the current Budling and Bloom sheets for all four families (CH-28 to CH-35). They are now in [concept-art](../concept-art/README.md#companion-growth-budling-and-bloom), together with notes on where the sheets' genetic examples differ from the rules in play.

## D-030 · Venus ornaments, the favourite spot and the saved genetic profile

December 9, 2026. The genetics pass, second part (design section 4).

- **Venus ornaments.** Each person's Venus embroiders a small ornament on their own side: the first person's inside the hatchling's left ear, the second's inside its right (an axolotl's go on its frills). Each is in that person's colour, a little deeper so it reads against the inner ear, and shaped by that Venus's element:
  - fire: a teardrop;
  - earth: a leafy sprig;
  - air: three soft scallops;
  - water: two waves.

  Each ornament is placed on the visible face of the inner-ear felt and rides the bone that moves that felt, so it sways and flicks with the ear. Look Closer gains a line for each ("Inside its left ear, two little waves in Wren's colour, from Wren's Venus in Pisces…"), and its See the connection opens Our chart on that person's Venus. A Venus that could change element with an unknown birth time is marked "hold this one loosely".
- **Favourite spot.** It comes from the strongest contact between the charts, preferring contacts that don't need a birth time. Of the contact's two planets, the one with the most to say about places picks the spot. The lights only pick when nothing else is in the contact:
  - Venus or Pluto: under the apple trees;
  - Mars or Neptune: the end of the jetty;
  - Mercury: Mrs. Birdsong's chair;
  - Saturn: the dock bench;
  - Jupiter, Uranus, the Sun or the Midheaven: the top of the hill, by the telescope;
  - the Moon or the Ascendant: the cottage step.

  When you stand still near its spot for a few seconds, the little one trots over and settles there, taking in the view and glancing back at you. The first time each evening a line says so ("Baku has settled at the end of the jetty. It seems to like it here best of anywhere."). It comes back when you walk on, and waits a minute and a half before going again. For the jetty it goes out along the planks, never across the water. At the dock bench it hops up beside the Angler, as before. Look Closer gains a line naming the contact, with See the connection. A pair with no contact at all gets the cottage step, labelled as a stand-in, not a reading.
- **The saved genetic profile.** From the night it hatches, the hatchling keeps a versioned profile with everything about how it looks: its family, the two coat colours, its marks, its tail, both Venus ornaments, its favourite spot, and the strongest contact's aspect and planets, saved for its Bloom wings. The game draws it from this profile, never from the charts again. A later change to the tables therefore can't quietly change a hatchling that already exists. A hatchling from before this pass gets its profile once, on the next visit.
- **Privacy.** The profile holds only what anyone can see on the hatchling or in the garden. It has no signs, degrees, names or birth details. It goes with the account copy so the same hatchling appears on another device; the births and charts still stay on the phone unless the player chooses otherwise. The Look Closer lines that name signs and contacts are still made on the device, from the local charts.
- **A fix along the way.** The hatchling now stands on the jetty's planks instead of sinking into them.
- **Not yet:** quirks from the hard aspects, which come with the encounters and the Bond Book.

Checks: 77 tests pass, five of them new. They cover:

- each Venus on its own side, in its own colour and shape;
- the spot following the strongest certain contact, and the stand-in;
- the profile saved at hatching and backfilled once, unchanged by new charts, with no birth data in the account copy;
- the hatchling settling in each of the six spots and coming back;
- the ornament anchors on all four families.

Headless renders show both ornaments on all four families and the hatchling settled at the end of the jetty. A run-through of Look Closer checked both Venus links and the spot's link. The browser regressions (opening, chart question, orchard, tree fade, older garden) pass.

**Founder acceptance, December 9, 2026.** The founder tested page version `1796790776-488f` on iPhone and accepted D-030: both ornaments show and read, the new lines ring true, See the connection opens the right Venus or contact, the hatchling settles in its favourite spot and it feels like its own place, and nothing felt off.

## D-031 · Look Closer becomes a stage

December 9, 2026. The founder asked for Look Closer to work like a character creator or a creature index, the way Astral Bloom's did, rather than as a moment in the live game. Astral Bloom's had one fault, which they named: its growth silhouettes showed the axolotl line for every family.

- **The stage.** Opening Look Closer pauses the evening. The garden gives way to a pool of light, parchment by day and indigo after dark, and the hatchling sits on a round felt rug with a blanket stitch round its edge. Drag turns it all the way round. A pinch, the scroll wheel or the Face, Full and Back views go from the whole of it to its face. A tap without a drag gets a happy wiggle and a trill. It blinks and flicks its ears while you look. Arrow keys turn it, + and − zoom, and Escape closes the page.
- **How it's built.** The stage is a separate render layer that only Look Closer's camera draws, with its own warm key light, a soft fill and a shadow on the rug. The hatchling is the same model as in the garden, drawn on both layers, so there's no second copy to load. When the page closes, the evening carries on exactly where it paused.
- **The field notes.** Beside the stage (below it on a phone held upright, to the right when held sideways) is a ruled notebook page. It gives the name, family and stage, the hatch date, and the felt, markings, tail, ears or frills and favourite spot, each with what in the charts made it and See the connection. Our chart opens above the page, so closing it returns you there. There's also a "Right now" line saying what the little one was doing, and Growing up: its family's own Hatchling, Budling and Bloom silhouettes.
- **Silhouettes per family.** Each family's outlines follow its own Budling and Bloom sheets (CH-28 to CH-35):
  - the bunny's ears lengthen and fall, then dandelion wings and a flower crown;
  - the fox gets wing buds, then butterfly wings round its tail;
  - the bear gets leaf buds, then leaf wings and a clover crown;
  - the axolotl's frills fill out, then come long fin-wings and a longer tail.

  They grow by the design's height targets (100%, 125%, 150%). The current stage is drawn in the hatchling's own colour and the others faintly.
- **Name and pronouns.** Both can be changed from the page at any time, and "Use its star name" puts the name back. The new name is used everywhere in the game. Pronouns are shown on the page only for now; the game's own lines still say "it" until they are written to follow the choice.
- **Ways in.** Petting still offers the card, and pressing and holding on the hatchling opens the page too.
- **Not yet:** quirks (next round), and a Budling or Bloom to see on the stage.

Checks: 80 tests pass, three of them new: every family has its own three outlines, they grow by the targets with wings only at Bloom, and the rug is checked. Headless renders cover all four families from the front, turned, from behind and at face distance, in portrait and landscape. A run-through checked that the evening pauses, See the connection opens Our chart on the right Venus above the page, rename, reset, Escape and close all work, and the evening resumes. The browser regressions pass. The in-world "closer" camera that the last version of Look Closer used is gone.

**Founder acceptance, December 9, 2026.** The founder tested page version `1796792406-eb2d` on iPhone and accepted D-031: the stage, rug, pause and field notes are what they wanted; it turns and zooms as expected and looks right from every side; the growth outlines follow their family's own line; See the connection and Name and pronouns work; and nothing felt off.

## D-032 · Quirks, their encounters and the Bond Book

December 9, 2026. The next step toward the Budling (design 4, "Hatchling to Budling"): the hatchling's quirks, each found through a small encounter and explained on a Bond Book page.

- **Where quirks come from.** Each square or opposition between the two charts, strongest first, gives the hatchling a habit, shaped by whichever planet in the contact has most to say about behaviour (the personal planets first, and never the same habit twice). Contacts that lean on a Moon without a birth time are used only when there aren't enough certain ones, and their pages say to hold them loosely. Across 2,000 synthetic pairs, all but two had three real quirks. A pair with fewer gets clearly labelled stand-ins, chosen from the habits that can happen anywhere, so every garden can find all three. No contact is ever made up. Conjunctions don't count as hard aspects here.
- **The ten habits**, one per planet: the Sun's wants you to watch; the Moon's turns round three times before it settles; Mercury's answers the frog back at dusk; Venus's tidies its ears after every cuddle; Mars's chases its own tail; Jupiter's has to see over everything from the hilltop; Saturn's keeps as still as the Angler on the dock bench; Uranus's gets the zoomies; Neptune's sees something in the pond; Pluto's digs under the apple trees. Four show wherever you stop for a moment, one after a cuddle, and five in their own places, when you pause there.
- **The encounter.** The little one does the thing and a caption says what it's doing, and the camera turns gently to show it. The action button offers a response (Wait for it, Clap for it, Look too and so on), and tapping the hatchling does the same. It finishes its habit, and a card says a new page is in the Bond Book. Walk away and it gives up quietly, with no page, and does it again later. The first habit comes about forty seconds into an evening, and there's a breather after each page. Two pages an evening at most, so getting to know it takes more than one evening.
- **The Bond Book.** It has its own button at the top of the screen once the hatchling has hatched. It's a stitched scrapbook with one page per quirk: a drawing of the little one in its own felt with the habit pencilled round it, the date it was understood, what it does, the real contact in the pair's own names with a line on why that planet and that kind of contact give this habit, and See the connection. Pages not yet found are blank outlines. The Look Closer notes gain a Quirks section listing the ones understood and how many are still to find.
- **Kept with the hatchling.** The three quirks are fixed the night it hatches, and an older hatchling gets them once, like the profile (D-030). They hold the habit, the two planets and the kind of contact: no signs, degrees or births. Pages found are saved with the garden and travel with the account copy. An older save gains an empty Bond Book, and a damaged one is caught.
- **Not yet:** the sleepy walk home and the Budling growth once all the pages are found. Found habits recurring now and then as plain behaviour. Lines that follow the chosen pronouns.

Checks: 90 tests pass, ten of them new:
- quirks come only from real squares and oppositions;
- a pair without them gets labelled stand-ins and no contact;
- the page wording, including frills for an axolotl and holding a Moon loosely;
- an encounter from the first caption to the saved page, and tapping to respond;
- walking away gives up with no page;
- a place habit waits for its place;
- two pages an evening;
- all ten habits play through to a page;
- the quirks are fixed and kept, the account copy holds no births, and old and damaged saves are handled.

In the browser, each of the ten habits was rendered from first caption to page card, then the Bond Book and its See the connection.

**Founder test, December 9, 2026.** The founder tested page version `1796794908-a248` on iPhone. They accepted the Bond Book: it feels like a scrapbook of getting to know the hatchling, the lines about where each quirk came from ring true, and See the connection works. Responding to a habit feels warm. They asked for two changes. First, the habits showed only in the captions, and the little one didn't seem to do anything physically. Second, two pages an evening was too fast, because the Bond Book leads to the Budling and players should have a good deal of time with the little one between growth phases. They also noted that the Bond Book, like the rest of the game, will grow as more residents and more astrology arrive, perhaps in a later pass.

**Revision, December 9, 2026.**

- **Habits you can see.** The hatchling now has body language: it can lean forward or back from its feet, tilt to one side, hold its ears up or flat, and stand taller. Every habit uses it.
  - Digging puts its nose right down and scrabbles.
  - Preening tips its head to one side, eyes shut, smoothing one ear and then the other.
  - Staring leans out over the water.
  - Keeping still sits up very straight with its ears pricked toward the float.
  - The habit at the top of the hill stretches tall and gazes up.
  - The tail-chase crouches and then wobbles, dizzy.
  - The zoomies lean into the turn with ears flat.
  - Showing off ends chin up, standing tall.
  - The circles are wider and nose-down, and the flop is deeper.
  - The hops are bigger throughout.
  - A test now checks that every habit holds a posture of its own and that all but the two still ones keep moving.
- **A slower pace.**
  - One page an evening at most, and never on the evening it hatched.
  - A habit shows only after two and a half minutes out together that evening.
  - The first page needs ten minutes of time together, counted across evenings. Each later page needs twenty minutes more since the last one.
  - The three pages, and so the Budling, therefore take at least four evenings and close to an hour with the little one. A habit you walk away from still comes back later the same evening.
  - The founder's menu has "Show me a habit now", which lets the next habit show at once for testing and says where to find it.
- **The Bond Book grows with the world.** It will gain pages beyond quirks as residents, encounters and more of the astrology arrive, as the design already plans. That's for later rounds.


**Founder test of the revision, December 9, 2026.** The founder played page version `1796797300-42ef` on iPhone. The habits are now visible in the little one's body, the slower pace is right, and nothing felt off. D-032 is accepted as revised.

## D-033 · Tapping the little one, and one bar for the books and the door

December 9, 2026. Two notes from the founder's test of D-032: the card that appears when you tap the hatchling could only be closed by choosing Look closer, and the buttons along the top would soon crowd the screen as the game grows. Astral Bloom solved the second with a single toolbar at the bottom, and this adapts it.

- **The tap card.** Tapping the hatchling offers two things now: Look closer, as before, and Admire. A tap anywhere else closes the card, and it closes itself after nine seconds.
- **Admire.** The camera comes round low in front of the little one, with you at the edge of the frame. It sits up straight with its chin lifted, turns slowly all the way round, then faces you again, beaming with its eyes shut. A line underneath notices something that's really true of it, drawn from the charts: its coat, its markings, the ornaments in its ears or frills. Each Admire gives the next of five lines. Walking away ends it early, and the camera returns to you.
- **The pocket toolbar.** The books and the door now sit together in one bar along the bottom of the screen. It holds Our chart, Bond book (with its count as a small badge), Journal and Go inside. The Garden menu stays alone at the top left. The joystick, the action buttons and the captions sit above the bar at every phone size, portrait and landscape. Each button has a drawn icon and a one-line label, and the bar has room for a map later, as Astral Bloom's did. Go inside walks you to the cottage door and ends the evening, the same as tapping the door.
- **Not yet.** A "Go to bed" choice on the tap card late at night, roughly 9 PM to 6 AM, when the little one would trot into the cottage and curl up on its own mat in your bedroom. That needs the bedroom, so it comes with the cottage interior. Astral Bloom also had a collapsible Controls drawer above its toolbar, which this game doesn't need yet.

Published as page version `1796799016-063a`, build `game-f9dc44aecf`. Checks: 93 tests pass; the toolbar, joystick, buttons and tap card were measured clear of each other at 375×667, 390×844 and 667×375; Admire was rendered in portrait and landscape; six browser regressions pass.

**Founder test, December 9, 2026.** The founder played page version `1796799016-063a` on iPhone and confirmed every question: the tap card closes as expected, Admire reads as the little one showing itself off with lines that are true of it, and the bottom bar is easy to use and clear of the other controls. Nothing felt off. D-033 is accepted.

## D-034 · A private Cloudflare home for the game

December 9, 2026. The next growth stage, the Budling, needs four new models, and the private test page carries everything inside one file with a 16 MiB ceiling; it is at 14.7 MB. The founder agreed to move the game to their existing free Cloudflare account, where Astral Bloom was hosted, and said they're happy to start a fresh garden there, so nothing needs carrying over.

- **Two builds from one source.** `npm run build` still makes the single page for the private test page. `node build.mjs --host` makes `dist-host/`: a 40 KB page, the game code as its own file, and each packed model and the birthplace list as its own file, named by its contents so a new build never serves a stale copy. Only the hatched family's model is fetched. There's no page ceiling, and Cloudflare's limit is 25 MiB per file; the largest, the doll, is 7.1 MB packed.
- **Static files only.** No server code and no database. Births and the garden stay in the phone's own storage, as they do now. The hosted build skips the private page's account copy without waiting for it, and Save a copy downloads an ordinary file. Keeping a garden on Cloudflare's side would be a separate privacy decision.
- **Private, by a private link.** The plan was Cloudflare Access with a one-time email code. Access has to be switched on once by hand in the dashboard ("Sign up for Zero Trust"), which no API token can do. The founder preferred not to take further steps, so the game sits behind a small gate (`game/worker/gate.js`) instead. It serves nothing, not even the page, unless the visitor opened the founder's private link. The link's random key is a Worker secret, never in the repository. Opening the link sets a year-long, HttpOnly cookie and drops the key from the address. Everyone else gets a plain 404, and every response asks search engines not to index it. With no key configured, nobody gets in. It's weaker than an email code, because anyone given the link could open it. Access can be added in front of it later with one switch in the dashboard.
- **The test page stays** until the Cloudflare version is confirmed on the founder's iPhone.
- **Deployed December 9, 2026**, with the founder's approval and a token they created for this project (Workers Scripts edit, Access apps and policies edit, account settings read, their account only). The order kept the game unreachable throughout. It was first deployed with no address, then given its key, then given its address. Checked from outside: every path returns 404 without the key or with a wrong one, version addresses are off, the key sets the cookie, and the page and all assets then load. A browser played it through the live address with no page errors. The founder pasted the token into the conversation. They decided to keep it: the Cloudflare account exists for Claude and ChatGPT to manage directly, so a token shared there is an accepted arrangement, not a leak to fix.

**Founder test, December 9, 2026.** The founder opened the private link on iPhone and confirmed it looks good. The Cloudflare deployment is accepted, and it is now the founder's test build in place of the Claude test page.

## D-035 · Meshy credits authorized for the Budling work

December 9, 2026. **Founder authorization.** The Budling models follow the [hybrid Meshy–Blender asset plan](../research/hybrid-asset-production-plan.md), and spending Meshy credits for them is authorized. No separate approval is needed for the Gate B Fox Budling pilot: run the Gate A preflight, then go straight on. The founder set no credit cap. Keep each task's spend bounded and recorded (task, credits used, result), choose the cheapest route that meets the quality bar (Blender alone where it wins), and report the real spend with each round. Expanding to the other families follows the plan's Gate D, after the founder has seen the pilot. This authorizes credits for companion growth models only. Other spending, purchases and public release still go to the founder.

## D-036 · Growing up to Budling, and the Fox Budling's model

December 9, 2026. The Hatchling-to-Budling milestone (design section 5).

- **The moment.** Once the last Bond Book page is found, the hatchling grows sleepy, walks you home and settles on a cushion by the door, and you tuck it in. It sleeps until morning, or until your next visit. It wakes bigger with two wing buds, one in each person's colour, and they twitch when it's happy. It stands against the doorframe for a pencil mark, the Bond Book keeps a portrait of each stage, and it can carry an apple in its mouth. Growth is saved and is for good. The founder menu's "Grow it up now" makes it sleepy at once, for testing.
- **One model per family and stage.** A family with its own Budling model draws that model. Until one is made, the family's hatchling, drawn 1.25 times larger, stands in. The buds are built in code for both, so they take each pair's colours, and no model carries them. The game fetches only the model it needs.
- **The Fox Budling is a hybrid.** It uses the fox hatchling's own head, so the face cannot drift, on the body of a 20-credit Meshy draft made from CH-34. Its brush tail is built in Blender, and Blender does all the cleanup, rigging and export ([pilot record](../research/budlings/fox-budling-pilot.md)). The Blender-only control was free, but too plain below the neck for D-028's anatomy test. The draft gave developed legs, paws, haunches and a ruff, but its tail was a round puff, which broke the fox's continuity with its hatchling, so a brush replaced it. Meshy's texturing and rigging weren't used. The game paints the felt from genetics, and its creatures need their own joints. The real spend was 20 credits, and the balance read 845 before the task and 825 after.
- **The founder's view.** The founder's companion may be any family (their first, Rimi, is a bear), so the founder menu has "See the fox budling". It puts the fox budling, in the garden's own colours, on Look Closer's stage. Nothing in the garden changes.
- **Next (Gate D),** after the founder has looked: the same recipe for the bunny, bear and axolotl, about 20 credits each.

## D-037 · Deploys go through GitHub

December 9, 2026. **Founder direction:** set GitHub up to deploy the game to Cloudflare automatically. The cloud sessions' network replaces wrangler's upload ticket with the account token, so new files can't be uploaded from a session (D-036's workaround carries them inside the Worker, up to 3 MB). GitHub has no such proxy.

- **What runs.** `.github/workflows/deploy.yml` runs on any push that changes `game/` or the models the build packs. It tests, builds the hosted copy, deploys with wrangler 4.172.1, checks the address answers 404 without the key, and marks the commit with the tag `deployed`.
- **Only forward.** A push is deployed only if its history includes the live build, so a stale or parallel branch can't overwrite newer work. Until the tag exists, the live build is `f81aa70`.
- **Credential.** The token lives in one more place: the repository secret `CLOUDFLARE_API_TOKEN`, which the founder adds once. GitHub keeps it encrypted and hides it in logs. The account ID isn't a secret and is in the workflow. `GATE_KEY` stays a Worker secret that deploys leave alone.
- **Cost.** GitHub's free minutes for private repositories cover this (a run takes a few minutes), and nothing is billed past them unless a spending limit is raised.

**In use, December 9, 2026.** The founder added the token as a repository secret. The first GitHub deploy published commit `485bd64` as version `0cb5bcaa-b9ca-46d2-9f8c-8b608aad723e`, with every step passing and `GATE_KEY` still set.

## D-038 · The Fox Budling follows CH-34 above the shoulders

December 9, 2026. **Founder direction:** the Fox Budling didn't follow its concept sheet, because D-036 kept the hatchling's head. Before Gate D, rebuild everything above the shoulders to match CH-34, keep the tail, show CH-34, the current fox and the revised fox side by side, and wait for the founder's yes before building the bunny, bear and axolotl, each from its own sheet. At most two revision rounds.

- **The head is the sheet's.** The Meshy draft already paid for under D-036 (task `01a25a05`, made from CH-34's four views) carries CH-34's head: cheek tufts, large cupped ears and the ruff from chin to belly. The build now keeps it instead of swapping in the hatchling's. The draft came out lopsided, so its left half is kept and mirrored. Its carved eyes and mouth are smoothed away, because the game pins on its own face. The buds and the puff come off as before, and the brush tail is unchanged. No new credits were spent.
- **The felt is the sheet's palette.** Ember rims (#B86B39) with cream cups (#F4DFC0), a cream lower face and full cream ruff, and cocoa paws (#79513C) on all four feet, on the hatchling's apricot. To tell the front of an ear cup from its back, the game's felt masks gained a tilted plane, and an ellipsoid that mirrors to both sides.
- **The face is placed where CH-34 puts it.** The eyes sit level with the top of the nose, the blush sits lower and further out, and the cream starts under the eyes. The face no longer derives from the hatchling's, so a family resemblance now rests on the shared felt, face pieces, genetics and tail rather than on identical head geometry. D-036's "the face cannot drift" no longer holds for budlings.
- **Scale.** The budling is still drawn 0.775 m from floor to ear tips, 1.25 times the hatchling, as on CH-34's growth line. The bigger ears now take more of that height, as on the sheet.
- **Round 2: the wing buds follow CH-34 (December 9).** The founder found round 1's buds unlike the sheet, with felt poking through them. They are now folded wings of four almond feathers, gold-veined, posed against the body rather than on the felt's normal, so no felt passes through them in any tested pose or in the flutter. The flutter only opens outward. The model is unchanged. The founder accepted the fox in game on December 10.
- **Gate D's recipe changes to match:** each family's draft, made from its own Budling sheet, keeps its own head, symmetrized and with the carved face smoothed. Record: [fox revision](../research/budlings/fox-budling-revision.md).

## D-039 · Textured materials for the whole game, later

December 9, 2026. **Founder direction:** the game will eventually change from flat colour with no fibre texture to better-quality colour with textures, across the whole game. It came out of the Fox Budling revision (D-038), where the sheet's felt fibre and depth were the one gap the model couldn't close. The direction is in the [game design](game-design.md), section 10. It is deferred and planned as one game-wide pass with the art-direction stage. Genetics keep colouring the companions, and the pass must fit the phone's budgets. It doesn't hold up Gate D or other current work. The method is an open technical decision.

## D-040 · The Bunny Budling keeps its petal buds as felt

December 10, 2026. **Founder direction:** build the remaining budlings one at a time, the bunny first, from its own sheet with the fox's recipe (D-038), and show it beside CH-28 and the stand-in before the bear. At most two revision rounds each.

- **The buds are the felt's own.** The Meshy draft (task `01a25d62`, 20 credits, balance 825 to 805) made CH-28's two petal buds at the nape. Cutting them off for code buds failed three ways, each leaving a bolster, ledge or hollow shell. Kept, they match the sheet and felt cannot poke through them. The game paints them lavender and peach, each leaning toward one of the pair's colours, and gives them bones to lift with breath and flutter when happy. A budling spec with `bud: null` gets no code buds. Other families still choose per sheet.
- **The lop ears hang beside the body,** fused to the cheeks as on the sheet, and swing from below the cheek. A per-family cap on inward swing (`bones.earIn`), tightened as the head tilts toward that shoulder, keeps each flap out of the shoulder in every tested pose.
- **New felt and face tools,** usable by every family: a mask that reads which way the felt faces, for the pink inside a cupped ear, and a per-sheet eye scale for CH-28's taller eyes.
- **The founder menu** offers every budling made so far. Record: [Bunny Budling](../research/budlings/bunny-budling.md).

