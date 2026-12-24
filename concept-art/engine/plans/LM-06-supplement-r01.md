# LM-06 — Little Bakery | Supplement r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Yes and start the Little Bakery"), as part of "Move to the 8 conditional and 1 optional concept sheets (one at a time) left in the Art Studio. You'll use ElevenLabs for art generation." Those messages also select this conditional sheet and authorize generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `LM-06-supplement`, conditional, selected by the founder on 2026-12-24; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (nobody can go in).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/LM-06-supplement-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. It adds to `concept-art/places/LM-06-little-bakery.png` (`38724b3c…ff18605e`), which stays the reference for how the building looks.
- Structured brief: [LM-06-supplement-r01.json](LM-06-supplement-r01.json). Panel guide: [LM-06-supplement-r01.guide.json](LM-06-supplement-r01.guide.json).
- Source revision: `34b9884`. Decisions D-066, D-075, D-101.

## Part 1 — Production specification

### 1. What this sheet is

The approved sheet shows the bakery from every side, in four seasons and four kinds of light. It never shows what is behind the half-door. The game design says you watch Mallow at work in a shallow alcove and can't go in, so that alcove is the whole of the bakery's life, and nobody has drawn it. This sheet draws it, along with the things that tell you from the path what kind of day Mallow is having.

It also brings Mallow up to date. The approved bakery sheet was painted before Mallow's own sheet was accepted. Their clothes here follow their own sheet.

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/LM-06-little-bakery.png` (`38724b3c…ff18605e`): the building.
- `concept-art/characters/CH-22-identity-turnaround-r01.png` (`d17b0ee9…eb716210`): Mallow.
- `concept-art/characters/CH-22-expressions-r01.png` (`4092ada3…3d96721f`): Mallow's faces, bowl, tray and recipe book.
- `concept-art/characters/CH-20-identity-turnaround-r01.png` (`289d51d5…a719170a`): Juniper.
- `concept-art/characters/CH-21-identity-turnaround-r01.png` (`68adc0f0…15cf308a`): Bramble.
- Written: [game design](../../../design/game-design.md), "More places"; [Volume II, Mallow](../../../design/narrative/Volume-II-Wider-Community.md); [Volume III, autumn apple pastries](../../../design/narrative/Volume-III-A-Living-Community.md); D-101.

### 2. What stays exactly as accepted

- One low rounded cream felt building on a fieldstone foot, under a deep golden knitted thatch with a cream laced ridge.
- One capped fieldstone chimney on the right.
- On the left of the front, an arched doorway with a honey-wood half-door on brass fittings. On the right, one deep-silled window with lace curtains and a pink and cream striped awning.
- The hanging sign on the left with a carved croissant, the basket of Juniper's apples, the backless wooden bench under the window, the blue pot, and white flowers climbing the wall.
- Nobody but Mallow is ever inside.

### 3. What is new

**Behind the half-door.** The alcove is about 1.2 m deep, one long step from the door to the back wall. A little domed oven of fieldstone and cream plaster sits at the right, under the chimney, with a round mouth and a small iron door. A wooden worktable runs along the back, with shelves of jars above it. On it are the flowered bowl, a rolling pin and the yellow recipe book. There is nothing deeper in. A player who leans over the door has seen all of it.

**Two trays.** Mallow makes two versions of everything. "This one's the sensible one." So there are always two trays. The first holds neat round pastries, all alike, and sits out on the sill where anyone can see it. On the second no two are the same: one speckled with pepper, one with a whole sprig standing up in it, one purple, one folded like a hat. That one is never left out. Mallow hands it over the door in person, looking somewhere else. It is always the tray with gaps in it.

**The boots tag.** Mallow likes to go out without knowing where. When they do, both halves of the door are shut and a small round wooden tag hangs from the upper one, carved with a pair of walking boots. It follows the rule from the trails: signs carry pictures, never words. It means "gone for a wander", and there is nothing to wait for.

**Smoke.** A thin curl from the chimney means the oven is lit. No smoke means a rest, or a wander.

**Flour.** There's a floury handprint on the top edge of the half-door, right where Mallow leans out. Wiping it off has made it worse.

**The book on the bench.** An adventure story left face down on the bench under the window. Its cover shows a tall dark house and one lit window. Mallow had to stop reading for a little while.

**The sizes.** The approved sheet measures in player heights. For a 1.7 m doll, that makes the roof ridge 4.1 m, the doorway 2.5 m to the top of its arch, the lower half of the door 1.2 m, the sill 1.2 m and the building 5.1 m wide. The body is about 3 m deep and the alcove 1.2 m of that. The bench seat is 0.45 m high. These are starting proportions, not measurements.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 3 and `modules` 4, furniture hidden; states with `seasons` 2, `states` 5 and `settings` 2. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text, letters or numbers. The only pictures on signs are the carved croissant and the carved boots.

**Page 1 — Behind the half-door**

- **Front** (supplied; `elevations.elevations.front`): Outline of the front with the upper door open: sign, half-door, oven mouth and shelves seen through it, window with the sensible tray, awning, bench, basket, chimney.
- **Side** (supplied; `elevations.elevations.side`): Outline of the chimney side at the same scale, with its small shuttered window, the awning in profile and the bench.
- **Rear** (supplied; `elevations.elevations.rear`): Outline of the back at the same scale: plain wall, one shuttered window, chimney now on the left.
- **First light** (generate; `elevations.elevations.three-quarter`): The whole bakery from its front left corner in the blue-lavender quiet before sunrise, dew on the grass, the upper half of the door standing open and deep gold oven light pouring out of the doorway across the stepping stones, a thin curl of smoke rising straight up from the chimney, the lace curtains lit from behind, one tray already on the sill. Nobody in sight.
- **From above** (supplied; `elevations.plan.floor-plan`): Plan with the roof off: the thick wall, the shallow alcove with oven, worktable and Mallow's standing place, the door swinging outward against the wall, window sill, bench, basket, sign, and the stepping stones up to the door.
- **Through the middle** (supplied; `elevations.section.section`): A cut from front to back through the doorway: a doll outside at the half-door, Mallow inside, the oven, the thatch above, and the back wall one long step in.
- **The whole of it** (generate; `elevations.section.cutaway`): The alcove on its own like a doll's house room with the front wall taken away, on plain parchment: at the right a small domed oven of fieldstone and cream plaster with a round glowing mouth, along the back a honey-wood worktable with the flowered bowl, rolling pin and yellow recipe book, two shelves of jars above, a string of dried apple rings, a cream apron on a peg, flour everywhere on the floor. Nobody there.
- **One more pinch** (generate; `elevations.scale.with-resident`): Seen from outside over the closed lower half of the door: Mallow, exactly as approved, at the worktable, sprinkling a pinch of pepper into the flowered bowl with a private corner smile, lids lowered, the flour smudge on their cheek, oven light on one side of their face.
- **How big it is** (supplied; `elevations.scale.comparison`): One ground line: a 1.7 m doll, the half-door with its lower half shut, the window sill with its tray, the bench, and a hatchling on tiptoe.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): The front of the bakery taken apart: thatch, chimney, the two halves of the door, window with sill, awning on its rail, sign and bracket, oven, worktable, two trays, the boots tag.
- **The floury edge** (plate joins; `construction.joins.join-1`): Close view of the top edge of the lower half-door, honey wood worn pale, one brass bolt, and one small floury handprint beside a smear where somebody tried to wipe it.
- **Awning and rail** (plate joins; `construction.joins.join-2`): Close view of the pink and cream scalloped awning looped over a round wooden rail and held with big cream stitches, light coming through the cloth.
- **The sign's two links** (plate joins; `construction.joins.join-3`): Close view of the carved croissant sign hanging from its walnut bracket by two short brass chains.
- **The oven** (plate pieces; `construction.modules.module-1`): The small domed oven alone, fieldstone below and cream plaster dome above, round mouth glowing, its little iron door standing open, one split log beside it.
- **The sensible tray, and the other one** (plate pieces; `construction.modules.module-2`): Two pewter trays side by side: on the left six neat round golden pastries all alike; on the right four odd ones and two empty places, one speckled with peppercorns, one with a green sprig standing up in it, one purple, one folded like a pointed hat.
- **The worktable** (plate pieces; `construction.modules.module-3`): The honey-wood worktable alone with the flowered bowl, a rolling pin, the yellow recipe book open with little drawings in it, a pepper mill and a heap of flour.
- **The boots tag** (plate pieces; `construction.modules.module-4`): A small round honey-wood tag on a loop of teal yarn over a wooden peg, carved with a pair of walking boots.
- **How the door works** (supplied; `construction.openings.door-swing`): Three small front views: both halves shut; upper half open; both open for Mallow to go out.
- **Looking in** (supplied; `construction.openings.openings`): From the side, a doll leaning on the half-door, with lines showing that they can see the whole alcove. A hatchling is too short and needs lifting.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places where separate pieces go: sign on its bracket, tag on its peg, the sensible tray on the sill, awning on its rail, book and one sitter on the bench, snow on thatch, awning, sign and bench.
- **What moves** (supplied; `construction.attachment.moving`): Smoke curling, the sign swinging, the awning's edge lifting, oven light breathing, steam over a tray. A still version of each for reduced motion.

**Page 3 — A bakery day**

- **Pastry weather** (generate; `states.seasons.season-1`): Autumn morning, wide: Juniper, exactly as approved, arriving from the left along the stepping stones with an overfull basket of apples, talking, one arm flung out, an apple already rolling away behind; at the right Mallow, exactly as approved, leaning over the half-door, holding out a tray of little apple pastries with both hands and looking shyly aside; red and gold leaves on the thatch and grass, a curl of smoke.
- **Wouldn't mind another** (generate; `states.seasons.season-2`): Winter dusk, wide: Bramble, exactly as approved, sitting on the bench under the snowy awning with an empty plate on their knee, looking hopefully toward the door; Mallow leaning out over the half-door at the left with a second pudding already held out on a small plate; golden light from door and window over the snow, thick snow on the thatch except a melted ring round the chimney.
- **Before anyone's up** (plate day; `states.states.state-1`): The doorway in blue early dark, lower half shut, upper half open a crack, a bar of gold light down its edge.
- **Open** (plate day; `states.states.state-2`): The same doorway in morning sun, the upper half open wide, shelves and oven glow inside, one tray cooling on the door's ledge.
- **Raining** (plate day; `states.states.state-3`): The same doorway in rain, upper half open, drops running from the edge of the thatch, puddle on the step, everything gold inside.
- **Gone for a wander** (plate day; `states.states.state-4`): The same doorway in soft afternoon light, both halves shut, the round tag carved with boots hanging on the upper one.
- **Put to bed** (plate day; `states.states.state-5`): The same doorway at night under stars, both halves shut, no tag, a thin line of ember light under the door.
- **There's a little pepper in it** (generate; `states.settings.setting-1`): Tall picture: Juniper in front of the window with an odd pastry in one hand and one large bite gone, eyes wide, cheeks full, thrilled; behind them Mallow peeking out between the lace curtains just above the tray to see how it went.
- **Rather hoping to** (generate; `states.settings.setting-2`): Tall picture: Mallow out on a stepping-stone path in soft steady rain, bandana and curls soaked, no umbrella, face lifted, eyes closed, smiling; the little bakery small on the curve of the planet behind, door shut, no smoke.
- **Production notes** (`states.production-notes.text`): Nobody goes in. The alcove is as deep as one long step. Two trays, always: one on the sill, one handed over the door. Boots on the door mean Mallow is out walking. Nothing here is for sale.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Thatch gold | `#E8980B` | Sampled from the thatch swatch on LM-06; not final |
| Plaster cream | `#FBD5A9` | Sampled from the plaster swatch on LM-06; not final |
| Honey wood | `#B06533` | Sampled from the painted wood swatch on LM-06; not final |
| Fieldstone | `#A37864` | Sampled from the fieldstone swatch on LM-06; not final |
| Pot blue | `#76767F` | Sampled from the ceramic swatch on LM-06; not final |
| Awning pink | `#F7A892` | Sampled from the cotton swatch on LM-06; not final |
| Awning cream | `#FCE5A4` | Sampled from the awning on LM-06; not final |
| Oven glow | `#F5A92D` | Sampled from the lit side window on LM-06; not final |

The art's warm light pulls every sampled colour toward honey. Read each by its name as well as its number.

### 6. Review gate

- Beside the approved sheet it is plainly the same bakery: door on the left, window and awning on the right, chimney on the right.
- The alcove reads as shallow. Nothing suggests a room beyond it.
- The two trays are easy to tell apart, and the second has gaps.
- The boots tag reads as boots at a small size.
- The five doorways are one doorway.
- Mallow, Juniper and Bramble match their own sheets.
- No words, prices, coins, queues or customers waiting.
- Review once, then file.

## Open items

- Non-blocking: the two trays, the boots tag and the book on the bench are new here. If the founder approves the art, they become part of the bakery.
- Non-blocking: the odd pastries are pictures only. They bring no recipes, food system or tasting for the player.
- Non-blocking: whether the player ever sees the door close behind Mallow, or only finds the tag, waits for the build.
- Non-blocking: where the bakery sits on the planet waits for route tests.
- Non-blocking: sizes come from the approved sheet's player-height scale and have not been tried in the game.
- Non-blocking: palette values are sampled from accepted art and are not final.

## Image-generation brief

A tiny storybook bakery handmade in felt, wool, wood, stone and cotton, exactly matching the approved Little Bakery sheet: low rounded cream felt walls on fieldstone, deep golden knitted thatch with a cream laced ridge, one capped stone chimney at the right, an arched doorway with a honey-wood half-door at the left, one deep window with lace curtains, a tray of neat pastries and a pink and cream scalloped awning at the right, a hanging sign carved with a croissant, a basket of red apples, a small bench, a blue pot, white climbing flowers. New here: the shallow alcove behind the half-door with a small domed oven, a worktable and shelves; a sensible tray and an odd one; a round tag carved with walking boots that hangs on the shut door when the baker is out; a floury handprint. Show the bakery at first light; the alcove opened like a doll's house; the baker Mallow adding one more pinch of pepper; Juniper arriving with apples in autumn; Bramble on the bench in snow hoping for a second pudding; the doorway through one day; Juniper surprised by a pastry while Mallow peeks through the curtains; and Mallow walking happily in the rain. Steady soft light, matte visible fibre, parchment ground for studies. No text.

## Handoff

Saved with its brief and guide, approved and pushed. The artwork came later the same day and is recorded below. The approved bakery, Mallow, Juniper and Bramble sheets all stay as they are. No game change.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Do you approve the Little Bakery as it stands, so I can file it and start on the grove and hollow?", she answered "Yes and start the grove and hollow".
- Claude Code painted 19 panels with ElevenLabs, at her direction, from this plan and her approved sheets for the bakery, Mallow, Juniper and Bramble. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/LM-06-supplement-r01.drawings.py), [Studio job](../../../studio-agent/jobs/LM-06-supplement-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `LM-06-supplement-agent-20261224-022401`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/LM-06-supplement-r01.png` (elevations, plan and section): 4715341 bytes, SHA-256 `efd30be9562ba2210dfbd269c51b306d2ce9a3341e950102c4f78d46fdf67661`.
- `concept-art/places/LM-06-supplement-r01-page-2.png` (construction, modules and fit): 5957132 bytes, SHA-256 `71bf220f32d4b215f3ecd8a47a77f26ca2787d443c69b1177d4420e280ae5482`.
- `concept-art/places/LM-06-supplement-r01-page-3.png` (seasons and states): 10422830 bytes, SHA-256 `3a9e58856ab03bf6f8fb767dc8691b9e887dba5f04aa53d5638a149b37f32b08`.

**Read these with the pictures.**

- Claude Code softened Mallow's flour smudge by hand in four paintings, because it had come out shaped like a flower. Follow Mallow's own sheet: it is an accidental dusting of flour.
- The book on the bench is only in the line drawings. She was told before she approved.
- In the pieces painting the boots tag hangs from a single loop, and on the shut door from a wider cord. Follow the single loop.
- Mallow's clothes follow their own sheet. The older bakery sheet shows an earlier outfit.

This is concept art. Its sizes, its models and how it runs in the game are all still to be tested.
