# ARC-001 — The Hearth Between Two Stars | Exterior r01

- Status: `approved` (2026-12-20). Render and final artistic acceptance are separate from any game implementation or fit approval.
- Assignment: `ARC-001-exterior`, required focused architecture sheet; subject ARC-001. Studio family `architecture-documentation@1`.
- Intended output: one three-page studio concept (shell, construction, seasonal and decorative states); reviewed PNG pages after visual QA.
- Previous revision: none for exterior. [Approved blueprint r02](ARC-001-blueprint-r02.md) is the upstream layout, not a previous exterior sheet.
- Structured brief: [ARC-001-exterior-r01.json](ARC-001-exterior-r01.json).
- Panel guide: [ARC-001-exterior-r01.guide.json](ARC-001-exterior-r01.guide.json).
- Source revision: `22ae3db62841c672c114f8c5952a95fff24113a3`. [Cottage specification §9](../../../design/cottage-spec.md#9-mandatory-concept-production-sequence); D-050 and D-062. The temporary game cottage and greybox are excluded as art/geometry sources.

## Part 1 — Production specification

### 1. Identity and sources

One broad round r02 cottage. 7.0 m inside and 7.5 m outside are provisional blueprint geometry, not a planet-size or game placement decision. Bell-flared rose shingle roof; cream felt-like walls, low mauve fieldstone plinth, two low steps, little porch, lavender arched right-hinged inward door with two gold stars, one subtly larger. Round right window opens onto the companion nook; small arched shuttered front-left window. Keep rear kitchen and washroom openings, left stained glass and two rear dormers fixed to r02. Chimney reads right of apex from front and left from rear. Keep all overlays and fittings separate. Never copy or rescale the temporary game cottage.

The approved r02 pages were inspected in the Lantern Workshop review. Keep the geometry from its drawings, and the handworked character from its artwork, CF-03 and LM-04. Reference sample palette, not production base colors: cream wall #F9D9B3, rose shingles #C96872, stone #A07D77, honey wood #ECA140, lavender #A99BC9 and muted brass #C98D36. Matte felt, cut shingle edges and visible lap courses; glows stay local and quiet.

### 2. Exact Studio arrangement

The optional furniture overlay is hidden; it is owned by the r02 blueprint and later interior work. All views depict the same shell. Supply actual diagrams from the r02 drawings; do not generate measurements or baked captions.

- **Front** (supplied; `elevations.elevations.front`): Supply orthographic wall and roof silhouette traced from the r02 drawing only. Mark paired-star emblem, arched door, porch steps, shuttered left and round right windows.
- **Left and right** (supplied; `elevations.elevations.side`): Put both orthographic sides in one paired panel, same scale and datum. On the left show stained glass; on the right keep the high washroom opening toward the rear. No mirrored duplication.
- **Rear** (supplied; `elevations.elevations.rear`): Rear orthographic on same datum: both dormers stay behind the ridge, chimney left of apex as viewed from rear, one kitchen opening and one small high washroom opening in their r02 positions.
- **Neutral three-quarter** (generate; `elevations.elevations.three-quarter`): Eye-height front-right iconic exterior, broad cream round house on a low stone plinth. Rose bell-flared eaves, lavender paired-star panel, round right window, workmanlike small step and porch, light hand-stitched accents. Neutral daylight. Base fittings only; no yard, planting carpet, or added windows.
- **Roof and entry footprint** (supplied; `elevations.plan.floor-plan`): Reuse r02 roof and floor/entry drawings, trimmed to show exterior wall, door approach, eave outline, rear dormers and opening directions. Include clear path and Starpost attachment target without sizing the placement for the planet.
- **Eave and threshold section** (supplied; `elevations.section.section`): Use the corresponding r02 cut only; identify sill, porch threshold, wall-top/eave join, and drained overhang. No furniture or newly invented dimensions.
- **Shell separation** (generate; `elevations.section.cutaway`): Partial exterior assembly peel-back, roof with shingles lifts off exposed roof frame and front arc wall separates from floor; show exterior joins, do not show furniture or redesign the interior.
- **Wander distance** (generate; `elevations.scale.with-resident`): Same exterior at nearby Wander distance, one small 1.7 m doll for approximate read, path clear. Match focal door/window, not the placeholder's footprint.
- **Little Universe silhouette** (supplied; `elevations.scale.comparison`): Downsample the same approved-view candidate to a tiny silhouette beside a simplified 1.7 m doll cue. Compare recognition only; no forced changes to the planet radius or game size.
- **Exterior parts** (generate; `construction.exploded.exploded`): Assemble familiar exploded layers: fieldstone plinth and porch, cream shell, trim, separated front arc, roof ribs and rose shingles, chimney, and detachable door, shutters, window boxes, vine trellis, lantern and Starpost mounting pieces. No new build dimensions.
- **Plinth and steps** (generate; `construction.joins.join-1`): Stone plinth, two low step risers, clear small porch and honey-wood threshold.
- **Bell eave** (generate; `construction.joins.join-2`): Roof plate, gentle bell flare and overlapping textile shingles shown as separately readable parts.
- **Chimney flashing** (generate; `construction.joins.join-3`): Muted brass flashing and stone stack pass the rose shingles; slate-like cap and separate subtle smoke source.
- **Door and emblem** (generate; `construction.modules.module-1`): Close arched lavender plank door in stone surround, two hand-cut gold stars at the upper center, one slightly larger, small brass handle, right hinge.
- **Companion window** (generate; `construction.modules.module-2`): Round four-pane oak frame with curtain layer and quiet window-box mount; deep enough reveal for warm backlighting. A silhouette goes in the nighttime state only.
- **Shutters and dormers** (generate; `construction.modules.module-3`): Small arched shuttered window and one of two matching small rear dormer modules; no ornamental new opening.
- **Entry fittings** (generate; `construction.modules.module-4`): Detached hanging lantern, mat, Starpost flag and door, and one planted pot; scale against porch threshold and preserve the clear approach.
- **Door and approach** (supplied; `construction.openings.door-swing`): Reuse r02 right-hand inward swing and outward-facing elevation; keep exterior step approach uncluttered and mailbox flag/door clearance illustrated separately.
- **Openings schedule** (supplied; `construction.openings.openings`): Reuse r02 sill/head and opening identities; annotate the front round window as the companion nook and two dormers as rear. Do not infer fit.
- **Attachment map** (supplied; `construction.attachment.attachment`): Call out separate chimney, roof, front arc, porch, pots, vine trellis, window boxes, lantern, shutters and Starpost on the same r02 exterior drawing.
- **Moving and removable** (supplied; `construction.attachment.moving`): Call out inward door/shutters, curtains, mailbox flag and door, chimney smoke and roof/wall cutaway. Retain reduced-motion alternative.
- **Spring · small climbing blooms** (generate; `states.seasons.season-1`): Locked front-right camera and base shell. Spring · small climbing blooms. Show one seasonal layer only. Keep shingles rose under different light, preserve all windows and step access.
- **Summer · full leaves** (generate; `states.seasons.season-2`): Locked front-right camera and base shell. Summer · full leaves. Show one seasonal layer only. Keep shingles rose under different light, preserve all windows and step access.
- **Autumn · warm foliage** (generate; `states.seasons.season-3`): Locked front-right camera and base shell. Autumn · warm foliage. Show one seasonal layer only. Keep shingles rose under different light, preserve all windows and step access.
- **Winter · snow on ledges** (generate; `states.seasons.season-4`): Locked front-right camera and base shell. Winter · snow on ledges. Show one seasonal layer only. Keep shingles rose under different light, preserve all windows and step access.
- **Neutral daylight · core fittings** (generate; `states.states.state-1`): Same locked view and same shell. Neutral daylight · core fittings. Unobscured steps, no extra clutter.
- **Twilight · Cottage Window** (generate; `states.states.state-2`): Same locked view and same shell. Twilight · Cottage Window. Warm contained light and a barely visible companion silhouette in the round right window. No bloom spill.
- **Arrival · open door** (generate; `states.states.state-3`): Same locked view and same shell. Arrival · open door. Right-hinged leaf swings inward; small porch light and clear threshold.
- **Cozy layer** (generate; `states.settings.setting-1`): Same view, same core season. One extra textile welcome mat and restrained potted greenery; preserve access. Independent decoration layer, never a new façade.
- **Festive layer** (generate; `states.settings.setting-2`): Same view, same core season. Small removable garland or two paper stars; nothing covers the door or windows. Independent decoration layer, never a new façade.

### 3. Review gate

- Main shell: opening count, placement, door hand and roof flare match r02 from every angle; keep the companion's round window distinct from the reading nook's round stained glass. The two dormers do not appear as front-facing openings.
- Layers: no seasonal or cozy/festive overlay changes geometry, masks the paired-star door, interferes with stairs, blocks the mailbox, or covers the round window. Clear steps at every state; quiet/static lights and smoke alternatives exist.
- Silhouette: compare Wander and Little Universe legibility using art only. Do not claim fit, collision or production size. Artwork must not fix apparent exterior globe scale or silently change the planet or room size.
- Render only after authorization; compare each image to the approved artwork, inspect actual full and reduced pixels, make limited focused repairs, and send only the exact reviewed versions for separate artistic acceptance.

## Open items

- Non-blocking: in-game landmark scale and the fit of detachable components are separate future tests.
- Non-blocking: window glow, scenery and time-of-day comparisons beyond the Cottage Window cue remain in ARC-001-atmosphere.

## Proposed creative choices

Two modest gold stars, one larger, read at Wander distance. Use the neutral shell as the visual master, then re-light the same camera for seasonal and welcome states. Keep the tiny shapes faithful to the approved r02 silhouette rather than scaling it down to fit the current game.

## Image-generation brief

Use r02 and approved visual references for a handcrafted miniature exterior. Compose the neutral master first: low broad cream felt wall, distinct rose bell eave, fieldstone base, reflective warmth in the round right window, lavender star door and human-sized welcome. Use close-up and exploded plates for construction details. Generate the matched seasons and optional decor only after the shell passes the initial visual review. Embedded typography is prohibited; use Studio captions.

## Handoff

The brief, Studio panel guide and register link are prepared together. The next authorized step is rendering the cottage exterior for review. No game model or live placement change.

## Acceptance record

The founder authorized rendering from the brief at `674f2381d8eaa87aa6b2e603253ee3ad882edfc3` and accepted all three reviewed pages on December 20, 2026. See [LW-20](../LANTERN-WORKSHOP.md#lw-20-closeout--cottage-exterior-r01) for the exact files and checksums. The next concept is the empty interior; no game implementation was approved.
