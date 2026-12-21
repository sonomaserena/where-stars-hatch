# ARC-001 — The Hearth Between Two Stars | Atmosphere sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `ARC-001-atmosphere`, required; category architecture; Studio family `atmosphere-phases@1`. [Cottage spec §9 step 7](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) asks for: a fixed camera matched across day phases and seasons, the warm window from outside and inside, a quiet rest scene, a wet and a snowy window, cozy and festive states, and a muted, static alternative. The register adds decor layers and accessibility.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/ARC-001-atmosphere-r01.png` and `-page-2.png`.
- Previous revision: none. The last of the six ARC-001 sheets. It lights the room the [furnished sheet](ARC-001-furnished-r01.md) arranged and changes no furniture.
- Structured brief: [ARC-001-atmosphere-r01.json](ARC-001-atmosphere-r01.json). Panel guide: [ARC-001-atmosphere-r01.guide.json](ARC-001-atmosphere-r01.guide.json).
- Source revision: `0c3c64d`. Decisions D-022, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

This is the sheet about how the cottage feels to be in. The camera never moves. What changes is the light through the windows, the weather on the glass, the glow of the stove, and the small things the player chooses to hang up. A player who visits in the morning and again late at night should feel that it is the same home at a different hour, not a different room.

The other half is the Cottage Window, one of the game's signature pictures. From the garden on a wet or snowy evening, the round front window glows warm, the curtain is half drawn, and now and then the companion's small silhouette passes behind it. From inside, the same window shows the weather and the dark garden beyond, and the room feels safe because of it.

Season, time of day, weather and decor are separate switches in the game. Showing every combination would be hundreds of pictures, so this sheet shows one of each along a single evening-into-winter run, and says plainly that each one varies on its own.

Sources, inspected by Claude Code on 2026-12-21:

- [design/cottage-spec.md](../../../design/cottage-spec.md) §1 and §8, and [design/visual-spec.md](../../../design/visual-spec.md) §2: the four day phases, the season treatments, the three decor layers (core season, cozy, holiday), restrained warm light, and the rule that weather is symbolic where appropriate and labelled.
- The approved [ARC-001-furnished plan](ARC-001-furnished-r01.md): the master view and every piece's place.
- `concept-art/places/ARC-001-interior-r01.png` (SHA-256 `fbfcaeec…ffc5b4`), accepted: the master camera and the shell.
- `concept-art/places/ARC-001-exterior-r01.png` (`98a57c39…e7fe36`) and `-page-3.png` (`98a4fdd4…536394`), accepted: the front, the round window, and the seasonal and decorative states outside.
- `concept-art/places/COL-034-overview-r01.png` (`b19bf69a…542981`) and `-page-2.png` (`d83d6a35…e9c948`), accepted: the rugs, curtains, candle and lights.
- `concept-art/places/FUR-015-hearth-and-cake-r01.png` (`87d2bc01…51b0ab`), accepted: the stove and its glow.
- `concept-art/places/COL-014-overview-r01.png` (`adadaa01…61a7c9`) and `concept-art/companions/CH-30-bear-budling.png` (`ee1b6fb8…bda5c3`), accepted: the nest, the blankets and the bear Budling, shown unchanged.

### 2. How the light behaves

- **One camera.** Every phase uses the master view of the furnished sheet: high in front of the door, looking down at about 35°, the front wall cut down and the front quarter of the roof removed.
- **Daylight comes from the windows.** Morning light falls pale gold through the round window (38°) and the arched window (322°). Afternoon light is warm and comes through the stained glass (285°), laying soft colour on the desk. At dusk the light turns peach and lavender and the lamp and stove take over. At night the room is lit only by the stove, the lamp, the candle and a pale circle of moonlight under the round window.
- **No heavy glow.** Light pools are warm and local. No bloom that washes the room out, no flicker strong enough to read as flashing.
- **Paths and faces stay readable.** At the darkest setting the floor routes, the stair and every character's face stay above a readable value. The two value panels prove it.
- **Weather is on the glass.** Rain runs down the windows and patters on the roof; snow settles on the outside sills and dims the light to blue. The weather is the game's own gentle weather, not a forecast, and it is never presented as the real sky.

### 3. Decor layers

There are three layers, each with its own on and off switch in the player's preferences, on top of the season itself.

- **Core season** is always there and never decorative: spring flowers in the vase, summer's open window, an autumn blanket on the armchair, winter's thicker quilts.
- **Cozy** is year-round: a string of small warm lights along the picture rail, a lit candle on the table, a ribbon on the stair rail, a little planter on the sill. Each season has its own colour for it.
- **Festive** is the winter holiday layer, separate from winter itself: a small evergreen garland on the mantel, a wreath on the inside of the door, a few ornaments hung from the loft rail, a festive cloth on the table. Winter without it is still complete and beautiful.

Decor never blocks a route, a target or the stair, and never sits in front of a window that the Cottage Window needs.

### 4. Exact Studio arrangement — atmosphere-phases@1

Two pages: the phases page with counts `phases` 6, `crops` 4 and `materials` 7, the mode comparison hidden (the cottage interior has no Wander or Little Universe read); and the second page with `profiles` 2 and `accents` 4. Phase and crop illustrations are generated, carry no text and use the master view or the stated crop. Value and accent panels are supplied vector drawings.

**Page 1 — One room through the day and the year**

- **Spring morning** (generate; `phases.phases.phase-1`): The furnished cottage from the master view on a clear spring morning. Pale gold light through the round and arched windows lays two long shapes across the honey floor. Spring flowers in the vase on the table, the curtains open, the stove banked low. The bear Budling stretching in its nest. No decor layers.
- **Summer afternoon** (generate; `phases.phases.phase-2`): The same view on a warm summer afternoon. The round window stands open, a little breeze in the curtain. The stained glass lays soft lavender and honey colour across the desk and the floor in front of it. The stove is out. The room is at its brightest.
- **Autumn dusk, rain** (generate; `phases.phases.phase-3`): The same view at autumn dusk in rain. Peach and lavender sky in the windows, rain running down the glass, a russet blanket over the right armchair. The lamp and the stove are lit, two warm pools on the rug and the hearth stones. The rest of the room falls into soft shadow.
- **Winter night, snow** (generate; `phases.phases.phase-4`): The same view on a snowy winter night. Snow banked on the outside sills, the windows deep blue. The stove glowing, the lamp lit, a pale circle of moonlight under the round window. Thicker quilts on the loft beds. The Budling asleep in its nest. No decor layers: winter on its own.
- **Winter night, cozy** (generate; `phases.phases.phase-5`): Phase 4 exactly, with the cozy layer on: small warm lights along the picture rail, a candle lit on the table, a ribbon tied on the stair rail. Nothing else changes.
- **Winter night, festive** (generate; `phases.phases.phase-6`): Phase 5 exactly, with the festive layer added: an evergreen garland across the mantel, a wreath on the inside of the door, a few ornaments hanging from the loft rail, a festive cloth on the table. Warm and restrained, nothing flashing.
- **The Cottage Window, outside** (generate; `phases.crops.crop-1`): From the garden path on a snowy evening, close on the round front window under the rose shingles. Snow on the sill and the shutters. Warm gold light behind a half-drawn curtain, and the bear Budling's small dark silhouette passing behind the glass. Chimney smoke drifting in the blue air.
- **The Cottage Window, inside** (generate; `phases.crops.crop-2`): From inside, close on the same round window on a rainy night. Rain running down the glass, the dark garden beyond, the fishbowl on the sill catching the lamp. The Budling curled in the nest below, watching the rain.
- **Rest by the fire** (generate; `phases.crops.crop-3`): Close on the hearth and the armchairs on a quiet evening. The stove glowing, a mug on the arm of a chair, a book face down, the knitting basket at the hearth, the Budling asleep on the rug before the fire. Nothing to do, and nothing missing.
- **The loft at night** (generate; `phases.crops.crop-4`): Close on the loft from the stair landing at night: the two quilted beds either side of the breast, a crescent nightlight glowing on each dormer sill, moonlight on the quilts, the warm glow of the stove rising from below the rail.
- **Path value** (supplied; `phases.values.path`): The ground and loft plans with the routes from the furnished sheet, each phase's darkest floor value plotted along them. Every route, the stair and its curtail step stay at or above the readable line, phase 4 included.
- **Face value** (supplied; `phases.values.face`): A doll's face and the Budling's face as small value studies in each phase, the darkest shown beside the readable line. Every face stays readable.
- **Materials**: seven swatches, §5.

**Page 2 — Pairs, layers and the quiet version**

- **Pair A at night** (generate; `profiles.profiles.profile-1`): Phase 5 with the accents an invented pair's chart would derive: lavender-and-honey quilts on the loft, a sage ribbon on the stair rail, the cozy lights warm white. Same room, same furniture.
- **Pair B at night** (generate; `profiles.profiles.profile-2`): Phase 5 with a second invented pair's accents: rose-and-cream quilts, a brass-coloured ribbon, the cozy lights a little warmer. Same room, same furniture, plainly a different couple's home.
- **Decor layers** (supplied; `profiles.accents.accent-1`): Four stacked strips of the same winter-night view: core season alone, plus cozy, plus festive, and festive without cozy. A switch beside each layer, all independent. A note: winter is complete without either.
- **Light sources** (supplied; `profiles.accents.accent-2`): The ground plan with each light drawn as a warm pool: stove, lamp, candle, cozy lights, nightlights on the loft, the moonlit circle, daylight from the three windows. Each pool's colour and rough reach, with no bloom past the pool.
- **Quiet and still** (supplied; `profiles.accents.accent-3`): The reduced-motion and muted version side by side with the full version: rain and snow shown as still marks on the glass, no flicker in the stove or candles, the companion's silhouette held still in the window, phases changed by a soft cross-fade, sound replaced by short spoken descriptions where needed.
- **Whose weather** (supplied; `profiles.accents.accent-4`): Three small cards that must never be confused: the game's gentle weather (rain, snow, mist, labelled as the game's own), the real sky (sun and moon, accurate), and the pair's saved chart. The window shows only the first, and says so when asked.
- **Production notes** (`profiles.production-notes.text`): season, time of day, weather and each decor layer vary independently in the game; the sheet shows one of each. Accents come from invented pairs. Nothing flashes. Paths and faces stay readable in every phase.

### 5. Palette

The accepted cottage palette, with the night and winter blues taken from the accepted sea glass.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved; floor, daylight on wood |
| Cream wool | `#F3E3C8` | COL-014, accepted; plaster and wool |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved; dusk and winter shadow |
| Dusty rose | `#D49A9C` | COL-014, accepted; armchairs and quilts |
| Moss sage | `#918A59` | LM-04 swatch as used in COL-013 and COL-014 |
| Muted brass | `#C98D36` | ARC-001, approved; lamplight and fireglow |
| Sea glass | `#A9C9C2` | COL-033, accepted; moonlight and snow light |

### 6. Review gate

- One camera across all six phases; only light, weather, season and decor change.
- The Cottage Window reads from both sides, warm and safe, with the accepted Budling unchanged.
- The cozy and festive layers each add only their own pieces; winter alone is complete.
- Light is warm and local; nothing washes out or flashes.
- Paths and faces stay readable in the darkest phase.
- No text, symbols or real data in the illustrations. Pair accents are invented.
- Review once, then file.

## Open items

- Non-blocking: exact light colours, reaches and the readable value line are measured in the greybox and on a real phone.
- Non-blocking: rain and snow on the glass are effects with their own sheet; this one only shows how they look on the cottage.
- Non-blocking: the festive layer's individual pieces get their own small set if they need more than this sheet shows.

## Image-generation brief

A warm storybook atmosphere sheet for the inside of a round rose-shingled cottage, from the same hand as the accepted cottage art, on parchment. One fixed high view into the furnished room repeated six times: a pale gold spring morning, a bright summer afternoon with colour from a round stained-glass window, a rainy autumn dusk with the lamp and woodstove lit, a snowy winter night by firelight and moonlight, the same night with small warm lights along the picture rail and a candle, and again with an evergreen garland, a wreath and a few ornaments. Then close views: the round front window glowing behind a half-drawn curtain on a snowy evening with a small bear companion's silhouette, the same window from inside in the rain, a quiet fireside with a sleeping companion, the loft at night with two crescent nightlights. No text, no symbols.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. This completes the six ARC-001 sheets. No game change.

## Review record

Founder accepted both cottage atmosphere pages on December 20, 2026 Pacific, after independent review of the exact images. Concept art only. The approved furnished cottage is the shared framing and layout reference. Winter is complete without either optional decor layer; Cozy and Festive are independent, as are weather, season and time of day. The quiet still alternative keeps the scene's meaning. Pair colours use invented examples. The festive wreath belongs inside the entry outside the cutaway; Cozy retains its candle when combined with Festive. Contrast swatches are illustration samples, not a device threshold. Night-time legibility, effects, motion and timing still need device and gameplay checks. No game changes.

- [Page 1 — A Cottage in Every Season](../../places/ARC-001-atmosphere-r01.png)
- [Page 2 — The Cottage, Quietly](../../places/ARC-001-atmosphere-r01-page-2.png)
