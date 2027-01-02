# Design decision log

Short records of consequential design and product decisions: what was decided, why, and what it does not settle. Newest last. Routine, reversible choices made within approved direction are not logged here; they live in the documents they shape.

## D-001 · The round planet is fixed

**December 4, 2026. Founder decision.** The small, fully walkable spherical planet is a fixed part of the game's creative identity and a non-negotiable design requirement. The engine comparison must evaluate how well each candidate supports it. Dimensions, movement, camera, coordinates, environmental composition and technical construction are left to design and research, provided the defining experience (walking over the curve until home sinks behind the horizon, and coming back round to it) survives.

## D-002 · The Resident Character Bible is preserved in full

**December 4, 2026. Founder decision.** All three narrative volumes are canonical documents in this repository, with their prose, characterisation, dialogue, relationships, mysteries, traditions and encounter scripts preserved. The design document refers to them rather than repeating them. Provenance and checksums are in [narrative/README.md](narrative/README.md). Only internal links to the old repository were repointed to the pinned archive, so they keep working.

## D-003 · Commercial sustainability and monetization

**December 4, 2026. Founder decision.** Income for the creator is a legitimate measure of success, and commercial planning happens in preproduction. The protections (free growth; free privacy, accessibility, recovery and security; no predatory mechanics; a complete core without purchase pressure) are firm, and they are not a ban on paid content. The core experience is complete and freely accessible, and premium offerings may accompany the public release. The Observatory stays a planned premium offering with $5.99 as its provisional reference price, and additional gardens stay a planned paid offering. Research refines their shape, price and timing but does not remove them or make them free. Details are in [commercial-sustainability.md](commercial-sustainability.md).

This replaces the inherited Astral Bloom stance that the first version would be a complete free game, with paid content built only after free-game signals came in.

## D-004 · Sorting of the Astral Bloom blueprint

**December 4, 2026. Founder approved the Keep, Rethink and Leave behind classifications** in the [sorting list](../research/design-intake/astral-bloom-sorting-list.md), subject to D-001 to D-003, and delegated the remaining small ambiguities. How they were resolved:

- **Venus and visible traits.** The old ear data never matched the family shapes. Left as an open design question in the design document (section 4), rather than inherited.
- **Trait assignments.** The Moon-to-markings and Mars-to-tail mapping is kept as design. The old rules protecting existing Astral Bloom saves, names and invite links are dropped, because Where Stars Hatch has no existing players and no player data transfers.
- **The pocket toolbar and globe map.** Kept as requirements (core actions always one tap away; a live illustrated map), not as the old layouts.
- **Spotlight stage timing, production order and test methods.** Kept out of the design document. They belong to production planning and test plans.
- **Visual-fidelity roadmap and the hair and garment workstream.** Treated as research questions for Phase 3, not design content.
- **Deferred features.** Several deferred ideas (deeper decorating, shared activities, the Lantern Festival) are now also listed as premium candidates under D-003, without changing their deferred status.

## D-005 · Private hosting for the engine demonstrations

**December 4, 2026. Founder authorization.** The Babylon.js and PlayCanvas doll demonstrations may be published as private Claude-hosted pages for founder testing on iPhone, using non-sensitive test assets and data, with no real player information, birth records, credentials or unnecessary external services. This replaces the earlier public preview route, which stopped working when the repository became private. It authorizes private comparative prototypes only, not engine selection or production work.

## D-006 · Working mode while founder bandwidth is limited

**December 4, 2026. Founder direction, recorded in [AGENTS.md](../AGENTS.md).** Agents resolve routine, reversible decisions themselves, choose the strongest supported option when several are reasonable, record consequential decisions here with their reasons, and escalate only substantial irreversible changes, actual spending, security or privacy risks, public deployment, or fundamental changes to the game's identity. An escalation comes with a clear recommendation and a default.

## D-007 · A light copy of the doll for phone testing

**December 4, 2026. Founder authorization.** The first private test page took more than six minutes on the founder's iPhone and still had not finished, so the founder approved a lighter test copy of the doll. It is made by [light-doll.py](../experiments/phase-3/gate-2/planet-doll/light-doll.py) from the frozen doll, which stays unchanged. Geometry, rig, animation and materials are copied exactly. Only the texture pictures change: they become JPEG, the two 4096 px skin maps drop to 2048 px and the roughness maps to 1024 px. The file falls from 49.9 MB to 13.2 MB (SHA-256 `08640765…a1ace0`). Both engines get the same copy, so the comparison stays fair, and at phone size it looks the same as the full doll in local renders. This covers the private engine test only. Production optimization (issue #7) stays a separate, unauthorized question.

## D-008 · Founder notes from the planet doll test

**December 4, 2026. Founder direction, given after testing the planet doll on iPhone and comparing it with the earlier Astral Bloom prototype** (deployed at `astral-bloom.neptune-archives.workers.dev`; source archived at commit `f29d451` of the Astral Bloom repository).

- **Walking pace.** The earlier prototype's brisk pace is preferred. Its character covered about two body heights a second, with a lap of about 22 s on a planet of radius 12 (prototype code: speed 3.4 units/s). The test doll's walk is too slow even when sped up. This is recorded in the design document, section 3. It needs a jog or run cycle authored for the character.
- **Art style.** The earlier prototype's style is preferred, with room to improve, and the test doll's quality is judged fantastic. Both are inputs to the later art-direction stage (section 10).
- **Hatchlings.** The creatures developed for the earlier prototype's hatchling phase are favoured references for the four families (section 4).
- **The cottage.** The outside stays. The inside is rethought: the ring of wedge-shaped rooms echoing a synastry wheel did not feel like a real home. The twelve houses now live in the corners and furniture of ordinary rooms (section 9).

None of this authorizes reusing the prototype's code or assets. It sets direction for new work.

## D-009 · Soothing ambient music and gentle sound

**December 4, 2026. Founder direction, given after the third planet doll test.** The game needs music and small sound effects, as the earlier prototype had. The music stays ambient and should be soothing enough to calm an anxious or restless mind and make a player want to settle in. The prototype's browser-generated music and sounds are the liked reference. They are the project's own work, so there is no third-party rights question, but keeping them or writing new music is left to the audio stage, under the working principles in the design document, section 10. Sound stays optional: every clue and conversation remains readable with it off (section 2).

## D-010 · Project files live in the repository

**December 4, 2026. Founder direction.** The repository is where the project's files belong. Its current public custody authorization is recorded in [AGENTS.md](../AGENTS.md). Meshy-derived meshes, Blender masters and game files are committed to it, starting with the doll in [assets/doll](../assets/doll/README.md). They had been kept out of Git and stored only in temporary session workspaces, which meant every new session either lost them or had to rebuild them. Files over GitHub's 100 MB limit will need their own plan when one appears. Masters are still never overwritten.

## D-011 · PlayCanvas for the next prototype stage

**December 5, 2026. Founder decision, after the engine comparison ([closeout](../research/phase-3/04-engine-comparison/closeout.md)).** PlayCanvas is the engine for the next prototype stage, and Babylon.js is kept as the fallback. Across four rounds on the founder's iPhone, PlayCanvas gave the steadier frames every time, including with three dolls on the Busy planet. Babylon.js prepared the doll faster every time. The founder liked both and disliked nothing in either. The doll's weight mattered more than the engine, and the slimmer doll is now the test doll. Godot Web passed basic screening but was not part of this pair and is not being pursued further unless PlayCanvas runs into a blocker. This decision chooses the engine for prototyping. It does not by itself authorize production implementation, spending, deployment or a final art direction; each of those still needs its own go-ahead. The same day the founder approved merging the engine-comparison branch into `main`.

## D-012 · The doll is the test character; the next stage builds

**December 5, 2026. Founder direction.** The dressed doll from P3-03H, used in every engine test, is the shared representative character; its half-weight copy is the test doll from now on. The next stage builds the first PlayCanvas prototype slice directly: a one-page plan written alongside the work, not a separate approval round, and the founder tests the result on their iPhone. Production release, spending and public deployment still need their own go-ahead. Records stay lean: no write-up longer than it needs to be.

## D-013 · Start building the game

**December 5, 2026. Founder direction.** Feasibility is closed and development starts now: build the foundational playable slice in PlayCanvas, one small complete loop of the game, made to keep and grow. The roadmap's separate architecture and standards steps fold into the build; decide them as the work needs and record only what matters. No more experiment rounds unless a real blocker calls for one. The game stays private; release to players, spending and public deployment each still need the founder's go.

## D-014 · PlayCanvas as the production engine, browser first

**December 5, 2026. Founder decision.** PlayCanvas is the production engine, not only the prototype engine. The game targets the browser first, tested on the founder's iPhone through the private page, and an App Store app is the later route, by packaging the browser game as a complete, offline-capable app. Apple's acceptance is not guaranteed. Native engines (Godot, Unity) were never ruled out on merit: they need Mac and Apple build infrastructure this project doesn't have, and the web loop already works.

Two rules apply from the first build, so the Astral Bloom mistake of being locked into one engine can't repeat:

- **Engine-independent core.** Game logic and content (residents, schedules, dialogue, astrology, progression, saves) live in plain code and data with no PlayCanvas imports. PlayCanvas only draws, animates and plays sound, behind a thin layer. Changing engines would mean rewriting that layer, not the game.
- **Robust saves from day one.** Versioned saves, written safely so a failed write can't corrupt the last good one, with export and import so a player can keep a copy. iPhone browsers can clear data from sites that haven't been used in a while; saves must survive that through export and, later, the packaged app.

## D-015 · Companion growth silhouettes and persistent celestial genetics

**December 8, 2026. Founder approval.** The Hatchling, Budling and Bloom remain cute juvenile plush-like creatures with distinct silhouettes, family-specific development and initial relative height targets of 100%, 125% and 150%. The Bloom is slightly elongated with distinctive botanical/insect-inspired wings; the four families have specific shape, material and wingspan targets. Venus now determines side-specific ear/frill ornamentation, superseding the open question in D-004. The Moon markings, Mars tail, coat colours, Venus ornaments and aspect/planet wing motifs belong to a stable genetic profile established at creation and revealed across growth. Preserve every stage's portrait and develop stage-specific affectionate animations. See [game design, sections 4–5](game-design.md#4--the-hatchling) for the approved details.

The rationale is emotional attachment, recognisable continuity and personalised visual discovery. Numerical modeling targets remain subject to validation against existing concept art, family anatomy and mobile-camera readability. Existing play-earned growth milestones remain unchanged; this approval does not establish new progression gates or authorize production asset work.

## D-016 · Companion growth rituals and lifelong companionship

**December 8, 2026. Founder approval.** Preserve the existing play-earned milestones and refine their presentation: discover all personality quirks through encounters and illustrated Bond Book pages, tuck the Hatchling in and reveal the Budling on an optional bedtime-to-morning transition or next visit; then discover the chart-personalized cake recipe, gather ingredients through five distinct aspect encounters, bake and decorate interactively and celebrate Bloom Day with the residents. The transformation reprises the egg's two-star dance and concludes with a first flight. Bloom unlocks elevated discoveries and magical companionship; an optional annual Bloom anniversary adds a keepsake portrait. See [game design, section 5](game-design.md#5--growing-up).

Growth remains free, permanent, without XP, streaks, currency, mandatory elapsed time or penalties. Solo play, asynchronous shared candles, accessible alternatives, interruption-safe saves and clearly labelled symbolic fallbacks for uncertain or absent qualifying contacts keep the path completable. The goal is emotional attachment and meaningful exploration, including after Bloom. Specific sextile/trine interaction examples remain playtest candidates; Our Song remains exploratory. No production implementation or deployment is implied by this design approval.

## D-017 · Ambitious companion evolution with recognizable lineage

**December 8, 2026. Founder direction and concept acceptance.** Companion stages are distinct fantastical evolutions, with Pokémon cited for the ambition of the transformation rather than its art style. Each stage must have an immediately recognizable silhouette, meaningful anatomical development visible even without wings or accessories, emotional payoff, persistent celestial genetics, and permanent cuteness. The D-015 size and proportion numbers are starting modeling targets rather than artistic ceilings; the existing growth mechanics and genetic mappings are unchanged. This direction applies to companions, not gradual human aging.

The founder accepted the bunny lineage (CH-28 and CH-29) and the bear lineage (CH-30 and revised CH-31 Clover Guardian) in the December 8 concept discussion. Do not reopen those designs for this standard; apply it to the remaining fox and axolotl concepts. See [game design, section 5](game-design.md#growth-silhouettes-and-proportions) for the artistic acceptance criteria. This records concept approval; it does not add the conversation's image files or authorize production assets, spending or deployment.

## D-018 · Axolotl aquatic evolution and visual parity

**December 8, 2026. Founder-approved creative decision.** The Water family receives a deliberately ambitious celestial water-dragon evolution with its own plush, botanical and aquatic material language. Retain the established Hatchling. The Pond Blossom Budling has a fuller teardrop body, webbed paws, petal-like gills, a broad scalloped tail fin and two folded water-lily wing buds. The Moonveil Dragon Bloom has a deeper curved body, substantial paws, layered flowing gill veils, separate paired back fin-wings and a silk-like tail fin; it remains recognizably an adorable axolotl. The gill veils and back wings are distinct structures, preserving D-015's wing-bud and celestial genetics continuity. Use axial nose-to-rump length for initial growth targets (100%, 135%, 165%), subject to modeling validation. Preserve all other families, inherited traits and growth mechanics. See [game design, section 5](game-design.md#axolotl-aquatic-evolution).

The founder explicitly approved the full aquatic evolution direction on December 8, 2026, following the delegated design proposal. This approval settles the underlying family appearance, not acceptance of any future concept sheet or production model. The stage nicknames are working art labels. No image, asset or gameplay implementation is authorized by this record.

## D-019 · Mandatory negative space and articulation across asset builds

**December 9, 2026. Founder direction.** All subsequent builds must apply the [Negative Space and Articulation Protocol](../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol) to new and materially revised 3D assets, regardless of authoring tool. Preserve the artistic concept, prepare open technical reference poses or component blockouts wherever required, validate topology and clearances before rigging, restore the approved pose through articulation, and verify motion, materials and runtime export before acceptance. Include applicable static openings and cavities as well as moving parts. The recurring CH-28 bunny ear fusion illustrates the need to prevent unwanted bridges during modeling rather than repair them after rigging. This is a prospective production rule; preserve accepted unchanged assets, respect ongoing assignments and do not infer spending, external transfer or deployment approval. The detailed standard is authoritative; record concise gate evidence in existing asset records.

## D-020 · Internal Asset Foundry and production intelligence

**December 9, 2026. Founder approval.** Establish [Asset Foundry](../asset-foundry/README.md) inside Where Stars Hatch, shared by Claude Code and Codex. Implement dependency-light staged validation, recoverable checkpoints, reusable construction helpers, visual comparison and bounded failure recovery, expanding verified rig/material/asset libraries alongside normal development. The aim is fewer repeated defects, retries and founder interruptions. Preserve D-019, existing acceptances, engine-independent gameplay, the playable-slice priority and explicit spending/transfer/deployment boundaries. Reuse existing scripts and masters where suited; no standalone service or new repository. Initial starter tools require live qualification before claiming production automation or measured gains.

## D-021 · Celestial Folkcraft visual-development pipeline

**December 9, 2026. Founder approval.** Establish the [visual-development pipeline](../asset-foundry/rendering/visual-development.md) inside Asset Foundry: reusable PBR material recipes, portable texture baking, seasonal variants, lighting and quality comparisons, and a representative cottage garden benchmark. Retain PlayCanvas (D-014), existing approved designs, genetics and gameplay. Use the founder's incoming tree and material concept sheets as artistic references; agents own technical derivatives and texture production. Initial recipe/profile values are unqualified starting points. Bring into current game branches at safe checkpoints, validate in actual runtime and on founder iPhone, then expand with normal builds. No engine migration, new paid services, credit expenditure or public deployment is authorized by this record.

## D-022 · Canonical visual systems and production-aware concept engine

**December 9, 2026. Founder approval and delegated staged implementation.** Adopt every requirement in [WSH Visual Specification v1](visual-spec.md): the production-aware concept sheet and image-generation contract, expanded concept categories, four-season environmental changes, year-round cozy decor, Christmas/winter holiday overlay, full player/resident and companion-stage expression sets, beautiful natural sky and stable synastry-inspired symbolic cosmos, shooting stars, comets and auroras. All are mandatory eventual deliverables; decorative display choices, rare event cadence and accessibility alternatives remain player-friendly. Preserve established gameplay, artistic identity, genetic traits, astronomical accuracy, privacy, approved assets and PlayCanvas. Implement in the recorded [six-stage sequence](visual-rollout.md) inside Where Stars Hatch only. Routine choices are delegated; spending, restricted transfers, public deployment and interference with active writers remain constrained. Canonization is not evidence of implemented runtime behavior.

## Founder repository governance · December 10, 2026

Adopt the [shared founder directive](../AGENTS.md#founder-repository-governance). The [branch reconciliation](../governance/branches.md) records dispositions. Historical D-numbers in the playable branch use the [playable-slice decision lineage](playable-slice-decisions.md). Preserve the original scope of each approval.

## D-023 · Internal Concept Art Studio

**December 10, 2026. Founder approval.** Adopt the [Concept Art Studio plan](../concept-art/studio/README.md) as a separate internal browser-first, local-first, mobile-friendly creative application inside this repository, with eventual private Cloudflare hosting and PWA support. Extend the existing Concept Engine and hand off references to Asset Foundry; no player-facing features, game code or runtime integration. Start with a modular compositor using the approved T01 Cloudblossom and Trees & Ground Cover sheets; T02 individual artwork remains unapproved and may inform layout only. Reuse registered character and creature sheets for future template families, preserving their actual acceptance scope. Keep approved artwork immutable, panel revisions independent and human approval explicit. Implement incrementally, beginning with M1, subject to existing spending, transfer, deployment and governance restrictions. This decision records the founder's full-plan approval; it does not certify an implementation, hosted URL, or asset acceptance beyond the explicitly approved references.

## D-024 · Concept Art Studio: standardized templates and workspace architecture

**December 10, 2026. Founder clarification and delegated implementation; founder approved retaining the improvements.** Existing concept sheets, T01 and T02 included, are references and starting points, not template standards. The Studio builds its own templates as declarative layouts (pages, rows, sections, panels) that a compiler turns into geometry. One shared Celestial Folkcraft design-token file governs every template. Empty panels are first-class placeholders, and optional sections, panel counts, row heights and extra pages adjust per project without losing work. Text is never under 11 pt. Diagram panels are marked illustrative, not measured. Coverage is reported against the Concept Engine categories, and placeholders never count toward it. Sheets stay at 1536 × 1024 to match generator output. The fixed M1 template remains as pilot evidence. Four template families exist (tree, ground cover, resident or companion, prop or object). Further families and deep template refinement wait until production needs them. The founder reaffirmed the product direction: the Studio is a comprehensive internal production workspace, with all six approved modules preserved and templates as one supporting component. Workspace priorities follow: projects and local persistence, asset library, imports, concept planning, revisions and private mobile deployment. Local drafts live in browser storage as a cache, never as sole custody. Library and plan indexes are static files, so private static hosting needs no server. No deployment, spending or game integration is implied. See the [Studio README](../concept-art/studio/README.md#template-system).

## D-025 · Concept Art Studio: private hosting and the mobile workspace

**December 10, 2026. Founder authorization of a separate private deployment, with delegated implementation.** The Studio is hosted as its own Cloudflare Worker, `where-stars-hatch-studio`, on the free plan, at `where-stars-hatch-studio.neptune-archives.workers.dev`. It shares nothing with the game: it has its own Worker, its own files and its own deploy workflow (`.github/workflows/deploy-studio.yml`, `concept-art/**` only), and it is protected by its own Access application. Cloudflare Access is attached to the Worker itself, so every address the Worker answers on requires sign-in. The policy admits only the founder's email, by one-time PIN or Cloudflare login, with 30-day sessions so the installed app rarely asks again. The Worker also verifies the Access token itself (signature, issuer, audience and expiry), so if Access were removed the Studio would show "locked" rather than go public. Workers with static assets don't receive `ctx.access`, so the guard can't rely on it. Preview URLs are off. The hosted copy mirrors repository paths and publishes only the Studio app, the checksum-verified library artwork and the plan files. Deploys run from GitHub Actions because cloud sessions cannot upload Worker assets. Projects stay local-first, in each device's browser storage, with whole-device backup files for recovery. The workspace becomes artwork-first: the canvas takes the room, and contextual tools sit in a side panel on wide screens and in a bottom sheet on phones. You move and scale a picture by dragging and pinching it on the canvas, crop it in a visual editor, and undo or redo any step. Template families remain deferred until production need. On December 10, 2026, following the authentication fix at `2a58a22`, the founder reported both iPad and iPhone tests worked perfectly. M2b functional acceptance is recorded for that scope; M3 production handoff is next when assigned, without redundant device testing. See the [Studio README](../concept-art/studio/README.md#m2b-mobile-workspace-and-private-hosting).

## D-026 · Master Asset Register and concept sheet assignment model

**December 10, 2026. Founder approval.** Formalize the approved Concept Art Production Roadmap v2 as the [Master Asset Register](asset-register.md) and [machine-readable allocation and assignments](asset-register.json). Resolve or reserve a stable ID and working name before preparing any concept plan; retain existing identifiers and source art. Collections, focused sheets, combined coverage and comparative system studies are distinct assignments. Revisions, states and expressions reuse subject identities; allocate distinct children only where independently designed. Legacy plate codes remain references where applicable. The existing Concept Engine coverage and approval gates, art inventory and Asset Foundry technical acceptance remain authoritative for their scopes. New reservations do not approve art or authorize 3D work. The register is mandatory preparatory reference for new assignments and is design-only at this milestone. Integrate a Studio browsing/validation view in M4 after M3; no concurrent changes to the Studio or deployment.

## D-027 · The Hearth Between Two Stars — cottage architecture and gameplay

**December 10, 2026. Founder approval of all recommendations, including additional/optional considerations as required design scope.** Adopt the [cottage specification](cottage-spec.md): round wider rose-roof cottage, one open ground floor plus partial sleeping loft, complete domestic program with two personal areas and a shared companion nook. Move the growth bed inside, retain separate outdoor rest and preserve growth/save continuity. Twelve domestic anchors replace chart-shaped walls; two perspectives, planetary furnishings, working tabletop Orrery, quiet wheel motifs, intentional Inhabitable Chart view and contextual Little Moments of Discovery preserve accurate synastry and low stimulation. Required functionality includes privacy, solo completeness, shared async use, default separate and customizable sleeping arrangements, tap-to-travel, cutaway, atmosphere, curated keepsakes, wish jar and Cottage Window. Required availability does not compel player use or sharing. Use an initial 5–6 m diameter and approximately one-third loft as blockout targets; verify actual geometry, dimensions, camera, player/companion clearance and globe balance before locking measurements. Master Asset Register adds required blueprint, furnished, synastry, atmosphere and dedicated functional assignments alongside exterior/interior. Design approval is not art/plan or implementation acceptance. No unrelated scope, spend, deployment, or concurrent Studio M3 code changes authorized.

## D-028 · Concept Art Studio: production integration and handoff

**December 10, 2026. Founder authorization of M3, with delegated implementation.** The Studio now turns a sheet into a production handoff without becoming a second source of truth. Identities come from the Master Asset Register (D-026), plans from the Concept Engine, the record shape from Asset Foundry. The Studio holds only a derived, checksummed digest of the register and the Foundry template in its library index, and register editing stays out of the Studio until M4. Each project records its identity, its plan link (with the plan's checksums), its construction requirements (proposed, verified with an evidence path, or not applicable with a reason) and the founder's dated review of each panel. A review reopens when the panel's art changes. A readiness review separates missing, placeholder, draft and approved art, unverified values and outstanding construction statements. It calls itself documentation completeness only: it never accepts art, validates geometry or stands in for founder approval. Exports add a vector PDF (embedded OFL fonts, live text, vector ornaments and patterns, artwork at source resolution), native-size panels, an asset spec where every value carries its basis, and a checksummed production package with plan copies and one pending Asset Foundry record per subject, built from the Foundry's own template. Briefs per panel or group are copyable text; there is no generator integration, no new service and no new dependency. The deploy workflow also follows the register and the record template. The T01 pilot ran end to end on reference crops and correctly reports incomplete. Hosting, Access, the game and accepted approvals are unchanged. See the [Studio README](../concept-art/studio/README.md#m3-production-integration-and-handoff).

**Accepted December 10, 2026.** The founder tested M3 on iPad and iPhone, confirmed that everything works, accepted it for the tested scope and authorized M4.

## D-029 · The Living Rhythm — botanical ecology, wildlife and resident availability

**December 10, 2026. Founder approval of the complete proposal.** Adopt [The Living Rhythm](living-rhythm.md) as required scope: twelve individual flower designs, six fungi, layered foliage and aquatic habitats, a Mushroom Hollow fairy ring, sixteen wildlife types and a comparative ecological calendar. Retain existing IDs and add named children and collection/focus/system assignments to the Master Asset Register. Wildlife follows stable time, season, weather, habitat and cadence rules, with owl visits roughly every 2–4 nights and daytime mourning doves as initial balancing targets. Fireflies remain spring/summer only. Resident Comings and goings is now approved, with individual routines, busy/travel/away states, off-world absences and gentle return stories or traces; no hidden simulation or resident houses. Essential progression and guidance remain solo-completable without clock pressure or permanent missed discoveries. All encounters recur or have accessible alternatives. Preserve existing books, privacy, save continuity, sensory controls and seasonal direction. Exact schedules and geometry are verified through later production/playtesting. No art, game implementation or new spending is authorized by this specification; the existing Studio workflow may refresh its read-only register/coverage on the commit.

## D-030 · Starpost — correspondence, gifts and social connection

**December 10, 2026. Founder approval of all recommendations.** Adopt [Starpost](starpost.md) as a free required core feature. One per-garden correspondence record is accessible via the portable illustrated Correspondence Book, cottage mailbox and writing desk, with occasional Button and magical paper-bird deliveries. Contacts are met residents and the authorized invited person. Residents use authored contextual replies and may correspond while away under The Living Rhythm; no mandatory real-world waiting or daily obligations. Private player messages, gifts, photographs and selected memories require consent, age-appropriate safeguards, authorization, blocking/muting/reporting, withdrawal, safe recovery and verified shared delivery before release. Retain solo completeness, existing two-person limit, Mercury letter gameplay and books; approve the optional dock message-bottle encounter. No new postmaster, calls, public social network, currency or paid mail. Register nine new identities and eleven required sheet assignments, retaining existing assets and Button identity. Design approval does not authorize art generation, implementation, deployment or spending; technical choices and timing remain subject to testing.

## D-031 · Where Wonder Sleeps — title screen and brand identity

**December 10, 2026. Founder approval of the formal art-direction brief.** Adopt [Where Wonder Sleeps](title-screen.md), an internal name for the symbolic 2D bedroom vignette before birth entry. Four inanimate canonical Hatchling toys, Mrs. Birdsong and Button, a cherished chest and selected keepsakes, warm indoor light and cool starry window with two stars establish an intimate Celestial Folkcraft opening. Develop an original storybook serif Where Stars Hatch wordmark and paired-star emblem with required responsive and icon variants, preserving name-clearance requirements. Separate artwork layers, editable branding and live accessible menu controls; quiet skippable motion/static alternative, interaction-gated lullaby, save-safe new/returning flow and existing optional introduction before birth entry and hatching. BRD-001–003 and six required sheet assignments use a dedicated branding category, reusing existing visual identities without 3D toy meshes. Approval covers direction, not exact plans, final art or implementation. Final dimensions, lettering, colors and motion timing are refined in subsequent plans and tested; no new spending or deployment authorized.

**December 10, 2026 — founder release of temporary hold.** All six BRD-001–003 r01 plans and briefs retain their original approvals; the founder confirmed the holds were temporary and explicitly released them. Resume 04B with BRD-001-wordmark-r01, then dependent artwork, 04C and 05 under existing reference, artistic review, rights and production gates. Remove the matching Studio hold pointer in the same commit. No artwork, implementation or spending is performed by this release. See [checkpoint](title-screen.md#10-founder-resume-checkpoint--december-23-2026).

## D-032 · The Sound of Little Stars — musical identity and ambience

**December 10, 2026. Founder approved all refinements.** [Audio specification](audio-spec.md) restores the exact original Astral Bloom C-major 64 BPM lullaby for title/births/confirmation and hatching, preserves the current garden music and introduces Little Portraits for character creation, Look Closer and customization. Continuous same-theme navigation, gentle crossfades, separate Music/Ambience/SFX/Voices and quiet scheduled location/season/time soundscapes. [Audio register](audio-register.json) tracks 19 production identities/families independently of concept art. Supersedes only prior undecided musical direction; no BRD art hold release, audio generation or implementation.

## D-033 · The Midnight Railway — rare ambient encounter

**December 10, 2026. Founder approval.** [Railway specification](midnight-railway.md) requires a small locomotive and roughly two carriages, short concealed woodland route, warm lights/steam and gentle distant whistle on approximately one or two nights per week. The Living Rhythm handles stable schedule and absence; occasional resident travel/Starpost links, no boarding, tickets, destination, required sighting or pressure. Route dimensions, duration (~30–60 seconds) and exact cadence are blockout/playtest targets. Five identities and six required visual assignments. No art or implementation yet.

## D-034 · The Book of Two Stars — illustrated onboarding

**December 10, 2026. Founder approval.** [Onboarding specification](book-of-two-stars.md) retains the three-step calculator and accurate local chart computation, privacy/optional birth storage, sample/unknown-time/DST functionality while introducing Your First Star, Another Star, A Sky Shared by Two, Button's quiet illustrations, chart portraits and accessible responsive UI. Two identities and five required studies, synthetic data only. The existing six BRD plans are not reopened. No art, audio, game/Studio code or deployment authorized by these design records.

## D-035 · Concept Art Studio M4: production expansion and the Assets workspace

**December 10, 2026. Founder authorization of M4, with delegated implementation.** The Studio becomes the production management workspace for concept art, alongside its sheet editor. The Master Asset Register (D-026) stays the single source of identities and sheet assignments. The Studio carries a verbatim, checksummed copy for the hosted site and derives a production index from the register, the Concept Engine plans with their own approval and review records, the registered artwork, Studio projects, Asset Foundry records and founder holds. Stages are derived from those records only. Where none exists, the Studio says "not recorded" rather than inferring progress or approval. Holds are pointers to their authoritative source, checked at every build, and they override recommendations and planning. The Studio never writes the register, a plan or an approval: "Start concept plan" prepares an agent-ready assignment and says it is not a plan. Register editing, if ever needed, would go through reviewable commits under existing custody, never browser credentials or sync. Template families expand only where coverage requires them, and 2D destinations get implementation packages rather than mesh records. Hosting, Access, the game and accepted approvals are unchanged. See the [Studio README](../concept-art/studio/README.md#m4-production-expansion).

**M4b, December 10, 2026.** Eighteen layout families now cover every coverage category and all 222 register sheet assignments; the four accepted M2a families are unchanged. A group or system sheet on a single-subject category uses the collection lineup or system study family, and a few purposes name their own family. The production destination follows the register category: only 3D sheets receive an Asset Foundry seed and the Negative Space and Articulation statements. Lighting left the mesh list because its register sheets are phase studies. Architecture sheets show conceptual, proposed and verified measurement on the page and claim no CAD.

**M4c, December 10, 2026.** The Library separates repository facts (provenance, recorded status, register citations, repository usage, duplicates) from this device's organisation (favourites, tags, collections, derived crops, presets, palettes), which lives in the local store and travels in backups. Artwork status quotes the recorded founder verdict or says no approval record exists; a register citation is a planning pointer, not an approval. Derived crops are rectangles on the checksummed original, never new files. Checksum duplicates are facts; perceptual similarity is a labelled heuristic for a person to check. Batch actions skip filled, locked and approved panels, apply as one undoable step, and report every skip, leftover and failure with a retry. Leaving a sheet now saves it first, because the phone tests showed pending edits could be dropped.

**M4d and M4 completion, December 10, 2026.** Five workflow pilots on real register assignments (PRP-023, ARC-001, CH-01, COL-002, UI-001), run with placeholder art, set a synthetic baseline; no human timing is claimed. They led to three choices. An asset page may open a blank sheet for an assignment without a plan, because the plan gate is enforced where it matters, in the briefs and in readiness; the sheet is withheld under a hold or an open prerequisite. Brief style follows the destination, with 3D wording unchanged. Text fit is tested by rendering every family, and an accepted family's defect at extreme settings is recorded rather than silently changed. Register editing through a change-set stays deferred, because nothing in M4 needed it. [Pilot record](../concept-art/studio/pilots/m4d/README.md).

**M4 acceptance, December 10, 2026.** The founder confirmed that M4 testing on iPhone and iPad went well and approved it, then authorized M5. M4 is accepted for the reported scope.

## D-036 · Concept Art Studio M5: optional Sunburst image provider

**December 10, 2026. Founder authorization of M5, with delegated implementation.** The Studio gains one provider-independent way to prepare image generation, plus an optional, temporary paid provider. ChatGPT's native image generator stays the primary long-term tool, and the Studio stays fully usable without Sunburst or any paid access.

- **Generation package.** Every sheet gets a generation package assembled from the approved plan's own image-generation brief and a short canonical [generation context](../concept-art/engine/generation-context.json). The context carries Celestial Folkcraft direction, the production-aware sheet standard, negative space, preservation, exclusions, decisions and destination-specific production notes. The package also takes the sheet's layout and swatches, the plan's materials and proportions, the sheet's construction requirements and the founder's chosen references, sent as real images.
- **One package, two routes.** The same prompt and references are copied into ChatGPT by hand or sent to Sunburst. Each part can be read and switched off, and the final prompt can be edited.
- **Reference order.** The images the plan names come first, because the plan is the asset-specific authority. Register pointers follow, and are chosen by default only when the plan names no image.
- **Sunburst requests.** Sunburst (`gpt-image-2.6-sunburst`) runs only in the hosted Worker, behind the same Access check, with the key as a Worker secret. Generation without images uses `images/generations`. With references, or for an edit, it uses `images/edits`.
- **Budget ledger.** The $2.00 Studio budget, set in `wrangler.jsonc`, is kept by one SQLite-backed Durable Object on the free plan. Every request is reserved at a conservative estimate before sending, one runs at a time, and keys are idempotent. Settlement uses the usage OpenAI returns. A 5xx, timeout or dropped answer stays counted at the estimate until the founder reconciles it. There are no automatic retries.
- **The budget's limits.** The budget is the Studio's own limit, never an OpenAI account limit.
- **Plan gate and hold.** Generation needs an approved plan. Founder holds are read from `holds.json`, through the published production index, in the browser and on every server request; the server refuses when it cannot read them. No hold is in force since the founder released the Where Wonder Sleeps hold the same day.
- **Results.** Results are kept on the device with a full record, and the server keeps a recovery copy until the device has the image. Placing one in a panel starts it as a draft; approved panels are never replaced and nothing is approved automatically.
- **Turning it off.** Sunburst can be switched off for every device. Removing the key leaves everything else working.

**Estimates.** The model's per-image token counts are not published. Estimates therefore start from the previous model's published High rate scaled by area, assume 2× and 3× for Extra High and Maximum, and add 25 % headroom. Once real usage is measured, the largest measured rate plus 15 % replaces each assumption. See the [Studio README](../concept-art/studio/README.md#m5-optional-sunburst-provider).

## D-037 · Concept Art Studio G4: built-in Help and the single-source Founder's Guide

**December 10, 2026. Founder assignment G4, with delegated implementation.** The Founder's Guide moves inside the Studio and stays one document.

- **One source.** The Markdown guide in `concept-art/studio/guide/` is the only instructional text. Built-in Help, the contextual notes, the illustrated PDF and the one-page Quick Reference are all generated from it by one parser, so they cannot disagree. Tests fail when a note, a Go there link, a screenshot or a PDF falls out of step.
- **Help, not a tutor.** Help opens from the top bar of every workspace and closes without touching the open sheet. It offers three ways in (start something new, continue working, stuck), quick help, guided walkthroughs and the detailed references, with search. A small **?** beside a control and a tap on a faded button say what it means and the next legitimate step. There are no mandatory walkthroughs, pop-ups on their own or chatbot.
- **Repeatable pictures.** One script captures every screenshot in simulated iPad and iPhone viewports and records each marked control's live position and exact name. Sunburst pictures use a local stand-in: no request, no spend.
- **Offline and private.** Help's words are part of the offline shell; pictures and PDFs are kept once opened or on request. No new service, dependency, cost or change to hosting or Access.

**Accepted December 10, 2026:** the founder confirmed all seven acceptance checks passed on their iPad and iPhone.

See [Keeping the guide current](../concept-art/studio/guide/MAINTAINING.md) and the [Studio README](../concept-art/studio/README.md#g4-built-in-help-and-the-founders-guide).

## D-038 · Concept Art Studio G5: artwork names, reference selection and plan-link integrity

**December 11, 2026. Founder assignment G5, with delegated implementation.** Real BOT-023 production showed 28 near-identical pictures with blank previews and the same provider-and-date name.

- **A picture is known by its identity, shown by its name.** The `sha:` hash stays the identity for selection, dedupe and placement. A display name is a separate, optional field: suggested from the panel on import, renamed at will, and for older items recovered at read time rather than migrated, so no stored draft or backup is rewritten.
- **One numbered order.** The order the founder sets is the only order: the prompt, references ZIP, package ZIP and Sunburst all number from it. Nothing is chosen automatically after the plan's own references, and nothing is ever substituted for a missing picture; a missing one blocks output until removed.
- **The founder's words win.** An edited prompt is never discarded by a reference change. Generate blocks and offers to rewrite only the reference lines.
- **A sheet links only its own plan.** Compatibility comes from the register assignment, the asset code or the collection; others are listed for reading only. Mismatches already saved are reported with a one-tap correction and checked again at restore, package assembly and on the Worker. Existing approval gates are unchanged.

No new dependency, service, cost, storage format or change to hosting or Access. See the [Studio README](../concept-art/studio/README.md#g5-artwork-names-and-reference-selection).

## D-041 · Concept Art Studio M6 Stage 1: the Studio agent

**December 11, 2026. Founder approval of M6 Stage 1, with delegated implementation.** (D-039 and D-040 are taken in the [playable-slice log](playable-slice-decisions.md), so this record skips to D-041.) Codex and Claude Code can now turn a batch of founder-supplied artwork into a finished, editable Studio sheet. The founder hands over pictures and names the sheet; the agent delivers one project file, which opens through Projects → Open a project file.

- **One engine, every family.** [`studio-agent/`](../studio-agent/README.md) is a Node command line that drives the Studio's own modules: templates, layout, slots, sources, provenance, plan inheritance, readiness and the production package. It has no asset-specific code. A job file says what goes where; the plan, the register and the family say what the sheet needs. All 18 families compose; six representative ones are tested end to end in the Studio itself.
- **The Studio checks its own work.** The agent opens each result in the real Studio in Chromium, through the founder's import path, and reads back text overflow with its size, source checksums, round trip, readiness, emulated iPhone and iPad opening, previews and the Studio's own PNG, PDF and package exports.
- **Honest drafts.** Missing artwork stays a labelled placeholder, and the report lists exactly what each empty panel needs. Supplied pictures are embedded byte for byte. Nothing is approved, locked or marked ready by the agent; jobs that try are refused. Continuing an earlier project makes a child draft with a new id and leaves locked and approved panels untouched.
- **Outside the deploy paths.** The tool sits outside `concept-art/`, so integrating it deploys nothing and changes nothing in the live Studio. No network, service, credential, spending or new dependency.
- **Still to come.** Automatic delivery into Projects, private cross-device persistence, direct ChatGPT and Claude chat interoperability, easier transfer of externally generated artwork and multi-sheet production remain on the [M6 roadmap](../research/studio-m6-agent-interoperability.md) as Stages 2–4, each needing its own approval.

**Accepted December 11, 2026:** the founder confirmed the seven-step iPhone and iPad checklist passed with the synthetic complete and incomplete BOT-023 test files (import, editing, reopening, placeholders and readiness), and approved Stage 1. Physical-device behaviour with full-size real artwork (70–180 MB) is not yet measured.

## D-042 · Doll skin is one fine felt for every tone

**December 11, 2026. Founder approval.** Skin was the one surface without a material: the fourteen material families, the coverage plan and the Asset Foundry recipes all skipped it, and the Phase 3 engine trials left darker skin blocked. The founder approved giving it its own family and sheet.

- **MAT-015 Doll skin** joins Soft textiles (COL-MAT-01) with a required focused surface study, [MAT-015-surface-study](../concept-art/engine/plans/MAT-015-surface-study-r01.md). The rules live in [doll-skin.md](doll-skin.md).
- **The skin is the fine wool felt CH-10 already shows,** smoother and flatter than the hatchlings' plush felt, so residents look sewn and hatchlings look stuffed. Before checking CH-10, the founder agreed to a fine cotton knit. The approved sheet already shows felt, so it stays felt: an accepted design isn't replaced by an unseen one.
- **One felt for all eight tones.** Only the colour changes; the fibre is shared by construction. CH-10's coarser fibre on its deepest tones is not copied. Deep skin must stay warm and rich in every light, never ashy.
- **Face details are needlework:** dry-brushed blush, French-knot freckles, embroidered age lines, brushed-nap stubble; the face language is unchanged.

Runtime textures follow D-039's game-wide pass. No artwork, model change or spending is implied.

## D-043 · Concept Art Studio M6 Stage 2: the shared workspace

**December 11, 2026. Founder assignment of M6 Stage 2, with architectural discretion.** The founder's drafts now travel privately between their signed-in devices, with every revision kept, and a draft Codex or Claude Code composes arrives in **Projects** by itself. The Studio stays local-first: every change is still saved on the device first, and the workspace is a second, shared place drafts go to. Details: the [Studio README](../concept-art/studio/README.md#m6-stage-2-the-shared-workspace) and [studio-agent](../studio-agent/README.md#shared-workspace-delivery).

- **Storage: SQLite-backed Durable Objects, not D1 and R2.** The [M6 record](../research/studio-m6-agent-interoperability.md) proposed D1 for manifests and a separate decision before any store for new originals, because R2 is metered. The founder asked for newly supplied artwork to travel at zero spend. One index object and sixteen shard objects inside the Studio's own Worker do that. They use the same free-plan product as the Sunburst ledger, are created by a deploy migration with no database or bucket to set up, and give the index a single writer, so a revision's parent check and its writes cannot interleave. Pictures are stored once by SHA-256 in 1 MiB parts. A 4 GB cap stays under the free plan's 5 GB, and the 950 MB shard cap under its 1 GB per object. On the Free plan a full store refuses writes and never bills. R2 and D1 stay unused.
- **Nothing overwritten.** Revisions are immutable, and the head moves only from the revision the writer last saw. When two devices both changed a sheet, both versions are kept as separate drafts, and nothing is merged by timestamp. Restoring adds an old revision as a new one. Retried requests return their first answer.
- **Agents deliver, the founder decides.** An Access service token reaches only the workspace, and only if its client id is listed. An agent may add new projects only, cannot change, restore, trash or delete, and cannot set reviews, locks or review-log entries. It may carry the founder's unchanged from a shared revision it names. Founder sign-in works exactly as before.
- **Formats unchanged.** Project files, backups and repository projects are as before. A project leaves and returns key for key. The device keeps its sync bookkeeping in a new IndexedDB store, which never travels.
- **Deploy-gated.** The code waits on branch `claude/m6-stage-1-agent-production-cn9ph8`, because a push of `concept-art/` to main deploys. Switching it on needs the founder's authorization for the deploy, which creates the new storage. Agent delivery needs a separate authorization: a service token, an Access policy and the client-id list.
- **Not included.** Stage 3 (chat connectors and easier transfer of externally generated artwork) and Stage 4 (multi-sheet jobs) are not started. There are no thumbnails in the shared list, and shared projects download in full when opened.

## D-044 · Concept Art Studio M6: the guide-first Studio Bridge

**December 11, 2026. Founder approval of the [technical review](../research/studio-bridge-v1.1-review.md) and the [implementation plan v1.2](../research/studio-bridge-v1.2-plan.docx), with delegated implementation.** The Universal Studio Bridge v1.1 product vision stays authoritative; this replaces its build order.

- **Panel guides.** Each approved plan can carry a sidecar `CODE-purpose-rNN.guide.json` that organizes the approved plan per panel: caption, plan-required status, purpose, source passage, mode (generated, plate, drawn, hidden), subject wording, matches, references and order. A derived guide that only organizes approved content needs no new approval; new plans include their guide so both are reviewed together.
- **The Studio compiles.** Geometry, generator canvas, palette and canonical context come from the Studio, never the guide. A plate is used only when every panel in it keeps its full resolution; shortfalls are reported per panel. The review's 13-generation estimate for COL-008 assumed Sunburst's 16:9 canvas; with ChatGPT's square, 3:2 and 2:3 it is about 15.
- **Two ways in, one format.** GitHub (canonical, reaches devices after the automatic Studio rebuild) and paste (any AI, immediate, a device draft), through one checker.
- **Return.** Add artwork here per panel, and Import in order for a batch with a confirmation screen.
- **Deferred, not dropped.** Direct MCP or API connections, artwork handed to an ordinary chat, AI-assisted placement and multi-sheet requests remain long-term goals; the guide format and compiler are built as the shared operations they will call. Reviewed after the founder's device pilot, including a third asset whose guide a fresh ChatGPT conversation writes.
- **Boundaries.** Studio changes stay on branch `claude/clever-lovelace-hctsq0` until the founder authorizes deployment. No generation, spending, credential, MCP or game work.

### Formal founder acceptance — guide-first Studio Bridge

**Accepted December 10, 2026 (founder's Pacific local date; December 11 UTC).** The founder explicitly confirmed the portable Studio Bridge works on both physical iPhone and iPad, confirmed successful ordinary Claude testing, and directed that formal acceptance be recorded in GitHub. The guide-first implementation was deployed with authorization at `d38fe7d`; the clipboard fix was deployed at `99bc550`. This closes the device and ordinary-chat acceptance gate for D-044's implemented scope. See the [implementation and clipboard evidence](../concept-art/studio/README.md#studio-bridge-founder-acceptance-and-the-clipboard-fix).

Founder-confirmed functional evidence (not independently instrumented measurements):

- COL-008 Soft Textiles: automatic two-page preparation with asset-specific captions, layout, specifications, palette, placeholders and Generation Ready status; individual panel guidance, copyable prompts, generation order and matched-panel consistency instructions.
- Combined-image splitting into the matching slots, Import in order with batch placement, and Undo following test imports.
- Copy guide request initially failed on iPhone Safari; following the deployed correction, the founder confirmed copying and portable guide import worked. The full-text View guide request fallback was demonstrated.
- A fresh regular ChatGPT conversation prepared a guide for BRD-002-atmosphere-transition-r01; the pasted reply created an editable two-page sheet with production guidance. The founder also confirmed the ordinary Claude portable workflow worked, and clarified that testing was performed on both iPad and iPhone. No duplicate device or client testing is required for this accepted scope under AGENTS.md.

**Qualifications and next work.** BRD-002 remains Needs guidance until its accepted opening-scene artwork, camera, toy arrangement and source-layer references are resolved; successful guide preparation is not generation clearance. The guide is a device draft, not an accepted repository art master. Real-artwork production quality, large-file stress measurements, direct MCP/API connectors, direct chat attachment transfer, AI-assisted batch placement/refinement and multi-sheet production are outside this functional acceptance. No new artwork, spending, connector development or deployment is authorized by this record. The Studio is operational for guided concept art production using the tested portable workflow; evaluate remaining friction during authorized production before proposing direct integrations. Existing artistic and technical approval gates remain unchanged.

## D-045 · Master Prompt Coverage Pipeline

**December 11, 2026. Founder approval of the complete recommended direction.** Extend the existing Concept Engine and accepted guide-first Studio Bridge (D-044) to prepare concept-art prompts at register scale. Preserve the Studio and its existing workflows; no parallel canonical prompt library. The goal is 100% prompt readiness for outstanding applicable sheet assignments, with accepted artwork preserved and already-sufficient coverage recorded separately.

- **Assignment-based coverage.** The current [Master Asset Register](asset-register.json) has 250 visual identities and 223 sheet assignments (214 required, eight conditional, one optional; 149 focus, 58 group, 16 system). These are baseline counts, not constants. The founder's supplied prompt export was reported as 99 blocks across 11 plans, not a complete repository readiness audit. Derive counts dynamically from authoritative sources and reconcile actual plan revisions, guides, holds, references and accepted coverage.
- **Generation strategy.** Choose applicable modes per assignment and panel: isolated illustration, coordinated matched-panel set, multi-asset collection plate, complete concept sheet, or hybrid. The hybrid is recommended for important complex assets (companions, residents, hero trees, cottage). Preserve each plan's required views and identity. The Studio chooses layout/canvas and validates plate resolution under D-044; allow individual-panel fallback and repair. A collection can cover many identities; a subject can need both group and focused studies (COL-008 and MAT-015). Do not add assignments merely to increase prompt counts.
- **One source chain.** Register → sheet assignment → revisioned concept plan → structured panel guide → existing Studio prompt compiler → editable project and generation packages. Compile applicable individual, section, plate and whole-sheet prompts on demand (or export them in batches), with consistent approved references, captions, proportions, material language and resolution. Retain guide modes for drawn, supplied and hidden panels; do not generate artwork for them unnecessarily.
- **Execution sequence.** First audit and reconcile all register coverage, including existing accepted work and missing references; backfill guides for existing plans without changing approved content; draft missing plans plus guides in priority-ordered batches of approximately 5–10 assignments; persist and verify drafts before presenting them for consolidated founder review; compile approved, unblocked plans; add readiness tracking to the Studio. Follow the priority guide and actual dependencies, do not reopen accepted artwork or duplicate existing usable plans. Existing D-044 approval rules apply: derived guides may organize approved content without another approval; new/materially revised plans still require explicit approval of exact saved revisions. Missing artistic decisions or references remain visible blockers.
- **Readiness and reporting.** Show asset and assignment counts, plan and guide status, missing references/holds, prompt readiness and artwork completion independently, with required/conditional/optional coverage and accepted/reuse dispositions. Provide actionable priority queues and exact missing inputs. Validate each applicable prompt against its guide and real template, and report measured coverage rather than assuming the export or a registered reference means complete artwork.
- **Founder workflow.** Agents handle audits, plans, guides, captions, layout configuration, prompt compilation and tracking. The founder retains artistic decisions, exact plan approvals, generation authorization and artwork review. Keep the primary ChatGPT workflow and existing provider-independent compiler; no new provider, paid generation, automatic artwork generation, external transfer, deployment, runtime changes or broad connector/M6 multi-sheet execution is implied.

**Next checkpoint:** produce the register-wide coverage audit and a prioritized backlog of missing plans/guides and specific blockers, then use that evidence to define the smallest implementation increment. This decision approves the direction, not completion of the audit, individual plan/artwork approval, or deployment.

## D-046 · Accepted companion growth-stage art and production backlog terminology

**December 11, 2026. Founder confirmation and clarification.** The founder explicitly accepted CH-32–35 after several rounds of concept artwork. All four existing repository sheets are accepted at the artistic identity-design scope and must be preserved, alongside previously accepted CH-28–31 (playable-slice D-028):

- [CH-32 Axolotl Budling](../concept-art/companions/CH-32-axolotl-budling.png)
- [CH-33 Axolotl Bloom](../concept-art/companions/CH-33-axolotl-bloom.png)
- [CH-34 Fox Budling](../concept-art/companions/CH-34-fox-budling.png)
- [CH-35 Fox Bloom](../concept-art/companions/CH-35-fox-bloom.png)

The founder confirmed these sheets already exist in the repository and are satisfactory. No further recovery, artistic verdict or turnaround redesign is required. This acceptance does not certify technical measurements, runtime assets, or override canonical gameplay/genetic rules or existing model-work holds. Preserve supplemental studies independently.

**Terminology for D-045:** a registered, unfinished assignment is outstanding scheduled work; it is not an unregistered identity, lost artwork or a newly discovered coverage gap. Distinguish awaiting plan, awaiting guide, prompt-ready, awaiting generation, awaiting review, accepted/preserve, and genuinely unavailable references or unaccounted-for required coverage. Never commission duplicate sheets to resolve a documentation-only discrepancy.

The register already contains 27 required expression assignments: 12 companion expression studies (four Hatchlings and CH-28–35) at Priority 8; 15 player/resident studies (CH-10, CH-01–03, CH-17–27) at Priority 20. COL-024-overview is optional. Keep these existing assignments in their scheduled queues; no additional expression assignments or redesigns are implied. Any genuine uncovered requirement must be evidenced against registered coverage and accepted references before proposing new work.

**Phase 2 reconciliation:** use this founder acceptance as evidence to close the four outstanding artistic verdicts in the Phase 1 snapshot at `1dfefcf`. Applying the same Phase 1 denominator and reuse method reduces the active required queue from 209 to 205 (nine reuse/preserve dispositions, one prompt-ready, 204 requiring preparation or verification). This is an arithmetic update to the snapshot, not a fresh audit of all other statuses. Retain the historical audit; refresh current derived coverage and inventory acceptance metadata in the next authorized reconciliation without reopening accepted designs. Proceed to guide backfill after reconciliation. No new art, spending, model work or deployment is authorized by this record.

## D-047 · Experience Design workspace and guide-first stopping point

**December 11, 2026. Founder decision.** Extend the existing Concept Art Studio with a specialized Experience Design workspace for branding, 2D composition, modular illustration, responsive interface and motion/storyboard studies. Use Where Wonder Sleeps as the pilot; preserve existing asset-oriented workflows and shared Concept Engine, D-044 Panel Guides, library, projects, prompt compiler and export infrastructure. No separate app or duplicate canonical library is needed for this increment. The founder approved the direction and requested handoff to Claude Code.

The six approved BRD r01 assignments remain authoritative. The template audit found insufficient dedicated layer, responsive-state and storyboard capacity, and a global no-text prompt instruction that conflicts with intrinsic wordmark/interface lettering. Implement focused, backwards-compatible template and prompt-policy changes, then author, validate and add the six guides to the actual Studio. The founder clarified that the stopping point includes Studio availability, before any artwork generation. Continue additional asset planning afterward. Private deployment follows existing authorization and verification gates; no spending, new generation, game implementation or visual prototype authorized here. See [the technical handoff](experience-design-studio-handoff.md) for acceptance criteria and task ownership. This records the approved direction, not completed software or guide delivery.

## D-048 · Experience Design families and the lettering exception

**December 11, 2026. Implementation decision under D-047, within the founder's assignment and deployment authorization.** The Experience Design workspace is five reusable families on the existing layout compiler, not six BRD-specific templates or a second guide system: `brand-identity@1`, `illustration-master@1`, `component-library@1`, `responsive-screens@1` and `motion-storyboard@1`, shelved together as "Experience design". The six BRD purposes route to them; earlier families and every existing sheet stay as they were. The compiler gains two additive layout properties: a repeat may set a panel span, and a panel may be marked `lettering: true`. D-044 guides stay version 1 with one optional panel field, `lettering`. It holds exact strings, at most 12 of up to 80 characters. They are accepted only on lettering panels, only when found word for word in the approved plan, and used only in generated and plate prompts. Every other picture keeps the no-text rule. Supplied artwork is the recommended mode for vector, geometric, diagrammatic and dimensioned UI work. Methods, contracts and limitations: [Experience Design](experience-design/README.md).


## D-049 · Batch Concept Planner

**December 11, 2026. Implementation decision under the founder's assignment of the Batch Concept Planner Implementation Blueprint v1.0.0, extending D-045.** The planner is a small deterministic layer over the existing Concept Engine and Studio. The register's sheet assignment is its planning unit. It reconciles evidence, freezes context, prepares portable requests, checks and records; an authorized agent authors the plans; the founder approves exact saved revisions. See [concept-planner/README.md](../concept-planner/README.md).

- **Location.** `concept-planner/`, beside `studio-agent/` and outside `concept-art/`, so planner work never triggers the Studio deployment. It imports the Studio's builders, stage model, guide checker and guide request and the Concept Engine compiler; it holds no second register, schema or renderer. Batch records in `concept-planner/runs/` are noncanonical execution records.
- **Evidence.** Live repository evidence (plans, guides, artwork, holds, dependencies) wins. Accepted scope, reference custody and priority batches come from the D-045 audit with the D-046 overlay. Other writers' work is listed in `concept-planner/active-work.json` as verified pointers. The BRD title-screen assignments are the first entry.
- **Gate additions for new plans.** Header lines for the assignment, the panel guide and a real source commit. Sections for proposed creative choices and open items, which the review packet quotes. A guide pinned to its plan's SHA-256, with every made panel citing its plan passage. A new plan may only be `awaiting-approval`, and may not carry a generation and review record (the Studio reads artistic verdicts from that section).
- **Integration.** Through P2, plan, guide and library-index data saved to main under `concept-art/` used `[skip ci]`, as the BOT-023 and T02 guide backfill did. The founder accepted the P2 pilot and authorized the private Studio deployment for P3 on December 11, 2026.
- **Existing production models (founder correction, December 11, 2026).** CH-04 r01 missed the fox hatchling model already in `assets/hatchlings/`. The context resolver now lists existing production models for character subjects, and a new plan must cite and plan against any model the game loads, keeping recorded provenance, inspected evidence and unverified capability apart.
- **P3, Batch planning in the Studio.** One browser-safe core (`concept-art/studio/src/planner-core.js`) holds the dispositions, recommendation, plan contract, portable request and results format for both the command line and the Studio, so a request built offline in the Studio is the request `prepare` builds. The Studio reads a deterministic snapshot (`planner.json`, `planner-context.json`), pins requests to the deployed commit, and gives returned results a first look. `import --adopt` turns results for a Studio request into a batch only when nothing those assignments depend on changed since that commit. Decisions are composed as a message; approvals are still recorded in plan files.
- **Boundaries.** No generation, spending, credentials, paid inference or new backend. P4 large-scale planning and the cottage blockout are not authorized.

## D-050 · Celestial Folkcraft visual bible and production integration

**December 11, 2026. Founder direction.** Following the six signature studies and illustrated v0.5 reference edition, the founder established the non-typographic visual directions and explicitly left typography undecided, then requested Phase 5 production integration. Adopt [the operational art-direction companion](celestial-folkcraft.md) for agent assignments. The six signatures are The Little Universe, The Thread Between Stars, The Hearthglow, Heirloom Craft, Woodland Whimsy and The Storybook Hand. The emotional anchor is the comfort of coming home. Preserve existing approved designs, plans, palette anchors, genetic mappings, mandatory visual requirements and separate production gates. Earlier lettering exploration and exact approved BRD plan scope are retained; final typefaces and wordmark lettering remain open. This documentation checkpoint adds no asset IDs, plan approvals, software or deployment. Automatic prompt inheritance and tool-side integration are separately scoped in the handoff. The editable illustrated master v0.5 is not yet in repository custody.

## D-051 · Interactive Creative Dossiers and cross-AI handoff

**December 12, 2026. Founder-approved creative workflow.** Preserve the rich visual presentation of substantive creative explorations when packaging them for review or moving between ChatGPT, Claude, specialist plugins and other AI sessions. The portable intermediate deliverable is an **Interactive Creative Dossier (ICD)**, normally a self-contained HTML file. Routine review dossiers do not need to be committed to GitHub; consequential decisions, approved specifications, editable project masters and required evidence retain their existing repository custody.

### Workflow

1. **Creative exploration:** brainstorm, compare, develop and test ideas in chat. Use rich UI where useful: styled cards, visual grids, palettes, reference imagery, diagrams, audio samples and interactive demonstrations. Follow Celestial Folkcraft and relevant canonical requirements.
2. **Creative preservation:** when documenting a substantive exploration for review or handoff, recreate the meaningful visual presentation as HTML rather than flattening it into a text-only report. Export a portable file to the founder, preserving actual content and source references.
3. **Cross-AI collaboration:** pass the ICD to the next chat or collaborator. Read its human-readable source and relevant canonical repository files; preserve existing decisions, unresolved questions, revision history and authorization boundaries. If a receiving environment cannot render HTML, read the semantic source and request an optional PDF visual snapshot only if necessary.
4. **Creative approval:** compare, refine and record the founder's explicit decisions. Keep established, proposed, rejected, deferred and unresolved ideas distinct. Preserve existing exact-revision approvals and artistic/technical gates.
5. **Canonical documentation:** integrate consequential decisions and approved requirements into the existing appropriate Markdown, Pandoc source, specification, plan or register. Use the established Universal Document Bridge only for its configured canonical source scope; no change to bridge settings. Avoid parallel sources of truth.

### ICD export contract

- Use responsive, accessible semantic HTML and inline CSS; SVG and lightweight local JavaScript only when they materially aid review. Recreate native chat UI as portable elements; do not claim direct export or exact visual fidelity if the original components are unavailable.
- Preserve the original content, creative rationale, comparisons, palettes, examples, visual hierarchy, captions, actual available illustrations and audio, source citations, decisions, alternatives, unresolved questions and continuation instructions. Keep substantive information as readable text in the HTML source; do not hide essential context solely in scripts, images or audio.
- Include title, project/topic, date, revision, working status, source/repository revision when relevant, and a concise decision/status summary. Label proposed designs and illustrative samples accurately. Keep approved designs and exact source revisions intact.
- Embed authorized media where feasible; otherwise provide verified references or a clearly labeled companion asset, noting anything missing or unable to transfer. Do not fabricate missing visuals, samples or evidence. Use an optional PDF snapshot for visual portability when useful; it supplements the HTML.
- Verify the file opens, essential content remains readable without JavaScript, layout is usable on phone/tablet, and embedded media or interactions function when actual testing is possible. State any untested features. No remote dependencies, accounts, analytics or backend are required by default. Local review controls, if supplied, must not imply durable approval persistence; the founder can communicate or explicitly export decisions.
- Respect current custody, licensing, confidentiality and generation/spending restrictions. Routine ICDs are portable review artifacts; repository masters, approved specifications and required evidence remain under normal governance. No new Studio feature, repository, automated export service, generation, paid inference, deployment or production implementation is authorized by this decision.

### Reusable handoff request

> Package this creative exploration as an Interactive Creative Dossier (ICD) for cross-AI collaboration and continued creative development. Deliver a self-contained, mobile-friendly HTML file preserving the substantive content, rich visual presentation, styled cards, diagrams, palettes, available references and media, and meaningful interactive demonstrations. Include creative rationale, approved decisions, tentative ideas, alternatives, unresolved questions and next steps. Keep essential information readable directly in the HTML source, preserve approval and source boundaries, and identify anything that could not be transferred or verified. This is a working creative handoff artifact, not a finalized production specification.

This applies to art direction, resident voice and language exploration, listening rounds, character/world design, UI concepts and other creative planning where visual or multimedia preservation aids review. The founder approved the workflow, not any individual exploratory concept or new production gate.

## D-052 · Founder Sonic Atlas — Phase 4B listening checkpoint

**December 12, 2026 · Founder-approved documentation checkpoint.** Record Rounds 1 and 2 listening acceptance in [Founder Sonic Atlas](founder-sonic-atlas.md). Retain the five instrumental territories; preserve the original C-major lullaby and existing garden score, select The Little Looking Glass (candidate C) for Little Portraits and the Direct Passage (A) transition. These are creative listening selections, with production and runtime verification still pending. Reopen Round 3 to explore the founder's desired organic, wordless speech effect; Hearthspeech and all voice implementation choices remain provisional. Retain the original Round 3 studies as historical evidence. Preserve each listening round's original evidence and exact founder feedback before proceeding. D-032 remains canonical for production; no game changes, spending, deployment or new generation authorized by this checkpoint. Binary archive upload outstanding; exact hashes and continuation in the Atlas.

## D-053 · Hearthspeech Round 3D founder mix

**December 13, 2026 · Founder-accepted listening decision.** The founder reviewed Round 3D — Resident Vocal Identity with Claude on a live mix bench and accepted the Hearthspeech balance reference: garden +1 dB, voices +7 dB, garden lean-back 6.5 dB while speaking, 5.5 dB space dip at 800 Hz and 8 dB sparkle (1,800 Hz high shelf on the voices). Brightness was the missing element. Next round: build the upper range into the renderer, keep the EQ as a trim and recheck the low voices. The founder authorized the public deployment of the bench at https://hearthspeech-mix-bench.netlify.app. Details, measurements and evidence are in [Founder Sonic Atlas](founder-sonic-atlas.md). The renders are listening references; individual voices and production implementation remain open. D-032 remains canonical for production. No game changes, spending or new generation.

## D-054 · Hearthspeech creative exploration closeout

**December 13, 2026 · Founder accepted.** Following Round 3E, the founder confirmed “It’s perfect! I think we can call this phase done”. Close Round 3 (Hearthspeech) creative exploration with Woodland Brook, D-053 balance and native brightness refinement retained. See [Founder Sonic Atlas](founder-sonic-atlas.md#round-3--hearthspeech-creative-closeout-december-13-2026) for the precise acceptance scope, provisional engineering default (3E Study C, no separately stated founder A/B/C selection), preserved nonverbal identities and outstanding production/custody work. No further mandatory creative voice rounds; no production implementation or spending authorized. Phase 4B continues with Round 4 — The Living Woodland; D-032 remains canonical for production.

## D-055 · Woodland insect audio — omit wingbeats and flutter

**December 14, 2026 · Founder decision.** “B2. As for F1-2 let’s skip the fluttering and omit from the game. Being able to hear bug wings is unsettling no matter how you spin it”. Select B2 — Soft Garden Bee as AUD-007 creative direction. Reject F1/F2 and exclude audible insect wingbeats/flutter throughout the game, including nighttime moth flutter. Keep visual insect flight, eligible cricket calls and other accepted sounds. Preserve AUD-014 as an excluded identity and verify its absence during later production testing. No wing-flutter assets or further auditions. Round 4D retains frogs, crickets and owls. [Round 4C evidence](../audio-research/founder-sonic-atlas/round-4c-little-lives/README.md). No runtime change, spending or broad milestone closure authorized.

## D-056 · Everyday audio — silent eating and soft synchronized steps

**December 14, 2026 · Founder decision.** Exclude audible food consumption from the game, including E1 and eating-only nibble cues; eating gameplay and visual animations remain. Preserve all other retained interaction sounds. K1 knocking accepted as separate from door opening/closing; D1 pending playable review; G1 pending feedback. Outdoor W1/W2 studies rejected for heavy, wet or mechanical character. Refine toward barely noticeable S3-like padded foot contact with subtle surface distinction. All footsteps must correspond to actual eligible character walking and surface contact; omit until synchronization verified. [Round 5 evidence and exact feedback](../audio-research/founder-sonic-atlas/round-5-sounds-of-home/README.md). No runtime changes or final production acceptance.

## D-057 · Authentic recordings for sounds of the world

**Historical direction; production routing superseded on December 31 by [D-191](#d-191--elevenlabs-first-sound-conservatory-in-reserve).** Real species fidelity, provenance, accepted recordings, and listening evidence remain important; the blanket recording-only rule below is no longer the default for ordinary game audio.

**December 15, 2026 · Founder direction.** “When it comes to using actual sounds for the game we need to use authentic audio, we can always edit them later to tweak for the gaming experience.” Every sound with a real-world source (wildlife, weather, water, fire, clocks, doors, footsteps, trains) comes from a real recording, edited as needed. Synthesis is limited to sounds with no real-world source, such as hatching, falling stars, discoveries, transformations and interface feedback. Composed music is unaffected. Every candidate presented to the founder is labeled field recording, edited field recording or built in code. When a real recording cannot be reached or cleared, the work stops and reports the blocker instead of substituting synthesis. Accepted synthetic studies (W1/W2, B2, H1, T1, S3, D1, K1, G2) remain creative references for the character to match, and each is re-sourced from a real recording and compared before production. Sources and work in progress move to a private Sound Conservatory repository once the founder approves its creation. The game keeps the requirements and receives approved files. First pilot: [The Real Hearth](audio/sound-conservatory/hearth-pilot.md). No spending, runtime change or production acceptance.

## D-058 · The hearth, the first recorded sound in the game

**December 17, 2026 · Founder direction, Claude implementation.** Serena: “Yes, add the hearth to the game and deploy it.” Version 1 of the SRC-036 fire (CC0, ceich93), chosen in room 2, ships as `assets/audio/hearth-src036-v1.m4a`, the game's first recorded sound and the first entry under D-057. The cottage has no interior or clock yet, so the fire plays under the goodnight card that follows “Go in for the night”, as if you had gone in by the fire, and fades when you leave the card. It moves inside when the interior is built.

Recorded ambience gets its own bus in `game/src/platform/audio.js`. A loop is decoded once, trimmed of codec padding and played as overlapping copies with a 0.4 s equal-power blend (`game/src/core/loop.js`), so phones loop it without a seam whatever the encoder adds. It counts as a sound and follows the Sounds switch. AAC in `.m4a` plays on iPhone Safari; the file goes in the hosted build only, because the single test page has no room under 16 MiB. Level: gain 1.6, about 5 dB under the night garden music, measured in Chromium. **Accepted December 17, 2026** on Serena's phone: “It feels like sitting by the fire, the level is right.” AUD-012 is `accepted` in the register.

## D-059 · Playtester links for the private game

**December 17, 2026 · Claude implementation, at the founder's request.** A playtester, Momo, needed to get into the private Cloudflare game (playable-slice D-034). The bare address gives a 404 by design, and the founder's own link holds the only key, which lives as a Worker secret and can't be read back. Rather than pass on the founder's key, `game/worker/gate.js` now has playtester links. The founder, already let in on their phone, opens `/invite` and gets a link to copy and send. Its key is worked out from `GATE_KEY` and a `GUEST_ROUND` number in the gate, so no second secret has to be set. A playtester gets their own cookie and a garden in their own browser, and can't open `/invite`. Raising `GUEST_ROUND` and deploying shuts every playtester out while the founder's link and cookie keep working; changing `GATE_KEY` shuts everyone out. Tested in `game/test/gate.test.js`.

## D-060 · The cottage clock, the second recorded sound

**December 20, 2026 · Founder choices, Claude implementation.** The second sound under D-057, made with the `sound-conservatory` skill ([record](audio/sound-conservatory/real-clock.md)). Serena chose Clock A, SRC-061 (Yuval, Freesound 211192, CC0), from three unedited real clocks, then Version 2, "a little warmer," from two edits: “Version 2 and yes start the greybox after.” It ships as `assets/audio/clock-src061-v2.m4a` and ticks beside the fire under the goodnight card until the cottage has an interior.

A clock can't be crossfaded like a fire, because a blend across a tick doubles it. The loop is cut in the quiet between ticks to exactly 58 of the clock's own beats, and the game loops it at that fixed length (`loopSpan` in `game/src/core/loop.js`, `length` in `AMBIENCE`), so decoder padding can't shift the beat. Level: gain 1.1, 8 dB under the hearth by file RMS, the balance of the accepted Round 5A studies. Listening rooms now go to an unlisted Netlify site, `wsh-listening-210ad49059.netlify.app`, at Serena's yes (December 19), because the Claude app's artifact viewer needed iOS 26. Acceptance waits on her phone test.

Later the same day Serena said she couldn't hear a difference between the two versions and chose Version 2 without caring which. It stays, as the nearer to the T1 study. From now on, when two edits of a chosen recording differ only in tone, Claude picks one and Serena judges it in the game, without a second listening room. A second room is kept for differences she can plainly hear. On her phone the clock felt right but too loud (“could be softer and more ambient”), so its gain drops from 1.1 to 0.5, about 15 dB under the hearth.

**Accepted, December 24, 2026,** at the softer level: “already listened and approved”.

## D-061 · The cottage greybox, a walkable blockout inside

**December 20, 2026 · Founder go-ahead, Claude implementation.** Serena: “Version 2 and yes start the greybox after.” This is step 1 of the cottage's production sequence (D-027): a true-scale blockout to test sizes before any blueprint or concept sheet. It is reached from the goodnight card's new **Look around inside** button, and the evening waits outside while you're in. The room is a separate flat space on its own render layer, like Look Closer's stage, because a 6 m floor can't lie flat on a 7 m planet. That makes the inside larger than the stand-in shell, the stylized enlargement the brief allows.

Choices, all provisional ([record](cottage-greybox.md)): a 6.0 m room, the top of the 5–6 m range, because 5.5 m couldn't hold every zone's furniture without overlap. The loft sits over the back third (9.4 m², 33%), and a 41° stair climbs the right wall from beside the door to a landing at the loft. A see-through overlay marks every zone, furniture envelope, a second person and the largest companion. The main open question is the loft's place: over the back it puts the fire in a low nook rather than the double-height space. The exterior, furniture, the companion's indoor bed and the full cutaway camera wait for Serena's walk-through.

**Walked, recorded December 24, 2026.** Serena: “already did this and came up with the cottage being bigger which is already in the plan”. The bigger cottage is D-062.

## D-062 · The cottage is sized for its furniture, and the blueprint leads

**December 20, 2026 · Founder direction, Claude proposal.** Serena: the cottage is to be drawn “by the blueprint not what's currently in game because that's temporary”, with “enough space to fit in all the cozy stuff without feeling too cramped”, and “we can change anything in the blueprint or spec or whatever based on your recommendations”.

The blueprint is the house. No dimension is taken from the current game, whose exterior is a temporary stand-in; the greybox and the exterior model follow the blueprint, and how large the outside looks on the planet is the exterior sheet's decision (the stylized enlargement in cottage spec §1). A furniture budget for every zone in the specification needs about 18.9 m of wall: 6.0 m across inside leaves nothing spare, 7.0 m leaves about 3 m and a clear middle about 4.4 m across. So the provisional target is **7.0 m inside, about 38.5 m²**, replacing the 5–6 m starting range. The loft stays over the back third, which keeps the ground floor in view of the front camera. The fire sits in a low stone inglenook under its edge, with the living space in the double-height room in front, and the chimney breast rises through the loft between the two beds. The round front window opens onto the companion nook. All of it is provisional until the greybox, rebuilt to these numbers, is walked. [Blueprint r02](../concept-art/engine/plans/ARC-001-blueprint-r02.md), approved by Serena the same day (“No just approve it I trust your updates”); it supersedes r01. The greybox was rebuilt to r02 the same day, at Serena's request ([record](cottage-greybox.md)).

**Settled, December 24, 2026.** Serena confirmed that her walk-through is done and the bigger cottage came out of it. The exterior and the rooms are built to blueprint r02 with no second walk-through first.

## D-063 · Models are packed for the phone

**December 20, 2026 · Founder go-ahead, Claude implementation.** Serena said yes to trying model compression on the doll, then “Go ahead” to putting it in the game for her phone test. The game now ships `assets/doll/h-doll-slim-half-light-packed.glb`, the same doll packed by `game/tools/pack-model.mjs` (gltfpack 1.3, meshopt compression and quantization, with every bone, material name and animation track kept). The doll's download drops from about 6.8 MB to 4.9 MB; its shape and animation data from 4.7 MB to 0.85 MB. Six poses render alike in PlayCanvas, about 0.1% of the doll's pixels clearly different, at its edges ([trial record](../research/asset-delivery/README.md)).

The Walk clip's forward travel, which `walkInPlace` used to zero at load, is baked out before packing, because compressed data can't be edited in place. `walkInPlace` leaves a packed doll alone. PlayCanvas reads the packed geometry through `meshoptInitialize`, with the meshoptimizer 1.3.0 decoder bundled in the game code (about 26 KB). The original light doll stays in `assets/doll` unchanged. New models are packed the same way before the build takes them, once their packed copy has been validated and compared with the original in the same poses. Textures are still JPEG: compressing them (KTX2) needs a native tool this environment couldn't build, and is the larger remaining saving, especially in phone memory. **Accepted December 20, 2026** on Serena's phone: “He looks great.” How quickly the game opens wasn't reported.

The hatchlings and budlings stay unpacked for now. `prepareCreature` reads their raw positions, normals and bind matrices to paint the felt and pin the face, which packed data would break, and each player downloads only their own creature. Packing them would mean reworking that code for a small saving. Packing applies as-is to models the game loads without reading their raw data.

## D-064 · Celestial Storybook English joins the repository, and a test keeps the voice

**December 20, 2026 · Founder direction, Claude implementation.** Serena: “Yes do that!” to putting the verbal identity in the repository and building a keeper for it, then, after asking whether it needed reworking, “Continue.” The Phase 4A chapter she accepted on 12 December 2026 is now [design/celestial-storybook-english.md](celestial-storybook-english.md), converted from the v0.7 bible in her Drive, and is the current source of truth for player-facing language.

Checked against 715 lines of the game's text, the chapter held up and was not reworked. Four amendments, accepted the same day, clarify it: the ban on “hurry” covers pressure, not reassurance (A1); the player's own actions and the response choices in encounters get signatures (A2); Button is named as a resident on the voice map (A3); Mrs. and Mr. keep their full stop as the Volumes write them (A4).

`game/test/voice.test.js` checks every line of player-facing text on every push against the rules a test can check: words kept out, exclamation marks, semicolons, British spelling and the Pocket Moon's missing contractions. Its first run found 18 lines, all fixed the same day without changing their meaning, plus a settings label renamed from “Cozy garden decorations” to “Lantern strings.” Two known exceptions are listed in the test with their reasons. Whether a line sounds like the game is still a writer's judgement, guided by the chapter's review tests (4A.18).

Two places are behind the chapter and need rewriting rather than fixing: the hatching, which should be Kept for Best (4A.05), and the Bond Book pages, which should be the Almanac Tale (4A.06), naming whose planet is whose. Drafts go to Serena first. Nothing else is authorized.

## D-065 · The hatching and the Bond Book in the house voice

**December 20, 2026 · Founder direction, Claude implementation.** Serena: build it now instead of passing the rewrites back as drafts. The two places D-064 found behind the chapter are rewritten and shipped.

**The hatching** is Kept for Best (4A.05), taken from the chapter's own sample: “Two stars have let go of the sky, one for each of you. They fall slowly, braiding their light, the way old friends fall into step.” The egg is “warm as a held hand”, the first warming wakes “a glow… faint as a lantern in fog”, the second opens “a seam of starlight… along the stitches”. Each line keeps its plain instruction. The meeting card loses “Meet Rimi!” for the name alone and “In the middle of the flower, someone new. Overhead, the stars have spelled out a name.” Lines live in `OPENING` and `WARM_LINES` in `game/src/core/hatching.js`.

**Bond Book pages** tell the Almanac Tale (4A.06) for each habit: the two temperaments from the cast sheet (4A.11), whose planet sits where, the habit that grows out of it, then the real term. The first real page found opens with the framing line. The Midheaven has no temperament in the chapter, so it is named and not described. The pieces are `BOND.tale` and each habit's `square` and `opposition` in `content.js`, put together by `talePage` in `quirks.js`, and tested in `test/quirks.test.js`.

The voice check's last exception is gone, and it now also catches an exclamation mark after an inserted name.

Known gap, for engineering, not the founder: the hatchling's chosen pronouns (Look Closer) are saved but no line uses them yet. Every line says “it”, which 4A.13 allows only until pronouns are chosen. Fixing it means writing the hatchling's lines with pronoun slots rather than replacing “it” automatically, since “it” also means other things.

## D-066 · Cottage concept plans are pre-approved

**December 20, 2026. Founder direction.** For the cottage concept sheets (ARC-001 and its furniture, prop and focus sheets), the founder pre-approves each plan: “the plans are pre approved you don't have to wait for my approval just write them and push.” A contributor writes the plan, validates its guide, records it as approved under this decision with the immutable commit it was saved at, and pushes to main. Momo draws from the repository. Artwork acceptance stays with the founder, as does any spending.

## D-067 · Moonbell and Cosmos art-approved; Operation Bootstrap trial accepted; the Botanical Foundry

**December 20, 2026. Founder direction.** “I approve both Moonbell and Cosmos visually, including their animations. Operation Bootstrap’s efficiency trial is accepted.” The approval is artistic, for the exact candidates in `assets/moonbell/` and `assets/cosmos/` on the review branch `claude/dreamy-babbage-r798n9`. Technical acceptance stays pending: each record's runtime gate remains open until a real-device test, and all runtime evidence so far is SwiftShader emulation. The trial cut a second flower from about 55 minutes and 18 repairs (Moonbell) to about 8 minutes and 4 repairs (Cosmos) by reusing the first one's pipeline. That pipeline, its lessons and its limits are packaged as the [Botanical Foundry](../asset-foundry/botanical-foundry/SKILL.md), which points at the canonical scripts rather than copying them. The next experiment, a batch of three approved botanicals built by Sonnet, is planned and not started. Nothing here authorizes merging to main, deployment, a production swap or game placement.

## D-068 · The Herbal: plants join the Field Journal, with their planets from the old herbals

**December 21, 2026. Founder direction, Claude specification.** Serena proposed a book of the planet's plants and trees, folded into something existing and, if possible, tied to the synastry. Claude recommended building it into the Field Journal instead of making a new book, using the planetary rulerships of the seventeenth-century herbals. Serena: “Approved and yes.”

The specification is [The Herbal](living-rhythm.md#6b-the-herbal-plants-in-the-field-journal-d-068) in the Living Rhythm. Plants get Field Journal pages, filled by pressing a specimen. In a shared garden each person presses their own, side by side. Trees keep a ring for each year since the hatching. Each plant with a planet carries a margin note from the herbal tradition, and when the pair has a real contact involving that planet the note names it and opens See the connection. It never fabricates a contact and never uses a symbolic substitute.

Every attribution was checked against the text of Culpeper's *Complete Herbal* (Project Gutenberg #49513) before being written down. One recalled attribution was wrong. Culpeper gives chamomile no planet: he only reports, scornfully, that the Egyptians gave it to the Sun. It ships as a reported tradition, labelled as one. Fictional plants (whispering tree, cloudblossom, moonleaf, Moonbell, Mooncap) get house-invented planets, never presented as herbal tradition. Only planets are borrowed. No remedy, edibility or medicinal claim appears anywhere.

Design only. No art, generation or game code is authorized by this record.

## D-069 · The Herbal's words

**December 21, 2026. Founder direction, Claude writing.** Serena: “Write the herbal page lines in the house voice.” Every Herbal page from [D-068](#d-068--the-herbal-plants-join-the-field-journal-with-their-planets-from-the-old-herbals) now has its words, in `HERBAL` in `game/src/core/content.js`: 30 pages (twelve flowers, six fungi, six woodland plants, six trees), each in the Fireside Voice's naturalist manner, plus the margin line for every plant with a planet, the contact line, and the pressing, sketching, pairing, seasonal and ring lines.

What was settled in the writing:

- Margin lines come in four kinds, and the wording keeps them apart. Checked attributions say “In the old herbals.” The lantern willow borrows the willow's planet and says so. Chamomile is told as a report. Plants no herbal knew say “The old herbals never met…” and then give the garden's own lore.
- The contact line borrows the Almanac Tale's distances from 4A.11 and ends on the real term.
- Fungi are sketched, never picked. The moonleaf shrub shares the moonleaf tree's Moon.
- Chamomile's joke lands on the herbalist, not on the Egyptians.
- Resident margin lines are the Volumes' own where they fit: Juniper's spring tree line, Fern's two lines and Clover's “I drew it upside down.” The Gardener's rearranging, the Mothkeeper's breakfast and Clover's dandelion caption are close adaptations within the Volumes' voice and humour.
- No exclamation marks, though Juniper and Clover are allowed them.

The voice check passes, and a new `game/test/herbal.test.js` keeps each margin line the kind it claims to be. Copy only: the feature itself isn't built.

## D-070 · The axolotl's frills trail its turns; the Animation Workshop's first pilot step accepted

**December 21, 2026. Founder-accepted on her phone.** Serena tested the published build (`game-b040dfaf91`, commit `59e5deb`) on her phone and approved it. When the axolotl hatchling turns, its frills swing back against the turn, the tips lean further, and when it stops they spring back, overshoot a little and settle, roots first. It works in the evening and in Look Closer, and reduced motion keeps it still. The settings are `TRAIL` in `game/src/core/creatures.js`, unchanged from the published build.

The motion came from her Muse paddle study and Muse's rig sheet ([design/animation-references](animation-references/README.md)). This is step 1 of the [Animation Workshop pilot](../research/animation-workshop.md). The workshop itself remains a proposal. The lowest frill on each side trails as one piece, because its tip bone carries no felt. This approval covers this motion only. It doesn't authorize new Muse clips, spending, re-skinning or the other pilot steps.

## D-071 · The Animation Workshop adopted

**December 21, 2026. Founder decision.** Serena approved the [Animation Workshop](../research/animation-workshop.md), her idea written up by Claude. Before a character is modeled or rigged, Muse animates its approved sheet. The clip shows what has to move, where it bends and how it should feel. A companion's clip ends as motion settings for the game code. A resident's clip ends as rig requirements and a timing guide. Clips are requested to a readable brief: locked camera, whole body, plain ground. Muse's articulation sheets are checked against the real skeleton. The clip and its sheet serve as the evidence for Gate 1 of the articulation protocol, so the workshop adds no new approval layer.

Pilot step 1, the axolotl's frill follow-through, is accepted ([D-070](#d-070--the-axolotls-frills-trail-its-turns-the-animation-workshops-first-pilot-step-accepted)). Next comes Bramble's list of moving parts.

**Same day, founder direction:** Muse is a working member of the workshop, not a tool Serena operates. Its subscription is there to be used. Workshop agents write Muse's requests and send them through the agents' crosswalk once Muse is connected. They use clips within the subscription's allowance without asking her each time. Only spending beyond the subscription needs her OK. Clips remain reference only. Adoption doesn't authorize re-skinning or replacing accepted models, building Bramble's model, or deployment beyond the private test page.

## D-072 · Hatchlings blink as they look round, and their tails follow late

**December 22, 2026. Founder-accepted on her phone.** Serena tested the published build (`game-3c95af46f1`, commit `5a82fd4`) on her phone and approved it. Every hatchling and both budlings blink once as a turn gets going, and the tail comes into line just after the body stops. Small shuffles don't bring a blink, and reduced motion turns both off. The settings are `TURN_BLINK` and `TAIL_TRAIL` in `game/src/core/creatures.js`, unchanged from the published build. The axolotl's frills stay as accepted in [D-070](#d-070--the-axolotls-frills-trail-its-turns-the-animation-workshops-first-pilot-step-accepted).

The motion came from Muse's [readable axolotl clip](animation-references/README.md), made to the [Animation Workshop's](../research/animation-workshop.md) brief. This approval covers this motion only.

## D-073 · The test room

**December 22, 2026. Founder direction.** Serena asked for every hatchling, stage, season and anything else that differs between players to be selectable while the game is being built, because one garden only ever shows one slice of it. The private build now has a Test room, on the title and at the top of the garden.

- It covers the animal, age, both colours, Moon marks, ear patterns, tail, favourite spot, season and December decorations, light, Moon, which evening it is, the arrival scene, the Bond Book, a habit, and where to start.
- It plays a pretend garden held in memory. The founder's own garden is never written from it.
- The pretend garden's two charts are invented so they really produce the chosen looks. A combination the game's rules can't produce is reported rather than faked. Two people who share a strongest element always hatch that element's animal.
- **New work joins it.** Anything added to the game that varies by player, season, age or progress gets a choice in `game/src/core/tryout.js` in the same change.
- `node build.mjs --players` keeps the room shut, for the day there is a build for players.

Not in it, because they aren't in the game yet: the Bloom stage, and bear and axolotl budlings of their own. Those two show the hatchling made bigger, as the game does.

## D-074 · The companions' felt gets a nap

**December 22, 2026. Founder direction; the result awaits her phone check.** Serena loved Muse's felt version of the axolotl's turn ([comparison](animation-references/README.md)) and asked for its fuzz in the game.

- **What was wrong.** The four hatchlings were lit in hard facets, because their surface directions broke at the seams. That was most of the clay look. The directions are now joined and slightly softened. The models themselves are unchanged.
- **The nap.** Up to ten thin layers of fibre are drawn just off the coat, fewer from further away. They are found from the animal's own shape, so the budlings, which have no texture coordinates, wear it too. Fibres are trimmed clear of eyes, mouth, marks and ornaments, and cropped along a hatchling's middle seam so the stitches show.
- **What it isn't.** ~~Colours, eyes and frill shapes stay as approved. Muse's peachier pink, brown eyes and ruffled frills were not adopted.~~ *Wrong, and withdrawn by [D-075](#d-075--the-art-leads-the-model-follows) the same day: the approved CH-07 sheet already has all three.* This is separate from the earlier wool texture try, which read as freckles.

## D-075 · The art leads, the model follows

**December 22, 2026. Founder direction.** Serena asked why the game couldn't make the axolotl in the [felt clip](animation-references/README.md) she loved, and then asked for the rules behind it to be fixed across the repository. Shown a test model built outside the game to that look, with bigger, lower eyes, rounder cheeks and plumper frills, she said: "This is what I want."

**What went wrong.** Her approved [CH-07 hatchling turnaround](../concept-art/companions/CH-07-hatchling-turnaround-r01.png) shows peachy pink felt, brown eyes, ruffled frills, wavy yarn trim and curly wool. The game's model has none of them. On December 11 the expression plans named the production model as the identity anchor, and later plans drew the sheets to match the model. After that, "stay as approved" came to mean "stay as the model is". D-074 then left out the very things the approved sheet asks for, and said so only in this log.

All four hatchlings have drifted, not only the axolotl ([side by side](look-check/2026-12-22-hatchlings-against-sheets.jpg)). The fox is yellow where the sheet is burnt orange, the bunny is cold white where the sheet is warm cream, and the bear is paler. All four have near-black violet eyes where the sheets have brown.

**The rule.** For how anything looks: her latest word, then her approved art, then the model or code. The working form is in [AGENTS.md](../AGENTS.md#founder-testing-and-acceptance), and it overrides any older line about preserving accepted models, wherever it is written.

**What this settles.**

- The axolotl Hatchling's look is the [felt axolotl test](../experiments/felt-axolotl/README.md), with CH-07 behind it for everything the test doesn't show: frill ornaments, Moon marks, tails and colour pairs. The model `hatchling-axolotl.glb` is retired as a guide to her look. It stayed in the game until her replacement was ready ([D-077](#d-077--the-felt-axolotl-joins-the-game)).
- The fox, bear and bunny Hatchlings are to be brought to their own approved sheets.
- Plans that call a production model the identity anchor, or ask for art that matches the model, are superseded on that point. Approved artwork made from them stands.

**What it doesn't.** It doesn't replace any model in the game, spend credits, or change the charts' inherited traits, the accepted movement (D-070, D-072) or the privacy and testing rules.

## D-076 · The motion study joins the workshop

**December 22, 2026. Founder decision.** After Muse's bunny Hatchling and Budling clips, Serena wanted that format to become the way the [Animation Workshop](../research/animation-workshop.md#the-motion-study) studies every character, residents and playable characters included. Pilcrow wrote the template and its improvements. She approved it with Claude's two recommendations:

- **It sits beside the short brief.** The study, about thirty seconds, is for meeting a whole character. The four-to-six-second clip is still how one movement gets timed.
- **The backdrop is cream, not the white used for the bunnies.** Cream matches the approved sheets and the workshop's earlier readable clips. The template uses the house parchment cream, `#FFF3DF`. The bunny's own felt, `#F8DCC2`, stands out less against it than against white, so every take gets an outline check.

The two bunny clips stand as made. This doesn't approve them as art, order retakes, or authorize spending beyond the subscription.

**Residents, December 24, 2026. Founder direction.** Eight clips a person was too much to manage under the usage limits. From Nettle on, each resident gets [one long clip and two short ones](../research/resident-motion-queue.md#how-it-runs).

## D-077 · The felt axolotl joins the game

**December 22, 2026. Serena said yes to putting her in the game and on the private test page. She accepted the look on her phone the same day: "She looks so good!" She hasn't yet said how smoothly it runs.** The axolotl Hatchling is now the [felt axolotl](../experiments/felt-axolotl/README.md), in place of `hatchling-axolotl.glb`, which stays in the repository unused.

- **Her look.** The approved shaders are used as they are, in the light coat, in the garden, Look Closer and the Bond Book. With no charts she is painted exactly as approved.
- **Colours.** Her felt leans to her two people's colours by the same amounts as before. Where two dyes would mix to brown (sage over rose), the lost colour is given back in that person's hue. Her blush stays her own.
- **Traits.** Moon marks are embroidered. Each person's Venus pattern is stitched along her three ruffles on their side, on both faces. Without charts she keeps the cream waves. All three tails work.
- **Movement.** Her accepted sit, blink, waddle and nap, with the game's expressions, pats and follow-through (D-070, D-072). On her cushion she dozes sitting up, so the blanket fits.
- **Light.** She takes most of the garden's dimming and tint, less than everything around her, so she still reads as herself at night. The nearest lantern warms her.
- **Still missing.** Her CH-07 expression sheet shows open mouths, a wink, frowns and small brows. The game's shared expressions only move the lids, the tilt, the frills and the width of the smile, so she can't make those faces yet. They come with the [felt bunny](../experiments/felt-bunny/README.md), then to her.
- **Known differences from the other three.** She has a soft shadow under her instead of a cast one, and trees don't shade her. The axolotl Budling is still the hatchling drawn larger with wing buds.

## D-078 · The Folkcraft Flow

**December 22, 2026. Founder direction.** After seeing the felt axolotl in the game, Serena asked for the way she was made to become a flow, so the other creatures, the residents and everything else in the game match her vision and Celestial Folkcraft. She added that the [Animation Workshop](../research/animation-workshop.md) is vastly important to it, because that is how the axolotl began.

- **The flow.** [Seven steps](../asset-foundry/folkcraft-flow/SKILL.md): meet the art, film it, build it outside the game, show Serena, bring it in unchanged, show her again, pass on what was learned. She is needed twice. It sets the order of work and uses the Asset Foundry's checks and the Workshop's templates as they are.
- **The Workshop comes before building, and its clips are read for the look as well as the movement.** A clip's look becomes a target only when she says she loves it.
- **The ledger.** [looks.json](looks.json) records what each character must match and where it stands. A test fails if a companion's model changes without its entry.
- **Where things stand.** One of six companion models matches its art. The fox, bear and bunny Hatchlings and the fox and bunny Budlings have drifted ([side by side](look-check/2026-12-22-companions-beside-art.jpg)). The player, the Angler and Mrs. Birdsong are played by the test doll and haven't been compared yet.
- **Not everything is fluffy.** Residents keep their fine smooth felt ([doll skin](doll-skin.md)). Only the companions' plush felt is proven so far. For every other craft, the first one she accepts sets the standard.

It doesn't authorize spending beyond Muse's subscription.

**Same day:** Serena said yes to the Bunny Hatchling as the next one through ([pass-off](../experiments/felt-bunny/README.md)). The others wait for her word.

## D-079 · The felt bunny joins the game

**December 22, 2026.** Asked whether she loved the [felt bunny](../experiments/felt-bunny/README.md) on its test page, Serena said: "She looks great! I can’t tell anything looks off to me." That was taken as her yes to step 5 of the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md). The bunny Hatchling is now that model, in place of `hatchling-bunny.glb`, which stays in the repository unused. **She accepted her in the game the same day: "She looks great in the game and moves smoothly."**

- **Her look.** The approved model and shaders, unchanged. With no charts she is painted as approved, with the sheet's teardrops and scallops.
- **Colours, as CH-06's colour pairs have them.** One person's colour is pale in her coat. The other's is bright in her ears and down her front. Her blush stays her own.
- **Traits.** Each person's Venus is stitched in the ear on their side, the first person on the bunny's own left. Moon marks follow the sheet: freckles, a rosier blush, three gold leaves on the forehead, or a gold crescent. The pom-pom sits short, on an upward curl, or at the end of a long sweep.
- **Movement.** Her own hop, planted on the ground and travelling only in the air, quicker as she goes faster. A loaf nap, and a doze sitting up in bed. Ears that trail a turn, lift, flick and lie flat when the game asks.
- **Faces.** She can make all fourteen from her expression sheet: open mouth, wink, frown, brows. The game itself only calls for delight, sleep and blinking so far, so the rest show in the picture tools and not yet in play. The axolotl's face is next to get the same.
- **Still to come.** She grows into the first bunny Budling, which is smooth white and doesn't match her or its own sheet. The long sleepy stretch from the sheet isn't in the game.
- **Weight.** About 328,000 triangles up close, against the axolotl's 260,000, thinned from further away. Serena finds it smooth on her phone; it hasn't been measured.

## D-080 · The axolotl's faces and moves join the game

**December 22, 2026.** Serena said "She's perfect!" of the [new faces and movement](../experiments/felt-axolotl/README.md#faces-and-movement) on their test page. That was taken as her yes to step 5 of the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md). **Accepted in the game, December 23, 2026:** "mark the axolotl as accepted, I already love her in game".

- **Her face.** Drawn on soft patches, as the bunny's is, so she can make all fourteen faces from CH-07. Her brown eyes, small mouth and upward blinks are the ones Serena accepted.
- **Her body.** Same shape and colours. Her front legs are separate pieces, so she can lift her paws.
- **Where her new moves show in play.** She stretches and yawns when she wakes, and finishes before she follows. She does two happy hops when you admire her and after the last bite of an apple. She rocks from side to side when she settles in her favourite spot. Her lids droop on the sleepy walk home. She laughs when you pat her.
- **In the Test room.** Two new choices: Face, for every animal, and Movement, for the axolotl. The fox and bear only have the old small changes of eye, tilt and ear.
- **Not yet in play.** The other faces have no moment that calls for them, for her or the bunny. That is what D-081 is for.

## D-081 · Reasons to show off

**December 22, 2026. Founder direction.** Serena: "we may not have enough stuff for the hatchlings to show off their expressions and movements in our blueprint so we should make a section in blueprint to expand things they can do to give them an excuse to show them off". The [game design](game-design.md#reasons-to-show-off) had the faces, the habits and a scatter of small scenes, but nothing said when each face happens. The new section does.

- **Faces for existing moments come before new games.** They cost least and change every evening.
- **New games reuse what's there:** trees, steps, the pond, wildlife, weather and seasons. There are no meters, prizes or prompts, and the little one never sulks at the player.
- **Which moments made the list** is Claude's first draft. Nothing in the section is built.
- **Its place in the order:** [rollout](visual-rollout.md) steps 04B and 04C, after the fox and bear Hatchlings are remade in felt and before the Budlings. Serena asked for a place in the phases, so it's clear what comes next when something is finished.

## D-082 · Mrs. Birdsong's surface is locked, and everyone gets it their own way

**December 22, 2026. Founder direction.** Serena accepted Mrs. Birdsong on her test page: "Mrs. Birdsong looks amazing now—do not change any of her texture or lighting numbers!" She asked for the method to become a skill for the other residents and the playable character. It's [felt-yarn-character](../asset-foundry/felt-yarn-character/SKILL.md), with a matching copy in The Skill House.

- **Her numbers are locked.** They're in `game/src/render/felt-yarn.js`, and `game/test/felt-yarn.test.js` fails if one moves.
- **Hair is never reshaped.** Serena: preserve each character's exact strand thickness from Meshy, and size the yarn's twist to match, fine or chunky. The step that deepened Mrs. Birdsong's own strands isn't in the skill.
- **Dark cloth follows [doll skin](doll-skin.md).** Pale fibres and glow take the cloth's own colour on deep skin and dark hair, so they never go ashy.
- **Cheek fuzz is a change to [doll skin](doll-skin.md),** which allows no halo on skin. Serena asked for it on Mrs. Birdsong's cheeks and loves it. It's chosen character by character.
- **Next:** Mrs. Birdsong goes into the game (step 5 of the Folkcraft Flow).

## D-083 · Mrs. Birdsong joins the game

**December 22, 2026.** Serena said yes to putting her in the garden, with one condition: if the light looks wrong, change the light around her and leave her numbers alone. Her model and `felt-yarn.js` are the ones she accepted, unchanged.

- **Hosted game only.** Her files (`assets/residents/`) come down as separate files. The single-page build has no room, so it keeps the tinted doll. The doll also stands in if her download fails.
- **A soft light of her own.** The garden's sky is about half as bright as her studio's. In the afternoon her chin went brown, and at night her skin went brick red. A second light that only residents feel (`SOFT` in `game/src/render/playcanvas.js`) opens the shaded side: pale and low by day, lamp-warm after dark. Her back light dims with the sun.
- **No sky through her sweater.** The game's canvas is see-through, and her soft fibres let the sky show as pale scratches. `solidify` in the same file closes them.
- **Her hands meet in her lap,** as on CH-02, round coral knitting or an olive book. Both are new and made in code (`LAP` in `game/src/core/props.js`). Her chair is deeper, because its back came through her sweater.
- **No hat yet.** The seasonal hats were cut for the doll's head and would hide her buns. They need knitting for her.
- **To find her fast:** Test room, Start, "Up the hill with Mrs. Birdsong".

## D-084 · Mrs. Birdsong's face, finger and cuff

**December 22, 2026. Founder direction.** After she went into the game Serena said, "She's pretty good actually!" and asked for the mended cuff, the expressions and the raised finger next.

- **Seven faces, from [CH-02 expressions](../concept-art/characters/CH-02-expressions-r01.png).** Her lines name how she says them (`face` and `gesture` in `content.js`), and her mouth moves a little while she speaks. The timing is in `game/src/core/acting.js`.
- **The raised finger.** It goes up fast when she interrupts herself. When she lets someone finish, it folds back down slowly, as Volume I has it. It sits at the thumb side with the thumb across and the other fingers curled, as on the sheet. A lone finger from the middle of a mitten looked like a rude gesture, so don't simplify it back to that.
- **The mend is on the inside.** She turns her left cuff back to look at it, and folds it away again. After she has explained why, she wears it facing out for one evening.
- **Listening over her glasses** when she has asked you something.
- **Nothing on her was redrawn.** Her brows and smile are the same points, lifted out so they can move. At rest she matches the accepted file except for scattered pixels along the edges of those two. `act.py` adds the new pieces and works for any resident with an `acting` part in their character file.
- **Motion reduced:** the faces still change, and her hands stay in her lap.
- **To see any of it:** Test room, "Mrs. Birdsong".
- **Accepted in the game, December 22, 2026.** Serena, on her phone: "She comes out well and the expressions and movements are noticeable."
- **From her screenshots, fixed after:** the speech card covered the cuff while she explained it. Now the camera looks past the player at her while she talks, with her hands above the card, and the player stands on the side away from the cuff. A card with several questions on it still covers all but the top of her head. At the telescope one hand goes up to the brass, as the caption says it does. Serena hasn't seen these two yet.
- **Still missing:** her four hats and Button.

## D-085 · Mrs. Birdsong's winter hat

**December 22, 2026.** Serena said yes to starting her four hats with the pompom.

- **From CH-02, "Four hats, worn":** slate-blue knit, a deep ribbed brim turned up over her fringe, a crown that gathers under a cream pompom. It sits between her buns, which stay showing. The model is built stitch by stitch in her own yarn, and her hair isn't touched.
- **She wears it all winter.** Until the other three are made she goes bareheaded in spring, summer and autumn. To see it, choose Winter in the Test room.
- **The pompom wobbles** when she walks and settles when she stops. It stays still with motion reduced.
- **For the next hats:** `hats` in her character file. The knitted dome in `act.py` will do for the beret. The rose felt and the straw need a brim and a weave of their own. Button stands on the beret.

## D-086 · The beret, and Button on his own

**December 22, 2026. Founder direction.** Serena said yes to the beret with her buns showing. She worried it would all fit together awkwardly with Button on top, and asked whether he should be made on his own. He should.

- **Button is his own character,** with his own model, sheet (CH-03), clips and ledger entry. He's never part of Mrs. Birdsong's model or her hats, so he can hop down, fly and carry letters.
- **Her buns show under every hat.** This settles the two panels on CH-02 that disagreed.
- **The beret is shaped for him.** Low, broad and level where he stands, with the stalk behind. A rough stand-in bird was tried on it, 0.30 tall with his tuft, a little under half a bunny hatchling. He sat clear of the stalk and stayed put when she bowed her head. The stand-in isn't in the game.
- **His size is a starting point.** His two drawings on the beret give about 0.25 to 0.30. The "Relative size" panel gives nearer 0.40 and says it's approximate. Settle it when he's made.
- **Where he can stand** is `perch` under each hat in her character file, measured from her head bone. In winter the pompom has his spot, so he gets the turned-up brim or the top of a bun.
- **She wears the beret in autumn.** To see it now, choose Autumn in the Test room.

## D-087 · Button, made in felt

**December 22, 2026.** Serena said yes to starting on Button and asked that his animation clips be watched too.

- **He's built outside the game** in [experiments/felt-button](../experiments/felt-button/README.md), without Meshy credits. His sheet is CH-03, and his movement comes from his seven clips.
- **He's drawn by the game's own felt studio,** which now accepts a cloth from outside (`more` in `feltStudio`). His test page shows him as the game would.
- **Six of his seven faces have a button or a movement of their own,** and he stands in the seventh. He hops, flies on the spot and naps with his wings wrapped round him.
- **Serena, on seeing him, December 22, 2026:** "He's adorable so far." His look is unchanged since.
- **Then his missing movements were made:** the pebble, the letter, perching with one foot tucked, turning in hops, looking back, shaking off a drip, take-off and landing. She hasn't seen these yet.
- **Not in the game yet.** Standing on the beret and flying from place to place come with that.

## D-088 · Button joins the hill

**December 22, 2026.** Serena: "He's good to go. Yes proceed."

- **He's in the hosted game with Mrs. Birdsong,** unchanged from his test page. He's 0.30 tall. The single-page build has neither of them.
- **He rides on her:** on the beret in autumn, on the turned-up brim in winter, and on her bun while she's bareheaded in spring and summer. He stays level when she bows, and holds his wings out when she walks.
- **He has an evening of his own** (`game/src/core/songbird.js`). He looks about, tucks up a foot, dozes, and now and then flies to his pebble by the table or the back of the empty chair. When she gets up for the telescope he moves to the chair. After dark he mostly sleeps. He won't leave in the middle of her sentence.
- **He knows her habits,** from Volume I. When her finger goes up he puffs and chirps once. When she lets someone finish, he settles lower. When she studies her cuff, he tips his head with her.
- **Say hello by tapping him.** The camera leans round so you can see him. He answers once at a time: a look with one eye, one eye opened from sleep, or a foot lifted off the pebble. Each line shows once an evening. All but two are canon.
- **While Mrs. Birdsong talks, the camera stands a little further back,** so he's in the picture too.
- **His pebble is his own prop.** He never touches anything a player left.
- **Motion reduced:** he stays on her and doesn't fly.
- **To see any of it:** Test room, "Button", with Start set to the hill.
- **Not made yet:** his questions ("What did you find?"), the drip on the rail, the dock and orchard, the Angler's bench, his page in Look Closer, and carrying gifts between players, which waits for shared gardens.

## D-089 · Faces first: smaller speech, a steadier camera, and people in the hatchlings' felt

**December 22, 2026. Founder direction,** after Serena saw Button in the game: "He looks great." She caught him on the hat just before he flew to the chair, and raised three things for the blueprint, to be built after Button and Mrs. Birdsong are finished.

- **Speech takes up the screen.** On her phone the four-question card covered over half the game. The [new card](game-design.md#talking-with-their-face-still-in-view) stays in the bottom third, where the walking controls were.
- **The camera is hard to control,** and players need good pictures and videos to share. Tapping someone will [hold the view on them](game-design.md#the-camera-keeps-hold-of-someone), as she suggested, and [photographs and little films](game-design.md#photographs-and-little-films) build on that.
- **People should look as handmade as the hatchlings.** This opens up Mrs. Birdsong's skin and face, which D-082 locked. Her hair, knitwear, other clothes and lighting stay locked. It also replaces the finer, flatter felt of [doll skin](doll-skin.md) (D-042).
- **Order:** the [rollout](visual-rollout.md), steps 04N to 04F.

**What the research gave.** Subtitle advice for phones is two lines at most and about 38 characters a line ([GameAnalytics](https://gameanalytics.com/?p=12198)). Restless keeps its bubbles short and puts about three choices directly under the talk, where the eye already is ([Game Developer](https://www.gamedeveloper.com/design/restless-making-a-new-conversation-ui)). Animal Crossing: New Horizons lets you turn someone to face the camera and, later, stand the camera on a tripod and walk into the shot ([Digital Trends](https://digitaltrends.com/?p=2489565)). Saved angles and framing guides help people who aren't photographers ([Game Developer](https://gamedeveloper.com/art/how-to-help-players-shoot-better-in-game-photos-for-no-cost)). No source was found that measures Animal Crossing's own speech box, so nothing here rests on it. A double tap to reset the camera was left out, because it gets in the way of single taps.

## D-090 · Button's questions and his page

**December 23, 2026. Founder accepted in the game:** "Just tested button and he's great!" What was left of Button that the hill can hold, from Volume I, sections E and G.

- **Tap him and he may have a question for you to ask.** With his pebble: "What did you find?" and, once you've seen the fleck, "Can I see it again?" On the empty chair: "Room for one more?" One at a time, once an evening each, and it goes away by itself. Asleep or on her hat he has none.
- **He answers with his whole body.** He turns the pebble over under his feet and gets off it so you can see. He nudges it too far, fetches it back by the beak and keeps a foot behind it. He moves a bird's width, looks at you, and moves a good deal further.
- **One change from Volume I.** There he takes his foot off the pebble. He's so round that he hid it, so he hops off instead, then back on top. The narrator's line says "gets off it."
- **The pebble has two sides now:** dull, with the pale fleck underneath. The garden remembers that you've seen it (`birdsong.fleck`).
- **Look closer** opens his own field notes on the felt rug: Face, Full and Back, what he's doing right now, and "He once turned a dull pebble over for you" if he has.
- **While he answers, the narrator says nothing else.**
- **To see any of it:** Test room, "Button": Turning his pebble over, Chasing his pebble, Making room for you.
- **Still waiting:** the drip on the rail. The game has no rain, and Volume I says "No phantom drip."

## D-091 · Mrs. Birdsong's felt skin joins the game, with a page of her own

**December 23, 2026. Founder accepted the look** on her test page, asked whether her skin belongs with the axolotl now: "Yes that is exactly what was missing." She added, "it took a little delay for the screen to load but once it was on it was great."

- **She has it in the game:** the same loose wool, sewn eyes, twisted smile and waxed-thread glasses, from `game/src/render/felt-skin.js`. This is the target for every person now ([doll skin](doll-skin.md)). `felt-yarn.js` and her model are unchanged.
- **After dark** her skin dims a little further than a hatchling's, to sit with her knitting, and stays warm, because a plain dimming turned her hands grey (`DUSK`).
- **The delay.** Her test page was fetching her 4.8 MB model twice. The game never did. What her skin is made of is now worked out ahead of time and kept in `assets/residents/mrs-birdsong-skin.bin`, so a phone has less to do. Run `experiments/felt-birdsong-skin/bake.py` if her model changes; `game/test/felt-skin.test.js` fails if the two don't match.
- **Look Closer:** a link beside her name on her speech card, or press and hold on her. Pressing and holding works on Button too. She stands on the felt rug in the season's hat, with Button on it if that's where he is. Tap her and she laughs, looks over her glasses or shows you the mended cuff. Three lines on her page are canon in her own words. The household mystery stays off it.
- **Not checked:** a real phone, Safari, speed. She adds up to 90,000 triangles of loose wool, fewer from a distance. If she's slow, lower `FIBRES` first.
- **Next:** her rose felt spring hat and straw summer hat.

## D-092 · Mrs. Birdsong's spring and summer hats

**December 23, 2026.** The last two of the four hats on CH-02, so she has one for every season.

- **Spring:** the rose felt cloche, with a twisted honey cord, cream running stitches near the edge, a cream flower and three leaves. **Summer:** the honey straw, plaited row by row, with a sage ribbon, a bow and two tails over the brim. Both sit in the hollow between her buns, with the flower and the bow toward her left, as drawn. Button stands on either.
- **Made in the same loose wool as her skin,** since they're felt and straw and not knitting (`experiments/felt-birdsong-skin/hats.py`, no Meshy credits). They come as two small files, and a phone fetches only the one in season (200 KB or 548 KB). Her own model is unchanged.
- **Different from the sheet:** the brims pass in front of her buns and touch them at the sides. They cast no shadow on her hair.
- **To see them:** Test room, "Season".
- **Accepted.** Serena, in the game, December 23, 2026: "She looks good."

## D-093 · Her hair and hats get a later pass

**December 23, 2026. Founder direction.** Serena, of Mrs. Birdsong: "I kind of want to focus on the quality of the hats (particularly the winter one) and her hair because something about them seem to contrast too harshly with her skin like they don't belong together." It isn't urgent, and it's to be circled back to. It's step 04R in the [rollout](visual-rollout.md), before anyone else is given hair or knitting.

- **Why they clash.** Her skin is thousands of loose fibres. Her hair, beret and winter hat are smooth shapes with a picture of yarn on them, so they catch the light like clay beside wool. CH-02 draws everything in one hand: the same fine pale fibres run over the skin, the hair and the hats. [The sheet above, the game below](../experiments/felt-birdsong-skin/hair-and-hats-before.jpg).
- **Winter hat, first.** The ribs are big and bare. The sheet has rows of small stitches with pale wool showing in them, a greyer slate blue, and a smaller hat sitting between the buns with a soft edge. Ours is wide, and its edge is jagged.
- **Beret.** The same bareness and jagged edge, and a stronger purple than the sheet's dusty plum.
- **Hair.** The sheet has fine strands drawn all along each lock. Ours has lost most of them and reads as smooth ribbons, with dark lines between.
- **How.** Lay the same loose wool along each lock and stitch, and bring the colours and shading to the sheet. Remake the two knitted hats the way the spring and summer ones were made. Then check all four hats and the hair against her skin together, by day, dusk and night.
- **What stays.** The shape of her hair never changes. Her skin, face, sweater and trousers stay as accepted. This reopens the locked numbers for her hair and knitted hats only, and only at that step.

## D-094 · The felt skin joins the felt and yarn skill

**December 23, 2026. Founder direction.** Serena asked for Mrs. Birdsong's new skin to go into the skill made from her, or have its own. It went into the same one ([felt-yarn-character](../asset-foundry/felt-yarn-character/SKILL.md) 0.2.0), because it's the next step for the same people.

- **One command** works out anyone's skin, matches it to their sheet and takes the pictures (`scripts/skin.py`). [How to use it](../asset-foundry/felt-yarn-character/references/skin.md).
- **Tried on the test doll,** with dark skin and a face painted on his head. That found three faults, now fixed: painted features smeared, deep skin came out light and orange with dusty fibres, and brown eyes and smiles sank into it. Deep skin now has fibres of its own dye and darker thread ([picture](../experiments/felt-birdsong-skin/deep-tones.jpg)).
- **Mrs. Birdsong is unchanged:** her file came out byte for byte the same, and so did a sheet of comparison pictures.
- **Not judged by Serena:** any tone but Mrs. Birdsong's. The player and the Angler are the first real use, at step 04S.

## D-095 · The felt bear joins the game

**December 23, 2026.** Serena accepted the [felt bear](../experiments/felt-bear/README.md) on his test page ("he looks good in the test") and asked for him in the game. The bear Hatchling is now that model, in place of `hatchling-bear.glb`, which stays in the repository unused. **She accepted him in the game the same day: "He's adorable and looks great in game! I love his walk."** She prefers each hatchling to have a walk of its own, where an earlier version had them all hopping. [His colours beside the sheet's, and him in the garden](../experiments/felt-bear/in-game.jpg).

- **His look.** The accepted model and shaders, unchanged. With no charts he is painted as accepted, with the sheet's scallops and sprig.
- **Colours, measured from CH-05's colour pairs.** The first person's colour only leans his coat, so he's always a honey bear. The second's fills his ears and his front. **The sheet and its plan disagree about the ears.** The [approved plan](../concept-art/engine/plans/CH-05-hatchling-turnaround-r01.md) gives the ear linings to the second person, as in the other animals. The painted pairs give them the first person's colour. He follows the plan, and Serena confirmed it the same day: the concept sheets are for reference only. His muzzle stays his own cream; she's happy to leave him as he is.
- **Traits.** Each person's Venus is stitched in the ear on their side, the first person on his own left. Moon marks: freckles, rosier cheeks, pale gold petals or a gold crescent. If a couple's two Moons give petals and a crescent, the petals open above the crescent. The pom-pom sits short, on an upward curl, or at the end of a long sweep.
- **Walking.** The slow walk on his page couldn't keep up with the garden, so he has a new step. He takes longer, quicker strides as he speeds up, and pairs his paws into a trot. Measured at five speeds, a paw on the ground drifts less than a tenth as fast as he travels.
- **Moves.** A stretch with a yawn when he wakes or gets sleepy, a happy hop, a slow sway, and two of his own. If you stand about, he pats the ground beside you, then sits back on his rump until you go. He also pats the earth down after digging.
- **Every face has a reason** (`game/src/core/feelings.js`). The moments come from [Reasons to show off](game-design.md#reasons-to-show-off), which Serena asked for but hasn't approved line by line. The table had nothing for confusion, so he's puzzled after the frog startles him, and dizzy after chasing his tail. This does step 04B for the bear only, because his list asked for it. The other three are unchanged, and join by adding their family to `FEELS`.
- **Not done.** His faces aren't written into captions. He has no Budling of his own, so an older bear is still the Hatchling drawn larger with wing buds. He has the design's cue of a light coming on only for the hill lamp.
- **To see him:** Test room, "Animal", then "Movement" for his five moves and "Face" for all fourteen.
- **Weight.** About 332,000 triangles up close, against the bunny's 328,000, thinned from further away. Not timed on a phone.

## D-096 · The felt fox joins the game

**December 23, 2026.** Serena accepted the [felt fox](../experiments/felt-fox/README.md) on his test page: "He looks great!" The fox Hatchling is now that model, in place of `hatchling-fox.glb`, which stays in the repository unused. **Accepted in the game the same day,** once both people's colours showed (D-097). [His colours, his moves, and him in the garden](../experiments/felt-fox/in-game.jpg).

- **His look.** The accepted model and shaders, unchanged. With no charts he is painted as accepted, with the sheet's crescent, wave and fan of drops.
- **Colours, measured from CH-04's colour pairs.** The first person's colour leans his coat, and he's always an orange fox. The second's fills his ears and his bib. Lavender turned him bubblegum pink at first, because his orange has almost no blue in it, so whatever a dye adds to his coat is eased off. **The [approved plan](../concept-art/engine/plans/CH-04-hatchling-turnaround-r01.md) asks for the second person's colour on his muzzle too.** The painted pairs leave the mask his own cream, and so does the game.
- **Traits.** Each person's Venus is stitched in the ear on their side. Moon marks: three freckles a cheek, rosier cheeks, petals or a crescent. If a couple's Moons give both, smaller petals open above the crescent. His tail curls up, sits short, or sweeps along the ground.
- **Trotting.** The test page's trot was too slow for the garden, so its pace is new. Opposite paws land together, and he takes quicker strides as he speeds up. Measured at four speeds, a planted paw drifts less than a tenth as fast as he travels, nine-tenths of the time.
- **Moves.** A stretch with a yawn, a happy hop, and two of his own. Stand about and he bows, wiggles and pounces, then his tail goes slowly from side to side. In the pounce habit, he leaps for your fingers.
- **Every face has a reason,** the same ones as the bear's (`game/src/core/feelings.js`), as his list asked. The bunny and the axolotl are unchanged.
- **Not done.** His faces aren't written into captions. An older fox is still the CH-34 Budling, exactly as before. The Foundry's measured clearance tests weren't run.
- **To see him:** Test room, "Animal", then "Movement" for his four moves and "Face" for all fourteen.
- **Weight.** About 336,000 triangles up close, against the bear's 332,000, thinned from further away. Not timed on a phone.

## D-097 · Both people's colours show on the felt fox

**December 23, 2026.** Serena, testing him in the game with Rowan's lavender and Wren's peach: "it doesn't seem the colors are on the fox hatchling the way it should be? I see no lavender for example." She was right. The charts were read correctly, but the first person's colour only leaned his coat, and D-096 had eased that lean until it couldn't be seen. **Accepted for the fox and the bear, the same day:** "GIRL MARK THEM AS ACCEPTED TOO OMG".

- **His coat is dyed as deeply as CH-04's painted colour pairs,** measured from the sheet for sage and lavender, and matched to them by eye for peach and butter.
- **Half his orange curls are the first person's own colour,** felted in among the rest. The sheet doesn't show this. Its lavender fox is a dusty rose, and Serena asked to see lavender.
- **Each ear is stitched in the colour of the person whose Venus it is.** Before, both were nearly the same orange, as the sheet draws them.
- Without charts he is still the fox she accepted, to the byte. No curl moved. His mask, socks, nose and the end of his tail stay his own.
- **The bear, the same day, with Serena's yes.** He hid the first person's colour almost as well as the fox did. His coat is now dyed to CH-05's painted pairs and stays honey, and just under half his curls are the first person's own colour. His ears keep their pale lace, now tinted with the colour of the person whose Venus it is. Without charts he is the bear she accepted.
- The bunny and the axolotl already show both colours plainly, and are unchanged.

## D-098 · The residents' own bodies, and Meshy while it lasts

**December 23, 2026. Founder direction.** (D-097 is the felt fox's colours, on its own branch when this was written.) The plan is [How the residents get their bodies](../research/resident-rigging-plan.md).

- **Meshy may be used freely** until the subscription ends on December 28 (it no longer does: [D-113](#d-113--meshy-carries-on-with-premium)): "no more Meshy restrictions". This covers the credits she already has. Buying more, or renewing, still needs her OK.
- **The Angler gets their own body** at step 04S, not new skin on the test doll that plays them now.
- **Mrs. Birdsong's wool may be changed to cure her lag,** as long as she doesn't look different. Serena felt "a very slight lag" walking up to her. Compare her side by side with the accepted version first.
- **The Gardener has curls on the crown,** above the wrap, as the side view shows. The turnaround's back view shows cloth there and is wrong on this point.
- **Filmed people are sculpted first:** the Angler, Juniper, the Mothkeeper, the Gardener, Bramble and Mallow. The rest wait for their clips until December 27.

## D-099 · Where Wonder Sleeps adopts the founder's new title-screen direction

**December 23, 2026. Founder decision.** Serena chose and accepted Pilcrow's six branding/title-screen studies (ten pages) and expressly directed Momo to file the new visual direction without judging the design changes against the older plan. D-031's flat clean-serif exploration and toy-chest composition are superseded for the title screen by the stitched appliqué wordmark with paired stars/chart rings and the fine colored-pencil, left curtain/window and tall worn right bookshelf reference corner. Felt dolls sit limply and remain inanimate; the quiet wall reserves room for independent live title and menu. Maintain original PNGs, revised r02 plan/brief records, and exact asset/manifest links. See [current title screen](title-screen.md) and its production caveats. The next prototype must reconcile lettering/contrast, responsive and reduced-motion states, literal labels and toy scale against the accepted masters; these are implementation checks, not requests to redo the art. Name, rights, final vector/layers, prototype, implementation and device acceptance remain separate. No gameplay change or commercial release in this filing.

## D-100 · The Angler joins the game

**December 23, 2026.** Serena, of his pictures: "AMAZING probably the best one we've made yet." She'll play test him next, so he's in the private build and not yet accepted there. She calls him a boy, so our own notes say "he".

- **The bench is turned round.** Her clip and CH-01 have him scoot to his right with his left hand on the seat he's giving up. The game slid him the other way. Now he moves toward the jetty, and the seats he clears are at the end you reach first from the cottage. Your seat, the float and the tackle tin swapped sides with him.
- **Making room takes about four seconds**, two small scoots with planted feet, in place of one glide of 1.3. The hatchling waits until his hand comes away. The slide in `scoot` (`game/src/core/angler.js`) has to stay the same curve as his clip, and a test holds it there.
- **What he does:** watches the float, lifts the rod tip now and then, makes room, and works at the button on snag evenings with the rod across his knee and one line from tip to button to cork. He looks round at you when he speaks. All of it can be chosen in the Test room, under The Angler, and there's a new start beside the dock.
- **Not in yet:** his walk, wave and brim touch, because he never stands up; the line looping onto his wrist; the knee taps; a Look Closer page.
- **What players read is unchanged.** Those lines already call the Angler "they". Serena wondered on December 23 about "they" for every resident. That's hers to decide.
- **Weight:** about 336,000 triangles, against Mrs. Birdsong's 430,000. Checked only in a desktop browser drawing in software, so speed on her phone is unknown.

**Accepted, December 23, 2026.** Serena played with him: "He looks great", "he's perfect, you did well", and he's "clear to put in the actual game when tweak you mentioned is done". The game took a little longer to load and lagged when it opened, then settled. The tweaks:

- **The garden opens first.** It used to wait at the door for the Angler and Mrs. Birdsong, who can't be seen from there. Now he's unpacked once there's a picture on the screen, and she is when you head uphill or first stand still. Each is drawn two pieces a frame as they arrive. In the desktop test browser the first picture came in 2.7 seconds, down from 7.4, and the longest stall after it fell from about 2 seconds to 0.7. Her phone hasn't been measured. If someone is over six seconds late while you're near, the test doll stands in until they come.
- **He looks at you when you speak to him,** including while he's lifting the rod tip, and once he's settled if you spoke while he was shifting along.
- **His Look Closer page.** He stands up on the rug, and a tap gets a touch of the hat brim or a wave. The quoted lines are Volume I's. His hat story and his tune appear only once he's told you.

## D-101 · The Nest, and where the Angler goes

**December 23, 2026. Founder direction.** Serena disliked that Mrs. Birdsong has no home, only chairs and a telescope on a bare hill, and suggested a house called the Nest. She also found the Angler fishing at every hour and all winter "off". She approved these three together: "Yes go ahead and write those three into the plans." Nothing here is built yet.

**1. Mrs. Birdsong gets the Nest.** It's small and round, tucked low behind the chairs so the telescope keeps its sky. The slippers move from the grass to the doorstep. When it rains she reads inside with the window lit, and she's out again by dusk. Some evenings she asks you in. Your character goes through the door and it closes. You stay outside with the glowing window, the kettle and the muffled talk, until they come out with marmalade on their sleeve. The game never shows the room, so the cottage is still its only interior.

The house can't solve Mr. Birdsong. There's never a second shadow in the window, a third voice inside, or a light on while she's out. His slippers stay unlabelled on the step.

**2. The Angler keeps his bench all year, but not the rod.** He isn't seasonal, because he's the first person most players meet and he points them to the frog.

- Spring to autumn, he fishes in the morning and at dusk and packs up after dark, as his own line has always said: "He always starts before I've packed up."
- In winter the rod stays home. He's bundled up on the bench with a tangle of line in his lap, getting it ready for spring, or he's up the hill arguing with Mrs. Birdsong about whether fish like the stars.
- When he's gone, the frog's own croaking can lead a player to it.

**3. Nobody else gets a house.** Bramble's workshop and Mallow's bakery keep their open fronts and still can't be entered. Nettle's gate stays shut. This replaces "No resident has a house" with one exception.

**Before building.** The Nest needs a concept sheet approved by Serena first (D-075), and gets its register number with that sheet. The Angler needs a winter look and a way of working the line in his lap. Still to settle in the build: exact hours, how often she invites you in, and what someone sees if their very first visit is late at night.

## D-102 · They, games from your charts, and people who look back

**December 23, 2026. Founder direction.** Serena approved all three: "Pronouns, playing and whose a resident idea are also approved for plan."

**1. Pronouns.** Every resident is "they", and nobody in the game remarks on it. The Birdsong household keeps theirs: Mrs. Birdsong is "she", Mr. Birdsong and Button are "he". In Serena's words, "they can be the only trio with pronouns but the frog and other wildlife should be 'it'". The hatchling is unchanged: "it" until the player chooses. This covers what players read. Volume II's notes call the Mothkeeper "she", and those notes stand, but her lines in the game will say "they". The Angler's line about the frog, quoted in D-101, becomes "It always starts before I've packed up."

**2. Playing on the rug.** Serena wanted more to do with the hatchlings "when not wanting to do 'task' type work and just play around", close up and tied to synastry. You sit on the rug, the little one picks the game, and the pick comes from a real contact between the two charts. There's no score, and it ends when somebody falls asleep. [The section](game-design.md#reasons-to-show-off) has the first four games and what's still open. It replaces the exploratory note "whose idea of fun?".

**3. People look back.** Serena saw that Button could be mistaken for wildlife "if no one thinks to tap him", and asked for a soft hint, "like an arrow but less noisy". Wildlife ignores you. A resident stops and looks at you, and the first time their name appears beneath them in gold running stitch and fades. Every resident also gets [a Look Closer page](game-design.md#the-spotlight-stage) like Button's.

**Order.** The frog's wording changes now. Looking back comes with each resident's own body and page, with Button, the Angler and Mrs. Birdsong first. The rug comes after rollout step 04C. The rug and the looking back aren't built yet.

## D-103 · Mrs. Birdsong and the player made again, and the little one goes in too

**December 23, 2026. Founder direction.** Serena asked for Mrs. Birdsong to be rebuilt the way the Angler was, wondered whether the player should be too, and approved what was recommended: "everything we mentioned that you recommended is approved." This records the parts that weren't written down yet. None of it is built.

**1. Mrs. Birdsong gets a new body.** Her surface was settled first and everything else was added to a body that hadn't been made for it. The Angler got his own body, then bones, then movements, and felt last. She's made again in that order with [the resident skill](../asset-foundry/make-a-resident/SKILL.md), as its first real test.

- She keeps the skin and face Serena loves (D-089, D-091).
- The one in the game stays until Serena has seen both side by side.
- The new one weighs no more than the Angler, about 336,000 triangles. The present one is about 430,000.
- Her hair and hats are made for the new body. This takes in the later pass planned in D-093.

**Built and accepted the same day.** Serena: "you can work through Mrs. Birdsong without stopping to ask," and then, after pictures of both side by side: "Yes the new Birdsong can replace the one in game." She's in every garden now, and the test room no longer offers a choice. In the game, on her phone, the same day: "She looks great." The first body's files stay in the repository and don't ship.

- **Weight:** 301,957 triangles, and 333,029 with the summer hat, her heaviest. The Angler is 335,877 and the first Mrs. Birdsong 429,544.
- **Movements of her own:** she sits down, knits with two needles, turns a page, puts her eye to the telescope with a hand on its brass knob, straightens her hat when she has nothing to do, and waves. She keeps all nine faces and six gestures.
- **Changed around her:** her walk is slower (.42 a second, where the first has .75) so her boots don't slide, the seat of her chair starts further back, and the telescope has a brass knob on a soft cable. The stand-in in the single-page build keeps the old walk and chair.
- **Hair and hats:** her hair is her sculpt's own, and no strand moved in the felting. All four hats were made for it.
- **Cost:** 40 Meshy credits. 165 are left.
- **Not known:** speed and memory on a phone, and Safari. She's only been seen in a desktop browser drawing in software.

Which movement plays when, and where her things are: `game/src/core/birdsong.js`. How her hands were set: `experiments/resident-rigs/birdsong_moves.py`. A test holds the two to the same numbers.

**2. The player keeps the test doll's shape and gets everything on top of it made again.** This comes after Mrs. Birdsong.

- The residents' felt and yarn, in place of the old materials.
- The residents' soft light. The player went nearly black at sunset beside the Angler.
- Finger bones, so hands can close around things.
- A limit on weight well under the Angler's, set before starting, because the player is always on screen. Today's doll is about 102,000 triangles.
- First, a look under the clothes. If the body was trimmed away beneath the sweater, that part goes back before outfits can change.

**3. The little one goes into the Nest with you.** You come out with marmalade on your sleeve, and they come out with it on their whole face. This settles one of the questions D-101 left open.

**4. The order.** The resident skill, then Mrs. Birdsong's sculpt, then the Gardener, Bramble and the rest. Clover, Peregrine, Fern, Nettle, the Cartographer and Wisp wait for their clips before they're sculpted, as D-098 says. Anyone still without clips on December 27, the last safe day before Meshy ends, is sculpted from their sheet then. Serena says when someone's clips are ready, and that person moves up. (The first version of this entry said the six could be sculpted sooner. That was Claude's mistake, and Serena corrected it the same day.)

## D-104 · Look Closer without the buttons

**December 23, 2026. Founder direction, for the plan. Not built.** Serena, on the Face, Full and Back buttons: "it's too technical and a bit much when the real game is finally official. Those are meant for us as we build."

**Decided**

- The finished game has no view buttons in Look Closer. The private build keeps them while we work.
- You turn someone yourself, as in The Sims' Create a Sim.
- Tapping gets an answer. A resident waves or does something of their own. The little ones and Button keep what they do now.

Dragging to turn, pinching closer and tapping already work, so this mostly takes something away.

**Suggested by Claude, not decided.** Serena said the idea may need improving.

- **Nobody has to be told it turns.** When the page opens, the person comes round the last little way to face you, and that shows it.
- **Their back is part of it.** Tap someone who's facing away and they look over their shoulder at you before they wave.
- **A double tap comes in close, and another goes back,** for anyone holding the phone in one hand.
- **The views stay for people who can't drag.** Arrow keys turn and zoom, and a screen reader still offers front, back and close up, with nothing drawn on the page.

## D-105 · What the Nest looks like, and your yarn in its roof

**December 23, 2026. Founder direction. The art is approved, and the house isn't built yet.** Serena wanted Mrs. Birdsong's house "cute cozy and birds nest themed without being ridiculous". She was offered the design below, with the yarn strand as an extra, and answered: "Yes write the plan, and keep the yarn strand". The [concept plan](../concept-art/engine/plans/ARC-018-exterior-r01.md) has the details. The Nest is now ARC-018.

**1. Nothing on the house is shaped like a bird.** It looks like something a bird could have built: sunk into the hill, woven willow round the bottom, cream felt walls with the faintest speckles, and a brown roof wound like one of her buns. The door is robin's-egg blue. One round window is on the left, and Button has a small hole and a peg under the eave.

**2. Your yarn goes in her roof.** Whenever she finishes a scarf or a tiny hat for your little one, the leftover strand turns up in the thatch, in the same two colours as the yarn. Strands are never taken out. Nobody announces it.

**3. You can tell from the path whether she's in.** Her brown boots stand on the step when she's home, beside the slippers, which never move. The kettle's smoke and the lit window go with the boots.

**Added in writing the plan, to keep D-101's rules.** A heavy wool curtain hangs just inside the door, so the room can't be seen when it opens. While you're inside, the window glows with no shadow on it at all.

**Still to settle in the build.** Where exactly it stands, how many strands the roof can hold, and D-101's open questions. The strands need choosing in the Test room (D-073).

**The art, approved the same day.** Serena on the [three pages](../concept-art/places/ARC-018-exterior-r01.png): "Those are freaking fantastic the face that you thought up to make the roof look like a nested version of Mrs. Birdsongs hair is WILD. Definitely approved push it to main". The roof wound like her hair is the heart of the house, so the model has to keep it. Where the art and the plan differ, the art leads, and the plan's review record lists where.

## D-106 · Looking around from the bench

**December 23, 2026. Founder direction, for the plan. Not built, and not to be started until Serena says so.** Serena, after sitting with the Angler on her phone: "When you select to sit with him the camera fixes behind them. There's no way to turn it to face them either." Moving the thumbstick makes the player get up and walk off.

**What's happening.** The game ignores turning and zooming the view while the player is sitting, and the stick always means "walk" (`turnCamera`, `zoom` and the sitting check in `game/src/core/game.js`).

**Decided**

- While you're sitting, you can turn the view, including all the way round to face the two of you.
- **Dragging turns the view and pinching comes closer,** the same as when you're standing. The view still opens behind you, looking at the water, because that's what you sat down for.
- **The stick turns the view too, while you're sitting.** Only the "Stand up" button gets you up, so nobody leaves the bench by accident.
- **The bench, the reeds and the rod stay out of the way** of the two faces, and the view never dips into the pond.
- **It works the same for every seat** that comes later, starting with the Nest.

The last four were Claude's suggestions. Serena, the same day: "Those suggestions are all approved for the plan."

**Where it goes.** With [the camera keeps hold of someone](game-design.md#the-camera-keeps-hold-of-someone), step 04V.

## D-107 · The felt frog takes over the lily

**December 23, 2026. Founder direction. In the game.** Serena, after trying it on its test page: "It moves smoothly put it in the game." It was also her experiment in Gemini leading and Claude following: Gemini wrote the brief and gave the notes for the second round, Claude built it, and Serena decided.

- **It replaces the simple frog** on the same lily, 7 cm forward so its hind feet clear the petals. The simple one stands in only if the new file can't be had, and in the single-page build. The "Look at the frog" camera is unchanged.
- **It holds still while you look.** Close up it only breathes and croaks. From further off it sometimes hops off its lily and back. Asked for in the middle of that, it comes home first, and then you lean in. This was Serena's rule.
- **Suggested by Claude:** it doesn't croak in mid-air, it doesn't wander off while the little one is chatting with it, and with reduced motion it stays put.
- **The Test room** has "The pond frog": sitting still, croaking or hopping, in any light.

Its movement is in `game/src/core/felt-frog.js`, its felt in `game/src/render/felt-frog.js`, and when it hops in `hopAbout` in `game/src/core/game.js`. How it was made, and how it differs from WLD-005: [experiments/felt-frog](../experiments/felt-frog/README.md).

**Accepted in the garden, December 24, 2026:** “already seen in game and approved this”.

## D-108 · The small speech card

**December 24, 2026. Accepted by Serena the same day,** after trying it: "I tested out and love it. Feels like a relief to organize it so it's no longer cluttered." She asked for it before the Nest: "Let's do the speech card first". It's the card planned in D-089, built to [Talking, with their face still in view](game-design.md#talking-with-their-face-still-in-view).

- **Two lines at a time,** split at the end of a sentence where possible. A tap anywhere turns the page. The questions come after, in the same place, with a small "Just visiting" by the name.
- **It stays until you tap.** The old card left by itself after a few seconds. With the walking controls away, it has to be you who ends it.
- **The camera looks over your shoulder at whoever is talking,** from wherever you stand, and settles once. This replaces Mrs. Birdsong's own view from D-084. The Angler has it too, on the bench as well.
- **Faces turn with the pages.** `beats` in `game/src/core/content.js` gives each sentence its own. The Angler looks away for "For the rest I have to look at my shoes."
- **Everything else waits:** narration, hints, doorstep notes, dusk at the telescope, and Mrs. Birdsong calling you over once you've walked off.
- **Two passing remarks are stitched labels** beside the speaker: her "Oh, that came out nicely." and the Angler's "Other sleeve now." Out of the picture, they're read as narration.
- **Text size** follows the phone's own setting, up to 1.6 times. Bigger words make more pages. If the questions don't fit, "Ask something else" brings the rest.
- **The Test room** has "What Mrs. Birdsong says" and "Size of the words when someone talks".

Button keeps his one small question, without a card, because he doesn't speak. The telescope's own card is unchanged. Checked at 320, 375 and 390 wide and on a phone's side, in a desktop browser drawing in software, then tried by Serena.

## D-109 · One build plan in nine phases

**December 24, 2026. Founder direction.** Serena: "make sure our blueprint and planning docs are all organized and up to date. Anything completed marked as such and anything partially updated", and "everything is organized by phases to help us move more easily into building including a rule if new things are added to place it in whatever phase it would fit into the best."

- **[The build plan](build-plan.md) is the one place for order and status.** The game design says what the game is. The [visual rollout](visual-rollout.md), which only ever covered how things look, stays as a record of its steps.
- **Nine phases:** the first evenings (finished), the first friends (now), the home, the living planet, growing wings, the neighbours, letters and company, the front door, and afterwards. The order is Claude's, by what each part needs to exist first. Serena can move anything.
- **Her rule:** anything new goes in whichever phase it fits best, in the same change that writes it down. A test fails if a part of the game design has no row.
- **Done means she accepted it.** In the game but not yet seen by her is "To try". Some of it built is "Partly built", and the row says what's missing.
- **The map** is the first step of Phase 6, when there are more places to find. It had no step before.

## D-110 · One yes is enough

**December 24, 2026. Founder direction.** The Studio kept calling approved sheets "drafts" until each panel was ticked by hand. Serena: "Well I have 0 capacity to go through hundreds of sheets to mark them as approved even tho they all are." Then: "Yes teach the Studio to take my recorded approval".

- **When she approves a finished sheet, its panels are approved in the Studio too.** Nobody asks her to tick them.
- **It covers the exact pictures she saw.** `concept-art/studio/approvals.json` lists them, panel by panel. Earlier tries of the same sheet stay drafts, and so does any picture changed afterwards. Claude's choice: most of the shared projects are early tries, and trusting the sheet's name alone would have approved those too.
- **Her own mark on a panel still comes first,** so she can send one back at any time.
- **Agents still can't approve anything.** The [recording tool](../concept-art/studio/tools/record-approval.mjs) refuses unless the plan already holds her dated approval and names that project. A test fails if an approved sheet is filed without it.
- **It says nothing about building.** Sizes, moving parts and how a thing runs in the game are still checked separately.

## D-111 · The look-dev room's textures are approved

**December 24, 2026. Founder approval.** Serena, on her phone in the [look-dev room](../experiments/lookdev-room/README.md), first: "woah everything looks so much better!" Then, after looking closely: "Genuinely after looking everything over I think these textures are all good," and "I would approve all these."

- **What's approved:** the look of the cloths and surfaces in the room as she saw them, with the doll's even skin and sewn face, the stump, the moss, the grass and the book. For anything made with them, that look is the one to reach (D-075).
- **Yarn for hair.** Of the yarn balls in the basket (`MAT_YARN_BRAID`): "that could make wonderfully for the yarn hair of the residents and playable doll hairstyles and whatever else calls for yarn." It's the yarn to use for the player's hairstyles and for residents still to be made. The twist is sized to the strand, and no strand is reshaped. Mrs. Birdsong and the Angler are accepted as they are and don't change.
- **The land helps her judge everything else.** "I like the grass too because it makes everything look more higher quality makes it easier to assess other things. In previous builds because we haven't done the landscape pass for trees and grass and stuff it makes it difficult to tell what's good quality and what isn't". Until a place has its ground and grass, show her new things in the room or somewhere like it, not on bare ground.
- **What it doesn't cover:** nothing from the room is in the game yet. Speed, warmth and memory on her phone haven't been measured. The doll is still the stand-in (D-012), and its trousers poke through the sweater's hem at the hip, which is in the model. That's to be put right when the player is remade.

## D-112 · The ground, grass and moss go in the garden

**December 24, 2026. Founder direction.** Serena: "Yes put the ground, grass and moss in the garden." The look is the one she approved in the look-dev room ([D-111](#d-111--the-look-dev-rooms-textures-are-approved)). After playing with it on her phone the same day: "It looks great." And of what comes next: "yes I'd say trees and bushes next."

- **What's in:** mossy felt ground, about 15,000 tufts of grass, a few daisies, and moss at the feet of the trees, among the pond's stones and along the cottage wall. Spring and autumn change its colour. In winter it snows over and the grass stands through as straw. It all grows in the same places all year.
- **Room for people:** nothing grows on the path, in the water or where someone sits. Grass gets shorter toward the path so little ones stay in sight.
- **Evening light:** the approved olive went rust under a red sun and mud under a blue moon, so it leans green at dusk and at night. By day it's the room's colour.
- **Not in:** the trees, bushes, ball flowers, dock, hill and orchard furniture are still the old smooth shapes. The approved stump isn't placed.
- **On the phone:** only the patches in view are drawn, thinner further off. Standing and turning that came to 50,000 to 88,000 triangles. Speed on her phone hasn't been measured. She noticed a longer wait at the opening, and didn't mention any stutter while walking. If walking stutters, lower `tufts` in `plantMeadow` first.

## D-113 · Meshy carries on with Premium

**December 24, 2026. Founder direction.** Serena upgraded to Meshy Premium: "we now have roughly 2,935 credits and I think don't have to worry about the 28th anymore so if you wanted meshes to use on those trees you just made or anything you can."

- **The December 28 deadline in D-098 is gone,** and so is December 27 as the last safe day.
- **Meshy may be used without asking,** for the trees or anything else, from the credits the plan gives. Tell her what was spent. Buying extra credits or changing the plan still needs her OK.
- **Nobody is sculpted early any more.** D-098 and D-103 had people without clips sculpted on December 27 only because Meshy was ending. People are filmed first, and she says when someone's turn comes.
- Of the 2,935, a coding session can spend 2,165. The other 770 are agent credits, which only work in Meshy's own Agent. The plan, prices and what it can do are in [Meshy](../research/meshy.md).

## D-114 · Trees and bushes loved, and winter gets dressed

**December 24, 2026. Founder direction, with a recommendation waiting for her.** Serena, on the first trees and bushes in the look-dev room: "You really outdid yourself with the trees and bushes they are lovely." She asked for the improvements offered with them: hanging lanterns, the Whispering Tree's stone and mushrooms, and more carved trunks.

- **Kept as she saw them:** every leaf and blossom. Only wood, lights and winter changed.
- **Meshy:** nine models, 210 credits (six trunks at 20, three props at 30). 1,955 were left. Records are beside each model in `assets/trees`, `assets/lantern`, `assets/stone` and `assets/mushrooms`.
- **Her worry about winter:** with every tree bare, "I worry if it'll make winter in the game 'ugly'."
- **Recommended:** keep the six trees bare, as their sheets have them, and dress them in wool snow, icicles and lantern light. Bushes keep some leaves and red berries. That much is built in the room. Then add **one** evergreen, not several winter trees. The [visual spec](visual-spec.md) already asks for evergreens in winter, and COL-026 paints dark spruces behind the cottage. It needs its own approved sheet first.
- **Not decided:** the evergreen, and when any of this goes in the garden. (Both are taken further in D-115.)

## D-115 · The dressed trees accepted, and one evergreen planned

**December 24, 2026. Founder direction.** Serena went through every tree and bush with the carved trunks, lights and winter snow: "they all still look lovely in all seasons and the bushes! Yes write the concept plan for the evergreen."

- **Accepted in the look-dev room:** the six trees and three bushes, in all four seasons. She hasn't yet said to put them in the garden.
- **One evergreen, T07,** with a [saved plan](../concept-art/engine/plans/T07-species-turnaround-r01.md). It's a plump felt spruce whose tips are little mittens, with a flopped top like a nightcap and a dry hollow at the foot. It's the only evergreen species, so the other trees' bare winters stay special.
- **Working name:** Mitten Spruce, chosen by Claude. She can change it. The number stays.
- **COL-001 and COL-026 stay as accepted,** with six trees. T07 isn't added to them.
- **Next:** its sheet is drawn from the plan and shown to her. Nothing is modelled, spent or put in the game by this.

## D-116 · The trees and bushes go in the garden

**December 24, 2026. Founder direction.** "Yes put the trees and bushes in the garden." She has now: see D-117.

- **What went in:** the six trees and three bushes accepted in D-115, in all four seasons, grown by the look-dev room's own recipe, so the garden can't drift from what she saw. They took the places of the 37 plain trees and 46 plain bushes. Nothing else moved.
- **Who stands where:** four Orchard Apples in the orchard, the Lantern Willow at the pond, Cloudblossoms where the pink trees were, Woodland and Whispering trees where the round green ones were, Moonleaf and Woodland where the pointed ones were.
- **Size:** each is as tall as its spot allows, from 2.35 to 4.4 metres. The ones by the path are young and the old ones are deep in the wood. That's a little under the sheets' proportions in places, because this world is small and a crown over the path would keep stepping aside.
- **Lanterns** hang in the willow and a few trees near the path, never two close together, and follow the garden's "Lantern strings" switch (D-022). They glow but don't light the ground, as they did in the room, to spare the phone.
- **Lighter copies:** each kind is made at four weights, from beside you to the whole planet seen from above. The leaf edges are a little plainer than the room's, even close by.
- **No tree shadows on the ground,** as before. The room has them. (They came in with D-117.)
- **Not in yet:** the evergreen (T07), which has no sheet.

## D-117 · The garden's trees accepted, with shade under them

**December 24, 2026. Founder direction,** after playing on her phone. "The game actually loaded super fast, probably faster than it has in awhile. And the trees are good, one tree looks off so I took a pic." And: "I'd bring in the shadows."

- **The odd tree** was a Whispering Tree. It had two faults. Its lighter copy had melted its roots together, and it stood on its own flat saucer of moss, which stuck out over the curve of the planet. Every trunk now keeps more of its shape at a distance, and every tree's foot is bent to the ground it stands on. The moss saucer is underground, and the garden's grass grows between the roots.
- **Snow and leaves a few steps off** had gone square, for the same reason. They're rounder.
- **Trees and bushes shade the ground,** the grass, each other and the scenery, in every season, by day and by moonlight.
- **The shade doesn't fall on people or little ones.** Their light was approved as it is, and leaf shade over a face and hair came out nearly black. So the land has a sun of its own, the same as theirs but with the trees' shade in it.
- **All shade on the ground is softer than before,** the dolls' own included: about three fifths as dark. Full strength turned the wood gloomy.
- **Not measured:** speed on her phone. She spoke of loading, not of walking.

## D-118 · The garden music tells the iPhone it's music

**December 24, 2026.** Serena played with D-117's trees and shade: "it looks good". A small lag, "nothing bothersome". But: "Music still hasn't returned back in game and idk if it's my phone or a game issue to fix."

- **What was found:** the game was playing. An iPhone mutes a page's own sound whenever its ring switch is on silent, and most of the garden music was pitched too low and too soft for a phone's speaker. Which of the two she met isn't known yet.
- **The switch:** while Music is on in the Garden menu, the game now says it's playing music, and the ring switch leaves it alone. It will also pause whatever song or podcast the phone was playing. With Music off, both go back to how they were.
- **The level:** in a desktop browser, the part of the garden music a small speaker can carry is about nine decibels louder, and now level with the lullaby. The notes are the same, with a soft octave added above the long chords.
- **Confirmed on her iPhone, December 24, 2026:** "yes music was back and also some sounds I hadn't noticed were in the game before." The ring switch mutes the small sounds the same way as the music. So it was probably the switch, though she didn't say how hers was set.
- **The apple stand in winter** looks "a little off" to her beside bare trees. She wants to come back to it, so it's an idea in the build plan (4.14), and nothing has changed.

## D-119 · The Mitten Spruce, made for the look-dev room

**December 24, 2026.** Serena: "Mitten tree is drawn and in Art Studio now as well." D-115 says the next step is the look-dev room, so it's there, in all four seasons. **She hasn't seen it yet.** It isn't in the garden, and won't be until she has.

- **The drawing leads, not the plan.** The [accepted sheet](../concept-art/environment/T07-species-turnaround-r01.png) has a rounded top, a full skirt all round and no lantern. So the plan's flopped nightcap, hollow and lantern bough aren't made.
- **From the sheet:** four rings of eight stuffed pads, needle fur, cream stitching, lime tips in spring, russet tips in autumn, and pearl snow on every pad and on the roots in winter.
- **Left off:** the little thumbs. The pad close-ups have them and the whole-tree views don't.
- **A few cones** hang on cord hooks in summer, autumn and winter, from the sheet's hook drawing.
- **The trunk** is a Meshy sculpt, 20 credits. Only its foot shows on the sheet, so the rest is drawn up out of sight.
- **Evidence:** [the sheet above, the room below](../assets/trees/evidence/mitten-spruce-r01.jpg).

## D-120 · The nightcap, the hollow and the lantern bough

**December 24, 2026.** D-119 followed Muse's drawing, which left out three things from the plan. Serena: "A floppy nightcap, hollow and lantern bough makes it sound so much more fun tho", and she chose Muse for the drawing "because it's most consistent". Her latest word comes before the art (D-075), so there's now a second tree beside the first in the look-dev room, called **Mitten Spruce, nightcap**. **She hasn't seen it yet, and neither tree is in the garden.**

- **The nightcap:** the top tapers and flops over to the left as you face it, with a seam along it.
- **The hollow:** the plan put it behind the lowest boughs, but the drawn tree stands clear of the ground. So it's a dry, round-topped hollow in the foot of the trunk, and two of the lowest pads part above it. It's a look for now. Whether a hatchling ever curls up in there is still open.
- **The lantern bough:** one bare bough on the right with PRP-008's brass star lantern, ending in a single upturned mitten, thumb and all. The lantern goes out with the **Lanterns** button (D-022).
- **Everything else is the drawn tree:** its pads, fur, stitching, seasons and trunk.
- **Recommended:** this is the one for the garden. The Muse sheet stays the reference for its shape and cloth.
- **Evidence:** [the drawn tree above, the nightcap below](../assets/trees/evidence/mitten-spruce-nightcap-r01.jpg).

## D-121 · The Mitten Spruce goes in the garden, and somebody naps in it

**December 24, 2026.** Serena saw both trees in the look-dev room: "They both look great". Of the nightcap: it "has so much character it looks like if you try to shake it it might actually freaking speak and say stop it that tickles", and "I vote that one in game and with your idea that a little one can go inside." She wondered whether to keep both "as two different versions of the same species or if it's too much with all the trees we have already", and asked for "tree lore for it like the others". She has since seen it on her iPhone, in winter, with an axolotl asleep in the hollow: **"Looks good."** It lagged at first with over 200 tabs open. With them cleared, "it seems to go smoothly now".

- **Both, as one species, old and young.** There's a single old one with the nightcap, on the last stretch of path from the orchard to the cottage. It's somebody you know, so there's only ever one. The tree as drawn is the young one, smaller, and there are three: near the cottage, by the pond and below the hill. All four take the places of trees already there, so the garden still has 37 and nothing else moved.
- **The hollow.** Stop in front of it and in a couple of seconds the little one trots in, turns round, turns round again and lies down facing you. Before long it's asleep. It wakes and catches you up when you walk on. Somebody who's grown only fits halfway, and an axolotl keeps its frills outside. Its diary has a line about it.
- **The tree stays put** while you and the camera are both in front of it. Anywhere else it steps aside like the rest (D-017).
- **The lore** is `mittenSpruce` in `HERBAL.plants`. It belongs to the Moon, a house invention. Like every Herbal page, it waits in `content.js` until that part of the Field Journal is built.
- **Lighter for the phone:** fewer, wider needles, checked beside the room at the same angle. A summer evening weighs what it did. A winter one is about 15% heavier than before, and still lighter than summer. That's counted, not measured on a phone.
- **Mended after her pictures:** a pinecone hung in mid-air. The bake bends a tree's foot to the planet's curve, and it was bending the lowest boughs' needles, stitches, snow and cones as well, but not the cloth and cords that hold them. Now only what's on the ground follows it.
- **To see it:** Test room, Start, "By the old Mitten Spruce".
- **Evidence:** [the garden's own tree in four seasons, and four sleepers](../assets/trees/evidence/mitten-spruce-garden-r01.jpg).

## D-122 · Company for the planet, carrying, and staying home

**December 24, 2026. Founder direction.** Serena: zoomed out, the planet "looks lonely and so isolated". She asked for a cosy, handmade version of it seen from far away, with neighbours, faces, an astronaut and different music, and for hatchlings you can carry and leave at home. Claude built on those ideas and she answered: "I love all of your ideas and approve of them!" She also asked for mock-ups. The planet from far away went into the private game on December 25, 2026. Carrying and staying home aren't built.

- **What it is** is in the game design: [the planet from far away](game-design.md#the-planet-from-far-away), [carrying them](game-design.md#carrying-them) and [at home without you](game-design.md#at-home-without-you).
- **Where it goes:** 4.16, 2.16 and 3.12 in the [build plan](build-plan.md).
- **Changed by this:** the Little Universe view was the live planet itself. Now it's a handmade version of it. The garden music also changes out there, which is the one exception to D-032's "keep it continuous".
- **Overlay only.** Serena, December 25, 2026: "the planet view was meant to be an overlay so the real sky and stuff shouldn't have reflected on the real planet". The playing view and the faraway view don't connect, which keeps the sky the same while you play and saves building anything twice. Nothing from the look-dev sky goes into the garden's own sky or onto the real planet.
- **Into the game.** Serena, December 25, 2026: "I also checked all the other planets there and approve. Honestly can we skip dev and just put it all in the game already? Including the little planet etc?" So the rest of the sky is approved, and the little planet went in without a round of its own. [Four of its nights](../assets/sky/evidence/faraway-four-nights.jpg).
  - **How it's kept apart:** it has its own camera, light and layer, and the evening waits underneath. The garden looks the same before and after. `game/src/core/faraway.js` says who's out, `render/faraway.js` draws them and `app/faraway.js` parts the clouds.
  - **Lighter copies** of the approved shapes are in `assets/sky/garden/`, about 605,000 triangles on an ordinary night. `game/tools/bake-faraway.mjs` and `bake-faraway-sky.cjs` make them from the look-dev room's own shapes, and both read the same cloths. After a change, run the first one again with `list`.
  - **Decided for her:** about one night in six everybody's asleep. The Starpost comes by on about one night in three, and the comet on one in seven. The nearest planet changes every night, so all eight have had a turn in eight nights.
- **Accepted, with one change.** Serena played it on her iPhone the same day: "Looks good! And it seems to run smooth, a slight lag when opening." The change: "It should be more like a moving image you can appreciate not something you can interact with." So turning and pinching are gone, and everybody still moves by themselves. The scene is now put together only once the cloud has closed, which should ease the lag.
  - **The camera button** takes the view without its buttons and holds it up to look at. *Save or share* opens the phone's own share sheet.
  - **The faraway music** now has the Moon's station playing the garden's lullaby through a tiny speaker, and a planet snoring. Both are built in code: one is a tune, and no microphone could catch the other (D-057). Crickets are real, so they wait for a real recording.
  - **Checked on her iPhone,** December 25, 2026: "the camera and music and stuff all works great!"
  - **Dropped:** the close-up of Mrs. Birdsong looking back from her telescope. "Skip the Mrs. Birdsong thing I don't feel it's needed."
- **Faces** go on the planets, the Moon and the pair's two stars. The rest of the stars stay plain, so the sky doesn't stare.
- **The mock-ups** ([page](../experiments/little-universe/README.md)) sit in Serena's own screenshots. She saw them the same day: "I definitely see your vision in the mock ups and agree about the sky!" **The one change:** the combed wool is a shade quieter behind the house. It's made when the view is built, and the mock-ups stay as they are, at her word. They're still pictures drawn in Blender, not the game, so nothing is known about speed on a phone.

## D-123 · The Correspondence Book calls and finds people

**December 24, 2026. Founder direction.** Serena asked for "a kind of phone book" of the residents: a portrait and name, a tap for Look Closer, a way to call them, and a button that moves the camera to where they are, "similar to Sims 3", without moving the player. When someone's away, a call gets a voicemail, a letter gets some kind of away notice, and the button is greyed out. She thought something like it was planned already, and asked for it to be refined and improved.

- **It was, in part.** Starpost's Correspondence Book (D-030, PRP-024) already had portraits, names and a hint of what each resident is doing. So this is the same book, not a second one.
- **What it is** is in [the game design](game-design.md#the-correspondence-book). Portraits, calling, finding, Look Closer and the away notices are Serena's. Claude suggested the tin cups and yarn, the empty portraits, the form of the away slip and calling home, and she answered the same day: "I approve your recommendations".
- **Changed by this:** Starpost said "no phone calls". Now residents can be called, on tin cups and yarn. There are still no cellphones in the world, and still no calls between real people.
- **Unchanged:** no timetable, no return dates, no friendship score, and nothing that matters waits on a call.
- **Where it goes:** 6.8 in the [build plan](build-plan.md). It doesn't need the post, so it can come before the letters in 7.1.
- **Art:** the approved book has no calling, finding or empty portraits, and its four animals are placeholders. Those parts need drawing.

## D-124 · The Nest accepted, and its props sculpted

**December 24, 2026. Founder decision.** Serena, on the outside of the Nest in the look-dev room: "It's freaking fantastic it literally looks damn near like the concept sheet itself!" The roof "has the exact feel it's supposed to and looks like her hair and everything else is brilliant!" She called it a success.

- **Accepted:** the house, its seasons, its moments and its roof, in the look-dev room. It isn't in the garden yet, and its speed hasn't been measured on a phone.
- **She asked for:** smaller slippers ("a bit large"), and Meshy for them and the other stand-ins.
- **Done the same day:** the slippers, boots, armchairs and telescope, sculpted from her own paintings for 100 credits. How they were made is in [the room's notes](../experiments/lookdev-room/README.md#the-nest). They wait for her eye.

## D-125 · One cloth, one light, and a lighter Nest

**December 24, 2026. Crosswalk task qjztfp, step 1 of 2.** The task records that Serena looked over the finished look-dev build, sculpted props included, on her iPhone and gave the green light. So the Nest and its props are approved to go into the game.

- **One copy.** The cloths, their shader, the storybook light and the packed Nest live in `game/src/look/`, and the look-dev room reads them from there. The lawn and the trees take their numbers from the same files and keep only what's theirs, such as the lawn's paler fuzz. `game/test/look.test.js` fails if a second copy turns up.
- **The garden looks the same.** Every piece of shader the lawn, the trees and the room hand to the engine was compared before and after, and all of it was identical.
- **The maps.** All 40 (43 since D-134) ship with the game from `assets/textures/pbr/`, each checked against its recorded checksum. A phone fetches only the ones a cloth asks for. So far that's one, for the ground.
- **The Nest is about a third of its old weight,** and a seventh of it far off. The numbers are in [the room's notes](../experiments/lookdev-room/README.md#the-nest). They're counts, not timings: nobody has measured its speed on a real phone.
- **Publishing.** The room now touches `game/`, so `deploy.yml` skips the `lookdev-pbr` branch. The private game changes only when something reaches `main`.
- **Next, step 2 (task m1b0qb):** the house, the doll and the light go into the garden for Serena to try. The planet is round and 7 m to its middle, and the house is 4.6 m across, so its foot has to be bent to the ground, as the trees' feet are ([D-117](#d-117--the-gardens-trees-accepted-with-shade-under-them)).

## D-126 · The Nest and the dressed doll go in the garden

**December 24, 2026. Crosswalk task m1b0qb, step 2 of 2.** They wait for Serena to try them on her iPhone and iPad. Until she has, neither is accepted in the game.

- **The doll** wears the look-dev room's cloth: skin without blotches, thread eyes, brows and smile, a knitted sweater with clean bands, and denim. All eight skin tones are in the Test room. Deep is the one it starts with, as it always has been. The bones and movements are the old ones. The garden's light turned the paler tones yellow, so their dye is a little rosier here than in the room.
- **The Nest** stands on the stargazing hill behind her chairs, 5.6 m from the telescope, with its door toward them. The hill rises round its sides and back to meet the wall, so nothing had to float or be cut. Trees and bushes in its way moved, and nothing tall grows between her chairs and her door. The planet is so small that anyone on the doorstep leaned well back from the door, so people straighten up as they come near it. [Pictures from the garden](look-check/2026-12-24-nest-in-the-garden.jpg).
- **The armchairs** from [D-124](#d-124--the-nest-accepted-and-its-props-sculpted) replace the plain ones on the hill, fitted to Mrs. Birdsong and to Button's perch. Her basket moved over to make room for the arm.
- **Four moments, one rule.** While she's out, the window is dark, the chimney doesn't smoke, and her boots are gone. She's out every ordinary evening for now. Reading in the rain or snow waits for the weather (4.5), so the Test room is where to see it, with the evening she asks you in and the opening door. While she's in, she isn't on the hill as well.
- **The strands** are saved with the garden, one at a time, up to thirteen, and never taken away. Nothing gives one until the sweaters (3.6). The Test room can show any number.
- **The little ones walk round it.** The way home used to run through the house, so a sleepy one could get stuck behind it.
- **Not in yet:** going inside, and the title screen's bookshelf, which hasn't been built. The two stand-in dolls keep their plain paint.
- **Not measured:** its speed on a real phone. It draws fewer triangles as you walk away, and none when it's behind the planet.

**December 25: the doll's body was missing on Serena's iPhone.** Only her hair showed. Preparing the doll for the cloths added points to the body, sweater and trousers, but not to the lists that say how each point moves for a blink, a smile or a seat. Safari won't draw a piece whose lists run short. The browser used for checking does, so it wasn't caught. The lists are complete in the doll's file, and `game/test/nest.test.js` now counts them.

**December 25: the sculpted telescope, and the doll's trousers.** Her telescope on the hill is the one sculpted from her sheet. Its tube is a piece of its own and tips on the fork as she turns the knob, and the knob's cable comes from the mount. The garden gives brass nothing to mirror, so the gold comes from the painting. The trousers no longer poke through the sweater: the waist was wider than the sweater over it, so it's taken in where it can't be seen, with the body and legs inside (`h-doll-dressed-r04.glb`). Serena hasn't seen either yet.

## D-127 · A bigger planet, with walks worth taking

**December 25, 2026.** Serena said it felt off for everything to be a few steps away: "Part of the cozy should be enjoying walking to a destination." She asked for the change to go straight into the game, with no Test room choice.

- **The planet is half again as wide:** 10.5 m from its middle to the ground, where it was 7. That's 2.25 times the ground. Everyone moves at the same brisk pace, so it's the places that are further apart, not the walking that's slower. Cottage to dock is 7 seconds, dock to hill 11, hill to orchard 11, orchard to cottage 8.
- **The paths bend.** Each leaves a place straight, then wanders, so what's ahead comes into view a little at a time. The two long ones wander one way and then the other.
- **The planting grew with the ground:** 71 trees, 104 bushes, more flowers by the path, and grass as thick as before. The old Mitten Spruce still stands by the last stretch home, with its clearing.
- **There's room** for the places still to come.
- **What the phone draws:** about the same as before on three of the four walks and a little more on the way to the dock. The view of the whole planet draws about 40% more. [Pictures from the walks](look-check/2026-12-25-bigger-planet.jpg).
- **The little one:** the way home round the Nest is worked out from anywhere on the planet. It no longer sets off for the hill while you're walking over to sit down, and one who loves the jetty goes there when you stand at its end.
- **Not measured:** its speed on a real phone.

## D-128 · Rain and snow

**December 25, 2026.** The first half of the weather (build plan 4.5).

- **About one day in four is wet,** the same day for everybody. In winter it snows. A new garden's first few visits are always dry.
- **It falls everywhere on the planet.** It's already coming down when you arrive, under a grey light, and it clears at dusk.
- **Mrs. Birdsong reads in the Nest** while it falls, with her window lit and her boots on the step, and walks out to her chair when it stops ([D-101](#d-101--the-nest-and-where-the-angler-goes)). [Pictures](look-check/2026-12-25-rain-and-snow.jpg).
- **In the Test room,** The garden has Weather: whatever the day brings, dry, or rain and snow. Asking to see Mrs. Birdsong keeps the day dry, unless you pick rain. With motion turned down it hangs still in the air.
- **No sound yet.** Rain has to be a real recording ([D-057](#d-057--authentic-recordings-for-sounds-of-the-world)), and there isn't one chosen.
- **Not in yet:** puddles, wet paths, rings on the pond, sheltering, and the Angler's rail that drips. **Not measured:** its speed on a real phone.

## D-129 · A planet with room for every place

**December 25, 2026.** Serena asked whether the planet was big enough for everything in the plan, and said to make another pass if it wasn't. It wasn't. At [D-127](#d-127--a-bigger-planet-with-walks-worth-taking)'s size, thirteen places at the sizes on their approved sheets would cover more than half the ground, with a step or two between one and the next.

- **The planet is now 15 m** from its middle to the ground, where it was 10.5. That's twice the ground again. The pace is the same. Cottage to dock is 10 seconds, dock to hill 16, hill to orchard 16, orchard to cottage 11.
- **Nine clearings are kept** for the bakery, the workshop, Lanternwood, Whispering Grove, Far Meadow, Mushroom Hollow, Moonmirror Clearing, Nettle's gate and the railway (`SITES` in `game/src/core/world.js`). No tree or path crosses one, and a test keeps it so. Until its place is built, each is open grass with nothing to do in it. Five are near the path. The other four are out on the grass, to be come upon. Any of them can move when its place is built.
- **The Moon Garden** has open ground beside the cottage, though nothing holds it yet. The Wandering Path will be a path.
- **When the real cottage goes in,** at 7.5 m across, the nearest tree will probably need to move.
- **The planting:** 118 trees and 180 bushes. The woods are a little thinner for their size than before, and the farthest grass is drawn with half its tufts.
- **What the phone draws:** the busiest spot measured on the paths draws about a fifth more than the busiest before. The view of the whole planet draws about 45% more. That view gets its own pass later, with an overlay. [Pictures from the paths and the clearings](look-check/2026-12-25-room-for-every-place.jpg).
- **Accepted on Serena's phone, December 25, 2026:** "Everything runs smoothly and looks good." No lag at the Nest either. No frame rate was measured.
- **Getting lost.** She went in circles for a while before she found Mrs. Birdsong, and said it's "not a bad thing": it shows the world is bigger, and makes the paths we add later "make more sense for being needed than just accessory." So the Wandering Path's signposts, ribbons and lanterns ([LM-03](../concept-art/engine/plans/LM-03-supplement-r01.md)) have a job to do.
- **The path in snow.** Part of it was a fault: snow had buried the path so well that it couldn't be seen. It now lies thinner where people walk ([before, above, and after](look-check/2026-12-25-path-in-snow.jpg)).

## D-130 · Signposts and ribbons on the paths

**December 25, 2026.** Serena got lost on the bigger planet, liked that it could happen, and said yes to signposts. They're the Wandering Path's own, from its approved sheet ([LM-03](../concept-art/engine/plans/LM-03-supplement-r01.md)).

- **Four signposts,** one where the paths part at the cottage, the dock, the hill and the orchard. Each has a board for each of the other three places, pointing the way you'd walk. For the place across the planet, that's the shorter way round.
- **Pictures, never words:** a fish for the dock, an apple for the orchard and a round house with a curl of smoke for home. The sheet has no picture for the hill, so it has Mrs. Birdsong's telescope and a small star. That one is an addition, and Serena passed it with the rest.
- **Six ribbon posts** between them, one on each short path and two on each long one. Wherever you stand on the path, at least one signpost or ribbon is near enough to show over the curve of the planet. A tree can still be in the way.
- **Tap one** and the doll walks over, the view comes round to the front for a few seconds, and a line says what's there.
- **They stand on free ground.** No tree or bush moved for them, and each has room in front for you to look at it.
- **Made here,** in the wood, brass, knit and felt already in the garden. No Meshy credits were spent. Snow settles on them in winter. The ribbon's tails lift in the air, and hang still when motion is turned down.
- **Not made yet,** from the same sheet: the lantern posts, stepping stones, stacked stones, lunch sign, seats and footprints in the snow. By night the signposts have only the garden's own light.
- [Beside the sheet](look-check/2026-12-25-signposts-beside-their-sheet.jpg). Checked in a browser set to refuse what an iPhone refuses. Serena checked them on her phone on December 25, 2026: "those are good to go too."

## D-131 · The passing folk and four gatherings

**December 25, 2026. Founder direction.** Serena asked for "gentle townies": unclickable people who come and go, light enough for the phone, "distinct enough not feel generic and boring". She also asked for communal events for holidays and seasons, and wondered whether those should be paid. Claude suggested the details, and she answered: "Yes I approve, add them all to the plan".

- **What they are** is in the game design: [the passing folk](game-design.md#the-passing-folk) and [the four gatherings](game-design.md#the-four-gatherings).
- **The gatherings are free and the keepsakes are paid.** If the Long Lunch cost money, a free player would see the smoke and not be invited. Free community life stays complete, and what's sold is what outlasts the day.
- **Why the variety goes into clothes and cargo:** in [one study of crowds](https://research.gold.ac.uk/id/eprint/15203), copied looks were far easier to spot than copied movements, and colour helped hide them. Only its summary was read.
- **Changed by this:** Volume III kept gatherings to two or three people and ruled out new festivals. These four are the exception. The Lantern Festival is still for later, and may be a paid expansion.
- **Unchanged:** residents never sell anything, and nobody loses anything by missing a day.
- **Where they go:** 6.10, 6.11 and 9.5 in the [build plan](build-plan.md).

## D-132 · One neighbour at a time, and the Gardener is next

**December 25, 2026. Founder direction.** Serena: "I've decided focusing on one at a time is better than mass building." She asked who should come after Mrs. Birdsong and the Angler, and whether people or places should come first. Claude recommended the order below, and she said yes to putting it in the plan.

- **One resident is finished before the next begins,** in the new workflow, with the look-dev room. Sculpts that already exist can be redone.
- **After the cottage:** the Moon Garden, then the Gardener, then Juniper. Nobody after Juniper is chosen yet.
- **Places and people go in pairs, the place just ahead.** An empty bakery is a stage set. Building the place first also settles what its person does there: how high the bed is, where they kneel, where they sit.
- **Why the Gardener:** the Moon Garden is beside the cottage, planting is something new to do, and Bloom needs the garden's flowers. Their long apron should also teach us how to make Bramble's and Mallow's.
- **Why Juniper:** the orchard is already in the garden, so there's no new place to build first.
- **Until its turn, a clearing stays grassy,** with nothing in it that promises a building.
- **Unchanged:** nobody goes into the game until Serena accepts them, and this approves no sculpt.

## D-133 · Helper pictures from ElevenLabs

**December 25, 2026. Founder direction.** The concept sheets are essentially finished, and Serena has ElevenLabs credits. She asked for its image generator to be used beside Meshy and everything else whenever a better picture would help with art or animation: "it doesn't need to be a new concept sheet just a tool to use to help because it's there."

- **When to reach for one:** the sheet doesn't show the angle, a detail is too small to read, a sculpt or movement keeps coming out wrong and it's hard to see why, or Meshy needs a cleaner picture to work from.
- **When not to:** the approved art already answers the question, or the picture is clear and the model is what's wrong. Then fix the model.
- **How:** give the generator the approved sheet or a crop of it, and ask for one thing at a time. Look at the result beside the sheet. Throw it out if the face, colours, clothes or proportions have wandered.
- **What it is:** a working reference (the new things in Planet's sky are the exception, [D-142](#d-142--planet-roomier-and-livelier)). It isn't approved art, needs no plan or register entry, and stays out of the game's files. If Serena sees one and loves it, it becomes a look to reach, as with anything else (D-075).
- **If it invents something the sheet doesn't settle,** such as what's under an apron, say so when showing her the work.
- **Keeping them:** save the ones that shaped the work beside that work in `experiments/`, named as helper pictures with the art they came from. The rest can go.
- **Credits:** the ones the plan gives may be used without asking. Make only what the job needs and tell her what was spent. Buying credits or changing the plan still needs her OK.
- **Unchanged:** a new or changed design still goes through a concept plan and her approval. No player's data or photographs go to the generator.

## D-134 · Home: the cottage goes in the garden

**December 25, 2026. Founder direction,** crosswalk task que5ib. Serena, of the finished cottage in the look-dev room: "Just checked it in dev room and you did fantastic!" She asked for the house, its rooms and the Starpost in the game, with a camera of their own indoors, a tripod, and warmer light.

- **The same house.** The room and the garden share one drawing of it, `game/src/look/cottageHouse.js`. The garden gets it packed, made by `node tools/bake-cottage.mjs`. A test fails if the packs are older than what they were made from.
- **It stands on level ground.** The planet is flattened under the house and eases back to its own curve about six metres out. The path, the spruce's clearing and the doorstep scenes moved to suit the bigger house.
- **The door.** Go up to it and tap **Go inside**. The evening waits for you. It ends upstairs now, at the beds, with **Go to bed**.
- **Indoors the garden isn't drawn,** except the ground under the house. Outdoors the furniture isn't.
- **The camera** is in [camera-interior.md](camera-interior.md).
- **The light.** Bright warm things, like the fire, melt toward honey instead of white. The lantern, the windows and the fairy lights each have a faint glow, drawn as one small extra layer, not a pass over the whole picture. The corners of the picture are very slightly darker. Indoors has its own light, led by the hearth.
- **Planks are a permanent cloth.** The library has 43 maps.
- **Weight,** the house alone, on a phone-sized screen: 154 thousand triangles outdoors and 262 thousand indoors with every room furnished. The look-dev room drew 414 and 477. These are counts, not timings.
- **Replaced:** the plain walk-through rooms of D-061, and their code.
- **Not in this pass:** blur, tilt-shift, film looks. They wait until Serena has had it on her iPhone and iPad.

## D-135 · A lighter cottage, a clear way to the stairs, and a real bedtime

**December 25, 2026. Founder direction,** from Serena's playtest on her iPhone. "The cottage is beautiful, and I can clearly hear both the fireplace and the clock." The rest was slow, or in the way.

- **It was both the speed and the drawing.** Indoors the phone was still drawing every tree in the garden, about 845 thousand triangles, into the room's shadow each frame, though none of them could show. The house now has a shade of its own. A frame indoors went from about 1.4 million triangles in 328 pieces to 650 thousand in 75. In the garden the shade under the trees is drawn every other frame. These are counts on a test machine. **How fast it runs on her phone hasn't been measured.**
- **A slow frame no longer means slow feet.** Below ten frames a second, the game used to run in slow motion. Now you cover the same ground.
- **Indoors everybody's brisker** (`PACE_IN` in `src/core/rooms.js`), and across the floor to something you've tapped, the doll trots. Door to loft takes 6.6 seconds, where it took 11.9.
- **If a phone still struggles,** the picture is drawn a little less finely, and only while that helps (`src/core/pace.js`).
- **Going in.** The rooms download straight after the house, before the neighbours, and are run through once out of sight. If they aren't ready when you reach the door, you wait on the step with a line to read. The purple screen is a short warm fade.
- **The way to the stairs.** The little one's bed turned toward the door and stands under the round window. There's about 55 centimetres between it and the bottom step, where there were 15, and the step catches you from further off.
- **Bedtime.** Serena: "I'd love to see the doll physically climb into bed and settle beneath the quilt." They sit on the edge, tuck their legs in, lie back, and the quilt comes up. The little one curls up on the knit between the beds. The camera looks from the foot of the bed to the pillow and the moon.
- **The Goodnight note** is small and nothing behind it dims. Rest longer, get up, or save and go to the title. The evening only ends if you choose the title.
- **Going to bed never was what saved the garden,** and isn't now. It saves as you play, and when you put the phone away.
- **Corrected the same day.** Serena found the Angler, Mrs. Birdsong and Button missing. They wait out of sight until everything's ready to draw, and the unseen run-through of the rooms left things on that list that never came off it. Now the browser is asked directly, and nobody waits longer than four seconds (`src/core/making.js`).
- **Passing remarks are back.** The lines a neighbour says as you go by float beside their head. They had shown a red error instead since D-134, because the function that finds the spot (`project`, now in `src/core/movement.js`) went out with the old cottage.
- **Approved, December 25, 2026.** Serena: "Everything seems worked out they are back in game and I checked the cottage again and it's fine too." This is the first pass, and she's ready to leave it there. She likes that **Go inside** walks the doll all the way home, so keep it. A second pass comes from her through Gemini. Don't start it before then.

## D-136 · A portrait studio, and a proper camera

**December 25, 2026. Founder direction,** the cottage's second pass (crosswalk task i05892). How it all works: [camera-interior.md](camera-interior.md#photo-mode-in-and-out).

- **Look Closer is a portrait studio.** It measures whoever's there, so nothing is cropped by accident, and goes from all of them to a few stitches through a 32° lens. The light comes from one side. Parchment and indigo swap with a button.
- **Photo mode** gained a portrait lens, Focus with tap to focus, four films with one Strength slider, and a shutter.
- **Exposure lock came with the tripod** and has no button. Only the hour changes the light, so holding the hour is the lock.
- **Stills stop at 2048 pixels on iPhone and iPad,** and step down to 1536, then the screen's own size, then a plain copy of the screen. The live picture in Photo mode has the same cap.
- **Quiet on purpose.** No sharpening and no bloom. A film at full strength can't move any colour very far, and a test holds it to that.
- **None of it runs in ordinary play.** Side by side with the build before it, the garden made exactly the same drawing calls.
- **Goodnight puts the camera away.** The note used to open underneath Photo mode's buttons.
- **Not known yet:** how fast Focus runs on her iPhone and iPad, and whether Safari takes the largest still. Both were only tried on a test machine, where refusals were staged and it stepped down properly.

## D-137 · Photo mode sets itself up

**December 26, 2026. Founder direction.** After trying D-136 on her iPhone, Serena: "It looks good as far as I can tell." She wanted a default, so people who aren't camera enthusiasts don't get stuck working out what to select. She asked Gemini and ChatGPT for their views, then chose Claude's recommendations drawn from both. How it works: [camera-interior.md](camera-interior.md#photo-mode-in-and-out).

- **Both reviewers put the dark faces first.** At dusk and at night the doll's deep felt was nearly black. It has a soft light of its own now, only in Photo mode and only after dark. A first try was twice as strong and turned the skin orange, so the measure is that the skin matches how it looks by day.
- **It opens with the shutter, Hide buttons, Done and Adjust.** Everything else is behind Adjust.
- **It chooses once, by who's in the picture, never by who's nearest.** That was ChatGPT's version, chosen over switching on whenever someone's close, because a pair could be cropped or half blurred. The tripod and Stop-Motion Film are never chosen for you.
- **Always Storybook to begin with.** Films don't follow the hour. Hearthlight went warmer so the two can be told apart. Starlight and Stop-Motion Film are as they were.
- **Look here** only appears when you tap your own doll, and keeps apart from tap to focus.
- **Look Closer** keeps the whole face sharp at its closest, and Button has air above his head. The rest of it, both backgrounds included, is as it was.
- **Found on the way.** Photo mode's own messages had never been seen, because the garden's captions are hidden there.

## D-138 · The better look is the game itself

**December 26, 2026. Founder direction.** D-136 and D-137 put the portrait look inside Photo mode. Serena: "I meant for a better looking game not a better looking photo mode." Gemini, ChatGPT and Momo each sent an independent recommendation, Claude joined them into one, and she approved it from before-and-after pictures of ordinary play. How it works: [camera-interior.md](camera-interior.md#the-look-of-ordinary-play).

- **Everything here is on all the time, with nothing to choose.** Photo opens on exactly what you were looking at. This replaces the part of D-137 where it chose a lens and a soft background for you. Both are still under Adjust.
- **Snow has its own light.** It had borrowed the rain's grey. Now there's a low honey sun, lavender shade and lit windows. Rain is unchanged, and clear afternoons are a little warmer.
- **The doll is lit from behind as well as in front.** ChatGPT's point: you mostly see the back of them. The evening face light from D-137 is always on, and a thin edge of sun, moon or firelight runs along their hair and shoulders. It goes by the roundness of the whole head, because going by each curl looked like frost.
- **Weight and distance.** The doll has soft shade underfoot, as the hatchlings did, and what's far off fades a little into the sky.
- **One closer lens, 41° for 50°,** standing further back so everybody stays the size they were. Momo's lens that changes as you slow down was left out, because it would fidget. When you stand still, the picture makes room for the little one.
- **Evenings in the cottage gather round the fire.** The hearth's glow reached the loft and turned everything the same amber.
- **Left out:** blur while you walk, grain, and one filter over everything, which wouldn't reach the sky or the hatchlings.
- **Found on the way.** Tap a sign while standing in front of it and your own head hid it. The camera reads it past your shoulder now.
- **Accepted on her iPhone,** December 26, 2026: "Everything seems good. There [was] some lagging while things loaded but nothing new."
- **Planet once restarted the page.** The first tap seemed to refresh it, and the second worked. Nothing in the game reloads there on purpose. On the test machine Planet takes graphics memory from about 390 MB to about 600, the same before this change as after, so Safari running out of room is the likeliest reason. That isn't proven.

## D-139 · Planet is a paper theatre

**December 26, 2026. Founder direction.** Serena's idea: show Planet as a video or moving images "instead of actual objects", with versions for the seasons, done well enough that "it's not obvious to players", and no play button, "just the button to come back down". She saw it beside the old one, in a film and two pictures, and said yes.

- **Moving pictures, not a video.** An iPhone in Low Power Mode can put a play button on a video, and there are far too many different nights to film. The game still chooses each one: season, neighbour, Moon, the pair's stars, who's asleep and who's passing.
- **The pictures are photographs of the approved pieces,** so nothing was redesigned. The wool sky hangs at the back and each piece moves on its own. The smoke, the comet's hair and the astronaut's tether bend, so they don't look like stickers.
- **What it saves,** measured on the test machine. A first visit downloads about 0.9 MB, down from 5.2. It opened in roughly a third of the time. At a tall iPhone's size the browser's extra memory at its highest was 94 MB, down from 229.
- **What it doesn't.** It won't change the wait while the garden loads. It should make the page restart from D-138 less likely, but memory was never proved to be the cause.
- **A touch softer up close,** with smoother edges. Serena was told before she said yes.
- **Found on the way.** On a tall phone the sleeping Moon's rope stopped in mid-air. It runs off the top now.
- **The models are kept** in `assets/sky/shapes/`, to photograph again after any change. The steps are in [the sky's README](../assets/sky/README.md).
- **Accepted on her iPhone,** December 26, 2026: "It works fine." She missed Starpost's ship, but it's there. One visitor passes each night, and hers was the comet.

## D-140 · Measuring the slow parts, and a quieter cottage

**December 26, 2026. Founder direction.** ChatGPT's assessment (crosswalk post qiezz3), reviewed against the code by Claude. Serena: "let's go with your suggestions", Claude doing steps 1, 2, 4 and 5 and ChatGPT step 3.

1. **The timed test takes in the cottage.** Garden menu, **Run the one-minute test**. After the walk and Planet it goes in twice, up to the loft and down, and reports the wait at the door, the frame times inside, and graphics memory at each stop. The memory is PlayCanvas's own count, not Safari's. Free play keeps about its last ten minutes of frames, where it used to keep them all. **First try on Serena's iPhone, the same day:** Planet's pictures hadn't arrived after twenty seconds on LTE, and the test went on to the cottage with "Up through the clouds…" still showing. The test now fetches them before it starts, and calls Planet off properly if they don't come. In ordinary play the clouds open again after 45 seconds with a line to read, where a stalled download used to leave no way back.
2. **The rooms' unseen run-through waits for stillness.** It used to give up after twelve seconds and draw while you walked. Now each of its three drawings waits until you're standing still with nothing under your finger. Somebody who never stops gets them behind the fade at the door instead.
3. **Pictures that stay compressed in memory.** Crosswalk yr8exf. On the same winter garden in Chromium, PlayCanvas counted 536.8 MiB before, 504.7 MiB after sharing the neighbours’ felt and wool and releasing the retired skin, and 296.7 MiB with compression on. The 53 downloaded assets are unchanged. Serena compared the compressed doll on iPhone, found her indistinguishable and reported smoother movement. She approved compression for everyday play. Hosted gardens now use it by default on supported devices, with automatic fallback to the original pictures. Test room → Textures still offers both versions. See the [noon and dusk pictures and measurements](texture-review/README.md). The motion improvement is a firsthand observation. Frame rates and memory on the phone remain unmeasured.
4. **Indoors the garden is put away once,** then left alone: which grass and trees are in view, lamps, fireflies, ripples, falling leaves, the telescope.
5. **Thinning any detail waits for Serena's numbers,** and only happens if they call for it. They do: see below.

**Serena's iPhone, December 26, 2026** (iOS 18.7, 375 × 547 at 2×, build game-24b28a9e2d, 37 pictures compressed). The garden averaged 17.6 frames a second (typical 54 ms), the cottage 18.3 and 16.7, Planet 49.8. Graphics memory 333 MB, unchanged after two visits to the cottage, and 0.8 then 0.4 seconds at the door. On December 8 the garden ran at 52, before the felt people, the trees, their shade and the houses. She says it opens at once and fills in as designed, and feels smoother than before. No reading was taken before compression, so how much that gained isn't known. Planet's speed says the phone wasn't being held to 30, and it was still drawing at full fineness, which `pace.js` only keeps when a softer picture doesn't help, so the weight is more likely in how much is drawn than in how finely. That's an inference.

**Her second run, the same morning** (build game-c0a2d11e2d): the garden 25.8 frames a second (typical 38 ms), the cottage 21.5 and 21.3, Planet 59.4, graphics memory 316 MB. Nothing between the two builds should have made it faster, so the difference is probably the phone's own state. One run each. Standing in the garden, with one thing left out at a time (typical frame): everything 35 ms, no ground, grass or trees 18, half as fine 25, no people 31, no tree shade 36, no doll shadow 43, no houses 44. Leaving something out can't really cost more, so read these as good to about 9 ms: only the first two are clear. 18 is about as fast as the screen goes, so the land costs at least 17. **This corrects the inference above:** how finely it's drawn matters too.

**Hitches in that run:** six while everything loads in the first 11 seconds, the longest 2.8 seconds; 1.5 seconds at 42 s, 19 m from the hill; 0.7 in the cottage. Mrs. Birdsong had been ready for half a minute by the one near the hill, and nothing had just finished loading, so her arrival didn't cause it. Serena noticed no lag there this time. The cause isn't known.

**Step 5, Crosswalk kk6b9p.** Everyday play now skips grass patches outside the camera, groups of triangles outside the view and ground hidden by the planet. Snow shading skips noise where it cannot change the result. At first, only **Test room → Garden detail → Lighter trees and grass → Play this** brought distant versions closer. Serena later approved it below.

**Triangles submitted to the main camera from the Land and Room layers only** in two fixed winter afternoon views in Chromium at 375 × 547, with an axolotl and compressed textures. Each view was drawn with visibility checks on, off and on again. The PNGs matched byte for byte within each set. This isolates visibility checks, excludes shadow passes and leaves the snow shortcut on throughout.

| View | Before | After |
|---|---:|---:|
| Garden ground | 98,741 | 8,192 |
| Grass and moss | 54,538 | 32,718 |
| Trees and bushes | 115,256 | 58,335 |
| Other garden scenery | 51,982 | 2,688 |
| Garden land total | 320,517 | 101,933 |
| Cottage ground | 98,741 | 20,480 |
| Cottage shell | 158,270 | 158,038 |
| Furniture | 80,690 | 80,690 |
| Other indoor geometry | 187,426 | 187,426 |
| Cottage room total | 525,127 | 446,634 |

**Garden → Run the two-minute test → Copy results.** Each part is left out twice in opposite orders and compared with full frames just before and after it. Ground, grass and trees have separate readings. The cottage gets its own breakdown. Recent tree and Nest builds appear beside hitches as clues only. Compare the garden and both visits with the second phone run above. Aim for 60 fps where possible and at least 30 in both places.

**On the test machine,** which has no graphics card, so its frame rates mean nothing for a phone: a 25-second walk had one of the hidden drawings in it before and none after. The script's share of an indoor frame went from 0.9 ms to 0.6. Graphics memory was the same after ten visits to the cottage as before the first. It was about 560 MB, of which 469 is pictures, in winter, with an axolotl, both neighbours and the rooms loaded. The 390 in [D-138](#d-138--the-better-look-is-the-game-itself) was measured another way, so the two can't be compared.

**Step 5 on Serena's iPhone, game-a28e38ed87.** In a summer Test room garden with lighter trees and grass and 37 compressed textures, Serena saw the same quality and felt no lag. Garden 28.0 fps, cottage 23.9 then 20.4, Planet 59.4. Graphics memory returned to 345 MB after Planet and after each visit. The longest hitch was 4.668 seconds during startup. None were logged after 15 seconds. This single run cannot isolate the effect of lighter detail.

**Approved for everyday play.** Lighter trees and grass now accompany the existing compressed textures. Test room → Garden detail → Original still allows comparison. Grass omissions saved 5.0 and 8.5 ms, and removing the cottage shell saved 23 and 9 ms. Those are diagnostic removals. Both remain visible. The follow-up reuses visibility checks for unchanged views and spreads cottage assembly and window painting across frames. The startup cause and the effect on phone speed remain unconfirmed. Speed work is closed for now at Serena’s direction. Defer all phone testing until build plan row 8.8 resumes. The 30 fps floor remains unverified.

## D-141 · Planet gets its own music

**December 26, 2026. Founder direction.** Serena: Planet's music was meant to sound like the garden's from a distance, "but now I want it to have its own music, still ambient and nervous system regulating but with a celestial storybook out of space feel to it". She asked for very distant astronaut mumbling, shooting stars and a subtle brown noise, and for the music to switch off up there so that "you can hear just the space sounds and it still feels soothing and ambient". ElevenLabs is the tool to keep in mind.

- **The plan** is in [the sound plan](audio-spec.md#the-planet-from-far-away-its-own-music-and-space-underneath-d-141), and it's 4.17 in the [build plan](build-plan.md). Nothing is made or built yet.
- **Changed by this:** the faraway version of the garden's tune in D-122, and the Moon's radio playing the lullaby. The snoring planet stays.
- **Settled by Claude, and Serena can change any of it:** harp and celesta, from two Sonic Atlas studies she loved. The noise is made in code. The music button is remembered for Planet alone. The astronaut follows the Voices switch.

## D-142 · Planet, roomier and livelier

**December 26, 2026. Founder direction.** Serena: Planet "feels compacted together and not spread out" and "there's not much movement". The aesthetic is "100% right but it doesn't feel lively and full of wonder in the way I hoped". She asked for the best plan. It's in the [game design](game-design.md#the-planet-from-far-away), and it's 4.18 in the [build plan](build-plan.md), ahead of the music, 4.17. Nothing is built yet.

**Why it feels that way,** from the code and her own screenshot:

- **The picture was laid out for a taller, narrower screen.** The painting is 768 across and 1,536 down. In Safari on her iPhone (375 × 547) the view is about 1,053 across at that height, so more than a quarter of the width is spare sky, split between the two sides, and everybody is bunched in the middle.
- **Everybody hangs at nearly the same distance.** Only the wool and whoever's passing are really further back, and the view never moves sideways, so nothing slides past anything.
- **The movements are tiny.** The strongest bob is under three points on her screen, the planets swell by one per cent, and a visitor takes 26 seconds to pass and then stays away for 45.
- **The sizes are too alike,** and eight or nine things ring the roof.

**Room to do it:** Planet ran at 59 frames a second on her iPhone on December 26 (D-140). The pictures are already separate pieces, so most of this is where they hang and how they move. New pictures are needed for everything added to the sky (beads and sequins, the lace galaxy, pom-poms and buttons, wool puffs) and for the wisps, the stitches, the sock and the parcel, and a sharper one of each big neighbour if it looks soft when it's larger.

**These are pictures, so plan for pictures.** Serena's reminder, the same day. Planet isn't made like the garden: each piece is a photograph of a textured model, with its cloth and light already in it (D-139), and it only has the side that was photographed. It stays that way, and the live models don't come back.

- **Free with today's pictures:** new places and sizes, depth, drifting, swaying, bobbing, small tilts, bending soft things, and the neighbours' open eyes.
- **Needs a few more photographs of the same models:** the astronaut's somersault and paddling, the big neighbour rolling over, and the Moon looking round. Each is a short run of poses that fade into one another. Spinning one flat picture would look like a sticker, and its light would turn with it.
- **Needs a sharper photograph:** the cottage, for the opening beside its window, let go once the view has drawn back.
- **Watch** the download and the memory. Being light is why it became pictures.

**Settled by Claude, and Serena can change any of it:** the order of the work, the events, and that "one large thing moves at a time" (D-122) becomes one event at a time while everybody drifts.

**Approved, and made with ElevenLabs,** December 26, 2026. Serena: "Ok I approve of everything", for D-141 and D-142. Then, when Claude began drawing the new sky pieces in code: "USE THE DAMN LAB I FUCKING GOT CREDITS FOR A REASON". So the new things in Planet's sky are ElevenLabs pictures, made from her approved art, and they may go in the game. For these pieces that replaces D-133's rule that such pictures stay out of the game's files. **For everyone who works on this:** when she names a tool, use it from the start, and if a rule here seems to stand in the way, say so before doing something else.

**In the game,** December 26, 2026. Serena, after the film: "Yes that's perfect", and "go ahead".

- **Only the planet changes with the seasons,** as it did before. The sky's new things stay the same all year. Claude first took her note about seasons to mean the whole sky and had a set of seasonal pieces made. She corrected it, and they aren't used.
- **Sleepy nights** go at half the pace, dimmer, with only stars and gold thread. The astronaut sleeps by the Moon as approved.
- **With motion reduced** everybody is in their new place and nothing moves.
- **Found on the way.** The new pieces drew on the test page and not in the game, because the game hands `render/faraway.js` only the parts of PlayCanvas it names (`fine` in `render/playcanvas.js`), and one was missing. Nothing failed out loud. A test checks the list now. Look at the real build, not only a test page.
- **Checked** in the built game in Chromium at her phone's size: an ordinary night, a sleepy one, a shower, everybody waking, motion reduced, the music button, a photograph and the way back. Not on a phone. Nobody has listened for real words in the mumbling except Serena, who said the film was perfect.
- **Accepted,** December 26, 2026, in the live private game: "OMG it's perfect."

## D-143 · Shorter shared rules, two locks and one check

**December 26, 2026. Approved by Serena.** Every session was reading about 3,400 words of rules before starting. From Anthropic's guide, [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/), the parts that suit one person on a phone:

- **The art rules moved,** word for word, from [AGENTS.md](../AGENTS.md) to [Making and changing art](../governance/making-art.md). AGENTS.md says when to read them. No rule was dropped.
- **Two locks** in `.claude/settings.json`: Claude Code can't force-push, and must ask before deleting a branch on GitHub.
- **One check.** Before finishing, Claude Code runs only the game tests that belong to what it changed (`.claude/hooks/check-changes.mjs`), goes back to fix failures up to three times, then says so.
- **Only with this repository alone.** Claude Code ignores a repository's locks and checks when a cloud session holds several repositories, and in project threads. The rules still apply there, and the check can be run by hand.
- **Left out:** required pull requests, code owners and layers of reviewers. Routine work still goes straight to `main`.

## D-144 · The Moon Garden goes in the game

**December 26, 2026. Asked for by Serena.** The bed Serena approved on an iPhone in the look-dev room (`lookdev-pbr` at `c8c8f43`) stands beside the cottage, with the same shapes, wool, colours and snow. Serena hasn't seen it in the game yet.

- **Where.** Out in front of the cottage and to its left, 4.42 m from the middle of the path and 8.29 m from the doorway. The bench has its back to the cottage and path, and the bed looks out over the western meadow. `SITE` in `game/src/core/moonGarden.js` moves, turns or resizes all of it, with its ground and trees.
- **Seven trees, not one.** The brief expected one branch over the grass you walk round it on. On today's planet there were seven trees, five of them rooted there. Five moved 7 to 11 m to the nearest free ground, and two only had to shuffle under a metre. Three are a little smaller for it. Five bushes moved too. The waymarks didn't move.
- **Everybody's is bare soil.** Nothing is saved about it, and nobody can plant yet (6.4 in the build plan). The Test room starts beside it with nearly every plot in flower, and can show fewer flowers, any one stage, a bud opening or soil settling.
- **Kept for good:** no signs, glyphs or numbers on a plot, flowers keep the colour they opened with, nothing wilts, and winter only adds snow.
- **Left out:** the look-dev room's own ground, hedge, path, stars and size dolls, and the extra lamp it hung over the bed at dusk and night. In the game it has the garden's own light.
- **What it costs.** With the cottage behind it, before shadows, on a screen 390 by 844: about 141,600 triangles in 64 draws in spring, and 142,900 in 70 under snow. That's coming from the meadow. Coming from its door the cottage wears its finer shapes, and the snowy total is about 215,800 in 70 (added up from two pictures, not measured in one). The garden alone is 58,000 in 40, and 64,600 in 47. Its smallest pieces aren't drawn from more than 12 m away.
- **Checked** in the built game in Chromium with software drawing: four seasons, day, dusk and night, and an ordinary saved garden. Not on a phone, so how smoothly it runs there isn't known.

## D-145 · You can sit on the Moon Garden's bench

**December 26, 2026. Asked for by Serena**, after seeing the garden in the game, passed on by Pilcrow: the bench should be somewhere to sit, not a prop. The garden doesn't move or change size.

- **The same as the dock's bench.** Tap it, or come to either end and press Sit. The little one hops up on the other half, the camera goes round behind you to look over the flowers, and the evening goes by faster. Stand up, or just walk, to leave.
- **A way up.** Its feet stand inside the stones, so you step over them beside the bench and along the rim, and come down the same way. From either end you take the half on your side.
- **It isn't sitting with the Angler.** The Goodnight note's line about the dock still means the dock.
- **For the planting (6.4):** the Gardener's place in the middle of the bench, `SPOTS.sit.one`, is still free to use. `wayUp` in `game/src/core/moonGarden.js` is the way to it.
- **Checked** in the built game in Chromium, in summer afternoon light and in snow, with the fox, the axolotl and the bear. Nobody's back or tail goes through the slats: you both sit a little forward, and the little one is turned your way. Not on a phone.

## D-146 · The Gardener is approved

**December 26, 2026. Accepted by Serena,** from the look-dev page: "The Gardener is approved — she's lovely." Of the shape, earlier that day: "I've seen the mesh -- it's fine."

- **What she approved:** the felt and yarn, the faces and the poses on [the page](https://github.com/sonomaserena/where-stars-hatch/blob/lookdev-pbr/experiments/lookdev-room/gardener/README.md) at `f3a746da`, on `lookdev-pbr`. That's the look the game has to match.
- **Known differences from the sheet:** soft ribs on the sweater where the sheet has braided stitches, the apron not yet gathered in a hand, and no trowel, can or tray.
- **Not in the game yet.** What's left is in [the handoff](handoff-ch17-gardener.md).
- **Not measured:** the frame rate on her phone.

## D-147 · The Gardener moves into the Moon Garden

**December 26, 2026. Serena said to deploy,** before the finished pictures reached them: "You can go ahead and deploy it!! No worries". That sends the Gardener into the private game. It isn't acceptance of the new movements or the tools.

- **Where they work:** kneeling on the mossy stones, resting on the wall, watering and filling the seed tray, all away from the cottage side. The bench stays free for the player and their little one.
- **The kneel sits up.** Bent further over, only the hair and wrap showed. The six approved clips were left alone except Kneel and Rest, which were refitted to the real garden as asked.
- **Differences from the sheet:** soft ribs on the sweater, curls on the back of the head, the can held in one hand instead of two, and no tea mug, seed packet, bloom or bucket seat.
- **No watering in winter.** Getting up is the going-down movement played backwards.
- **Planting isn't in this.** It stays in 6.4, and Serena is asked first.
- **Not measured:** the frame rate on an iPhone. If it's slow, loose fibres and fuzz go first, never hair.
- **Accepted in the game.** Serena, December 27, 2026: “The gardener was approved already I think it just wasn't written down”.

## D-148 · The player gets a new body

**December 26, 2026. Founder direction.** Serena: "I genuinely believe it's time we get rid of that doll and remake it in the likes of the residents with our upgraded stuff." It came up because planting needs a kneel, and the test doll has only four movements and hands that can't close. This replaces "keeps the test doll's shape" in D-103.

- **A body of their own,** sculpted from CH-10 and made the way the residents were: body, bones, movements, felt, garden.
- **Clothes don't have to come off as separate pieces.** Serena: that "was never a strict rule of mine." It had set hard over several sessions with different AIs. Don't treat it as hers. Changing clothes (3.7) can choose its own way when it's built.
- **Keep the old doll's fabric where it's useful,** but not its hair.
- **Very light skin and the sheet's yarn buns, for now.** Serena wants the Afro-textured hair done properly, in a session of its own: "I will get that hair eventually just not right now." Don't start it or carry over the old attempt.
- **The planting (6.4) waits for this body,** so the kneel is made once. None of the planting is built.
- **The old doll stays in the game** until Serena has seen both and says to switch.

**So far:** all of it except her word. The sculpt (20 Meshy credits), bones, seven movements including the kneel and the planting pat, felt, yarn, a sewn face and very light skin. It's in the Test room under "Your body". Everyone else, and Serena's own garden, still has the old doll.

- **The old doll's fabric wasn't needed.** The new sweater, trousers and shoes are sculpted and felted like the residents'. The approved cloths stay available for the wardrobe (3.7).
- **Trousers and boots are separate at the ankle.** Joined, the cloth between them stretched into strings when a foot swung. The boot now has its own top, hidden up the trouser leg.
- **The sweater is dyed slightly warmer in the garden** (`DYE` in `game/src/core/you.js`), because blue shade turned the sheet's mauve violet.
- **Only the very light skin is made.** The other seven tones still work on the old doll. They have to be done on this body before it replaces the doll for players.

## D-149 · Planting in the Moon Garden

Serena confirmed the new doll in her private garden at `545c86c` and asked for planting to go live there next. This supersedes the Test room restriction for her own garden in D-148. The wider release still needs the remaining skin tones and Look Closer.

- Walk to the stones and choose **Plant a seed**, or tap bare soil. The player walks round the rim, kneels, pats the soil and stands. A seed is saved at the first pat. Tapping a flower names its stage, Moon sign and colour.
- The twelve plots are visual. A thirteenth planting starts another bed. Tap the centre stone to cycle through beds. There is no daily cap and nothing wilts.
- Initial tuning for review is two leaves after 20 real hours, a bud at 44 and bloom at 68. The Test room offers the same growth in seconds and a guaranteed double, in its own temporary garden.
- The planting record contains only the time, plot and Moon sign. The device checks whether the planting Moon was within seven degrees of either birth Moon to draw a double. A device without those charts shows a single bloom until it has the charts.

## D-150 · Juniper moves into the orchard

**December 27, 2026. Serena: “Juniper Round 1 approved. Graduate her into the orchard per design/lot-resident-placement.md, wire her Hearthspeech voice, iPhone check.”** Private garden only.

**Accepted the same day.** Serena, on an iPhone: “Summer orchard works now, Juniper approved in the game”. No frame rate was read.

- **Where.** Home is (-1, -0.6), as the [placement plan](lot-resident-placement.md) says. They work at (-0.17, 1.6), within 0.2 m of the plan's (0, 1.6), because that's how far their arm reaches. They use the orchard's own basket and fruit. No tree, fence, bench or music-box spot moved.
- **The basket.** Its little roof is in the way of a hand on the rim, so a new movement, Basket, leans on the roof's edge instead.
- **The day.** Pockets, pencil, counting at the basket, a twig held up to the branches. In autumn one apple gets away, and it's an ordinary windfall you can pick up. No counting in rain or at dusk. When you come up the path they wave once, then go home and let you by.
- **Gone home after 20:00.** The plan makes them a daytime neighbour and gives no hour. They only leave when you're too far off to see, and then there's nothing to tap.
- **Voice and words.** Their approved Hearthspeech voice, and lines from Volume II. One question an evening. They may use exclamation marks (4A.02), so the voice test allows theirs.
- **The signpost** stands at (0, -1.98), half a metre behind the plan's player spot (0, -1.5) and in front of Juniper as you come from the hill. The plan didn't list it. It stays where it is, and the talking camera keeps clear of it.
- **Later:** bakery errands with the bakery, Mallow's visits with Mallow, and shelter from the rain.
- Everything is in the Test room under **The orchard**. `game/test/juniper.test.js` covers the routine.

## D-151 · A tidier Test room

**December 27, 2026. Founder direction.** Serena: “we should clean up test room and remove stuff that's been implemented I don't need the original anymore”. It's for “stuff the live game isn't supposed to do like different seasons and growth phases”. So once something is chosen for the garden, its old version leaves the Test room.

- **Out:** Textures and Garden detail (compressed pictures and lighter trees are how everybody's garden looks), the original doll, Your skin (it only dyed that doll, and comes back when the new body has its other skin tones), the bare roof, the flowers held still, and the cottage's own daylight and twilight, which Light does.
- **Why Original closed the page.** On the test machine the summer orchard's graphics memory peaked at 651 MB with full-size pictures and 381 with compressed ones. Original was also what the Test room opened on.
- **Put right:** “Surprise me” and “Use my own hatchling's looks” had been changing the animal, age and face, because they went by the order of the sections.
- **In a new order:** where and when comes first, then the little one, the places, the sky, and voices.

## D-152 · One copy of everything, so the phone has room

**December 27, 2026.** On Serena's iPhone the page reopened at three moments: the camera in Look Closer, the first tap on Planet, and partway through the two-minute test. Planet then worked on the second try. Each of those suddenly needs more memory, and Safari reopens a page that runs out. Safari can't be tested here, so that's the likely cause and not a proven one.

- **What was filling it.** The engine keeps its own copy of every picture and shape after sending it to the graphics chip. The page was also holding on to files it had already unpacked. On the test machine, with everybody in the garden, that came to 359 MB of ordinary memory before anything was opened.
- **Now a copy goes** once it's been on the chip a few seconds, and a file goes once it's unpacked. The same garden holds 133 MB. A shape that's wanted again is read back from the chip. How it works: `game/src/render/spare.js`.
- **Nothing looks different.** The pictures, models, and the size of a saved photograph are the same.
- **What it costs.** If the phone clears the graphics while you're in another app, there's no copy to redraw from. The garden is saved and opens again from the title. If that happens twice in a minute it stops and says so.
- **Confirmed on Serena's iPhone,** December 27, 2026: “The look closer and planet worked well when I tried just now.” The two-minute test ran to the end with no errors.
- **The test's numbers** (iOS 18.7, 375 × 547 at 2×, build game-c47db955d0, autumn in the Test room, drawing at 85% because the game had softened the picture to keep up). Garden 25.7 frames a second (typical 38 ms), cottage 20.1 then 22.7 (typical 45 and 44), Planet 59.4. One run. The aim is at least 30 in both places.
- **Where the time goes.** In the garden, leaving out the people saved the most, 8 and 11 ms of about 38. In the cottage, leaving out its walls and roof saved 12 and 11.5 of about 44, and drawing half as fine saved 13.5 and 11.5. The other garden readings disagree between passes, so they don't settle anything.
- **Graphics memory** was 434 MB at the start, 481 at Planet and 446 after, by the engine's count. The longest stop was 3.3 seconds, 15 seconds in, as the Moon Garden, the rooms and the Gardener arrived.
- **Not read yet:** the frame rate beside the Gardener or Juniper. The test runs by the dock and the shore, never to the Moon Garden or the orchard.

## D-153 · The petal quilt, and company for the little one

**December 27, 2026. Founder direction.** Serena brought three rough ideas: a "cocoon" between growth phases, overnight babysitting by residents or other players, and a shared daycare. Claude gave a verdict on each and some alternatives, and she answered: "I approve of all of your recommendations add them to the plan." Nothing here is built.

- **The cocoon became [the petal quilt](game-design.md#the-petal-quilt).** A forced wait of up to a day would break "never timed", and a full day away means opening the game twice to find a lump. So the sleep is something to watch, and morning is always one choice away. About two hours, then about eight, for someone who sits up.
- **The timing varies quietly by the two Moons, not by family.** A slower family would soon be the worse one. It's a design rule and is never shown or explained to players.
- **Babysitting became [a night at the Nest](game-design.md#a-night-at-the-nest).** Mrs. Birdsong asks, so there's no cooldown to show.
- **No babysitting between players.** Two people in one garden share the same little one, so there's nothing to swap. Anything wider needs visits between gardens and protections we don't have, and makes a favour into a duty.
- **No daycare.** It needs a new building, a new character, a server and a crowd of creatures the phone can't spare, and it suggests the little one is somewhere to be put. Its best part, hearing what it's like without you, went into [an afternoon out](game-design.md#an-afternoon-out) and the Nest.
- **Later:** [cousins to tea](game-design.md#cousins-to-tea) between your own gardens, and a visitor by post from a friend.
- **Free:** growth, the quilt, afternoons, nights and reports. **Paid:** a nightcap, pyjamas and an overnight bag in the dressing-up box, and cousins to tea as part of more gardens. Never a shorter sleep or an extra night.
- **Where it goes:** 5.7, 6.12, 6.13, 9.5, 9.6 and 9.7 in the [build plan](build-plan.md).
- **Still to settle in the build:** the exact times, how often she asks, and the quilt's look, which needs a sheet Serena approves. The quoted lines are sketches.

## D-154 · The paid work opens with the game

**December 27, 2026. Founder direction.** Serena asked what's actually paid, and whether it could support its maker and future versions if the game does well. As planned it couldn't: the only priced thing was $5.99 once, and everything paid came after launch. Claude recommended four changes, and she answered "Yes". Nothing here is built, priced for good or on sale.

- **Ready on opening day:** the Observatory and more gardens, moved from Phase 9 to Phase 8.
- **A yearly membership,** around $29.99, with a new story or collection each season. This is what could pay for future versions. Both offerings can still be bought once instead.
- **Gifts:** gardens to give, and printed certificates and books.
- **A founder's edition** before launch, which also tests whether people will pay.
- **Unchanged:** growth is free, the core is complete and free, residents never sell, and there are no ads, random rewards or paid skips.
- **Decided along the way:** a member who stops keeps everything they made or received. A gift garden arrives empty, so the giver never enters somebody else's birth details.
- **Where it is:** the terms and sums in [commercial sustainability](commercial-sustainability.md#the-opening-day-plan), and 8.12 to 8.17 in the [build plan](build-plan.md).
- **Still to settle:** final prices, where the game is sold, what each season holds, and the founder's edition's promises. Setting live prices, taking money, choosing a printer and opening the doors each need Serena's word.

## D-155 · The egg answers, and apps when it's ready

**December 27, 2026. Founder direction.** The hatching needed a brainstorm (8.4). Claude's starting point was that the player taps three times and the egg never does anything back. Serena: "I approve of your recommendations". Nothing here is built. The hatching in the game stays as it is until this replaces it.

- **[The egg answers](game-design.md#the-egg-answers).** You hold it, listen to it, then let go, and it comes after your hands. It holds the last petal shut and won't give it back, which is where [the petal quilt](game-design.md#the-petal-quilt) begins.
- **The egg's manner comes from the pair's strongest contact,** and a later Bond Book page can point back to it.
- **It's also how strangers meet the game,** so it comes before the founder's edition. The hatching is never sold.
- **Browser or app isn't settled.** Serena: "I still haven't settled if it'll be browser based. We're making it in a browser because it's what I have to work with but I could very well end up making it app based for android and apple when it's fully ready". This keeps D-014's packaged app as the later route and adds Android. Until she decides, don't call this a browser game in plans or public words, and don't design anything that only works in a browser.

## D-156 · Asked into the Nest

**December 27, 2026. Claude's build of D-101's invitation, accepted by Serena.** After trying it: "The walk and her voice was right I approve". She'd asked for 2.9's invitation and nothing else. These are the details D-101 left open.

- **When she asks.** After dusk, once the telescope's been offered and she's back in her chair. She looks over at the Nest, and asks when you next talk to her. Never on the evening you meet, never when the little one is ready for its growing sleep, and then every third evening at most.
- **Saying no costs nothing.** She stays in her chair, and you can bring it up again that evening.
- **What you see.** She walks to the door and goes in, then you, then the little one. The curtain and the glow are all that shows. The door shuts, her boots go out on the step, and the view stays on the lit window for about 25 seconds, or until you say goodnight.
- **What you hear.** Her own recorded voice, dulled by the wall. At this original build, the kettle and spoon were only written; D-208 subsequently adds the approved sounds under D-191.
- **She stays in afterwards,** with the window lit. You and the little one come out alone.
- **The marmalade is only in the words.** Neither the sleeve nor the little one's face is painted.
- **Mr. Birdsong stays unsolved.** One voice, no shadow, nobody else mentioned. A test keeps it that way.

Test room, "The Nest": **She asks you in** and **The door opening again, as you leave**. The scene is `game/src/core/nestVisit.js`.

## D-157 · Marmalade you can see

**December 27, 2026. Claude's build of what D-101 and D-103 asked for, accepted by Serena from the close-ups.** "Yes, put it into main and send it live." While it was being made she said "Reads funny already, don’t perfect it."

- **Where it is.** On your left sleeve, near the cuff, and on both of the little one's cheeks, round its mouth, on its nose and beside its forehead. Its eyes and mouth are kept clear. If it didn't go in with you, it stays clean.
- **How long it stays.** The rest of that evening, wherever you go. The next time the garden opens you're both clean. Nothing is saved.
- **What it's like.** Amber you can see the wool through, darker at the rim, with bits of peel and a wet shine.
- **Any body.** It's laid on the felt or knitting it's given, so it works on all four animals, Hatchling and Budling, and on the new player and the old doll. The axolotl and bear still use their Hatchlings, bigger, as Budlings. No model file changed.
- **Not known:** how it looks and runs on a phone. It has only been drawn in a desktop browser, in software.

Test room, "The Nest": **Marmalade**. The shapes are in `game/src/core/marmalade.js` and the look is in `game/src/render/marmalade.js`.

## D-158 · The camera keeps hold of someone

**December 27, 2026. Built at Serena's word ("complete the next phase which is 2.4"), from D-089 and D-106. Accepted by Serena on her iPhone the same day.** Of holding on to the Angler: "Yes absolutely it does everything needed, makes it easier to navigate, zoom in, follow and be in control as well as better for taking screen records and screen shots." The pond-side view is the picture she wanted, and the turning speed with nobody held is "Right".

- **Holding on.** A tap on any of the people, your little one, Button, the telescope or a flower you've grown still does what it did, and the view now stays with them as well. It stands back as far as it needs to so you're both in the picture. Drag to circle them, pinch to come closer. A tap on the ground or the sky lets go, and so does walking about seven metres off, sitting down or going indoors.
- **The ring** is running stitch in gold wool. It goes away in Photo mode, and while Button flies or sits on her hat.
- **A clear view.** If you, the little one, a chair or a post is across their face, the view steps round to the nearer clear side and stays there. It never does while your finger is turning it. Trees still fade. So you never fade yourself, which the design had left open.
- **Nobody held.** The same drag turns the view about a quarter less than before, and it takes longer to settle. It tilts only so far down or up. It waits about a second after you set off before drifting behind you, and it no longer spins when you walk toward it.
- **Sitting.** The bench opens on the same view of the water. Drag or use the stick to go right round. From the pond side it stands further back to fit all of you in. If the Angler's rod is across a face, the view shifts until it isn't.
- **Only Stand up gets you up,** on the dock's bench, the Moon Garden's and the chairs by the fire. This replaces "or just walk" in D-145. A tap on something you'd have to walk to does nothing while you sit. **Go inside** in the bottom bar still takes you home.
- **Claude's addition:** from the dock's bench you can tap the frog and lean in to look without getting up. The view comes back by itself.
- **Indoors** the camera still can't go behind the fireside chairs, because the house is open only at the front.
- **The numbers she accepted** are in `HOLD`, `STEADY` and `SEAT` in `game/src/core/hold.js`, and `SLOWER` in `game/src/app/main.js`.

## D-159 · Yarn coils for the player

**December 27, 2026. Serena approved preparation for a separate hair session in 2.3.** This opens the work deferred in [D-148](#d-148--the-player-gets-a-new-body). The hair stays yarn. The shape of the coils, the roots and the spaces between strands must hold up from behind and in Look Closer.

- First prove the Full Afro and Afro puffs from [CH-11](../concept-art/wardrobe/CH-11-collection-r01.png), in natural black and dark brown. Keep the original yarn buns for comparison. Hair, colour and skin are independent.
- The [fitting copy and loose strand samples](../experiments/player-yarn/README.md) are ready for Claude. No hairstyle or game change in this preparation. Judge the first two on the phone before expanding the collection. The Dressing Table stays in 3.7.

## D-160 · Eight skins from one file

**December 27, 2026. Built for 2.3, session 1, and accepted by Serena on her iPhone the same day.** The player's skin is baked once, in Very light. The other seven are that same file redyed on the phone as the player loads, so there is one model, one skin download and one wool for all eight.

- Each tone is fitted so the forehead matches its [CH-10](../concept-art/wardrobe/CH-10-player-base-and-skin-tones.png) swatch in the studio's daylight. The numbers are in `game/src/core/you.js`.
- **The blush lifts as the skin deepens.** Carried over unchanged, Deep's cheeks came out darker than the face, like a shadow. On the sheet they're brighter and rosier. `redye` in `game/src/render/felt-skin.js` lifts them by up to about a fifth on Deep, by a touch on Medium, and not at all on Light or Very light.
- Material, fibre, eye, thread and light numbers are unchanged. **Your skin** is back in the Test room (removed in [D-151](#d-151--a-tidier-test-room)).

## D-161 · The hand closes round the apple

**December 27, 2026. Built for 2.3, session 2. Accepted by Serena on her iPhone, December 28, 2026.** The player's right hand closes round an apple as it's picked up, and opens when it's given away.

- **The apple moved into the palm, with Serena's yes.** She had asked for it to keep its place, but that place was on top of the fingertips, and the thumb stopped 2.5 cm short of it. She was shown both in a picture and chose the palm. It moved about 14 cm. The apple's size and colour and the raised arm are unchanged.
- **The hand:** fingers curled 45 degrees, thumb 29, from the model's open pose. The soft wool gives by up to .018 around the fruit, inside the .02 allowed, so the hand looks wrapped round it. A fit that only touched looked like an apple leaning on a hand. The stem leans forward past the thumb.
- **It can't stick.** Each frame is worked out from open, never from the last frame, and the open pose is written once on letting go. Kneeling and planting then drive the hand themselves. `handPose`, `handTurn` and `closing` are in `game/src/core/you.js`.
- **Your hands** is under You in the Test room.

## D-162 · Live Test room

**December 27, 2026. Founder direction, 1.11.** Starting the garden over for each comparison meant Serena couldn't easily finish the phone checks. Keep D-073's private, disposable garden. Cross the save boundary once on entry and once on exit. Keep the game and camera running while she compares looks, movements, light and weather or visits different places. Start a new pretend garden explicitly for a change of season, a story setup such as hatching, or a fresh run.

**Test room → Test player hands** starts at noon in the autumn orchard with planting enabled. Compare Very light and Deep, then watch the grip loop. Drag to turn and pinch to zoom. Next restores natural hands and folds the controls away. Try the windfalls twice, then tap Test and Next to go to the Moon Garden and plant. Reopen Test to finish. This is the first checklist and still needs Serena's iPhone check.

**Test room → Open live controls** uses the last choices. You has eight swatches and a cycle. Animals offers each family's available movements and markings. Age previews reuse the existing larger hatchling wherever a Budling model is missing. Folk visits residents. World changes light or precipitation. Places jumps within the visit. More holds the full choices by section, restart and the way home. Reset releases poses, camera and playback overrides. It leaves the visit in progress.

Keep one current checklist. Give each step its starting choices, view and one short instruction. Replace it after acceptance without building a history of old versions. A private inspection view does not count as the player's own Look Closer page in 2.3.

## D-163 · Getting dressed, before the egg

**December 27, 2026. Founder direction.** Serena saw that a new player had no chance to choose their look before the hatching: "Player customization and choosing name etc should be the first thing they do no? Like before egg hatching and after birth data? Idk decide and improve it through our Celestial Folkcraft aesthetic. It should also feel accessible and with ease to customize." Nothing here is built.

- **The order is births, [getting dressed](game-design.md#getting-dressed), egg.** The design already had the Dressing Table opening after the births, but another line put the hatching first and the only build row was 3.7, so it was easy to miss. Both are fixed.
- **Why after the births:** they give the name, and the premise comes first. **Why before the egg:** those are your hands on it, and the first person the hatchling sees should already be you.
- **A short version first, the whole table later.** Skin, hair and an outfit now. Everything else, and changing your mind, at the Dressing Nook.
- **The starting look is random across every skin and hairstyle,** so no one kind of person is the default.
- **Three separate jobs:** 2.3 makes the player's body, skins, hands and first yarn hair. 2.17 is choosing them on a first play. 3.7 is changing them later.
- **Still to settle in the build:** the sheet for the window, rug and tray, which needs Serena's approval, and how many hairstyles and outfits the first version holds. The quoted lines are sketches.

## D-164 · Making the hair and clothes

**December 27, 2026. Founder direction.** Serena approved [getting dressed](#d-163--getting-dressed-before-the-egg) and asked whether the plan included making "all the hairs and stuff for the player to select from". It didn't: only the Full Afro and Afro puffs had a place, in 2.3. Nothing here is built.

- **Her approved sheets are the list:** [thirty-six hairstyles, eighteen outfits and the rest](game-design.md#hair-and-clothes-to-choose-from).
- **Hair in two parts.** Twelve styles come with getting dressed (2.18) and the other twenty-four after (3.13). All of it is in before strangers play. Half of the first twelve are Afro-textured styles, so that hair is never the part that comes later.
- **Clothes in two parts.** Six outfits (2.19), then twelve with the shoes, accessories and capes (3.13).
- **Skin, hair and hair colour are never sold.** Being able to look like yourself isn't an extra. Paid clothes, if there are any, come on top of these.
- **Still to settle in the build:** how clothes change on the body, and how much hair and cloth a phone can carry. Only what's being worn should be loaded.

## D-165 · Your own Look Closer page

**December 28, 2026. Built for 2.3, session 3, and accepted by Serena on her iPhone the same day.** Tap yourself and choose Look closer, or press and hold.

- **Your middle is you, and your edges give way.** You stand in the centre of the picture, in front of things. A tap squarely on your head or body finds you. Near your outline, a neighbour wins. Something nearer the camera always wins.
- **Six faces, one for each tap,** from the [CH-10 expressions sheet](../concept-art/wardrobe/CH-10-expressions-r01.png): delighted with a wave, curious, surprised, content, worried, sleepy. They use shapes your face already had, so the model didn't change.
- **The page says only what can be seen:** hair, face, jumper, trousers, shoes, and marmalade while it's on your sleeve. It never reads the garden's record.
- **You have no voice on the page.** Nobody has chosen one, so arriving and tapping are silent.
- **Closing** puts back your size, and the moment of whatever movement you were in. The next frame restores your place, your hand and the apple.
- **Looking closer at yourself** is a Start in the Test room. The offline doll has no page.

## D-166 · The Full Afro and Afro puffs

**December 28, 2026. Built for 2.3, session 4, and accepted by Serena on her iPhone the same day.** The first two styles from [CH-11](../concept-art/wardrobe/CH-11-collection-r01.png), made in yarn on the player's own head. [Beside the sheet](../experiments/player-yarn/look.jpg).

- **Each curl is a short thick rope wound round on itself,** hundreds of them on a rounded shape fitted to the head. The puffs are two balls of the same curls, gathered by twisted strands from a real parting.
- **Hair is a piece of its own,** hung from the head bone. The buns stay inside the body they were made with. The new styles go on a copy of that body without them. A visit downloads only the hair being worn.
- **Style, colour and skin are separate choices.** Dark brown is matched to CH-11's yarn ball and natural black to CH-14's. The buns and their honey brown stay the default, and both new colours work on the buns too.
- **Brows go with the hair, dark brown as on CH-10.** Honey brown and dark brown share one brow, and natural black has a darker one. This also changes the brows in her own garden, where they looked ginger on Deep.
- No material, light or fabric number changed. No Meshy or ElevenLabs credits were spent.

## D-167 · Locs and box braids

**December 28, 2026. Built for 2.18, batch 1.** Accepted by Serena, December 28, 2026: "I already saw the locs and braids and approve." Both are on [CH-11](../concept-art/wardrobe/CH-11-collection-r01.png), page 1. CH-14 has neither. [Beside the sheet](../experiments/player-yarn/look-locs-braids.jpg).

- **A loc is one thick rope of wool, rubbed until no direction is left in it,** with a round end and a slightly uneven width. It has a felt picture of its own. **A braid is three separate strands** that really go over and under each other, drawn in under a band, with a loose end below.
- **Both grow in rows from a middle parting** and from the crown at the back, with lower rows showing between. Each loc or braid is moved aside until it's outside its neighbours and the head.
- **The gold on the sheet is gold thread,** wound round five of the locs and most of the braids. It keeps its colour whatever the hair is dyed.
- **Hanging hair swings.** Eleven pairs of small bones round the head lag when you set off, settle when you stop and fall forward when you kneel. A raised arm moves the hair behind it. With reduced motion it hangs without swinging. The Afro, puffs and buns don't have these bones and don't change.
- No material, light or fabric number changed. No Meshy or ElevenLabs credits were spent.

## D-168 · Build for PlayCanvas

**December 27, 2026. Founder decision.** Keep PlayCanvas. This amends [D-014](#d-014--playcanvas-as-the-production-engine-browser-first). We can spend effort on how the game looks, feels and runs on the phone without also making the renderer easy to replace. Use PlayCanvas directly for presentation wherever it helps. There is no requirement to fit it behind one file or maintain a second, generic way to do the same job.

Keep game rules, content and saves in plain data and code that can run in Node. That makes them easy to test and keeps a garden independent of the drawing machinery. D-014's save protections stand. The browser remains the working build and [D-155](#d-155--the-egg-answers-and-apps-when-its-ready) leaves final distribution open. The [engine audit and handoff](handoff-playcanvas.md) explain where a change could help. No rewrite is planned.

## D-169 · Keep a local copy of the landscape

**December 28, 2026. Founder direction.** In the hosted game, reuse the last landscape when the build, season and seat placement match. The engine lab found that restoring a local copy took less time and temporary memory than rebuilding it in desktop Chromium, with no extra landscape download on the first visit. Keep the generator for a missing or unusable copy. The cache contains scenery only and can be discarded without touching a player's garden. [Checks and limits](handoff-speed.md#reuse-the-landscape-on-repeat-visits).

## D-170 · Give tablets a smaller first picture

**December 28, 2026. Founder approved.** After a ninth-generation iPad refreshed and then reported graphics loss, start large touch screens at up to 900,000 drawing pixels and earn detail back during smooth play. Keep controls, artwork and grass density intact. Reserve close grass buffers only for reachable patches. Keep bounded startup and loss notes in the private test tab. The cause of the device failure remains open. [Evidence and device check](handoff-speed.md#tablet-startup)

## D-171 · Lighter dolls of you and the Angler

**December 28, 2026. Founder accepted.** The game carries light copies of the player, all five hairstyles and the Angler in place of the full ones. Serena couldn't tell them apart in the pictures, then said yes to replacing them everywhere, with the loc tips kept round.

- The full dolls stay in `assets/residents/`, untouched, and are what the next change starts from. The game's copies are in `assets/residents/light/`, made by `game/tools/bake-light.mjs`. A test fails if a full doll changes without its light one.
- Every point kept is where it was, with its own colour, wool and bones. The face, eyes, brows and mouth keep every triangle. No strand is thickened, and no look number changed.
- What goes: about two thirds of the loose wool, always whole strands; the outer of the two fuzz layers on knitting; the old skin fibres the game already hid; and points on hair and cloth that don't change the shape by eye. Locs are held much closer than the other hair because a thick rope shows its corners at the end, and keep more of their loose fibres.
- A much shorter list of triangles over the same points casts the shadow.
- There's nothing to choose any more, so the test room's switch is gone.

- **Later the same day:** Mrs. Birdsong, the Gardener and Juniper too. Serena said yes after seeing full beside light. They keep more than the first two, and edges where cloths meet are pinned.

[Pictures, counts and the phone check](handoff-speed.md#light-dolls), and [the neighbours](handoff-speed.md#light-neighbours).

## D-172 · Cornrows and the short coily crop

**December 28, 2026. Founder approved for the game.** 2.18, batch 2. Serena saw both beside [CH-11](../concept-art/wardrobe/CH-11-collection-r01.png), page 1, with the differences listed, and said: "Put them in game as they are if the triangles or whatever aren't too much." Beside the sheet: [cornrows](../experiments/player-yarn/look-cornrows.jpg), [crop](../experiments/player-yarn/look-crop.jpg).

- **The skin goes all the way over the head** for these two, with whole ears. The accepted styles keep the skin and ears they had. Their wool is grown 2.1 times as much, because there's that much more skin.
- **They were thinned a little more before going in,** compared with the ones she saw and alike except in the closest pinch. Cornrows went from 75,000 triangles to 65,000 and the crop from 113,000 to 81,000. The box braids are 73,000.
- **In the garden on a phone-sized screen,** the whole player with their skin wool is about 198,000 triangles in cornrows, 216,000 in the crop and 174,000 in box braids. Close up the skin wool can reach 189,000 on its own, against 90,000.
- **Changing between these two and the other styles opens the garden again,** because the skin is a different file.
- **A live change of hair colour now gives the true colour.** On every style but the buns, black came out blue and brown came out grey. The dye had taken the style for the buns.
- No Meshy or ElevenLabs credits were spent.
- **Accepted the same day, with a refinement for later.** Serena: "I approve but for this one I want you to make a [note] for a refinement pass later because currently it looks like the doll is balding because the gaps between the braids are too wide."
- **Closer cornrows approved December 28, 2026.** Serena saw [the revised rows beside CH-11](../experiments/player-yarn/cornrows-review/comparison.jpg) on Deep, Light and Very light and said "That did the trick! Approved" The game uses the reviewed 73,099-triangle copy with its matching shade. [Details](handoff-player.md#218--the-first-twelve-hairstyles).

## D-173 · Loose curls and soft waves

**2.18, batch 3.** Serena, December 28, 2026, on [loose curls](../experiments/player-yarn/look-loose-curls-r02.jpg) and [soft waves](../experiments/player-yarn/look-soft-waves-r02.jpg) beside CH-11: “I approve both the loose curls and the soft waves (the r02 pictures).”

- Saved the approved generators, full models, light copies and shadows first in `67fd5422`. At Serena’s request, added two short strands behind the left side of the waves to close the last pinholes. The original strands, dye and rig are intact.
- Both use the bare body and hanging hair movement. Only these two use the r02 shading on direct light so the recesses stay dark. The studio and game share that code. The Test room offers both with all three dyes. The bundled offline doll stays as it was.

## D-174 · Long straight, and hair as a shell

**2.18, batch 4.** Serena, December 29, 2026, on [long straight r02](../experiments/player-yarn/look-straight.jpg) beside CH-11: “Long straight is approved and yes do the same for the Bob”.

- **The shell.** She found 61,564 triangles too heavy for mobile Safari and asked for a low shell with thinner strands on top. Each part of the hair is one closed sheet pressed into strands, with about a third as many loose ones on it. Long straight is 27,010 triangles and can't splay when she kneels. Straight styles start this way from now on.
- **The bob is rebuilt the same way,** 22,472 triangles from 45,869. Serena, the same day: “Approved.”
- **Longer than the sheet, at her word:** down the back to mid-sweater, and to the upper chest in front.
- **Long hair rests on her back.** `hair-sway.js` knows the rest of the back for hair past the shoulder blades. Shorter styles move as before.
- No Meshy or ElevenLabs credits were spent.

## D-175 · Lighter curls, coils, plaits and locs

**2.18.** Serena, December 29, 2026, approving the bob: “Can you reduce triangles as well or something for any of the Afro textures”. **Accepted.** Serena approved the eight lighter styles after trying them on iPhone. She reported two brief pauses while running in Box braids. The cause is unconfirmed.

- **Most of a tight curl can't be seen.** Its back faces the scalp or the next curl. [openness.py](../game/tools/openness.py) measures how much of the outside each triangle can see, and `bake-light.mjs` throws away the hidden ones, roughs out what's only glimpsed down a gap and thins the rest gently. The approved full models are unchanged.
- [Before and after](../experiments/player-yarn/look-lighter.jpg), light triangles: crop 80,983 to 46,236. Box braids 73,352 to 51,660. Cornrows 73,099 to 30,000. Loose curls 63,649 to 51,991. Full Afro 58,747 to 40,802. Puffs 45,616 to 32,944. Soft waves 41,796 to 32,533. Locs 33,034 to 25,196.
- **Not a shell.** A shell suits straight hair. Coils need their gaps and round edges. Thinning them harder (Afro 22,884) left jagged edges and white specks, so it stopped here.
- **Way back:** the earlier light files are at `c069fdf`.

## D-176 · One player and interchangeable hair

**2.3 and 2.18, December 29, 2026.** Serena asked to remove the green sweater doll completely and keep the garden open through hair changes. Both builds start with the lavender player. The neighbours appear when their own models arrive. Authoring keeps only the shared skeleton and five movements in `experiments/resident-rigs/motion.glb`.

Two buns is now a separate piece. All eleven styles share the full scalp and the same body. The eight accepted lighter models and their shadow files are unchanged. **Accepted.** Serena checked the live build on iPhone Safari, December 29, 2026: all 11 hairstyles swap cleanly in place, with no refreshes, no missing yarn and smooth movement. She gave her final approval for long straight and for the hair-swap and old-doll cleanup. The Hair changes checklist is retired.

## D-177 · Fade, shaved head and five more dyes

**2.18, December 29, 2026. Accepted.** Serena, that day, after trying the private build: "I've looked and approved". From her build packet. CH-11 leads for the cuts, the shaved texture and the yarn colours. [Fade](../experiments/player-yarn/look-fade.jpg), [shaved head](../experiments/player-yarn/look-shaved.jpg) and [the five dyes in sun and shade](../experiments/player-yarn/game-new-dyes.jpg).

**Eight colours, not nine.** Honey brown, dark brown and natural black stay as they were. Auburn, honey blonde, silver, lilac and rose join them. This replaces the nine from CH-14.

| | Triangles | Hair file | Shadow file |
| --- | --- | --- | --- |
| Short coily crop | 46,236 | 448,304 B | 19,220 B |
| Fade | 41,215 | 448,748 B | 15,368 B |
| Shaved head | 14,314 | 144,272 B | 452 B |

Fade's hair file is 444 bytes over crop's. With its shadow it's 3,408 under.

- **Clipped wool.** Both wear the whole scalp (D-172) under a thin layer of short hairs that thins hair by hair toward the skin. The fade puts the crop's coils on top.
- **Dyes are set in the garden, not the studio.** The jumper goes from plum in shade to powder pink in sun, and hair shifts as far. The first silver looked steel blue there and the first lilac indigo.
- **Gaps between strands** can now lean toward the dye, so a pale one doesn't go muddy brown. They stay as deep as before. The three old dyes don't use it, and `felt-yarn.js` is unchanged.
- **Different from the sheet:** its shaved head is close to skin colour. Ours is a visible buzz that takes the dye, as the packet asks.
- **Checked:** all 13 styles in all 8 colours, changed live in the hosted build in Chromium: 104 of 104, no reload, no errors, no missing yarn. Shaved head on all eight skins at noon. **Not measured:** speed on her phone, the new dyes at dusk and night.
- **Watch:** the single-page build is about 8 KB under its 16 MiB limit. The next hairstyle won't fit without making room.
- **Way back:** nothing saved changes. Revert the commit and an unknown style falls back to the buns.

## D-178 · Crimson

December 29, 2026, founder direction, 2.18. Crimson joins the eight dyes in D-177. Auburn keeps its brown warmth. Crimson takes its red from the knitted jumper on UI-003, with darker garnet brows and warm shadows between strands. The same yarn, clipped wool and loose fibres take the dye on all 13 styles. **Accepted** by Serena on iPhone Safari, December 29, 2026.

## D-179 · The wardrobe

December 29, 2026, 2.19, kit 1. An outfit is a small model of its own, cut in code on her own 22 bones, and fetched only when it's chosen.

- **Changing:** the new clothes are loaded, checked against her skeleton and drawn once out of sight. Then they go on in one step. If anything fails, or she picks something else first, she keeps what she had on.
- **Her own clothes** are hidden, never altered, so they come back whole. Her shoes stay on with every outfit.
- **Hosted build only.** The single page has a few kilobytes left, so it doesn't offer outfits.
- **Thinning:** `fold` in `bake-light.mjs` keeps rows of points where one bone hands over to the next. Without it, corduroy knees broke into splinters. Use it for the next trousers too.
- **The quilt** is 8% fuller, because both jumpers' hems came through it.
- **Accepted** by Serena on iPhone Safari, December 29, 2026, sweater and wardrobe both. [Her numbers](../experiments/player-outfits/phone-baseline.md) are what later outfits are held to.
- **Kit 2, the Blue Jumpsuit,** was accepted by Serena on iPhone Safari (game-0d1e987f26). The cream tee reaches up under her chin on purpose: five approved hairstyles hang a splinter of wool there that the lavender neckband hides. Any outfit with an open neck has to cover it.
- **Kit 3, Green Overalls,** accepted by Serena on iPhone Safari (game-9838414d0f). The Clothes test waits for a redraw before counting and compares the selected kit directly with each other kit.
- **Kit 4, Star Hoodie,** approved by Serena on iPhone Safari (game-3892e604d5). [Phone report](../experiments/player-outfits/phone-baseline.md).
- **Kit 5, Golden Pinafore.** Serena, December 30, 2026, iPhone Safari (game-9840f3e2f7, ff575c8e) “I approve Golden Pinafore for progression to Kit 6, with a recorded refinement item.” Neck repair accepted. Serena, December 30, 2026, 02:42 PT, iPhone Safari (game-ae2a127ff1): “the new pinafore is approved, neckline fixed.” The repair preserves the square neckline and dress design. Checklist retired, controls retained. [Clothes test report](../experiments/player-outfits/phone-baseline.md#golden-pinafore-neck-repair--219-kit-5). A sleeveless outfit can bring a separate Skin felt bake. Validate its palette against the live skeleton, warm it with the cloth, redye from the original bytes at activation and retire both together. Only the light shadow sees the limb proxy. Separate the skin and strand counts in the Clothes report. [Fitting evidence](handoff-player.md#build-learning--golden-pinafore). [Neck repair evidence](handoff-player.md#neck-repair--golden-pinafore--accepted).
- **Kit 6, Embroidered Cardigan.** Accepted by Serena on iPhone Safari, December 30, 2026, game-113854cf1f. It has the same neck ridge as the Pinafore, hidden by the cloth. She accepts that and doesn't want it repaired. Don't copy its neckline into new clothes. Use the accepted Pinafore fit checks for future exposed necklines. Only the shins need supplementary skin. Each outfit can specify a fibre count, here 1,600. The Pinafore keeps 8,800. Both lined skirts use the existing raised quilt. [Evidence and open obligations](handoff-player.md#build-learning--embroidered-cardigan). No approval of additional repair at the time of Kit 6 acceptance.
- **Closure.** December 30, 2026: Serena expressly marked 2.19 complete after the Pinafore neck repair and Cardigan approvals were recorded. The six outfits and their controls stand; known non-blocking compromises and performance observations remain in the handoff for separately authorised work. Next: 2.17 Getting dressed, starting with a build kit.
- **Way back:** nothing saved changes. Revert the commit and she wears the lavender.

## D-180 · Walking together

**December 30, 2026. Founder approved direction, planned as 2.20 after 2.12.** Serena found the little one follows too close, sits behind her doll, and turns behind her when she tries to look at it, especially in photographs. She wants the relaxed freedom of a companion exploring nearby as when walking a dog off leash. The approved pass gives ordinary walks a more visible, stable side position and comfortable spacing; after a pause the little one can investigate, play or rest nearby according to its chart-derived personality and supported family/stage motions, then catch up when the player walks on. Keep the gentle existing gameplay and camera controls. See [Walking together](game-design.md#walking-together) for scope and acceptance. **Planned, not built.** The 2.12 hold is unchanged. No new animations are mandatory for every family; wildlife- and season-specific additions expand later in Phase 4.

## D-181 · Little activity scenes

**December 30, 2026. Founder-approved direction, planned as 2.21 after 2.20.** Serena clarified that she meant a close, dedicated, direct activity view (her reference was the immediacy of Nintendogs on Nintendo DS), not replicating that game or adding another camera setting. Use the existing Look Closer/rug stage as the foundation for deliberate companion games, gardening, baking, crafting and similar activities: clear unrelated scenery/controls, direct touch, gentle transition, suspend the unneeded world. Selective unloading of scene-only resources must show real memory/return-time benefit on iPhone rather than merely hiding them. Qualify one pilot in 2.21, retain spontaneous garden encounters and accepted 2.10/2.11 logic, reuse the stage for subsequent residents and Moon Garden. See [Little activity scenes](game-design.md#little-activity-scenes). Planned only; 2.12 remains held.

## D-182 · Gardening and something to do together

**December 30, 2026. Founder-approved refinements to 6.2 and 6.4.** Expand planting into a restful, seasonal Moon Garden activity with direct tending, seed collection and arranging flowers; no normal outdoor sowing in frozen winter ground, with appropriate winter plants and sheltered work instead. Keep existing Moon colour, rare double blooms, beds and no-wilt rule. [Gardening with the Gardener](game-design.md#gardening-with-the-gardener). Every named interactable resident needs at least one signature repeatable optional activity, distinguishing residents from Passing Folk, based on their approved personality and place. [Something to do together](game-design.md#something-to-do-together) contains the resident-by-resident direction; Mr. Birdsong's mystery is not altered. Use D-181 where direct play benefits. Build with each resident when dependencies permit; existing character approvals and the original planting review status are unchanged; no implementation or new asset is yet approved.

## D-183 · The settling soundscape

**December 30, 2026. Founder-approved direction for 4.8 and 8.5.** Refine outdoor music AUD-002 to be more soothing, spacious and beautiful in the Celestial Folkcraft language; add quiet, distinct original cottage music AUD-024 beneath the hearth and clock. The game should be a place a player can come just to listen, and equally complete with music off. Use research on music, tempo/pauses, natural sound and variable preferences as design evidence, not medical promises. Review real-world sounds in context, especially the previously accepted hearth and clock; try restrained edits or better candidates under the now-current D-191 routing, and preserve accepted masters/tunes until a replacement passes listening review. Check available ElevenLabs credits and rights before commissioned original music/eligible effects; no spending or generation authorised by this record. [Sound specification, research and audition gates](audio-spec.md#the-settling-soundscape-d-183), [production register](audio-register.json). Preserve Planet, the original opening restoration and open AUD-003. This is a planned refinement only.

## D-184 · Designing cozy play

**December 31, 2026. Founder-approved design guidance, not a new phase.** Serena approved adapting useful gameplay mechanics into a small [project-specific checklist](../governance/gameplay-design.md) rather than installing the external skill: existing systems interacting, optional discoveries, satisfying forgiving feedback/easy repeat, contrasting play with quiet, and useful multipurpose objects. No compulsion, loss-based streaks, jackpot rewards, scarcity pressure or forced competition. Apply when designing or revising in existing scope, especially 2.21, 6.2 and 6.4; preserve the existing design, accepted activities and 2.12 hold. The separate [production-techniques review](../research/production-techniques-review-2026-12-31.md) is research only; no new technology, build or spending approved.

## D-185 · Production refinements

**December 31, 2026. Founder-approved recommendations; scheduled inside existing phases, not a new build assignment.** Following the [production techniques review](../research/production-techniques-review-2026-12-31.md), Serena approved four refinements: (1) qualify the established [rig-ready shape to game mesh](../asset-foundry/README.md#rig-ready-shape-to-game-mesh) on the first missing Bear Budling when 2.12 resumes, prioritising paw/terrain contacts, supported motions and reference fidelity; (2) a bounded real-control synthetic journey to detect stuck movement and broken transitions during 8.8, rerun on the 8.9 candidate, without replacing the Test room or human testers; (3) selective measured memory, loading and texture work in 8.8, keeping [the accepted ASTC compression](texture-review/README.md) baseline and testing new encodings only for a demonstrated bottleneck; (4) location-aware environmental sound and gentle context changes in 4.8, with existing audio buses and D-183 creative limits, using D-191's current production routing. See [speed handoff](handoff-speed.md#bounded-route-and-texture-follow-up-d-185) and [audio specification](audio-spec.md#the-settling-soundscape-d-183) for bounded qualification. No engine migration, destruction system, blanket 60 fps target, new paid dependency or automatic reconstruction of accepted assets. The explicit 2.12 hold, order of work, art/phone acceptance and private deployment rules remain in force. Planning only.

## D-186 · Use the Meshy subscription for the game

**December 31, 2026. Founder clarification.** Serena paid for Meshy for Where Stars Hatch and directed us to fix the habit of skipping it for character meshes. The older selective-use guidance predates the current Premium permission (D-113); the specific no-Meshy rule for controlled player outfits (D-179) does not apply to unrelated character sculpts. The prior [Fox Budling comparison](../research/budlings/fox-budling-pilot.md) found better anatomy in the Meshy draft, though its tail and fused buds needed correction. For a new complex organic character, use approved-view Meshy draft generation by default where the account and references are available, then Blender refinement, retopology, species-specific rigging, clearance and felt under D-185. Reuse proven masters and use Blender-only when it is demonstrably better for the particular asset (or Meshy is unavailable); briefly record why. Preserve controlled garment/hair/procedural routes and all accepted work. Use the included credits under D-113, check balance, keep provenance and report spend; no extra purchases, repeated speculative generations, unassigned assets or new public release. [Authoritative guidance](../governance/making-art.md#hybrid-asset-production). The already assigned Bear is building with this direction; its kit, runtime and phase status are unchanged by this documentation correction.

## D-187 · Bear Budling restart with Claude

**December 31, 2026. Founder direction.** The Codex 2.12 Bear trial stopped at the shape gate; the front-only Meshy task cost 20 included credits but its original download and multi-view upload were blocked in that workspace (HTTP 403). The A/B clay fallbacks were rejected, with an unnatural neck/collar, separate rounded limb masses and incorrect bud form/clearance. Serena directed that these failed meshes and related work be removed from the active repository and that Claude redo the phase from the approved CH-30 art. The failed comparison and scripts are historical evidence at commit `7b01f6f4` only, not reusable masters. Momo recovered the original front-only sculpt separately at no additional generation cost; it is unapproved backup evidence only, not an authorized input to a new build. Replace the Bear packet's visual authoring instructions with a fresh Claude route: verify Meshy upload and original GLB retrieval before generation, use approved multiview references, refine a genuinely faithful organic sculpt in Blender and stop on a blocked transfer or rejected silhouette rather than silently building a primitive fallback. Retain verified species rig, art/phone gates, existing audio, growth and delivery contracts. Other families remain held; 2.12 stays Partly built. No new build or deploy until Serena resumes. [Clean Bear packet](build-packets/2.12-01-bear-budling.md).

## D-188 · Rig for the next movement

**December 31, 2026. Founder-approved production standard, not a new build assignment.** Serena wants characters designed for foreseeable future activities, avoiding the old playable doll's limited articulation and replacement. The current player contract has 22 joints and shared removable clothes/skin, grouped fingers/thumbs and grip anchors, but not individually jointed fingers or a multi-segment spine. The felt Bear, Bunny, Fox and Axolotl Hatchling authoring records report 21, 23, 28 and 28 bones respectively; the older Fox/Bunny Budlings use simpler species rigs. Bone counts are not proof of usable movement. Add a modest [future movement readiness range](../asset-foundry/README.md#future-movement-readiness) to existing articulation gates before surface finishing, including species-appropriate reach, crouch, turn, stretch, rest/rise, contacts and play poses, plus explicit limitations. Preserve editable fitted masters and source rig/weights/attachments. When new player moves are assigned, check the actual move against affected garments and representative hair and attachments; preserve live skeleton compatibility. Do not implement speculative animations or rebuild previously accepted bodies, add universal bones/IK or reopen closed wardrobe approvals. Qualify first on the new Bear when Claude resumes; review simpler legacy Budlings in relevant assigned passes. D-187 hold, Meshy transfer preflight, art and existing founder/device acceptance remain unchanged. No runtime or deployment authorized by this record.

## D-189 · Pose first, measure the movement

**December 31, 2026. Founder-approved, scoped technique refinement.** Following a review of eight suggested 3D repositories, adapt only the useful animation techniques from [Blender Procedural Animation Skill](https://github.com/remi-kailli/blender-procedural-animation-skill) and [Handcraft](https://github.com/kevintngo/handcraft): establish strong key poses before interpolating, check consecutive frames around difficult contact/bend transitions for unintended deformation and drift, and use purposeful grip timing as reference for our actual mitten and paw rigs. Record them in the [Animation Workshop](../research/animation-workshop.md#key-poses-contact-and-grip-timing), integrated with D-188 rather than a separate gate. No installation, external code or animation assets, photorealism target, skeleton replacement, extra agents or film pipeline; no new gameplay assignment, spending or deployment. D-187 Bear hold remains.

## D-190 · Reuse proven tools from A Common Place

**December 31, 2026. Founder approved scoped recommendations after a fresh library review.** Use Khronos glTF Validator (ACP `res-65beb4922a074b6a45f3`), previously exercised in the [D-063 doll packing trial](../research/asset-delivery/README.md), as a repeatable development-only export validation step for newly assigned character assets. Qualify a local pinned version against a known-good export and malformed fixture, retain accepted historical warnings and inspect errors/unsupported checks; no additional runtime dependency or wholesale revalidation of accepted assets. In 2.20, consult Yuka (ACP `res-b7797dcfeb83ca7fb23c`) for smooth arrival, bounded wander and separation concepts, adapting to the existing spherical controller rather than adding its library or another world simulation. [Foundry](../asset-foundry/README.md) and [Walking together](game-design.md#walking-together) record these scopes. Maintain artistic/device gates and D-187 hold. Sound Conservatory is retained as the audio fallback per D-191. No installation, generation, build or deployment now.

## D-191 · ElevenLabs first, Sound Conservatory in reserve

**December 31, 2026. Founder direction.** Serena pays for ElevenLabs and wants its included capability used, rather than laboriously downloading and auditioning each real-world sound. Default to ElevenLabs for newly produced original music and ordinary ambience/effects; use authentic rights-cleared recordings when exact species/acoustic identity matters, otherwise choose the result that sounds convincing in the game. Keep approved masters/effects that already work. Sound Conservatory stays a fallback for scarce credits, inaccessible or unsuitable generation, and recordings needed for fidelity. This supersedes D-057's blanket mandatory real-recording and no-synthetic-substitute rule for ordinary sounds, including earlier Sound Conservatory skill/pilot instructions. The agents verify included credits, rights, provenance, transfers, levels/loops and present a small in-context audition; Serena is not the download coordinator. No new charges, indiscriminate regeneration, replacement before listening acceptance, copying of another work, or unsolicited production. D-055/D-056 exclusions, wildlife eligibility, independent controls, D-183 creative goals and previously accepted recordings/music remain. [Current production routing](audio-spec.md#audio-production-routing-d-191). Applies when an audio assignment is opened, including 4.8 and 8.5; no build, spend or deployment authorized.

## D-192 · Little details that settle into the garden

**December 31, 2026. Founder-approved visual guidance, not an assigned build.** From KyLove (@Kong_Hank)'s ten stylised rendering reference sheets supplied by Serena, adapt the useful principles only: subtle local contact/base shading on a static prop, offline grayscale value checks for readable players/companions/objects in darker scenes, and a quiet thread-like pond waterline with gentle ripples. Restrained edge-weighted celestial glow may inform a future separately assigned effect. Preserve WSH's existing coloured shadow, soft character rim/fill, felt foliage, seasonal particles, approved palettes and lighting. Do not copy reference art, fixed shader constants, sea foam, cel outlines, global saturation changes, combat effects or another engine/effect stack. Qualify small no-extra-pass candidates in 4.1, reuse on new 6.3 places as appropriate, and check readability and actual iPhone performance in 8.8; future celestial effect work follows its existing phase. [Visual development](../asset-foundry/rendering/visual-development.md#subtle-grounding-readable-values-and-quiet-water-d-192) and [garden benchmark](../asset-foundry/rendering/garden-benchmark.md) record acceptance. No work started, no accepted assets reopened, no new spend, build, installation or deployment. D-187 hold unchanged.

## D-193 · A little movement and traces of life

**December 31, 2026. Founder-approved implementation guidance for existing phases.** After reviewing the full transcript of [Stefan 3D AI's visual techniques walkthrough](https://www.youtube.com/watch?v=YKhldkWFodg), carry forward only three useful techniques: slow anchored vertex animation on eligible foliage (4.1/4.2); bounded shared decals or ground marks for the already-planned snowy return and footprint discoveries (4.11/6.6); gentle species-specific secondary motion using the [existing Animation Workshop follow-through plan](../research/animation-workshop.md#how-the-idea-gets-stronger) (2.12 when resumed, 2.20, 5.4). [Visual development](../asset-foundry/rendering/visual-development.md#gentle-wind-and-small-surface-traces-d-193) governs the first two. PBR, procedural moss variation, instanced meadow, restrained lighting and particle paths are already established; maintain existing camera/lighting and felt rather than importing the demonstration's effects stack. No Tripo requirement, new physics system, permanent track history, separate build pass, purchases, external assets, deployment, or reopen of accepted work. Compare proportionately with D-192 and normal device/reduced-motion gates. D-187's Claude-only Bear hold is unchanged.

## D-194 · Keep the rig, improve the movement

**December 31, 2026. Founder-approved, scoped guidance for future assigned work.** From [Can It Code?'s human animation walkthrough](https://youtu.be/7XuwPzNAYts), preserve named shared and species-specific deform skeletons/rest spaces when fitting or retargeting animations, use targeted Blender IK for meaningful contacts and bake to the actual live rig, and measure gait/foot drift before adjusting controller-matched animation in 2.20 and 8.8. The existing walk deliberately travels ahead of its short stride; accepted work is not reopened without a genuine finding. [Animation Workshop](../research/animation-workshop.md#reusable-rigs-placed-contacts-and-clip-sources-d-194), [Asset Foundry](../asset-foundry/README.md#future-movement-readiness) and [Meshy](../research/meshy.md#in-this-project) carry the methods. On a future assigned compatible approved sculpt, evaluate the paid subscription's existing auto-rig as a bounded candidate against the established Blender rig, transferring useful weights only if fit/quality warrants it; no new vendor or blanket auto-rig requirement. Retain [video2rig](https://github.com/canitcode/video2rig) as an unqualified offline motion-authoring reserve for a genuinely difficult custom clip, subject to compute/rights and a single comparison. Human motion tools/UniRig remain reserve, and the 22-joint player, resident shared joints, family anatomy and accepted clothing bind space remain intact. No new dependency, generation, spend, rig migration, deployment or separate pass now. No change to D-187's Claude-only hold.

## D-195 · Moonlit silk and the lantern jetty

**December 31, 2026. Founder-approved artistic refinement, not an assigned build.** The first-built pond and jetty should better express Celestial Folkcraft: soft teal by day, moonlit indigo silk and subtle pearl-like ripple light after dark; weathered carved wood with small engraved stars, warm amber lanterns, moss at the supports, and season-appropriate reeds, felted stones and water lilies. A bioluminescent-water demonstration supplied by Serena inspired the quiet glow, not a simulation or copied visual asset. Integrate within 4.1 with D-192, and use existing accepted aquatic studies as plants are built in 4.2. [Visual development](../asset-foundry/rendering/visual-development.md#moonlit-silk-and-the-lantern-jetty-d-195) specifies the bounded material and phone comparison, preserving all routes, fishing, frog, Angler, pond reflection, camera and seasons. Keep current renderer/material paths and reduced motion; no new phase, required heavy effects, asset generation, spending, gameplay change or deployment now. D-187 hold unchanged.

## D-196 · The map fills in as you explore

**December 31, 2026. Founder-approved refinement to planned 6.1.** Serena liked the original Astral Bloom map's navigation but wants to discover places without the map revealing them first. Replace the undiscovered-destination silhouettes in [The map](game-design.md#the-map) with unillustrated parchment. Actual visits reveal the place's illustration, name and live marker; persist discoveries and offer gentle tappable wayfinding for known destinations only. No spoilers through hidden names, silhouettes, counts or map markers; preserve ordinary movement, one-tap access, the Cartographer's illustrated folio, private saves and the separate Little Universe view. The old prototype is a navigation reference, not a layout or save migration. Keep the map in 6.1 with its normal iPhone review; no new phase, implementation, spending or deployment now. D-187 hold unchanged.

## D-197 · Quiet controls and walking

**December 31, 2026. Founder-approved planned refinement.** Serena compared the old Astral Bloom indoor/outdoor phone HUD with current WSH and noted screen crowding and easier ground-tap walking in the prototype. [Quiet controls and walking](game-design.md#quiet-controls-and-walking) adds a compact collapsible toolbox and optional idle joystick tuck-away while retaining one-tap books, door and eventual map, accessible contextual actions and separate founder controls. Current outdoor `tapAt` only releases focus for blank ground; indoor floor taps already walk, and `game.js` has destination walking, collision detours and jetty waypoints. Extend that single controller, preserve camera/object/gesture priority, seated/interaction/photo guards and normal manual movement cancellation. Audition the prototype's original quiet tap sound for destination acknowledgement under existing Sound Effects mute, with a brief silent-readable stitched marker. New 2.22 is a bounded usability pass before wider exploration, not an engine, navigation or camera overhaul. 1.9, 2.4, 2.5 and accepted gameplay remain accepted; no implementation, art generation, spending or deployment now. 2.12 remains held and 2.14 B remains unfinished for Claude.

**January 2, 2027. Founder review of 2.22.** Serena's iPhone check accepts the controls, movement and mark. The ElevenLabs tap is turned down (too loud, clashing with the music, not ambient) and Astral Bloom's original `sfx.tap()` takes its place, set just under the garden's music. [How it's made and measured](../game/HANDOFF.md#222--quiet-controls-and-walking). Serena's corrected iPhone review later that day: “Done. The tap sound works well and checklist passes. I approve.” 2.22 is accepted; retain permanent controls and retire only its checklist.

## D-198 · The garden follows your day

**December 31, 2026. Founder-approved planned refinement.** In ordinary play, follow local device time and optional coarse-location weather unless switched off. The current code uses accelerated evenings and date-derived symbolic rain/snow, not live local conditions. Preserve the authored first evening; independent sync settings, informed privacy-preserving city/approximate-location choice, clear symbolic fallback when disabled/unavailable, and one resolved day phase/precipitation for lighting and resident/wildlife schedules. Keep seasonal art distinct from live conditions and guarantee access to essential encounters across time/weather choices. Preserve Mrs. Birdsong's existing approximate real lunar phase/telescope and near-full sky cue; no duplicate Moon display. [Design](game-design.md#light-sky-and-sound) and [Living Rhythm](living-rhythm.md#4-shared-scheduling-architecture) govern 4.4–4.7 and sound compatibility (4.8). Provider, data source, licensing, caching and technical qualification await assignment; no new service, precise-location collection, purchases, runtime change or deployment now.

## D-199 · Season-aware residents and clothing

**January 1, 2027. Founder-approved planned refinement.** Every resident has an individual seasonal routine as well as a daily/weather routine. For outdoor and nature-dependent occupations, vary actual work, equipment and shelter as the year turns; preserve year-round access to essential guidance/discoveries and meaningful shared activities. Appropriate warm removable layers rather than four full outfits per resident; preserve accepted Angler winter and Mrs. Birdsong hats, faces, bodies and rigs. Button needs no clothing. The [Living Rhythm seasonal policy](living-rhythm.md#seasonal-lives-and-clothing-d-199) governs 4.7 and 6.2, with 6.4 gardening and 4.5 weather as dependencies. Before each affected kit/pass starts, inventory the already-approved references, identify and obtain missing seasonal outfit, prop and movement/contact art, and include the approved references or no-new-art decision in the packet. Prepare art before mesh/rig/runtime work, without extra approval gates or unnecessary sheets, new houses, spending or new gameplay economy. No changes to current runtime, deployment or phase statuses.

## D-200 · The private Development Room and reusable character previews

**January 1, 2027. Founder-approved production workflow.** Serena accepted the redesigned **Where Stars Hatch · Development Room** on iPhone (lookdev-pbr `eab960dc`, private deploy run [53139456652](https://github.com/sonomaserena/where-stars-hatch/actions/runs/53139456652)). It opens on a lightweight directory: Ready for review, Characters, Places & scenery, Materials and Accepted archive. Preserve existing approved comparisons, reusable materials and bookmarks; no renderer, heavy maps or models at entry. Load the selected stage deliberately, with clear status and Back navigation. Approval is of the room, not blanket acceptance of every underlying asset; no separate quantitative phone performance report.

For new residents and companions use its existing owner-only Characters section, one isolated studio per reviewed, pinned source commit, with the existing private Worker and key. Preserve the separate studio-before-game and in-game founder gates. Keep private candidate pages and every candidate asset away from guest links, and keep exact source commits and editable masters reachable. Follow [the publishing workflow on lookdev-pbr](https://github.com/sonomaserena/where-stars-hatch/blob/lookdev-pbr/experiments/lookdev-room/README.md#publishing-a-resident-or-budling), including explicit adapters for different rigs and focused gate/preview checks. No new per-character Cloudflare Workers, key rotation, separate hosting projects, purchases or deletion of prior previews without Serena's explicit direction. Preview-only work stays on lookdev-pbr. The Axolotl studio is separately approved on `e28db884`; its game integration is a distinct 2.12 checkpoint. This decision changes production workflow only, not runtime, game deployment or phase status.

## D-201 · Budlings hop and flutter; only a Bloom flies

**January 1, 2027. Founder direction.** "Preserve the Fox Budling’s hop and brief unsuccessful flutter attempts, but remove any sustained flight or airborne traversal. Actual flight is reserved for Bloom. Verify the same age restriction across all Budlings". It agrees with the [game design](game-design.md), where a Budling tries to flutter over the puddle and doesn't quite make it.

In the game, a Budling leaves the ground only in one short hop that clears what it's hopping over by about 11 cm and comes down as fast as things fall (`game/src/core/hops.js`). It covers ground on its feet: a pounce is a run, then a last hop of no more than 25 cm. Hopping up to a seat or a step stays. Buds may flutter and never add height or time. It holds for all four families, and `game/test/budling-hops.test.js` checks it. Hatchlings keep their own bounce. Flight, and anything reached by it, is phase 5.4.

## D-202 · A life, not a race

**January 1, 2027. Founder-approved planned refinement.** Serena felt even a week was too short for the companion stages and approved a longer discovery-led progression. [Growing at their own pace](game-design.md#growing-at-their-own-pace) targets roughly one month as a Hatchling and a further two months as a Budling for ordinary casual play, to be validated through actual play; not hard real-time gates. D-016's three-quirk progression is the accepted initial event, not the finished pacing. Broaden readiness using distinct meaningful discoveries and the already-planned cottage, world, resident and companion activities; let a player intentionally choose each transition when ready and remain at their favourite age if desired. Preserve earned milestones, existing saves, free growth, the quilt, cake and party, and accessible solo/shared alternatives. No forced waiting, repetitive chores, attendance, paid skips or new collection economy. New 5.8 goes ahead of Phase 5 transformation builds, with final pacing qualification before outside playtesting (8.9). Design records only; no change to the game, current Budling integration or its approval status.

**Same day, founder-approved addition:** Explain each newly reached age with a small illustrated Bond Book chapter, available again from Look Closer. Show actual stage- and family-specific new abilities and limitations after the reveal, particularly that Budling buds flutter but only Bloom can fly. Introduce new actions gently through existing play; no mandatory tutorial, future-stage spoilers, redundant interface or new progression gate. Fold into 5.8 and verify as each transformation is built.

**Build learning:** A quick prototype quirk milestone proved the growth event, not how long the player lives with each age. Expand the authored discovery routes rather than multiplying timers; measure ordinary session pacing when the relevant encounter content exists. No duration has yet been playtested.

## D-203 · One bed at home

**January 1, 2027. Founder-approved planned refinement.** Serena noticed the purple placeholder cushion by the cottage door and preferred retiring it rather than commissioning another bed, because the indoor companion bed, Mitten Spruce and ordinary outdoor resting already exist. In current main `06fc949c`, `game/src/core/growth.js` defines `CUSHION`, and `game/src/core/game.js` uses it for homeward routing, tuck-in, sleeping and the next-visit awakening. It is not yet removable. [Cottage specification](cottage-spec.md) and [Budling](game-design.md#budling) already require this ritual indoors. In 5.7, complete that migration using the accepted ground-floor companion bed before retiring the outdoor placeholder; verify both growth sleeps as applicable, door/room transitions, age-specific bed/blanket clearance, intentional bedtime, old saves at every pending phase and exactly-once growth/awakening. Reuse the Mitten Spruce, cottage-step favourite and 2.20 natural rest; preserve outdoor egg hatching and return scenes. No separate outdoor bed, seasonal variants, new art requirement or runtime change now. [Build plan](build-plan.md).

## D-204 · Which games come up close

**January 2, 2027. Made while building 2.21 B, set out for Serena with the build, which she accepted the same day.** D-181 asks for the close stage only where touching the thing itself makes the moment better. Going through the remaining garden games:

- **Copycat comes up close.** It is all about two bodies and two faces, and outdoors your own back hides most of it. Up close you touch your own doll to turn it, and you can see the little one get it wrong, look worried, try again and look pleased. Outdoors it ends facing away from you; up close it then turns on round to show you its face.
- **Hide and seek stays outdoors.** The game is which tree, and whether you look the right way. On a rug there is nowhere to hide and nothing to find.
- **Tall step stays outdoors.** It is about one real step up to the real jetty, and only some animals need the push. A rug has no step, and a pretend one would need new art.
- **Somebody in the pond stays outdoors.** Nobody asks you to join in, and the water is the point.

The outdoor Copycat is unchanged, and is the way back if the close one ever fails. This adds no game, reward, art or saved field.

## D-205 · How carrying behaves

**January 2, 2027. Made while building 2.16, for Serena to accept or change with the build.** D-122 and the approved studio settle what carrying looks like. These fill in what they left open:

- **From your arms, bed means a nap.** Tucking in a sleepy little one you carried home never starts growing up, even if it's ready to. The garden cushion still does that, by your choice, until 5.7 (D-203).
- **Nodding off takes about twenty seconds of gentle walking**, with its eyes starting to close after eleven. Standing still doesn't count, so Carry home comes from taking it for a walk.
- **You walk slower with your arms full**, and can't run, climb the stairs, sit down or play. You can still talk to people and go indoors.
- **It can come back out.** Wake it gently, or go outside and it gets up and comes along. Staying home without you belongs to 3.12.

Nothing about carrying is saved, so there is nothing to undo in anyone's garden.

## D-206 · Time together

January 2, 2027, for [affection](game-design.md#affection) (2.15). Routine choices made while building, open to change when Serena tries them.

- **You ask, from the same card as Pick up.** Pat your little one and the card offers **Brush** and **Lie in the grass**. Nothing prompts you, counts it or remembers it, and nothing is lost by never doing either.
- **Habits decide how it takes a brushing.** Its first habit from the charts makes it go soft, show off, get ticklish, or want to play. One that would rather play watches a butterfly and holds still when it lands. That's its personality, and there is no way to fail.
- **Brushing is up close, on the felt rug; lying down stays in the garden.** The clouds are the point of the second one, so the camera lowers and the trees in front of the sky step aside.
- **No lying down in the rain or snow**, or where there isn't room for two. At night there are stars instead of clouds.
- **Brushing is on the hosted page only**, like Copycat. Lying in the grass is in both.

Nothing is saved, so there is nothing to undo in anyone's garden.

## D-207 · A living sky

**January 2, 2027. Founder-approved planned refinement.** Serena wants the garden sky beautiful by day and night and across seasons, with a relaxing magical Celestial Folkcraft sun, moon, stars and clouds. Adopt [A living sky](game-design.md#light-sky-and-sound) within 4.4, borrowing 4.16's layered paper-theatre approach as live, lightweight, independently moving sky elements rather than a fixed video. Preserve D-198 local time/weather, true astronomical sun/moon positions and lunar phase, natural versus symbolic star layers, the telescope, Astral Horizon, seasonal coherence, 2.15 cloud-watching shapes and comfortable readable lighting with reduced-motion alternatives. The accepted SKY-001, SKY-002, LGT-001 and LGT-002 studies already cover the visual direction; identify any missing production layers only at the assigned phase, with a matched Development Room comparison. No new video, art campaign, phase, paid work or runtime sky change now. 4.4 remains Partly built and the accepted Planet overlay remains separate.

## D-208 · What you hear through the Nest's wall

**January 2, 2027. Made while building 2.9's kettle and spoon, accepted by Serena on her iPhone the same day.** D-156 settled the visit, and left these two sounds to the captions alone.

- **Once each, and never under her voice.** The kettle starts with its own caption and has gone before she murmurs. The spoon waits until the murmur is over.
- **As quiet as she is.** Both peak level with her muffled murmur, about 6 dB softer than the walking tap Serena accepted. The first tap was turned down for being too loud, so these start low.
- **The spoon is less muffled than she is.** A wall as thick as the one on her voice would swallow a spoon whole. Hers hasn't changed.
- **Saying goodnight ends them,** over about half a second, and anything still to come never starts.

Nothing is saved. To make either softer or louder, change its one number in `CUES`, `game/src/platform/audio.js`. To take them out again, remove `sound` from the two lines in `content.js`.

**Founder acceptance, January 2, 2027:** Serena completed the listening checklist and approved both effects. Phase 2.9 is Done; no further phone measurements required. The separately recorded invitation/knitting timing fault remains a maintenance item, not a failed sound check.

## D-209 · The two stars on the door

**January 2, 2027. Accepted by Serena on iPhone.** The five-check Test our door review passed at `963aa6ef`; her approval closes 3.2. Permanent comparisons remain. [The pair's emblem](game-design.md#the-pairs-emblem) asks for two star marks from the charts' elements and aspect types. The [build packet](build-packets/3.2-3.3-finishing-the-cottage.md) proposed how, and this is what was built.

- **The large star is the first person's and the small one the second's**, in the egg's four colours, from each person's strongest element. The gold stays all the way round both.
- **One point of each star is brighter.** It shows which kind of aspect the two charts make most often: the top for conjunctions, then round to the left for sextiles, squares, trines and oppositions. The small star mirrors the large. A tie goes to the first in that order.
- **No kind of aspect looks better than another.** Each only moves the light to a different point.
- **Plain gold when a chart is missing.** With an unknown birth time, contacts that depend on the hour don't count. With none left, no point is brighter.
- **Across the garden only the colour carries.** At the farthest distance the bright point is left out.

Most pairs will see one of the two lower points lit: of 400 made-up couples, 155 came out as squares and 158 as trines, because those can form on either side of the sky and have a wide reach. Butter yellow is the nearest of the four to the gold edge, so an air person's star is the quietest change.

It's worked out on the device each time and never saved, so there is nothing to undo in anyone's garden. To go back to gold, return null from `emblemOf` in `game/src/core/pair-emblem.js`.

## D-210 · Tea at home, and the cottage's last fittings

**January 2, 2027. Accepted.** Serena, on her iPhone: "Test checklist successful." In the same message she found the room cramped, near the new things by the fire and at the kitchen table; that is [D-211](#d-211--a-roomier-cottage-walked-before-its-built). Checkpoint B of the [build packet](build-packets/3.2-3.3-finishing-the-cottage.md), for the day-one kitchen and storage in the [cottage specification](cottage-spec.md).

- **Tea is made by looking at the kitchen.** Make tea and Step back are both there from then on. You walk over to the table if you aren't at it, then hold a finger on the ring round the nearest cup until it fills. Letting go only pauses it. A tap on the ring, or Pour it for me, does the whole pour. All of them end the same way: steam, and "Tea is ready."
- **Hold, not trace.** The packet asked for a forgiving gesture over the cup. Holding needs no path to follow and can't be done wrongly.
- **Nothing is kept.** No drinking, no reward, no count, nothing in the save. Anything else you do ends it: stepping back, walking, a chair, the stairs, bed, your little one, Photo, leaving, or switching away from the page.
- **The cup carries the cue.** On an upright phone the kettle is usually out of the kitchen view, so its steam is extra.

The fittings that fit, all built from the cottage's own wood, willow, linen and brass:

- **Log basket**, smaller than the sheet's. The gap between the stove and the brick pier is about 25 cm and the sheet's basket is about 39 cm, so this one is 27 cm across and stands on the slab at the stove's front left corner, beside the yarn.
- **Two personal shelves**, empty, one over each bed on the loft's low wall.
- **Letter board**, empty, 64 by 48 cm where the plan had 80 by 60. The planned place at 307° is on the part of the wall that comes away whenever you look in, and would also hit the arched window's frame. It hangs at 292° instead, between the reading lamp and the picture rail.

**Left out, for Serena to decide: the reading-wall shelf** planned under the letter board. At 307° nobody would ever see it. On the wall that stays, it would hit the lampshade, or hang at head height over floor you can walk on, or run into the picture rail. Fitting it means moving the lamp, and accepted furniture doesn't move without her. Default: leave it out.

To undo the tea, take `room:tea` out of `action()` in `game/src/core/rooms.js`. To undo the fittings, remove their PLACES entries in `experiments/lookdev-room/cottage-things.js` and bake again. No garden is affected either way.

## D-211 · A roomier cottage, walked before it's built

**January 2, 2027. Approved by Serena:** "I approve your recommendations." Playing 3.3 on her iPhone she felt "a little cramped", with things close together that "catch on other ends making it hard to move between them like the new objects by the fireplace and the kitchen table", as the companion's bed and the stairs once did (D-135). She asked whether the cottage is big enough for what's in it and what's planned. Amends the 7 metres in [D-062](#d-062--the-cottage-is-sized-for-its-furniture-and-the-blueprint-leads).

**What was measured.** Read from the collision code at `8846ae2a`, and repeatable with `node game/tools/cottage-gaps.mjs`. These are estimates on a 3 cm grid, not phone results.

| Inside, across | Floor with 70 cm clear | Tightest gap: door to kitchen | Door to fire | Door to stairs |
| --- | ---: | ---: | ---: | ---: |
| 7 m, as built | 21% | 52 cm | 52 cm | 48 cm |
| 7.5 m | 27% | 66 cm | 66 cm | 98 cm |
| 8 m | 33% | 82 cm | 92 cm | 114 cm |
| 8.5 m | 38% | 82 cm | 116 cm | 158 cm |

- [Blueprint r02](../concept-art/engine/plans/ARC-001-blueprint-r02.md) asks for 90 cm on every way through. The room was sized by how much wall the furniture needs, and the middle filled up afterwards.
- The table and left armchair are 25 cm apart. The log basket is 4 cm from the yarn basket. It closed no floor, because the hearthstone already stops you there, but that corner was already tight.
- Rearranging alone, with the poufs gone, the table pushed back, its chairs tucked and the armchairs moved, reaches about 75 to 85 cm. Not chosen: it loses the poufs, crowds the kitchen and still misses 90.

**The recommendation she approved.**

1. About **8 metres across inside**, a third more floor. Much past that the kitchen gap stops improving and the room starts to feel like a hall.
2. Every piece of furniture stays. Things along the wall move out with it. A small nudge to the middle pieces is expected to close the last few centimetres to 90.
3. **Walk it first.** A plain 8-metre room in the Test room, with simple walls and the real furniture, beside today's room. The real cottage stays as it is until she has felt the difference and said yes.
4. Do it before 3.4 to 3.12 put more in the room. Most of those hang on walls or use what's there, so the pressure is bodies: a grown companion with its wings open, a second person, somewhere to stand and dress.

**Not settled.** The outside would grow by about a seventh. How that sits with the paths, the Moon Garden, the Starpost and the cottage's level ground hasn't been checked. No new concept art or spending is expected.

**Who does what.** Codex writes the build kit into the existing [cottage packet](build-packets/3.2-3.3-finishing-the-cottage.md), and Claude builds from it in a new session.
