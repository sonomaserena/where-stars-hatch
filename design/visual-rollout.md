# Visual systems rollout — D-022

All six stages required. This is an implementation sequence, not a list of optional proposals or a separate development project. Keep it current as each bounded stage lands; do not call a stage complete if its actual acceptance scope is untested. Canonical product requirements: [visual-spec.md](visual-spec.md). Current game code was on active Claude branches, not main, when this record was created.

| Stage | Deliverable | Status |
| --- | --- | --- |
| 01 | Canonical visual spec, decision record, authoritative links and continuation plan | Canonized on main; runtime not implied |
| 02 | Celestial Folkcraft Concept Engine: prompt contract, reference hierarchy, category templates, asset naming, sheet QA and inventory/coverage tracking | Implemented on main. [Contract, templates, coverage and example](../concept-art/engine/README.md); brief compiler exercised. Existing sheet approvals retained. Concept Art Studio M1 compositor (D-023) implemented and tested locally with the T01 pilot; [Studio README](../concept-art/studio/README.md#m1-implementation). |
| 03 | Season and decor production/runtime contracts, asset kits, transition logic, accessibility and representative tests | [Kit and runtime layer contract](../asset-foundry/runtime/season-kits.md), four palettes and independent preference matrix tested. Production assets and device coverage open |
| 04 | Expression semantics, family/stage sheets and reusable rig/animation/validation approach; integrate characters incrementally | [Semantic controls and 12 family/stage briefs](../asset-foundry/runtime/expression-sheets.md); neutral-return tests passed. Six dedicated rigs rendered across 14 states; remaining rigs, illustrated coverage, artistic and device acceptance open |
| 05 | Natural sky, symbolic personalized cosmos, deterministic derived identity, celestial event scheduling, accessibility and tests | [Versioned symbolic sky and recurring events](../asset-foundry/runtime/sky.md); deterministic, privacy and recurrence tests passed. Camera integration and art/device checks tracked below |
| 06 | Asset Foundry integration, garden benchmark, game-branch handoff and actual runtime/mobile validation; expand assets during normal production | [Isolated playable candidate and verification](../asset-foundry/integration/README.md). Integrated in game/ on main; desktop runtime exercised. Remaining production assets and physical iPhone review open. |

**Continuation:** use the integrated candidate on main, complete the outstanding production kits alongside normal asset work, and measure the private candidate on the founder’s iPhone. Retrieve the [Stage 02 contract](../concept-art/engine/README.md) before future sheets. Existing approvals and resource boundaries remain in force.
