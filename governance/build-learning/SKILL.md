---
name: build-learning
description: Capture meaningful unprompted design choices, observed outcomes and reusable lessons in the existing WSH handoff; refine the next build without repeating work or overriding the founder.
metadata:
  version: "1.1.0"
---

# Build learning loop

Founder direction, December 29, 2026. Apply to substantive new builds, revisions, design and visual work regardless of which assistant or model is assigned. Read current AGENTS.md, the relevant build packet/handoff and specialist skill first. Use this loop alongside those, not in place of them. It is a short working habit, not another approval gate or a separate research assignment.

## Before and during work

1. Read only the prior handoff's relevant learned constraints, the current acceptance state and the approved reference. Verify that any inherited recommendation is still applicable. Do not reopen accepted work or repeat proved experiments just to learn.
2. As an unprompted **material** choice arises, note it in the existing assignment's working record (asset record/notes, implementation handoff, or design record). Capture the actual choice, plausible alternatives actually considered, and concrete reason or tradeoff (reference fidelity, silhouette, readability, motion, accessibility, performance, rights, etc.). Include what was tried and observed, not invented alternatives or a transcript of deliberation. Omit routine implementation details with no downstream consequence. Respect D-075: founder direction > approved artwork > existing implementation. A local choice is not new art canon.
3. Check the chosen option in the scope's existing tests or visual comparison. Label evidence accurately: observed in studio, desktop garden, phone, founder-approved, or not yet tested. Preserve failed approaches with a reproducible pointer only where they prevent repeat work. Report real compromises and distinguish an aesthetic judgment from a measured result. On limited compute, finish focused tests before heavyweight browser qualification; if a timed run stops, retain proven results and retry only unresolved checks where identifiable ([2.6 evidence](../../game/HANDOFF.md#26--garden-faces-04b)).
4. At a safe natural checkpoint, persist the relevant working files and short notes under existing custody. Do not leave all useful progress until the last test/deploy command; a limit or interruption can end a session unexpectedly. Separate a recoverable clearly marked unfinished checkpoint from an integration-ready build; don't push broken runtime changes to main or falsely mark approval. Follow AGENTS.md branch and single-writer rules. Resume the same assignment from the last verified checkpoint before starting different work.

## End each substantive run

Add a compact **Build learning** subsection to the existing relevant handoff or asset/build record (do not create a second master log). For each significant choice use:

- **Choice:** what changed, and which other options were actually considered.
- **Reason and evidence:** why, outcome, exact file/commit/test or approved reference; note unresolved compromises or limits.
- **Next use:** reuse in named scope / test again under named conditions / avoid / local-only.

Prefer one to three entries; add more only if truly consequential. If nothing materially new, say so briefly. Reconcile founder feedback when it arrives, including explicitly rejected choices. Update the same entry's status rather than accumulating conflicting repetitions.

**Promote, don't blindly accumulate.** Put stable, evidenced, reusable improvements into the existing specialist skill, template or next packet at the point of use, with a link to the originating evidence. A one-off workaround or stylistic compromise belongs in the local handoff; an untested hypothesis stays conditional. Keep validated rules scoped, deduplicate and retire contradicted advice. In a growing handoff, surface only the current checkpoint and up to three next-use lessons near its entry point; link older dated evidence rather than making each builder reread it. Only the founder can change locked aesthetic decisions or grant acceptance; consequential design decisions belong in design/decisions.md using existing governance. Do not rewrite canon, expand scope, change accepted assets, or make unrelated modifications under the guise of learning. If a proposed shared edit overlaps an active writer, leave the recommendation in the handoff until a safe checkpoint.

## Owner review and next-session prompt

At delivery, alongside the ordinary result/what to try, give Serena only the consequential taste/design decisions she did not explicitly make, the alternatives actually considered, why the chosen option fits, and any unresolved differences. Group them compactly; do not ask her to approve every tiny choice. Record feedback in the existing record, and do not imply that approval of one build approves every technique or unrelated asset.

Always include the paste-ready next-session prompt required by AGENTS.md, even when the current build is still To try. Keep it short: next build row and single job, latest verified main/checkpoint, approval/report step (with a placeholder for the actual device report when relevant), authoritative files, up to three directly relevant carry-forward lessons and their source, and the stop/acceptance boundary. Where the next job is not yet assigned, provide an exact resume prompt for the current job rather than inventing an assignment. Never claim an approval or a commit that has not happened.

### Example: Phase 2.19

The [player handoff](../../design/handoff-player.md#219--first-six-outfits) already records that a raised cream neckline covered a yarn splinter otherwise visible below the chin, and the actual garment measurements and known clipping. That is evidence for checking neckline/hair clearance in future outfits, not authority to give every garment a high collar or alter accepted hairstyles. Keep the individual outfit's approved silhouette. Carry forward the relevant clearance check; reuse the existing Clothes test and report location instead of adding a separate measurement ritual. Founder phone approval and the instrumented report are distinct.
