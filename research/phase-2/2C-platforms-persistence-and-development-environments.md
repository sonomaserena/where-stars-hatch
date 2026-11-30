# Where Stars Hatch — Phase 2C: Platforms, Persistence and Development Environments

**Research scope:** R3 — Platform and distribution; R4 — Development environment and infrastructure; R7 — Persistence, sharing and privacy  
**Research date:** November 30, 2026  
**Status:** Independent preproduction research. No production technology, distribution route, persistence architecture, backend, budget, staffing model, or production requirement is approved by this report.

**Downloadable standalone Markdown:** [2C-platforms-persistence-and-development-environments.md](sandbox:/mnt/data/2C-platforms-persistence-and-development-environments.md)

The exported file was programmatically checked after generation: all fourteen required sections are present; the embedded register contains 124 numbered source entries, S1–S124; and every numbered body reference resolves to an entry in that register.

## I. Executive Summary

Where Stars Hatch can be developed professionally without requiring its founder to become a conventional desktop software engineer, but the evidence favors a **multi-environment operating model** rather than one universal tool. Code, documentation, validation, CI, and many asset inspections can live in reproducible headless environments; high-quality 3D authoring still benefits from a graphical workstation; iOS signing remains tied to Apple tooling and macOS; and physical-device verification remains necessary for a mobile-first 3D game. An iPhone can function as the founder’s principal direction, review, approval, and issue-management surface when the workflow deliberately produces phone-readable previews, build links, render turntables, diffs, test evidence, and bounded agent tasks. It is a poor replacement for sustained precision manipulation inside a 3D editor. GitHub Codespaces/dev containers, Actions, hosted macOS, graphical cloud desktops, remote-owned workstations, and phone-accessible coding-agent workflows can therefore be combined according to task rather than forced into one environment. citeturn918701search6turn918701search7turn981337search30turn867981search0turn867981search9

For distribution, four routes remain credible enough for controlled Phase 3 comparison: **web/PWA, web technology packaged inside a native wrapper, native or engine-exported iOS/Android applications, and a hybrid strategy that uses web previews while shipping native mobile builds**. Modern browser capability is materially stronger than Astral Bloom’s historical Three.js r149 implementation: Safari 26 supports WebGPU, PlayCanvas can request WebGPU with WebGL 2 fallback, and Babylon.js maintains WebGPU and WebGL paths. Browser delivery nevertheless retains distinct lifecycle, storage, asset-loading, backgrounding, and browser-update constraints. A wrapper also has to satisfy Apple’s minimum-functionality review requirements rather than merely package a website. citeturn620642search0turn620642search4turn604117search2turn182185search1

Among the inherited Phase 2A engine candidates, current evidence continues to justify comparative attention to **Unity/URP, Godot, Babylon.js, and PlayCanvas** without selecting among them. Unity has mature native-mobile and web output but materially different renderer/runtime paths and current licensing thresholds. Godot has native iOS/Android export and a web path constrained to the Compatibility/WebGL 2 renderer rather than its native mobile renderers. Babylon.js is strongest as a code-first web engine, with Babylon Native/React Native representing a distinct native route that requires its own validation. PlayCanvas provides unusually direct browser collaboration and device previewing, but its own introductory documentation expects a desktop browser; browser availability therefore does not establish comfortable touch-only iPhone authoring. Unreal remains a high-capability strategic comparator with greater likely editor/build overhead; Defold, Flax, Bevy, and contemporary Three.js remain selective comparators. citeturn135842search0turn135842search3turn604117search3turn620642search2turn620642search5turn604117search0turn822048search7turn822048search9

Persistence should be treated as an emotional-retention system. Astral Bloom’s single-key, unversioned `localStorage` implementation with swallowed write errors is a documented historical risk; it is not evidence that browser games inherently have fragile saves. A durable design, regardless of target platform, should be evaluated around **versioned state, atomic or transactional commits, explicit write failure handling, corruption detection, multiple recovery points, tested migrations, export/import, and separation between irreplaceable progression and replaceable caches**. Browser storage can use IndexedDB and OPFS and request persistent storage, while native local stores such as SQLite offer strong transactional primitives. Local retention and recoverability after storage loss remain separate questions. citeturn631943search0turn631943search1turn631943search6turn125591search3

WebKit’s seven-day behavior has been independently refreshed and confirms the accepted historical closeout’s correction. Intelligent Tracking Prevention applies its script-writable-storage rule after **seven days of Safari use without qualifying user interaction**, rather than seven elapsed calendar days; WebKit defines interaction to include click, tap, or keyboard input. The first-party domain of a home-screen web app is explicitly exempt from that ITP seven-day storage cap. Separately, WebKit’s storage subsystem has origin quotas, total quotas, storage-pressure eviction, persistent-storage heuristics, and LRU behavior. Describing Safari as universally deleting a game save after seven calendar days would therefore be inaccurate. citeturn125591search0turn125591search1turn125591search2turn125591search3

The strongest privacy hypothesis is **local-first personalization with deliberate separation of raw birth inputs from the minimum derived gameplay state that actually needs to persist or be shared**. Birth date, time, location, online identifiers, and derived inferences can constitute personal information under applicable privacy regimes. Hashes, chart signatures, seeds, or derived profiles must therefore not be assumed anonymous merely because raw values are absent. Optional social features can be investigated first as bounded invitations, selective snapshots, or derived relationship artifacts rather than as continuously shared mutable worlds. Information about a second person who never creates an account is a distinct consent and legal-review problem. Apple and Google additionally impose platform privacy disclosure requirements for data transmitted off device. [S66–S73]

The most coherent founder-accessible candidate operating models are: reproducible cloud engineering with web previews; browser-hosted authoring plus repository automation; remote graphical workstations plus native engine build hosts; hybrid headless engineering with specialized graphical art; an owned remote-accessible workstation; and specialist collaboration combined with AI-assisted engineering and cloud builds. The evidence does not justify collapsing these into one winner. Phase 3 should test complete workflows: request → implementation → validation → build → phone review → revision → approval → preservation. citeturn918701search7turn981337search18turn867981search0turn867981search7turn620642search2

The preliminary cost evidence demonstrates why specialization matters. GitHub personal accounts include Codespaces quotas, with current overage pricing starting at $0.18/hour for a two-core machine and $0.07/GB-month of storage. GitHub Copilot currently ranges from a free tier through Pro at $10/month, Pro+ at $39/month, and Max at $100/month. A persistent entry-level fractional-GPU AWS WorkSpace was published at $193/month in an AWS 2026 us-east-1 example, showing how quickly always-on graphical infrastructure can dominate a small project’s fixed service cost. Apple’s developer membership is $99/year in the U.S.; Google Play registration is $25 one-time. These are research inputs, not approved spending. citeturn918701search7turn182185search3turn918701search4turn182185search0turn255031search6

The resulting decision posture is deliberate. Phase 2C approves no engine, storefront, persistence database, cloud provider, hosted editor, AI agent, or backend. The decisive Phase 3 question is whether a candidate combination can repeatedly move an iPhone-directed creative request into a validated artifact and real-device build, preserve meaningful player state through failures, and leave source, editable masters, and release evidence under project control.

## II. Project Constraints and Operational Requirements

The primary repository defines Where Stars Hatch as a preproduction project and explicitly leaves engine, renderer, asset pipeline, and distribution open. `AGENTS.md` applies the Fresh Foundation Principle, requires evidence classes to remain distinguishable, favors local-first treatment of sensitive birth information, and prohibits accidental establishment of credentials, player-data handling, production infrastructure, or final technical commitments. The research index identifies R3, R4, and R7 as unresolved workstreams. [S1–S3]

The accepted Phase 2A closeout retains Unity, Godot, Babylon.js, and PlayCanvas as principal comparison candidates; Unreal and contemporary Three.js as strategic comparators; and Bevy, Flax, and Defold for selective investigation. It further states that the original Phase 2A 76-source register was unavailable and requires later primary-source reconciliation rather than reconstruction. The accepted Phase 2B closeout preserves Blender as a comparative editable-master control, accepts nine qualified recommendations and six revised experiments, keeps CharacterForge evidence bounded, and explicitly warns against conflating an engine’s native and web render paths or assuming browser-hosted editors are usable as primary iPhone authoring environments. [S4–S7]

For Phase 2C, viable production arrangements need to preserve five forms of control:

| Control | Operational meaning |
|---|---|
| Creative control | The founder can request, inspect, reject, and revise visible results from an iPhone without personally manipulating a desktop editor during ordinary review. |
| Technical control | Source, editable masters, build recipes, versions, and validation logic remain inspectable and exportable. |
| Recovery control | Interrupted agents, expired workspaces, failed builds, provider outages, and storage loss have explicit recovery paths. |
| Release control | An approved source and asset state can be associated with a build and test record; production signing secrets remain scoped. |
| Privacy control | Raw birth inputs can remain local by default and sharing has explicit purpose, consent, revocation, and deletion boundaries. |

These are research criteria derived from the project brief. They are not binding production requirements.

Astral Bloom supplies three particularly consequential historical cautions. First, its save implementation used one mutable local-storage key, lacked schema migration and recovery structure, and suppressed write errors. Second, no accepted audit established actual long-term physical-iPhone storage retention. Third, the historical assistant environment audit did not establish Blender/GPU capability, and actual ChatGPT/Codex tool access remained unverified. The closeout also corrected the earlier overgeneralized “seven days without a visit” description of WebKit storage. [S88–S92]

CharacterForge provides useful evidence about what disciplined automation looks like without proving production readiness. Its native Python GLB operations were tested only on small synthetic fixtures, report source/output digests, reject unsafe conditions, and label results unvalidated. Its optional Blender 4.2+ background adapter exists in code but the repository explicitly states that no actual Blender import, bind, garment transfer, or export had been run because a Blender runtime was unavailable. [S93–S94]

Software Foundry likewise supplies governance rather than a production dependency. Its reference catalog requires separate checks for identity, rights, security, relevance, project fit, freshness, and authority. Its licensing/security rules specifically reject inferring permission from public visibility, repository stars, or a top-level license alone and require least privilege, isolated evaluation, exact versions, provenance, rollback, and separately scoped hosted-service terms. [S95–S97]

## III. Mobile Platforms and Distribution Strategies

### Browser web applications

A browser build offers the lowest-friction public or private preview route. A URL can be opened directly on the founder’s iPhone, distributed to testers without binary signing, and deployed through ordinary web CI. Current web engines can target WebGL 2 broadly and increasingly use WebGPU where available. PlayCanvas requires WebGL 2 and can request WebGPU with WebGL 2 fallback; its documented WebGPU support includes Safari 26+ on iOS/iPadOS. Babylon.js has maintained WebGPU support alongside its WebGL implementation since Babylon.js 5.0. citeturn620642search0turn604117search2

Browser delivery creates distinct operational obligations. Game assets have to be fetched and cached; offline operation depends on service workers/cache strategy rather than installed application bundles alone. Browser storage remains origin-managed. Mobile operating systems can suspend or terminate browser processes while backgrounded, so the game cannot rely on a graceful shutdown callback to perform its only save. Browser/OS updates can alter runtime behavior even when project code has not changed. Threaded WebAssembly or other `SharedArrayBuffer` use can require cross-origin isolation, which affects hosting headers and embedded third-party content. Safe-area and touch handling must be treated as application design, not assumed from a desktop canvas.

Direct web commercial distribution avoids app-binary review, but the project would then own more of its purchase entitlement, restoration, hosting, account recovery, and support model. That trade becomes material only after a monetization direction exists; Phase 2C does not choose one.

### Installed progressive web applications

A PWA can add a home-screen launch experience, service-worker caching, and an application-like fullscreen surface while preserving URL-based deployment. For Where Stars Hatch, it is particularly valuable as a founder preview mechanism because a test build can behave more like an installed game without TestFlight.

On current WebKit, home-screen installation also changes storage semantics. WebKit states that the home-screen application’s first-party domain is exempt from ITP’s seven-day script-writable-storage cap and that its website data is isolated from Safari. Safari 17+ additionally gives standalone web apps the same origin quota class as browser apps. These changes improve expected local retention; they do not make a PWA save inherently recoverable after app deletion, site-data clearing, device loss, or an unbacked device replacement. citeturn125591search1turn125591search3turn125591search7

### Native wrappers and hybrid applications

A Capacitor/Cordova-style wrapper packages web code in a native shell and can expose native device services through plugins. PlayCanvas officially documents this approach and distinguishes two forms: embedding the web build inside the app for offline operation, or loading a hosted URL, which keeps the app network-dependent. Its iOS packaging instructions still require Xcode, a Mac, a signing team, and device testing. citeturn620642search4

A wrapper does not automatically become a native renderer. A WebView-based build still uses the embedded browser graphics/runtime path. A separate technology such as Babylon Native is materially different because it embeds Babylon’s JavaScript-facing model into a native rendering host. The two approaches need different performance and maintenance evidence. citeturn604117search3turn604117search21

Apple review policy is the other consequential constraint. Guideline 4.2 requires an app to provide features, content, and UI beyond a repackaged website. Where Stars Hatch could plausibly satisfy that standard as a substantial game, especially with bundled content, native lifecycle handling, haptics, offline operation, and platform integration, but review acceptance cannot be guaranteed by architecture alone. citeturn182185search1

### Native and engine-exported mobile applications

Native or engine-exported applications offer the cleanest route to platform graphics APIs, installed assets, haptics, audio, store purchases, platform accessibility, and OS-level backup/sync integrations. Unity’s current system requirements use Metal on iOS and OpenGL ES 3 or Vulkan on Android. Godot and Unreal similarly separate native mobile renderers from web. Android treats Vulkan as its modern low-level graphics API while retaining OpenGL ES device compatibility paths. citeturn135842search0turn918701search2

The cost is a more complex release toolchain. iOS requires macOS/Xcode somewhere in the pipeline for ordinary engine-generated Xcode projects, signing, troubleshooting, and App Store submission. Android needs the engine-appropriate Android SDK, NDK, JDK, keystore, and packaging setup. Both stores introduce review/testing metadata and versioning, and each native platform can regress independently after engine, SDK, or OS updates.

### Development previews, private testing, public release

| Stage | Web / PWA | iOS | Android |
|---|---|---|---|
| Development preview | Branch URL, private hosted URL, local network, PWA | Simulator/device build via Xcode or CI | Emulator/device/debug package |
| Private external test | Authenticated URL or test PWA | TestFlight | Internal/closed Play testing |
| Public release | Public URL/PWA | App Store | Google Play, alternate store, or permitted direct distribution |
| Commercial distribution | Web merchant/entitlement layer | Paid app and/or IAP under applicable App Store rules | Paid app and/or Play Billing under applicable Play rules |

TestFlight supports large external beta cohorts and App Store Connect supports phased release. Google Play offers internal, closed, open, and production tracks; personal developer accounts created after November 13, 2023 currently have additional pre-production testing requirements. citeturn316711search9turn255031search7

### Storefront and commercial consequences

The Apple Developer Program currently costs $99 per membership year in the U.S. Apple’s guideline 3.1.1 requires IAP to unlock in-app digital functionality, subject to current regional/storefront exceptions and alternative-payment provisions. Apple’s developer terms and review rules have continued to change in 2026, so payment implementation must be revalidated at release time rather than frozen from this report. citeturn182185search0turn182185search1turn182185search6

Google Play currently charges a $25 one-time registration fee and requires Play Billing for digital goods in Play-distributed apps unless an applicable policy exception or regional alternative program applies. Google also explicitly permits developers to distribute Android apps through other stores or directly from a website. citeturn255031search6turn182185search2

A paid-upfront game can reduce entitlement complexity if the complete purchased experience is bundled or can remain accessible offline. A free game with optional digital purchases introduces receipt restoration, catalog/version management, offline entitlement caching, and platform-specific purchase APIs. A subscription adds recurring entitlement state and service-continuity obligations. These are operational consequences rather than recommendations.

### Regional alternative distribution

Apple now supports alternative marketplaces and web distribution under specific European Union rules, eligibility criteria, notarization, domain, customer-support, and OS-version requirements. These are jurisdiction-specific mechanisms rather than a universal iOS escape hatch. Android’s alternate-store and direct-distribution model is broader. citeturn255031search3turn255031search4turn182185search2

### Platform-route comparison

| Route | Principal strengths | Principal limitations | Required Phase 3 proof |
|---|---|---|---|
| Browser | Immediate URL preview, low deployment friction, broad reach | Browser lifecycle, first-load size, storage/recovery, browser variance | Sustained iPhone play, background/restart, real storage |
| PWA | Installable/offline-capable, home-screen review, better iOS storage posture | Still web runtime; app/site-data removal remains possible | Home-screen install/update/retention test |
| Wrapper | Store access while preserving web code, native plugins | Apple 4.2 risk; WebView performance/lifecycle; dual toolchains | Native shell + real device + policy checklist |
| Native engine export | Platform APIs, strongest renderer control | macOS/signing, SDK matrix, engine/platform regressions | Matched iOS/Android builds and update |
| Web preview + native release | Fast founder feedback plus native shipping path | Preview may diverge from native runtime | Explicit parity boundaries and same-scene comparison |

## IV. Engine-to-Platform Compatibility

The table below refreshes the inherited candidate structure without turning it into a shortlist.

| Candidate | Development hosts | Native mobile | Web deployment | Rendering distinction | Automation | Current operational issue |
|---|---|---|---|---|---|---|
| **Unity 6.x / URP** | Windows, macOS, Linux | iOS, Android | Unity Web | iOS Metal; Android GLES/Vulkan; web path separate | CLI/batchmode, build scripts, test tooling | Mature mobile pipeline; licensing threshold and substantial editor/toolchain footprint |
| **Godot 4.x** | Windows, macOS, Linux; Android editor | iOS, Android | HTML5 | Godot 4 web uses Compatibility/WebGL 2; native renderers differ | `--headless`, CLI export/test | Strong source/licensing control; no iOS editor |
| **Babylon.js** | Any modern web-development host | Through Babylon Native/React Native, separately | First-class | WebGL + WebGPU; native runtime distinct | npm/Node CI, visualization tests | Native path adds C++/React Native surface |
| **PlayCanvas** | Browser editor + external code tools | Usually wrapper route for stores | First-class | WebGL2 default, WebGPU request/fallback | REST API, Editor API, MCP | Excellent phone preview; hosted-editor dependence and phone-authoring uncertainty |
| **Unreal Engine** | Desktop editor platforms | iOS, Android | No current first-class Epic web export | Native mobile renderer | command line/build automation | High graphical/build footprint; strategic comparator |
| **Three.js** | Any web-development host | Wrapper/custom native integration only | First-class | WebGL/WebGPU renderer paths | ordinary JS CI | High architectural freedom, fewer integrated game-production systems |
| **Defold** | macOS, Windows, Linux editor | iOS, Android | HTML5/Wasm | platform-specific backends | `bob` CLI | Compact pipeline; narrower high-end 3D authoring ecosystem |
| **Flax 1.12** | desktop editor | iOS, Android | Experimental WebGPU export | web support explicitly incomplete | build utility/CLI | Young web path; commercial royalty model |
| **Bevy** | code-first Rust environment | mobile possible with integration work | web/Wasm possible | implementation-dependent | strong CLI ecosystem | Large project-owned editor/tooling burden |

Unity’s current documentation lists mobile and web player targets and explicitly separates their graphics requirements. In 2026, Unity Personal remains free while the user’s finances remain under the $200,000 threshold; Unity Pro is listed at $2,310/year per seat prepaid or $210/month and becomes required above the Personal financial threshold under current terms. citeturn135842search0turn135842search1turn135842search2

Godot is MIT licensed, and the project retains ownership of game content. Its web documentation is a consequential constraint for this research: Godot 4 web export uses the Compatibility renderer and WebGL 2 rather than assuming the same behavior as native Forward+ or Mobile renderers. Headless operation is supported. This makes Godot a plausible native candidate with a useful web-preview capability, while also requiring separate native/web evidence. citeturn135842search3turn725839search5turn725839search6

Babylon.js supports WebGPU while maintaining WebGL compatibility. Babylon Native’s stated goal is to run Babylon.js-style JavaScript across native Windows, macOS, iOS, Android, and Linux hosts; Babylon React Native currently supports Android and iOS as primary targets. This makes it a meaningful bridge candidate, but its native execution model is sufficiently different from browser Babylon.js that it should be treated as another platform implementation rather than a transparent packaging step. citeturn604117search2turn604117search3turn604117search4

PlayCanvas has the strongest current documented browser-authoring/mobile-preview integration among the principal candidates. Its editor supports live device updates, branches/checkpoints, REST automation, an MCP server, and downloadable/self-hosted applications. Current plans are free for public-project use, $15/month Personal for private projects/10 GB storage, and $50/seat/month Organization for broader team management. A significant service-exit detail is that private projects become locked when a paid subscription is cancelled unless the user resubscribes or makes them public; published apps are unaffected. Independent exports are therefore necessary if it remains under consideration. citeturn620642search1turn620642search2turn135842search4

PlayCanvas’s claim that its editor can be accessed from iOS and Android needs qualification. Its official “Your First App” guide says a free account and **desktop browser** are required, and mobile debugging still often relies on desktop developer tools or a Mac for iOS inspection. Phase 3 must therefore distinguish “the editor opens on a phone” from “the founder can successfully perform sustained precision scene work on a phone.” citeturn620642search5turn620642search8

Unreal remains a strategic quality/feature comparator. Under Epic’s current standard game terms, royalty-bearing products pay 5% on lifetime gross revenue above the first $1 million. Its likely workstation, build, shader, and specialist burden is higher than the principal lightweight candidates, so substantial experimentation should be justified by an actual Phase 2B quality advantage. citeturn604117search0turn604117search18

Defold currently supports iOS, Android, and HTML5 and exposes the `bob` CLI builder for automated bundles. Its FAQ identifies current iOS, Android, desktop, and web runtimes and 1.14.2-era graphics changes. Its relatively compact runtime is worth a targeted comparison if bundle/startup efficiency becomes important. citeturn822048search7turn822048search8

Flax 1.12 added experimental WebGPU-based web support in May 2026; its own release notes warn that the feature remains incomplete, including missing C# support in the web target. Flax currently states a 4% royalty on commercial earnings exceeding $250,000 per calendar quarter. It remains a selective comparison rather than an equivalent mature web candidate. citeturn822048search9turn822048search10

Three.js should be reevaluated as a contemporary library, not through Astral Bloom r149. Its modern WebGPU work and the much broader current browser graphics environment supersede the historical implementation as evidence about raw capability. The larger question for Where Stars Hatch is production-system burden: Three.js provides less integrated game/editor/persistence/build structure, so the project would own more architecture.

All serious candidates can coexist with Phase 2B’s editable-master principle if DCC masters are retained independently from runtime exports. The project should distinguish a `.blend` or other editable source, the interchange export, and the engine-imported artifact. CharacterForge itself warns that Blender exports can change attributes, topology, node names, or other representation details, reinforcing the need for source/output hashes and visual/runtime validation. [S6, S94]

## V. Professional Development Environments

### Repository-based cloud development

GitHub Codespaces is a strong candidate for source editing, documentation, tests, web builds, Python validation, dependency setup, and lightweight asset inspection. `devcontainer.json` can define the runtime and tool setup, making a new codespace substantially reproducible instead of relying on manually configured machines. citeturn918701search5turn918701search6

Current personal-account quotas are 120 compute-hours and 15 GB-month storage on GitHub Free and 180 compute-hours/20 GB-month on GitHub Pro. Overages currently price at $0.18/hour for two cores, $0.36/hour for four cores, $0.72/hour for eight, and $0.07/GB-month storage. A stopped codespace ceases compute billing but continues to consume storage. The environment is still disposable: source and meaningful outputs must be committed or exported rather than left only in a workspace. citeturn918701search7

Codespaces is well suited to CharacterForge’s already-verified native Python GLB operations, save-migration tests, content hashes, manifests, schema checks, web builds, and documentation. It is not a substitute for an interactive GPU DCC workstation.

### GitHub Actions and CI

GitHub Actions provides Linux, Windows, macOS, and specialized larger/GPU runner classes. Current metered rates vary by runner; examples include $0.006/minute for standard two-core Linux, $0.010/minute for Windows, and substantially higher rates for macOS and GPU runners. Artifacts, caches, and retained output are separate capacity/cost concerns. citeturn316711search5turn316711search6turn316711search7

A cost-efficient division would assign Linux to tests, manifests, web builds, content validation, and ordinary Python; use GPU only for measured rendering/compute requirements; use macOS only for work that requires Apple’s toolchain; and copy approved releases to durable storage rather than assuming CI artifacts are a permanent archive.

### Remote graphical and GPU workstations

Blender and full engine editors need a graphical environment when a task involves visual material editing, rigging, animation curves, lighting, scene composition, or interactive profiling. AWS WorkSpaces now has fractional and full NVIDIA L4 G6 graphics bundles. AWS’s 2026 launch material gives an illustrative monthly us-east-1 Windows price of $193 for `Graphics.g6f.large` and $277 for `Graphics.g6f.xlarge`, while full-GPU classes rise further. G6-class hardware is also available in US West (Oregon). citeturn918701search3turn918701search4turn981337search4

This evidence supports an **on-demand or fractionally provisioned graphics hypothesis** for intermittent art production. It does not approve AWS. Exact Oregon prices, licensing, storage, idle behavior, and streaming performance would need a current calculator quote before any future provisioning.

Phone access exists but has workflow constraints. AWS is moving WorkSpaces toward DCV and documents web/PWA access for iOS/Android; mobile browser backgrounding can temporarily disconnect sessions. Microsoft’s Windows App supports iOS/iPadOS connections to Azure Virtual Desktop, Windows 365, Dev Box, and remote PCs. These tools can make a desktop environment reachable from the founder’s phone, but small-screen precision and touch ergonomics make them more credible for supervision and narrow corrections than for hours of mesh or animation editing. citeturn981337search18turn981337search30turn981337search16

An owned Mac or Windows workstation reachable remotely remains eligible and may become more economical once usage is sustained. Its advantages are direct custody, persistent caches, predictable configuration, and reduced cloud egress; its liabilities are hardware maintenance, power/network dependence, backup, and capital cost. Phase 3 should compare measured operating burden rather than assume cloud infrastructure is intrinsically more professional.

### Headless production

Blender can be automated in background mode and scripted with Python. The CharacterForge adapter supplies a particularly relevant bounded-execution design: hash the trusted source, copy it into scratch space, select only named operations, require a new output path, and leave the live source untouched. Its limitation is equally important: the repository states that no actual Blender runtime was available when the adapter was written, so syntax validation is not runtime verification. [S94]

Tasks that plausibly belong in CPU/headless environments include manifests, GLB structural checks, save/schema tests, dependency verification, asset inventories, hash calculation, deterministic packaging, and some conversion/export operations. Tasks that usually merit GPU or GUI evidence include interactive material/shader work, rig/weight review, animation refinement, lighting, performant viewport turntables, engine scene authoring, and GPU baking. A GPU can also execute a headless render, so “GPU” and “GUI” should remain separate dimensions in O2.

### iOS and Android build environments

iOS remains the environment most resistant to a phone-only production model. A Mac/Xcode environment is still required for ordinary native build configuration, signing, simulator/device debugging, and App Store submission. Hosted macOS CI can automate later builds, but initial setup and difficult signing/debugging failures still need Xcode access somewhere. Apple’s Xcode Cloud currently includes 25 compute hours per month with developer membership and offers paid tiers above that. citeturn182185search4turn316711search8

Android builds can generally run in Linux, Windows, or macOS environments according to engine requirements. Unity’s current Android requirements, for example, include SDK/NDK/JDK tooling. Real Android hardware remains necessary for GPU-driver, thermal, memory, backgrounding, and touch verification. citeturn135842search0

### Environment matrix

| Environment | Headless CPU | GPU/GUI | Persistence | Founder phone access | Primary role | Main continuity risk |
|---|---:|---:|---|---|---|---|
| Codespaces | Strong | Weak | Workspace can persist but is disposable | Browser/GitHub Mobile | Source, web, tests, Python | Uncommitted state lost at deletion |
| Actions | Strong | Specialized | Runner ephemeral | Logs/artifacts through GitHub | CI/build/validation | Artifact/secret assumptions |
| Cloud GPU desktop | Strong | Strong | Product dependent | Remote/PWA/client | Blender/engine editor | Idle cost, latency, service dependency |
| Owned remote workstation | Strong | Strong | Persistent if backed up | Remote desktop | Sustained art/native work | Hardware/site/network failure |
| Hosted macOS CI | Strong | Apple-specific | Ephemeral | CI/TestFlight results | iOS builds | Signing/configuration |
| Local/remote Mac | Strong | Strong | Persistent | Remote client | Xcode + art if adequate | Single machine if unbacked |
| Browser-hosted editor | Service-defined | Browser GPU | Vendor project storage | Direct browser | Web scene authoring | Vendor/account dependence |

## VI. AI-Assisted Development and Founder Accessibility

OpenAI Codex’s cloud workflow can execute repository tasks in OpenAI-managed environments, run commands and tests, and return code changes for review. Current OpenAI documentation says cloud environments are configured through the web/desktop experience and tasks can subsequently be initiated or continued from mobile. That is highly relevant to an iPhone-directed workflow. It does not establish that a given task has Blender, GPU hardware, Xcode, signing credentials, or arbitrary network access; those remain environment/configuration facts. citeturn867981search0turn867981search1

GitHub now documents initiating cloud coding-agent sessions from GitHub Mobile. Its supported agent ecosystem includes GitHub Copilot’s coding agent and configured third-party agents such as Claude and Codex. This gives the founder a credible phone-native surface for issue assignment, branch/PR review, comments, and bounded revisions. Current GitHub Copilot individual pricing is Free, Pro at $10/month, Pro+ at $39/month, and Max at $100/month, with agent/model usage consuming AI credits according to current plan rules. citeturn867981search7turn867981search8turn867981search9turn182185search3

Claude Code is a shell- and repository-oriented coding agent that can use command execution and MCP-connected tools, subject to its permission model. Its capabilities are meaningful only where the host environment provides the necessary software and permissions. A Claude Code session in a CPU container is not evidence of graphical Blender capability; a Claude Code session with an authorized Blender MCP/DCC integration similarly does not prove the agent can judge artistic output successfully. [S106–S107]

PlayCanvas’s new MCP server is particularly relevant to the founder model because it permits compatible coding agents, including Codex and Claude Code, to interact with editor projects. Combined with PlayCanvas live device updates, this creates a plausible path where an agent edits a scene and the founder reviews the running result on iPhone. The complete loop remains unverified and should be tested in O1. citeturn620642search1turn620642search2

The target production cycle should therefore be:

**Creative request → scoped task and acceptance evidence → bounded implementation or asset revision → automated validation → build/render/interactive preview → founder review on iPhone → annotated revision → approval → preserved source/master/build evidence.**

The founder should normally be responsible for intent, ambiguity resolution, visual/gameplay judgment, and authorization of sensitive actions. Desktop interaction can be delegated when the task intrinsically requires it.

Phone review quality differs by artifact:

| Artifact | Phone review suitability | Required supplemental evidence |
|---|---|---|
| Source/document change | High for scoped diffs and comments | Large refactors need summary + linked raw diff |
| Character model | High via turntable/web viewer | Weights/topology need DCC validation |
| Material | Good via reference renders/live scene | Shader/debug and color pipeline need desktop instrumentation |
| Animation | Good via short loops/in-game preview | Curves/root motion need DCC/editor |
| Interactive environment | High through web/PWA/TestFlight build | Profiling requires desktop/engine tools |
| Native build | Essential on the target iPhone | Build integrity requires CI/source evidence |
| Automated tests | Good through summarized result | Raw logs/artifacts retained for audit |

The distinction between “view” and “meaningfully direct revision” matters. A successful phone workflow needs stable object names, camera references, timestamps, before/after versions, and an acceptance checklist so a revision request can point to a precise artifact.

Bounded autonomous execution should use branches or isolated workspaces; command/network allowlists; no unapproved purchase, provisioning, or destructive operation; source hashes and fresh output paths for asset transforms; intermediate checkpoints; explicit spending limits where supported; preserved logs; and a rule that a fresh agent can reconstruct the task from repository/task evidence after interruption. This is consistent with Software Foundry’s least-privilege and authority-gate principles. [S96–S97]

No productivity multiplier is assumed. O1 should measure the number of interventions, revision success rate, elapsed active time, context loss, and actual quality.

## VII. Reproducible Builds, Asset Storage and Operational Continuity

A professional small-game pipeline needs to distinguish source, editable masters, runtime exports, and releases.

| Storage class | Examples | Appropriate properties |
|---|---|---|
| Source text | code, shaders, docs, schemas, manifests | Git, reviewable changes, pinned dependencies |
| Editable masters | `.blend`, source textures, audio sessions | versioned binary storage, independent backup, provenance |
| Runtime exports | GLB, compressed textures, audio banks | rebuildable where practical, content hashes |
| Build artifacts | web bundle, IPA, AAB/APK, symbols | immutable release archive, provenance, retention |

Git LFS is useful when binary assets need repository-like versioning, but it stores a new complete object version when a large file changes; downloads count against the repository owner’s bandwidth. Current personal GitHub plans include 10 GiB LFS storage and 10 GiB monthly bandwidth. Frequently changing multi-hundred-megabyte DCC masters can therefore create substantial growth. Generated intermediates and build artifacts may fit object/artifact storage better, while editable masters should receive durable backup outside ephemeral CI. citeturn918701search8

“Reproducible” should be decomposed:

**Source equivalence** means the exact source and editable asset revisions are identified.  
**Environment reproducibility** means the engine, SDK, package manager, compiler, Blender, export templates, and build scripts are pinned or declaratively recreated.  
**Artifact reproducibility** means rebuilt outputs can be demonstrated equivalent to a defined degree.  
**Release integrity** means the store/uploaded artifact can be traced to approved source and evidence.  
**Runtime equivalence** means the deployed binary behaves correctly on the target device.

Native signed applications can contain signing metadata, timestamps, store processing, and nondeterministic tool outputs that prevent universal byte-for-byte identity. Where Stars Hatch should therefore test **traceable controlled builds**, rather than promise byte-identical native binaries. A release record should preserve commit SHA, asset-manifest hashes, engine/SDK versions, CI workflow revision, artifact checksum before upload, store build identifier, and associated device-test evidence.

A checked-in dev container can pin a significant portion of the engineering environment. Web dependencies should use lockfiles. Engine projects should pin exact editor/export-template versions. Blender automation should pin Blender and script versions. Upgrades should be explicit migration work, not an ambient consequence of always installing “latest.” citeturn918701search6

Credentials must be a different asset class entirely. Signing private keys, provisioning secrets, App Store Connect API keys, Google service credentials, backend tokens, or player birth information must never be committed. CI secrets should be environment-scoped, revocable, and least-privilege. Production release should be separated from ordinary pull-request validation.

Hosted tools require service-exit planning. PlayCanvas is a concrete example: its current plan terms state that private projects become locked if the subscription is cancelled, while published applications remain unaffected. Project archives, external source repositories, and independent editable-master storage therefore become continuity controls rather than optional housekeeping. citeturn135842search4

A recoverable production environment should be able to lose one Codespace, one CI runner, one remote-desktop session, or one agent task without losing approved work. That requires commits/tags, independent master-asset backup, bootstrap automation, durable release archives, and tested restoration rather than backup creation alone.

## VIII. Persistent Player Worlds and Save Durability

The persistence candidates serve different purposes:

| Persistence route | Strength | Principal loss mode |
|---|---|---|
| `localStorage` | Simple and universal | synchronous string store, easy monolithic overwrite, browser/site deletion |
| IndexedDB | Async structured browser database | origin-level eviction/deletion, migration still application-owned |
| OPFS | Origin-private file semantics | removed with origin data; browser quota/eviction still applies |
| Native files | Direct application control | partial writes unless explicitly atomic; uninstall/device loss |
| SQLite | Mature ACID transactional store | schema migration and device-loss recovery still application responsibility |
| Platform cloud saves | Cross-device recovery in platform ecosystem | platform account/service dependency and conflicts |
| App cloud sync | Cross-platform potential | authentication, security, backend operations, conflict resolution |
| Player export/import | Provider-independent portability | user friction and hostile/corrupt import handling |

Browser storage is best-effort by default. `navigator.storage.persist()` can request persistent treatment, but browsers decide how that request is handled; quota and storage pressure remain relevant. OPFS is private to the origin, which is useful for application-managed files or embedded database approaches, but it remains origin storage and is removed when that origin’s data is removed. citeturn631943search6turn125591search3

The WebKit finding is especially important for project governance. ITP’s seven-day cap is measured in Safari-use days without qualifying interaction, not elapsed calendar time. Home-screen web apps have an explicit first-party exemption. Safari’s separate modern storage system can still perform eviction due to global quota/storage pressure, while persistent origins can receive stronger treatment. Expected retention therefore improved substantially compared with simplistic descriptions of early Safari web storage, but physical-device testing is still mandatory. citeturn125591search0turn125591search1turn125591search3

Native storage changes the failure model without solving device loss. SQLite implements transactional atomicity and crash/power-failure recovery semantics through rollback journal or WAL modes, subject to its durability configuration and underlying filesystem guarantees. This makes it a strong native candidate to investigate for structured progression, but it still needs explicit schema migration, backups, export, and restore behavior. citeturn631943search0turn631943search1turn631943search3

Android Auto Backup can include application files under platform rules and current quotas, and Google Play Games Saved Games provides snapshot/conflict mechanisms. Apple GameKit/iCloud similarly provides saved-game mechanisms and conflict handling. These are useful recovery layers but create account/platform dependencies; neither should be the only conceptual portability mechanism if the product intends a durable player-owned world. [S62–S64]

A serious save architecture should test the following properties:

**Versioned format.** Every save carries an explicit schema and application/content-version context.

**Atomic commit.** Either a new state fully commits or a previous valid state remains available.

**Integrity checks.** Corruption is detected rather than silently parsed into a damaged world.

**Recovery snapshots.** Several known-good save points exist instead of one mutable blob.

**Migration.** A newer app migrates a copy of an older save and leaves the original recoverable when migration fails.

**Rollback semantics.** A newer schema cannot casually strand a player if the application version is rolled back.

**Interrupted write behavior.** Process kill, background termination, quota exhaustion, and other partial-write cases are tested.

**Import validation.** External saves are treated as untrusted input, with size/version/schema checks.

**Durable/cache separation.** Downloaded assets, generated textures, compiled shaders, and rebuildable caches cannot contain the only copy of emotional progression.

**Deterministic reconstruction where appropriate.** Cosmetic or generated state may be regenerated only when its algorithm/version guarantees are consciously defined; this is a Phase 2D architecture decision.

The product should distinguish **retention** from **recoverability**. A save that usually remains on disk but has no recovery path after loss is a weak durability model. A local-first game can still have strong recoverability through encrypted export, platform backup, and clear restoration. A cloud-backed game can still lose progress through account loss, conflict bugs, or service closure.

## IX. Local-First Privacy, Sharing and Synchronization

Raw birth date, time, and location can identify or materially narrow identity, particularly in combination. GDPR’s definition of personal data includes location and online identifiers, and its principles include purpose limitation and data minimization. California privacy rules similarly treat precise geolocation and inferences as regulated categories. Derived chart structures, relationship profiles, deterministic seeds, and hashes therefore should be assessed for linkability and inference risk rather than declared anonymous by design. [S66–S69]

A privacy-minimizing model to test is:

1. birth inputs are entered and interpreted locally;
2. the game derives only the gameplay traits it needs;
3. raw birth inputs can be separated from durable gameplay state where product semantics permit;
4. sharing transmits a purpose-specific subset such as a companion snapshot, invitation capability, or relationship artifact;
5. analytics excludes raw birth inputs and rare identifying derived combinations unless a separate, necessary purpose and consent basis exists.

Apple’s App Privacy rules focus on data transmitted off device to the developer or third parties and require disclosures for collected categories and third-party SDK behavior. Google Play likewise requires an accurate privacy policy and Data Safety declaration. A local-first architecture can materially reduce the amount of birth-related information that becomes a server/privacy-disclosure concern, although local processing itself does not automatically eliminate legal obligations. [S70–S71]

A particularly important unresolved issue is the **second person with no account**. A player may enter another person’s birth information to create a relationship world. The existence of that product feature does not automatically establish consent to upload the other person’s raw birth record, inferred profile, or persistent identifier to a service. Phase 3 should therefore test social mechanics that do not require raw-input transmission, while Phase 2E/legal review determines the applicable consent, notice, lawful-basis, age, and deletion requirements.

If the final product is directed to children under 13, or the operator has actual knowledge that a user is under 13, U.S. COPPA requirements can materially affect parental consent, data collection, retention, and social functionality. The FTC’s amended rule became a current additional legal surface after 2025. [S72]

Optional social models can be compared as follows:

| Model | Exposure | Offline support | Conflict burden | Service burden |
|---|---|---|---|---|
| Fully local | Minimal | Excellent | None | None |
| Export/share snapshot | Low when redacted | Excellent | None | Optional relay |
| Invitation-based asynchronous interaction | Bounded | Queueable | Low–medium | Auth/relay |
| Account backup/sync | Entire selected player state | Local-first possible | Medium | Identity/storage |
| Platform sync | Platform-scoped | Good | Platform conflict model | Apple/Google dependency |
| Shared mutable world | Higher | Complex | High | Persistent backend |
| Real-time multiplayer | High | Limited | Very high | Realtime service |

The relationship premise alone does not establish a need for a shared mutable backend. A snapshot or invitation system could support emotional reciprocity while exposing substantially less information.

If synchronization is eventually justified, a revision-based approach is a reasonable first experiment. A local save can have a stable world identifier and revision; an upload can be conditional on the expected previous revision; duplicate requests can carry idempotency keys; conflicting offline updates can preserve both candidates rather than silently overwrite. Revocation can invalidate a capability/invitation separately from deleting the local world.

Event logs may help recovery or auditing if gameplay naturally consists of append-only meaningful actions, but they increase storage/migration burden. CRDTs solve specific concurrent-edit problems and should only enter the architecture if two clients truly need to modify the same state offline and later merge automatically.

Astral Bloom remains separate. Phase 2C identifies four conceptually defensible future policies: independent new saves, no mandatory backward compatibility, optional consent-based import of a limited subset, or preservation of historical progress without import. No migration is approved. Any future experiment must use synthetic records exclusively.

## X. Comparative Game Production and Product Case Studies

### Sky: Children of the Light

thatgamecompany’s player support illustrates the danger of local-only identity. Sky support documentation warns that unlinked account progress can become inaccessible after app deletion; linking a supported sign-in method gives players a recovery path across supported devices, and the Sky ID can assist support recovery. Sky’s continuing releases across mobile, console, and PC also demonstrate the operational burden of sustaining synchronized multi-platform clients. This is observable product behavior, not evidence about Sky’s proprietary database architecture. [S108–S109]

### Hello Kitty Island Adventure

Hello Kitty Island Adventure currently spans Apple Arcade, Nintendo Switch, Steam, and PlayStation 5. The official site also offers a free iOS “Island Intro” whose progress carries into the full Apple Arcade game. citeturn822048search0turn822048search5

The project’s official community documentation reports no cross-platform save or multiplayer between the major platform ecosystems and describes update-version synchronization and server/cross-play cost as practical contributors to that limitation. This is an important small-team lesson: distributing the same game across many stores does not make cross-platform persistence or multiplayer operationally free. citeturn822048search1turn822048search3

### Animal Crossing: Pocket Camp and Pocket Camp Complete

Nintendo ended service for the original Animal Crossing: Pocket Camp on November 28, 2024 and transitioned to the paid Pocket Camp Complete successor in December 2024. Transfer depended on a Nintendo Account and was time-limited. Complete shifted significant functionality toward offline play, while device-transfer/reinstall still retained documented data-loss caveats. [S114–S118]

This is the strongest service-sunset case study for Where Stars Hatch. A migration path can preserve years of emotional progression while the original service closes, but deadlines and account/device assumptions can still strand players. A launch-era service-exit plan is therefore relevant even if service closure is remote.

### Wylde Flowers

Wylde Flowers documents iCloud synchronization on Apple platforms and frequent automatic cloud saves, while also documenting manual save access in some device contexts. The useful pattern is layered recovery: local save, platform sync, and support/manual access rather than one mutable file. Internal architecture should not be inferred beyond that observable support behavior. [S119–S120]

### Neko Atsume

The original Neko Atsume historically lacked an official device-transfer route; Neko Atsume 2 provides a documented transfer function. This evolution shows why portability is a product capability rather than an automatic consequence of local storage. A cozy collection game can accumulate years of attachment before migration becomes urgent. [S121–S122]

### Finch

Finch is a close adjacent privacy/recovery model. Its help documentation describes local device storage by default, warns that deleting the application can lose unbacked data, and provides optional encrypted cloud backup plus manual backup files. That demonstrates a workable combination of local-first privacy and explicit recoverability without making a service account the sole owner of player state. [S123–S124]

### Cross-case synthesis

| Product | Useful evidence | Caution |
|---|---|---|
| Sky | Recovery identity can protect long-term progression | Unlinked local state can be lost |
| HKIA | Multi-platform shipping can coexist with platform-local saves | Cross-platform versioning/service expense is substantial |
| Pocket Camp | Planned sunset can preserve attachment | Migration windows can still strand players |
| Wylde Flowers | Cloud sync plus manual recovery gives layers | Platform-account dependency remains |
| Neko Atsume | Transfer can be added as explicit capability | Early versions left device replacement fragile |
| Finch | Local-first can coexist with encrypted opt-in backup | Players need visible backup status |

These examples mitigate survivorship bias by including loss, transition, and service-closure cases. No proprietary engine, backend, database, or production workflow is inferred from outward behavior.

## XI. Candidate Operational Workflow Matrix and Preliminary Costs

| Candidate workflow | Founder interface | Engineering | Art environment | Build route | Persistence options | Exit posture | Main tradeoff |
|---|---|---|---|---|---|---|---|
| **A. Web-oriented cloud engineering** | GitHub Mobile + browser/PWA | Codespaces/dev containers + Actions | Remote/specialist Blender as needed | Web/PWA | IndexedDB/OPFS + export + optional sync | High if repo/assets independently stored | Browser variability |
| **B. Browser-hosted authoring** | PlayCanvas live device preview | Hosted editor + external repo automation | PlayCanvas + external Blender masters | Web, optionally wrapper | Browser/local or wrapper-native bridge | Medium–high with regular exports | Vendor editor dependence |
| **C. Native engine + remote desktop** | TestFlight/Play build + issues/PRs | Unity/Godot/etc. on remote workstation | Blender + engine GUI | Native iOS/Android | SQLite/files/platform backup/app sync | High if masters/repo owned | GPU/macOS/toolchain cost |
| **D. Hybrid headless + graphical** | Phone gets renders/web previews/builds | Codespaces/CI/agents | GPU workstation only when necessary | Web preview + native release | platform-specific local store + export | Very high | Orchestration complexity |
| **E. Owned remote workstation** | Remote client + native build review | Owned Mac/PC | Same or paired workstation | Local + CI backup | any | High/direct custody | Hardware/site maintenance |
| **F. Specialist + AI/cloud** | Founder briefs and approves | Agents + specialist branches | Specialist DCC/engine | CI + testing channels | approved per architecture | High if handoff terms explicit | Coordination/rights burden |

Workflow A is the lowest-friction environment for code-first and browser experiments. It offers strong reproducibility and phone review but needs a separate high-quality graphical path for Celestial Folkcraft authoring.

Workflow B has the tightest editor-to-phone live preview among the current candidates. It is especially attractive for iterative scene review, while requiring independent archives and a Phase 3 proof that the founder’s role can be meaningfully executed on iPhone without fighting the editor UI.

Workflow C offers the strongest conventional native-game pathway. It also concentrates more burden in graphical workstation access, engine licensing/update management, macOS signing, and native debugging.

Workflow D is the strongest **operational hypothesis** for the project context because it purchases expensive GPU/GUI time only when necessary and lets routine engineering remain reproducible/headless. Its cost is orchestration: source, artifacts, agents, DCC, CI, and phone review have to be deliberately connected.

Workflow E trades usage-based infrastructure for owned hardware, which may become attractive after production hours are measured. It also increases local backup/security responsibility.

Workflow F can maximize founder creative focus and bring specialist art/native expertise where AI is weak. Contracts and workflow must require editable masters, source handoff, dependency disclosure, rights clarity, and reproducible evidence so that specialist output does not create another opaque dependency.

### Lightweight occasional scenario

Assume a personal GitHub account, no permanent GPU, light CI, browser/PWA previews, and one optional AI plan.

Codespaces may cost **$0 incremental** within personal quota; two-core overage is currently $0.18/hour. Copilot Pro is **$10/month** if selected. PlayCanvas Personal is **$15/month** if private hosted projects are required; its Free plan supports public projects. citeturn918701search7turn182185search3turn135842search4

An illustrative incremental service envelope is therefore approximately **$0–$25/month** before overage, binary storage, or other AI subscriptions. This is not a recommendation or account quote.

### Active sustained development scenario

Assume 160 four-core Codespaces hours/month, 40 GB-month storage, Copilot Pro+, and 600 chargeable Linux CI minutes.

At published list rates before applying any included personal quota:

- Codespaces compute: 160 × $0.36 = **$57.60**
- Codespaces storage: 40 × $0.07 = **$2.80**
- Copilot Pro+: **$39**
- Linux Actions: 600 × $0.006 = **$3.60**

Illustrative subtotal: **approximately $103/month**, excluding LFS, artifacts, DCC workstation, taxes, and other services. citeturn918701search7turn316711search5turn182185search3

The purpose of the calculation is to expose the cost drivers rather than estimate an approved monthly budget.

### Graphics-intensive scenario

AWS’s published 2026 WorkSpaces example lists a Windows `Graphics.g6f.large` fractional-GPU desktop at **$193/month** and `Graphics.g6f.xlarge` at **$277/month** in us-east-1. Current G6 hardware uses NVIDIA L4 GPUs; current Oregon availability is documented. Exact Oregon pricing and storage/licensing need a fresh calculator quote before future provisioning. citeturn918701search0turn918701search4turn981337search4

This suggests a useful utilization threshold experiment. If interactive DCC work consumes only tens of hours per month, an on-demand/auto-stop GPU machine may be economically preferable to a monthly persistent desktop. If daily usage becomes routine, owned hardware or predictable monthly DaaS may reduce operational friction. O2 should measure actual GPU/GUI hours before Phase 2E models the economics.

### Native builds and private testing

Apple Developer Program membership is **$99/year** in the U.S. Google Play developer registration is currently **$25 one-time**. Apple currently includes **25 Xcode Cloud compute hours/month** with its developer program; published higher tiers include 100 hours at $49.99/month, 250 hours at $99.99/month, 1,000 hours at $399.99/month, and 10,000 hours at $3,999.99/month. citeturn182185search0turn255031search6turn316711search8

The platform account fees are therefore modest relative to workstation and specialist time. The larger constraint is having a functional Mac/Xcode environment and a reliable signing/build process.

### Optional online services

Phase 2C does not model one backend provider because the workload could range from no backend at all, through tiny invitation/snapshot relay, to account sync or multiplayer. Phase 3 O5 should first measure actual request volume, stored bytes, retention, egress, backup growth, and authentication needs using a local emulator or capped test environment. Phase 2E can then price the measured workload against multiple providers.

A real-time shared world should not be included in baseline economics unless Phase 2D establishes a gameplay requirement for it.

### Cost-control principles for future experiments

Future authorized experiments should auto-stop idle GPU resources, cap agent and CI spending, set artifact retention explicitly, record LFS/object growth, reserve macOS minutes for Apple-only work, and preserve actual billing evidence. No autonomous agent should receive authority to purchase or provision resources.

## XII. Recommendations, Tradeoffs and Unresolved Decisions

The Phase 2C evidence supports preserving a **hybrid environment hypothesis** into Phase 3. There is no technical requirement that one environment perform coding, Blender work, engine editing, iOS signing, Android builds, and founder review. Deliberately splitting those responsibilities is likely to improve reproducibility and cost control. citeturn918701search7turn981337search30

All four principal engine candidates should remain live until matched operational tests. Unity and Godot offer integrated native pipelines; Babylon.js and PlayCanvas offer exceptionally direct web/phone loops. Their native and web behavior differs enough that documentation cannot settle the decision. [S19–S28]

A web/PWA preview route deserves investigation even if the eventual commercial release is native. It can shorten founder-review latency dramatically. Every such preview should carry a parity label: it may establish composition, interaction intent, animation, and some logic, while failing to certify native mobile memory, thermal behavior, platform lifecycle, shader output, or store packaging.

Persistence experiments should be evaluated on **recoverability**, not normal relaunch alone. A candidate fails if it silently accepts corrupted state, overwrites the last valid state during a failed migration, hides a write error, or has no plausible restoration after storage loss.

Raw birth inputs should remain local during the first sharing experiments. Phase 3 should test whether the desired relationship experience can be achieved through derived, bounded information first. Server transmission should be introduced only in response to a specific product requirement.

Every hosted or AI-assisted workflow should preserve editable masters and external exports. A hosted editor project, agent sandbox, or CI artifact store must never be the only copy of irreplaceable source.

Agent capability and actual project access must remain separate evidence classes. Product documentation establishes that Codex, Copilot, Claude Code, and PlayCanvas MCP can perform substantial operations under configured conditions. It does not establish the founder’s plan eligibility, repository permissions, Blender runtime, GPU access, Xcode access, or spending authorization. citeturn867981search0turn867981search7turn620642search2

Material unresolved decisions remain:

- customer-facing native, web/PWA, wrapped web, or mixed distribution;
- whether same-save cross-platform continuity is a product promise;
- whether relationship interaction requires any shared mutable state;
- what visual tasks truly require graphical specialist intervention;
- sustained mobile performance of Celestial Folkcraft on minimum target devices;
- acceptable first-download and update size;
- Git LFS versus object/archive placement for editable masters and generated assets;
- owned versus cloud graphical workstation economics;
- legal/consent treatment of another person’s birth information;
- account-independent recovery commitments;
- service-exit guarantees if online components later close.

### Evidence reconciliation

| Inherited claim | Original research | Independent evidence | Phase 2C status |
|---|---|---|---|
| Unity/Godot/Babylon/PlayCanvas merit principal comparison | Phase 2A closeout | All remain active/current with relevant mobile/web capability | **Corroborated; versions refreshed** |
| Native and web renderer behavior must be separated | Phase 2A/2B | Godot web Compatibility renderer; Unity native Metal/GLES/Vulkan; web wrappers remain browser runtime | **Corroborated** |
| Browser-hosted editor availability does not prove phone authoring | Phase 2B closeout | PlayCanvas supports mobile access but its starter guide requires a desktop browser | **Corroborated** |
| Contemporary Three.js should not inherit Astral Bloom r149 judgment | Phase 2A/2B | Current WebGPU/browser landscape materially differs | **Corroborated** |
| Astral Bloom save had single-key, swallowed-write, no migration risk | Phase 1 audit | Pinned historical audit/source findings | **Corroborated as historical fact** |
| Safari always deletes local storage after seven calendar days | Historical shorthand | Current WebKit docs specify Safari-use days, qualifying interaction, home-screen exemption | **Corrected / superseded** |
| Physical-device retention was established | Phase 1 | Accepted audit explicitly says it was not | **Unresolved** |
| CharacterForge Blender operations are verified | Supporting repository | Adapter implemented; repository says no Blender runtime execution occurred | **Corrected: implementation present, execution unverified** |
| AI system can execute full art/build workflow | Generic product assumptions | Repository/terminal capability documented; GPU/DCC/Xcode depend on actual environment | **Unresolved; O1–O3** |
| Phase 2A evidence register can be reconstructed | Phase 2A | Accepted closeout says 76-source original register unavailable | **Unresolved; must not fabricate** |

## XIII. Phase 3 Comparative Feasibility and Subsequent Research Handoff

### O1 — Founder-directed development cycle

**Hypothesis.** A representative creative or engineering change can move from an iPhone request through implementation, validation, preview, revision, approval, and preservation without ordinary founder desktop interaction.

**Candidates.** Codex or Copilot cloud repository agent; Claude Code in a controlled runner; PlayCanvas MCP/editor workflow; agent or specialist operating a remote Unity/Godot environment.

**Shared inputs.** One synthetic feature change and one synthetic art adjustment with predetermined acceptance evidence.

**Environment.** One branch/workspace per candidate, iPhone issue/PR surface, nonproduction preview hosting.

**Dependencies and permissions.** Bounded repository write permission, test execution, nonproduction preview publication; no production credentials or paid provisioning.

**Measurements.** Founder intervention count, active elapsed time, clarification count, failed iterations, context resets, preview latency, number of distinct tools, revision success, reproducibility from clean state.

**Preliminary success criteria.** Approval or rejection can occur entirely from iPhone; the final artifact can be reconstructed from repository/task evidence; a revision addresses a precise annotated issue without regressing accepted criteria.

**Failure conditions.** Ordinary review requires founder desktop operation; agent requires unauthorized credentials/spend; output exists only in a session; interruption destroys task state.

**Estimated effort/cost.** Roughly half to one day per candidate using existing/free/capped research access.

**Evidence to preserve.** Task brief, commits, commands/tests, screenshots/video, preview URL where applicable, review comments, hashes, environment manifest, interruption log.

**Risks.** Phone fatigue, ambiguity in visual feedback, model variability, plan-specific feature differences.

**Phase 2B overlap.** Combine with E1 or E4 so the requested visual revision is already part of a planned Phase 2B comparison.

### O2 — Headless and graphical art-production execution

**Hypothesis.** Asset inspection, validation, export, and some preview generation can run headlessly, while interactive art work can be confined to bounded GPU/GUI sessions.

**Candidates.** CPU Codespaces/Actions; GPU runner; cloud Windows/Linux workstation; owned workstation; specialist workstation.

**Shared inputs.** Synthetic Blender scene and representative nonproduction Phase 2B asset fixture.

**Environment.** Pinned Blender release, identical scripts, fresh staging output.

**Dependencies/permissions.** Blender runtime and optional GPU driver; no production asset or external spend.

**Measurements.** Startup latency, execution duration, CPU/GPU utilization, output parity, hashes, manual interactions, billed usage.

**Success criteria.** Headless tasks produce expected outputs from a clean environment; GUI session can be interrupted and resumed without source loss; source remains immutable; outputs leave the environment.

**Failure.** Blender unavailable, GPU inaccessible, exporter alters critical structure without detection, source overwritten, artifact trapped in workstation.

**Preliminary thresholds.** No silent source modification; every generated candidate has provenance/hash; graphical intervention is recorded.

**Effort/cost.** One to two days across initial candidates, beginning CPU-only.

**Evidence.** Blender build/version, command lines, logs, renders, GLB inventory, hashes, cost data.

**Risks.** Driver mismatch, remote color/display quality, add-on licensing, large asset movement.

**Phase 2B overlap.** Directly pair with E1–E5 to compare which environment executes the same visual fixture.

### O3 — Reproducible mobile build and distribution

**Hypothesis.** At least one eligible engine route can produce traceable iOS and Android test artifacts from a pinned source/environment with bounded platform-specific setup.

**Candidates.** Unity; Godot; eligible Babylon/PlayCanvas native/wrapper path; selective Defold comparison.

**Shared input.** Minimal representative 3D scene with touch, audio, synthetic save action, and background/resume instrumentation.

**Environment.** Pinned engine; macOS iOS build host; Android build host; optional CI.

**Dependencies/permissions.** Test signing only if separately authorized in Phase 3; no production credentials in ordinary CI; physical devices.

**Measurements.** Clean setup time, build time, artifact size/hash, manual setup, signing failures, installation time, lifecycle behavior, update behavior, review accessibility.

**Success criteria.** A fresh environment generates a traceable installable build; build record captures source/assets/toolchain; update preserves synthetic save; physical device resumes correctly.

**Failure.** Hidden workstation state is required, secrets leak, source cannot be rebuilt, or preview/native differences remain invisible.

**Effort/cost.** One to three days per shortlisted engine after cheap CLI/export gates.

**Evidence.** Build log, manifest, hashes, signing-identity metadata without secret material, test-channel build identifier, device/OS, lifecycle capture.

**Risks.** Mutable Apple/Google requirements, SDK changes, plugin incompatibility, device-specific graphics bugs.

**Phase 2B overlap.** Combine with E5/E6 so the same build provides operational and mobile-rendering evidence.

### O4 — Save durability and recovery

**Hypothesis.** A versioned local-first save can survive normal restart, backgrounding, interrupted writes, migration, corruption, and defined storage-loss scenarios without silent loss.

**Candidates.** IndexedDB, OPFS/file-backed storage, native SQLite, structured versioned native files, each with export/import and optional platform backup.

**Shared input.** Synthetic player worlds with known revision histories.

**Environment.** Browser/PWA/native profile as applicable.

**Dependencies/permissions.** Synthetic data only; ability to clear or corrupt test state.

**Measurements.** Committed-state loss, selected recovery point, migration outcome, corruption detection, import/export success, player steps, storage size, conflict behavior.

**Success criteria.** Interrupted commit recovers a prior valid state; corruption cannot be silently accepted; failed migration leaves original intact; export restores into a fresh profile/device simulation.

**Failure.** Valid state silently overwritten; write failure is suppressed; migration strands the save; recovery relies on undocumented cache.

**Preliminary nonbinding thresholds.** Zero silent corruption across the fault-injection suite; at most the intentionally uncommitted transaction lost; recovery achievable through a short player-facing flow.

**Effort/cost.** Two to four engineering days across chosen candidates. Long-duration real retention remains a separate calendar test.

**Evidence.** Fixture hashes, storage dump, migration/fault logs, browser/device versions, backup/export file.

**Risks.** Accelerated eviction tests do not establish months-long retention; backup behavior can differ by account and OS.

**Phase 2B overlap.** Use O3/E5/E6 mobile builds and add save instrumentation.

### O5 — Privacy-preserving sharing and synchronization

**Hypothesis.** A meaningful two-person interaction can operate without sending complete birth records and without a continuously shared mutable world.

**Candidates.** Local snapshot file/QR; invitation capability plus derived snapshot relay; selective account backup; platform-mediated share; revision-based asynchronous synchronization.

**Shared input.** Synthetic birth information and fictional worlds exclusively.

**Environment.** Local emulator first; capped nonproduction service only after separate authorization.

**Dependencies/permissions.** Synthetic accounts/keys; analytics disabled unless explicitly part of the test.

**Measurements.** Fields transmitted, metadata retained, linkability, consent steps, revocation, offline behavior, conflicts, duplicate requests, deletion, service-outage behavior.

**Success criteria.** Raw birth values are unnecessary for the chosen interaction; invitation can be revoked; duplicates are idempotent; offline conflicts cannot silently overwrite; deletion/export behavior is demonstrable.

**Failure.** Raw fields appear in network/log/analytics output; revoked access remains usable; shared identifiers enable unintended cross-context tracking; service outage blocks local play.

**Effort/cost.** One to three days per bounded model, beginning with local snapshot.

**Evidence.** Data-flow diagram, packet/log capture using synthetic values, stored-record schema, consent/revocation screens, conflict trace.

**Risks.** Re-identification from derived state, platform metadata, non-account-person consent, notification-service leakage.

**Phase 2B overlap.** Reuse a visual companion snapshot from E1 as the test share payload.

### O6 — Environment failure and operational recovery

**Hypothesis.** Loss of any one ephemeral development environment will not destroy approved source, editable masters, or rebuild evidence.

**Candidates.** Deleted Codespace, failed CI runner, terminated cloud workstation, interrupted agent, hosted-editor outage/export, lost locally generated artifact.

**Shared input.** One staged task containing code, editable asset, generated runtime asset, and preview.

**Environment.** Each workflow under consideration.

**Dependencies/permissions.** Nonproduction sessions that may safely be terminated.

**Measurements.** Recovery time, data loss, manual steps, missing credentials, reproducibility, rebuild cost, hidden state discovered.

**Success criteria.** A fresh environment reconstructs the approved artifact from preserved inputs; hosted-tool exports are independently usable; no secret has to be embedded in source.

**Failure.** The sole copy existed in a lost workspace/editor; release cannot be recreated; restoration depends on an unavailable individual’s unbacked machine.

**Effort/cost.** Half to one day per workflow, ideally folded into O1–O3.

**Evidence.** Pre/post inventories, commits, backup locations, restore log, output checksums, billed usage.

### Experiment order

The lowest-cost gates should precede substantive prototypes:

1. O1 phone-directed text/code change.
2. O2 CPU-only Blender/tool compatibility.
3. O6 terminate and recreate those environments.
4. O4 synthetic local saves.
5. O3 unsigned/local mobile builds.
6. O2 GPU/GUI only after tool compatibility is demonstrated.
7. O5 local snapshot before any backend.
8. TestFlight/Play signing and optional service work only after separate Phase 3 authorization.

The highest-value combined studies are **Phase 2B E1 + O1 + O2**, which tests an actual visual revision through the founder-directed pipeline, and **E5/E6 + O3 + O4 + O6**, which uses one mobile artifact for rendering, lifecycle, save, and rebuild evidence.

### Transfer to Phase 2D

Phase 2D should receive explicit distinctions among durable player state, ephemeral runtime state, and reconstructible cache; lifecycle-triggered checkpoint semantics; stable persistent identifiers for residents, companions, worlds, and discoveries; save-version hooks for spherical navigation and world-state evolution; deterministic-personalization boundaries; local-play independence from optional social services; synthetic astrology-correctness fixtures; and accessibility requirements covering touch target sizing, safe areas, reduced motion, readable text, haptic/audio alternatives, and physical-device validation.

### Transfer to Phase 2E

Phase 2E should receive measured CPU/GPU/editor/build usage from Phase 3; current storefront fees and payment-policy snapshots; Unity/Unreal/Flax/hosted-tool license conditions; rights/security review for assets and dependencies; AI plan/usage/spending controls; specialist-assistance requirements; LFS/object-storage growth; hosted-editor and online-service exit plans; the unresolved Phase 2A source-register gap; and this report’s inherited-claim reconciliation. Candidate narrowing should occur after those measurements rather than through qualitative preference.

### Transfer to Phase 3

Before any substantive game/visual prototype depends on a candidate stack, the operational gates should include actual iPhone founder review, actual DCC/GPU access where claimed, clean environment reconstruction, physical iPhone and Android lifecycle verification, synthetic save recovery, independent export/backup of all source and editable masters, bounded agent permissions, and a privacy data-flow review for any networked experiment.

No production shortlist is approved.

## XIV. Source Register and Evidence Limitations

### Repository inspection register

The requested connected-GitHub read-only connector was **not available in this research runtime**. Publicly accessible repository files were independently opened through GitHub/raw GitHub where possible. The blob identifiers below were supplied by the owner’s successful parent-session preflight and are recorded as available revision identifiers; they should be checked again at independent repository review. No repository was modified.

| Repository | File actually inspected | Available revision | Access qualification |
|---|---|---|---|
| `sonomaserena/where-stars-hatch` | `README.md` | `2e50989231aab8b094a1ede66b84b39b0e80909e` | Public raw content opened |
| | `AGENTS.md` | `8cc170898218280a75763fbda2dc154ec14b1c16` | Public raw content opened |
| | `research/README.md` | `c177f9faebd65d9c5ce5e7bfe1a2d297e31dbc97` | Public raw content opened |
| | `research/phase-2/2A-research-response.md` | `29b7dac5de44f36255e0d6e81217714fae6bccd4` | Opened; long-file web extraction was partial |
| | `research/phase-2/2A-independent-review-and-closeout.md` | `d3e1ec048f4df1f15837d8734c6c981a4ad5a43e` | Accepted closeout opened |
| | `research/phase-2/2B-character-asset-and-mobile-rendering-pipelines.md` | `7e84cdea01ba0888fd789319c8bfc6019a2f110f` | Opened; long-file web extraction was partial |
| | `research/phase-2/2B-independent-review-and-closeout.md` | `e1592792aeea6d088ae4c7ebfb8385bb2474f1d7` | Accepted closeout opened |
| `sonomaserena/astral-bloom` pinned tree | `research/phase-1-audit/G-accepted-closeout.md` | `4a45401a0d6c5e3523d330b7f83ad7f8667ccdce` | Opened |
| | `research/phase-1-audit/00-investigation-log.md` | tree `f29d4518f5477c657517b55b853785903fb47620` | Opened |
| | `research/phase-1-audit/B-technical-retrospective.md` | same tree | Opened |
| | `research/phase-1-audit/D-preliminary-production-requirements.md` | same tree | Opened |
| | `research/phase-1-audit/F-executive-handoff.md` | same tree | Opened |
| `sonomaserena/character-forge` | `README.md` | `f73baaf7836a14a9d0ef4cc255ac4e088c18e824` | Opened |
| | `docs/engineering-tools.md` | `2148be4e580117b258e0e0faedcfc98ea1b1bc29` | Opened in full |
| `sonomaserena/software-foundry` | `README.md` | `a3e89408e1cd647442234c723067bac2d68f3e97` | Opened |
| | `docs/evaluation-standard.md` | `e2664bca3819e2ccc188e2f6398b5a2fba5eea7b` | Opened |
| | `docs/licensing-and-security.md` | `1fc6042ddffbc8bd9ceee6b5e8362e4f2cac582b` | Opened in full |

Historical `A-evidence-inventory.md`, `C-reuse-matrix.md`, `E-phase-2-research-brief.md`, and the historical audit `README.md` appeared in the owner’s directory preflight but were not independently opened in this runtime. This report does not claim full review of them. The original Phase 2A 76-source register remains unavailable and has not been reconstructed.

### Stable numbered source register

**Project repositories and inherited evidence**

[S1] Sonoma Serena, *Where Stars Hatch README*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/README.md

[S2] Sonoma Serena, *Where Stars Hatch AGENTS.md*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/AGENTS.md

[S3] Sonoma Serena, *Where Stars Hatch research README*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/research/README.md

[S4] Sonoma Serena, *Phase 2A Independent Review and Closeout*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/research/phase-2/2A-independent-review-and-closeout.md

[S5] Sonoma Serena, *Phase 2A Research Response*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/research/phase-2/2A-research-response.md

[S6] Sonoma Serena, *Phase 2B Character, Asset and Mobile Rendering Pipelines*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/research/phase-2/2B-character-asset-and-mobile-rendering-pipelines.md

[S7] Sonoma Serena, *Phase 2B Independent Review and Closeout*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/where-stars-hatch/main/research/phase-2/2B-independent-review-and-closeout.md

**Apple, Google, and web platform**

[S8] Apple, *App Review Guidelines*, current snapshot accessed 2026-11-30.  
https://developer.apple.com/app-store/review/guidelines/

[S9] WebKit, current Safari/WebGPU release documentation, accessed 2026-11-30.  
https://webkit.org/blog/

[S10] MDN, *Progressive Web Apps*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps

[S11] Apple, *Web Distribution in the European Union*, accessed 2026-11-30.  
https://developer.apple.com/support/web-distribution-eu/

[S12] WebKit, Safari feature documentation, accessed 2026-11-30.  
https://webkit.org/blog/

[S13] MDN, *Cross-Origin-Opener-Policy*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Opener-Policy

[S14] MDN, *Cross-Origin-Embedder-Policy*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy

[S15] MDN, *SharedArrayBuffer*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer

[S16] MDN, CSS `env()` and safe-area variables, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/CSS/env

[S17] Android Developers, graphics/Vulkan documentation, accessed 2026-11-30.  
https://developer.android.com/ndk/guides/graphics

[S18] Android Developers, *OpenGL ES*, accessed 2026-11-30.  
https://developer.android.com/develop/ui/views/graphics/opengl/about-opengl

**Engine and authoring documentation**

[S19] Unity, *Unity 6 System Requirements*, accessed 2026-11-30.  
https://docs.unity3d.com/Manual/system-requirements.html

[S20] PlayCanvas, *Supported Browsers*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/engine/supported-browsers/

[S21] Godot, *System Requirements*, accessed 2026-11-30.  
https://docs.godotengine.org/en/latest/about/system_requirements.html

[S22] Godot, *List of Features*, accessed 2026-11-30.  
https://docs.godotengine.org/en/latest/about/list_of_features.html

[S23] Godot, *Exporting for the Web*, accessed 2026-11-30.  
https://docs.godotengine.org/en/latest/tutorials/export/exporting_for_web.html

[S24] Babylon.js, *WebGPU Support*, accessed 2026-11-30.  
https://doc.babylonjs.com/setup/support/webGPU

[S25] BabylonJS, *Babylon Native*, accessed 2026-11-30.  
https://github.com/BabylonJS/BabylonNative

[S26] BabylonJS, *Babylon React Native*, accessed 2026-11-30.  
https://github.com/BabylonJS/BabylonReactNative

[S27] PlayCanvas, *Mobile Apps*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/editor/publishing/mobile/

[S28] Godot, *License*, accessed 2026-11-30.  
https://godotengine.org/license/

[S29] Epic Games, *Unreal Engine Licensing*, accessed 2026-11-30.  
https://www.unrealengine.com/license

[S30] Unity, *2026 Pricing Changes*, accessed 2026-11-30.  
https://unity.com/products/pricing-updates

[S31] Unity, *Editor Software Terms*, accessed 2026-11-30.  
https://unity.com/legal/editor-terms-of-service/software

**Distribution, development, and automation**

[S32] Apple, *TestFlight*, accessed 2026-11-30.  
https://developer.apple.com/testflight/

[S33] Apple, *App Store Connect Help*, accessed 2026-11-30.  
https://developer.apple.com/help/app-store-connect/

[S34] Google, *Play Console developer account/testing documentation*, accessed 2026-11-30.  
https://support.google.com/googleplay/android-developer/

[S35] GitHub, *Codespaces Billing*, accessed 2026-11-30.  
https://docs.github.com/en/billing/concepts/product-billing/github-codespaces

[S36] GitHub, *Introduction to Dev Containers*, accessed 2026-11-30.  
https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/adding-a-dev-container-configuration/introduction-to-dev-containers

[S37] GitHub, Codespaces lifecycle/timeout documentation, accessed 2026-11-30.  
https://docs.github.com/en/codespaces/setting-your-user-preferences/setting-your-timeout-period-for-github-codespaces

[S38] GitHub, *Actions Billing*, accessed 2026-11-30.  
https://docs.github.com/en/billing/concepts/product-billing/github-actions

[S39] GitHub, *Git LFS Billing*, accessed 2026-11-30.  
https://docs.github.com/en/billing/concepts/product-billing/git-lfs

[S40] PlayCanvas, *Pricing & Plans*, accessed 2026-11-30.  
https://playcanvas.com/plans

[S41] PlayCanvas, *Editor Overview*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/editor/

[S42] PlayCanvas, *Your First App*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/editor/getting-started/your-first-app/

[S43] Defold, *Bob Project Builder*, accessed 2026-11-30.  
https://defold.com/manuals/bob/

[S44] Defold, *FAQ / Platform Support*, accessed 2026-11-30.  
https://defold.com/faq/

[S45] Flax Engine, *1.12 Release Notes*, May 19, 2026, accessed 2026-11-30.  
https://docs.flaxengine.com/manual/release-notes/1_12/index.html

[S46] Flax Engine, *FAQ*, accessed 2026-11-30.  
https://flaxengine.com/faq/

[S47] Unity, command-line/batch-mode documentation, accessed 2026-11-30.  
https://docs.unity3d.com/Manual/EditorCommandLineArguments.html

[S48] Godot, *Command Line Tutorial*, accessed 2026-11-30.  
https://docs.godotengine.org/en/latest/tutorials/editor/command_line_tutorial.html

[S49] Babylon.js, contribution/testing documentation, accessed 2026-11-30.  
https://doc.babylonjs.com/contribute/toBabylon/HowToContribute/

[S50] PlayCanvas, *Launch Page*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/editor/interface/launch-page/

[S51] PlayCanvas, *Engine Overview*, accessed 2026-11-30.  
https://developer.playcanvas.com/user-manual/engine/

[S52] Three.js, *WebGPURenderer*, accessed 2026-11-30.  
https://threejs.org/docs/#WebGPURenderer

**Persistence and storage**

[S53] MDN, *Storage Quotas and Eviction Criteria*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

[S54] MDN, `StorageManager.persist()`, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist

[S55] WebKit, *Full Third-Party Cookie Blocking and More*, March 24, 2020, accessed 2026-11-30.  
https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/

[S56] WebKit, *Tracking Prevention in WebKit*, accessed 2026-11-30.  
https://webkit.org/tracking-prevention/

[S57] WebKit, *CNAME Cloaking and Bounce Tracking Defense*, accessed 2026-11-30.  
https://webkit.org/blog/11338/cname-cloaking-and-bounce-tracking-defense/

[S58] WebKit, *Updates to Storage Policy*, August 10, 2023, accessed 2026-11-30.  
https://webkit.org/blog/14403/updates-to-storage-policy/

[S59] SQLite, *SQLite Is Transactional*, accessed 2026-11-30.  
https://www.sqlite.org/transactional.html

[S60] SQLite, *Atomic Commit In SQLite*, accessed 2026-11-30.  
https://sqlite.org/atomiccommit.html

[S61] SQLite, `PRAGMA synchronous`, accessed 2026-11-30.  
https://sqlite.org/pragma.html#pragma_synchronous

[S62] Apple, GameKit/iCloud saved-game documentation, accessed 2026-11-30.  
https://developer.apple.com/documentation/gamekit/saving-the-player-s-game-data-to-an-icloud-account

[S63] Android Developers, *Back Up User Data with Auto Backup*, accessed 2026-11-30.  
https://developer.android.com/identity/data/autobackup

[S64] Google Play Games Services, Saved Games/Snapshots, accessed 2026-11-30.  
https://developer.android.com/games/pgs/savedgames

[S65] MDN, *Origin Private File System*, accessed 2026-11-30.  
https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system

**Privacy**

[S66] European Union, GDPR Regulation (EU) 2016/679, accessed 2026-11-30.  
https://eur-lex.europa.eu/eli/reg/2016/679/oj

[S67] European Union, GDPR Article 5 principles, same regulation.  
https://eur-lex.europa.eu/eli/reg/2016/679/oj

[S68] California Privacy Protection Agency, *Frequently Asked Questions*, accessed 2026-11-30.  
https://cppa.ca.gov/faq.html

[S69] California Privacy Protection Agency, *Regulations*, accessed 2026-11-30.  
https://cppa.ca.gov/regulations/

[S70] Apple, *App Privacy Details*, accessed 2026-11-30.  
https://developer.apple.com/app-store/app-privacy-details/

[S71] Google Play, *User Data Policy / Data Safety*, accessed 2026-11-30.  
https://support.google.com/googleplay/android-developer/answer/10144311

[S72] U.S. FTC, *Children’s Online Privacy Protection Rule*, accessed 2026-11-30.  
https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa

[S73] NIST, *Privacy Framework*, accessed 2026-11-30.  
https://www.nist.gov/privacy-framework

**Remote workstations and cloud infrastructure**

[S74] AWS, *Amazon EC2 G6 Instances*, accessed 2026-11-30.  
https://aws.amazon.com/ec2/instance-types/g6/

[S75] AWS, *Amazon WorkSpaces Launches Graphics G6, Gr6, and G6f Bundles*, 2026, accessed 2026-11-30.  
https://aws.amazon.com/blogs/desktop-and-application-streaming/amazon-workspaces-launches-graphics-g6-gr6-and-g6f-bundles/

[S76] AWS, *WorkSpaces Bundle Options*, accessed 2026-11-30.  
https://docs.aws.amazon.com/workspaces/latest/adminguide/bundle-options.html

[S77] AWS, *WorkSpaces Pricing*, accessed 2026-11-30.  
https://aws.amazon.com/workspaces/pricing/

[S78] AWS, *WorkSpaces Clients*, accessed 2026-11-30.  
https://docs.aws.amazon.com/workspaces/latest/userguide/amazon-workspaces-clients.html

[S79] AWS, *WorkSpaces Web Access*, accessed 2026-11-30.  
https://docs.aws.amazon.com/workspaces/latest/userguide/amazon-workspaces-web-access.html

[S80] Microsoft, *Windows App — Connect to Windows Devices and Apps*, accessed 2026-11-30.  
https://learn.microsoft.com/en-us/windows-app/get-started-connect-devices-desktops-apps

[S81] Microsoft, *Azure Virtual Desktop Client Overview*, accessed 2026-11-30.  
https://learn.microsoft.com/azure/virtual-desktop/users/remote-desktop-clients-overview

**Developer accounts, payments, and Apple CI**

[S82] Apple, *Membership Details — Apple Developer Program*, accessed 2026-11-30.  
https://developer.apple.com/programs/whats-included

[S83] Apple, *App Review Guidelines §3.1*, accessed 2026-11-30.  
https://developer.apple.com/app-store/review/guidelines/

[S84] Apple, *Get Started*, accessed 2026-11-30.  
https://developer.apple.com/get-started/

[S85] Google Play, developer registration documentation, accessed 2026-11-30.  
https://support.google.com/googleplay/android-developer/answer/6112435

[S86] Google Play, *Understanding Google Play’s Payments Policy*, accessed 2026-11-30.  
https://support.google.com/googleplay/android-developer/answer/10281818

[S87] Apple, Xcode Cloud documentation/pricing, accessed 2026-11-30.  
https://developer.apple.com/xcode-cloud/

**Historical/supporting repositories**

[S88] Sonoma Serena, *Astral Bloom Phase 1 — Accepted Closeout*, pinned tree, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/astral-bloom/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/G-accepted-closeout.md

[S89] Sonoma Serena, *Astral Bloom — Technical Retrospective*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/astral-bloom/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/B-technical-retrospective.md

[S90] Sonoma Serena, *Astral Bloom — Preliminary Production Requirements*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/astral-bloom/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/D-preliminary-production-requirements.md

[S91] Sonoma Serena, *Astral Bloom — Executive Handoff*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/astral-bloom/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/F-executive-handoff.md

[S92] Sonoma Serena, *Astral Bloom — Investigation Log*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/astral-bloom/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/00-investigation-log.md

[S93] Sonoma Serena, *CharacterForge README*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/character-forge/main/README.md

[S94] Sonoma Serena, *CharacterForge Engineering Tools*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/character-forge/main/docs/engineering-tools.md

[S95] Sonoma Serena, *Software Foundry README*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/software-foundry/main/README.md

[S96] Sonoma Serena, *Software Foundry Evaluation Standard*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/software-foundry/main/docs/evaluation-standard.md

[S97] Sonoma Serena, *Software Foundry Licensing and Security Decision Rules*, accessed 2026-11-30.  
https://raw.githubusercontent.com/sonomaserena/software-foundry/main/docs/licensing-and-security.md

**AI-assisted development**

[S98] OpenAI, Codex cloud documentation, accessed 2026-11-30.  
https://developers.openai.com/codex/cloud/

[S99] OpenAI, *Using Codex with Your ChatGPT Plan*, accessed 2026-11-30.  
https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan

[S100] OpenAI, ChatGPT product/help documentation for cloud-browser/work capability, accessed 2026-11-30.  
https://help.openai.com/

[S101] OpenAI, Codex environment documentation, accessed 2026-11-30.  
https://developers.openai.com/codex/cloud/environments/

[S102] GitHub, *About Third-Party Coding Agents*, accessed 2026-11-30.  
https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents

[S103] GitHub, coding-agent assignment documentation, accessed 2026-11-30.  
https://docs.github.com/en/copilot/how-tos/agents/copilot-coding-agent/assign-copilot-to-an-issue

[S104] GitHub, Copilot/GitHub Mobile documentation, accessed 2026-11-30.  
https://docs.github.com/en/copilot/using-github-copilot/using-github-copilot-in-github-mobile

[S105] GitHub, *Copilot Plans and Pricing*, accessed 2026-11-30.  
https://github.com/features/copilot/plans

[S106] Anthropic, Claude Code documentation, accessed 2026-11-30.  
https://docs.anthropic.com/en/docs/claude-code/overview

[S107] Anthropic, Claude Code security documentation, accessed 2026-11-30.  
https://docs.anthropic.com/en/docs/claude-code/security

**Case studies**

[S108] thatgamecompany, *Sky: Children of the Light Help Center*, account/recovery documentation, accessed 2026-11-30.  
https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/

[S109] thatgamecompany, *Sky Patch Notes*, accessed 2026-11-30.  
https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/section/110-patch-notes/

[S110] Sunblink, *Hello Kitty Island Adventure*, accessed 2026-11-30.  
https://www.hellokittyislandadventure.com/

[S111] *Hello Kitty Island Adventure Official Wiki — Game Platforms*, accessed 2026-11-30.  
https://hellokittyislandadventure.wiki.gg/wiki/Game_Platforms

[S112] *Hello Kitty Island Adventure Official Wiki — Multiplayer*, accessed 2026-11-30.  
https://hellokittyislandadventure.wiki.gg/wiki/Multiplayer

[S113] Unity, Hello Kitty Island Adventure-related public production recognition/case material, accessed 2026-11-30.  
https://unity.com/

[S114] Nintendo, *Animal Crossing: Pocket Camp* support/service-end material, accessed 2026-11-30.  
https://faq.ac-pocketcamp.com/hc/en-us

[S115] Nintendo, *Animal Crossing: Pocket Camp Complete* support, accessed 2026-11-30.  
https://faq.complete.ac-pocketcamp.com/hc/en-us

[S116] Nintendo, Pocket Camp Complete save-transfer support, accessed 2026-11-30.  
https://faq.complete.ac-pocketcamp.com/hc/en-us

[S117] Nintendo, Pocket Camp Complete network/offline support, accessed 2026-11-30.  
https://faq.complete.ac-pocketcamp.com/hc/en-us

[S118] Nintendo, Pocket Camp Complete device-transfer/reinstall support, accessed 2026-11-30.  
https://faq.complete.ac-pocketcamp.com/hc/en-us

[S119] Studio Drydock, *Wylde Flowers Help*, accessed 2026-11-30.  
https://wyldeflowersgame.com/help.html

[S120] Apple, *Wylde Flowers* App Store/Apple Arcade listing, accessed 2026-11-30.  
https://apps.apple.com/

[S121] Hit-Point, *Neko Atsume 2 Support*, accessed 2026-11-30.  
https://www.nekoatsume.com/en/support.html

[S122] Hit-Point, *Neko Atsume*, accessed 2026-11-30.  
https://www.nekoatsume.com/en/

[S123] Finch, backup/restore help documentation, accessed 2026-11-30.  
https://help.finchcare.com/

[S124] Finch, cloud-backup/privacy help documentation, accessed 2026-11-30.  
https://help.finchcare.com/

### Evidence limitations

The largest repository limitation is access method. The assignment requested the connected GitHub read-only connector, but this research runtime did not expose that connector. Public raw GitHub content was independently retrieved instead. The owner’s parent-session preflight had successfully retrieved the specified files and supplied blob identifiers; those identifiers are included transparently rather than being presented as revisions independently resolved by this runtime. Some long Markdown files were only partially exposed through the web extraction layer, so the accepted Phase 2A and Phase 2B closeouts govern inherited interpretation where the original long reports could not be fully re-read in one extraction.

The original Phase 2A 76-source register remains unavailable. It has not been reverse-engineered, reconstructed, or fabricated. Consequential platform, storage, environment, engine, pricing, and workflow claims were independently refreshed from primary documentation for Phase 2C.

Platform policy, browser support, cloud pricing, engine versions, AI plans, and storefront rules are mutable. This report is a **November 30, 2026 research snapshot**. All such facts require revalidation before procurement, implementation, or release.

No operational experiment was executed. No Codespace, GPU workstation, hosted Mac, TestFlight build, Play testing channel, browser-retention study, persistence fault test, or synchronization backend was provisioned. Documentation establishes capability hypotheses; O1–O6 are designed to establish project-specific feasibility.

No account-specific AI capability is inferred. Codex, Copilot, Claude Code, PlayCanvas MCP, cloud-browser, and graphical-agent documentation describes what the products can do under particular plans, configurations, permissions, and environments. This report does not establish the founder’s current entitlement to any specific plan, repository integration, GPU, Blender runtime, Xcode environment, or external action.

The privacy discussion is technical preproduction research rather than legal advice. Consent for another person’s birth information, minors, international data transfers, analytics, deletion obligations, payment rules, storefront contracts, and jurisdiction-specific releases require qualified legal review.

Desktop or cloud-GPU performance has not been extrapolated to mobile. Thermal limits, mobile memory behavior, browser/OS lifecycle handling, graphics-driver differences, touch ergonomics, and actual rendering quality remain physical-device questions.

No final technology shortlist, distribution model, save/database architecture, backend, monetization scheme, infrastructure vendor, AI product, production budget, staffing arrangement, signing credential, or migration commitment is approved by Phase 2C.