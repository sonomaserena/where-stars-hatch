# PRP-024 — Starpost | System sheet r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("Start"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `PRP-024-starpost-system`, system sheet, required; category prop; Studio family `system-study@1`. Subjects, each keeping its own ID: PRP-023 Starpost mailbox, PRP-024 Correspondence Book, PRP-025 Envelopes and stationery, PRP-026 Wax seals and stamps, PRP-027 Gift wrapping and parcels, PRP-028 Resident postcards, PRP-029 Celestial paper bird, PRP-030 Message bottle, DEC-019 Letter display board, CH-03 Button, FUR-012 Writing desk, FUR-014 Keepsake chest, FOD-006 Gift. The sheet [Starpost §7](../../../design/starpost.md#7-production-coverage) asks for: unified mail flow, physical and portable access, scheduling, private real-player correspondence, optional scenes and accessibility.
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/PRP-024-starpost-system-r01.png` and `-page-2.png`.
- Previous revision: none. Completes the correspondence trio after the writing desk [FUR-012](FUR-012-correspondence-r01.md) and the displays [COL-047](COL-047-overview-r01.md). The individual pieces get their own sheets (PRP-023, PRP-024 book and interface, PRP-029, PRP-030, COL-043 to COL-046, CH-03 delivery motion). This sheet shows how they work together and designs none of them.
- Structured brief: [PRP-024-starpost-system-r01.json](PRP-024-starpost-system-r01.json). Panel guide: [PRP-024-starpost-system-r01.guide.json](PRP-024-starpost-system-r01.guide.json).
- Source revision: `e59c383`. Decisions D-030, D-050, D-062, D-064, D-066.

## Part 1 — Production specification

### 1. What this sheet is

Starpost is the game's post: letters, postcards and parcels between the player, the residents they have met and, in a shared garden, the one real person who shares it. It is not a phone, a feed or a social network. A letter can arrive in several pretty ways, but every way is the same letter. That is the whole idea this sheet has to make plain.

Picture one note from Mrs. Birdsong. The player can read it in the Correspondence Book while sitting by the pond. Back at the cottage the mailbox flag is up for it, and opening the mailbox finds the same note, already read. On another day Button might bring it in his beak, or a folded paper bird might glide in with it. If Button is off chasing something shiny, the letter still arrives. Whichever way it comes, it is claimed once, never twice, and nothing nags the player to go and get it.

Sources, inspected by Claude Code on 2026-12-20:

- [design/starpost.md](../../../design/starpost.md), the founder-approved brief (D-030), §1 to §8.
- `concept-art/places/ARC-001-exterior-r01.png` (SHA-256 `98a57c39…e7fe36`), accepted: the porch, the stone steps and the right-hinged lavender door. The mailbox is not drawn there yet; the [r02 blueprint](ARC-001-blueprint-r02.md) puts its post at the entry.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`) and `concept-art/places/COL-015-overview-r01-page-2.png` (`3f48607e…eebe`), accepted: the reading wall where the desk, letter board and chest sit.
- `concept-art/characters/CH-03-button.png` (`4fb3e949…488c8`): Button as accepted. Shown unchanged.
- The approved plans for [FUR-012](FUR-012-correspondence-r01.md) and [COL-047](COL-047-overview-r01.md).

### 2. How the post works

- **One delivery.** Each letter, postcard or parcel is one record with its own identity, kept per garden. The book, the mailbox, Button, the paper bird and the bottle are only ways of showing it. Reading or collecting it at any one of them settles it everywhere. Nothing duplicates from an animation, a reload, a retry or a second device.
- **The book goes everywhere.** The Correspondence Book (PRP-024) has three views, Contacts, Letters and Parcels, and opens indoors or out. Reading, writing, sending, gifting and revisiting never need a trip home.
- **The cottage is the cosy way.** The mailbox (PRP-023) stands by the entry steps; its little flag rises while something is waiting. The writing desk (FUR-012) opens the book at a fresh page. The letter board, the chest and the drawer keep what the player chooses to keep (COL-047).
- **Couriers are optional scenes.** Button (CH-03) sometimes carries a letter, flowers or a small parcel. A celestial paper bird (PRP-029) carries one when Button is away, or now and then for the magic of it. A bottle (PRP-030) can drift to the dock: in a shared garden the other player finds it; alone, it washes back on a later visit. None of these has to be watched, and none can hold mail up.
- **Residents keep their own time.** Replies follow [the Living Rhythm](../../../design/living-rhythm.md): an available resident answers soon, a busy one after their task, a travelling one sends an observation, an away one now and then writes from afar, a resting one answers later. Each writes in their own character and paper (Starpost §3).
- **The real person writes their own words.** In a shared garden the invited person's letters are theirs alone. The game never writes for them, never shows when they are online or have read something, and never pushes for a reply.

### 3. What must never happen

No streaks, daily mail tasks, badges that stay lit, forced sounds, timers or gifts that spoil. No postage, friendship levels or public messaging. No real email, phone, birth data or place in any address. No real correspondence in Git, fixtures, art or packages: every letter on this sheet is a synthetic illustrated example with unreadable writing.

### 4. Exact Studio arrangement — system-study@1

Two pages: the system page with counts `cases` 6, `comparison` 3, `materials` 7; the conditions page with `conditions` 6. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text, and share one light, one parchment ground and one hand with the accepted cottage sheets.

**Page 1 — How the parts work together**

- **One letter's journey** (generate, wide; `system.overview.overview`): The cottage's front entry on a gold late afternoon. Beside the stone steps stands the Starpost mailbox on its post: painted wood, a little curved roof, a brass star on its door and its flag raised. Button perches on the roof with a ribbon-tied envelope in his beak. High over the rose shingles a folded celestial paper bird glides down. On the top step lies the Correspondence Book, open, a pressed flower between its pages.
- **One delivery, many views** (supplied; `system.diagram.diagram`): A single letter at the centre with its stable identity. Around it, the ways it can be seen: the book anywhere, the mailbox flag, the desk, Button, the paper bird and the bottle. One tick shows that claiming it at any route settles all of them. In from the left, the resident's Living Rhythm state sets when a reply comes.
- **Flag up** (generate; `system.cases.case-1`): The mailbox by the steps with its flag raised and the corner of a cream envelope showing at the half-open door.
- **The book anywhere** (generate; `system.cases.case-2`): The Correspondence Book open on a picnic blanket by the pond, a resident's letter with a pressed flower on one page and a little sketch of reeds on the other, a bear Budling peering in.
- **Button's parcel** (generate; `system.cases.case-3`): Button in flight near the orchard carrying a small ribbon-tied parcel by its string, looking very pleased with himself.
- **A paper bird** (generate; `system.cases.case-4`): A folded celestial paper bird, cream paper with tiny gold stars, alighting on the round window's sill and unfolding into a letter.
- **A bottle at the dock** (generate; `system.cases.case-5`): A small glass bottle with a rolled note and a cork, nudged against the dock's post on still water.
- **Kept** (generate; `system.cases.case-6`): A resident's postcard pinned to the letter board above the wall shelf, and a ribbon-tied bundle going into the keepsake chest.
- **Resident and real person** (supplied; `system.comparison.compare-1`): Two columns. A resident: authored letters in their own paper, replies on the Living Rhythm, gentle invitations, a polite "later". The invited person: their own words and gifts, no simulated replies, no online status, no read receipts, mute, block and report always at hand.
- **Alone or together** (supplied; `system.comparison.compare-2`): The bottle's two paths. Solo: thrown from the dock, it washes back on a later visit. Shared: the other player finds it at their dock.
- **At home or anywhere** (supplied; `system.comparison.compare-3`): The mailbox and desk beside the open book, with one arrow showing the same letter in both, read once.
- **Materials**: seven swatches, §5.

**Page 2 — Conditions and exclusions**

- **Exactly once** (supplied; `conditions.conditions.condition-1`): One parcel claimed at the mailbox while the book, a reload, a retry and a second device all show it already collected. One parcel, never two.
- **Quiet, not nagging** (supplied; `conditions.conditions.condition-2`): The raised flag and a soft mark in the book as the only signs. Beside them, crossed out: streak counters, a lit badge, a ticking timer, a wilting gift, an alarm bell.
- **Couriers are optional** (supplied; `conditions.conditions.condition-3`): Button off in the orchard and no paper bird in sight, and the letter still lands in the book and the mailbox on time.
- **Private by default** (supplied; `conditions.conditions.condition-4`): A shared garden with its two people only. Consent before letters open between them; mute, block, report, delete and withdraw; a separate book for each garden; nothing from the invited person displayed on the board without their say.
- **Still and calm** (supplied; `conditions.conditions.condition-5`): Reduced motion side by side with full motion: the paper bird arrives already resting on the sill as a still card, Button is simply perched with the letter, the flag change reads without animation, and a spoken announcement stands in for every scene.
- **Easy to reach** (supplied; `conditions.conditions.condition-6`): The book's entry point tucked into a quiet corner of the screen clear of Our Chart, the Bond Book, the map and the door controls, with readable type, strong contrast, large touch targets, keyboard order and phone safe areas.
- **Production notes** (`conditions.production-notes.text`): every message shown is a synthetic illustrated example with unreadable writing. The stages follow Starpost §8: resident post first, then timing, parcels and the optional scenes, then real-person letters only once safety and privacy work is verified.

### 5. Palette

The accepted cottage palette, with the two Starpost colours the brief names (mulberry and parchment) as proposed values.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved; mailbox post and desk |
| Cream wool | `#F3E3C8` | COL-014, accepted; envelopes and paper birds |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted; wax seals and ribbons |
| Muted brass | `#C98D36` | ARC-001, approved; mailbox star and flag hinge |
| Mulberry | `#7E4A66` | Starpost §2 names it; proposed, not final; the book's cover |
| Parchment | `#EFDDBA` | Starpost §2 names it; proposed, not final; the book's pages |

### 6. Review gate

- The sheet shows one letter seen many ways, claimed once.
- The book clearly works anywhere; the cottage pieces read as the cosy option, never a requirement.
- Button is the accepted Button, unchanged. The mailbox, book, paper bird and bottle follow Starpost §1 and stay loose enough for their own sheets to design.
- No readable writing anywhere, no real names or addresses, no badges, timers or streaks drawn as features.
- Reduced-motion and accessible alternatives are shown, not just mentioned.
- Review once, then file.

## Open items

- Non-blocking: the mailbox's exact design, mounting and flag are PRP-023; the book's screens are PRP-024-book-and-interface; the bird's fold and flight are PRP-029; the bottle is PRP-030; Button's carrying motion is CH-03-delivery-motion.
- Non-blocking: the mailbox's exact place at the entry, clear of the door swing and steps, is fitted on ARC-001-exterior and ARC-001-furnished.
- Non-blocking: mulberry and parchment are proposed values until the book's own sheet settles them.

## Image-generation brief

A warm storybook system sheet for a magical post in a round rose-shingled cottage, from the same hand as the accepted cottage art, on parchment in soft gold light. The hero: the cottage entry with a painted-wood mailbox on a post, its curved roof and brass star, flag raised; a small round bird perched on it with a ribbon-tied envelope; a folded paper bird gliding down over the shingles; an open mulberry address book on the step. Then the same letter in other places: the book by the pond with a pressed flower, the bird carrying a parcel near the orchard, a paper bird unfolding on a round windowsill, a corked bottle at the dock, a postcard pinned to a board and letters going into a chest. No readable writing, no text.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. This completes the correspondence trio. No game change.

## Review record

Founder accepted both Starpost system pages after independent visual review. Approved as system concept art only. Only synthetic letters are pictured. The illustrations and conditions do not approve the final individual props, book interface, exact mailbox location, game behavior, privacy controls or device accessibility. No game changes.

- Page 1: [PRP-024-starpost-system-r01.png](../../places/PRP-024-starpost-system-r01.png) · SHA-256 `cc763345cf43fd474f51bd00c44721576606817d4594872152076929032eca1f`.
- Page 2: [PRP-024-starpost-system-r01-page-2.png](../../places/PRP-024-starpost-system-r01-page-2.png) · SHA-256 `933f9b68ee3c63a037545e589ad1f68617205e3fdc86344aaa907e38b221c590`.
