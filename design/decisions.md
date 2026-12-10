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
