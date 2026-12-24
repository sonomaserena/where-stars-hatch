# LM-02 — Lanternwood | Supplement r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Yes and start Lanternwood"), as part of "Move to the 8 conditional and 1 optional concept sheets (one at a time) left in the Art Studio. You'll use ElevenLabs for art generation." Those messages also select this conditional sheet and authorize generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `LM-02-supplement`, conditional, selected by the founder on 2026-12-24; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (there is no room).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/LM-02-supplement-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. It adds to `concept-art/places/LM-02-lanternwood.png` (`c37cdf1e…a43c71c7`), which stays the reference for how the wood looks.
- Structured brief: [LM-02-supplement-r01.json](LM-02-supplement-r01.json). Panel guide: [LM-02-supplement-r01.guide.json](LM-02-supplement-r01.guide.json).
- Source revision: `03d5534`. Decisions D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

The approved Lanternwood sheet shows the wood from the path at every hour and in every season. It never turns round. Nobody has seen the bench from behind, a whole tree, what lights a Glowbell, or how a lantern hangs. Its map marks a gap in the leaves for looking at the stars, and there's no picture of what you see through it. It has no sign of the Mothkeeper at work. This sheet draws only those things.

It also settles three places where the approved sheet disagrees with itself:

- On the map the bench has its back to the path. In the painting it faces you as you come in. The painting leads (D-075).
- The map's key says six lanterns and the map draws four. There are six.
- The Moonbell was designed after the sheet was painted, and the Field Journal says it grows here, after dark. Now it does.

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/LM-02-lanternwood.png` (`c37cdf1e…a43c71c7`): everything about the wood's look.
- `concept-art/characters/CH-19-identity-turnaround-r01.png` (`4158b684…a635d16a`): the Mothkeeper.
- `concept-art/environment/WLD-002-anatomy-motion-r01.png` (`e166ad30…430ac682`): the moth.
- `concept-art/environment/BOT-020-species-study-r01.png` (`0d6d261c…65cd4ec5`): the Moonbell.
- `concept-art/environment/BOT-029-species-study-r01.png` (`b15f3bdb…73eab185`): the moonleaf shrub.
- `concept-art/companions/CH-07-hatchling-turnaround-r01.png` (`67540598…bdf2f0e2`): the axolotl hatchling.
- `concept-art/places/PRP-008-light-and-mount-r01.png` (`159231b7…4b483c1d`): the lantern's hook and ring.
- Written: [game design](../../../design/game-design.md), "More places"; [The Living Rhythm](../../../design/living-rhythm.md); [Volume II, the Mothkeeper](../../../design/narrative/Volume-II-Wider-Community.md); the Field Journal's Moonbell page in `game/src/core/content.js`.

### 2. What stays exactly as accepted

- A small round clearing in old woodland, with a path of flat rosy stones laid in a ring round a patch of grass, and a short path leading in.
- Stout leaning trees with ridged brown felt bark flecked with gold thread. Big lobed felt leaves, olive and gold with lavender-pink among them, meet overhead.
- Six-sided muted brass lanterns with amber glass and one cream star on each side, each hung from a wooden shepherd's crook with a plum bow.
- Glowbells: tall arched stems, one hanging pink-and-cream bell each, lit from inside.
- One bench with rounded sage-green boards, honey-wood arms and posts, and a yellow star-flower on its back.
- Pale pink and white flowers with gold centres, silver-leaved moonleaf, and violet stones with moss.
- Deep indigo and lavender shadows, warm pools of lantern light, and a path you can always see.

### 3. What is new

**The bench from behind.** Plain sage boards with worn paint, two honey-wood crosspieces, and no star-flower. It stands on one broad flat stone just outside the ring, on the far side of the clearing, facing the path, so whoever is sitting there sees you coming.

**A whole tree.** A short fat trunk that leans, splits low into two arms, and carries one wide cloud of leaves. It has roots thick enough to sit against. By day a moth sleeps flat against the bark, and you could easily walk past it.

**What lights a Glowbell.** A soft round heart of golden wool on a short thread, hanging inside the bell like a clapper. The light comes through the petals. There's no flame, bulb or glass in it.

**A Glowbell's day.** By day the bell is drawn shut like a folded umbrella, with no light. At dusk it loosens. After dark it opens and lights. Moths visit. At first light it dims and folds again. This is a different flower from the Moonbell, which stands up instead of hanging, and holds a pale pearl in a lavender crescent.

**Looking up.** The leaves leave one ragged round hole over the middle of the grass. You lie down on your back and the whole sky is in it.

**The Mothkeeper at work.** Arms lifted, holding quite still, wide sleeves open. One moth has settled on a cuff, one is just arriving, and one is thinking about it. The moths come and go as they like.

**Winter.** Moths fly from spring to autumn, so in the snow there are none. The Moonbells are asleep too, only their leaves showing. The lanterns stay lit and the Glowbells still shine, each with a little cap of snow.

**The sizes.** Beside a 1.7 m doll, a lantern post is 2.7 m high and its lantern hangs with its foot at 2.0 m, clear of every head. The lantern is 0.45 m tall. Glowbells stand 0.6 to 1.0 m. The bench is 1.9 m wide, room for two, with a 0.5 m seat. The grass is about 6 m by 4.5 m, the ring of stones 0.9 m wide, and the gap in the leaves about 4 m across. These are starting proportions, not measurements.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 3 and `modules` 4, furniture hidden; states with `seasons` 2, `states` 5 and `settings` 2. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text or glyphs and all show the same wood.

**Page 1 — The wood from the other side**

- **Front** (supplied; `elevations.elevations.front`): Outline from the path: three trees and their joined leaves, two lantern posts either side, the ring of stones, and the bench on the far side facing us with its star-flower.
- **Side** (supplied; `elevations.elevations.side`): Outline from the side at the same scale: a tree at each end with leaves meeting above and a gap over the middle, two lantern posts, and the bench in profile at the right.
- **Rear** (supplied; `elevations.elevations.rear`): Outline from behind the bench at the same scale: the plain boarded back with its two crosspieces, lantern posts beyond, trees either side.
- **From behind the bench** (generate; `elevations.elevations.three-quarter`): Lanternwood at dusk seen from behind and to one side of its bench, a little above a doll's eye height: in the near right the plain back of the bench, rounded sage-green boards with worn paint, two honey-wood crosspieces, honey-wood posts and arms, standing on one broad flat stone; beyond it the oval of grass with its ring of flat rosy stepping stones all the way round, six brass star lanterns just lit on wooden crooks with plum bows spaced around the ring, and on the far side the short stone path leading out between two leaning trees toward open lavender evening; Glowbells and pale flowers along the edge, big olive and lavender leaves overhead. Nobody there.
- **From above** (supplied; `elevations.plan.floor-plan`): Plan from above: the grass, the ring of stones, the path in, six lantern posts, the bench on its flat stone just outside the ring, facing the path, trees round the edge, and a dashed line for the gap in the leaves. Placement is provisional.
- **Through the middle** (supplied; `elevations.section.section`): A cut straight through from the path to the bench: a tree at each side, leaves meeting overhead with the gap in the middle, two lanterns on their posts, a doll lying on the grass with a dashed cone of view up to the stars, and the bench.
- **Inside a Glowbell** (generate; `elevations.section.cutaway`): One Glowbell on plain parchment with the front of its bell folded back like a curtain, showing a soft round heart of glowing golden wool hanging inside on a short thread; the layered pink-and-cream felt petals thin enough to let the light through; the arched green stem and two broad leaves, and below the ground line a cut through dark felt soil showing a round bulb and pale wool roots.
- **The Mothkeeper at work** (generate; `elevations.scale.with-resident`): Night, close to one brass star lantern on its crook: the Mothkeeper, exactly as approved, standing quite still with both arms slowly lifted and wide indigo sleeves open like wings, lilac lining showing, heavy-lidded and quietly delighted; one lavender moth settled on a cuff, a second just landing on the other sleeve, a third circling the lantern.
- **How big it is** (supplied; `elevations.scale.comparison`): One ground line: a 1.7 m doll standing, a lantern post, a Glowbell, a Moonbell, the bench, and a hatchling.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): One lantern post taken apart and the clearing's separate pieces beside it: crook, bow, lantern, collar of leaves; then tree trunk, leaf cloud, ring stone, bench, bench stone and Glowbell.
- **Ring and hook** (plate joins; `construction.joins.join-1`): Close view of the curled wooden end of the crook with the lantern's single round brass ring hanging over it, the six-sided brass cap just below, the ring free to swing.
- **Where the post goes in** (plate joins; `construction.joins.join-2`): Close view of the foot of the wooden post going into the ground through a snug collar of small green felt leaves and moss, a violet stone leaning against it.
- **A moth asleep** (plate joins; `construction.joins.join-3`): Close view by daylight of ridged brown felt bark flecked with gold thread, and one lavender-and-cream moth asleep flat against it, wings folded down like a little tent, a gold crescent on the wing.
- **The tree** (plate pieces; `construction.modules.module-1`): One whole Lanternwood tree alone, short fat leaning trunk splitting low into two arms, thick roots, one wide cloud of big lobed olive and lavender leaves.
- **The bench from behind** (plate pieces; `construction.modules.module-2`): The bench alone seen from the back, plain rounded sage-green boards, two honey-wood crosspieces, honey-wood posts and arms, on its one broad flat stone.
- **A length of the ring** (plate pieces; `construction.modules.module-3`): Four flat rosy stepping stones set close together in a gentle curve, flush in short felt grass with a few tiny flowers in the gaps.
- **Two night flowers** (plate pieces; `construction.modules.module-4`): A Glowbell and a Moonbell side by side to show the difference: the Glowbell tall with its pink-and-cream bell hanging down and warm light inside, the Moonbell shorter, its two lavender crescent cups standing up, each holding a pale pearl.
- **Hanging a lantern** (supplied; `construction.openings.door-swing`): Side outline of the Mothkeeper lifting a lantern onto the crook with a long hooked pole, an arc showing the lift.
- **Ways through** (supplied; `construction.openings.openings`): From above, the ring of stones and the path in, clear all the way round with room for two dolls, one on the stones and one on the grass, and two places to lie down in the middle.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places where separate pieces go: lanterns on their hooks, moths on lantern caps, bark, bells and sleeves, seats on the bench, two places to lie on the grass, snow on leaves, lantern caps, bench and bells.
- **What moves** (supplied; `construction.attachment.moving`): Leaves lifting in a breeze, a lantern swinging on its ring, a bell opening, a moth circling, light growing in the glass. A still version of each for reduced motion.

**Page 3 — A night in the wood, and a winter**

- **The moths come back** (generate; `states.seasons.season-1`): The first warm evening of spring from the path: young pink leaves among the olive ones, petals on the stepping stones, the six lanterns lit, and a loose handful of lavender-and-cream moths drifting in toward them between the trees; the bench empty and facing us.
- **Under snow** (generate; `states.seasons.season-2`): The same view on a still winter night: snow along the branches, on the lantern caps, along the bench and between the stones, gold circles of lantern light on the white, a clump of Glowbells still shining, each with a small round cap of snow, and no moths at all.
- **Shut for the day** (plate night; `states.states.state-1`): One Glowbell in soft daylight, its bell drawn closed like a folded umbrella, pale and unlit.
- **Dusk** (plate night; `states.states.state-2`): The same Glowbell in lavender dusk, the petal tips loosening and one thread of gold light showing.
- **After dark** (plate night; `states.states.state-3`): The same Glowbell at night, fully open and glowing warm, its light falling on the two leaves below.
- **A visitor** (plate night; `states.states.state-4`): The same Glowbell at night, still glowing, one lavender-and-cream moth holding on to the rim of the bell, head up toward the light.
- **First light** (plate night; `states.states.state-5`): The same Glowbell in pale early morning, light nearly gone, petals folding in, two drops of dew.
- **Looking up** (generate; `states.settings.setting-1`): Lying on the grass and looking straight up at night: a ragged round window of big olive and lavender felt leaves lit warm from below by lanterns, and through it a deep indigo sky full of stars with a slim crescent Moon; at the bottom edge the tops of two heads side by side, the player's big dark brown yarn bun and the pink axolotl hatchling's frills.
- **An ordinary afternoon** (generate; `states.settings.setting-2`): Bright afternoon in the empty wood: seen from beside one of the trees: sun through the leaves in soft patches on the grass, lanterns unlit, Glowbells folded shut, the bench across the clearing, and one moth asleep on the bark of the nearest trunk.
- **Production notes** (`states.production-notes.text`): Sizes and placement are provisional. Moths come from spring to autumn, and never have to. Moonbells sleep in winter. Lanterns and Glowbells keep a steady light, with no flicker.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Felt bark | `#965B3C` | Sampled from the bark swatch on LM-02; not final |
| Olive leaf | `#7D7138` | Sampled from the green palette chip on LM-02; not final |
| Lavender leaf | `#A78597` | Sampled from the lavender palette chip on LM-02; not final |
| Muted brass | `#AD6C22` | Sampled from the brass swatch on LM-02; not final |
| Lantern glass | `#FCDD90` | Sampled from the painted glass swatch on LM-02; not final |
| Bell petal | `#F7D2A6` | Sampled from the stitched petal swatch on LM-02; not final |
| Plum bow | `#905764` | Sampled from the plum palette chip on LM-02; not final |
| Night indigo | `#4A486A` | Sampled from the indigo palette chip on LM-02; not final |

The art's warm light pulls every sampled colour toward honey. Read each by its name as well as its number.

### 6. Review gate

- Beside the approved sheet, it's plainly the same wood: the same trees, leaves, lanterns, bows, bench, bells and stones.
- The bench faces the path in every panel, and its back is plain.
- Every lantern has six sides and hangs by one ring.
- The Glowbell hangs down and the Moonbell stands up. Nobody could mix them up.
- The five moments of a Glowbell are one plant in one place.
- The Mothkeeper, the moths and the axolotl match their sheets. The Mothkeeper has sleeves, not wings.
- There are no moths and no open Moonbells in the snow.
- You can always see the path.
- Review once, then file.

## Open items

- Non-blocking: how the Glowbell shuts by day and what lights it are new here. If the founder approves the art, they become how the flower works.
- Non-blocking: the Glowbell isn't in The Living Rhythm's list of twelve flowers and has no Field Journal page. It stays part of the scenery unless the founder wants to add it.
- Non-blocking: the lantern here has six sides, as on this wood's own sheet. The lantern on PRP-008 has four and stays the dock's.
- Non-blocking: the wood's real size and its place on the planet wait for a try-out in the game.
- Non-blocking: palette values are sampled from accepted art and are not final.

## Image-generation brief

A small round clearing in an old storybook wood, handmade in felt, wool, wood and brass, exactly matching the approved Lanternwood sheet. Stout leaning trees with ridged brown felt bark flecked with gold thread; big lobed felt leaves in olive, gold and lavender-pink meeting overhead; a ring of flat rosy stepping stones round a patch of grass; six muted brass six-sided lanterns with amber glass and cream stars, hung from wooden shepherd's crooks with plum bows; tall arched Glowbells, each with one hanging pink-and-cream bell lit from inside; pale flowers with gold centres, silver moonleaf and violet mossy stones; one bench with rounded sage-green boards and honey-wood arms facing the path. Show the clearing from behind the bench at dusk; one Glowbell opened to show its golden wool heart; the Mothkeeper with arms lifted as moths settle on wide indigo sleeves; close studies of the hook, the foot of the post and a moth asleep on bark; the tree, the bench from behind, a length of path, and a Glowbell beside a Moonbell; the first moths of spring; the wood under snow with no moths; one Glowbell from shut by day to alight and folding again; the stars seen through the gap in the leaves; and a sunny afternoon with the lanterns out. Steady soft light, matte visible fibre, parchment ground for studies. No text.

## Handoff

Saved with its brief and guide, approved and pushed. The artwork came later the same day and is recorded below. The approved Lanternwood, Mothkeeper, moth, Moonbell, moonleaf, axolotl and lantern sheets all stay as they are. No game change.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Is this your Lanternwood?", she answered "Yes and start the paths, rests and waymarks".
- Claude Code painted 19 panels with ElevenLabs, at her direction, from this plan and her approved sheets for Lanternwood, the Mothkeeper, the moth, the Moonbell and the axolotl. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/LM-02-supplement-r01.drawings.py), [Studio job](../../../studio-agent/jobs/LM-02-supplement-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `LM-02-supplement-agent-20261224-015602`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/LM-02-supplement-r01.png` (elevations, plan and section): 5194138 bytes, SHA-256 `aa1b6e714ffff9975b06d846a23f3da78582b9c3b19f708705bcd7c670da2899`.
- `concept-art/places/LM-02-supplement-r01-page-2.png` (construction, modules and fit): 6121775 bytes, SHA-256 `62cd790623381f679ef0f785677a1350d52ef5e0b1fe2a90708963a0eba468b1`.
- `concept-art/places/LM-02-supplement-r01-page-3.png` (seasons and states): 10119251 bytes, SHA-256 `1697a2b707e51c9bc7b01423734d2f6249efcadf333595c6c0b60e8e7c773870`.

**Where the approved art differs from the plan or another sheet, the art leads (D-075).**

- Two of the moths around the Mothkeeper wear their crescent on the wing where the moth sheet puts a star. She was told before she approved. The [moth's own sheet](../../environment/WLD-002-anatomy-motion-r01.png) governs how a moth is built.
- The stretches of ring stones lie in a gentle line on page 2 and in a curve everywhere else. The curve is the one to build.

This is concept art. Its sizes, its models and how it runs in the game are all still to be tested.
