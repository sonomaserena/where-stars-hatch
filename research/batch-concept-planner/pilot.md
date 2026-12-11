# Batch Concept Planner — P2 pilot record

Batch `PB-20261211-01`, prepared December 11, 2026 at source commit `5e9fe3d0d3f16fff03a068bcaa312d27ed1847fc` and authored by Claude Code. The full record is in [`concept-planner/runs/PB-20261211-01/`](../../concept-planner/runs/PB-20261211-01/): the frozen batch, its context, the authoring request and the [review packet](../../concept-planner/runs/PB-20261211-01/review-packet.md).

## What the pilot covered

The blueprint asked for three to five eligible assignments across categories, including a collection and a supplemental or physical asset. Three were chosen from the planner's own recommendation (`recommend --diverse`), one per kind of difficulty:

| Assignment | Kind | Studio family | Why it tests the planner |
| --- | --- | --- | --- |
| ARC-001-blueprint | Physical architecture; head of an 18-assignment dependency chain | architecture-documentation@1 | Measured geometry the art cannot supply, a long approved specification, the negative-space protocol, optional pages to hide |
| COL-011-overview | Collection of four terrain members, two with no reference | surface-study@1 | Group consistency, proposed identities, states, plates and drawn panels |
| CH-04-hatchling-expressions | Supplemental sheet on a legacy identity | expression-sheet@1 | Inheriting an existing look (CH-04, CH-08), canonical state lists, the largest panel count (28) |

Two more eligible candidates, LGT-001 and SKY-001, were left out to keep the founder's first review to three sheets.

## What was produced

Nine files, saved together and verified on main at `6f565e45531c0164184e9f5429a01305063683eb`:

- `concept-art/engine/plans/ARC-001-blueprint-r01.md`, `.json`, `.guide.json`
- `concept-art/engine/plans/COL-011-overview-r01.md`, `.json`, `.guide.json`
- `concept-art/engine/plans/CH-04-hatchling-expressions-r01.md`, `.json`, `.guide.json`

All three are `awaiting-approval`. Each records which reference images were inspected. CF-03, LM-04, LM-03, CF-01, CH-04 and CH-08 were all opened and looked at for this pilot, and swatch values were sampled from the pixels with a stated method. None of the three has a blocking open item.

## Validation actually run

- `node concept-planner/cli.mjs validate PB-20261211-01`: all three passed the plan contract, the Concept Engine compiler and the Studio's `validatePanelGuide` against the compiled sheet, and their Studio library entries showed no brief or guide errors.
- `node concept-art/studio/validate.mjs` (the check the Studio deployment runs): exit 0, no failures.
- `validate --remote --fetch`: all three reached `on-main`, byte for byte against `origin/main`.
- Independent read-back: GitHub's blob hash for each of the nine files on `main` matched the local file.
- `node --test concept-planner/test/planner.test.mjs`: 14 passing after the fixes below. No Studio or agent suite was run; no Studio module changed.

Not run: any image generation, any Studio deployment, any browser check of the sheets in the Studio. The Studio library index (`concept-art/studio/library/index.json`) was deliberately not rebuilt. The Studio's deploy job rebuilds a stale index itself, so the three plans appear in Studio Plans at the next founder-authorized Studio deployment.

## What the pilot found

The pilot exposed three defects in the P1 tooling, now fixed:

1. **Truncated reports.** `reconcile --json` piped to another program stopped at exactly 64 KiB, because the CLI called `process.exit` before the pipe drained. It now sets the exit code and lets output finish. A regression test pipes the full 343 KB report and parses it.
2. **Tests pinned to live counts.** Two tests asserted the Phase 2 figure of 194 unplanned assignments and that ARC-001-blueprint was plannable. Both became false the moment the pilot succeeded. The tests now reproduce the Phase 2 figures with the pilot's plans set aside, and separately assert the live state.
3. **The branch register as a frozen input.** Every batch froze `governance/branches.md`, so recording a branch, routine governance work, would have marked every unfinished batch stale. It was removed from the shared sources; it never bears on a plan's content.

All three drafts passed on their first validation run, so the pilot exercised the checkers' acceptance on real drafts but not their rejections. The fixture tests cover rejection: mismatched guides, missing contract parts, invalid briefs, injected approvals.

## After the pilot

Reconciliation now shows 14 saved plans (10 approved), 191 required assignments without a plan, and 131 eligible for a new plan. The three pilot rows read `resume-plan` with the next action "Review and approve exact saved revision…". ARC-001's 18 dependents still wait: a saved plan is not an accepted one.

## Gate and next action

P2's exit gate is the founder's review of this packet. The decision requested: approve, exclude or correct ARC-001-blueprint-r01, COL-011-overview-r01 and CH-04-hatchling-expressions-r01, by name, in one reply. An approval is recorded in each plan file and permits nothing beyond the plan; generation needs its own instruction.

P3 (Studio workspace) does not start until that review passes, and its code under `concept-art/studio/` cannot reach main without the founder's deployment authorization. P4 (scale) waits on founder acceptance of the pilot.
