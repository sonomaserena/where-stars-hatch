# Production research agenda

**Stage:** closed. Industry research (Phase 2) and feasibility (Phase 3) are both finished, and the game is being built to the [build plan](../design/build-plan.md). These research phases aren't its phases. The rest of this page is the original agenda. Residual decision-relevant evidence verification remains open. This agenda defines questions, not answers, approved technology or production specifications.

## Research objective

Identify professional, contemporary methods for delivering an engaging mobile-first 3D cozy life simulation with a handcrafted tactile art direction, reliable persistent player worlds and a practical small-team development workflow. Determine the strongest candidates for feasibility experiments before committing to a production foundation.

## Workstreams

| Priority | Area | Questions and research output |
| --- | --- | --- |
| 1 | Character and asset production | Compare professional mesh/rig pipelines, continuous and modular topology, hair including coiled styles, garment fit, UVs, baking, authored and procedural surfaces, DCC tools, generation and automation. Establish representative workflows, licensing and realistic effort. |
| 2 | Mobile rendering and visual quality | Research stylized PBR, custom lighting, material detail, color management, shadows, outlines, geometry and texture budgets, compression and mobile render paths. Compare supported current renderer/engine capabilities and art-workflow fit; design matched visual tests. |
| 3 | Platform and distribution | Compare web, installed PWA, native wrapper and native application routes, supported mobile graphics, storage policies, distribution, purchase models, build/signing, update process and player recovery. Refresh primary platform documentation. |
| 4 | Development environment and infrastructure | Evaluate Codespaces/Dev Containers, local and remote workstations, headless DCC, GPU environments, build runners and Mac/iOS build options. Assess reproducibility, actual authorized AI execution, phone-based review, preview isolation, secrets, binary storage, costs and recovery. |
| 5 | Game architecture | Investigate small-team data-driven game systems: scene composition, state and update ownership, spherical-world navigation, resident schedules, dialogue, encounters, progression, time and content tooling. Compare patterns by complexity and extensibility. |
| 6 | Verification and release | Research rapid renderer-independent tests, representative visual and end-to-end tests, physical-device testing, budgets, reproducible build artifacts, preview channels and rollback. |
| 7 | Persistence, sharing and privacy | Research versioned saves, migration, export/recovery, consent, synchronization, privacy, data minimization, retention/deletion and operational limits. Cross-project save compatibility remains an open owner decision. |
| 8 | Astrology and personalization | Evaluate independently sourced ephemeris fixtures, timezone handling, ascendant and house calculations, deterministic chart-derived content, unknown birth times and numerical tolerances. Check licensing. |
| 9 | Provenance and rights | Investigate asset provenance, source licenses, AI assistance and disclosure, commercial terms, relevant platform/funder policies and legal-review needs. |
| 10 | Production economics | Compare development and authoring effort, equipment and infrastructure, external services, staffing/outsourcing and distribution costs. Use sourced ranges and distinguish assumptions from actual quotes or measurements. |

Start with areas 1–4 because they have high leverage on the practical engine/platform field. Research can overlap when a question connects multiple areas. Keep other areas in scope.

## Comparative production and modern technology discovery

Study games and workflows that genuinely address analogous problems. Initial research leads (not assertions of their internal technology): Sky: Children of the Light, Hello Kitty Island Adventure, Animal Crossing: Pocket Camp Complete, Little Kitty, Big City, and Tiny Glade. Seek developer presentations, technical-art breakdowns, credits, documentation and postmortems. Where internal technology is undisclosed, record that limitation rather than inferring a stack from appearance.

Build a dated candidate landscape. Distinguish unsupported/obsolete tools, supported but mismatched tools, underutilized capabilities, and proven methods worth adopting. Include current web-oriented renderers and frameworks, dedicated game engines, and further alternatives when warranted. Initial candidates to investigate include Three.js (current supported approaches), Babylon.js, PlayCanvas, Godot, Unity, and any other justified engine or framework. Blender and other professional DCC/material tools, modern modular/continuous character workflows, and AI-assisted production are research subjects. No candidate is preselected.

## Research standard

Use primary documentation, professional production accounts, academic research and technically credible independent sources. Record the publication or version date, access date, URL, supported claim, applicable platform/version, licensing/cost and limitations. Treat vendor claims as claims until independently supported or tested. Refresh time-sensitive terms. Separate documented capabilities from actual feasibility; record unknowns and contradictory evidence. Compare candidate methods against this game's needs, not popularity or feature count. Avoid an exhaustive unrelated tool catalog.

## Deliverables

Organize substantive records under research/ as the investigation proceeds; a compact report per workstream with shared source register is sufficient. Produce:

- A comparative game-production study with supported, transferable practices and explicit unknowns.
- A current technology landscape and candidate evaluation matrix, including tradeoffs, support status, costs, rights, deployment and workflow compatibility.
- An outcome-oriented synthesis of recommended practices and unresolved decisions, written independently of any research prototype.
- A prioritized Phase 3 feasibility plan specifying shared test assets, scenarios, criteria, measurements, failure conditions and limitations.
- An executive handoff with coverage, evidence gaps, strongest candidates and decisions requiring owner review.

Store durable findings in commits and keep a concise checkpoint if work is interrupted. No paid trials, engine selection, infrastructure provisioning or implementation is authorized by this agenda alone.

## Phase 2A evidence reconciliation

Phase 2A's available original report has been accepted and archived. Its claimed separate source register is unavailable and its session-local citations are not portable. Phase 2B has been accepted with qualifications and archived with its portable source register; subsequent research must independently substantiate consequential inherited claims within its own scope. Before Phase 3 approval, Phase 2E must reconcile cross-report coverage and source traceability, record corrections and unresolved issues, and produce a linked evidence addendum. Commission targeted supplemental 2A research if material gaps remain; avoid duplicating adequately substantiated work. See [accepted Phase 2A closeout, §7](phase-2/2A-independent-review-and-closeout.md#7-owner-directed-evidence-reconciliation-november-30-2026). This checkpoint does not change the ten workstreams or authorize implementation.

## Phase 2B accepted research

The [original Phase 2B report](phase-2/2B-character-asset-and-mobile-rendering-pipelines.md) is archived unchanged; the [accepted independent review and closeout](phase-2/2B-independent-review-and-closeout.md) records qualifications, supplementary sources, revised feasibility proposals and unresolved questions for 2C–2E. The six experiments and all candidate workflows remain proposed. Phase 2C is now accepted (see below). No stack, spending or implementation is authorized.

## Phase 2C accepted research

The [original Phase 2C report](phase-2/2C-platforms-persistence-and-development-environments.md) is archived unchanged; the [accepted independent review and closeout](phase-2/2C-independent-review-and-closeout.md) records all nine owner-accepted recommendations, qualifications, O1–O6 and evidence obligations. Retain hybrid operational workflows, native and web alternatives, iPhone-directed production evaluation, durable saves, local-first privacy and recoverable environments as research priorities. Actual access, durability, cost and production suitability remain unverified. Consolidate O1–O6 with E1–E6 and later proposals during Phase 2E. Before Phase 3 approval, reconcile nonportable citations, broad source entries, incomplete repository inspections and cost assumptions alongside the existing 2A evidence checkpoint. Phase 2D is accepted (see below). No stack, infrastructure, spending or experiments are authorized.

## Phase 2D accepted research

The [original Phase 2D report](phase-2/2D-game-systems-verification-and-astrological-personalization.md) and [accepted independent review and closeout](phase-2/2D-independent-review-and-closeout.md) are archived. Retain the seven accepted recommendations and qualifications as research directions. Phase 2E is accepted (see below). No additional Phase 2D research or recovery is required. No final technology, experiment, spending or implementation is authorized.

## Phase 2E accepted research

The [original Phase 2E report](phase-2/2E-production-viability-and-research-synthesis.md) and [accepted independent review and closeout](phase-2/2E-independent-review-and-closeout.md) complete industry research. The report's evidence crosswalk and addendum partially reconcile earlier source gaps; verify remaining material claims before affected tests or decisions, or exclude them from selection evidence. The owner accepted eight recommendations, including the progressive eight-gate program, early inexpensive phone and chart screening, preservation of rights and editable masters, and measured workflow economics. Cost scenarios are nonbinding. No new spending or experiment execution is authorized. See [Phase 3 planning](phase-3/README.md).

## Feasibility handoff (proposed scope)

Compare candidates under equivalent conditions: a modular or otherwise articulation-ready humanoid wearing a knit garment with coiled hair, a chart-tinted hatchling with authored or equivalent surface detail, a miniature environment with dusk and other representative lighting, a simple scheduled resident activity/conversation, and save restoration with synthetic data. Measure visual fidelity at play distance and in motion, frame time and loading on named physical mobile devices where available, iteration effort, pipeline reproducibility, and an actual edit–preview–owner review cycle from a supported phone. The exact experiment, budget and thresholds require later review. Do not assume a particular asset, renderer or environment is necessary.

## Research provenance

An accepted preproduction retrospective informs the questions above. The [archived closeout](https://github.com/sonomaserena/astral-bloom/blob/f29d4518f5477c657517b55b853785903fb47620/research/phase-1-audit/G-accepted-closeout.md) records qualifications and evidence limits. All research results, new production decisions and specifications should stand on their own here. No historical audit files or prototype implementation are imported.

**Open:** final engine, language, distribution strategy, development environment, production asset method, budget, schedule, save interoperability and staffing. The owner has accepted Phase 2; bounded experiment scope, caps and criteria require approval before execution.
