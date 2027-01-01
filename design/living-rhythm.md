# The Living Rhythm
## Botanical ecology, wildlife and resident availability

**Status:** founder-approved creative and gameplay requirements, December 10, 2026 (D-029). The full recommended roster and production approach are adopted. Availability windows, cadence, habitat distribution and illustrative encounter conditions are initial game-balancing targets, to tune through playtesting; they are not claims about literal animal biology or completed runtime features. This specification governs the Master Asset Register, Concept Engine, Asset Foundry and future gameplay work. Preserve the existing milestone order and approved art. 

## 1. Design intent

The little planet is alive even when nobody is watching. Every visit should have a mix of familiar comforts and small changes: a dove cooing near the cottage, a flower opening, the empty telescope chair, a moth by a lantern or an owl glimpsed after dark. Use authored behaviors and bounded deterministic combinations. Keep the world calm, legible and welcoming to players who visit briefly or irregularly. No predation, deaths, frightening chases, competitive rarity, streaks, mandatory real-world waits or chores. Optional discovery and ambient observation complement existing progression; no extra currency or collection journal.

## 2. Botanical library

Use [Master Asset Register](asset-register.json) IDs; parent families BOT-001–008 and G01–06 remain intact. Individual flowers have distinct silhouettes rather than recolored identical meshes. Keep the four Venus-element colors (peach, sage, butter, lavender), dandelion sugar, pink dock lily dew, orchard fruit and existing Moon Garden mechanics; seasonal availability must not lock the Bloom Day cake or growth.

| ID | Flower | Habitat/design |
| --- | --- | --- |
| BOT-009 | Dandelion | Meadows and clearings; bud, yellow bloom, seed head and drifting seeds; sugar interaction |
| BOT-010 | Daisy | Grasslands and cottage paths |
| BOT-011 | Buttercup | Sunny meadow |
| BOT-012 | Forget-me-not | Pond edges and woodland |
| BOT-013 | Violet | Shaded woodland |
| BOT-014 | Bluebell | Woodland grove |
| BOT-015 | Foxglove | Woodland edge |
| BOT-016 | Lavender | Cottage garden |
| BOT-017 | Chamomile | Cottage garden and meadow |
| BOT-018 | Cosmos | Open field |
| BOT-019 | Snowdrop | Late winter / early spring |
| BOT-020 | Moonbell | Original fictional night-opening celestial flower |

All twelve require collection comparison plus individual species coverage: matched views, buds, blooms, foliage, attachment, underside, dormant and seasonal states, scale, repeatable colonies and harvesting states where relevant. Moonbell opening/closing and dandelion seed heads are states of the same identity. Use restrained light and static alternatives. Do not depict real-world toxic plants as edible or encourage real mushroom/flower foraging; cake ingredients are explicitly game objects.

| ID | Fungi |
| --- | --- |
| BOT-021 | Red-capped toadstool |
| BOT-022 | Chanterelle-inspired mushroom |
| BOT-023 | Cream button mushroom |
| BOT-024 | Shelf fungus |
| BOT-025 | Tiny clustered mushroom |
| BOT-026 | Mooncap (fictional luminous fungus) |

Show cap, gills or underside, stem/attachment, growth substrate, scale, colony variations and season/light states. Keep geometry reusable. BOT-037 fairy ring is an arrangement/system using these meshes rather than a new standalone mushroom model. Required study: ordinary ring and night/special encounter states at Mushroom Hollow, spaced modules, paths, camera readability and lighting. On selected evenings, companion curiosity, moths and Fern can create small recurring encounters or unexplained gentle moments. No forced magical event every visit. 

Woodland: BOT-027 broad fern with curled fiddlehead state, BOT-028 ivy, BOT-029 moonleaf shrub (pale undersides; distinct from T06 tree), BOT-030 berry bush, BOT-031 flowering climbing vine, BOT-032 moss cushion. Meadow: G01–03/G05, mixed wildflower colonies, dandelion seed heads and seed-bearing G03 plants; reuse existing assets. Aquatic: G04 reeds/cattails, BOT-007 lily pads, BOT-033 flowering water lily, BOT-034 duckweed, BOT-035 submerged vegetation, BOT-036 pond-edge flowering type (reuse named species if suitable). No duplicate IDs for a state or reused plant. Group foliage and aquatic families with focused coverage for distinct structural/functional species; use individual scale and repeatable patch, waterline and attachment studies. Woodland, meadow, cottage, pond, orchard and magical clearings must read differently through density, height, color, plant mix and clear circulation, with all four seasons. Avoid visual noise and blocked routes.

## 3. Wildlife roster and availability

Six original wildlife IDs remain. Ten additions close the gap between blueprint and register. The table is the initial gameplay schedule; preferred windows permit variation within them. Absence outside the intended window and intermittent presence within it are meaningful. Weather and habitat affect selection, never a real-world wildlife prediction. All animals are gentle. Wildlife is always "it", and never stops to look back at you the way a resident does ([D-102](decisions.md#d-102--they-games-from-your-charts-and-people-who-look-back)).

| ID | Creature | Preferred time | Seasons | Initial frequency / habitat |
| --- | --- | --- | --- | --- |
| WLD-001 | Butterfly | Day; occasional dawn/dusk | Spring/summer | Common intermittent; meadows/flowers |
| WLD-002 | Moth | Dusk/night | Spring–autumn | Intermittent; Lanternwood, lanterns, flowers |
| WLD-003 | Bee | Day | Spring/summer | Common intermittent; flowers/hive |
| WLD-004 | Firefly | Dusk/night | Spring/summer only | Intermittent; damp clearings, pond |
| WLD-005 | Frog | Dusk/night, rain; sometimes day | Warmer seasons / suitable weather | Intermittent; retain existing dock clue and encounter |
| WLD-006 | Snail | Damp mornings/evenings | Suitable seasons and weather | Occasional; ground and pond edges |
| WLD-007 | Owl | Night; occasional dusk | All | One eligible visit night per roughly 2–4 nights; woodland/perch, soft distant hoot |
| WLD-008 | Mourning dove | Dawn/day; occasional dusk | All | Common intermittent; cottage/orchard, gentle coo |
| WLD-009 | Squirrel | Dawn/day | All | Variable; woodland/orchard, gathering/resting |
| WLD-010 | Field mouse | Dawn/dusk/night | All | Occasional; grass/woodland, shelter |
| WLD-011 | Ladybird | Day | Spring–autumn | Occasional; foliage |
| WLD-012 | Dragonfly | Day; occasional dusk | Spring/summer | Occasional; water |
| WLD-013 | Moon-coloured beetle | Selected nights | Suitable conditions | Uncommon; moonlit woodland |
| WLD-014 | Bat | Dusk/night | Suitable warmer seasons | Intermittent; above trees, gentle flight |
| WLD-015 | Luminous snail | Damp/misty evening/night | Suitable conditions | Uncommon; woodland/pond |
| WLD-016 | Night sprite | Special night conditions | Suitable conditions | Rare recurring encounter; magical clearings |

Moon-coloured beetles, luminous snails and sprites have original fictional styling. The owl cadence is an encounter-availability target rather than a promise of seeing it on demand. Owl may perch, turn its head, hoot, rest and fly away; dove may perch, walk, coo, forage and fly. Other wildlife pollinates, gathers, rests, hides or travels with species-appropriate motion. No harmful interactions. Require overall comparative wildlife sheet, group bird/insect/mammal/magical studies and individual anatomy/motion coverage for all sixteen, including wings/legs, folds, takeoff/landing or locomotion, resting, contact points, clearance and scale at Wander/Look Closer/Little Universe. No extra animal model for a sound-only cue.

## 4. Shared scheduling architecture

Use a common eligibility/schedule layer with separate resident and wildlife behavior policies. Required inputs: local calendar date, hemisphere-aware season, existing day phase, weather, habitat, per-identity cadence and authored conditions. Distinguish regular, intermittent, conditional and special encounters. Derive schedule windows from stable saved garden/cosmetic seed and versioned rules (no raw birth records in schedule keys); repeated reloads must not reroll the roster, duplicate discoveries or reset absences. Persist relevant event outcomes, visit progress and schedule versions; deterministic calendar windows and bounded catch-up suffice while offscreen/offline, no continuous world simulation. Shared gardens resolve the same authoritative schedule and event identity across visitors, including time-zone differences; display local time appropriately without contradictory presence. Resolve actual clock/preview rules with existing real-sky and season systems. Preview or accessible encounter alternatives must be clearly labelled, not silently change the real clock or grant duplicate rewards.

**Local time and weather refinement (D-198).** Use the single resolved ordinary-visit clock/weather state from [the garden follows your day](game-design.md#light-sky-and-sound) for all ecology and residents, with deterministic symbolic fallback and authored first-evening/testing overrides. On resume or mode change reconcile eligibility safely; do not simulate missed closed-app minutes, pop residents out of view, reroll discoveries, or block essential encounters for players who cannot play at chosen real times.

Use habitat-specific quotas, spatial exclusion and low-frequency arrivals/departures; avoid all creatures spawning at once, disappearance in view, identical poses, teleporting or stacked audio. Fade or travel behind cover or beyond horizon when appropriate; whole-planet view also respects absence. Reserve quiet stretches and quiet days. Weather can change eligible activity, not reset accumulated discoveries. Use a small active pool, distance-based animation/audio and existing performance budgets; no new service required.

## 5. Residents: Comings and goings

Upgrade the December 8 exploratory idea to required scope. Individual routines include present/engageable, present/busy (short acknowledgement and later opportunity), traveling, and away/off-world. Away is a rabbit-hole-like state: no model on any visible part of the planet and no simulation of a hidden house, town or off-world route. Mrs. Birdsong's Nest is the only resident house, and being at home in it is its own state: she's out of sight but the lit window says where she is (D-101). Residents can walk behind Nettle's gate, leave over the horizon or otherwise depart believably; a return may bring a new authored story, news or a souvenir. Leave contextual traces (note, teacup, empty telescope chair, apple basket, Button's report) when appropriate, without making every absence an event. Existing dialogue cooldowns, authored conversations and consent boundaries remain. No player-facing exhaustive schedule grid or friendship score; natural hints and reliable alternatives for important guidance.

Initial character rhythms (exact hours and away lengths are tuning targets, all residents get an individual policy):
| Resident | Rhythm |
| --- | --- |
| The Angler | Spring to autumn: fishes in the morning and at dusk, rests in the afternoon, packs up after dark. Winter: no rod; bundled up on the same bench with a tangle of line in his lap, or up the hill with Mrs. Birdsong. Occasional brief absence; frog clue remains available, and the frog's own croaking leads to it when he's away (D-101) |
| Mrs. Birdsong | Morning tea, afternoon knitting/garden, dusk telescope, orchard visits and occasional trips. Reads inside the Nest when it rains, with the window lit. Some evenings she invites the player in (D-101) |
| Button | Roaming independently, perching, occasional absence; never steals player gifts |
| The Gardener | Garden and planting routines, shelter/rest in poor weather |
| The Cartographer | Walking/mapping routes, occasional off-world trips |
| The Mothkeeper | Mainly evening/night, daytime rest or absence |
| Juniper | Daytime orchard, gathering and occasional errands |
| Bramble | Workshop, gathering materials and breaks |
| Mallow | Bakery rhythms, prep/rest and errands |
| Clover | Short daytime naturalist outings and rest |
| Peregrine | Visits and music, sometimes away several days |
| Fern | Mushroom Hollow and woodland, weather-linked outings |
| Nettle | Selective appearances, solitude and gate departures |
| Wisp | Irregular celestial-condition appearances, gentle recurrence |

[Starpost](starpost.md) (D-030) adds a distinct postal availability policy using these same schedules: busy or resting residents reply later, traveling or away residents may write remotely. No physical return is needed for a reply, and essential progress never waits on mail.

### Seasonal lives and clothing (D-199)

**Founder-approved January 1, 2027.** Give every named resident a season-aware routine, without requiring four outfits or four new activities per resident. When work depends on nature, use the game's actual season, weather and availability, not the date alone. When work continues year-round, vary small tasks, props, dialogue and shelter rather than creating an economy or a new place. Keep the resident recognisable and available for essential guidance.

- **The Angler and Mrs. Birdsong:** preserve the accepted rod-free winter line tending, winter clothing and seasonal hats, and their existing shelter/visit patterns. Do not disturb approved rigs or appearances. Button needs no clothes; his perches and outdoor behaviour follow conditions.
- **The Gardener and Juniper:** sow/prepare in spring, tend in summer, gather seeds or ripe produce in autumn, and care for sheltered pots, prepare beds/tools, prune dormant orchard trees or mend baskets in winter, as appropriate. Preserve the Gardener's no-outdoor-watering winter routine, Juniper's weather-aware work, autumn apple availability, and [6.4 gardening](game-design.md#gardening-with-the-gardener). Do not require planting in frozen soil or harvest where fruit is absent.
- **Fern, the Mothkeeper and Clover:** nature outings follow eligible fungi, moths and other discoveries. In quieter seasons, offer sketching, a Field Journal study or another familiar quiet activity; no invented out-of-season sightings. The Cartographer, Peregrine, Nettle and Wisp retain their own rhythms, with weather-appropriate walks, travel, tending, shelter or appearances. Bramble and Mallow keep year-round workshop/bakery work with modest seasonal craft or pastry variations.
- **Clothing:** where outdoor exposure warrants it, use one recognisable base look with removable hat, scarf, mittens, coat or cape as appropriate; an already-warm outfit, indoor work or a natural creature may need no new garment. Fit to the same rig and protect face, hair, joint movement, hand/prop contact, silhouette and accepted style. Do not rebuild residents for wardrobe convenience or add fictional houses. Keep seasonal asset loads bounded and off when unused.

**Art before build:** in each resident's 6.2 kit, and before the retrospective 4.7 pass on existing residents, inventory accepted clothing, changed occupation props and required poses against their approved sheets. Record exactly which additional outfit/turnaround or movement/prop-contact references need founder-approved art (and which are unnecessary); prepare only the missing references via the existing Concept Art workflow *before assigning mesh, animation or runtime work*. Use the existing private look-dev/character preview and one scoped founder review, followed by game qualification. Carry the seasonal reference links and any explicit no-new-art decision into the packet. This is an advance planning reminder, not a new approval ritual or permission to spend. Check all four seasons, sunny/wet conditions, transitions and interrupted actions; no essential quest, discovery or activity is locked behind a season. Implement with 4.7, 4.5 as needed, and each resident's 6.2 build, not a separate wardrobe phase.

These are behavioral specifications, not new resident IDs or houses, the Nest excepted. Never simulate an invited real person as an NPC. Preserve asynchronous gifts, existing accepted resident identities and gameplay.

## 6. Discovery, accessibility and sound

Required encounters recur naturally after missed visits; never permanently miss an entry because of a season, clock time or resident absence. Provide a flexible revisit route or clearly labeled equivalent for time-limited discoveries, especially for daytime-only players; no clock manipulation or midnight play required. Essential guidance, ingredients, Bond Book growth gates and gifts get reliable alternatives independent of rare sightings or resident presence; preserve the existing known/unknown birth-data and symbolic fallbacks. Field Journal records wildlife/plant discoveries; Bond Book records actual chart-linked connections only (or clearly marked symbolic ones). No additional collection book, rarity score, countdown, streak, guilt, obligatory daily check or push alert. Rare means uncommon atmosphere, not greater player worth or reward power.

Soundscape: gentle intermittent dove coos in daytime, soft owl calls on eligible nights, eligible soft bee and cricket sounds; no audible insect wingbeats or flutter (D-055); no constant loop, sudden loud sounds or mandatory audio cues. Provide visual clues/quiet equivalents, independent existing sound controls, static/reduced-motion versions and comfortable contrast. Preserve seasonal night direction: fireflies spring/summer only; integrate distinct autumn/winter lighting via independent cozy/festive controls without assuming all players celebrate one holiday. No new holiday system implied.

## 6A. The Midnight Railway and ambient sound (D-032–D-033)

[The Sound of Little Stars](audio-spec.md) extends the shared scheduler to sparse habitat/season/day-phase ambience, separate Ambience gain, dove coos, frogs, crickets and occasional eligible owl calls. Quiet gaps and bounded overlap required. [The Midnight Railway](midnight-railway.md) introduces a rare visible train and distant whistle on roughly one or two nights per week; stable event identity, concealed passages, no reroll, no forced observation or new destination. Resident departures/returns can sometimes coincide with it, without depending on it. Actual route, cadence and sound mix require tests.

## 6B. The Herbal: plants in the Field Journal (D-068)

**Founder-approved December 21, 2026.** The Field Journal gains a plant section, the Herbal. It isn't a new book, and the rule against additional collection books stands. Flowers, fungi, woodland plants and trees from §2 each get a page in the naturalist's manner of the Fireside Voice: what, where, when and one observed detail.

**Pressing.** A plant's page is filled by pressing a specimen into the journal. The page keeps the actual pressing: the colour it was picked in, its state (bud, bloom, seed head, fiddlehead) and the season. In a shared garden each person presses their own, and a finished page shows the two pressings side by side, each held by a thread in its presser's colour. A solo page is complete with one pressing and shows no empty slot. A later pressing in another season adds a seasonal variant to the page. Variants are a pleasure, never a requirement. Pressing never removes a plant from the world. Fungi are sketched, not picked, and a sketched page works the same way. Seasonal plants such as the snowdrop follow §6: one pressing in any season completes the page, and missed seasons have a revisit route.

**The planet note.** Seventeenth-century herbals gave plants ruling planets, the garden half of the almanac tradition the Almanac Tale already speaks (4A.06). Each page with a planet carries one margin note in that register: *"In the old herbals, the violet belonged to Venus."* If the pair has a real synastry contact involving that planet, either person's, the note adds one line naming the tightest such contact by owner and distance in the house manner, and **See the connection** opens it in Our Chart. Time-dependent placements follow the existing unknown-birth-time rules. With no qualifying contact the note simply stays a note. It's a garnish, not a gate, so it needs no symbolic fallback and never gets one. Only planets are borrowed. Remedies, edibility and medicinal claims never appear, which matters most for foxglove.

**The planets.** Checked against Nicholas Culpeper, *The Complete Herbal* (1653), Project Gutenberg eBook #49513, plain text (SHA-256 `1f9eb3eab5885fe69c5b31a3935e0f3c922ba64200bbd832924ce4ea769a9057`), each entry's *Government and virtues* paragraph. The source column keeps documented attribution, reported tradition and house invention apart, and the game's wording does the same.

| Plant | ID | Planet | Source |
| --- | --- | --- | --- |
| Violet | BOT-013 | Venus | Culpeper, VIOLETS: “a fine pleasing plant of Venus” |
| Daisy | BOT-010 | Venus | Culpeper, DAISIES: “under the dominion of Venus” (he adds Cancer; the game uses the planet only) |
| Foxglove | BOT-015 | Venus | Culpeper, FOX-GLOVE: “under the dominion of Venus” |
| Orchard apple | T03 | Venus | Culpeper, THE PEAR TREE: “The Tree belongs to Venus, and so doth the Apple tree” |
| Lavender | BOT-016 | Mercury | Culpeper, LAVENDER: “Mercury owns the herb” |
| Broad fern | BOT-027 | Mercury | Culpeper, FERN: “under the dominion of Mercury” |
| Dandelion | BOT-009 | Jupiter | Culpeper, DANDELION: “under the dominion of Jupiter” |
| Buttercup | BOT-011 | Mars | Culpeper, CROWFOOT, whose many names include Gold Cups and Butterflowers: “This fiery and hot-spirited herb of Mars” |
| Ivy | BOT-028 | Saturn | Culpeper, IVY: “under the dominion of Saturn” |
| Moss cushion | BOT-032 | Saturn | Culpeper, MOSSES: “All sorts of Mosses are under the dominion of Saturn” |
| Moonleaf shrub | BOT-029 | Moon | House invention, with the moonleaf tree |
| Lantern willow | T02 | Moon | Borrowed from Culpeper's THE WILLOW TREE: “The Moon owns it.” The lantern willow is fictional; the note says it's the willow's planet |
| Chamomile | BOT-017 | Sun, as reported | Culpeper names no ruler. He reports that the Egyptians dedicated it to the Sun, and scoffs at them. The note says exactly that |
| Whispering tree | T05 | Sun | House invention: it leans toward the light |
| Cloudblossom | T01 | Jupiter | House invention: it likes plenty of room |
| Moonleaf tree | T06 | Moon | House invention |
| Mitten Spruce | T07 | Moon | House invention: a tree with curtains, and a hollow just big enough for one |
| Moonbell | BOT-020 | Moon | House invention |
| Mooncap | BOT-026 | Moon | House invention |

No planet: forget-me-not, bluebell, snowdrop and the ordinary fungi (no matching Culpeper entry found under those names), cosmos (a Mexican flower that reached European gardens long after Culpeper) and the woodland tree. Not every plant needs a planet. Uranus, Neptune and Pluto have no plants because the herbals are older than their discovery. A page may say so once, gently, and nobody invents plants for them.

House inventions are written as the garden's own lore, never as herbal tradition. Their notes don't start with “In the old herbals.”

**Trees.** A tree's page keeps its rings: one ring for each year since the garden's hatching, with the current year as a pale partial ring that fills through the seasons. Rings come from dates, not visits, so time away never shows as a gap.

**Residents.** Where they have been met, residents may leave a margin note on a page that suits them: Juniper on the orchard apple, Fern on fungi, the Mothkeeper on the Moonbell and Mooncap, the Gardener on Moon Garden plants. Clover's drawings may turn up in the margins, lopsided and labelled at full volume. These are optional and never needed to finish a page.

**Completion.** Herbal pages count toward the Field Journal's existing ending. The naturalist's wall plate can display a favourite pressing. No new reward or currency.

**The words** (D-069) are written and live in `HERBAL` in [game/src/core/content.js](../game/src/core/content.js): every page, the margin lines, the pressing, sketching, pairing and ring lines, and the contact line. `game/test/voice.test.js` and `game/test/herbal.test.js` check them. One page, as a pair would see it:

> **Violet.** Whispering Grove, in the shade. Early spring. It keeps its face turned down, as if it were listening.
>
> *In the old herbals, the violet belonged to Venus. Ada’s Venus and Rio’s Moon sit a third of the way round, an easy distance for getting along. Astrologers call this a trine.* See the connection

Scope: no art, mesh, generation or game behaviour is authorized here. The copy waits in `content.js` until the feature is built.

## 7. Production and verification

Use the canonical register and Concept Engine coverage. New required collection and focused sheets may reuse approved art; no automatic regeneration or redundant mesh IDs. Flower and fungus individual sheets, woodland/pond functional studies, meadow composition, fairy ring system, birds/insects/mammals/magical comparisons, individual wildlife and one availability comparison are required. Resident routines are gameplay specification, not a new art sheet per schedule. Compare a fixed route in spring morning, summer evening, autumn dusk and winter night; compare eligible and ineligible owl nights, daytime dove, wet/dry frog/snail and resident departure/return. Show habitat, season, day phase, presence/absence, game scale and quiet accessibility. Use synthetic data. Preserve source checksums, save-before-plan approval and separate artistic/technical acceptance. 

Test deterministic schedule on reload, versioned saves and shared state, seasonal boundaries/hemispheres/time zones, clock transitions and offline catch-up, absence from whole planet, recurring discoveries, daytime-only solo growth/cake completion, no forced wait, privacy, muted/reduced-motion play, bounded active counts and actual phone performance. Founder playtest should establish that repeated visits vary while dependable comforts remain. Final balancing and exact asset dimensions/rigs remain open until verified. No art, game code, paid services or manual deployment authorized by this documentation assignment.
