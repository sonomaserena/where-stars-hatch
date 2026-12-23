# ARC-018 — The Nest | Exterior r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-23 at the founder's request ("Yes write the plan, and keep the yarn strand"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `ARC-018-exterior`, required; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (no room is ever shown).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/ARC-018-exterior-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. This is the first art for the Nest, and ARC-018 is its new register number.
- Structured brief: [ARC-018-exterior-r01.json](ARC-018-exterior-r01.json). Panel guide: [ARC-018-exterior-r01.guide.json](ARC-018-exterior-r01.guide.json).
- Source revision: `6298b45`. Decisions D-101, D-103, D-105, D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

Mrs. Birdsong has two chairs and a telescope on a bare hill, and no home. [D-101](../../../design/decisions.md#d-101--the-nest-and-where-the-angler-goes) gives her one, called the Nest, and asks for approved art before anything is built. This is that art.

Serena asked for a house that is "cute cozy and birds nest themed without being ridiculous". **The rule that keeps it from being ridiculous: nothing on the house is shaped like a bird.** No beak, no wings, no giant egg, no bird weathervane, no birdhouse gable. It looks like something a bird could have built. It's tucked out of the wind, woven from whatever was lying about, and lined with something soft.

It has to stand near two buildings that are already approved without being mistaken for either. The cottage has rose shingles, a lavender door and a round window on the right as you face it. The Little Bakery has golden thatch and a striped awning. The Nest has a brown wound roof, a robin's-egg door and its round window on the left.

Sources, inspected by Claude Code on 2026-12-23:

- `concept-art/places/LM-04-building-kit.png` (`9e8ddae8…23aece4`): the woven wattle, cream felt wall, round window, round-topped door, crooked stovepipe, doorstep stone and materials the house is built from.
- `concept-art/places/LM-06-little-bakery.png` (`38724b3c…18605e`): how a small building sits among the others, and the golden thatch to stay away from.
- `concept-art/places/ARC-001-exterior-r01.png` (`98a57c39…7fe36`): the cottage, for scale and for what the Nest must not repeat.
- `concept-art/characters/CH-02-mrs-birdsong.png` (`9e590a51…ddff7f`): her two wound buns, lavender sweater, rose yarn, sage trousers, boots and seasonal hats.
- `concept-art/characters/CH-03-button.png` (`4fb3e949…d488c8`): Button, for the size of his hole and his peg.
- Written: D-101 and D-103; [Volume I, Mrs. Birdsong](../../../design/narrative/Volume-I-Founding-Residents.md); [game design](../../../design/game-design.md) §3, §7 and "Squares become sweaters"; the hill's layout in `game/src/core/world.js`.

### 2. What is already settled

- **Small, round and low,** behind the two chairs. The telescope looks the other way, out from the hill, and keeps all of its sky.
- **The slippers stand on the doorstep.** They're enormous, and nobody explains them. No caption, note or label anywhere on this sheet says whose they are.
- **The house gives nothing away.** There is never a second shadow in the window, or a light on while she's out. No second cup, coat, chair or name appears anywhere on it.
- **No room is ever shown.** Not through the window, not through the door, not in a diagram. The cottage stays the game's only interior.
- **When it rains she reads inside with the window lit.** Some evenings she asks you in, the little one too, and the door closes behind you.

### 3. The design

**The bank.** The house is sunk into a grassy bank. Grass and small wildflowers grow up both sides and right over the back, as high as the eave. From behind it's mostly hill, with a brown swirl and a stovepipe on top.

**The weave.** The bottom half is a deep basket of split willow on short stakes, as thick as a rolled quilt and a bit untidy, with ends sticking out. Its rim isn't level. It dips under the window and rises toward the door.

**The walls.** Cream felt, gently swelling, sitting down inside the weave. They have a scatter of very faint honey-brown speckles, few enough to miss at first. It's an egg in a nest, and nobody has to say so.

**The roof.** Soft brown thatch wound round and round into one loose, slightly lopsided coil, like one of her buns. Its last turn tucks under itself at the crown. There's no peak and no ball on top. The low eave comes down like a hat pulled over the ears.

**The yarn.** Birds steal thread, and so does she. A few loose ends of her own yarn are worked into the coil: lavender, rose and a little sage.

**Your yarn (D-105).** Whenever she finishes a scarf or a tiny hat for your little one, the leftover strand turns up in the roof. It's made of the two colours the yarn was wound in, twisted together. New strands go in beside the old ones, starting low on the coil near the door, where you'd see them on your way past. They never come out. A new house has only her own few ends, and a well-loved one has a good many of yours. It should still look like a thatched roof with yarn in it, never a ball of yarn.

**The door.** Round-topped planks in robin's-egg blue, a little worn at the edge, right of centre. It's the only blue on the house. It has a plain brass ring, and no star, since the paired stars belong to the cottage. It opens inward, onto a heavy lavender wool curtain hung just inside to keep out the draught. The curtain is why nobody sees the room.

**The window.** One deep round window on the left, like the hole in a nesting box, in a thick honey-wood ring with no crossbars. It has a linen curtain inside. Lit, the linen glows and shows only a soft shadow: two buns, a bent head, an open book. Unlit, it's plain linen.

**Button's hole.** High up between the door and the right edge of the wall, close under the eave, there's a small round hole with a honey-wood peg beneath it. It has no door, no light, and nothing written on it.

**The stovepipe.** One crooked tin pipe with a little cap, coming up through the back right of the coil. It smokes when she's home with the kettle on, and only then.

**The doorstep.** One flat, mossy stone, with the enormous slippers side by side to the left of the door. When she's home, her own small brown boots stand beside them, so you can tell from the path whether she's in.

**The four seasons** collect in the weave and on the coil. Spring brings petals and a few sprigs. Summer brings the longest grass and clover. Autumn leaves catch in the willow. In winter the snow settles on the coil in one round cap, like her pompom hat, and the yarn ends poke through.

**Size.** These are starting proportions beside a 1.7 m doll, not measurements of anything built: 3.6 m across the weave, eave at 1.9 m, top of the coil at 2.9 m, stovepipe to 3.2 m. The door opening is 0.95 m wide and 1.8 m high. The weave is 1.0 m high, dipping to 0.85 m under the window, which is 0.9 m across. Button's hole is 0.16 m across and 1.65 m up.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 4 and `modules` 5, furniture hidden; states with `seasons` 4, `states` 4 and `settings` 2. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text or glyphs and all show the same house.

**Page 1 — The house on the hill**

- **Front** (supplied; `elevations.elevations.front`): Front outline on level ground: the lopsided coil, the low eave, the wall, the uneven rim of the weave, the round window left, the round-topped door right of centre, Button's hole high at the right with its peg, the stovepipe behind right, the doorstep stone, and the bank rising at both sides.
- **Side** (supplied; `elevations.elevations.side`): The house's right side at the same scale: the bank climbing from the doorstep at the front to the eave at the back, the coil above it, and the stovepipe toward the rear.
- **Rear** (supplied; `elevations.elevations.rear`): From behind at the same scale: one grassy bank up to the eave, with the coil and the stovepipe above it. No window or door.
- **The Nest** (generate; `elevations.elevations.three-quarter`): The whole house at a doll's eye height, seen from its front left in soft neutral daylight: a small, low, round house sunk into a grassy bank, its thick untidy willow weave holding faintly speckled cream felt walls, a brown thatch roof wound into one loose lopsided coil like a knitted bun, a few ends of lavender, rose and sage yarn worked into it, one deep round honey-wood window on the left with plain linen behind it, a round-topped robin's-egg blue plank door right of centre with a brass ring, a tiny round hole with a peg high under the eave at the right, a crooked tin stovepipe at the back, and a flat mossy doorstep with one pair of enormous felt slippers. Unlit, no smoke.
- **Where it sits** (supplied; `elevations.plan.floor-plan`): Plan from above of the hilltop: the round house as one plain filled circle with nothing drawn inside, its bank, the doorstep, the path to the door, and in front of it the two chairs, the small table, the lamp and the telescope with an arrow showing it looks away from the house. Placement is provisional.
- **How it's tucked in** (supplied; `elevations.section.section`): Side profile of the outer shell and the slope only: doorstep, weave, wall, eave, coil and the bank against the back. The inside is one flat blank tone.
- **What it's made of** (generate; `elevations.section.cutaway`): A close piece of the front wall and eave with its layers peeled back one behind another like cloth: willow weave outside, then cream speckled felt, then a thick lining of pale wool, and the thatch coil resting on top. The wool fills the piece from edge to edge, with no opening and no room behind it.
- **She's home** (generate; `elevations.scale.with-resident`): Mrs. Birdsong standing on the path in front of the blue door in her lavender sweater, her head just under the top of the door, Button on the peg beneath his little hole, the two chairs and the telescope on the grass in front of the house.
- **Beside the others** (supplied; `elevations.scale.comparison`): Three outlines on one ground line with a 1.7 m doll: the cottage, the Little Bakery and the Nest, the Nest clearly the smallest and lowest, each roof a different shape.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): The house taken apart, bottom to top: grassy bank, doorstep stone, willow weave, felt wall with its openings, door and window ring, Button's peg, thatch coil, yarn ends, stovepipe. Each is a separate piece.
- **Weave and wall** (generate; `construction.joins.join-1`): Close view of the uneven rim of the willow weave, split ends sticking out, the speckled cream felt swelling up from inside it.
- **Under the eave** (generate; `construction.joins.join-2`): Close view of the low thatch eave curving down over the felt wall, soft and thick, with Button's small round hole and its honey-wood peg tucked beneath.
- **Your strand** (generate; `construction.joins.join-3`): Close view of the lowest turn of the brown thatch coil near the door, with one two-coloured strand, butter yellow and soft lavender twisted together, threaded in and out of the thatch and its frayed end left loose, beside an older plain rose end.
- **Grass over the back** (generate; `construction.joins.join-4`): Close view of turf and small wildflowers growing up against the weave and reaching the eave.
- **The blue door** (generate; `construction.modules.module-1`): The round-topped robin's-egg plank door closed in its honey-wood frame, worn at the edge, with a brass ring and no emblem.
- **The round window** (generate; `construction.modules.module-2`): The deep round window in its thick honey-wood ring, plain linen drawn behind the glass, the weave dipping beneath it.
- **The wound roof** (generate; `construction.modules.module-3`): The brown thatch coil on its own from above and to one side, one loose spiral with its end tucked under at the crown, and a few lavender, rose and sage yarn ends.
- **The stovepipe** (generate; `construction.modules.module-4`): One crooked tin stovepipe with a small cap, standing in a short collar of thatch, a thin curl of pale smoke.
- **The doorstep** (generate; `construction.modules.module-5`): The flat mossy stone with one pair of enormous soft felt slippers, and beside them one pair of small brown felt boots with cream stitching.
- **Door and curtain** (supplied; `construction.openings.door-swing`): The door opening inward from the doorstep, with the wool curtain hung across just inside it so that the opening is always covered.
- **Openings** (supplied; `construction.openings.openings`): The three openings to one scale, with their heights from §3: the door, the round window and Button's hole.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places on the house where separate pieces go: seasonal petals, leaves and snow, the player's strands from the lowest turn near the door outward, the slippers, the boots, Button's perch.
- **What moves** (supplied; `construction.attachment.moving`): The door, the door curtain, the smoke, the glow and shadow behind the linen, loose yarn ends in the wind, and Button at his hole. A still version of each for reduced motion.

**Page 3 — The year, the day and the yarn**

- **Spring** (generate; `states.seasons.season-1`): The same view of the house in spring: pale pink petals and a few fresh sprigs caught in the weave, new grass and small flowers on the bank.
- **Summer** (generate; `states.seasons.season-2`): The same view in high summer: long grass and clover leaning over the eave, the thatch sun-warmed.
- **Autumn** (generate; `states.seasons.season-3`): The same view in autumn: rust and gold leaves caught in the willow and on the turns of the coil, the grass going honey-coloured.
- **Winter** (generate; `states.seasons.season-4`): The same view under snow: one round cap of snow on the coil like a pompom hat, yarn ends poking through, snow along the rim of the weave, the doorstep swept.
- **She's out** (generate; `states.states.state-1`): The same view on a clear dusk: window dark, no smoke, only the enormous slippers on the step, and Mrs. Birdsong away at the telescope in front.
- **Reading in the rain** (generate; `states.states.state-2`): The same view in steady rain: the round window glowing honey-gold with one soft shadow on the linen, two round buns bent over an open book, smoke from the stovepipe, the small brown boots beside the slippers.
- **You've been asked in** (generate; `states.states.state-3`): The same view on a blue evening: the door shut, the linen glowing warm and quite plain with no shadow on it, smoke curling up, the small brown boots beside the slippers, the chairs outside empty.
- **The door open** (generate; `states.states.state-4`): The same evening a moment earlier: the blue door swung inward on a heavy lavender wool curtain that fills the whole doorway, warm light only along the curtain's edge, Mrs. Birdsong on the step holding the edge of it for a player doll and their fox hatchling.
- **A new friend's roof** (generate; `states.settings.setting-1`): The roof and door from the same front left, closer in: a brown thatch coil with only four or five short yarn ends of lavender, rose and sage.
- **A well-loved roof** (generate; `states.settings.setting-2`): Exactly the same view much later: the same brown coil, still plainly thatch, now with about a dozen two-coloured strands of peach, sage, butter and lavender threaded through its lower turns, thickest near the door.
- **Production notes** (`states.production-notes.text`): Sizes and placement are provisional. No room is ever shown. One shadow at most in the window, and no light or smoke while she's out. Strands are separate pieces, added one at a time and never removed.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Willow weave | `#A46B21` | Sampled from the woven-wattle fence on LM-04; not final |
| Speckled cream felt | `#FAD9B4` | Sampled from the felt swatch on LM-04; not final |
| Nest-brown thatch | `#A47244` | Sampled from the shaded side of her bun on CH-02; not final |
| Robin's-egg paint | `#8FBDB6` | Proposed: a lighter, bluer version of LM-04's muted teal (`#768078` as sampled); not final |
| Honey wood | `#EDA343` | Sampled from the honey wood swatch on LM-04; not final |
| Lavender yarn | `#A6778C` | Sampled from the knit swatch on CH-02; not final |
| Rose yarn | `#D47B6F` | Sampled from the ball of yarn on CH-02; not final |
| Sage yarn | `#8D7A4B` | Sampled from her trousers on CH-02; not final |

The art's warm light pulls every sampled colour toward honey. Read each by its name as well as its number.

### 6. Review gate

- Nothing on the house is shaped like a bird, and no egg is drawn. If the first thing you notice is a joke, it's wrong.
- At a glance it isn't the bakery (golden thatch) or the cottage (rose shingles, starred lavender door, window on the right).
- The house is the same in every panel: window left, door right of centre, Button's hole at the right, stovepipe behind right.
- No room is visible anywhere. The open door shows only the curtain.
- There's never more than one shadow in the window, and none at all while you're inside. No light or smoke while she's out.
- The slippers appear without a word about them.
- The roof still looks like thatch in "A well-loved roof", and the two-coloured strands can be told from her own plain ends.
- No text in generated panels.
- Review once, then file.

## Open items

- Non-blocking: exactly where the house stands on the hill, and its final size, wait for a try-out in the game with the chairs, lamp, telescope and paths in place.
- Non-blocking: how many strands the roof can hold before it stops looking like thatch, and what happens after that, is settled in the build.
- Non-blocking: her boots need to exist as a separate pair for the doorstep.
- Non-blocking: what someone sees if their first visit is late at night is still open from D-101, so no small-hours panel is drawn.
- Non-blocking: palette values are sampled or proposed from accepted art and are not final.

## Image-generation brief

A small, low, round storybook house called the Nest, handmade in felt, willow, thatch and yarn, sunk into a grassy hillside so that turf grows up over its back. The bottom half is a thick, slightly untidy basket of woven split willow with an uneven rim. Cream felt walls with very faint honey-brown speckles sit down inside it. The roof is soft brown thatch wound into one loose, lopsided coil like a knitted bun, low over the walls, with a few stray ends of lavender, rose and sage yarn worked into it. Facing the house, there is one deep round window on the left in a thick honey-wood ring with linen behind it, a round-topped plank door in robin's-egg blue right of centre with a brass ring, and a tiny round hole with a wooden peg high under the eave at the right. A crooked tin stovepipe rises at the back right. A flat mossy doorstep holds one pair of enormous felt slippers. It should look like something a bird could have built, but nothing on it is shaped like a bird: no beak, wings, eggs, bird ornaments or birdhouse shapes. The roof is brown, never golden, and the door has no star. Show the same house in four seasons; at dusk, unlit; in the rain with one shadow of a woman with two buns reading; on an evening with the window glowing plain; and with its door open on a heavy lavender curtain that hides everything inside. Never show a room. Two matched views of the roof show a few plain yarn ends, and later about a dozen two-coloured strands of peach, sage, butter and lavender threaded into the lower turns near the door. Soft neutral light, matte visible fibre, parchment ground for studies. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. D-101's rules for the house, the accepted cottage, bakery, building kit and Mrs. Birdsong all stay as they are. The artwork came later the same day and is recorded below. The game hasn't changed.

## Generation and review record

- **Founder artistic verdict: approved, December 23, 2026.** "Those are freaking fantastic the face that you thought up to make the roof look like a nested version of Mrs. Birdsongs hair is WILD. Definitely approved push it to main".
- Claude Code painted 22 panels with ElevenLabs, on the founder's plan and at her direction, using this plan and her approved sheets for the building kit, the bakery, Mrs. Birdsong, Button, the player and the fox. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/ARC-018-exterior-r01.drawings.py), [Studio job](../../../studio-agent/jobs/ARC-018-exterior-r01.job.json)).
- The editable sheet, with all 33 pictures at full size, is in the Studio's shared Projects as `ARC-018-exterior-agent-20261223-213016`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/ARC-018-exterior-r01.png` (elevations, plan and section): 4620535 bytes, SHA-256 `6339c4fc4334489aeb8925d7f90f5b2836c74db46afb1da5e45b7e94ebfc21a0`.
- `concept-art/places/ARC-018-exterior-r01-page-2.png` (construction, modules and fit): 6271834 bytes, SHA-256 `92437d70f13359e8c2eca386175dd3649cddfa48d53f269a85435574ba80fe96`.
- `concept-art/places/ARC-018-exterior-r01-page-3.png` (seasons and states): 10176746 bytes, SHA-256 `ccb12fea3f1190d305e90179e486f9a1e9b42ec8c463e85d8df08dc4407dfcfe`.

**Where the approved art differs from the plan above, the art leads (D-075).** She was told about all three before she approved.

- In winter the snow lies along every turn of the roof, not in one round cap.
- Up close the roof reads as wound yarn more than straw. That's the look she praised, so build it that way.
- On the well-loved roof, the strands are spread fairly evenly and show as short tufts.

This is concept art. Its size, its place on the hill, its model and how it runs in the game are all still to be tested.
