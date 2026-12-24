# LM-03 — Paths, rests and waymarks | Supplement r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Yes and start the paths, rests and waymarks"), as part of "Move to the 8 conditional and 1 optional concept sheets (one at a time) left in the Art Studio. You'll use ElevenLabs for art generation." Those messages also select this conditional sheet and authorize generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `LM-03-supplement`, conditional, selected by the founder on 2026-12-24; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (there is no room).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/LM-03-supplement-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. It adds to `concept-art/places/LM-03-paths-rests-and-waymarks.png` (`f2029f4c…8a4b408e`), which stays the reference for how every piece looks.
- Structured brief: [LM-03-supplement-r01.json](LM-03-supplement-r01.json). Panel guide: [LM-03-supplement-r01.guide.json](LM-03-supplement-r01.guide.json).
- Source revision: `558ba49`. Decisions D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

The approved sheet shows every stone, seat and signpost on its own, and one clearing with a bench. Its signboards are blank. It never shows a place where the path divides, what a ribbon or a stack of stones is telling you, or how you find the path when leaves or snow have covered it. This sheet draws those things.

It also settles one mix-up on the approved sheet. The scale strip calls the pink axolotl "Clover". Clover is a child of about ten. The axolotl is a hatchling, and a hatchling is 0.60 of the player's height, as the strip says.

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/LM-03-paths-rests-and-waymarks.png` (`f2029f4c…8a4b408e`): the look of every piece.
- `concept-art/characters/CH-18-identity-turnaround-r01.png` (`fd830957…cd70c783`): the Cartographer.
- `concept-art/characters/CH-23-identity-turnaround-r01.png` (`5750e6b3…e15fee19`): Clover.
- `concept-art/companions/CH-07-hatchling-turnaround-r01.png` (`67540598…bdf2f0e2`): the axolotl hatchling.
- `concept-art/environment/WLD-013-anatomy-motion-r01.png` (`400fe7e1…65d24719`): the moon-coloured beetle.
- `concept-art/environment/COL-011-overview-r01.png` (`5ed17982…959aef81`): stepping stones, dry, wet and frosted.
- Written: [game design](../../../design/game-design.md), "More places" and "Curiosity in the world"; [Volume II, the Cartographer and Clover](../../../design/narrative/Volume-II-Wider-Community.md).

### 2. What stays exactly as accepted

- Flat rounded rosy stepping stones, low in short grass with a step of grass between them, and mossy grey-lilac edge stones in three sizes.
- Warm brown earth path with flowers along its edge.
- A signpost with a square walnut post, a little pointed top and three cream boards, each cut to an arrow.
- Three mossy stones stacked big to small, with white flowers at the foot.
- A short square walnut post with a teal knitted ribbon tied round it, a cream star stitched on each tail.
- A square walnut lantern post with a straight arm and brace. One brass lantern with amber glass and cream stars hangs from it by a ring.
- The two-seat bench with rounded sage boards, honey-wood arms and a yellow star-flower; the log seat, the stump seat and the low stone wall seat; the honey-wood timber step with brass pegs.

### 3. What is new

**Pictures on the boards.** The signs have no words. Each board has one small picture carved into it and rubbed with colour: a fish for the dock, an apple for the orchard, a round house with a curl of smoke for home. A small child can read them, and so can anyone in any language.

**What each waymark says.** A board tells you where a path goes. A ribbon tells you the path carries on, even if you can't see it just now. Three stacked stones tell you this is a good place to stop and look.

**The lunch sign.** One low board, knee high and a little crooked, with a sandwich carved on it, cut corner to corner. It points at the nearest place to sit. Nobody has owned up to it. The Cartographer has a very good view of it from the wall.

**Under a stone.** Tip up one of the edge stones and there's a hollow in the earth with a moon-coloured beetle in it, waiting for the night.

**A turning.** The stepping stones come to one wide stone, and there the path divides in two. The signpost stands in the grass between.

**Finding the path.** The stones stay a little proud of the ground so leaves settle round them. After rain the grass between them holds puddles. Snow sinks over each stone and leaves a soft dimple. The ribbon shows above all of it. After dark, the lantern reaches the next stone.

**Footprints.** In snow you leave them, two kinds, side by side.

**The sizes.** Beside a 1.7 m doll, the signpost is 2.1 m high and the lantern post 2.6 m, with the foot of its lantern at 2.0 m, clear of every head. The ribbon post is 1.1 m, the stacked stones 0.7 m, the lunch sign 0.6 m. The seats are 0.4 to 0.5 m high. A stepping stone is 0.8 m across with a 0.2 m gap. A timber step rises 0.15 m. The earth path is 1.6 m wide, room for two side by side. These are starting proportions, not measurements.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 3 and `modules` 4, furniture hidden; states with `seasons` 2, `states` 5 and `settings` 2. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text, letters or numbers. The only pictures on signs are the carved fish, apple, house and sandwich.

**Page 1 — Where the path divides**

- **Front** (supplied; `elevations.elevations.front`): Outline of one resting place from the path: the lantern post, the bench facing us with its star-flower, a tree beside it, the signpost, edge stones and stepping stones in front.
- **Side** (supplied; `elevations.elevations.side`): Outline of the same resting place from the side at the same scale: the bench in profile, the signpost edge-on, the lantern post, and two timber steps going up a low bank.
- **Rear** (supplied; `elevations.elevations.rear`): Outline from behind at the same scale: the bench's plain back, the signpost and the lantern post in reverse order.
- **The turning** (generate; `elevations.elevations.three-quarter`): Golden late afternoon at a place where a stepping-stone path divides in two: in the near middle one wide flat rosy stone, and just beyond it, in the wedge of grass between the two ways, the signpost, square walnut post with a little pointed top and three cream arrow boards, the top one carved with a small fish and pointing left, the middle one carved with an apple and pointing right, the lowest carved with a small round house with a curl of smoke and pointing left; the left path runs down between mossy edge stones under a big golden-leaved tree, the right path climbs two honey-wood timber steps and goes over the round green curve of the little planet, with three stacked mossy stones at the top against a lavender-pink sky. Nobody there.
- **From above** (supplied; `elevations.plan.floor-plan`): Plan from above of a turning and its resting place: the path in, the wide stone, the two ways out, signpost between them, bench facing the path, lantern post, stone wall seat, stump, log, ribbon post and stacked stones. Placement is provisional.
- **Across the path** (supplied; `elevations.section.section`): A cut straight across the path and up the bank: turf, a stepping stone set nearly flush in the earth, an edge stone, two timber steps let into the bank with their pegs, and a doll climbing them.
- **Under a stone** (generate; `elevations.section.cutaway`): One mossy grey-lilac edge stone on plain parchment, tipped up on its side edge, the turf cut away below it like a slice of cake to show dark felt earth, pale thread roots, and a small smooth hollow where the stone sat with one moon-coloured beetle resting in it: lavender felt wing-cases with gold crescents, stars and stitching, dark cocoa head and legs.
- **The Cartographer at lunch** (generate; `elevations.scale.with-resident`): The Cartographer, exactly as approved, sitting on the low mossy stone wall seat in warm afternoon shade, eyes closed in contentment, holding half a big sandwich cut corner to corner in both hands, the other half on a folded cloth beside them, map tube on their back; at their knee stands the lunch sign, a small crooked cream arrow board on a short walnut peg, carved with a sandwich, pointing along the wall.
- **How big it is** (supplied; `elevations.scale.comparison`): One ground line: a 1.7 m doll, the lantern post, the signpost, the ribbon post, the stacked stones, the lunch sign and a hatchling.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): The signpost taken apart: post, pointed top, three boards with their carved pictures, pegs; then the ribbon and its post, the three stacked stones, the timber step with its two pegs, and the lunch sign.
- **A carved board** (plate joins; `construction.joins.join-1`): Close view of one cream painted arrow board fixed to the square walnut post and held by one round brass peg, a small fish carved in it and rubbed with teal.
- **The ribbon's knot** (plate joins; `construction.joins.join-2`): Close view of the teal knitted ribbon tied once round the walnut post, two tails hanging, a cream star stitched on each, the wood worn smooth beneath.
- **Stone on stone** (plate joins; `construction.joins.join-3`): Close view of where the top stone of a stack sits on the middle one, a cushion of gold-green moss between them and one ladybird on the edge.
- **The signpost** (plate pieces; `construction.modules.module-1`): The whole signpost alone, three cream arrow boards carved with a fish, an apple and a round house with a curl of smoke.
- **The lunch sign** (plate pieces; `construction.modules.module-2`): The low crooked lunch sign alone, one cream arrow board on a short walnut peg, carved with a sandwich cut corner to corner, a tuft of grass at its foot.
- **Two steps up** (plate pieces; `construction.modules.module-3`): Two honey-wood timber steps let into a low grassy bank, brass pegs at each end, a mossy stone at either side.
- **A turning** (plate pieces; `construction.modules.module-4`): Five rosy stepping stones in short grass, one leading to a wide middle stone and the way dividing in two beyond it.
- **Places to sit** (supplied; `construction.openings.door-swing`): Side outline of one doll sitting in turn on the bench, the wall, the stump and the log, feet on the ground each time.
- **Ways through** (supplied; `construction.openings.openings`): From above, the earth path wide enough for two dolls side by side, the stepping stones one at a time with clear grass either side, and nothing standing in the way.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places where separate pieces go: boards on the post, the lantern on its arm, the ribbon on its post, seats, snow on tops and boards.
- **What moves** (supplied; `construction.attachment.moving`): Ribbon tails lifting, a lantern swinging, leaves blowing over a stone, a ring spreading in a puddle, light growing in the glass. A still version of each for reduced motion.

**Page 3 — Keeping to the path**

- **The long way round** (generate; `states.seasons.season-1`): Spring morning on the far side of the little planet: the stepping-stone path curves in from the left, passes the log seat, the stump seat and the low stone wall under pink blossom trees, goes by the short post with its teal ribbon, and slips away over the round green horizon at the right beside three stacked stones; petals on the stones, soft lavender-blue sky.
- **Going home in snow** (generate; `states.seasons.season-2`): Blue dusk, deep soft snow over the same kind of path: two lantern posts already lit along it, throwing round gold pools, the teal ribbon bright above the snow, and two sets of footprints going away from us side by side, a doll's boots and a hatchling's small round feet, toward one tiny warm lit round window far off over the curve of the planet. Nobody in sight.
- **A fine morning** (plate path; `states.states.state-1`): The ribbon post beside three stepping stones going away through short grass, soft early sun.
- **Under leaves** (plate path; `states.states.state-2`): The same view in autumn, red and gold leaves drifted over the grass, the tops of the stones still showing.
- **After rain** (plate path; `states.states.state-3`): The same view after rain, stones dark and shining, a round puddle in the grass in front of them with the sky in it, the ribbon wet and hanging straight.
- **Under snow** (plate path; `states.states.state-4`): The same view under smooth snow, a soft round dimple over each stone, a cap of snow on the post and the teal ribbon bright below it.
- **After dark** (plate path; `states.states.state-5`): The same view at night, warm lantern light from outside the picture falling across the nearest stones and the ribbon, deep indigo beyond.
- **Which way?** (generate; `states.settings.setting-1`): Tall picture from behind: the player, with their big dark brown yarn bun and plum embroidered jacket, and the pink axolotl hatchling beside them, both looking up at the tall signpost where the path divides; the player points toward the apple board's way and the hatchling gazes up at the fish.
- **Counting rings** (generate; `states.settings.setting-2`): Tall picture: Clover, exactly as approved, crouched beside the stump seat in dappled sun, one finger on the pale rings, tongue between their teeth in concentration, a small notebook open on their knee, the stepping-stone path curving away behind.
- **Production notes** (`states.production-notes.text`): Sizes and placement are provisional. Signs carry pictures, never words. A ribbon always marks a path that carries on. Every seat takes a doll. Lanterns keep a steady light.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Rosy stone | `#DFB09C` | Sampled from the stepping stones on LM-03; not final |
| Moss | `#8D8848` | Sampled from the green palette chip on LM-03; not final |
| Walnut post | `#BC682E` | Sampled from the signpost on LM-03; not final |
| Board cream | `#F6DAC0` | Sampled from the cream palette chip on LM-03; not final |
| Ribbon teal | `#698984` | Sampled from the ribbon waymark on LM-03; not final |
| Sage paint | `#828868` | Sampled from the sage wood swatch on LM-03; not final |
| Lantern brass | `#AA6D1A` | Sampled from the brass swatch on LM-03; not final |
| Path earth | `#D19C7C` | Sampled from the earth path on LM-03; not final |

The art's warm light pulls every sampled colour toward honey. Read each by its name as well as its number.

### 6. Review gate

- Beside the approved sheet, every post, stone, seat, ribbon and lantern is plainly the same one.
- No sign has a word, a letter or a number on it.
- The fish, apple, house and sandwich can each be told apart at a glance and at a small size.
- The five pictures of the ribbon post are one place.
- You can find the path in all five, and in the snow.
- The Cartographer, Clover, the player, the axolotl and the beetle match their sheets.
- The planet curves.
- Review once, then file.

## Open items

- Non-blocking: the carved pictures and what each waymark means are new here. If the founder approves the art, they become how the trails work.
- Non-blocking: pictures for the other places, such as the hill, the Moon Garden and Lanternwood, are still to be drawn. They follow the same rule: one plain picture, no words.
- Non-blocking: who carved the signs is left open. Bramble would be the natural guess.
- Non-blocking: the sandwich is only a picture. No food, inventory or quest comes with it.
- Non-blocking: where the turnings and seats go on the planet waits for a try-out in the game.
- Non-blocking: palette values are sampled from accepted art and are not final.

## Image-generation brief

The footpaths of a tiny storybook planet, handmade in felt, wool, wood, stone and brass, exactly matching the approved Paths, Rests and Waymarks sheet. Flat rosy stepping stones low in short grass; mossy grey-lilac edge stones; square walnut posts; cream arrow boards; a teal knitted ribbon with stitched cream stars; three mossy stones stacked big to small; honey-wood timber steps with brass pegs; a sage-green bench, a log, a stump and a low stone wall to sit on; brass lanterns with cream stars. New here: each signboard has one small carved picture, a fish, an apple or a round house with a curl of smoke, and never a word. Show the place where the path divides; a beetle asleep under a tipped stone; the Cartographer at lunch on the wall beside a small crooked sign carved with a sandwich; close studies of a carved board, the ribbon's knot and moss between stacked stones; the signpost, the lunch sign, two timber steps and a turning in the stones; the path in blossom time and going home through snow with two sets of footprints; one stretch of path in sun, leaves, rain, snow and dark; the player and an axolotl hatchling choosing a way; and Clover counting the rings on a stump. The planet curves. Steady soft light, matte visible fibre, parchment ground for studies. No text.

## Handoff

Saved with its brief and guide, approved and pushed. The artwork came later the same day and is recorded below. The approved paths, Cartographer, Clover, axolotl, beetle and path-kit sheets all stay as they are. No game change.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Do you approve this sheet, so I can file it as accepted art and start the Little Bakery?", she answered "Yes and start the Little Bakery".
- Claude Code painted 19 panels with ElevenLabs, at her direction, from this plan and her approved sheets for the paths, the Cartographer, Clover, the axolotl and the moon-coloured beetle. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/LM-03-supplement-r01.drawings.py), [Studio job](../../../studio-agent/jobs/LM-03-supplement-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `LM-03-supplement-agent-20261224-021151`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/LM-03-supplement-r01.png` (elevations, plan and section): 4841931 bytes, SHA-256 `d78c36482ac89738e07dd7b70a3898a349b90fcf29b6ae31b12ddf0e9ecb4d7f`.
- `concept-art/places/LM-03-supplement-r01-page-2.png` (construction, modules and fit): 5844638 bytes, SHA-256 `931e7bfad13e3f527532e802ea63d488dd7941954b5adc8f32919277ed9180d1`.
- `concept-art/places/LM-03-supplement-r01-page-3.png` (seasons and states): 10342021 bytes, SHA-256 `5ccf2da569c3fa7a9daf85c808109fb44c9be5e2c85bf9da1a71f7da5a8b664a`.

**Where the approved pictures differ from one another.**

- In the close-up on page 2, the fish is a carved outline and its board has one brass peg. On the whole signpost the fish is solid teal and each board has two pegs. She was told before she approved. Follow the whole signpost when it's built.
- On the older approved sheet, the size strip calls the axolotl "Clover". She was told that this sheet treats that as a slip: Clover is the child, and the axolotl is a hatchling.

This is concept art. Its sizes, its models and how it runs in the game are all still to be tested.
