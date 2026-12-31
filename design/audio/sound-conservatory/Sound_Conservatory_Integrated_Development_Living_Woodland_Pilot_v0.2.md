# The Sound Conservatory — Integrated Development & Living Woodland Pilot Plan

**Routing update, December 31, 2026:** [D-191](../../audio-spec.md#audio-production-routing-d-191) supersedes the recording-only default in this historical pilot. ElevenLabs first for ordinary new effects and original music; use this recordings workflow only if needed for exact fidelity, scarce credits, unavailable/unsuitable generation or an explicitly assigned recording. Preserve approved recordings, receipts and listening evidence; the agent handles downloads and processing.

**Version 0.2 · 14 December 2026 (Pacific time)**  
Where Stars Hatch | The Sound of Little Stars | Phase 4B — Audio Identity  
**Status:** Founder-approved direction; implementation and creative acceptance open.  
**Owner:** Serena Sonoma | First practical assignment: Round 4A — The Morning Coo

## 01 / Executive direction

Develop the Sound Conservatory and Sonic Perception Bridge through real audio production for Where Stars Hatch. The first pilot shall deliver a small listening room of reproducible mourning dove and gentle birdsong studies, supported by source provenance, signal evidence and founder feedback. The pilot exercises the early milestones without declaring entire milestones complete. Preserve the accepted musical identity, Hearthspeech foundation and D-032 audio requirements.

| Working priority | Outcome |
|---|---|
| Primary | Round 4 — The Living Woodland: develop a gentle, living environmental sound identity. |
| Supporting | Establish the smallest useful Conservatory workflow and Bridge evidence pipeline. |
| Reference | Use A Common Place and The Skills Book to discover and adapt existing capabilities. |
| Deferred | Full workshop platform, independent Bridge repository, advanced models, broad automation and later listening rounds. |

**Success at the first checkpoint:** Serena can hear comparable original and adapted candidates in isolation and garden context; each candidate has an inspectable source, rights record, recipe and evidence. She can select, refine or reject it. The result is archived, and an approved experimental asset can be prepared for later production authorization.

**Authorization boundary.** Founder approval of the discovery recommendations establishes the working direction for this plan. This release is a planning deliverable only: it does not create repositories, install dependencies, download recordings, launch agents, incur charges, modify the game or declare any audio approved. Subsequent implementation must follow the scoped assignment and preserve approval gates. No paid inference, recurring automation or independent agents are included in the pilot. Unclear rights or unavailable tools block the affected action; they do not justify substituting fabricated evidence.

**Reading map:** 02 Architecture · 03 Registers and rights · 04 Reuse decisions · 05 Skills · 06 Integrated roadmap · 07 Round 4 · 08 Pilot execution · 09 Evidence and listening · 10 Gates, decisions and handoff.

<!-- PAGE -->
## 02 / Architecture and ownership

Preserve SC-ARCH-001: the playable game remains independently runnable. Research files, unapproved audio and analysis remain outside its runtime and production asset paths. A Common Place is a reference vault, not a runtime dependency.

| Location | Authority and contents |
|---|---|
| Where Stars Hatch | Canonical audio requirements, D-032–D-034, Founder Sonic Atlas, approved assets and production implementation. |
| Concept Art Studio | Separate visual R&D and founder visual review; existing responsibilities unchanged. |
| Sound Conservatory | Proposed private audio R&D repository; external-source index, candidate/experiment records, processing, listening, provenance and archive. |
| Sonic Perception Bridge | Modular subsystem inside Conservatory; acoustic analysis, Sonic Lexicon, Founder’s Ear, portable evidence. |
| A Common Place | Public source vault and Skills Book; permitted research references and upstream snapshots only. |

**Transfer contract:** game requirement → discovery and rights check → preserved source or original synthesis → versioned processing → signal analysis → founder listening → archived decision → approved production export (when separately authorized) → game import and device tests.

**Proposed repository skeleton** (validate name, visibility and access before initialization):

```text
sound-conservatory/
  README.md                   # mandate, navigation and boundaries
  docs/                       # plans, decisions, progress, handoff
  registers/                  # requirements refs, sources, candidates
  workshop/                   # processing and reproducible recipes
  bridge/                     # independent analysis and record schema
  listening/                  # pilot manifests and listening interface
  archive/                    # evidence indexes, approvals, export manifests
  tests/                      # technical, rights and schema checks
```

Store code, compact metadata and reproducible recipes in Git. Use approved external storage for large recordings and experimental libraries; record immutable file hashes and access references. Keep raw files out of the public vault unless redistribution is explicitly permitted. Keep large-source storage provider, quotas, retention and exact export codecs open until feasibility is checked. Bridge code may not depend on game runtime or private host-specific APIs; exchange versioned records and files. Extraction is deferred until practical validation and owner authorization demonstrate a clean separation.

**Current-state limitation:** the proposed `sonomaserena/sound-conservatory` path returned 404 during discovery; existence under another name or inaccessible private access was not established. Inspect authorized repositories before creating or duplicating one.

<!-- PAGE -->
## 03 / Registers, identity and rights

The game register contains 19 canonical audio requirement families, including music, environmental ambience, SFX and voices. Round 4 uses AUD-004–011 and AUD-014. The attached source registry contains 51 catalog records; A Common Place’s expanded index contains 60 primary resource records (51 original, four SUP records and five SPB leads). These are source references, not 60 approved audio assets. Preserve both source histories.

| Namespace | Example | Ownership |
|---|---|---|
| AUD | AUD-004 | Existing game requirement; never renumber |
| SRC | SRC-022 | Conservatory source reference; legacy AUD-022 in source registry |
| CAN | CAN-0001 | Individual recording or generated candidate |
| EXP | EXP-0001 | Versioned comparison or processing experiment |
| RCP | RCP-0001 | Reproducible processing or synthesis recipe |
| SIR | SIR-0001 | Sonic Identity Record, linked to candidate version |

**Migration rule.** Map the 51 original source IDs to SRC-001–051, retaining original IDs and provenance. Propose SRC-052–055 for SUP-01–04 and SRC-056–060 for SPB-01–05, subject to index reconciliation; do not overwrite historic source records. Store an explicit legacy namespace, e.g., `source-registry-v1:AUD-022`; never resolve an unqualified legacy AUD ID as a source. Validate unique IDs and referential integrity. Example: game AUD-004 → SRC-022 (TRP recording) → candidate → recipe → evidence → founder decision. The example is a proposed linkage, not a real candidate record.

**Minimum register fields:** stable ID, parent requirement/source, title, creator, source URL or pinned upstream revision, exact license and evidence date, rights decision, original/derivative SHA-256, file location, format, duration, ecological context, recipe/version, measured features, audition status, founder decision and export history. For generated audio add code version, seed, parameters and runtime; for third-party audio preserve attribution and modification lineage. A source can yield many candidates; a candidate can have many derivatives.

| Rights disposition | Handling |
|---|---|
| Verified CC0/public domain | Eligible for evaluation and use within verified terms. |
| CC BY / CC BY-SA | Preserve attribution; examine share-alike obligations for adaptations and distribution. |
| NC, ND, unclear or custom | Reference-only or blocked until intended processing, commercial use, redistribution and any AI analysis are explicitly permitted. |
| Code, datasets, model weights | Verify separately from rendered audio; keep upstream notices. |

Sonniss remains external-only absent appropriate rights for workshop ingestion or AI use. No technical metadata, accessibility or catalog inclusion proves rights clearance. Validate each recording and intended use before acquisition/processing; never bulk-import an archive just because it is indexed.

<!-- PAGE -->
## 04 / Resource reuse decisions

Apply Reuse First: inspect internal tools, compare alternatives, record USE / ADAPT / HARVEST / HOLD decisions before introducing dependencies. The following dispositions are planning recommendations approved in principle; pin versions, check dependencies and licenses, and validate in isolation before adoption.

| Resource and local evidence | Proposed disposition / contribution |
|---|---|
| FoleyKit — acquired snapshot; MIT code, CC0 rendered audio per LICENSE-SOUNDS.md | ADAPT / TRIAL. Parameterized synthesis, seeded variants, tags, timing/loudness metadata, loop and click checks. Start with a few nature recipes. No bundled WAV bank. |
| BirdScape — acquired MIT snapshot; app contains placeholders | HARVEST. Ecological context and location/species relationships; no claim of working sound generation. Do not require eBird keys or NatureLM-audio. |
| FFmpeg + FFprobe | TRIAL. Inspect and render to new files, trim, filter, level-match, convert and validate outputs. Check local version and supported filters/codecs. |
| Librosa | TRIAL. Reproducible spectral, temporal and pitch/envelope features. Validate pitch only where meaningful. |
| AudioCommons Timbral Models | ASSESS. Candidate perceptual predictions; assess dependencies, license, calibration and cost before trial. |
| Essentia | ASSESS. Broader acoustic/music feature extraction; inspect applicable license and distribution constraints. |
| LAION CLAP; Perceptual Sound Browser | HOLD / STUDY. Later semantic retrieval and perceptual browsing design; no models downloaded. |
| Birdwatch, Blanket, AmbientSounds (both indexed variants), PlinkFX, Open Game SFX Index, Free SFX Library | ASSESS selectively. Recording discovery, ambience, scheduling, Foley and metadata patterns; external leads, not acquired dependencies. |

**Direct recipe shortlist:** `nature.songbirds`, `nature.distant_birds`, `nature.owl_hoot`, `nature.frogs`, `nature.night_insects`, `nature.bees`, `nature.bee_fly_by`, `nature.breeze_grass`, `nature.wind_in_pines`, `nature.wind_in_leaves`, `nature.lake_lapping`, `nature.trickle`, `nature.wings_flap`. FoleyKit source was inspected; none of these sounds has been auditioned or qualified in this review. Use authentic references for recognizable species; synthetic owl/bird sounds are comparisons, not verified species recordings. Fireplace, embers and footsteps belong to later Round 5; railway sources to Round 7.

**Reuse within the game first:** existing `game/src/platform/audio.js` includes audio families identified by the register. Preserve accepted garden music and Hearthspeech; evaluate existing frog croak and other reusable material before replacing it. No new runtime engine, service or dependency is presumed necessary.

<!-- PAGE -->
## 05 / Skills Book application map

Use on-demand capabilities from The Skills Book v1.0. Consult the source skill and relevant supporting references before adapting instructions; catalog inspection is not empirical qualification. No new plugins or permanent skill bundles are needed to conduct this pilot.

| Skill entry | How to apply / adapt it |
|---|---|
| ACP-171 Reuse First | Use before technical decisions; document what to use, adapt, harvest or build. |
| ACP-204 FFmpeg Expert | Use source-preserving media intake, exact commands, bounded signal evidence, new output paths and decode/consumer tests. |
| ACP-017 Research Methodology | Use evidence-led source discovery, ecological research and source-to-claim records; keep rights separate. |
| ACP-030 Verification Methodology | Use explicit pass/fail/blocked evidence for technical and acceptance gates. |
| ACP-016 Ontology Engineering | Adapt to a lightweight Sonic Lexicon: distinguish term, acoustic hypothesis, evidence and founder-confirmed meaning. |
| ACP-093 Product Experimentation | Adapt to matched, level-aware founder listening; isolate variables and record decisions without formal statistical claims. |
| ACP-077 Artifact Pyramids | Adapt to concise listening brief → analysis → raw source/recipe evidence. Keep links and progressive retrieval. |
| ACP-115 Data Scientist | Adapt to descriptive relationships between features and preferences; avoid overfitting sparse single-listener data. |
| ACP-167 Training Data Annotation | Adapt consistent labels for subjective feedback and uncertainty; no model training authorized. |
| ACP-070 Product Design & UX | Adapt a tablet-friendly, accessible listening room and controls; test on target device. |
| ACP-041 Open Knowledge Format | Adapt readable + structured portable Sonic Identity Records. |
| ACP-044 Workflow Architect | Defer packaging until recurring workflows have been observed and validated; no Hermes or independent-agent dependency. |

**Operational roles, not new agents.** The existing Conservatory plan names Sound Archivist, Field Naturalist, Sound Artisan, Foley Specialist, Acoustic Engineer and Rights Guardian. In the pilot, these are responsibilities handled by the current collaborating session or authorized human reviewers. Serena retains creative approval. A source rights reviewer records evidence and unresolved restrictions; technical validation records measurements; the founder’s listening judgments remain separately attributed.

**Skill-to-Bridge loop:** record exact subjective observation → use Ontology Engineering to formulate several plausible acoustic explanations → use FFmpeg/Librosa to measure relevant features → compare observations descriptively → use Product Experimentation to create bounded alternatives → listen and record the decision. A single adjective may have multiple causes. Do not assign numeric preference values without founder input or measured evidence.

<!-- PAGE -->
## 06 / Integrated milestone and phase roadmap

Retain the original Conservatory M0–M8 and Bridge P0–P6 sequence. The gates below operationalize the source roadmap; they are proposed evidence requirements, not previously achieved results. A pilot can exercise multiple milestones without formally closing them.

| Conservatory milestone | Intended deliverable and closure evidence |
|---|---|
| M0 Architecture/governance | Verified private repo or approved workspace; documented authority, rights, storage and approval boundaries. |
| M1 Source Observatory | Reconciled 60-reference index, legacy mappings, provenance and coverage; unresolved leads flagged. |
| M2 Master Audio Register | Canonical game references reconciled, unique IDs, relationships and synchronization tests. |
| M3 Discovery and licensing | Traceable candidates, individual rights evidence, recorded exclusions and selective retrieval. |
| M4 Soundcraft toolkit | Reproducible versioned recipes; preserved originals; decode, loop, level and integrity tests. |
| M5 Browser workshop/listening | Actual playback and accessible comparison controls tested on phone/tablet; founder feedback retained. |
| M6 Environment simulator | Habitat/time/season/weather eligibility, bounded concurrency, quiet gaps and indoor/distance rules tested. |
| M7 Export and game integration | Founder-approved production assets with metadata; game import, lifecycle, accessibility and regression tests. |
| M8 Automation | Explicit owner approval and demonstrated reliable workflow, cost and permissions; deferred. |

| Bridge phase | Intended evidence |
|---|---|
| P0 Research | Tool and research comparison; rights, runtime and limitations documented. |
| P1 Lexicon | Versioned vocabulary, alternative acoustic hypotheses and exact founder observations. |
| P2 Analysis | Reproducible waveform/spectrogram/envelope; pitch when meaningful; units and tool settings. |
| P3 Calibration | Analyze actual earlier Hearthspeech references against preserved founder feedback; no reconstructed evidence substituted. |
| P4 Founder’s Ear | Controlled listening comparisons and persistent preference records. |
| P5 Music | Musical grammar and reference comparison; later, preserve accepted music. |
| P6 Integration | Portable SIR exchange, processing lineage and tested Conservatory handoff. |

**Pilot mapping:** Round 4A exercises M0–M5 and P0–P2/P4/P6 on a narrow slice. P3 remains an independent calibration requirement using actual Hearthspeech evidence. M6–M8, P5 and standalone extraction are not required to produce the first listening room. Record evidence and open gates rather than claiming completion by association.

<!-- PAGE -->
## 07 / Round 4 — The Living Woodland

The Founder Sonic Atlas defines Round 4 as AUD-004–011 and AUD-014. The following five subdivisions are founder-approved planning direction; exact candidates, treatments and timings remain open until listening and implementation tests.

| Study | Canonical game requirement | Listening objective |
|---|---|---|
| 4A The Morning Coo | AUD-004 mourning dove, AUD-005 gentle birdsong | Authentic call, warm and rounded treatments, intermittent garden presence. |
| 4B The Woodland Breath | AUD-006 wind/leaves, AUD-011 water/reeds | Gentle, changing foliage and pond textures; compare natural and procedural layers. |
| 4C The Little Lives | AUD-007 daytime insects, AUD-014 wings | Soft localized bees, wingbeats and tiny encounters without persistent buzzing. |
| 4D The Evening Chorus | AUD-008 frogs, AUD-009 crickets, AUD-010 owls, AUD-014 nocturnal insects | Dusk and night presence, species choices, quiet gaps and distance. |
| 4E The Living Woodland | Contextual review of Round 4 families | Test candidate combinations against accepted music and Hearthspeech; retain Round 8 for full composition. |

**Daily acoustic rhythm.** Dawn: The Morning Coo, sparse birds and breeze. Day: The Woodland Hum, occasional birds, bees, leaves and pond water. Dusk: The Evening Chorus, frogs and season-eligible crickets, daytime birds quieten. Night: The Midnight Hoot, sparse owls and nocturnal wildlife. The Midnight Railway remains a separate scheduled event in Round 7; do not add train ambience here.

**Creative direction:** Storybook Naturalism is the preferred proposed territory for identifiable wildlife: authentic recordings, softened and situated in space. Compare minimally treated originals with adapted sound and, where informative, procedural equivalents. Preserve Celestial Folkcraft warmth, intimacy and nostalgia. Avoid piercing chirps, aggressive transients, loud or constant layers, synthetic calls presented as verified species, or sounds implying wildlife that is ineligible under Living Rhythm.

**Production constraints from D-032:** sparse environment layer, stable eligibility based on habitat/time/season/weather, gentle distance falloff and indoor attenuation, bounded simultaneous sources, long quiet gaps and lower competition during dialogue. Preserve independent Music, Ambience, Sound Effects and Voices controls and silent play. No scene, species or schedule changes are authorized by an audition. Exact timing, levels and ecology must be reconciled against actual game rules before implementation.

**Later rounds remain open:** 5 Sounds of Home (hearth, clock, footsteps, interactions); 6 Celestial Enchantment; 7 Midnight Railway; 8 Soundscape Composition; 9 Founder Sonic Atlas closeout. Round 3 creative exploration remains closed, with production and evidence custody separately tracked.

<!-- PAGE -->
## 08 / Pilot work order — Round 4A

**Goal:** present a small, high-quality listening room for mourning dove and gentle woodland birds. Start with a maximum of three meaningful dove alternatives and one complementary birdsong study; refine only when feedback warrants it. This is a proposed pilot cap, not a requirement to fill every slot or settle the entire woodland.

| Sequence | Work and observable output |
|---|---|
| 1. Establish baseline | Read current game audio spec/register, Founder Sonic Atlas, Living Rhythm and existing audio implementation. Record pinned commits; reconcile AUD-004/005 and preserve accepted mix references. Confirm approved private workspace. |
| 2. Discover | Inspect existing source registry and candidate pages; prioritize the TRP mourning dove (SRC-022 proposed mapping), Wikimedia variants and Cornell species reference. Inspect FoleyKit songbirds/distant birds. Record rights, creator, URL, intended use and exclusions. |
| 3. Acquire selectively | Retrieve only verified permitted source files into controlled storage; preserve original bytes/hash. Reference-only material stays linked. If no permissible authentic source is available, stop that branch and offer a documented alternative. |
| 4. Process | Choose a clean coo segment without unsuitable background; prepare minimally treated reference A and softened Storybook Naturalism B from the same source when feasible. Optional C is a meaningful alternative recording/treatment or original procedural comparison clearly labeled. Prepare one gentle birdsong comparison. |
| 5. Analyze | Record format, duration, peak, loudness method, spectrum, envelope, pitch contour where reliable, waveform/spectrogram and processing parameters. Preserve exact commands and versions. Check level matching for isolated comparison; use separately documented contextual mix. |
| 6. Present | Deliver browser-friendly, manually triggered playback, comparable labels, isolated samples and matched garden excerpts using the actual accepted music/voice reference if available. Disclose offline reconstruction vs runtime capture. Include a quiet/context-only baseline. |
| 7. Review | Serena selects Love / Like / Refine / Reject and optional observations, with an explicit preferred variant or no selection. Preserve exact feedback and device/context if volunteered. No artificial score or automatic promotion. |
| 8. Archive | Save originals, derivatives, recipe, measurements, preview, source records, feedback, decision and hash manifest. Mark selected candidate creative-approved only if explicitly accepted; otherwise refine, defer or reject. |

**Candidate leads:** Freesound TRP sound 616946 (prior review reported CC0; recheck at acquisition); Wikimedia mourning dove vocalizations and XC128006 (verify attribution/share-alike); Cornell mourning dove page (reference-only unless reuse permission); FoleyKit nature recipes for original synthesis. The Toronto field recording may include urban background. No recording has been downloaded or auditioned for this plan.

<!-- PAGE -->
## 09 / Sonic evidence and founder listening

The Bridge translates listening observations into testable acoustic hypotheses and portable references. Preserve the four evidence representations from the v0.1 plan: waveform, spectrogram, pitch contour and amplitude envelope. Mark unreliable or inapplicable measurements as such (e.g., pitch for noisy textures). Do not equate a waveform, model output or spectrogram with human hearing.

| Sonic Identity Record | Minimum pilot fields |
|---|---|
| Identity and lineage | SIR ID/version; AUD, SRC, CAN, EXP, RCP links; source and derivative hashes; rights disposition. |
| Signal evidence | Duration, sample rate, channels, peak, loudness and method; relevant spectral/temporal features; units, tool/version/settings; plot references. |
| Perceptual hypotheses | Terms, plausible acoustic mechanisms, method and uncertainty; model predictions only if actually computed. |
| Semantic/artistic context | Species or source confidence, sound family, location, day phase, aesthetic intention, known limitations. |
| Founder observations | Exact feedback, comparison IDs, timestamp, listening device/context if supplied, preference and decision. |
| Reproducibility | Recipe, seed if applicable, input/output hash, command/config, rejected alternatives and history. |

**Lexicon starter:** warm (possible fuller low-mid balance), sharp (upper-frequency prominence and/or abrupt attack), distant (level, spectral and spatial cues), organic (timing or intensity variation), nostalgic (personal association), overpowering (level or masking). These are hypotheses, not calibrated definitions. Start with a small glossary and expand only from actual observations.

**Listening design:** use the same excerpt and playback context for comparable variants. Avoid gain differences masquerading as preference; match levels using an explicit method and report any residual differences. Preserve separate intended in-game mix settings. Compare one treatment at a time when practical, allow replay and quiet gaps, no autoplay, provide pause/volume controls and text identifiers. Keep the feedback brief; free text is optional. Informal founder comparisons are not formal MUSHRA-compliant experiments.

**Hearthspeech calibration:** retain approved Woodland Brook foundation, Round 3B acoustic direction and D-053 mix reference. The documented +1 dB garden, +7 dB voice, 6.5 dB speech duck and 5.5 dB dip at 800 Hz are existing contextual references, not universal settings for new ambience. Use exact archived audio if available; record gaps in custody. P3 cannot close from screenshots, reconstructed clips or descriptions alone.

**Portable handoff:** readable Markdown or equivalent plus structured JSON, linked audio and plots. Explicit evidence classes: measured signal, model estimate, acoustic hypothesis, founder judgment, documented source claim and unverified item. No personal preference profile or numeric target is fabricated.

<!-- PAGE -->
## 10 / Acceptance, decisions and handoff

| Gate | Required evidence / disposition |
|---|---|
| G0 Workspace and reuse | Confirm access, visibility, allowed storage, pinned sources and reuse decisions; no duplicate repository. |
| G1 Requirements and rights | AUD-004/005 traceable; individual rights cleared for intended actions; candidate IDs unambiguous; blocked sources excluded. |
| G2 Technical evidence | Preserved originals, hashes, repeatable recipes, decode and output checks; clipping/clicks/loop seams tested as applicable. |
| G3 Listening readiness | Isolated/context versions, controlled comparison, actual playback test, documented limitations and accessible feedback. |
| G4 Founder decision | Explicit selection/refinement/rejection; exact feedback and version archived. Missing feedback leaves creative acceptance open. |
| G5 Close pilot | Evidence and progress registers reconciled; gaps listed; no broad milestone closure without its full gate. Production import requires separate approval. |

**Decision record (v0.2):** D01 preserve separate game/Conservatory architecture and internal Bridge; D02 reference A Common Place on demand; D03 separate identifier namespaces, preserve legacy mapping; D04 reuse FoleyKit patterns, assess BirdScape and external tools; D05 apply selected Skills Book methods in-session; D06 stage Round 4A–E; D07 use a bounded Round 4A pilot to exercise early milestones; D08 keep founder approval, rights and production gates distinct. These record the approved recommendations. The specific pilot cap, schema details and proposed gates are working-plan elaborations and may be revised with evidence.

**Progress baseline:** plan approved in principle; M0–M8 and P0–P6 implementation/acceptance open; R4A–E pending; R1–3 creative direction retained. First output: a source/rights shortlist and an evidence-linked listening room. If access, rights or runtime fail, preserve the precise blocker and continue only with safe available branches. No new automation, independent agents, paid services, production deployment or standalone Bridge extraction in this pilot.

**Source and handoff register** (baseline for this plan; inspect live versions before execution):
- SC-ARCH-001, Repository Architecture & Sonic Perception Bridge Extraction Strategy, rev 0.1.0, pp. 1–4; supplied DOCX and two architecture screenshots.
- Sound Conservatory Creative Development Plan v0.1, pp. 2–14; Sonic Perception Bridge Development Plan v0.1, pp. 2–12; Master Audio Source Registry v1.0, pp. 1–11; supplied files.
- Game: https://github.com/sonomaserena/where-stars-hatch/tree/main/design — `audio-spec.md`, `audio-register.json`, `founder-sonic-atlas.md`, `living-rhythm.md`; inspect implementation before work.
- Source vault: https://github.com/sonomaserena/a-common-place/tree/main/extracted/sound-conservatory — transfer index and BirdScape; https://github.com/sonomaserena/a-common-place/tree/main/extracted/foleykit — source, license and tests.
- Skills Book: https://github.com/sonomaserena/a-common-place/blob/main/catalog/skills-book/The_Skills_Book_v1.0.md — exact ACP IDs in section 05. Candidate leads and external tools remain untested; discovery was targeted rather than a full repository audit.

**Next authorized work package:** conduct the Round 4A preparation and listening pilot under the above gates when explicitly instructed to execute. Report actual outputs, blocked work and the founder decision required; preserve all existing game and research materials.

## Founder scope amendment — December 14, 2026 (D-055)

The founder selected B2 in Round 4C and excluded audible insect wingbeats/flutter from the game, including nighttime moth flutter. This supersedes the original AUD-014 production assignment and all wing-flutter audition instructions above. Retain AUD-014 as an excluded historical requirement, not a production asset. Round 4C bee exploration retains B2; Round 4D continues with AUD-008 frogs, AUD-009 crickets and AUD-010 owls. Visual insects remain unchanged. Prior plan text and historical study evidence are preserved. No production implementation or closure of outstanding acquisition, custody, device and verification gates.

## Founder direction — December 15, 2026 (D-057)

Real-world sounds come from real recordings. Synthesis is limited to sounds with no real-world source. The stop rule in section 08 step 3 is binding: an unreachable or uncleared recording is reported as a blocker and never replaced with a synthetic stand-in. Synthetic "procedural equivalents" for identifiable real-world sounds are withdrawn from audition. The next work package is [The Real Hearth pilot](hearth-pilot.md). The text above is preserved as history.
