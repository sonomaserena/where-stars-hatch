# LM-01 — Moon Garden | Supplement r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 that concept plans are pre-approved. Drafted by Claude Code on 2026-12-24 at the founder's request ("Move to the 8 conditional and 1 optional concept sheets (one at a time) left in the Art Studio. You'll use ElevenLabs for art generation."). That message also selects this conditional sheet and authorizes generating its art with ElevenLabs. Plan approval is not artwork acceptance or fit validation.
- Assignment: `LM-01-supplement`, conditional, selected by the founder on 2026-12-24; category architecture; Studio family `architecture-documentation@1`, the furniture overlay hidden (there is no room).
- Intended output: one three-page Studio concept; proposed destination `concept-art/places/LM-01-supplement-r01.png`, `-page-2.png` and `-page-3.png`.
- Previous revision: none. It adds to `concept-art/places/LM-01-moon-garden.png` (`78524dad…f3aeed8`), which stays the reference for the garden's look.
- Structured brief: [LM-01-supplement-r01.json](LM-01-supplement-r01.json). Panel guide: [LM-01-supplement-r01.guide.json](LM-01-supplement-r01.guide.json).
- Source revision: `18cb53d`. Decisions D-066, D-075.

## Part 1 — Production specification

### 1. What this sheet is

The approved Moon Garden sheet shows the garden beautifully from the front: morning, dusk and night, all four seasons, and the bed filling up. It never shows the back of the bench, what's under the flowers, how the pieces meet, what the bed looks like before anyone has planted in it, or what a planting looks like in the days before it blooms. This sheet draws only those things.

It also settles two places where the approved sheet disagrees with itself. In the painting the bench stands inside the bed; in the plan from above it sits outside, across the wooden rim. And the scale drawing makes the bed three and a half dolls across, while the painting shows something about two dolls across, small enough to lean over.

Sources, inspected by Claude Code on 2026-12-24:

- `concept-art/places/LM-01-moon-garden.png` (`78524dad…f3aeed8`): everything about the garden's look.
- `concept-art/characters/CH-17-identity-turnaround-r01.png` (`2b73692a…a7517c5`): the Gardener.
- `concept-art/wardrobe/CH-10-identity-turnaround-r01.png` (`7d71beea…cf71e39a`): the player.
- `concept-art/companions/CH-04-hatchling-turnaround-r01.png` (`1bf11d9b…a582d1e`): the fox hatchling.
- Written: [game design](../../../design/game-design.md), "More places" and "Small returns"; [Volume II, the Gardener](../../../design/narrative/Volume-II-Wider-Community.md).

### 2. What stays exactly as accepted

- One round bed of twelve plots, like slices, around one round stone.
- A low ring of rounded fieldstones, some bare and some mossy, outside a honey-coloured wooden rim with small round pegs.
- Twelve soft green cords laid like spokes between the plots.
- A small grey-green painted bench with a rounded back and one yellow star-flower on it.
- Big five- and six-petalled felt flowers with yellow centres, in pink, coral, butter, lavender, blue and cream.
- The bed sits beside the cottage, near the path to the lavender door.
- **No zodiac glyph appears anywhere in it.** Nothing marks a plot as belonging to a sign.
- Nothing dies, and flowers stay in bloom under snow.

### 3. What is new

**The bench.** It stands across the rim, as the plan from above has it, and faces the middle, as the painting has it. Its front legs rest on the wooden rim and its back legs on two flat stones just outside. No plot is lost under it. It has no arms, so you get on from the side. A doll's legs are short enough to dangle over the flowers without touching them.

**The back of the bench.** Three upright boards rounded at the top, one crosspiece, and paint worn thin where people lean on it. The star-flower is only on the front.

**The size.** The painting leads (D-075). Beside a 1.7 m doll, the bed is 3.6 m across the wooden rim and about 4.3 m across the stones. The rim is 0.4 m high, right for sitting on. The soil lies 0.08 m below it. The middle stone is 0.9 m across. The bench is 1.3 m wide, its seat 0.6 m up and its back 1.15 m. Flowers stand 0.3 to 0.5 m tall. These are starting proportions, not measurements.

**Reaching.** You plant from the grass, kneeling at the rim and leaning in. The planting place is in the outer half of each plot, where a kneeling doll can reach it. Nobody has to walk through flowers.

**The middle stone** is the hatchling's. It's too far for a doll's short stride, but a hatchling can tiptoe along a cord, one paw after another, and sit there with flowers on every side.

**The empty bed.** On the first visit nothing has been planted. The approved sheet's barest view already has a seedling in every plot, so this one shows the bed waiting: clean raked soil, and nothing else.

**A planting, day by day.** First a small patted mound, with one fingertip dent where the seed went in. Then a pair of round leaves. Then a closed green bud showing one thread of colour at its tip. Then the flower. When the Moon has come back to one of your birth Moons, two flowers open on the one stem. The flower's colour never changes once it's there.

### 4. Exact Studio arrangement — architecture-documentation@1

Three pages: elevations with `materials` 8; construction with `joins` 3 and `modules` 4, furniture hidden; states with `seasons` 2, `states` 5 and `settings` 1. Diagrams are supplied vector drawings drafted from §3. Generated panels carry no text or glyphs and all show the same garden.

**Page 1 — The garden from the other side**

- **Front** (supplied; `elevations.elevations.front`): Outline from the grass: the ring of stones, the wooden rim above it, a few flowers over the rim, and the bench on the far side facing us with its star-flower.
- **Side** (supplied; `elevations.elevations.side`): Outline from the side at the same scale: the bench at the right in profile, standing across the rim with its front legs on the wood and its back legs on the flat stones.
- **Rear** (supplied; `elevations.elevations.rear`): Outline from behind the bench at the same scale: the plain boarded back, its crosspiece and its two back legs on the flat stones, with the ring of stones either side.
- **From behind the bench** (generate; `elevations.elevations.three-quarter`): The whole round garden seen from behind and to one side of its bench, a little above a doll's eye height, in soft morning light: in the near right the plain back of the small grey-green painted bench standing across the wooden rim, three upright boards rounded at the top with one crosspiece and worn paint, its back legs on two flat stones in the grass; beyond it the full circle of twelve flower plots divided by soft green cords around one round pale stone, the honey-coloured wooden rim, the ring of bare and mossy fieldstones; past the garden, open meadow, round trees and low violet hills. Nobody there.
- **Where it sits** (supplied; `elevations.plan.floor-plan`): Plan from above: the round bed with its twelve plots, the bench across the rim, a clear ring of grass all the way round, the stepping-stone path passing on the bench side, and the edge of the round cottage with its door. Placement is provisional.
- **Through the middle** (supplied; `elevations.section.section`): A cut straight through: grass, fieldstone, wooden rim, soil, cord, middle stone, and on the right the bench across the rim with a seated doll whose feet hang clear of the flowers.
- **A slice of garden** (generate; `elevations.section.cutaway`): One plot lifted out whole on plain parchment, like a slice of cake, showing its layers from the side: felt flowers on top, crumbly dark brown felt soil, a layer of small round pebbles under it, and a scrap of coarse linen at the bottom; the wooden rim and two fieldstones at its wide end, a wedge of the pale middle stone at its narrow end, a green cord along each cut side.
- **The Gardener's seat** (generate; `elevations.scale.with-resident`): The Gardener, exactly as approved, sitting on the little bench in the late afternoon, facing the middle of the bed, leaning forward with elbows on knees and a broad pleased smile at two flowers that have come up together; short legs hanging clear above the blooms, the star-flower on the bench back beside a shoulder.
- **How big it is** (supplied; `elevations.scale.comparison`): One ground line: a 1.7 m doll standing, the bed and bench, a hatchling, and a kneeling doll reaching over the rim.
- **Materials**: eight swatches, §5.

**Page 2 — How it's put together**

- **Parts** (supplied; `construction.exploded.exploded`): The garden taken apart, bottom to top: ring of stones, wooden rim in twelve curved pieces, bed of soil, twelve cords, middle stone, flowers, bench. Each is a separate piece.
- **Rim and stones** (plate joins; `construction.joins.join-1`): Close view of two curved pieces of honey-coloured wooden rim meeting end to end with one round peg each side of the join, the tops of one bare and one mossy fieldstone tucked snugly against the outside.
- **Cord and stone** (plate joins; `construction.joins.join-2`): Close view of three soft green cords running in from the plots and tucking under the edge of the round pale middle stone, dark felt soil between them.
- **Bench on the rim** (plate joins; `construction.joins.join-3`): Close view of one short front leg of the grey-green bench standing on the flat top of the wooden rim, held by a round peg, a pink felt flower leaning beside it.
- **One plot** (plate pieces; `construction.modules.module-1`): One wedge-shaped plot from above and in front, dark felt soil between two green cords, one lavender flower and one pink one with their leaves.
- **One piece of the edge** (plate pieces; `construction.modules.module-2`): One curved piece of wooden rim with its two pegs and the two fieldstones that belong to it, one bare and one mossy.
- **The middle stone** (plate pieces; `construction.modules.module-3`): The round pale stone alone, low and flat-topped with soft edges, worn slightly hollow in the centre.
- **The bench** (plate pieces; `construction.modules.module-4`): The small grey-green bench alone from the front, two-board seat, rounded back with one yellow star-flower, two short front legs and two longer back legs, no arms, paint worn at the edges.
- **Planting** (supplied; `construction.openings.door-swing`): Side outline of a doll kneeling on the grass and leaning over the rim, an arc showing the reach, and the planting place in the outer half of the plot.
- **Room to walk** (supplied; `construction.openings.openings`): From above, the bed with a clear path all round wide enough for two dolls, and an open side to the bench at each end.
- **Where things attach** (supplied; `construction.attachment.attachment`): Places where separate pieces go: each plot's planting places, the bench on its rim piece, snow on the stones, rim, middle stone and bench, the hatchling's seat on the middle stone, a doll's seat on the bench.
- **What moves** (supplied; `construction.attachment.moving`): Flowers swaying from the foot of the stem, a bud opening, soil settling after planting, a sitting doll's feet swinging, the hatchling's tiptoe along a cord. A still version of each for reduced motion.

**Page 3 — A planting, and a winter**

- **The first spring** (generate; `states.seasons.season-1`): The garden before anything has been planted, from the front on a bright spring morning: all twelve plots bare, dark, freshly raked felt soil between the green cords, the middle stone, rim, bench and mossy stones as ever, and spring flowers out in the meadow beyond but not one in the bed.
- **Under snow** (generate; `states.seasons.season-2`): The same garden close up on a still winter morning from the front, soft snow lying in one plump cushion on the middle stone, along the wooden rim, on the bench seat and on the caps of the fieldstones, a light dusting on the soil, and all the felt flowers still open and bright above it.
- **Just planted** (plate growth; `states.states.state-1`): One plot close up at soil level: a small, freshly patted round mound of dark felt soil with one little fingertip dent in the top, nothing showing yet.
- **Two leaves** (plate growth; `states.states.state-2`): The same place, a short pale green stem with two small round leaves.
- **A thread of colour** (plate growth; `states.states.state-3`): The same place, a taller stem with four leaves and one closed green bud, a thin line of lavender showing at its tip.
- **In bloom** (plate growth; `states.states.state-4`): The same place, one open lavender flower with a yellow centre on that stem.
- **Two on one stem** (plate growth; `states.states.state-5`): The same place, the stem forked near the top with two open lavender flowers side by side, one a little higher.
- **Planting by moonlight** (generate; `states.settings.setting-1`): Night at the garden under a big soft Moon: the player, exactly as approved, kneeling on the grass at the rim and patting a small mound of soil with one hand, while the little orange fox hatchling sits on the round middle stone among the flowers, looking up at the Moon. The cottage's warm window gives the only other light.
- **Production notes** (`states.production-notes.text`): Sizes and placement are provisional. No sign, glyph or number marks any plot. A flower keeps the colour it opened with. Nothing here wilts, and winter only adds snow.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Fieldstone | `#90705E` | Sampled from the moss stone swatch on LM-01; not final |
| Moss | `#906F11` | Sampled from the moss stone swatch on LM-01; not final |
| Honey wood rim | `#997558` | Sampled from the rim in LM-01's top-down plan; not final |
| Green cord | `#A29864` | Sampled from a cord in LM-01's top-down plan; not final |
| Bench paint | `#8F825E` | Sampled from the painted wood swatch on LM-01; not final |
| Star-flower yellow | `#F3980E` | Sampled from the bench's star-flower on LM-01; not final |
| Garden soil | `#7D4A2F` | Sampled from the soil swatch on LM-01; not final |
| Middle stone | `#F0BCA1` | Sampled from the sunlit middle stone on LM-01; not final |

The art's warm light pulls every sampled colour toward honey. Moss is green, and the bench is a soft grey-green. Read each by its name as well as its number.

### 6. Review gate

- Beside the approved sheet, it's plainly the same garden: twelve plots, stones, honey rim, green cords, pale stone, grey-green bench.
- The bench stands across the rim in every panel that shows it, and no flowers are under it.
- The back of the bench is plain, with no star-flower on it.
- The five days of a planting are one plant in one place, and it starts as bare soil.
- The Gardener, the player and the fox match their sheets.
- There's no zodiac sign, number or writing on anything in the garden.
- Winter has snow and open flowers.
- Review once, then file.

## Open items

- Non-blocking: which colour belongs to each of the twelve signs isn't written down anywhere, so this sheet doesn't show a colour key. It's settled when the planting is built.
- Non-blocking: how long each stage of a planting lasts is settled in the build.
- Non-blocking: the garden's real size and its place by the cottage wait for a try-out in the game.
- Non-blocking: palette values are sampled from accepted art and are not final.

## Image-generation brief

A small round flower garden beside a storybook cottage, handmade in felt, wood and stone, exactly matching the approved Moon Garden sheet. Twelve wedge-shaped plots of dark brown felt soil surround one round pale stone, divided by soft green cords. A honey-coloured wooden rim with round pegs holds them, inside a ring of rounded fieldstones, some bare and some mossy. Large five- and six-petalled felt flowers with yellow centres grow in pink, coral, butter, lavender, blue and cream. A small grey-green painted bench with a rounded back stands across the rim, its front legs on the wood and its back legs on flat stones outside, facing the middle. One yellow star-flower decorates the front of its back; the reverse is plain boards. Show the garden from behind the bench in morning light; one plot lifted out like a slice of cake; the Gardener sitting on the bench; close studies of the joins and separate pieces; one plot at five moments from a patted mound to a double bloom; the bed on its first spring morning with nothing planted; the garden under snow with its flowers still open; and the player planting by moonlight while a fox hatchling sits on the middle stone. Soft light, matte visible fibre, parchment ground for studies. No zodiac signs, no text.

## Handoff

Saved with its brief and guide, approved and pushed. The artwork came later the same day and is recorded below. The approved Moon Garden, Gardener, player and fox sheets all stay as they are. No game change.

## Generation and review record

- **Founder artistic verdict: approved, December 24, 2026.** Asked "Is this your Moon Garden?", she answered "Yes and start Lanternwood".
- Claude Code painted 18 panels with ElevenLabs, at her direction, from this plan and her approved sheets for the Moon Garden, the Gardener, the player and the fox. The other 11 panels are line drawings by Claude Code ([script](../../../studio-agent/jobs/LM-01-supplement-r01.drawings.py), [Studio job](../../../studio-agent/jobs/LM-01-supplement-r01.job.json)). Claude Code was the only reviewer before she saw it.
- The editable sheet, with every picture at full size, is in the Studio's shared Projects as `LM-01-supplement-agent-20261224-013459`. Its panels are still marked as drafts there, because only the founder can approve inside the Studio.

Approved output:

- `concept-art/places/LM-01-supplement-r01.png` (elevations, plan and section): 4730581 bytes, SHA-256 `b54f26d9f3b4ac93a17d2d36dc286cd92e74be45f14c194831930cb486738fde`.
- `concept-art/places/LM-01-supplement-r01-page-2.png` (construction, modules and fit): 6224455 bytes, SHA-256 `8d21c80368b33f83158eb6dd65e60adf76418308caae30497cb8cbe5b21c451f`.
- `concept-art/places/LM-01-supplement-r01-page-3.png` (seasons and states): 10130043 bytes, SHA-256 `a6c5d7e69dc6bc420755fc57b7386f98c534e5859d677e0c8b30fcd4623fd69f`.

**Where the approved art differs from the plan above, the art leads (D-075).** These are small, and weren't pointed out to her before she approved.

- The bench seat has three boards, not two.
- The middle stone is a warm rosy grey, darker than its swatch.
- In the first-spring picture the middle board of the bench back shows a crack behind the star-flower. The bench alone on page 2 is the one to build.

This is concept art. Its size, its place beside the cottage, its model and how it runs in the game are all still to be tested.
