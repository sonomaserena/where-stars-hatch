# 2.3 · The player

One job per Claude Code session, in order. Rechecked [main at a1f3451bbb3479bfdaac7c9855834d6fa1c04250](https://github.com/sonomaserena/where-stars-hatch/tree/a1f3451bbb3479bfdaac7c9855834d6fa1c04250) (27 December 2026). Source lines use that revision, so jobs 1 and 2 have moved some of them by a few lines. Job 4 follows [D-159](decisions.md#d-159--yarn-coils-for-the-player). Code paths start at `game/src/`, sheets at `concept-art/wardrobe/`. Recheck symbols on current main.

[Build plan 2.3](build-plan.md#phase-2--the-first-friends) is **Done**: all four jobs are accepted. Serena confirmed this body in her private garden. The hair goes on in [2.18](#218--the-first-twelve-hairstyles). [D-148](decisions.md#L1492)’s switch instructions and the planting handoff’s Test room instructions are stale. [D-151](decisions.md#L1534) removed both selectors. Both builds load the lavender player directly (D-176). Start with [Make a resident](../asset-foundry/make-a-resident/SKILL.md), [the player](../asset-foundry/make-a-resident/references/the-player.md) and [felt and yarn](../asset-foundry/felt-yarn-character/SKILL.md).

**Live Test room (1.11, [D-162](decisions.md#d-162--live-test-room)).** No checklist is waiting: `FEATURE` in `game/src/core/live-tests.js` is `null`. The next batch puts its own there. Keep the drawer and live changes working when extending the player. Find functions by name as the lines have moved.

**Locks for all four jobs, and for 2.18** — compare at the same angle and size. Keep the [fabric bake and glow tables](../asset-foundry/felt-yarn-character/references/numbers.md) intact.

- `render/felt-yarn.js:18–36` — bump/AO/sheen gloss for felt 1.8/1.5/.35, yarn .68/.7/.43. Gloss .12, metalness 0, fuzz glow 1.15, grain 5.32. Back light [1,.88,.76] at .75. Keep `core/you.js:3–7` size 1.7/1.9, knit glow [.60,.43,.47], hollow [.50,.34,.41], garden dye [1.06,1,.9].
- `render/felt-skin.js:13–19,125–126,186–191,206` — K .42, 15,000 fibres, deep factor min(1,luminance/.70), dusk dim/warm 1.35/.75, lamplit [1.05,.99,.95]. Keep sewn eyes, thread and fibre rules.
- `render/playcanvas.js:255–263` — SOFT day [1,.92,.85] intensity .5 height −.35, night [1,.84,.68] .75/+.35. Keep the existing fade. Stage L168–175 key/fill/ambient by day .75/.6/[.8,.78,.76], night .68/.55/[.6,.61,.72].

**Each session** — follow current AGENTS.md and governance/making-art.md. Run `node .claude/hooks/check-changes.mjs` once from root. For named tests it misses, use `cd game` then `node --test test/NAME.test.js` with the missing files. Update row 2.3 with that job. All new iPhone outcomes below are unconfirmed until Serena reports back. Meshy and ElevenLabs are there whenever they genuinely help, within the allowances already approved in [Making and changing art](../governance/making-art.md). Avoid spending that isn't needed (Serena, December 27, 2026).

## 1 · Seven more tones: accepted

Built and accepted by Serena on her iPhone, December 27, 2026 ([D-160](decisions.md#d-160--eight-skins-from-one-file)). [All eight in the studio](../experiments/felt-player/eight-skins.jpg), against [CH-10](../concept-art/wardrobe/CH-10-player-base-and-skin-tones.png).

- `SKINS` and `toneOf` in `core/you.js` hold the eight tones. `redye` in `render/felt-skin.js` changes the colour in a copy of the one skin file. The player setup in `app/main.js` calls it before `loadResident`. Very light passes through untouched.
- **Test room → You → Your skin.** Very light is first and the fallback. "Surprise me", the pretend garden's record and real saves never touch it.
- **Measured:** every studio forehead within 1 level per channel of its swatch, redyed from the shipped file. In the hosted build at the dock, Deep at noon, late afternoon, sunset, dusk and night, and Very light at noon and night: no errors, one skin download. Not checked in the garden: the six tones between, movement, and a real phone.
- **Seen, not changed:** the sheet's puffs have more loose curls across the forehead. the brows come from the model's own yarn and look ginger on Deep. The sheet's are dark brown. Job 4 settled it.

## 2 · Close around an apple and let go: accepted

Built December 27, 2026 and accepted by Serena on her iPhone, December 28 ([D-161](decisions.md#d-161--the-hand-closes-round-the-apple)). [The hand in the garden](../experiments/felt-player/hand-and-apple.jpg), against [CH-10](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png).

- `APPLE`, `handPose`, `handTurn`, `closing` and `holdsApple` in `core/you.js`. `draw` in `app/main.js` sets `P.holds` and `P.carry` and writes the right hand. `drawOrchard` shows the apple from `P.holds`. `parts.player.grips` exists only on the new body, so the offline doll is untouched.
- **The apple moved** from the fingertips into the palm, with Serena's yes. Her other locks held: arm pose, apple size, skins, clips and every material number.
- **Test room → You → Your hands:** the evening's own, open and empty, holding an apple, or closing and letting go over and over.
- **Measured on the rigged model:** fingers, thumb and palm all within .018 of the apple's skin, and the apple .044 clear of the sweater through Idle, Walk and Jog. **In the hosted build:** three full closes and releases, each back to exactly open, on Deep. Kneeling and planting still curl the fingers their own 8.8 degrees. No errors. Not checked: a windfall picked up and given away in the browser (the `orchard` tests cover the rules), night light, a real phone.

## 3 · Your own Look Closer page: accepted

Built and accepted by Serena on her iPhone, December 28, 2026 ([D-165](decisions.md#d-165--your-own-look-closer-page)). [All round, and the six faces](../experiments/felt-player/look-closer.jpg), against the [turnaround](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png) and the [expressions](../concept-art/wardrobe/CH-10-expressions-r01.png).

- `playerStage`, `playerNotes`, `offerYou` and the `player` branches of `openCloser` and `closeCloser` in `app/main.js`. `MOODS` and `partWay` in `core/you.js`, the `p…` faces in `core/acting.js`, the words in `YOU` in `core/content.js`, the two targets in `core/game.js`, and `last` in `pick`, `core/movement.js`.
- **Test room → Where and when → Start → Looking closer at yourself.** It waits for the new body and a lit frame.
- **Checked in the hosted build on a phone-sized screen:** Start with the body's file held back six seconds, tap, hold, six faces, all four sides, the hatchling's page afterwards, sitting at the dock, reduced motion with Very light on indigo. Holding an apple, place, size, arm and fingers were identical before and after. No errors. Not checked: the marmalade line on the page, a real phone, pinching by hand.
- **Seen, not changed:** the sheet's surprised mouth is an open ring, and yours is a small filled round. The sheet's celebration has both arms up, and yours is the wave you already had. The worried pause with hands to the chest and the lean have no movement of their own yet.

## 4 · The Full Afro and Afro puffs: accepted

Built and accepted by Serena on her iPhone, December 28, 2026 ([D-166](decisions.md#d-166--the-full-afro-and-afro-puffs)). [Beside CH-11](../experiments/player-yarn/look.jpg), with the buns for comparison. How to make a style, or change one: [the workbench](../experiments/player-yarn/README.md#make-a-style).

- `HAIR`, `HAIR_COLOURS` and `filesFor` in `core/you.js`. `wearHair` and `dyeHair` in `render/player-hair.js`. `loadResident` in `render/playcanvas.js` takes `hair` and `hairDye`, and gives back `dyeHair` and `changeHair`. `playerFiles`, `applyTrial`, `changeHair` and `playerNotes` in `app/main.js`. The page's Hair lines are `YOU.hair` in `core/content.js`.
- **Test room → You → Hair, Hair colour.** Colour and all 11 styles change live on one body.
- **Files:** `player-bare.glb` 2.8 MB, its skin .2 MB, the Afro .68 MB, the puffs .61 MB. Together that's less than the buns' 4.2 MB. Triangles in the hair, loose wool included: Afro 94,000, puffs 91,000, against about 83,000 for the buns.
- **Checked in the studio:** both styles on Deep in both dark colours, both on Very light, the buns in all three, and moments from all seven movements between the two styles. The lowest strands rest lightly on the collar. Nothing floats. A bare patch at the nape under the puffs was filled after the garden check below, and looked at again in Idle, Walk, Jog and KneelDown.
- **Checked in the hosted build on a phone-sized screen:** the page with the Afro and with the buns, Afro to puffs live, three colours, noon and night, and buns to Afro through a restart. Each visit asked only for its own hair. No errors.
- **Not checked:** a real phone, frame rate and memory, dusk in the garden, the six skins between, walking away in the garden.
- **Seen, not changed:** pinched right in, the sheet's wool is softer and frizzier than these ropes, and the ropes' edges show a few straight facets. Dark brown on Deep is close to the skin at night, though the edge still reads. Natural black is clearer.

## 2.18 · The first twelve hairstyles

**Batch 1, locs and box braids: done.** Built December 28, 2026 ([D-167](decisions.md#d-167--locs-and-box-braids)). Accepted by Serena, December 28, 2026: "I already saw the locs and braids and approve." [Beside CH-11](../experiments/player-yarn/look-locs-braids.jpg).

- **How to make one:** [the workbench](../experiments/player-yarn/README.md#make-a-style). `hanging`, `part`, `Swing` and `wrap` in `hair.py` are ready for other hair that hangs. `swayHair` in `render/player-hair.js` moves it, with the rules in `core/hair-sway.js`. Hair without `Sway` bones is left alone.
- **Files:** locs .59 MB and 64,000 triangles, braids .79 MB and 97,000, loose wool and gold included. The Afro is 94,000.
- **Checked in the studio:** both on Deep in natural black and dark brown, both on Very light, from behind, and in the wave, the kneel and the jog.
- **Measured through all seven movements** (`sway.mjs`): nothing goes into the sweater, collar or hands, except in the wave. As the arm comes up, for a moment about 1 point in 5,000 is inside the sleeve or hand.
- **Checked in the hosted build on a phone-sized screen:** your page with the locs, braids at dusk from behind while running, locs to braids live, and the buns. Each visit asked only for its own hair. No page errors. The swing takes under .1 ms a frame on a desktop.
- **Not checked:** a real phone, frame rate and memory, sitting at the dock, the six skins between, honey brown on these two.
- **Seen, not changed:** the sheet's locs stand a little further apart and flick out more at the back. An ear shows between its braids, and yours is covered. Its gold looks like metal, and yours is thread. Loose fibres look cut from ribbon when pinched right in.

**Batch 2, cornrows and the short coily crop: in the game ([D-172](decisions.md#d-172--cornrows-and-the-short-coily-crop)).** December 28, 2026. Accepted by Serena the same day, including the closer cornrows below. Original batch beside CH-11: [cornrows](../experiments/player-yarn/look-cornrows.jpg), [crop](../experiments/player-yarn/look-crop.jpg). The pictures were made before the last thinning.

- **The head:** [`scalp.py`](../experiments/player-yarn/scalp.py) closes the skin over the whole skull and gives it new ears, because the old ones were a crescent made to sit in hair. It writes `player-scalp-skin.bin` (.38 MB, .16 more than the skin it replaces). All styles now use this scalp. Skin more than doubles in area, so pass `feltSkin` `fibres: FIBRES * 2.1` with it, or the wool thins on the face.
- **Original hair files, light:** cornrows .53 MB and 65,000 triangles, crop .61 MB and 81,000.
- **Checked:** the four accepted styles rebuild byte for byte. In all seven movements (`sway.mjs`, which now takes hair without bones) nothing goes into the sweater or hands, except about 1 point in 10,000 for a moment as you sit.
- **Checked in the hosted build on a phone-sized screen:** both in the garden, on your page from the front and back, the live change between them, and hair colours changed live. No page errors.
- **Not checked:** a real phone, frame rate and memory, the six skins between.
- **If the phone struggles with the crop:** its coils hide most of the scalp's wool, so that wool could go.
- **Different from the sheet:** the bun shows less from the three-quarter view. The sheet's coils and plaits are fuzzier close up. Its hair has darker gaps and brighter tops. The sheet shows only one view, so the front, side and back are our reading.

**Closer cornrows · accepted and in the game.** [CH-11 page 1 beside Deep, Light and Very light](../experiments/player-yarn/cornrows-review/comparison.jpg). Serena, December 28, 2026, on the revised rows: "That did the trick! Approved" Serena said of the [earlier pictures](../experiments/player-yarn/look-cornrows.jpg), "currently it looks like the doll is balding because the gaps between the braids are too wide."

- In `cornrows` in [hair.py](../experiments/player-yarn/hair.py), fourteen plaits now start along the hairline and eight behind the ears and at the nape. They start fuller, widen across the crown and narrow as they meet the bun. Keep the thin scalp lines, clear ears, short hairs drawn into each row, three strands and low wound bun. No changes to the scalp or other styles.
- The sheet gives one three-quarter view. The model shows less bun at that angle. Its braid ends are blunter and the yarn looks smoother. Some partings disappear near the bun, especially on Deep.
- From main `f245171c`, sculpted and packed, then baked with the existing cornrows settings in isolation. [Review files](../experiments/player-yarn/cornrows-review/) include the full hair, light hair and its matching shade. The light hair is 73,099 triangles (0.58 MB) against 73,352 for box braids. Studio views use that light hair in dark brown. In `sway.mjs` on the packed hair, only Sit registered an overlap at 0.67 s (rounds to 0.00% of sampled points). No phone test.
- The three files in `assets/residents/` and its `light/` folder match the review files byte for byte.

**Batch 3 · loose curls and soft waves, accepted and in the game ([D-173](decisions.md#d-173--loose-curls-and-soft-waves)).** Serena approved both r02 pictures. The left side of the waves has two extra strands underneath. No background pixels remained in the patched areas in the front, three-quarter and close studio checks of the light copy.

- In the locally hosted Test room build, [curls](../experiments/player-yarn/game-curls-r02.jpg) and [waves](../experiments/player-yarn/game-waves-r02.jpg) from front, side and back on Deep and Light in Honey brown, Dark brown and Natural black. The darkest tenth of the Honey brown side and back curls is within one grey level of r02. A little scalp shows between curls on Light. No physical phone or frame rate test.
- Light hair including wool totals 63,649 triangles for curls and 41,796 for waves. Neither registered penetration against the sweater or hands in the seven sampled movements in `sway.mjs`.
- **Later, loose curls only.** Give the tips around the outline a softer, flicked shape and smooth the coils up close. Keep the approved face framing.

**Batch 4 · bob and long straight, accepted and in the game ([D-174](decisions.md#d-174--long-straight-and-hair-as-a-shell)).** December 29, 2026. Both are in the game and picked in the Test room. Serena approved both.

- **In the locally hosted Test room build,** [bob](../experiments/player-yarn/game-bob.jpg) and [long straight](../experiments/player-yarn/game-straight.jpg), front, side and back, on Deep and Light in all three dyes, with no page errors.
- **Speed on a real phone isn't measured.** She hasn't said how smoothly they run.

**Bob, r02.** [Beside CH-11](../experiments/player-yarn/look-bob.jpg) · [grey](../experiments/player-yarn/look-bob-grey.jpg) · [running, sitting, kneeling](../experiments/player-yarn/look-bob-moving.jpg).

- **Rebuilt as a shell** in the same outline: 22,472 triangles, .27 MB (r01, all ropes: 45,869, .41 MB, in Git at `1f72f3c`). It's the lightest style in the game, worn on the bare body.
- **Checked:** nothing goes into the sweater or hands in the seven movements or a fast turn, except about 1 point in 10,000 in the wave (.046). At most .21% of what shows from above is scalp, all along the parting, where dark wool covers it.
- **Different from the sheet:** the opening in the fringe is a little wider and starts higher. The ends are cut squarer. The sheet's brown falls between Honey brown and Dark brown.

**Long straight.** [Beside CH-11](../experiments/player-yarn/look-straight.jpg) · [grey](../experiments/player-yarn/look-straight-grey.jpg) · [running, sitting, kneeling](../experiments/player-yarn/look-straight-moving.jpg).

- **r02, December 29, 2026,** after Serena held both styles for four fixes: close the bare skin in front of the ear, seat the parting, make it truly long, and make it light enough for mobile Safari. She approved trying a shell with loose strands on top. The first version, all ropes, is in Git at `1f72f3c`.
- **Files:** beside the bob's, made by `build.py straight`. [`shell.py`](../experiments/player-yarn/straight/shell.py) makes the shape. Light: 27,010 triangles, .28 MB (r01: 61,564, .47 MB), where the older styles then ran from 33,034 (locs) to 80,983 (crop). It's worn with the whole scalp and its own ears, like the cornrows.
- **Game code:** `hair-sway.js` now knows the rest of the back, only for hair that reaches past the shoulder blades (`LONG`, `WAIST`). None of the hanging styles in the game do, so they move as before. `hair-sway.test.js` covers it. To undo it, revert that file, its line in `player-hair.js` and the test.
- **Checked:** nothing goes into the sweater when she kneels or plants. In the wave, about 1 point in 1,000 touches the sleeve or hand for a moment (.071 deep). Sitting brushes a sleeve (.021, 1 in 10,000). Against green in 28 views, only stray pixels through the hair itself. The bob still builds byte for byte.
- **Not checked:** speed on a real phone, the six skins between.
- **Different from the sheet:** longer, as she asked. The strands are finer, as she asked. The hair in front of the ear and below it falls forward to the chest, and the rest goes behind the shoulder. The crown is a little flatter. Kneeling, the ends stand a little off her back on one side.

**Lighter textured hair, accepted ([D-175](decisions.md#d-175--lighter-curls-coils-plaits-and-locs)).** Eight styles thinned from their approved full models, [before and after](../experiments/player-yarn/look-lighter.jpg). Numbers and the way back are in the decision. Checked at rest, running and kneeling. Serena approved all eight lighter styles on iPhone. She observed two brief pauses while running in Box braids. No device trace identifies a cause. The older light files are in Git history only. Keep the full models for baking.

**Live swap regression (8ef49d4a).** Serena’s iPhone screenshots show Box braids with rings alone, a bare Short coily crop and only fine lines for Cornrows. Chromium drew the yarn before the fix, so the Safari cause remains unconfirmed. Live swaps now prepare the incoming pieces together through the camera as at startup. A failed draw keeps the previous style and shadow. The approved hair files and colours are unchanged.

**Accepted on iPhone Safari (D-176), December 29, 2026.** All 11 hairstyles swap cleanly in place, with no refreshes, no missing yarn and smooth movement. Long straight has Serena's final approval. The buns come from `cd game && node tools/buns.mjs && node tools/bake-light.mjs player-hair-buns`, which extracts the CH-10 hair from the light model in Head coordinates.

**Fade, shaved head and five dyes: accepted, December 29, 2026 ([D-177](decisions.md#d-177--fade-shaved-head-and-five-more-dyes)).** The original checklist is retired. Numbers, checks and differences are in the decision.

**Crimson: accepted on iPhone Safari, December 29, 2026 ([D-178](decisions.md#d-178--crimson)).** [Garden comparison](../experiments/player-yarn/game-crimson.jpg). Its checklist is retired. The picker and colour control stay.

- **To remake:** `hair.py fade` or `shaved`, `pack.mjs`, then `cd game && node tools/bake-light.mjs player-hair-fade`. Put the new hashes in `game/build.mjs` and `design/looks.json`.
- **Game code:** `NAP_THINS`, `hollowed` and `hollowFor` in `render/player-hair.js`. Dyes in `core/you.js`.
- **Next:** the first six outfits, [2.19](build-plan.md#phase-2--the-first-friends). More hair is 3.13. The single-page build has about 8 KB left under its limit, so make room before adding models.

## 2.19 · First six outfits

**Kit 1, the Star Sweater: accepted on iPhone Safari, December 29, 2026 ([D-179](decisions.md#d-179--the-wardrobe)).** Its checklist is retired. The clothes picker, poses and Clothes test stay. [Her phone's numbers](../experiments/player-outfits/phone-baseline.md) are the baseline for the other five.

- **Weight.** The outfit is 36,683 triangles against an allowance of 36,759, plus 7,104 of loose wool: 43,787 in all. It's 976,776 bytes, and its shadow 9,254. Dressed, with buns, she draws slightly fewer triangles than in the lavender.
- **Where it is.** Made by [make.py](../experiments/player-outfits/star-sweater/make.py) with the shared [cloth.py](../experiments/player-outfits/cloth.py). Run `finish.sh` beside it to rebuild, then update the fingerprints in `game/build.mjs`. `studio.py` photographs it on a plain ground. Worn through [player-outfit.js](../game/src/render/player-outfit.js). Registry: `OUTFITS` in `core/you.js`. [Beside the art](../experiments/player-outfits/star-sweater/beside-art.jpg), [moving](../experiments/player-outfits/star-sweater/moving.jpg), [record](../experiments/player-outfits/star-sweater/asset-record.json).
- **Checked in Chromium.** Seven clips, bed, an apple in the hand, marmalade on the sleeve and Look Closer. Eight hairstyles (buns, crop, curls, bob, straight, waves, braids, locs) and four skins (very light, light, medium, deep), not every pairing. Bones: 3,200 points across four clips landed within 0.0000001 of where her bones put them (allowed: 0.001). The clip runs on through a change. Quick taps, no download, a torn file, a missing bone, a moved bind and clothes that never draw each left her in what she had on. A missing shadow file falls back to the clothes casting their own. After six changes, memory came back to the same figure. The outfit holds about 12 MB while it's worn.
- **On her phone.** 161 to 259 ms to change into it, with one pause of 124 to 169 ms, then the same speed as the lavender. Memory rises 12.5 MB at the first change and stays there. No errors. The pause is known and accepted.
- **Not photographed:** the other four skins and five hairstyles.

**Kit 2, the Blue Jumpsuit, accepted by Serena on iPhone Safari.** Checklist retired, controls retained. [Phone report](../experiments/player-outfits/phone-baseline.md) on game-0d1e987f26, 88–102 ms into blue, 7.1 MB above lavender, zero errors.

- **Weight.** 19,860 triangles against the 36,759 allowance, plus 6,315 of loose wool: 26,175 in all, 17,612 fewer than the sweater. The file is 737,244 bytes, its shadow 6,264.
- **Where it is.** [make.py](../experiments/player-outfits/blue-jumpsuit/make.py), with the same `finish.sh`. [Beside the art](../experiments/player-outfits/blue-jumpsuit/beside-art.jpg), [moving](../experiments/player-outfits/blue-jumpsuit/moving.jpg), [record](../experiments/player-outfits/blue-jumpsuit/asset-record.json). The wardrobe is unchanged but for one thing: an outfit can say how bright its brass is. The sweater still builds byte for byte the same.
- **Straight from one outfit to another, in Chromium.** Lavender, sweater and jumpsuit in all six directions, the clip running on through each. The shadow refits every time. Of four quick taps the last won, and with the download cut off she kept the sweater on. Three rounds of all three came back to the same memory each time: 7.0 MB more than lavender for the jumpsuit, 12.5 for the sweater. Speed there means nothing for a phone.
- **Looked at.** Seven clips, bed, an apple in the hand, marmalade over the cuff, noon, dusk and night. Collar against bob and long straight standing, waving, running, sitting and kneeling. Also buns, crop, waves, locs, braids and curls in some poses, and very light, light, medium and deep skin. Not photographed: the other four skins and five hairstyles.
- **Differences from the sheet.** Her own shoes stay on. Her body is wider, so the legs are shorter and rounder. The shaded side of the denim goes a deeper navy in the garden.
- **Small things left alone.** Sitting, the belt tails tuck partly into the lap. A few side stitches scatter at a deeply bent knee. In the wave, a sliver of the bob can show through the raised cuff.

**Kit 3, Green Overalls, accepted by Serena on iPhone Safari, December 29, 2026** (game-9838414d0f, `c00e047f`). Checklist retired. Clothes, pose, hand and camera controls and the Clothes test remain. [Serena’s phone report](../experiments/player-outfits/phone-baseline.md) on that build recorded 63–88 ms into green, 31.0–33.4 fps in the green samples and 372.6 MB every time, 4.4 MB above lavender. No errors.

- **Source.** [Pattern](../experiments/player-outfits/green-overalls/make.py) adapted from Kit 2 at `fa795253`, shared cloth.py, finish.sh and fold reduction. [Turnaround beside the garden](../experiments/player-outfits/green-overalls/beside-art.jpg), [motion](../experiments/player-outfits/green-overalls/moving.jpg), [record and hashes](../experiments/player-outfits/green-overalls/asset-record.json). Run finish.sh then refresh the two game/build.mjs hashes and the look ledger. No skin supplement. The closed wrist linings and high cream neck cover the same edges as Kit 2. The rolls use its foot/shin blend to keep their overlap on the independent shoes.
- **Cost.** 41,033 triangles full, 20,647 plus 6,096 loose wool in play (26,743, 568 above blue), 1,428 in the shadow. Model and shadow are 464,032 and 8,664 bytes (448,077 and 7,253 compressed). Hosted only. Single page 16,770,742 bytes. No changes to the wardrobe, accepted models, hair or shoes.
- **Motion sheet.** Rows 1–7 show front, side and rear of Idle, Walk, Greeting, Sit, Jog, KneelDown and Plant. Rows 8–14 sample early, middle and late in Greeting, Plant, KneelDown, Sit, Jog, Walk and Idle, including below the hems. Rows 15–20 show bob, waves, straight, locs, braids and crop in Greeting and Plant on Deep skin. Last row is the clay check. Chromium software rendering. The X follows the shirt, with one diagonal raised where they cross. Outer strap edges were lowered over the sleeve caps after the first fit. The pocket star follows the bib, seat pockets stretch in Sit and knee stitches bend at their ends.
- **Live checks.** Chromium, 375 × 547 touch viewport, software rendering. Only the chosen outfit and shadow downloaded at launch. All 12 directions among lavender, sweater, jumpsuit and overalls while Jog time advanced, with a matching shadow each time. All seven poses in both orders, apple in hand and released, Look Closer and back, upstairs into bed under the quilt. With buns, 131,299 player triangles in this garden versus 149,203 in lavender. Once scenery settled, 620.37 MB versus 616.00 MB, an extra 4.37 MB (blue 7.02, sweater 12.48). These are retained picture and shape counters, not peak process memory or iPhone timings.
- **Clothes test.** Keeps the four selected outfit and lavender cycles, then goes directly to each other kit and back. A software frame outlasted the two-second sample and left a released mesh in the previous draw list. Count after redraw, keeping the timing window intact. All four starting choices restored in a simulated slow draw. Via More on game-9838414d0f, 14 rows and zero errors. One lavender timing row had too few frames on the software renderer, but its memory and triangles were counted. Green returned to 620.4 MB after each peer. The phone report measures settled memory, leaving peak staging memory unknown.
- **Accepted differences.** Her build makes the legs shorter and wider than the sheet. The independent shoes remain. Moss turns pale in direct sun and olive in shade. The rolled sleeve can meet hair in the wave, especially the bob, braids and locs. Long straight covers most of the X. No hair edits or narrowing of sleeves to hide contact.

**Kit 4, [Star Hoodie](build-packets/2.19-04-star-hoodie.md), approved by Serena on iPhone Safari** (cf06c0a5, game-3892e604d5). Checklist retired, controls retained. [Phone report](../experiments/player-outfits/phone-baseline.md) shows 476 ms first change, 114–287 ms thereafter, 373.0 MB each time (+4.9), zero errors. Lavender started at 20.4 fps, so compare within this run.

- [Pattern](../experiments/player-outfits/star-hoodie/make.py) and dyes at `70b51201`, adapted from Kit 3 with shared cloth.py. Rebuild with finish.sh and refresh game/build.mjs and design/looks.json. [Foundry record and hashes](../experiments/player-outfits/star-hoodie/asset-record.json), [beside the sheet](../experiments/player-outfits/star-hoodie/beside-art.jpg). Her own shoes, hands, scalp and hair stay. The neckline has a higher inner lining than the drawing, covering the under-chin yarn. Shorter, wider legs on CH-10. No supplement or sneakers.
- 35,555 full triangles. In play, 15,292 plus 5,634 loose wool = 20,926, 5,817 fewer than green. Shadow 794. Model and shadow 476,904 and 4,844 bytes (462,628 and 3,969 compressed). Hosted only. Single page 16,770,882 bytes with 6,334 spare.
- [Motion check](../experiments/player-outfits/star-hoodie/moving.jpg) from decoded light meshes, baked scalp and the game’s sway solver. Flat inspection lighting, without nap or material maps. Crop rows are Idle, Walk, Greeting, Sit, Jog, KneelDown and Plant. Each has front, side, rear, then early, middle and late obliques including below the cuffs. Five longer cuts each have early, middle and late samples through Idle, Walk, KneelDown, Plant and Greeting. Independent PlayCanvas studio checks include the crop in Idle, Walk, Greeting and Sit. These samples cannot rule out brief contacts between frames.
- **Hosted checks.** game-3892e604d5 in Chromium, 375 × 547 touch viewport. Only the chosen garment and matching shadow loaded at entry. All 20 swap directions during Jog with advancing clip time and fitted shadows, all seven pose selections in both orders, Walk with apple grip, release on leaving Walk, Look Closer and return. Stepping the room clock confirmed the bed settled with the quilt fully raised. The camera was still moving in the capture, so check the sleeping fit on phone. More → Clothes test returned 16 rows and zero game errors, ending in the hoodie. A separate simulation verified the order and restoration from all five starts. Four lavender cycles still come first.
- **Limits.** This cloud machine timed out on one concurrent cold hoodie draw. An isolated harness suppressed WebGL draws between captures for the swap and control checks. These establish application state, resource accounting and live binding. They cannot establish seamless rendered frames, device speed or peak staging memory. The initial lavender timing sample had no result. With buns, the player counters read 120,508 triangles in the hoodie and 144,229 in lavender. After scenery settled, picture and shape memory returned to 353.71 MiB in the hoodie and 348.84 in lavender (+4.88 from unrounded values, green +4.37).

- **Build checks.** Both GLBs and their record passed Foundry checks. The change hook timed out at two minutes. All 188 selected tests passed when run directly from game with `node --test $(node ../.claude/hooks/check-changes.mjs --list)` before integration.

### Build learning · Star Hoodie

- **Hood and sleeves.** Kept the turned bag and lip on Spine, with a tapered front roll and less bulk around the wrist than Kit 3. Lowering the hood flat or changing hair would lose the approved outline. The new player-outfit test checks the rear projection through both exports. Straight hair hides most of the fold. Waves, bob, braids and locs can touch it, and the raised sleeve comes close to the ends. For Kit 5 check both short hair over the back opening and moving lengths over the straps.
- **Seams and relief.** Continuous side seams replace individual knee stitches. Keep the fold reduction and anchor details to the surface before lifting them. The pocket follows the belly, compresses above the lap and keeps the two mouths. The knotted ends stay beside the star. Use that weight transfer on the pinafore embroidery, then inspect the skirt from below through the rise. The trouser pattern does not prove skirt clearance.

- **Dyes and bands.** Compared with CH-15 at dry noon. Kept a greyer sage than the overalls and a separate rib texture for the bands. It reads paler in sun and deeper olive in shade. The rib texture adds memory even with fewer triangles. The canvas comparison omits the CSS sky, and the companion overlaps one rear shoe. Check both sides on Safari.

### Preparation · December 29, 2026

Verified directly against surveyed main `16eda8f72388a917e20b1db6a664760c4359adbe`. Through `8692471ccce0ee1eedf9db255aa799bf8cdee617` only the [reference index](../concept-art/wardrobe/outfit-turnarounds/README.md), manifest and twelve originals were added. Checked all twelve SHA-256 and Git blob identities against that manifest and reviewed both views of each source pair alongside all five CH-12/15 pages and their plans. No missing files. The [design list](game-design.md#hair-and-clothes-to-choose-from) defines membership. Use this build order and [shared skill and snapshot instructions](../asset-foundry/make-outfit/SKILL.md).

1. [Star Sweater](build-packets/2.19-01-star-sweater.md)
2. [Blue Jumpsuit](build-packets/2.19-02-blue-jumpsuit.md)
3. [Green Overalls](build-packets/2.19-03-green-overalls.md)
4. [Star Hoodie](build-packets/2.19-04-star-hoodie.md)
5. [Golden Pinafore](build-packets/2.19-05-golden-pinafore.md)
6. [Embroidered Cardigan](build-packets/2.19-06-embroidered-cardigan.md)

**Feasible with a foundation proof.** Start with the sweater because it covers most of the same areas as default. Reuse trousers and sleeve fitting before tackling the hood, then qualify exposed skin and skirt motion before pleats. The original Blue Jumpsuit turnaround and Serena's details override CH-15 for that outfit only, including its chambray sleeves, cream throat, single left star, buckle, two tails and cuffed indigo legs. Collection footwear and accessories stay separate. The default remains available. Leave getting dressed (2.17), additional clothing and actual shoe/accessory slots (3.13) for their rows.

**What the build must solve.** Full and light player-bare are hairless but dressed. Skin, knit, cloth and shoes share Body primitives. Light has Fuzz.1 Knit, full also has Fuzz.2 Knit. Inspect Loose wool separately. The 36,759 comparison counts only knit, trousers and knit fuzz. The scalp file's nine named influences cover Head and hand/forearm chains only. Kit 5 needs new skin and removable baked data. Earlier collars and cuffs may expose gaps too. Both GLBs carry the same 22-joint hierarchy and seven clips. Hair hangs from Head. No garment binding, layer ownership, shadow refresh, disposal, live picker or Safari qualification has been proven. The skill proposes how to test these before multiplying assets.

Plan for the hosted build to fetch just the chosen garment. The single-page build already embeds hair and has very little room. Measure before promising parity, keep default usable offline and expose only available choices. Preserve D-176 hair swaps, all 13 styles, eight skin tones and nine dyes. The snapshot scaffold samples the existing default only. No outfit models, estimated fit dimensions, mobile acceptance or deployment are part of preparation.

**Scaffold evidence.** Hosted and single-page builds passed locally (16,769,077 bytes for the latter, 8,139 spare). The focused change hook passed seven test files. Chromium/SwiftShader showed default Greeting front with straight/lilac before framing refinement. A tree obscured the first side shot. After applying foliage clearance to the outfit camera, checked Sit side with deep/bob/rose and KneelDown back with shaved/honey. The companion can overlap a sole. Check foot seams in motion with an unobstructed camera too. Unbuilt star-sweater exits 2 without a capture. These checks do not establish device performance.
