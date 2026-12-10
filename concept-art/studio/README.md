# Where Stars Hatch — Concept Art Studio

Status: founder-approved plan, December 10, 2026. M1 (working modular compositor) implemented and tested locally; see [M1 implementation](#m1-implementation). The founder's December 10 clarification and the work started under it are recorded in [Template system](#template-system-in-progress). M2–M4 not started. Nothing is deployed or hosted. The founder approved the full proposal and clarified that this is exclusively a separate internal creative application, with no player-facing features or game runtime integration. See [D-023](../../design/decisions.md#d-023--internal-concept-art-studio).

## Scope and authority

Keep the Studio in this repository under `concept-art/studio/`, independently built and eventually privately hosted on Cloudflare at a separate address from the game. Do not change game code, its deployment workflow or its access gate. Browser-first, local-first, touch-friendly on iPad and iPhone; eventual installable PWA with offline editing of cached/locally imported assets. No new repository, spending, paid generation, credential handling, automated image-generation integration, or deployment is authorized by this planning record. Actual hosting setup and private access must be verified before deployment; browser storage is a draft cache, not sole durable custody.

The [Concept Engine](../engine/README.md) remains authoritative for plans, approved identity, category coverage and approval gates; [visual specification](../../design/visual-spec.md) governs art direction; [Asset Foundry](../../asset-foundry/README.md) owns technical 3D construction, negative-space/articulation and runtime validation. Reuse existing [inventory](../README.md), plan JSON and artwork paths. No duplicate canonical library. Keep original flattened master artwork unchanged; cropped derivatives record original path, source revision, crop bounds and checksum when available.

## Approved references and pilot

- Founder explicitly approved the Trees & Ground Cover master (`concept-art/environment/trees-and-ground-cover.png`) and T01 Cloudblossom individual plate (`concept-art/environment/T01-cloudblossom-tree.png`), supplied again in the approval conversation. Use these for artistic theme and T01 template/pilot. Confirm exact byte identity of attachments separately if needed.
- T02 Lantern Willow individual sheet (`concept-art/environment/T02-species-turnaround-r01.png`) is layout-reference-only; the founder explicitly has not accepted its artwork. Its existing plan approval remains intact, separate from output acceptance. Do not promote it to accepted art, regenerate it as part of this pilot or reopen accepted T01 art.
- Use existing registered resident, companion and other sheets to derive later template layouts, inspecting actual images for each applicable category and checking individual approval scope. Candidate examples: CH-01–03 resident sheets, CH-28–31 bunny/bear growth sheets (D-017), CH-08 expressions, CH-09 genetics. Layout reference does not imply artistic acceptance of every sheet.
- T01 template must support five matched views, four seasons, bare branching front/side and root plan, cluster build, materials, cozy overlay off/on, winter festive off/on, light/socket detail and scale/Wander/Look Closer/Little Universe. Preserve the source sheet's established parchment, serif headings, botanical flourishes and proportions. Use the current written plan for exact values; mark provisional measurements as provisional. A draft may use cropped art from the approved plate; do not claim these crops are clean isolated originals or accurate geometry.

## Modules

1. Asset Library: asset IDs, references, artwork, plans, palettes, approvals, version history and Foundry links.
2. Concept Planner: display/import existing approved Markdown/JSON plans, required panel coverage and copyable generation briefs; preserve save-before-approval and generation-only fast paths.
3. Sheet Composer: independently replaceable panel artwork, background, border, typography, palettes, technical guides and annotations; live preview, positioning, visibility, revision-safe replacement.
4. Art Direction: shared visual tokens, licensed/bundled typography, material references, templates and approved identity references.
5. Revision/approval: immutable prior components, separate plan/output/technical statuses, pinned component revisions in exported sheets, explicit founder acceptance; no auto-approval.
6. Production Handoff: complete sheet, isolated images where available, technical/reference views with source and validation status, materials, structured manifest and provenance for Asset Foundry.

Use coordinated unlabeled illustration sets where useful, split into individual panels, and generate individual details only as needed. Shared geometry verification belongs to the actual 3D assignment; artistic views are not measured orthographics. Keep master artwork and production documentation distinct. Manual import from existing image-generation chats and existing agent GitHub workflow are sufficient initially.

## Architecture

Use a small dependency-light HTML/CSS/JavaScript or TypeScript app, SVG as the single composition model, Canvas for raster export, versioned JSON templates and project records, IndexedDB for local drafts, Node-based validation/export helpers as needed. Prefer the simplest implementation first. Keep app, composer, templates, themes, schemas, export and tests logically separate as they grow; no need to create empty directories. Avoid duplicate renderer implementations, external font dependencies and game-bundle coupling. Use portable import/export packages to move work between devices and agents; do not assume browser-to-GitHub automatic writing or cross-device sync. Approved source masters, component records and revisions are committed by the assigned agent under existing repository governance. No new credentials required for the first local prototype.

## Milestones and acceptance

**M1 — working modular compositor (next assignment).** Build one standalone browser page, one T01 species template, SVG composition with independent named slots and layers, editable text and exact swatches from supplied structured values, image file import with fit/crop and shared baselines, preview, save/reopen a portable editable project, PNG export and SVG source export. Use existing T01 art or clearly marked test fixtures without regenerating accepted designs. Start with a representative set of panels, then complete the template coverage before declaring the full pilot passed. Verify that changing one panel or label leaves other panel placements and sources identical; save/reload roundtrip; no text clipping, missing assets or palette drift; export is readable at intended size and does not inflate raster detail claims. Test locally and record browser/export limits. No hosted link required to test the renderer.

**M2 — usable Studio.** Touch-friendly asset selection, slot controls, revisions/locks, project autosave and recovery, complete T01 plate and actual iPad founder usability test. Add app manifest, icons and service worker when appropriate. Qualify offline reopening and export on iOS Safari; storage can be evicted, so provide project backups. Separately authorize and verify private Cloudflare deployment before sharing a real URL; the game stays untouched.

**M3 — integration.** Import existing Concept Engine briefs, validate coverage, link approved sources and produce versioned PNG/SVG, PDF where supported, original component files and JSON handoff packages. Test through one authorized Foundry assignment. Exact measurements and technical views distinguish provisional design intent from verified geometry.

**M4 — expansion.** Resident, companion growth/expression, architecture, furniture, props, vegetation, materials, decor, atmosphere and other category templates per coverage.json, using existing registered sheets as layout evidence. Add search, batch exports and reusable libraries only as production needs justify. Preserve approved work and measure repeat corrections, generation attempts, elapsed time and interruptions using actual comparable assignments.

## Immediate handoff

Assigned capable agent (Claude Code or Codex) reads AGENTS.md, governance/branches.md, this README, engine/README.md, coverage.json, design/visual-spec.md and T01 plan/art. Check current writers and main before edits. Implement M1 as a bounded prototype under this directory; use existing runtime and avoid new services or paid tools. Run applicable tests and verify remote main, report remaining limitations. Do not build all modules at once. No implementation or deployment claim until verified.

## M1 implementation

Built December 10, 2026 by Claude Code. Plain HTML, CSS and JavaScript modules with no build step and no dependencies. Nothing in `game/` was touched, and the game's deploy workflow does not watch this folder.

**Run it.** From the repository root, `node concept-art/studio/serve.mjs`, then open `http://localhost:4173/concept-art/studio/`. The server is read-only, local-only (127.0.0.1) and serves the repository root, so the Studio loads registered artwork by its repository path. Tests: `node --test concept-art/studio/test/*.test.mjs`. Validator: `node concept-art/studio/validate.mjs [project.json]`.

**Files.**

| Path | Role |
| --- | --- |
| `index.html`, `src/app.js` | The page: preview, slot list, slot editor, layers, sources, checks, save/open, export |
| `src/compose.js` | The single SVG renderer, shared by preview, exports and tests |
| `src/model.js` | Validation, revision-safe slot edits with history, serialization, raster report, export provenance |
| `src/fonts.js`, `fonts/` | Bundled EB Garamond and Cormorant Garamond (SIL OFL 1.1, from Fontsource 5.3.1; licences beside the files) |
| `templates/tree-species-v1.json` | Tree species template: canvas, layers, baselines, theme tokens, decor, 102 named slots, coverage map |
| `projects/T01-cloudblossom-pilot.json` | The T01 pilot project |
| `serve.mjs`, `validate.mjs` | Local server and command-line validator |
| `test/` | Node tests and a Chromium end-to-end test; `fixtures/test-fixture-panel.png` is a synthetic image labelled TEST FIXTURE |

**Model.** A template defines named slots (image, text, swatch) on layers, with boxes and shared baselines. A project assigns each slot its content: an image slot names a source, a crop on that source, fit (contain or cover), an optional ground line that lands on the slot's baseline, zoom, offset and edge feather. Text slots hold editable text; swatch slots hold a name, an exact hex value and where the value came from. Every edit raises that slot's revision and keeps the previous assignment in the project's history. Each slot renders into its own SVG group, so changing one slot cannot move another. Sources record path or embedded data, SHA-256, size, revision and status; the page verifies every source's checksum on load.

**Pilot.** The T01 pilot covers every panel the plan above requires:

- five views and four seasons
- bare front, side and root plan
- nine cluster-build pieces and seven material swatches
- cozy and festive off/on, plus the light and socket details
- scale, Wander, Look Closer and Little Universe

The 32 image panels are crops of the founder-approved plate (`concept-art/environment/T01-cloudblossom-tree.png`, SHA-256 `796f7dd2…c375`, committed in `2592927`), placed at their original positions at one source pixel per output pixel. Every caption and heading is live text. The swatch hex values are the T01 plan r01 section 4 values, marked on the sheet as proposed. The crops come from a flattened sheet: they are not clean isolated originals or measured geometry, and their edges are feathered 8 px to blend into the parchment. T02 Lantern Willow was consulted as a layout reference only and confirmed the same four-band structure; none of its pixels are used.

**Acceptance evidence** (headless Chromium via Playwright, Linux, 1536 × 1024 viewport):

- 12 Node tests pass. Template valid, full coverage declared, project complete, source checksum matches the manifest, rendering deterministic. Changing one crop, one label, hiding one slot or replacing one panel with an imported image changes only that slot's markup. Save and reopen render identically. Swatches render exactly their structured values, each found in the T01 plan. Grounded panels land on their shared baselines. Validation catches broken projects.
- 8 browser checks pass. Fonts load, the source is verified, no slot has missing art, and no text falls outside its box. Importing the fixture into one panel, editing its crop, fit and label, then saving with embedded images and reopening gives an identical sheet. The SVG export is self-contained, with embedded fonts and images, provenance metadata and no editor overlays. The 1× PNG is 1536 × 1024; inside the panels it differs from the approved plate by a mean of 0.78/255, and every swatch pixel equals its hex value exactly. The 2× PNG is 3072 × 2048, and the page flags every panel as enlarged beyond its source pixels. No page errors.
- Sizes and timing: SVG export 3.8 MB (the plate is embedded once); PNG 1× 2.7 MB in about 0.3 s; PNG 2× 8.3 MB.

**Limits and open items.**

- Tested only in desktop Chromium. iPad and iPhone Safari, including SVG masks and filters in canvas export, are untested (M2).
- At phone width the page works, but the sheet is small and has no pinch zoom.
- No autosave, IndexedDB draft cache, slot locks or PWA (M2). Save a project file to keep work.
- Template r1 follows T01's panel counts: nine cluster pieces and seven materials. Another species with different counts needs a template revision or slot variants.
- Decor (frame, rules, dimension lines) can be hidden only by layer. Text is not wrapped automatically: line breaks are explicit, and the page flags any overflow.
- The bundled fonts are Latin subsets. The "≈" in the scale labels falls back to a system font.
- Saved projects embed images by default (about 3.7 MB for the pilot). Turn this off to reference repository paths only.
- The edit history grows with every edit and is not pruned.

## Template system (in progress)

**Founder clarification, December 10, 2026.** Existing concept sheets, T01 and T02 included, are visual references and starting points only. Their layouts, typography, measurements and technical illustrations may contain errors. The Studio establishes its own refined, standardized templates, informed by the strongest qualities of those sheets and the visual specification. Artistic identities and recorded approvals stay as they are. The founder gave advance approval to refine or restructure any architectural, technical, organizational or visual-template decision where a better approach is demonstrable, provided the core vision holds: separate, browser-based, local-first, mobile-friendly, eventually a PWA on private Cloudflare hosting. Material improvements are documented here. Templates are native, blank and reusable, rendered as SVG from editable layout components, with empty artwork placeholders, adjustable panels, optional sections, extra pages and category-specific requirements, all in one shared Celestial Folkcraft design system. Placeholder art tests the compositor before real illustrations go in. The illustrative blank template the founder attached is a reference, not an approved or mandatory layout.

**Refinements made under that approval, with reasons.**

- Templates are now described as layouts, compiled to geometry, rather than hand-placed coordinates. The M1 template had 102 absolute boxes shaped around T01's counts, so a species with six materials instead of seven needed a new template. A layout is a set of pages, rows, sections and panels. The compiler (`src/layout.js`) computes every box, so hiding a section, changing a panel count or reweighting a row reflows the page with no overlaps.
- One design system for every template: `design-system/tokens.json` holds page geometry, colours, type styles, radii and ornament sizes. The colours come from the canonical palette and the T01 plate's parchment and inks. Changing it is a new tokens revision, and each layout names the revision it was drawn for.
- No text smaller than 11 pt. T01's smallest labels were 9.5 pt and hard to read at sheet size, so the validator now rejects any style below the minimum.
- Two pages per sheet set instead of one crowded page. Page one carries identity, views and seasons. Page two carries construction, scale, modules, materials and notes. Later pages can be marked optional and switched off. The header and status footer repeat on every page from a single editable source.
- Ornaments are vector, drawn by code: corner sprigs with leaves and five-petal blossoms, and an ornamental rule with a centre diamond. They stay sharp at any export size and cost nothing to restyle.
- Empty slots are first-class. An unfilled panel draws a quiet dashed placeholder naming what belongs there, with its ground line. Diagram panels carry a faint construction grid and the note "Illustrative construction — not measured", so artistic views are never mistaken for measured orthographics.
- Coverage maps to `concept-art/engine/coverage.json` categories. Each section declares which of its panels are required, and the model reports how much required coverage holds real artwork, counting placeholders separately.
- Changing a layout never loses work. Assignments for slots a layout change removes are parked and come back when the slot returns.
- The 1536 × 1024 page stays, matching the 3:2 sheets the image generator delivers. The M1 `tree-species` template stays in the catalog as pilot evidence, not as the standard.

**Built so far (not yet wired into the page).**

| Path | What it is |
| --- | --- |
| `design-system/tokens.json` | Shared design tokens, revision 1 |
| `src/layout.js` | Layout compiler: pages, rows, sections, panels, sidebar, header, footer, ornaments, placeholders, layout controls |
| `src/catalog.js` | Every template this build can open, and how to compile a layout with a project's options |
| `src/placeholders.js` | Programmatic placeholder art (tree, tuft, figure, object, diagram, detail), marked PLACEHOLDER, with known ground lines |
| `src/compose.js`, `src/model.js` | Renderer and model extended: pages, shared header text, vector ornaments, placeholder panels and swatches, optional empty slots, minimum type size, coverage status, slot parking |
| `templates/*.layout.json` | Four blank layouts: environment tree, ground cover, resident or companion, prop or object |
| `previews/*.png`, `tools/preview-blank.mjs` | Blank renders of every page of the four layouts, and the script that makes them |

**Verified.** All five catalog templates compile and validate, with no overlapping panels and no style under 11 pt. The M1 tests still pass, and the M1 pilot still validates and renders as before. The blank previews were rendered in headless Chromium and reviewed by eye.

**Not done yet.** The page still opens only the M1 template. Next steps, in order:

1. Wire the catalog into `app.js`: a new blank sheet, page tabs and per-page export, controls for sections, counts and rows, and placeholder fill and clear.
2. Add Node and browser tests for layout invariants and placeholder composition.
3. Rebuild T01 on the new tree template from the approved plate crops, never enlarging a crop past its source pixels.
4. Record D-024 in `design/decisions.md`.
