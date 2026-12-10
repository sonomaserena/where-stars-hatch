# Visual systems rollout — D-022

All six stages required. This is an implementation sequence, not a list of optional proposals or a separate development project. Keep it current as each bounded stage lands; do not call a stage complete if its actual acceptance scope is untested. Canonical product requirements: [visual-spec.md](visual-spec.md). Current game code was on active Claude branches, not main, when this record was created.

| Stage | Deliverable | Status |
| --- | --- | --- |
| 01 | Canonical visual spec, decision record, authoritative links and continuation plan | Canonized on main; runtime not implied |
| 02 | Celestial Folkcraft Concept Engine: prompt contract, reference hierarchy, category templates, asset naming, sheet QA and inventory/coverage tracking | Implemented on main. [Contract, templates, coverage and example](../concept-art/engine/README.md); brief compiler exercised. Existing sheet approvals retained. |
| 03 | Season and decor production/runtime contracts, asset kits, transition logic, accessibility and representative tests | [Kit and runtime layer contract](../asset-foundry/runtime/season-kits.md), four palettes and independent preference matrix tested. Production assets and device coverage open |
| 04 | Expression semantics, family/stage sheets and reusable rig/animation/validation approach; integrate characters incrementally | [Semantic controls and 12 family/stage briefs](../asset-foundry/runtime/expression-sheets.md); neutral-return tests passed. Illustrated sheets, asset-specific rig review and device acceptance open |
| 05 | Natural sky, symbolic personalized cosmos, deterministic derived identity, celestial event scheduling, accessibility and tests | Required; pending |
| 06 | Asset Foundry integration, garden benchmark, game-branch handoff and actual runtime/mobile validation; expand assets during normal production | Required; pending |

**Continuation:** use the Stage 02 contract for future sheets. Read current main, AGENTS, concept inventory and visual spec; create a concise usable concept-generation specification and templates, with validation where possible. Preserve previous sheet approvals. After each stage commit bounded work to main without overwriting active branches; actual game integration requires locating the active branch and coordinating with its writer. No assumption that an image generator has loaded repository files in a fresh conversation: retrieve and apply the contract when creating each sheet. Do not claim automatic enforcement or background work. Record test scope, remaining blockers and next action here. Existing spending and transfer restrictions remain.
