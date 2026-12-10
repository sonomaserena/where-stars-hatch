# M3 pilot: T01 from plan to Foundry handoff

Run December 10, 2026 by Claude Code with `node concept-art/studio/tools/run-pilot.mjs`, which drives the real Studio page in headless Chromium. It shows the whole M3 path working on existing reference art. It is not a new concept sheet, it is not artistic acceptance, and it does not reopen T01.

## What happened

1. **Plan.** Plans → `T01-species-turnaround-r01` (status `plan-approved`, register assignment `T01-species-turnaround`, subject `T01`).
2. **Project.** "New sheet for this plan" opened the tree template and filled in the identity, plan link and status, the title, sidebar excerpts, the seven palette swatches and six proposed requirements. The project is [`projects/T01-production-pilot.json`](../../projects/T01-production-pilot.json).
3. **Artwork.** The script placed the same crops of the founder-approved T01 plate that the reference sheet uses, with their captions. That is reference material, scripted in place of placing each crop by hand.
4. **Coverage and readiness.** Incomplete. One required panel, the 64 px silhouette read, has no art, because the plate doesn't contain one. All 32 placed panels are drafts, because panel approval is the founder's decision and none was recorded. Requirements and palette are proposals.
5. **Package.** 49 files, 26.6 MB. The ZIP tested clean, and every file matched its manifest checksum.
6. **Foundry.** `node asset-foundry/validate.mjs record foundry/T01.asset-record.seed.json preflight` reports only `preflight: missing, failed or pending`. The record is well formed and waits for the Foundry's own preflight.

## Files here

These are the package's text records. Its images (sheets, panels and sources) are reproducible from the project file, so they are not duplicated in git.

- [`package-README.md`](package-README.md): the package's own README.
- [`manifest.json`](manifest.json): every file in the package, with its checksum and basis.
- [`asset-spec.json`](asset-spec.json), [`readiness.json`](readiness.json), [`palette.json`](palette.json).
- [`sources-provenance.json`](sources-provenance.json), [`history-revisions.json`](history-revisions.json).
- [`foundry/T01.asset-record.seed.json`](foundry/T01.asset-record.seed.json).
- [`run.json`](run.json): the run summary.

Rerunning the script rewrites these files and the project with fresh dates.
