# Concept planning reconciliation

Derived by `node concept-planner/cli.mjs reconcile` at `1fa904514f27ca9cd2105dea9d16e0ae73c6c728` from the Master Asset Register (v6, SHA-256 `438ce906a391b508…`), the Concept Engine plans and guides, registered artwork, holds and dependencies as the Studio builds them, the D-045 coverage audit (8add702) with its D-046 overlay, and the active-work pointers. Every figure is a count of records; none is an estimate. Register status is a planning pointer, not approval.

| Measure | Count |
| --- | ---: |
| Identities / collections | 250 / 47 |
| Sheet assignments (required / conditional / optional) | 223 (214 / 8 / 1) |
| Saved plans (approved) / with a guide | 11 (10) / 4 |
| Required assignments without a plan, excluding preserved scope | 194 |
| Eligible for planning now (new plans / missing guides) | 134 (134 / 0) |

| Disposition | All | Required | Who acts |
| --- | ---: | ---: | --- |
| Active writer or hold | 6 | 6 | nobody here |
| Deferred conditional or optional | 9 | 0 | founder |
| Preserve accepted scope | 9 | 9 | nobody |
| Artwork correction | 1 | 1 | founder |
| Resume existing plan | 4 | 4 | founder |
| Add missing guide | 0 | 0 | agent |
| Verify or await reference | 42 | 42 | founder |
| Await dependency | 18 | 18 | nobody yet |
| New plan eligible | 134 | 134 | agent |

Blockers (an assignment can carry several): reference 44, dependency 22, active-writer 6. Active-work pointers: brd-title-screen (BRD-001, BRD-002, BRD-003; verified against its source).

## Preserve accepted scope (9)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| COL-001-overview | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-34-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `design/decisions.md, concept-art/README.md` |
| CH-35-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `design/decisions.md, concept-art/README.md` |
| CH-30-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `concept-art/README.md, design/playable-slice-decisions.md` |
| CH-31-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `concept-art/README.md, design/playable-slice-decisions.md` |
| CH-28-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `concept-art/README.md, design/playable-slice-decisions.md` |
| CH-29-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `concept-art/README.md, design/playable-slice-decisions.md` |
| CH-32-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `design/decisions.md, concept-art/README.md` |
| CH-33-turnaround | Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible. | `design/decisions.md, concept-art/README.md` |

## Active writer or hold (6)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| BRD-001-wordmark | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `concept-art/engine/plans/BRD-001-wordmark-r01.md` |
| BRD-001-emblem-icons | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/BRD-001-emblem-icons-r01.md` |
| BRD-002-bedroom-composition | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/BRD-002-bedroom-composition-r01.md` |
| BRD-002-modular-layers | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/BRD-002-modular-layers-r01.md` |
| BRD-003-responsive-menu | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/BRD-003-responsive-menu-r01.md` |
| BRD-002-atmosphere-transition | Leave to the active writer: Where Wonder Sleeps title screen: BRD-001–003 artwork (04B) and the six BRD panel guides. Continue independent assignments. | `design/title-screen.md`, `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/BRD-002-atmosphere-transition-r01.md` |

## Artwork correction (1)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| T02-species-turnaround | Keep approved plan T02-species-turnaround-r01. Correct only the affected art when separately authorized. Give your artistic verdict on T02-species-turnaround-r01.png. The agent review found panels needing correction; your verdict is not recorded. | `concept-art/engine/plans/T02-species-turnaround-r01.md`, `concept-art/engine/plans/T02-species-turnaround-r01.guide.json`, `concept-art/manifest.tsv` |

## Resume existing plan (4)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| T01-species-turnaround | Resolve first: Coverage audit reference status identity-equivalence-unverified. Then: Generate artwork from approved plan T01-species-turnaround-r01, then register it for review. | `research/master-prompt-coverage/phase-1/coverage.json`, `concept-art/engine/plans/T01-species-turnaround-r01.md`, `concept-art/engine/plans/T01-species-turnaround-r01.guide.json` |
| COL-008-overview | Generate artwork from approved plan COL-008-overview-r01, then register it for review. | `concept-art/engine/plans/COL-008-overview-r01.md`, `concept-art/engine/plans/COL-008-overview-r01.guide.json` |
| MAT-015-surface-study | Review and approve exact saved revision MAT-015-surface-study-r01, or ask for a new revision. | `concept-art/engine/plans/MAT-015-surface-study-r01.md` |
| BOT-023-species-study | Generate artwork from approved plan BOT-023-species-study-r01, then register it for review. | `concept-art/engine/plans/BOT-023-species-study-r01.md`, `concept-art/engine/plans/BOT-023-species-study-r01.guide.json` |

## Verify or await reference (42)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| T03-species-turnaround | Verify before planning: Register note: Verify external holdings before planning. | `research/master-prompt-coverage/phase-1/coverage.json` |
| T04-species-turnaround | Verify before planning: Register note: Verify external holdings before planning. | `research/master-prompt-coverage/phase-1/coverage.json` |
| T05-species-turnaround | Verify before planning: Register note: Verify external holdings before planning. | `research/master-prompt-coverage/phase-1/coverage.json` |
| T06-species-turnaround | Verify before planning: Register note: Verify external holdings before planning. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G01-patch-study | Verify before planning: Coverage audit: Check external holdings for G01 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G02-patch-study | Verify before planning: Coverage audit: Check external holdings for G02 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G03-patch-study | Verify before planning: Coverage audit: Check external holdings for G03 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G04-patch-study | Verify before planning: Coverage audit: Check external holdings for G04 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G05-patch-study | Verify before planning: Coverage audit: Check external holdings for G05 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| G06-patch-study | Verify before planning: Coverage audit: Check external holdings for G06 individual art, revision and acceptance against the master before drafting. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-009-overview | Verify before planning: Coverage audit: Locate founder-supplied fabric/material sheets named in concept-art/README.md and compare each registered surface before commissioning gaps. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-010-overview | Verify before planning: Coverage audit: Locate founder-supplied fabric/material sheets named in concept-art/README.md and compare each registered surface before commissioning gaps. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-10-identity-turnaround | Verify before planning: Registered reference art (concept-art/wardrobe/CH-10-player-base-and-skin-tones.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-01-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-01-the-angler.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-02-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-02-mrs-birdsong.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-03-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-03-button.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-17-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-17-the-gardener.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-18-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-18-the-cartographer.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-19-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-19-the-mothkeeper.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-20-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-20-juniper.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-21-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-21-bramble.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-22-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-22-mallow.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-23-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-23-clover.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-24-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-24-peregrine.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-25-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-25-fern.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-26-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-26-nettle.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-27-identity-turnaround | Verify before planning: Registered reference art (concept-art/characters/CH-27-wisp.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-04-growth-lineup | Verify before planning: Registered reference art (concept-art/companions/CH-04-fox-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-04-hatchling-turnaround | Verify before planning: Registered reference art (concept-art/companions/CH-04-fox-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-05-growth-lineup | Verify before planning: Registered reference art (concept-art/companions/CH-05-bear-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-05-hatchling-turnaround | Verify before planning: Registered reference art (concept-art/companions/CH-05-bear-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-06-growth-lineup | Verify before planning: Registered reference art (concept-art/companions/CH-06-bunny-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-06-hatchling-turnaround | Verify before planning: Registered reference art (concept-art/companions/CH-06-bunny-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-07-growth-lineup | Verify before planning: Registered reference art (concept-art/companions/CH-07-axolotl-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-07-hatchling-turnaround | Verify before planning: Registered reference art (concept-art/companions/CH-07-axolotl-family.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-13-hatching | Verify before planning: Registered reference art (concept-art/companions/CH-13-the-egg-and-the-meeting-of-two-stars.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-09-genetics | Verify before planning: Registered reference art (concept-art/companions/CH-09-what-the-charts-change.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-11-collection | Verify before planning: Registered reference art (concept-art/wardrobe/CH-11-hair.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-14-collection | Verify before planning: Registered reference art (concept-art/wardrobe/CH-14-hair-second-sheet.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-12-collection | Verify before planning: Registered reference art (concept-art/wardrobe/CH-12-clothing-and-accessories.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-15-collection | Verify before planning: Registered reference art (concept-art/wardrobe/CH-15-clothing-second-sheet.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |
| CH-16-collection | Verify before planning: Registered reference art (concept-art/wardrobe/CH-16-capes.png) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage. | `research/master-prompt-coverage/phase-1/coverage.json` |

## Await dependency (18)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| ARC-001-exterior | Plan after ARC-001-blueprint is accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| ARC-001-interior | Plan after ARC-001-blueprint, ARC-001-exterior are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| ARC-001-furnished | Plan after ARC-001-blueprint, ARC-001-interior, COL-031-overview, COL-032-overview, COL-033-overview, COL-034-overview, ARC-012-stair-clearance, FUR-001-sleeping-arrangements, FUR-002-growth-bed, FUR-015-hearth-and-cake, FUR-018-dressing-nook, FUR-012-correspondence, PRP-010-working-orrery, PRP-013-clock-motion, PRP-014-aquatic-bowl are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| ARC-001-synastry | Plan after ARC-001-blueprint, ARC-001-furnished are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| ARC-001-atmosphere | Plan after ARC-001-blueprint, ARC-001-synastry are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| ARC-012-stair-clearance | Plan after ARC-001-blueprint, ARC-001-interior are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| FUR-001-sleeping-arrangements | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| FUR-002-growth-bed | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| FUR-015-hearth-and-cake | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| FUR-018-dressing-nook | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| FUR-012-correspondence | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| PRP-010-working-orrery | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| PRP-013-clock-motion | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| PRP-014-aquatic-bowl | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-031-overview | Plan after ARC-001-blueprint, ARC-001-interior are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-032-overview | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-033-overview | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |
| COL-034-overview | Plan after ARC-001-blueprint, COL-031-overview are accepted. | `research/master-prompt-coverage/phase-1/coverage.json` |

## Deferred conditional or optional (9)

| Assignment | Next action | Evidence |
| --- | --- | --- |
| LM-01-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-02-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-03-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-06-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-07-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-08-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| LM-10-supplement | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| PRP-009-light-and-mount | Conditional assignment. Include only when its condition or a founder selection is recorded. |  |
| COL-024-overview | Optional assignment. Include only when its condition or a founder selection is recorded. |  |

## Eligible for planning (134), in priority order

Priority is the D-045 backlog batch, then register order. Eligible means no usable plan, no protected scope, no unverified reference, no unmet dependency and no other writer.

| Batch | Assignment | Category | Approach | Target |
| ---: | --- | --- | --- | --- |
| 4 | ARC-001-blueprint | architecture | focus | ARC-001-blueprint-r01 |
| 5 | COL-011-overview | terrain | group | COL-011-overview-r01 |
| 5 | COL-012-overview | terrain | group | COL-012-overview-r01 |
| 7 | COL-013-overview | architecture | group | COL-013-overview-r01 |
| 8 | CH-04-hatchling-expressions | expression | focus | CH-04-hatchling-expressions-r01 |
| 8 | CH-34-expressions | expression | focus | CH-34-expressions-r01 |
| 8 | CH-35-expressions | expression | focus | CH-35-expressions-r01 |
| 8 | CH-07-hatchling-expressions | expression | focus | CH-07-hatchling-expressions-r01 |
| 8 | CH-32-expressions | expression | focus | CH-32-expressions-r01 |
| 8 | CH-33-expressions | expression | focus | CH-33-expressions-r01 |
| 9 | CH-05-hatchling-expressions | expression | focus | CH-05-hatchling-expressions-r01 |
| 9 | CH-30-expressions | expression | focus | CH-30-expressions-r01 |
| 9 | CH-31-expressions | expression | focus | CH-31-expressions-r01 |
| 9 | CH-06-hatchling-expressions | expression | focus | CH-06-hatchling-expressions-r01 |
| 9 | CH-28-expressions | expression | focus | CH-28-expressions-r01 |
| 9 | CH-29-expressions | expression | focus | CH-29-expressions-r01 |
| 10 | LGT-001-phase-comparison | lighting | system | LGT-001-phase-comparison-r01 |
| 10 | LGT-002-atmosphere | lighting | system | LGT-002-atmosphere-r01 |
| 10 | SKY-001-sky-comparison | cosmos | system | SKY-001-sky-comparison-r01 |
| 10 | SKY-002-symbolic-gardens | cosmos | system | SKY-002-symbolic-gardens-r01 |
| 11 | COL-014-overview | furniture | group | COL-014-overview-r01 |
| 11 | COL-015-overview | furniture | group | COL-015-overview-r01 |
| 11 | COL-016-overview | furniture | group | COL-016-overview-r01 |
| 13 | COL-002-overview | botanical | group | COL-002-overview-r01 |
| 13 | COL-035-overview | botanical | group | COL-035-overview-r01 |
| 13 | BOT-009-species-study | botanical | focus | BOT-009-species-study-r01 |
| 13 | BOT-010-species-study | botanical | focus | BOT-010-species-study-r01 |
| 13 | BOT-011-species-study | botanical | focus | BOT-011-species-study-r01 |
| 13 | BOT-012-species-study | botanical | focus | BOT-012-species-study-r01 |
| 13 | BOT-013-species-study | botanical | focus | BOT-013-species-study-r01 |
| 13 | BOT-014-species-study | botanical | focus | BOT-014-species-study-r01 |
| 14 | COL-003-overview | botanical | group | COL-003-overview-r01 |
| 14 | BOT-015-species-study | botanical | focus | BOT-015-species-study-r01 |
| 14 | BOT-016-species-study | botanical | focus | BOT-016-species-study-r01 |
| 14 | BOT-017-species-study | botanical | focus | BOT-017-species-study-r01 |
| 14 | BOT-018-species-study | botanical | focus | BOT-018-species-study-r01 |
| 14 | BOT-019-species-study | botanical | focus | BOT-019-species-study-r01 |
| 14 | BOT-020-species-study | botanical | focus | BOT-020-species-study-r01 |
| 14 | COL-035-meadow-composition | botanical | system | COL-035-meadow-composition-r01 |
| 15 | COL-036-overview | botanical | group | COL-036-overview-r01 |
| | … 94 more (`reconcile --list eligible`) | | | |

