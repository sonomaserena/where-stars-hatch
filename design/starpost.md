# Starpost
## Correspondence, gifts and social connection

**Status:** Founder-approved required free core gameplay scope, December 10, 2026 (D-030). All recommendations from the Starpost design review are adopted. Use this as the canonical creative and functional brief before revisioned Concept Engine plans; no actual art, UI implementation, external service, deployment or new spending is authorized by this documentation change. Prototype interaction timing and technical choices within the existing milestone order.

## 1. Identity and access

A magical postal system combines everyday asynchronous messaging with tangible handwritten correspondence. No conventional cellphones or phone calls, separate postmaster, social network, friendship level, postage currency, public stranger messaging or paid messaging. Keep emotional attachment, low stimulation, solo completeness and local-first privacy.

One per-garden correspondence record supports multiple access routes:
- **Starpost mailbox (PRP-023):** outside the cottage by the entry, painted wood, curved roof, brass star emblem, little flag, opening and collection affordances. Flag rises for pending mail; no mandatory walk or visit to claim it.
- **Correspondence Book (PRP-024):** portable illustrated address book and inbox accessible from anywhere indoors/outdoors. Read, compose, send, receive, archive, gift and revisit without returning to the cottage. Entry at a convenient unobtrusive location; preserve existing fixed Our Chart, Bond Book, map and door controls, mobile safe areas and quiet overlay behavior.
- **Button (CH-03):** occasional physical courier with letters, flowers, small parcels, souvenirs. Preserve his identity and behavior; he never steals player gifts. His absence cannot delay mail indefinitely.
- **Starletters (PRP-029):** a folded celestial paper bird carries a letter when Button is unavailable, or as a rare magical delivery scene; no second inventory record, independent wildlife or requirement to watch flight. Offer a simple static equivalent.
- **Writing desk (FUR-012):** cozy optional physical composition point; same book/history. Receiving and reading do not depend on the desk.

The inbox, mailbox and visual deliveries are views of a single logical delivery, with stable message/parcel identity and exactly-once claiming. Reading remotely clears the same unread marker and collecting at one route resolves all others. Deliveries can still have optional ambient visual acknowledgement. No duplicate items from animation, reload, retries or multiple devices. No daily mail-check tasks, streaks, persistent alert badges, forced sound, timers or gifts that spoil.

## 2. Contacts and interface

Contacts are residents met in play who offer correspondence, and the real person with current authorized access to the same garden (existing two-person model; no expanded multiplayer authorization). Resident portraits, individual paper, handwritten signatures and seals distinguish personality. Do not add an address field containing real email, phone, birth data or location. Keep the book per garden; never merge contacts from unrelated gardens.

Three views share one history: **Contacts**, **Letters**, **Parcels**. Contacts show portrait/name and a gentle relevant activity or absence hint for residents; selecting opens their correspondence and compose/send-gift actions. Letters show thread/history, received/sent/queued state, read, reply, archive and delete; Parcels show pending or claimed gifts and contents. Offer clear labels, readable body typography, keyboard and touch accessibility, screen-reader announcements and static/reduced-motion alternatives. No public presence or read receipts for real people. Use Celestial Folkcraft mulberry/parchment, pressed flowers and wax seals, with restraint and sufficient contrast. Quiet delivery indicators must never obstruct play; no required push notifications. The founder-reviewed mockup is a functional reference, not a mandated layout.

## 3. Resident correspondence

When first meeting a resident, offer contact exchange naturally; no need to collect contacts for progression. Residents use authored context-sensitive messages and reply choices, no generative AI conversations. Allow saying hello, asking about well-being, places/wildlife/discoveries, following up prior dialogue, invitations to tea/fishing/stargazing/walks and sending gifts. Replies, recipes, stories, souvenirs and little surprises reflect resident personality, previous encounters and actual garden context. A resident may politely decline or suggest later; no obligation to reply or penalty for silence. No unlimited gift farming or repetitive auto-replies: use bounded authored opportunities and existing cooldowns without player-facing timers.

| Resident | Correspondence character |
| --- | --- |
| Mrs. Birdsong | Warm thoughtful letters, botanical paper, ribbons and knitting |
| Angler | Brief observations, gentle wisdom, pond illustrations |
| Button | Chirps, illustrated notes, peculiar parcels |
| Gardener | Planting observations and flower sketches |
| Cartographer | Trail notes and little maps |
| Mothkeeper | Evening wildlife notes and soft nocturnal motifs |
| Juniper | Orchard news, fruit and cheerful notes |
| Bramble | Workshop notes and carved-object observations |
| Mallow | Recipes, experiments and tea invitations |
| Clover | Age-appropriate naturalist sketches and observations |
| Peregrine | Travel postcards, melodies, occasional souvenirs |
| Fern | Mushroom sketches and unusual discoveries |
| Nettle | Infrequent, short meaningful correspondence |
| Wisp | Rare mysterious illustrated celestial messages |

These are initial content directions, not new residents or guaranteed messages each visit. Peregrine might write from an off-world journey without simulating or constructing the destination. Example: a postcard about wind singing through distant trees with a pressed flower enclosed. Do not invent accessible regions implied by postcards. Preserve existing narrative and disclosure rules for each resident.

## 4. The Living Rhythm integration

Physical availability and postal availability are separate. Use the shared deterministic scheduling and authored behavior layer from [The Living Rhythm](living-rhythm.md), not an independent reload-random schedule. Available residents may respond promptly; busy residents respond after their activity; traveling residents can send observations; away residents may receive and occasionally reply remotely; resting residents reply later. Resting is a correspondence behavior within the existing physical state model, not a required fifth physical state. A player can send a letter at any time after meeting a resident. Away periods can last hours or days; avoid making all residents instantly accessible through a reply. Replies recur and are saved; no essential information, growth or cake progression waits for a real-world postal response. Offer existing reliable alternatives when required. No conversation demands on the player or notifications to return on a specific day.

Special delivery encounters reuse the living world: Button carries a parcel near the orchard, the companion notices a raised flag, a resident mentions an owl or Mushroom Hollow, a note floats at the dock in a bottle. Preserve the existing bottle idea as approved scope: in a shared garden the intended other player finds it, solo it can wash back on a later visit. These are optional presentations of one system; avoid forced rarity chasing, duplicate claims, or guaranteed sightings of intermittent wildlife. A clue is contextual and does not promise a creature is present.

## 5. Invited-person correspondence and safeguards

Free-form messages are for mutually authorized real players only, within their existing private shared garden. Send own text, flowers, baked treats, keepsakes, gifts, approved in-game photographs, discoveries and invitations. Recipient chooses to read, reply, accept, decline, store or display as appropriate. Never simulate the real person, fabricate a reply or pressure engagement. No public chat, searchable users, direct contact outside permission, public online status, read receipts, forced responses, unsolicited stranger messaging or live calls. Solo players retain the complete resident experience.

Before enabling real-player text and attachments, implement consent, authorization, age-appropriate protections, blocking/muting, reporting and abuse response, reasonable rate/size limits, safe text rendering (plain text or strictly sanitized), safe in-game image attachments, and clear deletion/withdrawal semantics. Age/consent requirements and actual moderation/hosting design must be validated before release; prefer a restricted message feature if safe delivery cannot yet be supported. Do not introduce arbitrary external uploads, executable markup, public links or raw birth data. No real correspondence in Git, test fixtures, art generation or production packages. Existing shared-garden architecture/hosting remains an open technical choice; no new account requirement for solo play. Any asynchronous shared implementation must respect existing scoped authorization, current recipient access, revocation, privacy, idempotency, retries, and storage limits. Drafts and queued messages remain understandable offline; do not claim delivery before actual acknowledgement. Save/restore and cross-device sync must not recreate deleted messages, revoked invites or already claimed items. Respect privacy/deletion even when letters were displayed or backed up; explain limits of copies already downloaded. Archive is not a bypass for withdrawal. No automatic publication or sharing of personal information.

## 6. Gifts, memories and customization

Reuse existing collectible, food, flora and keepsake identities. Gift transfer should be explicit and atomic, with recipient consent, no double claims or accidental loss. Do not give away essential quest ingredients or unique progression records accidentally; share an illustrated discovery or suitable copy where appropriate. Parcel wrapping, ribbons, envelope/paper colors and wax seals are free creative choices using existing material families. No postage price, inventory grind, daily tasks or gifts tied to relationship scores.

Use the cottage's writing desk, keepsake chest, memory display and new letter board to preserve selected correspondence. Private by default: display only material authorized for that space, with preview and removal; real-person content cannot become a shared/public exhibit without applicable consent. Favorite letters may be revisited through the book, pinned, framed, or stored. The board is curated and bounded rather than covering every wall. Resident stationery: botanical, pond illustration, landscapes, fungi sketches and celestial motifs; player chooses their own colors/seals. This is a communication archive, not a redundant Field Journal or Bond Book. Chart-linked Mercury letter discoveries still belong to their existing gameplay and actual chart connection; ordinary mail does not claim astrological significance automatically.

## 7. Production coverage

Use [Master Asset Register](asset-register.json), [Concept Engine](../concept-art/engine/README.md), [cottage specification](cottage-spec.md) and [Living Rhythm](living-rhythm.md). Required assignments (exact revision determined when plan is made):
- PRP-023-mailbox-function — individual mailbox, mounting, open/closed, flag and scale/clearance.
- PRP-024-book-and-interface — physical book plus UI study: contacts, history, compose, gifts, empty/queued/unread/disabled/privacy states and accessible/mobile variants.
- PRP-029-fold-and-flight — individual celestial paper bird, fold, flight, landing/unfold, static equivalent.
- PRP-030-bottle-function — individual dock bottle, float/retrieve/open and solo/shared alternatives.
- COL-043-overview — stationery and envelopes; reuse PRP-011.
- COL-044-overview — wax seals and stamps.
- COL-045-overview — parcels and gift packaging.
- COL-046-overview — resident postcards and stationery personality.
- COL-047-overview — display board and related memory/desk/chest arrangements.
- CH-03-delivery-motion — supplement Button's existing design, carry/flight/perch and release clearance; no redesign.
- PRP-024-starpost-system — system sheet showing unified mail flow, physical/portable access, scheduling, private real-player correspondence, optional scenes and accessibility.

No new UI category or duplicate mesh IDs required. All eleven are required production coverage, not eleven images necessarily; share panels/references and reuse accepted art. Fit mailbox and writing desk/display in ARC-001 blueprint/exterior/furnished studies. Use actual scale, animation clearance, touch and accessibility tests. All new concept plans follow save-before-approval. Production packages use synthetic illustrative messages.

## 8. Implementation sequencing and acceptance

Stage 1: approved asset/interaction plans and mailbox/book/writing desk integration; local authored resident correspondence and stable delivery records. Stage 2: Living Rhythm response timing, parcels, optional Button/Starletter/bottle scenes and memory display, including accessibility. Stage 3: authorized real-player messaging and gifts using verified shared-garden privacy, moderation, storage, invite/revocation and recovery architecture. Stage ordering is a planning dependency, not an authorization to interrupt other milestones or deploy. Preserve all accepted art and functional behavior.

Test first-meeting contact exchange, portable and physical access to the same records, delayed/away replies, quiet notification and no duplicate parcels, reload/offline/save migration, resident and Button absence, solo bottle return, no blocked growth, separate garden scopes, two-device authorized delivery and concurrent claim, consent, mute/block/report, deletion and invite revocation, backup/restore non-resurrection, age-appropriate safeguards, keyboard/touch, muted/reduced-motion and actual phone legibility. Verify actual shared service before claiming delivered messaging or private synchronization; founder accepts art and gameplay separately. No runtime completion implied.
