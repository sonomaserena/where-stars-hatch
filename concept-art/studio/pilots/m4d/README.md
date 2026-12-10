# M4d workflow pilots: baseline

December 10, 2026. Studio revision: the commit that adds this file on main. Register v6 (SHA-256 `e9076d01…`, approved 2026-12-10). Machine-readable results: [baseline.json](baseline.json). Re-run with `node concept-art/studio/tools/run-m4d-pilots.mjs`.

## What this is, and what it is not

Every figure here is **synthetic**. Five real register assignments, one for each kind of work named in the M4 brief, were taken through the Studio by an automated Chromium run (iPad Pro 11 emulation, then phone width for layout), from the asset page to a production package. The art is the Studio's own PLACEHOLDER art. No concept art was generated, imported or approved, and no plan was written. Times are automation time on a cloud container, useful only for spotting a slow step, and say nothing about how long the work takes a person. Counts are read from the records the Studio produced.

Not measured: a person's time on any step, real artwork, quality of generated images, a physical device, and founder acceptance. These are the baseline's open fields; the founder checklist in the Studio README asks for one real pilot to fill them.

## The path

Each pilot took the same six scripted actions: open the assignment on its asset page, *Start concept plan*, *Blank sheet for this assignment*, fill empty panels with placeholder art, copy every outstanding brief at once, export the production package. Readiness was read along the way.

| Kind | Assignment | Family | Destination | Sheet | Planning assignment | Brief bundle | Readiness blockers | Package |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ordinary physical asset | PRP-023-mailbox-function | Prop, furniture or natural object | 3D | 2 pages, 20 image panels | 41 lines | 6 sections, 6.3k characters | plan 1, placeholder 20, construction 2 | 14 files, 9.7 MB, Foundry seed |
| Architectural or modular | ARC-001-blueprint | Architecture and modular structure | 3D | 3 pages, 31 image panels | 42 lines | 13 sections, 12.2k characters | plan 1, placeholder 31, construction 2 | 16 files, 15.2 MB, Foundry seed |
| Character or creature | CH-01-identity-turnaround | Resident or companion | 3D | 2 pages, 23 image panels | 39 lines | 7 sections, 7.4k characters | plan 1, placeholder 23, construction 2 | 14 files, 10.0 MB, Foundry seed |
| Collection or system | COL-002-overview | Collection lineup | 3D | 2 pages, 19 image panels | 41 lines | 6 sections, 6.0k characters | plan 1, placeholder 19, construction 2 | 16 files, 9.1 MB, three member Foundry seeds |
| 2D graphic or interface | UI-001-birth-entry | Interface screens and states | 2D | 2 pages, 26 image panels | 43 lines | 8 sections, 8.8k characters | plan 1, placeholder 26 | 14 files, 10.3 MB, implementation.json |

Every sheet reports *incomplete*, as it should: placeholders never count as art, no plan is linked, and the four physical sheets still need their negative-space and articulation statements. Every brief bundle opens with the plan gate (NOT FOR GENERATION YET). Every planning assignment names its sheet family and says it is not a plan. Automation time from asset page to finished package ran 2.3 to 3.6 seconds per pilot, about three-quarters of it rendering the package. The packages are large because each page is rendered at 2× as PNG (about 4.7 MB a page) beside its SVG and the vector PDF.

## What the pilots found, and what changed

The pilots were run to find friction, and found nine problems. Eight are fixed and covered by tests; the ninth is recorded.

1. **No way to start a sheet from an assignment.** An asset page named the right family but couldn't open it: you went home, found the family, then typed the assignment into Handoff. The asset page now offers *Blank sheet for this assignment*. The sheet carries the assignment's identity and no plan, so its briefs stay gated and readiness reports the missing plan.
2. **The Sheet field suggested nothing on a blank sheet.** It matched the register category against the family's display title. It now suggests the assignments that use the sheet's family.
3. **A prerequisite was ignored.** FUR-002, the first physical-asset choice, waits for the cottage blueprint (D-027). The new button offered it a sheet anyway. It is now withheld, with the reason, while a prerequisite is open; PRP-023 replaced FUR-002 as the pilot.
4. **The interface brief was briefed like a mesh.** Its style line asked for textile grain and a soft contact shadow. The style line and the set line now follow the destination: 2D, scene, material and expression references each get their own, and 3D wording is unchanged.
5. **Two labels overflowed at default counts** (the botanical WINTER OR DORMANT panel and the interface INDEPENDENT ARTWORK panel), and **two more at maximum counts** (the interface sublabel, and the collection lineup's palette when five shared details and eight colours share a row). The labels were shortened, and the lineup's shared details are capped at four. Text overflow is only measurable in a real render, so a new Chromium test checks all eighteen families at default and maximum counts.
6. **One accepted family overflows at maximum counts.** The character turnaround's CLOTHING CLEARANCE label overflows when every count is at its maximum. The family was accepted in M2a, so it is recorded here and in the test as the one known exception rather than changed. The Studio already flags it on the sheet when it happens.

## Reading the baseline

Six actions take an assignment from the register to a gated, complete-looking package. The hard parts of production are outside the Studio by design: writing the plan, the founder's approval of it, generating art, panel review, the construction statements, and acceptance. A real pilot would measure those. The automated figures are a floor and a regression check: the next change to the Studio can be re-run against them.
