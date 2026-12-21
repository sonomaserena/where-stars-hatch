# ARC-001 — The Hearth Between Two Stars | Synastry sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `ARC-001-synastry`, system sheet, required; category architecture; Studio family `system-study@1`. [Cottage spec §9 step 6](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence) asks for: all twelve domestic anchors keyed to the same plan, two synthetic perspectives, the planetary furniture library, Orrery rings and pieces, selected aspect threads on and off, the Inhabitable Chart overhead, Mercury delivery and the uncertainty fallback, and storyboards of the contextual encounters. No private real chart data.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/ARC-001-synastry-r01.png` and `-page-2.png`.
- Previous revision: none. Follows the furnished sheet [ARC-001-furnished](ARC-001-furnished-r01.md), whose positions it uses for every anchor. The atmosphere sheet comes after it. This sheet designs no furniture: every object is the accepted or plan-approved piece, shown where the furnished plan puts it.
- Structured brief: [ARC-001-synastry-r01.json](ARC-001-synastry-r01.json). Panel guide: [ARC-001-synastry-r01.guide.json](ARC-001-synastry-r01.guide.json).
- Source revision: `f3ad2a7`. Decisions D-050, D-064, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The cottage is the pair's chart turned into a home. Every astrological house has an ordinary place in the room, so that "your Venus falls in my seventh house" becomes something a player can stand beside: the round table where the two of them eat. Most of the time nobody sees any of this. The house is just a house, warm and lived in. The chart shows itself only when it is asked for, or when a small thing happens: the companion tangles yarn by the fire, a folded letter turns up under the armchair, the fish noses at a stone.

This sheet shows how that works, and it has to show it without a single real chart on it. Every chart here belongs to an invented pair, the same two synthetic people throughout, called Pair A on the diagrams. A second invented pair, Pair B, appears once to show that two different pairs get two different homes.

Sources, inspected by Claude Code on 2026-12-21:

- [design/cottage-spec.md](../../../design/cottage-spec.md) §4 to §6, the approved direction: the anchor table, the planetary family, the wheel, threads and Inhabitable Chart, and the Little Moments of Discovery.
- The approved [ARC-001-furnished plan](ARC-001-furnished-r01.md): every position below comes from its §2.
- `concept-art/places/ARC-001-interior-r01.png` (SHA-256 `fbfcaeec…ffc5b4`), accepted: the shell, the stained glass, the rug and the ceiling medallion.
- `concept-art/places/COL-033-overview-r01.png` (`ef4980a2…185242`) and `-page-2.png` (`2132b378…c89a29`), accepted: the planetary furnishings.
- `concept-art/places/COL-014-overview-r01.png` (`adadaa01…61a7c9`), `FUR-001-sleeping-arrangements-r01.png` (`0798ad99…4fb056`) and `FUR-018-dressing-nook-r01.png` (`5f360c09…4797f9`), accepted.
- `concept-art/characters/CH-02-mrs-birdsong.png` (`9e590a51…ddff7f`) and `concept-art/companions/CH-30-bear-budling.png` (`ee1b6fb8…bda5c3`), accepted. Shown unchanged.
- The approved plans for the [Orrery](PRP-010-working-orrery-r01.md), the [clock](PRP-013-clock-motion-r01.md) and the [bowl](PRP-014-aquatic-bowl-r01.md), which already draw the Saturn and Neptune moments. This sheet points to them and does not redraw them.

### 2. The twelve anchors

Both charts use the same twelve places. A perspective selector chooses whose houses the room is showing.

| House | Anchor | Where it is (furnished plan) |
| --- | --- | --- |
| 1 Identity | The round mirror door of the stair cupboard | Under the stair, right-hand wall |
| 2 Possessions | Each person's bed chest | Loft, at the foot of each bed |
| 3 Communication | The writing desk and letter board | Under the stained glass, 285°, board at 307° |
| 4 Home | The hearth and its stove | Chimney breast, 172° |
| 5 Creativity | The craft basket | Beside the hearth, 191° |
| 6 Daily care | The kitchen counter | Back-left run, 212° to 248° |
| 7 Partnership | The round table for two | 234°, r 2.0 |
| 8 Shared resources | The domed keepsake chest | By the door, 337.5° |
| 9 Exploration | The arched bookcase and its souvenirs | 266° |
| 10 Aspirations | The keepsake shelf and the framed things on the picture rail | Above the chest, 330° to 342° |
| 11 Friendship | The two armchairs and two poufs round the rug | Centre of the room |
| 12 Dreams | The crescent nightlights on the dormer sills | Loft, above each bed's head |

The mapping is a creative reading for play, not a prediction. Many placements can land on one anchor: eight Venus contacts in the seventh house do not put eight vases on the table. They show as a few bounded details at that anchor, and inspecting it lists them all.

### 3. The planetary objects

The planets live in ordinary things already in the house, each with its own material, so a player who inspects one can tell what it is without a label.

| Planet | Object | Where |
| --- | --- | --- |
| Sun | The warm standing lamp | Beside the left armchair |
| Moon | The crescent nightlights | Loft sills |
| Mercury | The quill, ink and wax-sealed letters | Writing desk |
| Venus | The hand-painted vase with its flowers | Table, or wherever the player sets it |
| Mars | The iron woodstove | Hearth |
| Jupiter | The soft armchair with a book and a mug | Right armchair |
| Saturn | The carved clock with its brass | Wall beside the hearth, 200° |
| Uranus | The radio | Lavender cabinet, 322° |
| Neptune | The fishbowl | Round window sill, 38° |
| Pluto | The round hatch and its keepsake motif | Floor by the door, 346° |

Colours that come from the pair's chart are derived at run time and laid onto these pieces' tint channels. Nothing on this sheet bakes a pair's colours into an object.

### 4. Threads and the Inhabitable Chart

A thread is a soft gold line between two anchors that stands for one aspect between the two charts. Threads appear only in the Inhabitable Chart view, only for the aspects the player has selected, and they fade when the view closes. They never cross the room during everyday play.

The Inhabitable Chart is a set view: the camera rises to look straight down through the cutaway roof, the embroidered rug sits at the centre like the wheel's hub, and the anchors sit round it where they always are. Either person's perspective can be shown. A sharing preview is private by default and shows only what the player chooses.

The Orrery is the chart's working keepsake: two rings, one per person, turned until a found piece on each meets the brass pointer, which replays the memory that contact holds. Our Chart, the full wheel and list, is open from the very first visit. Nothing is locked behind discovery.

### 5. When the truth is uncertain

When a birth time is unknown the houses are unknown, so the game never invents one. A contact without house data shows as an aspect between two planetary objects, not between two anchors, and its card says plainly that the house is not known. A symbolic encounter, used where the pair has no matching contact, says it is symbolic. The pair's saved chart, today's real sky and the game's gentle weather are three different things and are never shown as one.

### 6. Exact Studio arrangement — system-study@1

Two pages: the system page with counts `cases` 6, `comparison` 4, `materials` 7; the conditions page with `conditions` 7. Diagrams are supplied vector drawings drafted from §2 to §5 with invented data only. Illustrations are generated, carry no text, glyphs or chart lines except the soft threads where asked, and share one light, one parchment ground and one hand with the accepted cottage sheets.

**Page 1 — The chart in the house**

- **The Inhabitable Chart** (generate, wide; `system.overview.overview`): The furnished cottage seen from straight above through the cutaway roof at dusk, the loft floor cut back to show the ground floor beneath. The embroidered round rug at the centre, the armchairs and poufs round it, the stove glowing at the hearth, the round table, the kitchen run, the desk under the stained glass, the bookcase, the keepsake chest by the door, the nest under the round window with the bear Budling asleep in it. Four soft gold threads arc gently between anchors: desk to hearth, table to keepsake chest, bookcase to armchair, kitchen counter to the nightlight on the loft sill. The threads glow faintly and cast no light. Everything else is as calm as an ordinary evening.
- **Twelve anchors on one plan** (supplied; `system.diagram.diagram`): The furnished ground and loft plans side by side, each of the twelve anchors circled and numbered 1 to 12 with its house name, positions exactly as in §2. A small selector beside them reads Pair A, Person 1 and Person 2. A note: one anchor can hold many placements.
- **The planetary objects** (generate; `system.cases.case-1`): A quiet still life of the ten planetary objects of §3, drawn as they stand in the house and grouped on a long honey shelf against cream plaster: the warm lamp, a crescent nightlight, the quill and sealed letters, the painted vase, a small model of the iron stove, a mug on a book, the carved clock, the radio, the fishbowl and the round hatch's brass ring set upright. Each in its own material, none labelled.
- **Aligning the Orrery** (generate; `system.cases.case-2`): The brass Orrery on its honey stand near the writing desk, seen close. A hand turns the outer ring while the inner ring rests; two small found pieces, a tiny painted star and a tiny brass star, are just meeting under the pointer. The bear Budling watches from the arm of the chair.
- **A Mercury letter** (generate; `system.cases.case-3`): Three moments in a row. The bear Budling noses a folded cream letter from under the right armchair. The letter in the player's hand on the way across the room. The letter laid on the writing desk under the stained glass, its rose wax seal unbroken, the desk lamp lit.
- **A little tangle** (generate; `system.cases.case-4`): Three moments. The Budling batting a ball of lavender yarn by the hearth, loops everywhere. The loops gently straightened across the rug. Mrs. Birdsong's knitted scarf hanging from the loft bed's post.
- **A pressed flower** (generate; `system.cases.case-5`): A book from the arched bookcase lying open on the table, a pressed dusty-rose flower between its pages, and the hand-painted vase beside it with the same flower fresh.
- **Moonlit window** (generate; `system.cases.case-6`): The Budling resting in its nest under the round front window at night, moonlight laying a pale circle across the blanket, the fishbowl dark and still on the sill above.
- **Two perspectives** (supplied; `system.comparison.compare-1`): The same ground plan twice. Left: Person 1's houses, with three invented placements as small icons at anchors 3, 7 and 10. Right: Person 2's houses, the same anchors, different invented placements at 4, 5 and 11. One selector between them.
- **Threads off and on** (supplied; `system.comparison.compare-2`): Left: the everyday room from the default camera, no lines anywhere. Right: the Inhabitable Chart with two selected threads only, and a note that they fade on exit.
- **Known and unknown birth time** (supplied; `system.comparison.compare-3`): Left: a Mercury letter going to anchor 3 because the house is known. Right: the same encounter with the birth time unknown: the letter is delivered to the writing set itself, the card reads "house not known" and the aspect is shown between the two planetary objects. No house is invented.
- **Two pairs, two homes** (supplied; `system.comparison.compare-4`): The same overhead plan for Pair A and Pair B, both invented. Different derived accent colours on the same furniture, different bounded details at different anchors, the same twelve anchors underneath.
- **Materials**: seven swatches, §7.

**Page 2 — Conditions and exclusions**

- **Invented charts only** (supplied; `conditions.conditions.condition-1`): A card stating that every chart, placement and contact on the sheet belongs to the invented Pairs A and B. No real birth data, names or places in the art, Git, fixtures or packages.
- **Many placements, one anchor** (supplied; `conditions.conditions.condition-2`): The round table with eight invented Venus placements: one vase and two small details on it, and the inspection card listing all eight. Crossed out beside it: eight vases.
- **Found, not swept** (supplied; `conditions.conditions.condition-3`): The discovery path drawn as five steps: notice, gently touch or look, reveal an object, memory, Bond Book page or Orrery piece, optional See the connection, keep or display. Crossed out beside it: glowing quest markers, sparkle on every object, a tap-every-piece sweep, timers and streaks.
- **Open from the start** (supplied; `conditions.conditions.condition-4`): Our Chart, the full wheel and list, open on the first visit; the Orrery free and in the house; the premium Observatory kept separate and outside the cottage.
- **Alone or together** (supplied; `conditions.conditions.condition-5`): Every encounter completed by one player alone, at any hour; the other person can add to the Orrery later. Nothing waits on a real-world time or on the second person.
- **Still and calm** (supplied; `conditions.conditions.condition-6`): Reduced motion beside full motion: threads appear at once with no drawing-in, the camera cuts rather than rises, encounters play as still storyboard cards, and a spoken description stands in for each.
- **Private by default** (supplied; `conditions.conditions.condition-7`): The sharing preview of the Inhabitable Chart, off until chosen, showing only the selected threads and the chosen perspective, with no names, dates or places.
- **Production notes** (`conditions.production-notes.text`): every chart here is invented. Positions follow ARC-001-furnished. The Saturn and Neptune moments are drawn on PRP-013 and PRP-014; the full trigger table is written at implementation against real saved data.

### 7. Palette

The accepted cottage palette. Threads are drawn in muted brass, softened.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted |
| Moss sage | `#918A59` | LM-04 swatch as used in COL-013 and COL-014 |
| Muted brass | `#C98D36` | ARC-001, approved; the threads and the Orrery |
| Sea glass | `#A9C9C2` | COL-033, accepted; the bowl and the moonlight |

### 8. Review gate

- All twelve anchors are present, in the places the furnished plan gives, and both perspectives use the same twelve.
- Every planetary object is the accepted piece, readable by its material without a label.
- Threads appear only in the Inhabitable Chart, only selected ones, and nowhere in everyday play.
- The unknown-birth-time case shows no invented house.
- No real chart data, names, dates or places anywhere; no glyphs or readable writing in the illustrations.
- Mrs. Birdsong and the bear Budling are the accepted characters, unchanged.
- Review once, then file.

## Open items

- Non-blocking: the trigger table that decides which encounter appears for which contact is written at implementation, resolved against real saved data.
- Non-blocking: the small icons used on the diagrams for placements are placeholders until the chart interface settles its own.
- Non-blocking: the exact camera height and fade timing of the Inhabitable Chart are tuned in the greybox.

## Image-generation brief

A warm storybook system sheet for a round rose-shingled cottage whose rooms quietly hold a couple's star chart, from the same hand as the accepted cottage art, on parchment. The hero: the furnished cottage seen from straight above through a cut-away roof at dusk, an embroidered round rug at the centre, armchairs, a round table for two, a sage kitchen, a writing desk under round stained glass, a keepsake chest by the door, a small bear companion asleep in a woven nest, and four faint gold threads arcing between pieces of furniture. Then small scenes: a still life of ten homely objects on a shelf, hands turning a brass orrery, a folded letter found under a chair and laid on a desk, a ball of yarn untangled, a pressed flower in a book beside a vase, a companion asleep in moonlight. No text, no symbols.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. No game change.

## Review record

Founder accepted both synastry pages on December 20, 2026 Pacific, after independent review of the exact images. Concept art only. The twelve anchors and two perspectives follow the furnished plan. Only selected connections appear in Chart view; the everyday cottage has no lines. All examples are invented. Unknown birth time means no house assignment; sharing is private by default. Storyboard details are illustrative and do not supersede accepted prop sheets. Gameplay, contact rules, camera and privacy controls are not verified by these images. No game changes.

- [Page 1 — The Chart in the House](../../places/ARC-001-synastry-r01.png)
- [Page 2 — What the House Keeps Quiet](../../places/ARC-001-synastry-r01-page-2.png)
