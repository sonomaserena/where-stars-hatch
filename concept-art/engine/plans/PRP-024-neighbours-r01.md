# PRP-024 — The Correspondence Book | Neighbours r01

- Status: `approved` by the founder on 2026-12-25: "Yes I approve both plans". The approved text is commit `63b9e26`. Drafted by Claude Code the same day after she asked to "do the rest of the concept sheet plans first". Plan approval is not artwork acceptance, fit validation or authorization to spend.
- Assignment: `PRP-024-neighbours`, system sheet, required; category prop; Studio family `system-study@1`, both pages.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-024-neighbours-r01.png` and `-page-2.png`.
- Previous revision: none. It adds to the accepted [book and interface](PRP-024-book-and-interface-r01.md) and [Starpost](PRP-024-starpost-system-r01.md) sheets and redraws neither.
- Structured brief: [PRP-024-neighbours-r01.json](PRP-024-neighbours-r01.json). Panel guide: [PRP-024-neighbours-r01.guide.json](PRP-024-neighbours-r01.guide.json).
- Source revision: `0a43ce3`. Decisions D-123, D-122, D-075, D-030.

## Part 1 — Production specification

### 1. What this sheet is

The book is already drawn, and so is its post. What nobody has drawn is the part where it becomes the neighbours' phone book: the felt portraits, two tin cups on a strand of yarn, the view that goes and finds somebody, and what you see when they're away.

Its line is "Hold the cup to your ear."

Sources, inspected by Claude Code on 2026-12-25:

- `concept-art/places/PRP-024-book-and-interface-r01-page-1.png` (`fb68f4fd…6c02bdaf`): the accepted indigo book. Its sample contacts, a bear, a hare, an owl and a fox, are stand-ins and not neighbours in this game.
- `concept-art/places/COL-046-overview-r01.png` (`7918d4bb…0706bd17`): each neighbour's stationery.
- `concept-art/characters/CH-02-mrs-birdsong.png` (`9e590a51…f4ddff7f`), `CH-01-identity-turnaround-r01.png` (`4326f171…0add7042`), `CH-19-identity-turnaround-r01.png` (`4158b684…a635d16a`), `CH-24-identity-turnaround-r01.png` (`d2967660…ed3e4651`): Mrs. Birdsong, the Angler, the Mothkeeper and Peregrine.
- `concept-art/wardrobe/CH-10-identity-turnaround-r01.png` (`7d71beea…af71e39a`): the player.
- `concept-art/companions/CH-05-hatchling-turnaround-r01.png` (`8d779baf…a23bfb55`): the bear hatchling.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…52ffc5b4`): the hearth.
- `concept-art/places/ARC-018-exterior-r01.png` (`6339c4fc…ebfc21a0`) and `LM-10-quiet-places.png` (`aceb7e52…f850fffc`): the Nest and Nettle's gate.
- Written: [The Correspondence Book](../../../design/game-design.md#the-correspondence-book), [At home without you](../../../design/game-design.md#at-home-without-you) and [Starpost](../../../design/starpost.md).

### 2. What stays exactly as accepted

- The book: indigo cloth, one brass star, parchment pages, red ribbon, pressed flowers.
- Letters and Parcels stay as they are. Only Contacts grows.
- Everyone matches their own sheet, and only real neighbours appear.
- There's no telephone anywhere in the world. A real phone appears only as the outline of the player's own screen.

### 3. What is new

**The portraits.** Each neighbour is a small round felt picture in a stitched hoop, sewn on the page like a badge. It's their head and shoulders, looking at you.

**The cups.** Two plain tin cups, a little dented, joined by rose yarn. When you call, the yarn runs off over the curve of the planet and lies slack in the grass. When they pick up, it pulls tight. Nothing rings. Theirs gives a small tug.

**Away.** The hoop is still there and the person isn't. You see what they left: Mrs. Birdsong's chair with the knitting on the seat, or the Angler's hat on its peg.

**The message.** Mrs. Birdsong's begins before she's noticed. The Angler's is mostly water.

**The away slip.** A small card on their own paper, tucked under the ribbon where the reply would go.

**Calling home.** The first page belongs to your own little one.

### 4. Exact Studio arrangement — system-study@1

Two pages. System page counts: `cases` 6, `comparison` 2, `materials` 8. Conditions page count: `conditions` 5. Paintings carry no text, letters or numbers. The eight supplied drawings are plain line drawings, and their words are set in the Studio.

**Page 1 — Hold the cup to your ear**

- **Someone picks up** (generate, wide; `system.overview.overview`): A wide late-afternoon view across the curve of the small grassy planet: at the left the player in their lavender jumper stands by the path with a dented tin cup held to one ear, smiling; a strand of rose yarn runs from the cup, pulled perfectly straight, just above the grass and daisies and over the hill; at the far right Mrs. Birdsong sits in her wooden chair with the other cup at her ear, knitting in her lap, already talking with one finger raised.
- **One neighbour's page** (supplied; `system.diagram.diagram`): The player's phone upright, showing one page of the book: the round felt portrait large at the top, the name and one short line about their day beneath, then three wide buttons, Call, See where they are, Write. A note points to the portrait: tap to look closer.
- **Everyone you've met** (generate; `system.cases.case-1`): The indigo book open on a wooden table, six round felt portraits in stitched hoops sewn to the parchment page, the Angler in their straw hat, Mrs. Birdsong with her buns and brass glasses, the Mothkeeper with beaded locs, Peregrine in the patchwork coat, and two hoops still empty with only a faint chalk circle; the red ribbon lies across, a pressed daisy in the corner.
- **There they are** (generate; `system.cases.case-2`): Looking down past the tops of round trees to the pond, where the Angler sits on the end of the little wooden dock with their line in the water, quite unaware, evening light, the player a tiny figure on the path far behind.
- **Away for now** (generate; `system.cases.case-3`): Two round felt portraits in stitched hoops, close up side by side, with nobody in them: in one an empty wooden chair with rose knitting and two needles left on the seat, in the other a woven straw hat with a teal ribbon hanging on a wooden peg.
- **It's already started** (generate; `system.cases.case-4`): Mrs. Birdsong at a small table in the Nest pouring tea and chatting happily to the teapot, a dented tin cup with rose yarn lying forgotten at her elbow, tipped toward her and catching every word.
- **An away slip** (generate; `system.cases.case-5`): The open book with a sealed letter tucked under its red ribbon and two small cards resting on top, one cream with a pressed lavender sprig, one sage linen with a tiny embroidered reed, each tied with thread, blank where writing would be.
- **Calling home** (generate; `system.cases.case-6`): Inside the cottage by the lit hearth, the small honey-coloured bear hatchling on a low wooden table with its whole muzzle pushed into a tin cup, eyes crossed with interest, one paw about to nudge the cup off the edge, rose yarn trailing away toward the door.
- **Here, busy or away** (supplied; `system.comparison.compare-1`): The same page three times. Here: all three buttons ready. Busy: all three ready, with a line saying what they're in the middle of. Away: the empty portrait, Away for now, See where they are greyed out, Call and Write still ready.
- **A neighbour or a real person** (supplied; `system.comparison.compare-2`): Two pages. A neighbour's has Call, See where they are and Write. The other player's has Write and Send a gift, and nothing that says whether they're about.
- **Materials**: eight swatches, §5.

**Page 2 — Good manners**

- **How far the view goes** (supplied; `conditions.conditions.condition-1`): Three stopping places: out in the open it settles beside them; when Mrs. Birdsong is indoors it stops outside at her lit window; with Nettle it stops at the gate.
- **Back to me** (supplied; `conditions.conditions.condition-2`): The view leaving the player, crossing the trees and settling, then two ways home: the Back to me button, or a push of the stick. The player's figure hasn't moved.
- **While you're talking** (supplied; `conditions.conditions.condition-3`): The phone upright during a call: the garden above, and the small speech card with the neighbour's portrait in the bottom third, never higher.
- **With motion reduced** (supplied; `conditions.conditions.condition-4`): The yarn shown already tight, and the view changing with one gentle fade in place of the journey.
- **What the book never does** (supplied; `conditions.conditions.condition-5`): Crossed out in a row: a green dot, a count of missed calls, a date they'll be back, a ringing bell, a list ranking your friends.
- **Production notes** (`conditions.production-notes.text`): Every call is written ahead. A message you leave is answered later by letter. Nobody is moved by being looked at.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Indigo cloth | `#2B3A5E` | Printed on the accepted book sheet |
| Parchment | `#F5E6CC` | Printed on the accepted book sheet |
| Brass | `#C9A84B` | Printed on the accepted book sheet |
| Ribbon red | `#C96A4E` | Printed on the accepted book sheet |
| Rose yarn | `#D49A9C` | COL-014, accepted; proposed for the strand |
| Tin | `#AEB1AE` | Chosen by eye; not final |
| Sage linen | `#7A8B5A` | Printed on the accepted book sheet |
| Honey wood | `#ECA140` | ARC-001, approved |

### 6. Review gate

- The book is the accepted indigo one.
- In the wide picture the strand is one straight line you can follow from cup to cup.
- The portraits look sewn, and they're plainly the people on their own sheets. No bear, hare, owl or fox contacts.
- The empty portraits feel like somebody has popped out, not like somebody is gone for good.
- Mrs. Birdsong hasn't noticed the cup.
- The cup really is about to fall off the table.
- The Angler doesn't know they're being looked at, and it feels fond, not like spying.
- No telephones, and no words in any painting. Review once, then file.

## Open items

- Non-blocking: the final words on the buttons and slips are written in the game's own voice when it's built.
- Non-blocking: button sizes and spacing are settled on the founder's phone.
- Non-blocking: only four neighbours' portraits are drawn here. The rest are made from their own sheets, the same way.

## Image-generation brief

Seven warm storybook paintings about an old-fashioned way to call your neighbours on a tiny felt planet. The first is wide: a doll in a lavender jumper holds a dented tin cup to one ear, and rose yarn runs dead straight over the curve of the grass to grandmotherly Mrs. Birdsong, in her chair with the other cup, already talking. Then six smaller ones: an indigo cloth address book with round felt portraits in stitched hoops; a view over treetops to the Angler fishing off a little dock; two empty portraits, one with knitting left on a chair and one with a straw hat on a peg; Mrs. Birdsong chatting to her teapot with the cup forgotten at her elbow; two small blank cards tucked with a letter under a red ribbon; and a honey-coloured bear hatchling with its muzzle in a tin cup, about to knock it off the table. Match the approved book and characters exactly. Felt, yarn, tin, parchment and honey wood in soft Celestial Folkcraft light. Fond and quietly funny. No telephones, text or letters.

## Handoff

Approved and ready to paint from the references above. Show the founder the finished pages, and file them only on her approval. The accepted book and Starpost sheets don't change. No artwork made, nothing spent, no change to the game.
