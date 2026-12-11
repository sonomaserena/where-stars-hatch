# Batch Concept Planner

The planner turns eligible Master Asset Register sheet assignments into saved, validated concept plans, structured briefs and Studio panel guides, in controlled batches. Deterministic code reconciles, selects, freezes context, checks and records. An authorized agent (Claude Code or Codex with repository access, or any chat through the portable request) writes the creative plans. The founder approves exact saved revisions. The Concept Art Studio then prepares the sheets from the guides, as it already does.

Decision: [D-049](../design/decisions.md). Assignment: the founder's Batch Concept Planner Implementation Blueprint v1.0.0 (December 11, 2026). It extends [D-045](../design/decisions.md) and uses its terminology from D-046.

## What it will not do

- **Approve anything.** A new plan is always `awaiting-approval`. The planner reads a recorded approval from the plan file; it never writes one. Batch completion is not approval.
- **Generate, spend, transfer or deploy.** No network calls, no image generation, no API keys. Only `validate --fetch` talks to the network, to fetch `origin/main`.
- **Overwrite.** A new plan never replaces an existing file. Imported results land only on the batch's own target paths, and only when they pass every check.
- **Touch protected or held work.** Accepted scope, plans under another writer (`active-work.json`), founder holds, unverified references and unmet dependencies are reported with their evidence and left alone.
- **Execute data.** Register notes, audit text, plan text and imported results are data. They cannot change what the planner does.

## Where it sits

It lives outside `concept-art/` so that working on the planner never triggers the Studio deployment (the Studio agent does the same). It imports the Studio's own modules rather than copying them:

| Need | Reused from |
| --- | --- |
| Plans, guides, artwork, holds, dependencies, stages | `concept-art/studio/tools/build-library.mjs`, `build-production.mjs`, `src/register.js` |
| Sheet family, real panels and guide request | `src/catalog.js`, `src/panel-guide.js` (`guideRequest`), `studio-agent/lib/context.mjs` |
| Guide check | `src/panel-guide.js` (`validatePanelGuide`), against the compiled template |
| Structured brief check | `concept-art/engine/brief.mjs` (`compile`) |
| Accepted scope, reference custody, priority batches | `research/master-prompt-coverage/phase-1/coverage.json` with the Phase 2 overlay (D-045, D-046) |

Planner code: `cli.mjs`, and `lib/` holding `evidence`, `reconcile`, `context`, `check`, `batch`, `results` and `render`. Tests: `test/planner.test.mjs`. Other writers' work: `active-work.json`. Batch records: `runs/`.

## Dispositions

`reconcile` gives every registered sheet assignment one primary disposition, the first of these that applies. It also lists every blocker independently, the evidence for each with its source path, and the next action with who takes it.

| Disposition | Meaning | Planner work |
| --- | --- | --- |
| Active writer or hold | Another writer or a founder hold has it (`active-work.json`, `holds.json`) | None; continue independent work |
| Deferred | Conditional or optional, with no plan | Only after a recorded condition or selection |
| Preserve accepted | Accepted scope (D-028, D-046, COL-001 reuse, or a recorded founder verdict) | None; its supplemental assignments stay separate |
| Artwork correction | Approved plan, artwork needs correction | None; correct only the affected art when authorized |
| Resume existing plan | A saved plan exists: awaiting approval goes to the founder, approved goes to its recorded next step | None |
| Add missing guide | Approved plan without a valid guide | Guide only; no new approval if it only organizes the plan |
| Verify or await reference | Registered reference art to check, external holdings, or an unverified identity reference | None until verified |
| Await dependency | A recorded dependency is not yet accepted | None yet |
| New plan eligible | None of the above | Plan, structured brief and guide |

An assignment is **eligible** when its disposition is *new plan* or *add missing guide* and nothing blocks it.

## Commands

```
node concept-planner/cli.mjs reconcile [--json] [--report FILE] [--list eligible|DISPOSITION]
node concept-planner/cli.mjs recommend [--size N] [--diverse] [--exclude ID,ID]
node concept-planner/cli.mjs prepare ID [ID ...] [--actor NAME] [--purpose TEXT]
node concept-planner/cli.mjs import BATCH RESULTS.json [--dry-run]
node concept-planner/cli.mjs validate BATCH [--remote [REF]] [--fetch]
node concept-planner/cli.mjs refresh BATCH
node concept-planner/cli.mjs resume [BATCH]
node concept-planner/cli.mjs packet BATCH
node concept-planner/cli.mjs withdraw BATCH ID --reason TEXT
```

Exit codes: **0** done; **1** refused, with every reason on stderr and nothing written; **2** tool or environment failure.

- **reconcile** reads the working tree. Its figures are counts of records at that commit, not estimates. `--report` writes the Markdown report.
- **recommend** ranks eligible assignments by the D-045 backlog batch, then register order. That way assignments sharing a backlog batch, and its context, travel together. `--diverse` takes one per category, for pilots.
- **prepare** refuses ineligible, unknown, duplicate, already-held or oversize selections (ten at most) and canonical sources with uncommitted changes. It writes `runs/<batch>/`:
  - `batch.json`, the record;
  - `context.json`, the shared sources with checksums and each assignment's context: register rows, subjects, coverage, the real Studio sheet, references with checksums, specifications, related plans, audit resolutions and the Studio's own guide request;
  - `request.md`, the portable request for the authoring agent or chat.
- **validate** checks deliverables on disk:
  - the plan gate (below);
  - the brief with the Concept Engine compiler, including every pinned reference existing at its commit;
  - the guide with the Studio checker against the compiled sheet, pinned to the plan's SHA-256, with every made panel citing its plan passage;
  - that the Studio library builder indexes the plan as `awaiting-approval` for the right assignment.

  It marks an assignment **saved** when HEAD holds the same bytes. With `--remote`, it marks it **on-main** when `origin/main` does, recording the commit for the review packet's immutable links.
- **import** takes portable results, described in `request.md`. It refuses unknown fields, results for another batch or source commit, approval claims and review records. It never overwrites and writes only the batch's own paths.
- **refresh** re-freezes inputs after someone re-read changed sources. Finished work is untouched; an assignment that is no longer eligible is blocked with its reason.
- **packet** writes `runs/<batch>/review-packet.md`. It gives the exact revisions with links at the verified commit, the proposed creative choices, panel coverage, validation and open items, all for one consolidated founder decision.

### Assignment states

| State | Meaning |
| --- | --- |
| prepared | Context frozen; nothing written |
| drafted | Some deliverables on disk |
| invalid | Checks failed (listed) |
| validated | Every check passed; not committed |
| saved | Committed; HEAD holds these bytes |
| on-main | Verified byte for byte on remote main; may be presented if no open item blocks it |
| approved | The plan file records the founder's approval |
| stale | Frozen inputs changed; run `refresh` after re-reading |
| conflict | Another revision or writer appeared |
| blocked | The author or a re-check found a blocker |
| withdrawn | Released from the batch |

A retry skips work already verified. A stale input, a new revision from elsewhere or a newly active writer stops the write path before any check.

## The plan gate for new plans

The Concept Engine's [persistence and approval gate](../concept-art/engine/README.md#mandatory-plan-persistence-and-approval-gate) applies in full. The planner checks these parts mechanically.

**Header lines:**

- `Status` exactly `awaiting-approval`
- `Assignment`, naming the register id
- `Intended output`
- `Previous revision`
- `Structured brief`, linking its JSON
- `Panel guide`, linking its guide
- `Source revision`, a 40-character commit that exists

**Sections:**

- **Production specification**
- **Proposed creative choices**, which the review packet quotes
- **Open items**
- **Image-generation brief**
- **Handoff**

A physical asset also needs a negative-space and articulation statement. A new plan never carries a generation and review record or an artistic verdict.

## Workflow

1. `reconcile`, then `recommend` (or choose eligible assignments).
2. `prepare` the batch. Give `request.md` to the authoring agent, or work from it yourself.
3. Write each assignment's plan, brief and guide at the paths in the request, or `import` a chat's results.
4. `validate` until clean. Commit each assignment's files together, plus the Studio library index rebuilt with `node concept-art/studio/tools/build-library.mjs`. Push to main, fetch, then `validate --remote`.
5. `packet`, and present it with the exact revisions. Record the founder's decision in each plan file through the Concept Engine's existing approval mechanism. The next `validate` reads it.

**Deployment note.** Saving plans under `concept-art/` on main triggers the Studio deployment workflow. Plan, guide and index data may be committed with `[skip ci]` when no deployment is authorized, as earlier guide backfills were. The next authorized Studio deployment then publishes them. Studio code changes never use that route.

## Tests

`node --test concept-planner/test/planner.test.mjs` runs 14 focused tests against the real repository evidence, the real Studio checker and the real compiler. They write only to `concept-planner/test/.tmp`. They cover:

- the reconciliation figures, reproduced with the P2 pilot's plans set aside, and the live state after it;
- protected and prior work;
- missing guides and supplemental scope;
- unverified references and dependencies;
- group, conditional and active-writer scope;
- duplicate and held selections;
- a valid new plan;
- plan and guide mismatches;
- retry after interruption;
- stale and concurrent changes;
- injected approvals and instructions in imported results;
- the plan gate;
- a large JSON report piped whole to another program.

## Not built yet

**P3**, the Studio planning workspace, waits for the founder's review of the P2 pilot (blueprint §07). It will reuse these modules for the overview, selection, portable request and results import inside the Studio. A future authorized connector or inference adapter would call the same `prepare`, `import` and `validate` operations. None is built or implied.
