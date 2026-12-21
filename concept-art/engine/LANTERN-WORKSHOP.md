# The Lantern Workshop

Serena approved this small concept-art operation on December 20, 2026. It works inside the existing Where Stars Hatch Concept Art Studio; it is not a new service or a new approval system.

**One queue, one coordinator.** Momo checks active assignments and existing art, then saves each batch's full plans and Studio guides to GitHub. Request one founder decision on the exact saved revisions, not a decision per panel. After plan approval, generate the batch in priority order, check the full contact sheet and return one review of the actual artwork. Only the founder's artistic verdict advances an output to accepted art. Registration includes exact pixels and checksum; model readiness remains Asset Foundry's separate job. Keep a human-readable next action and reuse the existing register and Studio status, not a parallel list.

**Pilot LW-01.** Start with [T04 Woodland](plans/T04-species-turnaround-r01.md), then [T05 Whispering](plans/T05-species-turnaround-r01.md) and [T06 Moonleaf](plans/T06-species-turnaround-r01.md). T03 r01 remains accepted; T02's separate artistic review remains untouched. Test whether the three silhouettes stay distinct at thumbnail size, whether the same wood survives across seasons and turntable views, and whether any repair can be confined to a panel. Produce no new game assets on the strength of concept acceptance alone.

Momo coordinates and can bring in a bounded reviewer if useful. No permanent staffing, new tools, schedules, paid providers or game changes are part of this pilot.

## LW-01 closeout · December 20, 2026

Serena accepted all three r01 illustrations as concept art in one decision. The exact PNGs are registered in the inventory and Asset Register with checksums and individual review notes. The three species read distinctly side by side. No timed workload comparison or measured geometry claim: the distant-camera reads, physical side depth and Moonleaf's plain-tree decoration removal remain technical-derivative work. No generation, replacement or commitment of a model is authorized by this receipt. T02 remains untouched.

## LW-02 · Ground cover

The first three ground-cover plans share one patch layout: [Meadow Grass](plans/G01-patch-study-r01.md), [Tall Wild Grass](plans/G02-patch-study-r01.md) and [Golden Seedgrass](plans/G03-patch-study-r01.md). Save and obtain one exact batch plan approval before rendering. Do not replace the shared vegetation master or skip the later G04 waterline study. Cloudblossom is tracked separately: the accessible Library production sheet is byte-identical to the reference-only plate already registered; it is not promoted. T02 remains in its existing review state.

December 20 approval: the three grass plans are approved for rendering, not artwork acceptance. The fresh Cloudblossom r01 is separately accepted and registered unchanged; its earlier plate remains a reference. No game or model changes.

**LW-02 closeout · December 20, 2026.** Serena accepted Meadow Grass, Tall Wild Grass and Golden Seedgrass as concept art. The exact r01 PNGs are registered with checksums and review notes. No game or modeling work; seam tiling and runtime checks remain pending. Further concept sheets are paused at Serena’s request.

## Visual quality control

The Workshop applies [visual review and correction](visual-review/README.md) before presenting every new render. Momo checks pixels first, makes at most two focused corrections, then an independent Selvedge worker visually reviews the exact candidate. The rubric and checkpoint keep draft, reviewer pass, founder verdict and technical validation separate. Use [reference search](visual-review/README.md#lantern-workshop-visual-review) and [scoped learning](visual-review/LEARNING.md) rather than making a second assets library. Existing accepted images are not reopened for approval. See the [bounded calibration](visual-review/calibration.json) for verified capability and scope.

## Founder experience is an acceptance condition

The Workshop owns troubleshooting, routine decisions, reference lookup, checklists, retries, bookkeeping and handoff. The founder sees the actual art and at most one creative decision per batch and stage. No new gate, form or status report is required. Render authorization for a saved plan and final artistic acceptance remain separate; neither is repeated once recorded. A new release or expense is not authorized by an art decision.

- **“Approved.”** Resolve it against the exact reply or sole unambiguous current review. The coordinator applies it to the corresponding plans or images, records it once, and verifies the closeout. An old or duplicate reply never approves a replacement. Only if the actual target remains ambiguous, ask one short question with the current labels.
- **“Continue.”** Look up the latest handoff, and take the next authorized step. Recover work before repeating it. This does not give a missing art or plan approval or lift an unrelated hold. **“What’s next?”** gives a short answer: what's done, the next action the Workshop owns, and any real decision (usually none). It does not start new work.
- **“Redo this one.”** Use the replied-to image or uniquely named sheet. Preserve the others and the already accepted version; repair against the same approved plan, re-review, and show only the replacement. If the requested change would alter creative direction, explain the one decision needed.
- **Accepted replacement.** When the founder accepts a revision, corrected sheet or supplement made to replace earlier art for the same assignment, make it the only active reference for that assignment in the same closeout: the Asset Register row's `referencePaths` names only the accepted pages, and a dated line in the plan's review record says what it supersedes. Base this on the recorded acceptance and the plan's stated scope, never on a newer date or a filename. Keep the earlier file, its manifest entry and historical links unchanged; the identity's own reference can keep pointing at it. Where the earlier art covers something the replacement does not, such as CH-10's eight skin tones or CH-17's and CH-18's tool studies, say in the register note and review line that it stays authoritative for exactly that scope. This rule never retires a distinct sheet: expressions next to a turnaround, blueprints next to finish studies, and pages of one approved set all stay active. A hold stays in force. If the scope of a replacement is unclear, leave both references and flag it rather than choosing.
- **Presentation.** Send the actual art, labeled in the same order as the attachments. Use file attachments rather than making the founder open a project or reconstruct a dossier. Keep commentary to what's different, what's genuinely uncertain and the decision, if any. No status acronyms or hashes unless requested. If a persistent blocker materially needs the founder, lead with the recommended fix and say what work is still moving.
- **Recovery.** At each handoff persist the next action, exact plan and art identities, receipt for any attempted generation, remaining budget and current review/acceptance in the existing workshop record and restricted handoff storage. Re-read chat decisions and repository statuses; use an exact saved output rather than spending another attempt. If an uncertain call can't be reconciled, hold that sheet and continue independent authorized work. Do not silently retry, notify about routine repairs, or ask the founder to debug the Workshop. Existing pauses and concurrent writer controls win.

The read-only [handoff helper](visual-review/founder-flow.mjs) is for the coordinator after verifying the chat and recovering the current records. It writes no repository, sends no message and launches no generation on its own. It is not a new UI, queue or autonomous background service. [12 replay checks](visual-review/founder-flow.test.mjs) cover phrases, stale and duplicate approvals, selected-sheet repair, interrupted work and partial progress. The prior real grass closeout is the baseline interaction: exact images were approved once, the coordinator registered and verified all three without founder troubleshooting. The tests replay that interaction's shape; no synthetic approvals or images are treated as real.

## LW-03 · Finish the ground-cover family

After the founder asked to continue, the Workshop prepared [Pondside Reeds](plans/G04-patch-study-r01.md), [Clover Ground Cover](plans/G05-patch-study-r01.md), and [Moonlit Grass](plans/G06-patch-study-r01.md). Next action: obtain one approval of the saved r01 plans, then render with the established internal visual review. Reeds require the shoreline panel; its earlier calibration image cannot serve as the sheet. The accepted three grasses and T02 status are unchanged. No game or modeling changes.

## LW-03 closeout · December 20, 2026

Serena accepted Pondside Reeds, Clover Ground Cover and Moonlit Grass as concept art. Momo and Selvedge visually reviewed all three. Reeds passed its shoreline panel on the first pass; clover took one seam correction and Moonlit Grass two corrections for seams and silver-tip shape. All three exact PNGs are registered; no modeling, tiling qualification or game changes. No subsequent production batch is authorized by this verdict.

## LW-04 · Botanical collections

[Garden Plants](plans/COL-002-overview-r01.md), [Woodland Plants](plans/COL-003-overview-r01.md) and [Aquatic Plants](plans/COL-004-overview-r01.md) are the next three group overviews. The existing Garden Plants pilot documents a placeholder layout, not finished art. Save and get one founder plan decision before rendering; preserve the recently accepted Pondside Reeds in the aquatic lineup. No named focused species are closed by a group sheet. Lantern Willow's separate correction is unchanged.

## LW-04 closeout · December 20, 2026

Serena accepted the Garden, Woodland and Aquatic collection overviews. The exact PNGs and material-plan pointers are registered. Visual review caught dormant winter details, caps copied too literally from the woodland reference, and mature heads in spring reeds; focused edits restored the plans. G04 and Lantern Willow records are unchanged. These overviews do not close the focused species queue or authorize technical work. No next batch is authorized by this verdict.

## LW-05 closeout · December 20, 2026

Serena accepted the corrected Lantern Willow sheet and its branch and palette key together. The exact PNGs are registered under the existing T02 plan. The original sheet remains historical evidence. The companion resolves branch identifiers and palette values without asking the founder to decipher raster text. Appearance reference only; no model or game changes.

## LW-06 · Flower Species Library

[COL-035 r01](plans/COL-035-overview-r01.md) proposes one overview with two six-specimen plates to keep all twelve silhouettes readable. One verdict for rendering; artwork acceptance stays separate. Individual flower studies and meadow composition remain unapproved.

**LW-06 closeout · December 20, 2026.** Serena accepted both six-specimen plates. The exact artwork, visual review and register links are preserved in the [COL-035 plan](plans/COL-035-overview-r01.md). The focused Dandelion revision added the closed post-bloom head. Shade & Moonlight passed unchanged. No individual species, model or game work is accepted by this verdict.

## LW-07 · Dandelion, Daisy and Chamomile

The first focused flower batch follows the accepted Meadow & Cottage plate: [Dandelion](plans/BOT-009-species-study-r01.md), [Daisy](plans/BOT-010-species-study-r01.md) and [Chamomile](plans/BOT-017-species-study-r01.md). One shared plan decision; exact rendered art will be evaluated separately. Existing dandelion sugar remains game-only. No project or gameplay implementation is authorized.

**LW-07 closeout · December 20, 2026.** Serena accepted Dandelion, Daisy and Chamomile. The exact PNGs, hashes and result of visual review are recorded in their plans. The accepted comparison plates are unchanged; no other flower, meadow system, model or game work was approved.

## LW-08 · Buttercup, Lavender and Cosmos

[Buttercup](plans/BOT-011-species-study-r01.md), [Lavender](plans/BOT-016-species-study-r01.md), [Cosmos](plans/BOT-018-species-study-r01.md) complete the proposed individual studies for the Meadow & Cottage half of COL-035 once the exact artwork is accepted. One rendering decision for the batch; no artwork or game implementation is approved by this planning record.

**LW-08 closeout · December 20, 2026.** Buttercup, Lavender and Cosmos were accepted. All six focused Meadow & Cottage concept studies now have founder approval. The Shade & Moonlight individual studies and other production work are separate. Exact assets and reviews are recorded in the three plans.

## LW-09 · Forget-me-not, Violet and Bluebell

[Forget-me-not](plans/BOT-012-species-study-r01.md), [Violet](plans/BOT-013-species-study-r01.md), [Bluebell](plans/BOT-014-species-study-r01.md) begin the focused Shade & Moonlight studies under the approved COL-035 appearance reference. Plans and Studio guides are ready for one founder rendering decision; no artwork accepted or game behavior changed.

**LW-09 closeout · December 20, 2026.** The founder accepted Forget-me-not, Violet and Bluebell as concept art. The exact PNGs, manifest entries, linked plans and Studio thumbnails are registered. Nine of twelve focused flower studies are accepted; Foxglove, Snowdrop and Moonbell remain separate. No modeling or game changes.

## LW-10 · Foxglove, Snowdrop and Moonbell

[Foxglove](plans/BOT-015-species-study-r01.md), [Snowdrop](plans/BOT-019-species-study-r01.md) and [Moonbell](plans/BOT-020-species-study-r01.md) are the final three focused flower studies. Moonbell compares closed, open and the matched open shape without glow. Plans are proposed; rendering and art acceptance remain pending. No game changes.

**LW-10 closeout · December 20, 2026.** The founder accepted Foxglove, Snowdrop and Moonbell as concept art. The exact PNGs, manifest entries, linked plans and Studio thumbnails are registered. All twelve focused flower studies and both COL-035 comparison plates now have artistic approval. Meadow composition, technical assets and gameplay are separate.

## LW-11 · Meadow composition

[Meadow composition r01](plans/COL-035-meadow-composition-r01.md) reuses accepted flowers and ground cover in one layered scene. It holds the camera and walking route steady across four seasons and contrasts dandelion seed clocks with golden seedgrass. Plan proposed; no rendering, artistic acceptance or game changes.

**LW-11 closeout · December 20, 2026.** The founder accepted the exact corrected meadow composition as concept art. The register, plan, checksum and Studio thumbnail connect to the approved PNG. The existing flower and grass approvals are unchanged. No technical layout, models or game behavior were approved.

## LW-12 · Mushroom & fungi lineup

[COL-036 r01](plans/COL-036-overview-r01.md) compares all six required forms on one sheet. Reuses accepted woodland craft references and the existing written Cream Button design. Does not replace the Cream Button pilot, close individual studies, or start the fairy ring. Plan proposed; no artwork or game changes.

**LW-12 closeout · December 20, 2026.** The founder accepted the six-member mushroom and fungi lineup. The exact PNG, checksum, plan and Studio thumbnail are registered. The founder separately authorized rendering the six individual studies; final image acceptance remains separate. No fairy-ring, 3D or runtime work.

## LW-13 · Six focused mushroom studies

Founder authorized rendering of both batches after accepting the lineup. First: Red-capped Toadstool, Chanterelle-inspired Mushroom and Cream Button Mushroom. Second: Shelf Fungus, Tiny Clustered Mushroom and Mooncap. The original Cream Button Studio pilot and existing generation assets remain in place. Each exact final image must pass visual review and await founder artistic acceptance; no fairy-ring or technical changes.

### LW-13 closeout — focused mushroom studies

The founder accepted all six exact reviewed r01 sheets (BOT-021–026) as concept art on December 20, 2026. Momo and Selvedge both inspected the final PNGs. Cream Button and Shelf Fungus passed after localized corrections. The manifest records exact files and hashes. The earlier Cream Button editable pilot remains unchanged. This acceptance does not change the fairy-ring composition, game assets or runtime.

### LW-14 closeout — Mushroom Hollow

Founder accepted the exact BOT-037 composition after Momo and Selvedge checked the full render and a phone-width proof. The sheet reuses the accepted fungi and distinguishes ordinary visits from the quiet encounter without closing the route. No new species or runtime changes.

### LW-15 — Finish the plant queue

Prepare COL-037 Woodland Foliage and COL-038 Aquatic & Pond-Edge Plants first, then use the accepted lineups for the eight separately required focused studies. Preserve current artwork and keep stones, debris, forest floor and wildlife outside this batch. Present only reviewed art for the founder’s verdict. Soft textiles and doll skin are next after the plant batch.

### LW-15 closeout — final plant lineups

Founder approved exact COL-037 and COL-038 r01 concept images and authorized rendering the eight focused studies on December 20, 2026. Their artistic acceptance remains separate. No wildlife, stones, debris, forest-floor or game scope changed.

### LW-16 — final eight plant studies

Founder authorized the complete remaining plant batch for rendering on December 20, 2026 after accepting both lineups. BOT-027, 029, 030, 031, 033, 034, 035 and 036 are the only focused scopes. Ivy, Moss Cushion, reeds and base pads are covered in the lineups; do not invent further focused assignments. Final exact-output artistic verdict remains separate.

### LW-16 closeout — final eight focused plant studies

The founder accepted the eight exact r01 concept sheets BOT-027, 029, 030, 031, 033, 034, 035 and 036 on December 20, 2026. Momo and Selvedge inspected all final PNGs; the lily and submerged plant sheets passed after localized dry-bank and below-water corrections. This closes the required botanical concept-art queue. The existing trees-and-ground-cover reference, natural materials and wildlife are unchanged. No game assets or runtime changed.

### LW-17 closeout — Soft Textiles and Doll Skin

Founder approved the four reviewed appearance pages for COL-008 and MAT-015 on December 20, 2026. CF-06A and CH-10 were opened and checked; the earlier flat-repeat draft informed composition, not final skin colors. Local revisions corrected emissive diagrams, fine nap and tone consistency, knit-to-felt joins and face details. Existing editable Studio drafts and production texture/runtime are unchanged.

### LW-18 closeout — Playable Character Expressions

The founder accepted the corrected CH-10 expression sheet on December 20, 2026. The independent visual review confirmed the same worried expression across three sample tones and that Content and Sleepy read differently. Approved as an appearance reference only. Existing Studio drafts, the CH-10 turnaround, MAT-015 and the game are unchanged.

### LW-19 closeout — The Hearth Between Two Stars, r02

Founder accepted both exact r02 pages on December 20, 2026, as provisional concept art. The earlier r01 artwork remains on hold and was not added to the register. The r02 brief (D-062) governed the geometry; the temporary game layout was not used. CF-03, LM-04 and the r01 exterior informed appearance only.

- **Agent review:** `appearance reference`. Momo and Selvedge opened both exact PNGs at full and reduced scale. The revision separates established visual identity from the new 7.0 m interior target, rear-third loft, low inglenook and companion nook beneath the round front window. Fit, clearances, articulation and game implementation are not approved or changed.
- Page 1: `concept-art/places/ARC-001-blueprint-r02.png` · 1800 × 1440 · 828190 bytes · SHA-256 `3ae274c28f2680d64c7f363f683a0c74c2e910fb14045f2500ec43337e6204a9`.
- Page 2: `concept-art/places/ARC-001-blueprint-r02-page-2.png` · 1800 × 1440 · 843278 bytes · SHA-256 `013451ff61c96423e41819cdef9405751641c194ebc9e2bbab0c2299ef007b55`.

The approved plan and its guide, editable Studio drafts, and the existing game/greybox remain unchanged.

### LW-20 closeout — Cottage exterior r01

Founder accepted all three exact pages on December 20, 2026. The approved r02 blueprint governed the shell; the temporary game cottage and greybox were excluded.

Momo and Selvedge inspected each final PNG at full and reduced scale. The arrival view was corrected to show the right-hinged door opening inward before final review. Approval is for concept art only, not fit, articulation, placement or game implementation.

- Page 1: `concept-art/places/ARC-001-exterior-r01.png` · 1800 × 1420 · 1130412 bytes · SHA-256 `98a57c394c7d041bc549cc5f5eeeed834594baec929e3e06c53dc3f774e7fe36`.
- Page 2: `concept-art/places/ARC-001-exterior-r01-page-2.png` · 1800 × 1420 · 1731406 bytes · SHA-256 `c0507b29829ba8b194c71bc9077cd96699235eabb7dd8cc20239955a96ca5525`.
- Page 3: `concept-art/places/ARC-001-exterior-r01-page-3.png` · 1800 × 1420 · 1594508 bytes · SHA-256 `98a4fdd432021481970091a36a0cb38145062725dfc25ef560eb62e8fc536394`.

### LW-21 closeout — Cottage interior r01

Founder accepted both exact pages on December 20, 2026. The approved r02 blueprint governed the shell; the temporary game cottage and greybox were excluded.

Momo and Selvedge inspected each final PNG at full and reduced scale. Corrected hearth lintel and window-type consistency in the appearance studies. Exact opening positions remain governed by the r02 drawings, not the perspective art. Approval is for concept art only, not fit, articulation, placement or game implementation.

- Page 1: `concept-art/places/ARC-001-interior-r01.png` · 1900 × 1500 · 952522 bytes · SHA-256 `fbfcaeecf41180afe057a44f44ff7cbda412963493e3abc7c460335752ffc5b4`.
- Page 2: `concept-art/places/ARC-001-interior-r01-page-2.png` · 1900 × 1500 · 1231518 bytes · SHA-256 `65de6859f5833e749f0635cb8c938526197f2fd8582687854e258895aa184b73`.

### Supersession cleanup · December 21, 2026

At Serena's request, relayed by Momo, Claude Code audited the register, Studio library, plan histories and manifests for accepted replacements still competing with earlier art, and applied the accepted-replacement rule above, following CH-18 (`97c7264`). T01, CH-10 and CH-17 now name only their accepted r01 sheets for the overlapping assignment. Their plans carry a dated supersession line and their register rows a note. CH-10's original plate stays authoritative for the eight skin tones and optional customizations. CH-17's and CH-18's original plates stay authoritative for their tool studies. No image, manifest entry, game file or runtime asset changed.

Checked and left as they are: T02's original r01, CH-09's original image and the earlier LM-01 layout were already history only. The CH-04 expressions r01 plan and ARC-001 blueprint r01 plan are superseded and have no registered art. The r01 blueprint artwork stays on hold, unregistered (LW-19). Flagged rather than decided: ARC-012's accepted stair replaces the upper steps drawn on the accepted ARC-001 interior, and COL-014 §3 replaces blueprint r02's bed bays. Both are recorded in their plans, and the older sheets stay on file as distinct sheets. COL-031 says it supersedes the never-approved COL-013 draft "for the cottage", but COL-013 still covers ARC-007–010, so that plan's status is left for its owner. The three T01 Studio pilot projects still use crops of the earlier plate as test history.
