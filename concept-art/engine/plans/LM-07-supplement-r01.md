# LM-07 — Grove and Hollow | Supplement r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Yes and start the grove and hollow"), as part of "Move to the 8 conditional and 1 optional concept sheets (one at a time) left in the Art Studio. You'll use ElevenLabs for art generation." Those messages also select this conditional sheet and authorize generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `LM-07-supplement`, conditional, selected by the founder on 2026-12-24; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (nobody lives here).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/LM-07-supplement-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. It adds to `concept-art/places/LM-07-grove-and-hollow.png` (`94ed5d89…038cb9da`), which stays the reference for both places.
- Structured brief: [LM-07-supplement-r01.json](LM-07-supplement-r01.json). Panel guide: [LM-07-supplement-r01.guide.json](LM-07-supplement-r01.guide.json).
- Source revision: `d34aeaa`. Decisions D-029, D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

The approved sheet shows two places side by side, the Whispering Grove and the Mushroom Hollow. It doesn't say how you get from one to the other, or why they share a page. This sheet joins them into one place with an upstairs and a downstairs. In the grove you look up. In the hollow you look down.

It also settles two things later sheets changed. The whispering tree got its own approved sheet, with green leaves and a strong arch, and the fairy ring got one too.

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/LM-07-grove-and-hollow.png` (`94ed5d89…038cb9da`): both places, the pale leaves, the log and the stump.
- `concept-art/environment/T05-species-turnaround-r01.png` (`9bd514c4…e3172ea5`): the whispering tree. It is the later sheet, so it leads for the tree's shape and size.
- `concept-art/environment/BOT-037-habitat-composition-r01.png` (`47812072…a7b662db`): the broken ring of mushrooms and its open path.
- `concept-art/environment/COL-036-overview-r01.png` (`b3d6f54f…5c424b2d`): the six kinds of mushroom.
- `concept-art/characters/CH-25-identity-turnaround-r01.png` (`f95e21dd…a832915b`) and `concept-art/characters/CH-25-expressions-r01.png` (`221e19cb…30145f6b`): Fern.
- `concept-art/characters/CH-23-identity-turnaround-r01.png` (`5750e6b3…e15fee19`): Clover.
- `concept-art/companions/CH-07-hatchling-turnaround-r01.png` (`67540598…bdf2f0e2`): the axolotl hatchling.
- Written: [game design](../../../design/game-design.md), "More places", the tree's lines and "The step that's too tall"; [The Living Rhythm](../../../design/living-rhythm.md); [Volume II, Fern](../../../design/narrative/Volume-II-Wider-Community.md); [Volume III, AE-15](../../../design/narrative/Volume-III-A-Living-Community.md).

### 2. What stays exactly as accepted

- One whispering tree: a long curved trunk leaning far to one side, a broad fan of mossy roots, separate flat pads of leaves with sky between them, and a clear arch underneath. No face, and no knothole that could be mistaken for one.
- The hollow's mossy fallen log, its wide old stump with growth rings, ferns, violet-grey stones, and the broken ring of mushrooms with a bare patch in the middle.
- A pale open path in and out of both, never blocked.
- Fern's mushroom hat, and Fern's manners.
- Only the lilac Mooncap can glow, softly, and only on some nights. There are no mushrooms in winter.

### 3. What is new

**Why the tree leans.** The stump and the log in the hollow were once one great tree, the whispering tree's neighbour. When it came down, a long time ago, it left a gap in the leaves above, and light came in. The whispering tree has been leaning into that light ever since. Nobody in the game says so. It can be seen by anyone who stands on the stump and looks up.

**Upstairs and downstairs.** The grove sits on a low bank. The hollow is a dip about 0.9 m below it. The tree stands at the edge and leans out over the hollow, so its highest leaves are above the stump.

**The root stairs.** Three of the tree's own roots cross the bank and make steps down, worn smooth on top. The highest is taller than the others. A hatchling will want to climb it and won't manage. The path also goes round by a gentle slope, so nobody ever has to use the steps.

**What a whisper looks like.** The leaves are green on top and pale as moon-pearl underneath. When the air is still the tree is green. When a breeze comes, the leaves turn over and a pale patch travels slowly through the crown. You can see it whispering with the sound off. This lets both approved sheets be right about the leaves.

**Two worn places.** On the biggest root, facing the light, are two smooth dips side by side. One fits a person and the other fits a hatchling.

**Fern's knees.** In the moss beside the stump are two round dents, a knee's width apart. They're always there, whether or not Fern is.

**Winter places.** The mushrooms disappear in winter. Where each one stood, Fern sets a smooth pebble, so that nobody treads on somebody who isn't up yet. The pebbles make the same broken ring. By spring they've been put back in a small pile by the log.

**Under the moss.** One long root goes down from the whispering tree, through the bank, and rests against the old stump's root.

**The sizes.** The first sheet makes the tree five or six player heights and the tree's own later sheet makes it just under three. The later sheet leads: for a 1.7 m doll the tree is 4.9 m tall and 5.8 m across, with 2.1 m clear under its arch. The stump is 2 m across and 0.6 m high. The log is 0.7 m thick. The two lower steps are 0.25 m each and the top one 0.4 m. These are starting proportions, not measurements.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 3 and `modules` 4, furniture hidden; states with `seasons` 2, `states` 5 and `settings` 2. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text, letters or numbers.

**Page 1 — Upstairs and downstairs**

- **Front** (supplied; `elevations.elevations.front`): Outline of the whole place: the tree on its bank at the left, leaning right over the dip; three root steps; the ring, stump and log below at the right.
- **Side** (supplied; `elevations.elevations.side`): Outline from the hollow end at the same scale: stump in front, steps behind it, the tree foreshortened above.
- **Rear** (supplied; `elevations.elevations.rear`): Outline from behind at the same scale: the bank on the right, the tree leaning left.
- **Upstairs and downstairs** (generate; `elevations.elevations.three-quarter`): The whole place on a breezy late afternoon. At upper left, on a low mossy bank, the whispering tree leans far out to the right over the hollow, some pads of leaves green and others turned over and pale. Three big smooth roots make steps down the bank. Below at the right, in a shallow dip, the broad old stump, the mossy fallen log, ferns, and a broken ring of small mushrooms round a bare patch. A shaft of gold light comes through the gap above the stump. A pale path runs round by a gentle slope. Nobody in sight.
- **From above** (supplied; `elevations.plan.floor-plan`): Plan: the bank edge, tree and roots, root steps, slope path, ring, stump, log, Fern's knees, the two worn places, and the dotted edge of the leaves reaching over the stump.
- **Through the bank** (supplied; `elevations.section.section`): A cut through bank and hollow: the tree at the left, steps, the dip, the stump, the gap in the leaves with light coming down, and one long root underground.
- **Under the moss** (generate; `elevations.section.cutaway`): The bank cut open like a slice of cake, on plain parchment: layers of felted moss, brown cloth earth and stones; the foot of the whispering tree at the left above; the old stump at the right; underneath, one long root from the tree running down and coming to rest against the old stump's root; fine cream threads from the mushrooms between them; one field mouse asleep in a round leaf-lined pocket.
- **Good afternoon** (generate; `elevations.scale.with-resident`): Fern, exactly as approved, kneeling in the moss beside the old stump, leaning forward to be introduced to one small red-capped toadstool, one hand politely on their chest, delighted.
- **How big it is** (supplied; `elevations.scale.comparison`): One ground line: a 1.7 m doll, the tree, the stump, the log, a toadstool and a hatchling.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): The place taken apart: trunk and roots, leaf pad, bank, root steps, stump, log with shelf fungus, ring in three short arcs, fern, stones, pebbles.
- **The top stair** (plate joins; `construction.joins.join-1`): Close view of the highest root step, bark worn pale and smooth on top, moss left on its sides, one small paw print in the dust.
- **Both sides of a leaf** (plate joins; `construction.joins.join-2`): Close view of a twig with four felt leaves, two showing green tops, two turned over showing pale pearl undersides with stitched veins.
- **Fern's knees** (plate joins; `construction.joins.join-3`): Close view of two round dents side by side in deep moss at the foot of the stump, a small brass magnifying glass left lying between them.
- **The stump** (plate pieces; `construction.modules.module-1`): The broad old stump alone, stitched growth rings on top, moss round its foot.
- **The log** (plate pieces; `construction.modules.module-2`): The hollow mossy fallen log alone with two amber shelf fungi on its side.
- **Two worn places** (plate pieces; `construction.modules.module-3`): One great curved root alone with two smooth dips in it, a wide one and a small one beside it.
- **A piece of the ring** (plate pieces; `construction.modules.module-4`): One short curved row of mushrooms alone in moss: a red-capped toadstool, two cream buttons, a cluster of tiny brown ones, one golden chanterelle, one lilac Mooncap, unlit.
- **How a leaf whispers** (supplied; `construction.openings.door-swing`): Three small views: hanging still, lifting, turned over pale.
- **The way round** (supplied; `construction.openings.openings`): Side view of the two ways down: three root steps with sizes and a gentle slope, a hatchling at the bottom of the tall step.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places where separate pieces go: leaf pads on twigs, moss on roots, shelf fungus on the log, three arcs of ring, pebbles in winter, snow on limb, stump and log.
- **What moves** (supplied; `construction.attachment.moving`): The pale patch crossing the crown, light shifting on the stump, fern fronds nodding, a leaf coming down, the Mooncap's rim breathing. A still version of each for reduced motion.

**Page 3 — Looking up, looking down**

- **Look at this side** (generate; `states.seasons.season-1`): Autumn in the hollow, wide: Clover, exactly as approved, flat on their stomach in the leaves with their cheek almost on the ground, pointing up underneath a big golden chanterelle; Fern, exactly as approved, on hands and knees on the other side of it, twisting round to look, mouth open in a delighted "oh"; stump and mossy log behind, mushrooms everywhere, red and gold leaves, warm low light.
- **Not up yet** (generate; `states.seasons.season-2`): Winter, wide: snow in the hollow, the bare whispering tree leaning across the top of the picture with frost along its limb, the stump capped with snow; the ring drawn on the snow in smooth round pebbles; Fern crouching, setting down the last pebble with great care, breath showing.
- **Still** (plate day; `states.states.state-1`): Tall view up from the hollow to the leaning tree: stump and ring below, tree above, morning, no wind, every leaf green.
- **A breeze** (plate day; `states.states.state-2`): The same view, a wide band of leaves turned over and pale across the middle of the crown.
- **Rain** (plate day; `states.states.state-3`): The same view in soft rain, beads on the leaves and caps, a small snail on the stump.
- **Last light** (plate day; `states.states.state-4`): The same view at sunset, one long shaft of gold falling through the gap onto the stump.
- **Night** (plate day; `states.states.state-5`): The same view in deep blue moonlight, one Mooncap with a soft lilac rim, one moth.
- **Saving you a place** (generate; `states.settings.setting-1`): Tall picture: the axolotl hatchling, exactly as approved, sitting in the small worn place on the great root, looking up at pale leaves turning over; the larger worn place beside it empty.
- **The stair that's too tall** (generate; `states.settings.setting-2`): Tall picture: the same axolotl hatchling halfway up the top root step, tummy on the edge, back feet paddling in the air, frowning with effort; Clover crouched behind with both hands ready under its bottom, not quite pushing yet.
- **Production notes** (`states.production-notes.text`): One place, up and down. The tree has no face. Its whisper can be seen as well as heard. No mushrooms in winter, only pebbles. Nobody has to use the stairs. Nobody picks anything.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Dry olive | `#78834F` | The whispering tree's approved sheet; not final |
| Old wood | `#77513A` | The whispering tree's approved sheet; not final |
| Moss sage | `#91AA78` | House colour, used on the tree's sheet |
| Moon pearl | `#E8E4F5` | House colour, for the undersides of the leaves |
| Toadstool red | `#BF5832` | Sampled from the toadstool swatch on LM-07; not final |
| Stump cream | `#F8C18B` | Sampled from the stump's rings on LM-07; not final |
| Honey light | `#E8BD77` | House colour, used on the tree's sheet |
| Woodland dusk | `#584E70` | Sampled from the woodland palette on LM-07; not final |

### 6. Review gate

- It reads as one place on two levels, and the tree leans over the hollow.
- The tree matches its own sheet: strong lean, clear arch, separate pads, no face.
- The pale patch in a breeze is easy to see at a small size.
- The slope is as easy to find as the steps.
- The hollow is damp and friendly, never eerie.
- The five tall views are one view.
- Fern, Clover and the axolotl match their own sheets.
- No picking, eating or collecting of mushrooms. No words.
- Review once, then file.

## Open items

- Non-blocking: the fallen neighbour, the stairs, the two worn places, Fern's knees and the winter pebbles are new here. If the founder approves the art, they become part of the place.
- Non-blocking: whether anyone ever mentions the old tree waits for the writing. It shouldn't be explained on a first visit.
- Non-blocking: the two leaf colours are a proposal to bring LM-07 and T05 together. The tree in the game would need pale undersides.
- Non-blocking: the spiral and frilled mushrooms on the first sheet stay as they are and aren't redrawn here.
- Non-blocking: where the place sits on the planet, and how the dip works on a round world, wait for route tests.
- Non-blocking: sizes come from approved sheets that measure in player heights, and have not been tried in the game.
- Non-blocking: palette values are not final.

## Image-generation brief

One small woodland place handmade in felt, wool, cloth and wood, on two levels, matching the approved Grove and Hollow, Whispering Tree and Fairy Ring sheets. Upstairs, on a low mossy bank, an old whispering tree with a long curved trunk leans far out toward the light, its leaves green on top and moon-pearl pale underneath, separate flat pads with sky between them, no face. Three of its own roots make worn steps down. Downstairs, in a shallow damp dip, a broad old stump with stitched rings, a mossy fallen log, ferns, stones and a broken ring of small mushrooms round a bare patch. A gap of light above the stump. A gentle path goes round. Show it whole in a breeze; the bank cut open with the tree's root resting against the old stump's; Fern kneeling to be introduced to a toadstool; Clover and Fern looking underneath a chanterelle in autumn; Fern setting pebbles in the snow where the mushrooms were; one tall view through still air, breeze, rain, last light and night; an axolotl hatchling saving a place on the root, and the same hatchling stuck on a stair. Steady soft light, matte visible fibre, parchment ground for studies. No text.

## Handoff

Saved with its brief and guide, approved and pushed. The artwork came later the same day and is recorded below. The approved grove, tree, ring, mushroom, Fern, Clover and axolotl sheets all stay as they are. No game change.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Do you approve the Grove and Hollow as it stands, so I can file it and start on the wayside objects and small mysteries?", she answered "Yes".
- Claude Code painted 19 panels with ElevenLabs, at her direction, from this plan and her approved sheets for the grove, the whispering tree, the mushroom ring, Fern, Clover and the axolotl hatchling. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/LM-07-supplement-r01.drawings.py), [Studio job](../../../studio-agent/jobs/LM-07-supplement-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `LM-07-supplement-agent-20261224-023812`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/LM-07-supplement-r01.png` (elevations, plan and section): 5063503 bytes, SHA-256 `9915658a39b0a453b43ac8e2224c5e4e2a5b37dc7ef1871cf4407c35ee48782a`.
- `concept-art/places/LM-07-supplement-r01-page-2.png` (construction, modules and fit): 6229889 bytes, SHA-256 `eaaae678afee7c3999f0e95ff63a92ab840f97c592134e163ddad282036e54b9`.
- `concept-art/places/LM-07-supplement-r01-page-3.png` (seasons and states): 10620049 bytes, SHA-256 `b7288e7c6bb4cf9888033099534138c1fd9a7b6e02995e6ad45a7a83a71a2d2e`.

**Read these with the pictures.**

- Claude Code retouched two pictures of Fern by hand: some freckles in the autumn picture and a stray mark beside the cheek in "Good afternoon". Fern has no freckles on their own sheet.
- The turned-over leaves look cream or peach in warm light. The colour to follow is the Moon pearl swatch.
- The line drawings show the tree with fewer, plainer leaf pads than the paintings. Follow the paintings and the tree's own sheet for its shape.

This is concept art. Its sizes, its models and how it runs in the game are all still to be tested.
