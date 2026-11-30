# Where Stars Hatch — Phase 2E Final Preproduction Research Package

## Executive handoff

**Research status:** Phase 2E can close preproduction research without selecting a production stack. The Phase 2A–2D research forms a coherent basis for Phase 3, but its strongest conclusion is methodological: *Where Stars Hatch* should choose technology through matched, rights-cleared, physical-device experiments using the actual Celestial Folkcraft art problem, personalization system, save/privacy model, and founder-directed workflow. Feature lists and generic engine benchmarks are insufficient for this project. That conclusion is consistent with the repository’s Fresh Foundation rule, its priority order of emotional attachment → gameplay → artistic quality, and its explicit requirement that technology be demonstrated suitable rather than inherited. citeturn881149view1turn881149view2

The eight accepted Phase 2A–2D report/closeout files were reviewed from the requested `research/phase-2` tree. Phase 2A’s closeout explicitly records that its missing 76-entry standalone source register prevents later researchers from treating every consequential claim as certified; Phase 2C similarly records 124 source entries but incomplete claim mapping and 49 session-local citation groups. Those defects are **not recoverable by reconstruction**, so this report independently rechecks material claims against current primary documentation and treats the earlier reports as accepted research records rather than substitutes for current vendor terms. citeturn516917view1turn282226view1

Direct repository sources reviewed:

| Record | Review status | Portable source |
|---|---|---|
| Governing research instructions | **Verified** | `https://github.com/sonomaserena/where-stars-hatch/blob/main/research/README.md` citeturn881149view0 |
| Repository governance | **Verified** | `https://github.com/sonomaserena/where-stars-hatch/blob/main/AGENTS.md` citeturn881149view1 |
| Project README | **Verified** | `https://github.com/sonomaserena/where-stars-hatch/blob/main/README.md` citeturn881149view2 |
| Phase 2A original + closeout | **Verified**; closeout identifies accepted original commit `e2a2a57f8a0cb58891d7d4f24e6ac42bdb773e90` | `https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2A-research-response.md` and `.../2A-independent-review-and-closeout.md` citeturn516917view0turn516917view1 |
| Phase 2B original + closeout | **Verified from current accepted files** | `https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2B-character-asset-and-mobile-rendering-pipelines.md` and `.../2B-independent-review-and-closeout.md` citeturn516917view2turn516917view3 |
| Phase 2C original + closeout | **Verified**; closeout identifies accepted original commit `cceaac5f4d3110c0cf0a4752cca2608d4cd17334` | `https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2C-platforms-persistence-and-development-environments.md` and `.../2C-independent-review-and-closeout.md` citeturn282226view0turn282226view1 |
| Phase 2D original + closeout | **Verified from current accepted files** | `https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2D-game-systems-verification-and-astrological-personalization.md` and `.../2D-independent-review-and-closeout.md` citeturn282226view2turn282226view3 |

The supporting repositories were treated as **reference evidence only**. Astral Bloom’s pinned accepted closeout at commit `f29d4518f5477c657517b55b853785903fb47620` was accessible and confirms that its Three.js/local-storage/CF-08 work was research-prototype evidence rather than production approval. CharacterForge’s README, asset manifest, Birdsong/CF-08 manifest and accepted 2B evidence were accessible; they explicitly distinguish exact hashes and license evidence from `production_approved:false` status. Software Foundry’s README and evaluation standard were accessible and explicitly require fresh identity, rights, security, relevance, fit, freshness and authority checks before integration. I did **not** independently locate a uniquely identifiable Astral Bloom “visual production spec” or every historical narrative/gameplay specification through indexed GitHub search, so no new Phase 2E finding depends on an unverified interpretation of those files. citeturn766915view0turn766915view1turn766915view2turn766915view3turn766915view4turn766915view5

**Decision posture for Phase 3:** keep Unity/URP, Godot, Babylon.js and PlayCanvas as the principal experimental field; retain Unreal and Three.js as strategic comparators; use Bevy, Flax and Defold only where a cheap gate establishes a project-specific reason to spend further evidence budget. That reproduces the accepted Phase 2A/2D posture without turning it into an approved shortlist. citeturn516917view1turn282226view3

The largest unresolved risks are now identifiable:

1. **Art-production fit:** no candidate has yet demonstrated the knit/felt/coiled-hair look, deformation quality and customization system on the same physical iPhone under comparable conditions. citeturn881149view3
2. **Founder workflow:** no candidate has completed the real iPhone-directed request → edit → validate → build → preview → revise → approve → preserve cycle. citeturn282226view1
3. **Production throughput:** Phase 2 contains bounded CharacterForge measurements but no measured *Where Stars Hatch* asset-hours per accepted production asset. citeturn516917view3
4. **Rights chain:** marketplace assets, AI-assisted outputs, contractors, voice, music, fonts and ephemeris code each impose different evidence obligations; “commercial use allowed” by itself is inadequate provenance. Current platform and AI-provider policies make production records materially important. citeturn278427view4turn505220search0turn505220search1turn505220search7
5. **Full production budget:** Phase 2C’s `$0–25`, `~$103`, `$193` and `$277/month` illustrations were infrastructure examples, sometimes overlapping, and its own closeout says they are **not project budgets**. citeturn282226view1

No experiment was performed for this report, no commercial entitlement was assumed, and no technology is approved.

## Evidence reconciliation across Phase 2A–2D

The accepted reports hold up well when their claims are separated into durable findings, version snapshots and hypotheses awaiting experiments.

| Consequential Phase 2 claim | Phase 2E classification | Current evidence and limitation |
|---|---|---|
| Unity remains a credible mobile-first candidate | **Corroborated** | Unity 6.3 is an LTS release with two years of standard support; Unity’s archive also shows later Unity 6 update-stream builds such as `6000.6.11f1` on Nov. 26, 2026. Therefore “Unity 6.3 LTS” remains correct as an LTS target but should not be described as the newest Unity 6 editor build. `https://unity.com/blog/unity-6-3-lts-is-now-available` and `https://unity.com/releases/editor/archive` citeturn608696search0turn608696search3 |
| Godot 4.7.2 is the current stable line used by the report | **Corroborated as of Nov. 30, 2026** | Godot’s archive lists 4.7.2 stable while 4.8 RC1 had appeared Nov. 27; RC status does not supersede stable for a production comparison. `https://godotengine.org/download/archive/` citeturn857758search7 |
| Godot mobile and browser paths should be tested separately | **Corroborated** | Godot 4.7 documents Mobile renderer for native mobile and Compatibility as the web default; its web editor is preliminary and only supports Compatibility. `https://docs.godotengine.org/en/4.7/about/list_of_features.html`; `https://docs.godotengine.org/en/4.7/tutorials/editor/using_the_web_editor.html` citeturn608696search7turn608696search8 |
| Babylon.js 9.0 represented the current major version | **Superseded at patch/minor level** | Babylon.js was at 9.38.0 on Nov. 26, 2026; the architectural comparison can remain against 9.x, while experiment manifests must pin the exact tested version. `https://github.com/BabylonJS/Babylon.js/releases` citeturn463098search4 |
| Three.js r187 was current | **Corroborated** | Three.js identifies r187 and remains MIT licensed. `https://threejs.org/`; `https://threejs.org/license/` citeturn463098search5turn463098search6 |
| PlayCanvas 2.24 is the relevant current engine branch | **Corroborated with qualification** | PlayCanvas announced 2.24.0 Nov. 10, 2026 and planned Editor-default promotion after Nov. 16. Exact editor project engine version still needs to be recorded during Phase 3 because editor projects choose a specific engine release. `https://developer.playcanvas.com/user-manual/engine/versioning/` citeturn608696search4turn608696search5 |
| Safari script-writable storage has a seven-day ITP condition | **Corroborated, with the accepted qualification preserved** | WebKit says script-writable storage is deleted after seven days **without user interaction with the website**, and first-party domains of home-screen web apps are exempt from that ITP cap. Storage pressure, user deletion and device loss remain independent durability risks. `https://webkit.org/tracking-prevention/` citeturn608696search6 |
| Web distribution and native/wrapper distribution should be separate experiments | **Corroborated** | WebKit storage behavior, Godot renderer separation, Apple App Review requirements and store signing/review make these materially different operational paths. citeturn608696search6turn608696search8turn505220search1 |
| Apple wrapper “minimum functionality” remains a distribution concern | **Corroborated in principle** | Current App Review Guidelines retain section 4.2 design/minimum-functionality review requirements and also impose privacy and UGC/AI requirements. Exact wrapper acceptability remains app-specific and cannot be certified by architecture alone. `https://developer.apple.com/app-store/review/guidelines/` citeturn505220search1 |
| CharacterForge evidence establishes generic production suitability | **Corrected: bounded evidence only** | CharacterForge records reproducible assets, exact hashes and license evidence, but its manifest marks assets `evaluation_only` and `production_approved:false`. The accepted 2B closeout likewise treats CF-05B/CF-08 as bounded evidence, not adoption. citeturn766915view1turn766915view2turn516917view3 |
| Cross-engine glTF/asset parity can be assumed | **Unresolved** | Phase 2B appropriately proposes matched import experiments. No current primary documentation establishes that the same authored hair, garment, corrective, material and animation package will retain equal quality across candidate importers. This must remain experimental. citeturn881149view3 |
| 30 fps and 60 fps are production thresholds | **Corrected** | The accepted 2B closeout states 30 fps / 33.33 ms and aspirational 60 fps / 16.67 ms as **preliminary, nonbinding comparison references**. Thermal behavior, play-distance visual quality and device class must determine later production budgets. citeturn881149view3 |
| Personalized astrology can be reduced to a random seed | **Corrected** | Phase 2D explicitly requires a versioned astronomical chart → symbolic vector → canonical two-chart vector → seed → authored mappings → stable IDs. A seed alone cannot preserve semantics, migration or auditability. citeturn881149view4 |
| Astrology’s symbolic interpretation can be treated as empirical science | **Rejected/out of scope** | Phase 2D correctly treats symbolic astrology as creative material; astronomical calculations can be independently verified, while meaning mappings remain authored fiction/design. citeturn282226view2 |
| A single ephemeris dependency proves astronomical correctness | **Unresolved** | Swiss Ephemeris and Astronomy Engine have materially different licenses and implementations; independent fixtures should avoid common-dependency circularity where possible. citeturn278427view9turn730360search0 |
| Phase 2C monthly examples are development budgets | **Corrected** | The closeout explicitly says they are illustrations rather than total budgets and may overlap. Phase 2E replaces them with labor-separated planning scenarios below. citeturn282226view1 |

Two cross-report findings deserve elevation into Phase 3 requirements.

First, **the art test and gameplay test cannot remain independent for long**. Phase 2B tests whether the Celestial Folkcraft language survives rigging, garment deformation, coiled hair, customization and mobile rendering; Phase 2D tests whether the hatchling becomes emotionally meaningful through memory, autonomy, care and personalized growth. A technically cheap character that cannot carry attachment is a false positive. Conversely, an emotionally effective prototype using placeholder visuals does not answer whether the intended final visual grammar is producible. The Phase 3 cohesive slice therefore needs a representative hatchling and one resident/avatar family early enough to expose this interaction. citeturn516917view2turn282226view2

Second, **recoverability is part of authoring fit**. Phase 2C’s O1–O6 closeout turns the founder’s mobile-first workflow into observable production criteria: the owner must be able to direct, inspect and approve work without a hidden expert continuously rescuing the pipeline; source, editable masters and build recipes must survive loss of a remote environment; saves must survive interruptions and migration; and sharing must preserve the local-first privacy commitment. citeturn282226view1

Astral Bloom and CharacterForge reinforce that discipline rather than supply architecture. Astral Bloom’s accepted closeout explicitly limits its previous Three.js/local-storage/CF-08 experience to historical prototype evidence. CharacterForge’s manifest is more useful as a **provenance pattern**: exact source URLs, revisions, hashes, stated licenses, internal rights status and production-approval status travel with each asset. Software Foundry provides a complementary reuse gate: identity, rights, security, relevance, project fit, freshness and authority all need to pass before integration. citeturn766915view0turn766915view2turn766915view5

## R9 — Rights, provenance and disclosure

### Rights findings

The project needs a rights model that distinguishes at least **copyright ownership, contractual permission, redistribution permission, commercial-use permission, privacy/likeness consent, attribution obligations and provenance evidence**. These are separate questions. A file may be commercially usable while remaining unsuitable for redistribution in editable form; an AI provider may contractually assign output while U.S. copyright protection over the generated expression remains limited; a CC0 mesh can still involve trademark, publicity or privacy issues; and a marketplace seat can be valid for one legal entity while a contractor’s independent copy is unlicensed. citeturn505220search7turn162068search3turn744038search2turn744038search3

**Engine/runtime rights.** Godot is MIT-licensed and allows the game’s content to remain separately owned; Babylon.js is Apache-2.0; Three.js is MIT. Unity’s current terms use financial-threshold licensing: Personal eligibility is capped at `$200,000 USD` of applicable Total Finances over the preceding twelve months, Pro covers `$200,001–$24,999,999`, and Enterprise applies from `$25 million`; Unity says Unity 6 runtime distribution has no royalty, revenue share or Runtime Fee subject to applicable subscription fees and compliance. Unreal’s game/runtime path currently charges a 5% royalty on lifetime gross product revenue above `$1 million`, with Epic Games Store revenue excluded from that royalty calculation. These are current contractual conditions rather than guarantees against later term changes. `https://unity.com/legal/editor-terms-of-service/software`; `https://www.unrealengine.com/license`; `https://godotengine.org/license/`; `https://github.com/BabylonJS/Babylon.js`; `https://threejs.org/license/` citeturn278427view0turn278427view5turn857758search5turn463098search0turn463098search5

Unity’s Nov. 2026 terms add a consequential automation detail: automated build processes and AI agents using Unity Build Server fall under designated **Authorized Agentic Access**, and the Build Server subscription tier must match the Unity software tier; Build Server is not available with Personal under those terms. This does not automatically prohibit other automation arrangements, but it means O2/O3 must inspect the exact permitted automation route rather than assuming a generic cloud worker can invoke arbitrary editor instances. citeturn278427view0

PlayCanvas presents a different rights/recoverability tradeoff. Its engine is MIT-licensed, but its hosted Editor has service terms. Publicly made content grants PlayCanvas a broad perpetual, irrevocable, sublicensable license; canceling a paid subscription leaves published apps unaffected but locks private projects until the user resubscribes or makes them public. Therefore any PlayCanvas Phase 3 test should prove that canonical source, assets and build artifacts can be exported and preserved outside the hosted workspace before PlayCanvas can pass O6. `https://developer.playcanvas.com/user-manual/engine/`; `https://playcanvas.com/terms`; `https://playcanvas.com/plans` citeturn278427view3turn278427view4turn857758search10

**Blender and DCC output.** Blender’s GPL applies to Blender itself rather than artwork created with it; Blender states that `.blend` files and artwork produced in Blender belong to their creators and can be used commercially. Distributed Python add-ons that use Blender’s Python API require separate GPL analysis. `https://www.blender.org/about/license/`; `https://www.blender.org/support/faq/` citeturn744038search0turn744038search1

**Marketplace assets.** Unity Asset Store assets generally may be embedded in a licensed commercial project but may not be redistributed as standalone assets; “Extension Assets” are licensed per seat, and restricted/non-standard licenses can differ. Unity’s current Asset Store terms also address contractor/entity licensing and prohibit using Asset Store assets for AI/ML training except where expressly permitted. Fab’s Standard License permits commercial use, modification and distribution incorporated into projects, including use across compatible tools, while prohibiting standalone redistribution; “Reference Only” listings provide narrower source access. Every acquired item therefore needs its **own license snapshot**, not just a marketplace-level assumption. `https://assetstore.unity.com/browse/eula-faq`; `https://unity.com/legal/as-terms`; `https://www.fab.com/eula` citeturn744038search2turn744038search3turn744038search4

That applies equally to meshes, textures, materials, hair cards/curves, rigs, animation clips and environment kits. CharacterForge demonstrates a useful control: its asset manifest stores revision and hash information and marks source assets `evaluation_only` / `production_approved:false` even where the recorded upstream license is CC0. That prevents “we have a copy” from silently becoming “we approved this for shipping.” citeturn766915view2turn766915view3

**Open/Creative Commons assets.** CC0 broadly waives copyright-related restrictions so copying, modifying and commercial use do not require copyright permission, but Creative Commons explicitly notes that publicity, privacy, trademark, patent and other rights are not waived and that CC0 comes without warranties. Other Creative Commons licenses normally require attribution and may impose additional conditions depending on variant. `https://creativecommons.org/publicdomain/zero/1.0/deed.en`; `https://creativecommons.org/reusing-cc-licensed-content/` citeturn162068search3turn162068search4

**Fonts.** SIL Open Font License fonts can generally be bundled with commercial apps and games, while the copyright and license notices must travel appropriately with the font; embedding an OFL font does not place the surrounding game under the OFL. Font files should still have exact family/version/license provenance because similarly named families can be distributed under different licenses or modified-font naming rules. `https://openfontlicense.org/ofl-faq/`; `https://openfontlicense.org/how-to-use-ofl-fonts/` citeturn162068search0turn162068search1

**Music and audio.** Production records should separate composition rights, master-recording rights, performance/voice rights and any synchronization/interactive-game permission. A generic “royalty-free” label should never be treated as the license. If generative music or sound is used, the model/provider terms and human contribution records join the normal music chain of title. This is a recommendation derived from the same asset-specific rights principle used by marketplace and AI-provider contracts rather than a claim that a particular music vendor is approved. citeturn505220search7turn505220search0

**Voice and likeness.** ElevenLabs’ current policies prohibit unauthorized impersonation and require appropriate rights/consent for voices and likenesses; free-plan outputs do not carry the same commercial-use rights as qualifying paid plans. Consequently, Phase 3 should use synthetic or owner-controlled fixtures for voice tests and should never infer commercial permission from the technical ability to clone a voice. `https://elevenlabs.io/use-policy`; `https://elevenlabs.io/creative-terms` citeturn437589search6turn437589search7

### AI-assisted production rights

AI-assisted production has four independent rights questions: **was the input authorized; what does the provider contract say about the output; can the output itself receive copyright protection; and what disclosure/distribution duties attach downstream?**

OpenAI’s current individual terms say users retain rights in their Inputs and, as between the user and OpenAI and to the extent permitted by law, own Outputs; users warrant that they possess rights/licenses needed for Inputs. The terms also warn that outputs may not be unique and permit service use of content for development/improvement subject to account controls and opt-out provisions. This contractual assignment does not establish copyrightability under U.S. law. `https://openai.com/policies/terms-of-use/` citeturn278427view6

For certain business/API services, OpenAI provides IP indemnification subject to material exclusions, including cases involving unauthorized inputs, modified/combined outputs, trademark claims or ignored safety/citation controls. Phase 3 therefore must record the **actual product/plan and terms date** before counting any indemnity; the project should not budget legal risk as though a consumer subscription, API account and enterprise contract have identical protections. `https://openai.com/policies/service-terms/` citeturn278427view7

The U.S. Copyright Office’s current AI guidance remains decisive for registration planning: copyright protects human-authored contributions; material whose expressive elements were determined by an AI system is not protected merely because a human supplied prompts; applicants registering works containing more-than-de-minimis AI-generated material must describe the human-authored contribution and exclude/disclose the AI-generated material appropriately. Creative human selection, arrangement or sufficiently substantial modification can itself be protectable. `https://www.copyright.gov/ai/`; `https://www.copyright.gov/ai/ai_policy_guidance.pdf` citeturn977636search6turn505220search7turn505220search8

That makes **editable-master and human-authorship history** a commercial asset. For a hero hatchling, for example, retain source sketches, manual sculpt/model stages, topology/UV decisions, texture paint layers, rig/corrective work, authored material values and revision history rather than only a final AI-generated mesh. The same principle applies to code, narrative, music and promotional art. This is a Phase 2E recommendation based on Copyright Office guidance, not a prediction of how a court would decide a specific future work. citeturn505220search7turn505220search8

Current 3D AI providers illustrate why terms must be captured per tool and tier. Meshy says users must possess input rights and that non-Enterprise user content may be used for model training; its pricing/rights materials distinguish free outputs, which it describes as CC BY 4.0, from qualifying paid outputs with broader ownership/commercial terms. Tripo likewise distinguishes free and paid rights. These are candidate-specific contractual facts, not endorsements; neither provider should enter production until its exact terms, plan and training settings are rechecked on the acquisition date. `https://www.meshy.ai/terms-of-use`; `https://www.meshy.ai/pricing/`; `https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially` citeturn437589search0turn437589search2turn437589search4

Adobe states that Firefly customer content is not automatically used to train Firefly and permits commercial use of non-beta generated output under applicable terms, but IP indemnification is tied to specified qualifying enterprise offerings rather than every Firefly user. Again, an AI brand name is insufficient provenance; the entitlement has to be recorded. `https://business.adobe.com/products/firefly-business/firefly-ai-approach.html`; `https://helpx.adobe.com/legal/product-descriptions/adobe-firefly.html` citeturn437589search9turn437589search8

For AI-assisted **code**, GitHub Copilot provides a public-code reference/matching facility and advises users to review matching code and associated licenses and to perform security/testing review. Current GitHub policy also makes data-use behavior dependent on plan/settings. Production records should therefore retain generated-code review, test evidence, dependency manifests and any public-code match/license findings rather than categorizing generated code as automatically “clean.” `https://docs.github.com/en/enterprise-cloud@latest/copilot/how-tos/copilot-in-your-ide/copilot-for-common-tasks/find-matching-code?tool=jetbrains` citeturn977636search3turn977636search4turn977636search5

### Disclosure and distribution

Steam currently asks developers in its Content Survey to disclose **pre-generated AI content that ships with the game** and live-generated AI; live generation additionally requires a description of guardrails. Valve says ordinary AI-powered development-environment efficiency is not the survey’s focus unless AI helped create content consumed by players. `https://partner.steamgames.com/doc/gettingstarted/contentsurvey?language=english` citeturn505220search0

Apple does not impose one universal “AI-made asset” badge equivalent to Steam’s content survey, but current App Review requirements make AI operationally relevant in several ways. Apps must disclose privacy practices; personal data shared with third-party AI must be clearly disclosed and requires explicit permission; AI-content-creation apps fall within user-generated-content safety rules; and Apple’s submission guidance asks developers to identify external services/platforms, including AI services, used for core functionality. `https://developer.apple.com/app-store/review/guidelines/`; `https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review` citeturn505220search1turn505220search2

Google Play has a policy for apps that generate AI content and, separately, current Play Console guidance for self-declaring AI-generated/edited store assets where applicable under relevant regulation. Those requirements can evolve independently of the underlying game code, making an AI provenance ledger useful for marketing material as well as in-game assets. `https://support.google.com/googleplay/android-developer/answer/14094294?hl=en-en`; `https://support.google.com/googleplay/android-developer/answer/17262077` citeturn505220search3turn505220search4

A practical rule follows: **record AI participation at creation time even when no present distribution rule requires public labeling.** Retrospective reconstruction of which texture, localization line, store image, voice or code fragment used which tool is expensive and unreliable.

### Privacy and birth-data rights

The repository’s local-first rule is well founded. Apple requires privacy policies describing collection, use, third-party sharing, retention/deletion and consent; its current rule specifically calls for clear disclosure and explicit permission before sharing personal data with third-party AI. Google Play’s Data Safety/User Data regime likewise requires developers to account for third-party SDK collection and sharing. `https://developer.apple.com/app-store/review/guidelines/`; `https://developer.apple.com/app-store/app-privacy-details/`; `https://support.google.com/googleplay/android-developer/answer/10787469` citeturn505220search1turn901106search3turn901106search0

California’s CCPA definitions include geolocation and inferences as forms of personal information, and precise geolocation is treated as sensitive personal information. Whether *Where Stars Hatch* will legally meet CCPA business thresholds cannot be determined at preproduction and should not be assumed; the definitions still support treating birth date/time/location and derived chart/personality vectors as privacy-sensitive design data. `https://cppa.ca.gov/faq/` citeturn901106search4turn901106search5

Phase 3 should therefore continue using **synthetic birth fixtures only**. Any optional sharing experiment should transmit the minimum derived representation needed for the feature, display exactly what will be shared, distinguish data about the first person from information supplied about the second person, and test revocation/deletion behavior. This implements the accepted O5 requirement without exposing real birth data during feasibility work. citeturn282226view1turn881149view1

### Ephemeris rights

Swiss Ephemeris remains a material licensing gate. Its publisher states that developers must choose **AGPL or the Swiss Ephemeris Professional License before distributing software containing Swiss Ephemeris or activating a public service using it**. The AGPL route carries copyleft obligations; the Professional route requires a commercial contract. Current published professional-license prices previously retrieved for Phase 2E were CHF 750 for a first project, CHF 400 for an additional project and CHF 1,550 for an unlimited-project option, but any procurement decision must refresh the order page because pricing and contract terms can change. `https://www.astro.com/swisseph/swephinfo_e.htm` citeturn278427view9turn162068search8

Astronomy Engine is MIT-licensed and supplies its own validation claims/tests; its repository currently exposes versioned language packages, including a C# package in the 2.1.x line. `https://github.com/cosinekitty/astronomy` citeturn730360search0turn730360search1

For verification, JPL’s NAIF/SPICE resources and Horizons are authoritative astronomical references with their own usage documentation; Horizons’ current manual was revised in 2026. An “independent reference” should avoid comparing two surfaces that ultimately call the same underlying implementation and then treating agreement as independent validation. `https://naif.jpl.nasa.gov/naif/public.html`; `https://ssd.jpl.nasa.gov/horizons/manual.html` citeturn730360search3turn730360search8

**Recommendation:** Phase 3 can test astronomy with a permissively licensed implementation plus separately prepared authoritative fixtures. Swiss Ephemeris should remain behind a rights gate unless its distinctive accuracy/features become necessary. This is a screening recommendation, not a technology choice.

### Contractors and provenance records

U.S. copyright “work made for hire” is narrower than casual industry usage: commissioned works qualify only within statutory categories and under a signed written work-for-hire agreement; copyright ownership can also be transferred by assignment. A contractor agreement for production assets should therefore use a present written assignment of transferable IP rights rather than relying solely on a “work for hire” label. `https://www.copyright.gov/register/se-hire.html`; `https://www.copyright.gov/what-is-copyright/` citeturn162068search5turn162068search6

For each contractor, the production agreement should require delivery of editable masters; identification of third-party assets, fonts, plugins and AI systems; disclosure of relevant licenses/terms; prohibition on unapproved third-party material; warranties that the contractor possesses input rights; consent/release paperwork for voices or likenesses; and documentation sufficient to reproduce the source chain. Moral-rights treatment and employment/contractor law should be reviewed by counsel for the contractor’s jurisdiction. This is a **recommended contract specification**, not legal advice.

A production provenance record should contain, at minimum:

| Field | Purpose |
|---|---|
| Stable asset/code ID and asset class | Connect rights evidence to shipped object |
| Human creator / contractor / legal entity | Chain of title |
| Source URL, vendor and acquisition date | Recover original terms |
| Exact version, commit and cryptographic hash where feasible | Identify what was actually used |
| Full license name and archived license text/hash | Prevent later ambiguity |
| Purchase/order/invoice evidence and purchasing entity | Prove entitlement |
| Seat/entity/contractor restrictions | Prevent accidental seat misuse |
| Commercial-use / modification / redistribution status | Separate distinct permissions |
| Attribution/notice requirements | Credits and package notices |
| Source/editable master location | Recoverability |
| Derived-file relationships | Trace texture/mesh/LOD/animation descendants |
| AI tool, model/product, plan, terms date and training/data setting | AI provenance |
| Input-rights basis | Prove prompts/uploads were authorized |
| Human-authorship notes and revision history | Copyrightability evidence |
| Voice/likeness/privacy consent ID where relevant | Personality rights |
| Production approval state | Prevent evaluation assets from silently shipping |
| Review/expiry/renewal date | Handle changing subscriptions and terms |
| Service-exit/export copy | Avoid vendor lock-in |
| Build inclusion/first shipped version | Trace downstream exposure |

This extends the pattern already present in CharacterForge’s exact-hash/license/approval manifests and Software Foundry’s seven-gate evaluation model. citeturn766915view2turn766915view5

**R9 conclusion:** no rights issue presently disqualifies the four principal technology candidates. The significant differences are in **operating obligations and provenance burden**: Unity has tier/seat/automation constraints; PlayCanvas adds hosted-workspace/public-content/service-exit considerations; open-source web/Godot candidates shift more responsibility onto the project to assemble and audit dependencies; AI-generated production content adds input-rights, copyrightability and distribution-disclosure layers regardless of engine. citeturn278427view0turn278427view4turn505220search0turn505220search7

## R10 — Production economics and sustainable workflows

### What current prices establish

All prices below are **public list prices retrieved Nov. 30, 2026 unless otherwise stated**. They are not quotes to Serena, do not establish account eligibility, may exclude tax, and should be refreshed before purchase.

| Item | Verified public price / unit | Scope and caveat |
|---|---:|---|
| Apple Developer Program | **US$99/year** | Apple says local-currency prices may vary. `https://developer.apple.com/help/account/membership/program-enrollment/` citeturn174093view2 |
| Google Play Console | **US$25 one-time** | Account creation; personal accounts also face testing/device-verification requirements. `https://support.google.com/googleplay/android-developer/answer/6112435` citeturn174093view3 |
| GitHub Codespaces 2-core overage | **$0.18/hour** | Storage `$0.07/GB-month`; larger compute scales by machine size. `https://docs.github.com/en/billing/concepts/product-billing/github-codespaces` citeturn174093view0 |
| PlayCanvas Personal | **$15/month** in the current public plan table previously retrieved | Private projects; cancellation locks private projects. `https://playcanvas.com/plans` citeturn278427view3turn857758search8 |
| PlayCanvas Organization | **$50/seat/month** in current public plan table previously retrieved | Hosted-editor collaboration; exact storage/seat needs must be checked. citeturn857758search8 |
| Unity Personal | **$0 if eligible** | Eligibility depends on Unity’s financial-threshold definition, not preference. citeturn278427view0turn278427view1 |
| Unity Pro | Current public page previously returned **$210/month or from $2,310/year per seat** | Required above applicable Personal threshold; refresh at procurement. `https://unity.com/products` citeturn857758search2 |
| AWS WorkSpaces Graphics.g6f.large | **$193/month** example | AWS’s published launch comparison for a 2 vCPU, 8 GB, 1/8 GPU configuration; region/OS/model matter. citeturn174093view9 |
| AWS WorkSpaces Graphics.g6f.xlarge | **$277/month** example | 4 vCPU, 16 GB, 1/8 GPU in the cited pricing comparison; not a whole infrastructure budget. citeturn174093view9 |
| Blender | **$0 license fee** | GPL software; creator owns artwork. citeturn744038search0turn744038search1 |

The earlier Phase 2C `$193` and `$277` figures are therefore still traceable to real AWS GPU-desktop examples, but the closeout was right to reject them as “monthly development costs.” They describe one workstation service, not storage, build minutes, source hosting, app-store accounts, AI usage, backups, DCC licenses, QA devices, labor, legal review or contractor costs. citeturn174093view9turn282226view1

Paid DCC pricing is especially regional and promotion-sensitive. Adobe’s live Substance page localized to the retrieval environment and displayed DKK prices rather than a stable U.S. figure, which itself demonstrates why a budget should record currency/region and acquisition date rather than copy an old U.S. screenshot. Autodesk’s Maya page exposes current subscription pricing dynamically rather than in stable parsed text. These tools should therefore appear in Phase 3 budgets only after an actual U.S. price refresh if the experiment demonstrates a need for them. `https://www.adobe.com/products/substance3d/plans.html`; `https://www.autodesk.com/products/maya/overview/` citeturn174093view4turn174093view5

Likewise, no current AI subscription is assumed. GitHub’s current Copilot pricing architecture has changed into base/flex AI-credit components and plan-dependent usage; a static “$10 Copilot” assumption from an older budget would already be misleading. `https://github.com/features/copilot/plans` citeturn174093view1

### Labor is the dominant economic variable

Current BLS evidence provides useful anchors without pretending employee wages equal freelance quotes. In May 2025 the San Francisco–Oakland–Fremont metropolitan area averaged `$48.19/hour` across occupations and `$80.51/hour` for computer/mathematical occupations. National special-effects artists and animators had a May 2025 median annual wage of `$102,030`. In June 2026, U.S. private-industry employer compensation averaged `$46.89/hour`, of which benefits represented 30%; full-time private-industry compensation averaged `$54/hour`. `https://www.bls.gov/regions/west/news-release/OccupationalEmploymentAndWages_SanFrancisco.htm`; `https://www.bls.gov/OOH/arts-and-design/multimedia-artists-and-animators.htm`; `https://www.bls.gov/opub/ted/2026/compensation-costs-for-private-industry-workers-averaged-46-89-per-hour-worked-in-june-2026.htm` citeturn174093view6turn174093view7turn174093view8

Those figures justify treating founder and specialist time as a first-class resource. They do **not** establish a contractor rate. For planning below, `$75–$150/hour` specialist and `$75–$100/hour` founder shadow-value bands are explicit **assumptions**, deliberately wide enough to expose sensitivity. Real quotes could lie outside them.

The important accounting distinction is:

**cash cost = external labor + services + licenses + hardware/distribution expenses**

**economic cost = cash cost + founder time valued at an explicit shadow rate**

That prevents a founder-led prototype from looking “free” when it consumes hundreds of hours.

### Phase 3 feasibility cost scenarios

These are **planning scenarios, not quotations, commitments or schedules**. They illustrate the cost effect of different evidence strategies and deliberately assign **no AI productivity multiplier**.

| Scenario | Planning assumptions | External cash labor | Services/tools allowance | Founder-time shadow cost | Estimated cash | Estimated economic cost |
|---|---|---:|---:|---:|---:|---:|
| Founder-led / cheap-gate heavy | 240 founder hours × `$75`; 40 specialist hours × `$100` | `$4,000` | `$150–1,200` | `$18,000` | **$4,150–5,200** | **$22,150–23,200** |
| Bounded specialist feasibility | 240 founder hours × `$100`; 160 specialist hours × `$100` | `$16,000` | `$1,000–3,000` | `$24,000` | **$17,000–19,000** | **$41,000–43,000** |
| Small-team comparative sprint | 240 founder hours × `$100`; 960 specialist hours × `$100` | `$96,000` | `$3,000–8,000` | `$24,000` | **$99,000–104,000** | **$123,000–128,000** |

The first scenario is only credible if the cheap gates remove candidates rapidly and the founder can perform most direction/review work herself. The third buys substantially better parallel evidence but risks spending production-scale money before technology uncertainty has been reduced. The middle scenario is therefore a useful **budget-reference envelope for Phase 3 owner review**, not a recommended purchase plan.

Sensitivity is straightforward. Every extra 100 specialist hours changes cash cost by `$7,500`, `$10,000` or `$15,000` at planning rates of `$75`, `$100` or `$150/hour`. Every 100 founder hours changes economic cost by `$7,500–10,000` at the shadow rates used here. A `$200/month` service running for six months is only `$1,200`; a single 40-hour specialist revision at `$100/hour` is `$4,000`. Labor and rework therefore dominate most subscription optimization at this stage.

### Full-production magnitude

No accepted Phase 2 report contains enough measured content scope to produce a defensible final game budget. A useful order-of-magnitude stress test is nevertheless possible.

A production averaging **3 FTE-equivalent contributors for two years** contains roughly 12,480 labor hours. At an assumed all-in `$80/hour`, labor alone is about **$998,400**. A production averaging **6 FTE-equivalents for two years** contains roughly 24,960 hours; at `$140/hour`, labor is about **$3.49 million**. These are arithmetic scenarios, not industry quotes or forecasts for *Where Stars Hatch*. They exclude marketing, platform revenue shares, localization scale, legal/accounting, certification failures, additional hardware and financing costs. BLS compensation evidence merely shows that using meaningful labor values is warranted. citeturn174093view6turn174093view7turn174093view8

A founder-funded project can have much lower **cash burn** if Serena supplies a large share of design, writing, direction and production coordination without payroll. Its **economic labor cost** remains substantial. This distinction matters when deciding whether a technically cheaper pipeline is genuinely sustainable or simply moves work onto the founder.

### Asset throughput planning

There is no verified *Where Stars Hatch* production-throughput dataset yet. CharacterForge proves that reproducible benchmark assets and manifests can be created and measured, but its accepted evidence is deliberately bounded and cannot be converted into “assets per week” for this game. citeturn516917view3turn766915view1

For staffing and experiment budgeting, the following are **initial planning bands only**. Phase 3 E1–E5 should replace them with actual measured elapsed time, active artist time, corrections and first-pass acceptance.

| Production unit | Phase 2E planning assumption | What must be counted |
|---|---:|---|
| First production-quality humanoid family base with rig, face, representative coiled hair, garment and mobile export | **80–240 skilled hours** | modeling/sculpt, topology, UV/materials, rig/skin, hair, garment, correctives, import fixes, QA |
| Derivative facial/body/hair/garment variant after family system works | **8–40 hours** | fit, representation review, deformation fixes, LOD/import checks |
| First hatchling base identity with rig/material system | **40–120 hours** | authored identity, rig, facial/emotional range, mobile integration |
| Significant hatchling growth-state variant | **16–60 hours** | shape/material changes, rig compatibility, transition QA |
| Simple reusable environment prop | **2–12 hours** | mesh, UV/material, optimization, collision/import |
| Hero interactive prop | **8–40 hours** | bespoke visual treatment, interaction states, animation/collision |
| Coherent miniature environment kit/scene | **80–240 hours** | modular assets, composition, felt/yarn/wood material treatment, lighting, optimization |
| Simple reusable animation loop | **2–8 hours** | blocking, polish, retarget/import, mobile check |
| Contact-heavy or emotionally important animation | **8–32+ hours** | contact correction, facial/body polish, garment/hair interaction, engine QA |

These bands intentionally contain no “AI makes this 3× faster” factor. An AI-assisted attempt should be recorded as another workflow with its own prompt/setup time, generation wait, curation, topology/UV/rig cleanup, rights review, correction count and rejection rate. Only **net accepted-production hours** should affect future forecasts.

A sustainable metric is therefore **accepted units per paid/founder hour**, not generations per hour. An AI system that produces ten drafts quickly and requires extensive topology, art-direction and rights cleanup can have lower production throughput than a slower manual pipeline.

### Staffing and outsourcing

The minimum durable capability set implied by Phase 2 is broader than “programmer + 3D artist”: gameplay/simulation engineering; mobile rendering/build engineering; character/technical art; environment/material art; rigging/animation; product/game design and narrative; UI/accessibility; QA/device testing; and production/legal/rights administration. One person can cover multiple roles, especially in preproduction, but the responsibilities still exist. citeturn516917view2turn282226view2

Outsourcing is most economical where deliverables can be bounded and acceptance criteria are concrete: rigging/correctives, individual animation packages, specific environment kits, audio mastering/composition, specialist mobile optimization, accessibility review and independent QA are plausible examples. Core companion behavior, personalization semantics, visual direction and source/provenance governance are poor candidates for opaque handoff because they determine the project’s identity and make later revisions expensive. This is a production recommendation, not a claim about current vendors.

Every outsourced asset should enter through the provenance gate described in R9. The cost model should include **review and integration hours**, not merely the vendor invoice. If a `$2,000` outsourced asset consumes 30 founder/specialist hours of correction at a `$100/hour` planning value, its economic cost is `$5,000`, before future maintenance.

### Infrastructure and service exit

Infrastructure should be sized from measured bottlenecks rather than purchased as a standing assumption. Phase 2C’s O2 experiment is exactly the right gate: determine which tasks require graphical desktop access, which can run headlessly, which require CPU/GPU, and which authorized agent workflows are actually permitted. citeturn282226view1

A sustainable baseline would keep the **canonical repository, build recipe, dependency locks, rights records and editable-master manifests outside any disposable cloud workstation**. Remote DCC or GPU environments can then be caches/workspaces rather than the only copy of production state. This directly addresses O6 and PlayCanvas/private-project service-exit risk. citeturn282226view1turn278427view3

Service-exit tests should cover: subscription cancellation; loss of the remote workstation; loss of cached dependencies; unavailable AI provider; marketplace asset no longer downloadable; build image recreation; and restore from a clean machine. A workflow fails the sustainability test if routine production depends on undocumented state that cannot be recreated from preserved source and rights-cleared dependencies.

## Technology candidates and conditional screening

The comparison below intentionally avoids a final ranking. It separates **verified characteristics** from **evidence still needed for this project**.

| Candidate | Verified current position | Rights/economic posture | What Phase 3 must prove |
|---|---|---|---|
| **Unity / URP** | Unity 6.3 remains LTS; newer Unity 6 update builds also exist. Strong first-party native mobile tooling is documented. citeturn608696search0turn608696search3 | Personal free only if eligible under `$200k` threshold; Pro required above it. Unity 6 runtime has no runtime fee/revenue share, but subscriptions, seats and authorized automation matter. citeturn278427view0 | Celestial Folkcraft visual result on actual iPhone; garment/hair deformation; exact GPU Resident Drawer/API/version value if tested; reproducible iOS builds; agent/build entitlement; founder workflow; web path treated separately. |
| **Godot** | 4.7.2 stable; MIT. Mobile renderer and web Compatibility renderer are separate paths. citeturn857758search7turn608696search8 | Very low engine-license cash burden; project carries more responsibility for pipeline assembly and support. | Import/deformation fidelity, iOS deployment friction, renderer parity, tooling polish, founder workflow, web Compatibility visual/performance tradeoffs, recovery. |
| **Babylon.js** | Current 9.x line; 9.38.0 released Nov. 26; Apache-2.0. citeturn463098search4turn463098search0 | Permissive engine license; browser-first hosting/build stack and dependencies must be assembled/audited. | Whether browser/mobile Safari path can deliver required tactile art and durable saves; wrapper/native strategy if store distribution is needed; DCC/import loop; thermal/memory performance. |
| **PlayCanvas** | Engine 2.24 line current; engine MIT; hosted Editor supplies integrated browser workflow. citeturn608696search4turn608696search5 | Hosted Personal/Org costs; private project locking on cancellation; broad license for public content. citeturn278427view3turn278427view4 | Whether browser-based authoring materially lowers founder friction; exact export/recovery independence; private-rights workflow; same art/performance/save tests as Babylon. |
| **Unreal** | Current strategic comparator; royalty model is 5% of product lifetime gross revenue above `$1m` for the normal game/runtime route. citeturn278427view5 | Higher tooling/runtime complexity is plausible but must be measured, not inferred; royalty economics become relevant only at meaningful revenue. | Whether its art/animation advantages create enough measurable benefit to justify founder workflow, build, binary, mobile and iteration burden. |
| **Three.js** | r187; MIT. citeturn463098search5turn463098search6 | Very low engine-license burden and maximum architectural control; more systems must be assembled/project-owned. | Whether that control is useful for this game rather than an engineering tax; native-wrapper implications; asset/import/tooling throughput; save/distribution recovery. |

The four principal candidates remain justified because they cover meaningfully different production hypotheses:

- **Unity/URP:** integrated native-game-production hypothesis.
- **Godot:** open-source native-engine hypothesis.
- **Babylon.js:** code-first browser/web-native hypothesis.
- **PlayCanvas:** browser-first integrated-editor hypothesis.

Unreal is useful as an **upper-capability/native comparator** where its sophisticated art/animation systems might alter E1–E5 results; Three.js is useful as a **lower-framework/control comparator** and because Astral Bloom provides historical project familiarity. Neither historical familiarity nor feature abundance is sufficient to advance automatically. citeturn766915view0turn516917view1

Bevy, Flax and Defold should remain selective comparators. Phase 3 should spend evidence budget on them only if a cheap paper/build/import gate reveals a distinctive advantage relevant to the actual project. That preserves breadth without turning the experiment matrix into an unfinishable engine survey. citeturn516917view1

A candidate should be **screened out before expensive art work** if any hard gate fails: commercial rights cannot be established; the chosen distribution path is incompatible with intended release; clean builds cannot be reproduced; source/editable masters cannot be preserved; required automation cannot be lawfully/technically run; or the owner-directed workflow depends on undocumented expert intervention.

Beyond those hard gates, the comparison should remain empirical. No source reviewed here supports predicting which candidate will have the best iPhone frame time, thermal behavior, Celestial Folkcraft quality or authoring throughput for the project’s representative assets.

## Phase 3 practical feasibility plan

Phase 3 should be one **progressive evidence program** rather than a dozen disconnected prototypes. Every surviving technology receives the same representative content and scenarios first; only after the common baseline should engine-specific optimization be allowed. The extra optimization effort must be recorded so an engine cannot appear “faster” after receiving substantially more labor. This follows the accepted E6 closeout. citeturn881149view3

### Shared fixtures

Every candidate should begin from the same rights-cleared fixture pack:

**Character fixture:** one humanoid family containing representative darker skin rendering, knit garment, coiled/textured hair, facial variation and a motion set that exposes shoulder/hip/knee deformation and hair/garment problems.

**Hatchling fixture:** one representative hatchling identity with deterministic two-chart inputs, at least one growth/state change and emotional animation sufficient to test attachment.

**Environment fixture:** one small spherical/curved miniature scene containing painted wood, felt, yarn/knit, soft vegetation-like fibers, one interior/exterior lighting transition and enough repeated props to expose batching/draw/import behavior.

**Gameplay fixture:** one resident schedule, one companion need/memory/autonomy loop, one interruption, one care interaction, one discovery and one personalization-visible consequence.

**Data fixture:** synthetic birth moments including known times, unknown-time cases, timezone/boundary cases and independent astronomical expected values.

**Persistence fixture:** a versioned save with character state, world state, personalized stable IDs, companion memory and a small optional-sharing payload.

The fixture pack itself must have a provenance manifest before candidate comparison begins.

### Gate sequence

| Gate | Experiments consolidated | Dependency | Evidence required | Pass / stop rule |
|---|---|---|---|---|
| **Rights and reproducibility gate** | R9 + O3/O6 foundations | None | exact engine/tool versions; license/plan/entity record; dependency lock; clean repository setup; build recipe; exported editable masters | **Stop** a candidate if commercial use/distribution or reproducible clean setup cannot be established within the owner-approved gate cap. |
| **Asset/import gate** | E1, E3, partial E4/E5 | Rights gate | same humanoid + environment imported; source/master preserved; screenshots/video at play distance and in motion; import corrections logged | **Stop or downgrade** if representative hair/garment/material data cannot survive a maintainable pipeline or correction burden exceeds the predeclared experiment cap. |
| **Founder workflow gate** | O1, O2 | Basic build/import | actual iPhone-directed request → edit → validate → build → preview → revise → approve → preserve cycle; remote graphical/headless tasks separately logged | Pass requires the full cycle to be reproducible with declared human/tool roles. Hidden rescue work is recorded as workflow cost, not ignored. |
| **Matched mobile gate** | E6 + O3 | Representative assets | same common scene on the same named physical device/OS, then one engine-optimized pass; profiler captures and thermal/session notes | Compare common baseline first. 30 fps / 33.33 ms is a preliminary reference and 60 fps / 16.67 ms aspirational; neither is yet a binding ship threshold. citeturn881149view3 |
| **Character/personalization gate** | E2, E4, E5 + 2D deterministic personalization | Asset/mobile gate | chart → symbolic vector → two-chart vector → stable identity/growth; garment fit; facial/animation/contact corrections; deterministic reruns | Stop if same inputs cannot reproduce stable IDs/results or if personalization compromises representative character quality. |
| **Cohesive gameplay gate** | companion attachment/memory/autonomy; data-driven simulation; curved-world navigation/camera | Character/mobile gate | one coherent playable slice; state/event logs; schedule/interruption behavior; camera/navigation footage; representative player observation | Candidate must support the intended care/exploration loop without architecture-specific exceptions that alter the design. |
| **Durability/privacy gate** | O4, O5, O6 | Working slice | interrupted-write tests, intentional corruption, migration, restore, simulated device loss, environment loss, minimal sharing flow | Stop if durable recovery requires undocumented cloud state or sharing exposes data beyond the declared payload. |
| **Human/accessibility gate** | Phase 2D layered verification | Stable slice | owner review + small representative-player sessions; touch/readability/accessibility observations; issue severity | No engine winner from technical metrics alone; emotional attachment and usability evidence join the decision record. |

### Measurement protocol

For **every attempt**, record the exact candidate/version, target path (native, browser or wrapper), device model, OS version, render resolution, refresh/fps cap, brightness setting, initial battery/thermal state where obtainable, session duration, scene revision/hash and build configuration. Native and web results must never be merged into one “engine result.” This implements the accepted 2B/2C qualifications. citeturn881149view3turn282226view1

Performance evidence should include frame time rather than FPS alone, CPU/GPU timing where exposed, peak and steady memory, application/load time, package/download size, thermal behavior/throttling observations and sustained-session behavior. Visual review must happen at **actual play distance and in motion**, because coiled hair silhouette, knit texture, facial appeal, contact artifacts and miniature material readability can disappear or become objectionable differently than in static close-ups. citeturn881149view3

Production evidence should include total elapsed time, active human time by role, machine/compute time where billable, first-pass acceptance, manual-correction count, rejected generations/iterations, number of tool transitions, build/review turnaround, editable-master preservation and cash cost. AI-assisted steps receive exactly the same accounting; there is no assumed multiplier.

Founder-workflow evidence should additionally record **cognitive burden**: number of separate systems/accounts touched, number of terminal/desktop-only interventions, context switches needed to approve a change, recovery steps after an error and whether the owner could determine what changed from her iPhone review surface. O1 is about the production relationship, not merely whether a build reaches a phone. citeturn282226view1

### Cheap gates first

The order matters economically. A candidate that fails licensing, source recovery or a clean mobile build should not receive a polished character. A candidate that cannot preserve representative imported assets should not receive a full gameplay slice. The expensive attachment/player tests should happen only after the implementation can carry the intended visual and persistence workload.

Similarly, AI 3D generation should first be tested on one bounded non-hero and one deliberately difficult representative asset. The evaluation should compare the **accepted editable master** against manual/hybrid production, including cleanup and rights review. Generating more samples before learning whether topology, UVs, rigging and authorship records are acceptable would produce misleading throughput.

### Preliminary decision gates

Phase 3 should end with **conditional evidence**, not an automatic winner. A candidate can advance to owner review if it has:

- a demonstrable commercial/right-to-distribute path;
- recoverable source and editable masters;
- clean reproducible mobile builds;
- acceptable representative Celestial Folkcraft art at play distance and in motion;
- measured mobile performance without disqualifying sustained thermal/memory behavior;
- deterministic personalization and durable saves;
- a workable owner-directed request/review/revision cycle;
- acceptable external-service exit characteristics;
- and no unresolved critical privacy/provenance defect.

“Acceptable” visual quality, founder burden and emotional attachment need owner/player evaluation; this report does not invent numeric thresholds for them. Likewise, the 30/60 fps references remain preliminary until the target device class, scene budget and quality floor are established. citeturn881149view3

Before execution, the owner should set a **candidate-level evidence cap** in hours and cash for each gate. Exceeding a cap should trigger review rather than silently adding more labor. This is the simplest protection against a technically difficult candidate winning only because it absorbed more engineering attention.

## Evidence addendum and unresolved questions

The material Phase 2C source-mapping gap can be reduced through a portable claim-to-source crosswalk for the claims most likely to influence architecture:

| Claim | Current primary source | Status |
|---|---|---|
| Safari ITP 7-day script-writable-storage condition and home-screen exemption | `https://webkit.org/tracking-prevention/` | **Corroborated** citeturn608696search6 |
| Godot native Mobile vs web Compatibility renderer | `https://docs.godotengine.org/en/4.7/about/list_of_features.html` | **Corroborated** citeturn608696search8 |
| Godot web editor not recommended as production editor | `https://docs.godotengine.org/en/4.7/tutorials/editor/using_the_web_editor.html` | **Corroborated** citeturn608696search7 |
| Apple minimum-functionality/privacy/review constraints | `https://developer.apple.com/app-store/review/guidelines/` | **Corroborated/current** citeturn505220search1 |
| Apple third-party AI personal-data disclosure/permission | same | **Corroborated/current** citeturn505220search1 |
| Apple external AI service disclosure during review | `https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review` | **Corroborated/current** citeturn505220search2 |
| PlayCanvas hosted project cancellation behavior | `https://playcanvas.com/plans` | **Corroborated/current** citeturn278427view3 |
| PlayCanvas public-content license | `https://playcanvas.com/terms` | **Corroborated/current** citeturn278427view4 |
| Unity financial thresholds/runtime fee position | `https://unity.com/legal/editor-terms-of-service/software` | **Corroborated/current** citeturn278427view0 |
| Unity automated build/agent entitlement is plan-sensitive | same | **Corroborated/current** citeturn278427view0 |
| Steam pre-generated/live AI disclosure | `https://partner.steamgames.com/doc/gettingstarted/contentsurvey` | **Corroborated/current** citeturn505220search0 |
| Swiss Ephemeris dual license | `https://www.astro.com/swisseph/swephinfo_e.htm` | **Corroborated/current** citeturn278427view9 |
| U.S. AI copyright-registration disclosure | `https://www.copyright.gov/ai/ai_policy_guidance.pdf` | **Corroborated** citeturn505220search7turn505220search8 |

The remaining unresolved questions are concrete enough to hand directly into Phase 3:

**Target hardware.** No exact owner iPhone model/OS was supplied in the research record reviewed here. Phase 3 must name the physical device and OS at test time instead of using a generic “iPhone” target. A broader low/mid/high device matrix can follow only if the intended support floor is defined.

**glTF/import parity.** There is still no project evidence showing equivalent hair, garment weights, morphs/correctives, animation, material features and LOD behavior across Unity, Godot, Babylon/PlayCanvas and strategic comparators. This remains an E1/E4/E5 import experiment.

**Unity GPU Resident Drawer.** Its existence/features do not establish benefit for this scene. Any Phase 3 use must pin the Unity/API version and compare measured frame/CPU/GPU behavior against the same scene without treating the feature name as evidence of performance.

**Web storage durability.** The WebKit seven-day ITP rule has been correctly qualified, but ITP is only one failure mode. Home-screen exemption does not solve user clearing, OS storage pressure, app/site deletion, device loss or schema corruption. O4 must test those independently. citeturn608696search6

**Wrapper acceptance.** Apple’s current review rules cannot preapprove a future wrapped web build. Phase 3 can establish that the app supplies substantive game functionality, native-quality interaction and appropriate privacy behavior; final store acceptance remains a distribution risk until review. citeturn505220search1

**AI production entitlement.** No OpenAI, GitHub, Adobe, Meshy, Tripo, ElevenLabs or other paid plan is presumed available. Any AI experiment must snapshot actual product, plan, terms, data-use setting and commercial-output rights before use. citeturn278427view6turn437589search0turn437589search9

**AI productivity.** No multiplier is established. Phase 3 should report accepted-asset/code throughput with and without the chosen assistance where a fair comparison is practical, including cleanup and rejection time.

**Production art staffing.** The E1–E5 planning bands are deliberately provisional. A single representative family, hatchling and environment kit should generate the first project-specific staffing forecast.

**Ephemeris choice.** Astronomy Engine offers a permissive route and Swiss Ephemeris offers a dual-license route; neither is selected. Accuracy, unknown-time handling, platform footprint, independent fixture agreement and licensing should all be recorded before a recommendation. citeturn730360search0turn278427view9

**Contractor jurisdiction.** U.S. federal copyright principles support written assignment, but moral rights, employment classification, privacy, voice/likeness and contractual enforceability vary by location. Production agreements require qualified legal review before hiring.

**Marketplace entity/seat status.** The legal entity that will acquire production assets has not been specified. This matters for Unity Asset Store, hosted-tool organizations, contractor seats and invoice provenance.

**Distribution scope.** Native iOS, Android, web/PWA, wrappers and desktop storefronts impose different rights, privacy, build and operational burdens. Phase 3 should compare them as separate delivery paths rather than collapsing them into “mobile/web.” citeturn282226view1turn608696search6turn505220search1

**Long-term maintenance.** Production economics remain incomplete until Phase 3 measures dependency update frequency, clean-build recovery time, engine upgrade friction, schema migrations and service-exit effort. A pipeline that is cheap to start but expensive to restore or update can be the higher-cost production choice.

The evidence therefore supports a precise handoff: Phase 2 has narrowed the unknowns from “which technology has the best feature list?” to “which technology can repeatedly produce *this* emotional, tactile, personalized game on the target phone, through the owner’s real workflow, with durable source, lawful provenance and tolerable total labor?” Phase 3 can answer that with shared fixtures, cheap gates, matched device conditions, explicit rights records and measured human effort. No current evidence justifies converting that question into a final stack selection before those tests. citeturn516917view1turn881149view3turn282226view1turn282226view3