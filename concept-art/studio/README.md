# Where Stars Hatch — Concept Art Studio

Status: founder-approved plan, December 10, 2026. M1 complete. The standardized template system (D-024), the workspace (M2a) and the mobile workspace (M2b) are implemented. The Studio is hosted privately on Cloudflare behind Access (D-025), and the founder confirmed successful iPad and iPhone functional testing on December 10, 2026; see [M2b: mobile workspace and private hosting](#m2b-mobile-workspace-and-private-hosting). M3 production integration and handoff (D-028) is accepted: the founder confirmed a successful functional test on iPad and iPhone on December 10, 2026; see [M3: production integration and handoff](#m3-production-integration-and-handoff). M4 production expansion (D-035) is accepted: the founder confirmed iPhone and iPad testing went well on December 10, 2026. M5, the optional Sunburst image provider (D-036), is built and deployed and waits for the founder's first paid generation as its acceptance test; see [M5](#m5-optional-sunburst-provider). G5, artwork names and reference selection (D-038), is implemented and deployed and waits for the founder's device check; see [G5](#g5-artwork-names-and-reference-selection). The founder approved the full proposal and clarified that this is exclusively a separate internal creative application, with no player-facing features or game runtime integration. See [D-023](../../design/decisions.md#d-023--internal-concept-art-studio) and [D-024](../../design/decisions.md#d-024--concept-art-studio-standardized-templates-and-workspace-architecture).

## Scope and authority

Keep the Studio in this repository under `concept-art/studio/`, independently built and eventually privately hosted on Cloudflare at a separate address from the game. Do not change game code, its deployment workflow or its access gate. Browser-first, local-first, touch-friendly on iPad and iPhone; eventual installable PWA with offline editing of cached/locally imported assets. No new repository, spending, paid generation, credential handling, automated image-generation integration, or deployment is authorized by this planning record. M5 (D-036) later authorized one optional paid provider, Sunburst, within a $2.00 Studio budget; see [M5](#m5-optional-sunburst-provider). Actual hosting setup and private access must be verified before deployment; browser storage is a draft cache, not sole durable custody.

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

**Roadmap status, December 10, 2026.** The founder reaffirmed that the Studio is a comprehensive production workspace, with templates as one supporting part. The original milestone text above stands as approved; this is where each part has reached.

| Milestone | Status |
| --- | --- |
| M1 compositor | Complete and tested |
| Template system | Eighteen families covering every coverage category and all 222 register sheet assignments (M4b) |
| M2a workspace core | Complete and tested locally: projects, autosave drafts, named revisions, locks, asset library, plan viewer, page tabs, layout controls, placeholder testing, installable offline shell |
| M2b usable Studio | Built and privately hosted: artwork-first layout, drag and pinch editing, crop editor, undo and redo, whole-device backup and restore, iOS share-sheet export. Founder-confirmed functional pass on both iPhone and iPad (December 10, 2026); accepted for reported test scope |
| M3 integration | Built and deployed (D-028): register identity, plan inheritance, panel review, readiness review, per-panel and group briefs, vector PDF, native panel export and the production package with a pending Asset Foundry record. End-to-end pilot run on T01 reference crops. Founder-confirmed functional pass on iPad and iPhone (December 10, 2026); accepted for reported test scope |
| M4 expansion | Built and deployed (D-035): Assets workspace, eighteen template families with destination-aware handoff, artwork library and batch work, five workflow pilots with a synthetic baseline. Founder-confirmed functional pass on iPhone and iPad (December 10, 2026); accepted for reported test scope. See [M4](#m4-production-expansion) |
| M5 Sunburst | Built and deployed (D-036): a generation package for every sheet, import of artwork made elsewhere, and the optional Sunburst provider with a $2.00 Studio budget ledger. Tested with mocked API responses only; the first paid generation is the founder's acceptance test. See [M5](#m5-optional-sunburst-provider) |

| Module | Where it stands |
| --- | --- |
| 1. Asset Library | Registered artwork with provenance, recorded status, register citations, usage and duplicate checks; favourites, tags, collections and derived crops on this device (M4c); stable identities from the Master Asset Register (verbatim, checksummed copy); the Assets workspace browses identities, sheets, collections, coverage and production state (M4a) |
| 2. Concept Planner | Read-only plans with status, register assignment, coverage and copyable briefs; a new sheet from a plan inherits identity, status, palette, written specs and proposed requirements; briefs per panel or group; a generation package per sheet, panel or section with inspectable context and chosen references (M5) |
| 3. Sheet Composer | Full: slots, layers, pages, layout controls, imports, library art, placeholders, exports |
| 4. Art Direction | Shared design tokens, bundled fonts, vector ornaments, eighteen template families, layout presets and shared palettes |
| 5. Revisions and approval | Per-slot history and restore, named revisions, slot locks, and a dated founder review per panel (draft, approved, needs changes) that reopens when the art changes; no approval is ever automatic. When she approves a finished sheet elsewhere, `tools/record-approval.mjs` lists the exact pictures she approved in `approvals.json`, and those panels count as approved (D-110) |
| 6. Production Handoff | Readiness review, asset spec JSON, production package ZIP with checksummed manifest and a pending Asset Foundry record, vector PDF |

## Immediate handoff

Next writer: M4 is accepted. M5 is built and deployed and waits for the founder's first paid Sunburst generation; see the [continuation record](#continuation-record). Never send a paid request yourself. Do not repeat accepted device tests. Read AGENTS.md, governance/branches.md and this README first. Run focused tests for what you change, as AGENTS.md's proportionate-testing direction asks; save the full suites for a deployment-ready checkpoint. Deployment, spending and game integration stay out of scope until the founder authorizes them separately.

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

## Template system

**Founder clarification, December 10, 2026.** Existing concept sheets, T01 and T02 included, are visual references and starting points only. Their layouts, typography, measurements and technical illustrations may contain errors. The Studio establishes its own refined, standardized templates, informed by the strongest qualities of those sheets and the visual specification. Artistic identities and recorded approvals stay as they are. The founder gave advance approval to refine or restructure any architectural, technical, organizational or visual-template decision where a better approach is demonstrable, provided the core vision holds: separate, browser-based, local-first, mobile-friendly, eventually a PWA on private Cloudflare hosting. The founder later approved retaining the improvements below and reaffirmed the workspace direction (D-024).

**Improvements, with reasons.**

- Templates are layouts compiled to geometry, not hand-placed coordinates. The M1 template had 102 absolute boxes shaped around T01's counts. A layout is a set of pages, rows, sections and panels, and the compiler (`src/layout.js`) computes every box. Hiding a section, changing a panel count or reweighting a row reflows the page without overlaps, and no row is squeezed below the height its contents need.
- One design system for every template: `design-system/tokens.json` holds page geometry, colours, type styles, radii and ornament sizes. Each layout names the tokens revision it was drawn for.
- No text smaller than 11 pt. T01's smallest labels were 9.5 pt. The validator rejects any style below the minimum.
- Two pages per sheet set instead of one crowded page. Pages can be optional. The header and status footer repeat on every page from a single editable source.
- Paragraph text wraps automatically; the page still measures the real rendering and flags any overflow.
- Ornaments are vector and drawn by code: corner sprigs with leaves and five-petal blossoms, and an ornamental rule. They stay sharp at any export size.
- Empty slots are first-class placeholders. Diagram panels carry a faint construction grid and are labelled illustrative, not measured.
- Coverage follows the Concept Engine categories. Placeholders and placeholder swatch values never count toward it.
- Changing a layout never loses work. Content of slots a layout change removes is parked and returns with the slot.
- The 1536 × 1024 page stays, matching generator output. The M1 `tree-species` template stays in the catalog as pilot evidence, not as the standard.

**Files.**

| Path | Role |
| --- | --- |
| `design-system/tokens.json` | Shared design tokens |
| `src/layout.js`, `src/catalog.js` | Layout compiler and the catalog of templates this build can open |
| `templates/*.layout.json` | Eighteen layout families (M4b): see [M4b](#m4b-template-families-and-destination-aware-handoff) |
| `src/placeholders.js` | Placeholder art (tree, tuft, figure, object, diagram, detail), marked PLACEHOLDER, with known ground lines |
| `previews/*.jpg`, `tools/preview-blank.mjs` | Half-size blank thumbnails of every page, and the script that makes them |
| `projects/T01-cloudblossom-reference-sheet.json`, `tools/make-t01-reference-sheet.mjs` | The populated test sheet and its generator |

**Populated test sheet.** `T01-cloudblossom-reference-sheet` places crops of the founder-approved T01 plate on the tree template as reference material. It tests the template with real art. It is not a new concept, not artistic acceptance and not the template standard. No crop is enlarged past its source pixels, so small crops sit small in their panels; proper per-panel illustrations will fill them. A few crops are trimmed where the old sheet's rules or lettering intruded. Swatches carry the T01 plan r01 values and are locked. The template exposed one real gap: the T01 plate has no 64 px silhouette read, so that panel stays an empty placeholder and coverage reports 27 of 28.

## Workspace milestone M2a

Built December 10, 2026 by Claude Code. Still plain HTML, CSS and JavaScript modules, with no build step and no dependencies. Nothing in `game/` was touched.

**Run it.** From the repository root, `node concept-art/studio/serve.mjs`, then open `http://localhost:4173/concept-art/studio/`. The page opens on Projects.

**What works.**

- **Projects.** Start a blank sheet from any of the four templates, reopen drafts saved on this device, delete them, open a project file, or open a repository project.
- **Autosave and revisions.** Every change is saved to this browser's storage half a second later. "Save named revision" keeps an immutable snapshot that can be restored; restoring first snapshots the current state. Each slot also keeps its own history. "Save project file" downloads a portable backup with images embedded.
- **Sheet.** Page tabs; zoom; tap any panel, label or swatch to edit it; import an image; choose artwork from the library; lock a slot to protect approved content. Sheet layout controls switch optional pages and sections, set panel counts within each template's limits, and adjust row heights. "Fill empty slots with placeholders" tests a layout before real art exists, and "Clear placeholders" removes them.
- **Checks.** Template match, text overflow on the current page, source checksums, required coverage (real art only), and raster enlargement at the chosen export size.
- **Export.** SVG or PNG of the current page, or PNG of every page, each with provenance naming the page, template options and token revision.
- **Library.** All 62 registered sheets from `concept-art/manifest.tsv`, with thumbnails, folder filter, search, checksums and plan links. "Use in" places the checksummed original in the chosen slot. Being in the library is not approval.
- **Plans.** Concept Engine plans with status, the category's required panels, the compiled brief with a copy button, references and registered artwork. "New sheet for this plan" starts the matching template with the asset code filled in.
- **Batch planning** (Plans, second mode; D-049 P3). The Batch Concept Planner inside the Studio: an overview of what can be planned now and what is held, a 3–5 assignment selection from the recommendation, the portable request built offline and pinned to this build's commit, a first look at returned results with the exact `import` command, and a review screen that composes the founder's decision. It reads `library/planner.json` and `library/planner-context.json`, written by `node concept-planner/cli.mjs snapshot`. It writes nothing to the repository and records no approval. See [concept-planner/README.md](../../concept-planner/README.md).
- **Install and offline.** A web app manifest, icons and a service worker. The network is always tried first; whatever has been opened is cached, so the Studio reopens and starts new sheets offline.

**Library index.** `library/index.json` is generated by `node concept-art/studio/tools/build-library.mjs` and must be rebuilt when artwork, plans or repository projects change; a test fails if it is stale. Thumbnails come from `python3 concept-art/studio/tools/build-thumbs.py` (Pillow). Both are static files, so private static hosting needs no server.

**Acceptance evidence** (headless Chromium via Playwright, Linux):

- All tests pass: 27 Node tests and 20 browser checks (8 for the M1 pilot, 12 for the workspace).
- Every template variant stays inside the frame with no text over art: all optional parts hidden, every count at its minimum and maximum, and extreme row heights.
- Blank sheets validate and show a placeholder in every empty image slot. Placeholder art is deterministic, checksummed, marked, never counted as coverage and never flagged as enlarged.
- One slot edit changes only that slot. Layout changes park and restore content.
- Browser checks cover the whole round trip:
  - a new blank sheet autosaves
  - hiding and showing a section keeps edited text
  - placeholders fill every empty slot
  - both pages export at 1536 × 1024
  - the draft survives a reload and reopens identically
  - a library sheet lands in its chosen slot, checksum verified
  - locked slots refuse edits
  - plans show status and brief
  - the T01 reference sheet loads verified, with no clipped text and nothing enlarged
  - the installed shell reopens offline and starts a new sheet
  - no page errors
- The M1 pilot checks still pass unchanged, including pixel parity with the approved plate.
- Chromium's iPhone 13 and iPad Pro 11 emulations render both T01 pages with no text overflow.

**Limits and open items.**

- Tested only in Chromium, including its phone and tablet emulation. Real iOS Safari and the founder's iPad are untested. They are the first M2b task.
- Cropping uses number fields. Direct touch cropping and panning on the sheet are not built yet.
- Browser storage can be cleared by the system. The home page says whether the browser agreed to keep it. Project files remain the backup, and committed files remain the record.
- Revisions are kept per device. Nothing syncs between devices; move work with project files. (M6 Stage 2 adds the shared workspace.)
- Library entries carry no per-sheet approval status, because the inventory does not record one consistently. Plans do carry theirs.
- The service worker serves the shell offline only after the Studio has been opened once online. Artwork works offline only after it has been opened.
- Not deployed. Private Cloudflare hosting needs separate founder authorization and access verification.

## M2b: mobile workspace and private hosting

Built December 10, 2026 by Claude Code under [D-025](../../design/decisions.md#d-025--concept-art-studio-private-hosting-and-the-mobile-workspace). Still plain modules with no build step. Every M2a feature and test hook is kept.

**Address.** `https://where-stars-hatch-studio.neptune-archives.workers.dev/` (it opens the Studio). Sign-in is by Cloudflare Access: enter the founder's email and the code it receives, or use the Cloudflare login. Nobody else can pass. Sessions last 30 days.

**The workspace.**

- **Layout.** A mulberry top bar with the four sections (Projects, Studio, Library, Plans), which move to a bottom tab bar on phones and portrait iPads. The Studio shows the sheet title, page and save state, then undo, redo and export, a large canvas, zoom (− · Fit to screen · +) with page dots, and a tool strip: Artwork, Text, Layers, Layout, Sheet. On wide screens the active tool stays open beside the canvas. On narrow ones it opens as a sheet over the strip and closes with Done.
- **Canvas.** Pinch or Ctrl/⌘-scroll to zoom, drag or scroll to pan, and tap a panel to select it. The sheet keeps its true size and is only moved and scaled, so zooming never redraws it.
- **Direct editing.** With a picture panel selected, drag it to move the artwork and pinch it to scale it. On a desktop, ⌥-scroll scales it. Each gesture is one undo step. The whole panel area is grabbable, even where the picture has moved away. Locked panels can't be moved.
- **Crop editor.** Artwork → Crop… shows the whole source with a frame. Drag the frame to move it and a corner to resize it, optionally at the panel's own proportions; "Whole image" resets it. The crop is stored in source pixels, as before. Scale, Reset position, Fit or Fill, and the exact numbers stay in the Artwork panel.
- **Undo and redo.** Up to 100 steps per open sheet, including layout changes. ⌘Z, ⇧⌘Z and Ctrl+Y work on a keyboard.
- **Backup and recovery.** Projects opens with "Continue where you left off". "Back up all drafts" writes one file with every draft and named revision. "Restore a backup" merges it back: a newer draft already on the device is kept, and revisions are never duplicated. Named revisions no longer use a pop-up.
- **iPhone and iPad.** Files are delivered through the share sheet, so you can save to Files, Photos or iCloud Drive. Because iOS needs a fresh tap for that, a prepared file waits as a "Save or share" row. PNG export draws twice to work around WebKit painting embedded images late. The layout uses dynamic viewport height and safe-area insets, inputs are 16 px so Safari doesn't zoom, and Safari's page pinch is blocked over the canvas. The page can be added to the Home Screen as a standalone app.
- **Offline.** The service worker (cache `wsh-studio-v2`) keeps the shell and everything opened. Offline, the top bar says so and edits keep saving on the device.

**Hosting.** The deployment is independent of the game:

- `wrangler.jsonc` defines the Worker `where-stars-hatch-studio`, with workers.dev on, preview URLs off and static assets.
- `deploy/worker.js` verifies the Access token on every request before serving a file. It checks the RS256 signature against the team's published keys, plus the issuer, the application audience, the expiry and the not-before time. It gets the team domain and audience from `wrangler.jsonc`, which identify the application and are not secrets. Anything missing or invalid gets 403 "locked". An earlier version relied on `ctx.access`, which Workers with static assets never receive, so it locked out the founder too; fixed December 10, 2026. It is read-only, with no-index and no-framing headers, and `test/worker.test.mjs` covers it with real signatures.
- `tools/build-site.mjs` builds `dist-host/` (ignored by git). It mirrors repository paths and holds the Studio app plus every library artwork and plan file, each checksum-checked: 166 files, 158.6 MB.
- `.github/workflows/deploy-studio.yml` runs on pushes to main that touch `concept-art/**`. It validates, tests, builds and deploys, then checks that four representative paths refuse a visitor who isn't signed in. Cloud sessions can't upload Worker assets themselves, because the proxy replaces wrangler's upload ticket.
- The Access application ("Concept Art Studio (where-stars-hatch-studio)") is attached to the Worker, not to a hostname, so preview and future addresses are covered too. It was created through the API; the email lives only in that policy, not in git.

**Acceptance evidence** (December 10, 2026):

- **Simulated, headless Chromium.** 53 checks pass: 27 Node tests, the 8 M1 pilot checks with pixel parity unchanged, the 12 M2a workspace checks, and 6 new M2b checks. The M2b checks cover a desktop drag that changes only its panel and undoes and redoes exactly; tap-to-select and zoom; the crop editor; backup, delete and restore; and Chromium's iPhone 13 and iPad Pro 11 emulations. On both emulations, a two-finger pinch zooms the view, tapping selects, a one-finger drag moves the picture, a pinch on it scales it, the tool sheet opens and closes, the library detail opens, nothing scrolls sideways, no text overflows and there are no page errors. Touch was synthesized through the DevTools protocol.
- **Live deployment.** Without sign-in, `/`, the Studio, its scripts and an artwork file each redirect to the Access login. A visitor with neither an Access session nor a valid code reaches nothing, and a made-up preview address answers 404. The game's address still answers 404 without its own key, and the game's Worker and workflow were not changed.
- **Founder functional acceptance (December 10, 2026).** After the authentication fix at `2a58a22`, the founder confirmed successful access and reported: “Did both an iPad test and iPhone test and it works perfectly”. Both real-device functional tests are accepted under AGENTS.md. No defects reported. This is firsthand founder evidence, not independently instrumented per-feature measurements.

**Limits.**

- Founder testing on both devices passed. Individual stress measurements (e.g. peak memory for large 2× exports) and itemized results for share sheet, installed-app offline use and sign-in were not separately recorded; do not treat this as a failed or outstanding functional acceptance gate. Revisit only for material defects, new scope or specific measurement needs.
- Each device keeps its own drafts. Nothing syncs, so move work with backup or project files. (M6 Stage 2 adds the shared workspace.)
- Pinch on artwork scales it around the panel's own anchor, not exactly under the fingers.
- The phone sheet canvas is small in portrait because sheets are landscape; turn the phone or zoom in.

## M3: production integration and handoff

Built December 10, 2026 by Claude Code under [D-028](../../design/decisions.md#d-028--concept-art-studio-production-integration-and-handoff), on top of the accepted M2b workspace. Still plain modules with no build step and no new service. Every M2b feature and test hook is kept.

**What a sheet now knows about itself.** Each project carries a `production` record next to its slots. It holds the sheet's identity, the plan link, the construction requirements and the panel reviews.

- **Identity.** Stable IDs come from the [Master Asset Register](../../design/asset-register.md) (D-026): the sheet assignment (for example `T01-species-turnaround`), its subjects (`T01`) and its approach (focus, group or system). The Studio reads a derived, checksummed digest of `design/asset-register.json` from `library/index.json`. The register stays the only source of truth, and editing it remains outside the Studio until M4.
- **Plan link.** The plan's ID, revision, status line and date, and the SHA-256 of its Markdown and JSON at the moment of linking. If the plan changes later, the readiness review says so.
- **Requirements.** Scale, negative space, articulation, material, state, construction and variation, each marked proposed, verified (with an evidence path in the repository) or not applicable (with a reason).
- **Panel reviews.** The founder's decision on each picture panel (draft, approved or needs changes), with a note and the date. A review records the panel's revision, so moving, recropping or replacing the art reopens it as a draft.

**From plan to sheet.** In Plans, a plan shows its register assignment. "New sheet for this plan" opens the right template and fills what the plan already decides. That covers the title from the register name, short excerpts for the sidebar (the full text travels in the spec), the palette swatches with their stated basis, the plan status and proposed requirements drawn from the plan's scale, clearances, materials, states and variation. Sentences about motion become articulation requirements. Artwork stays empty.

**Briefs.** In the Artwork tool, "Copy generation brief" gives a plain-text brief for the selected panel. In the Handoff tool, one button per section gives a brief for a coordinated group of panels. A brief carries the identity, the plan and its approval, each panel's proportions and a minimum pixel size that stays sharp at 3× export, the plan text that matters for that section, and the negative-space and articulation requirements. If the plan isn't approved, the brief opens with "NOT FOR GENERATION YET". Nothing is sent anywhere. Briefs are for pasting into an outside generator, and the generator, date and prompt go back in with the file.

**Handoff tool (sixth tool).** The Handoff tool opens with a readiness card: Incomplete, In review or Ready for handoff, with counts of approved, draft, to-change, placeholder and missing panels. Below it sit the blockers (each tappable to jump to its panel), then notes, identity, plan, the panel list with status chips, group briefs and the requirement editor, and finally the package button. It keeps eight kinds of production status distinct:

- missing required artwork;
- placeholder art;
- draft illustrations;
- approved panels;
- unverified technical values;
- verified references;
- outstanding construction statements;
- handoff readiness.

A physical asset category with no negative-space or articulation statement is a blocker; "not applicable, because…" satisfies it. The card always says what it is: documentation completeness only, not artistic acceptance, geometry validation or founder approval of the asset.

**Exports.** These sit in the Export panel (and the package button also sits in Handoff). Every file is delivered through the share sheet on iPhone and iPad.

- **PNG and SVG**, as before (PNG now also at 3×).
- **PDF of one page or all pages** (`src/pdf.js`). The writer walks the live SVG and writes the same geometry as PDF operators. Shapes, ornaments, rules, strokes and dashes, the parchment gradient (as a smooth shading) and the diagram grid (as a vector tiling pattern) stay vector. Text stays text in the bundled OFL fonts, embedded as TrueType (`fonts/pdf/`, built by `tools/build-pdf-fonts.py` with the same lining figures the sheets use). Each glyph sits where the browser laid it out, so it is selectable and searchable. Only the artwork inside each picture panel is raster, embedded once at its source's own resolution with its feathered edge. The page is 16 × 10.67 in. Provenance JSON rides along as a PDF attachment.
- **Panels at native size (ZIP).** Each panel's crop at the source's own pixels, with no sheet scaling and no feather.
- **Asset spec (JSON)** on its own.
- **Production package (ZIP)** (`src/zip.js` writes it, with no dependency). Its folder `CODE-package-DATE/` holds:
  - `README.md` and `manifest.json`, with every file's SHA-256, kind and basis;
  - `asset-spec.json`, `readiness.json` and `palette.json`;
  - `sheets/` (PNG at 2×, SVG and the vector PDF);
  - `panels/` at native resolution;
  - `sources/` (the originals plus provenance);
  - `plan/` (byte copies of the plan Markdown and JSON, checked against the link);
  - `foundry/CODE.asset-record.seed.json`;
  - `project/` (the editable project with images embedded);
  - `history/revisions.json` (named revisions, slot changes and reviews).

**The asset spec** (`wsh-studio-asset-spec` v1) labels every value with a basis. *Artistic reference* means look and intent, never a measurement. *Proposed* means plan text, plan palette or sheet values. *Verified* cites evidence. *Studio review* is the founder's panel decision. *Register pointer* is the register's planning status, which is not an approval. *Plan record* is the plan's own status line. The spec also links the Concept Engine, coverage, register, Asset Foundry, the record template, the hybrid workflow, the Negative Space and Articulation Protocol, visual development, the material library and the visual specification.

**Asset Foundry seed.** Each subject gets one record. It is built from `asset-foundry/templates/asset-record.json` itself (carried verbatim with its checksum in the library index), so there is no second schema. The record has the asset ID, a source revision naming the sheet, the assignment and the plan checksum, required gaps and moving parts from the requirements with their basis, the concept revision and the season states. The route stays for the Foundry to choose. Every gate is pending, and the Foundry's own validator accordingly reports `preflight: missing, failed or pending` and nothing else. The Studio never builds, validates or accepts geometry.

**Pilot (December 10, 2026).** `tools/run-pilot.mjs` drives the real page. It goes through Plans to T01 r01, then "New sheet for this plan". It places the same crops of the founder-approved T01 plate the reference sheet uses (reference art, not new art, and not reopening T01), runs the readiness review and builds the package. Outputs:

- [`projects/T01-production-pilot.json`](projects/T01-production-pilot.json), which opens from Projects → Repository;
- the package's text records in [`pilots/m3-t01/`](pilots/m3-t01/README.md).

The package held 49 files (26.6 MB), unzipped cleanly and matched every manifest checksum. Readiness is **incomplete**, which is the correct result:

- the plate has no 64 px silhouette read, so one required panel is missing;
- 32 panels are drafts, because no review was recorded (panel approval is the founder's);
- 6 requirements and 7 palette values remain proposals;
- one sidebar field still shows its template prompt.

The Foundry seed validates in shape and fails only its open preflight gate.

**Hosting changes.** The service worker cache moves to `wsh-studio-v3` and shells the new modules and PDF fonts. The deploy workflow also runs on changes to `design/asset-register.json` and `asset-foundry/templates/asset-record.json`. If the library index is stale, it rebuilds it for that deploy, and it runs `test/production.test.mjs`. Hosting, Access, the guard and the game are otherwise unchanged.

**Acceptance evidence** (December 10, 2026):

- **Automated, Node.** `test/production.test.mjs` (7 tests) covers:
  - the register digest, the Foundry template and plan checksums in the library;
  - plan inheritance;
  - review state and staleness;
  - readiness from incomplete through in review to ready, using a clearly marked synthetic fixture for the missing panel;
  - spec bases;
  - the Foundry seed against the Foundry's own `checkRecord`;
  - briefs and the plan gate;
  - the ZIP checked by `unzip` and Python `zipfile`, plus the CRC-32 check value.
- **Simulated, headless Chromium.** `test/handoff.test.mjs` (9 checks) covers:
  - a new T02 sheet from its plan;
  - linking the plan and proposing requirements through the UI;
  - recording a review that reopens on a nudge and returns on undo;
  - briefs;
  - the PDF: `pdfinfo` gives 2 pages at 1152 × 768 pt; `pdffonts` shows the three fonts as embedded CID TrueType; `pdftotext` finds the title; a `pdftoppm` render differs from the PNG export by a mean channel difference of about 5.6 of 255 on page 1 (the test allows 12), the residue of antialiasing and resampling;
  - the full package (every manifest checksum, the spec, plan copies, native panel pixel size, the embedded project and the Foundry seed);
  - panels ZIP and spec;
  - the blank-sheet grid pattern drawn as vector;
  - the Handoff tool on an emulated iPhone 13, with no sideways overflow.
- **Whole suite.** The full suite runs 90 tests, all passing, including the earlier M1, M2a, M2b and guard tests. Pixel parity of the M1 pilot is unchanged.
- **Physical devices.** Not tested by Claude Code. Founder functional testing of M3 is the next step.

**Limits.**

- The PDF feathered edge is a linear ramp standing in for the Gaussian blur. It is visually matched, but not identical at the pixel level.
- Group opacity isn't used by the templates and isn't drawn.
- Fonts are embedded whole rather than subset (about 190 KB per PDF).
- PDF and package export run in the browser, so a very large sheet at 2× may be slow on an older phone.
- The register digest is read-only, and the Studio cannot edit the register. M4 adds browsing and validation.
- Reviews are founder decisions as entered in the Studio on that device. They travel in project files and backups, not by sync.
- Briefs are text only, by design: there is no generator integration and no paid service.

**Founder checklist for M3.**

1. Open the Studio. Under Projects → In the repository, open the T01 entry whose status begins "M3 pilot". Open the Handoff tool, read the card and tap a blocker.
2. Select a panel. In Artwork → Review, choose a decision and record it. Then nudge the picture and see it return to draft.
3. Copy a panel brief and a group brief, and paste one into Notes.
4. Export → PDF, all pages. Open it in Files: zoom into the title and labels (they should stay crisp) and try selecting text.
5. Export → Production package. Save it to Files and open the ZIP; README.md is the starting point.
6. Optional: Plans → T02 → "New sheet for this plan", and look at what it carries over.

## M4: production expansion

Authorized December 10, 2026 (D-035). Built in four checkpoints, each tested and committed to main as it lands: M4a production management, M4b template families and destination-aware handoff, M4c workflow efficiency, M4d qualification.

### M4a: Assets workspace

A fifth tab, **Assets**, makes the [Master Asset Register](../../design/asset-register.md) the Studio's production workspace. The register stays the only identity and assignment source. The Studio reads a verbatim copy in `library/index.json`, checked by SHA-256, and never writes to it.

- **Overview.** Three questions answered from records. *Completed*: artwork approvals recorded, plans approved, reference art registered, sheets ready for handoff. *Outstanding*: required sheets by stage. *Where to resume*: your last sheet on this device, the most actionable assignment, and the next new sheet to plan. Below that: a pipeline bar, "Waiting on you", coverage by category, and where every figure comes from. Every number counts a record; where none exists the page says so.
- **Stages** come only from evidence: plan files and their status lines, the plan's own generation and review record, artwork named after a plan revision, and the register's status pointer. A founder hold overrides the displayed stage without hiding what lies under it.
- **Browse.** Searches names, codes, display names, hatchling aliases and sheet assignment ids. Filters by category, stage and requirement. Shows identities or sheets as cards, a compact table, or grouped by category, 60 at a time.
- **Collections.** Each group sheet beside the focused sheets of its members.
- **Asset pages.** Identity, parent and children, collections, specification, destination, and each sheet assignment: next step, register status, plans with their approval records, Studio sheets in the repository and on this device, Foundry records, required coverage and registered artwork.
- **Start concept plan.** Prepares an agent-ready planning assignment, to copy or save as Markdown, carrying identity, coverage, sources, the next plan filename and the save-before-approval gate. It says plainly that it is not a plan. Held work gets the hold reminder instead.
- **Next recommended.** Work already in motion first (corrections, reviews, approved plans waiting for art), then required sheets in register order. Holds, unmet prerequisites (the cottage blueprint precedes other cottage sheets, per D-027) and optional or conditional rows are skipped, with every exclusion explained.
- **Checks.** Validation of the register, plans, artwork, projects, holds and Foundry records. Each finding comes with what to change. Nothing is rewritten automatically.

`library/production.json` is built with the index by `tools/build-library.mjs`, from `tools/build-production.mjs` and the pure model in `src/register.js`. `holds.json` points at founder holds recorded elsewhere. The build checks each hold's cited wording still stands in its source; if not, it reports the hold for verification and keeps it in force. The deploy workflow now also follows `design/title-screen.md` and `asset-foundry/`.

The initial Where Wonder Sleeps hold (BRD-001–003, paused before 04B) showed as Paused on all six assignments. The founder released it on December 10, 2026; the active hold pointer is removed and the six approved plans return to their underlying awaiting-artwork stage. Existing reference and acceptance dependencies still govern generation.

### M4b: template families and destination-aware handoff

Every Concept Engine coverage category and every one of the 222 register sheet assignments now resolves to a layout family. The home screen shelves the eighteen families by kind (Living things; Characters; Objects and places; Surfaces, light and effects; 2D graphics and interface; Collections and systems), each card naming the categories it serves. On a phone only the first shelf opens.

| Family | Serves | What it documents |
| --- | --- | --- |
| Botanical species | botanical | Matched turnaround and common scale, leaf underside, attachment, bloom and seed, four seasons; optional colony, waterline or substrate, special states and plan view |
| Wildlife anatomy and motion | wildlife | Turnaround, wing, leg and tail clearance, rest, game-distance and static reads; a second page of key poses, contact, takeoff and landing |
| Expressions | expression | Fixed neutral, a labelled semantic grid, body thumbnails, mute and reduced-motion reads; optional extreme-to-neutral strips |
| Wardrobe on the wearer | wardrobe | Front, side, back and three-quarter on the approved wearer, detached and interior views, clipping at joint extremes, attachment, tint masks |
| Architecture and modular structure | architecture | Elevations, floor plan, section and cutaway, shared scale; exploded view, joins, modules, door swing, attachment and moving parts, furniture placement; seasonal, functional and setting variants |
| Decor overlays | decor | Base, season-only, cozy-only, festive-only and combined in one matched view; lit and unlit, mounts, clearance, static alternative |
| Material, surface or terrain | material, terrain | Flat and curved repeat, edge section, ruler, raking and neutral light, wet and frosted states, map breakdown; transitions at phone scale |
| Light, sky and atmosphere | lighting, cosmos | One fixed camera across phases, crops, mode comparison, path and face values; synthetic profiles and accents |
| Effect sequence | effect | Start, middle, end over fixed ground, frozen equivalent, footprint, density ceiling and gameplay exclusion |
| Wordmark, emblem and icons | wordmarks, emblems, icon sets | Letterform exploration, lockups, emblem and app icon, clear space and contrast; an icon family on one grid with a size ladder and states |
| Layered scene or responsive graphic | branding, guide illustrations | Composition, value and silhouette hierarchy, transparent layers back to front, palette, type and light; responsive variants shaped like their devices, motion keyframes and a static equivalent, first and returning visits, contrast and focus |
| Interface screens and states | interface | Live states on synthetic data, fields with focus, error and search, edge cases, independent artwork and editable icons; responsive variants, consent, focus order, contrast, static equivalents |
| Collection lineup | group sheets | Members at one scale on one ground line, silhouettes, game-distance read, shared details and palette |
| System, composition or comparison | system sheets | Composition and diagram, cases, comparisons and a key; conditions and exclusions |

The four M2a families (tree, ground cover, resident or companion, prop or object) are unchanged, so T01 and T02 sheets open exactly as before. Group and system sheets on a single-subject category move to the lineup and system families; a few purposes name their own family (wordmarks and icon sets, guide illustrations, wardrobe collections, the cottage atmosphere study). `layoutForAssignment` in `src/catalog.js` makes the choice and gives its reason, which the asset page and the planning assignment both show. New sheets from a plan open on that family.

**Measurement basis.** The architecture family keeps conceptual, proposed and verified apart on the sheet itself: a measurement-basis note in the sidebar, elevations, plan, section, exploded view and openings drawn as diagram panels (construction grid, labelled illustrative), and a notes field that says none of it is CAD. Values still travel in the asset spec with their basis.

**Destination-aware handoff.** The production destination comes from the register category. 3D sheets keep the Asset Foundry seed and the Negative Space and Articulation statements. 2D, scene, material and reference sheets get `implementation.json` instead: every panel in sheet order with what it is for (a transparent PNG at 1×, 2× and 3× plus SVG where vector, a scene reference, a baking reference, a rig reference), the layer order where the sheet has layers, and what the destination never receives. The asset spec marks the Foundry section not applicable with the reason, and the package README gives the destination's next steps. Lighting moved off the mesh list: its register sheets are phase and atmosphere studies, and a physical fixture is its own asset.

**Lighter previews.** Template thumbnails are half-size JPEGs: 36 pages in 1.3 MB, against 5.6 MB for the previous eight PNGs. Cards render at once and each thumbnail fills in when it arrives, so the home screen never waits on them, online or off.

Tests: `test/families.test.mjs` covers routing for every assignment, the accepted T01 and T02 routes, group, system and purpose overrides, 2D, scene, material and reference handoffs against a 3D control, and the architecture basis labels, all on synthetic in-memory sheets. `test/layout.test.mjs` already checks every family's variants for frame, overlap and minimum type size.

### M4c: artwork library and batch work

**What the repository says, and what is yours.** The Library keeps two kinds of fact apart. Repository facts come with the build: each artwork's provenance (path, original upload name and manifest, size, checksum), its status as the records state it, which register entries cite it, which repository sheets use it, and duplicates. Your own organisation lives on this device: favourites, tags, collections, derived crops, layout presets and palettes. It goes into every backup and merges back on restore, newer edits winning. Nothing here writes to the repository or changes a registered file.

**Status never claims more than the records.** An artwork made from a plan shows the founder's recorded verdict ("Founder verdict: pending" for T02 today). Reference art the register cites is called a planning pointer, not an approval. Anything else says that no approval record links to it. Plan approval is shown beside it, labelled as not artwork approval.

**Derived crops.** *Split into panels* cuts a multi-panel plate into equal cells, with optional edge trim and gutter, and saves each as a crop that keeps the source path, checksum, rectangle and how it was cut. A placed crop composes from the checksummed original every time; the file itself is never cut or copied. A crop opens back to its source, and an identical crop is found rather than saved twice.

**Duplicates.** Byte-identical artwork is a fact, found by checksum at build time and listed under *Duplicates to check*; the register's checks raise it as a warning. Visual similarity is a heuristic: a 64-bit difference hash of each master (`library/thumbs/dhash.json`, made by `tools/build-thumbs.py`) flags pairs within 3 bits for a person to look at. Front and back turnarounds of one subject sit at 4 to 6 bits, which is why the threshold is tight. Today neither check finds anything. An image imported in the Studio whose bytes match registered artwork uses the registered entry, so the library keeps one record per image.

**Batch work.**

- *Fill several panels.* Choose files, or a plate's crops, and they go into the selected panel's section in sheet order. Filled, locked and approved panels are skipped and named. Whatever doesn't fit is reported as left over. Everything placed is one step of undo.
- *Every panel still without art* copies one brief per section for all the empty panels at once, under the same plan gate as single briefs.
- *Layout presets* save a family's optional sections, panel counts and row weights by name. Applying one to another sheet of that family names any part the target lacks.
- *Shared palettes* save a sheet's swatches, or take a plan's proposed palette. Applying one fills swatches in sheet order and leaves locked swatches untouched; plan colours stay labelled as proposed.
- *Package several drafts at once*, on the home screen, builds each draft's production package and puts them in one ZIP, named after their sheet assignments.

All of these run through one progress dialog. It shows each step as it happens, lets you stop after the current step, carries on past a failure and lists it with the reason, and offers *Retry failed*. It stays open until you close it, so on an iPhone or iPad the outcome is still there when you come back to the app.

**Safer saving, found while testing.** Three defects surfaced in the phone tests and are fixed. Two new sheets of one family started in the same minute shared a draft id, so the second overwrote the first; ids are now unique on the device. Opening another sheet, or leaving for the home screen, cancelled the pending autosave of the sheet being left; it now saves first, and also when the page is hidden, which is when iOS may suspend it. And on a phone, filtering the Library redrew an open artwork's detail sheet, losing half-typed tags and reopening a closed sheet; filters now redraw only the grid, and the sheet's Close button stays pinned at the top while you scroll.

**Performance.** Library cards render 60 at a time with lazy thumbnails. Crop previews reuse the source thumbnail instead of decoding the master. The hosted copy leaves out build-only files.

**Files.**

| Path | Role |
| --- | --- |
| `src/batch.js` | Pure batch logic: grid splits, ordered fills, palettes, presets, all-briefs copy, duplicate checks, artwork status |
| `src/batch-ui.js` | The shared progress dialog: steps, stop, retry, summary |
| `src/library-view.js` | The Library tab: filters, artwork and crop detail, tags, collections, favourites, splitting |
| `src/store.js` | Local store, now version 2 with a `library` store for this device's organisation, included in backups |
| `library/thumbs/dhash.json` | Difference hashes of the masters, a build input for the similarity check |

Tests: `test/batch.test.mjs` (Node) covers plate splitting, ordered fills that never overwrite, palettes and locked swatches, preset fit, the all-briefs copy, duplicate and crop checks, status wording and index enrichment. `test/library.test.mjs` runs the whole flow in Chromium at iPhone 13 size on synthetic images: favourite and tags, a 2 × 3 split placed in order and undone in one step, a three-file fill with a non-image that fails and is retried, preset and palette reuse across two sheets, the backup's library items, and two drafts packaged with progress. Both are emulation, not a physical-device test.

### M4d: workflow pilots and baseline

Five real register assignments, one per kind of work, went from asset page to production package on placeholder art: PRP-023 mailbox (physical), ARC-001 blueprint (architecture), CH-01 identity turnaround (character), COL-002 overview (collection) and UI-001 birth entry (interface). Every figure is synthetic, and is labelled so in the [pilot record](pilots/m4d/README.md) and [baseline.json](pilots/m4d/baseline.json). Each took six actions; every sheet correctly reports incomplete with the plan gate in its briefs; four packages carry Foundry seeds and the interface package carries `implementation.json`.

The pilots found nine problems and fixed eight. Asset pages can now open a *Blank sheet for this assignment*, withheld under a hold or an open prerequisite (FUR-002 waits for the cottage blueprint). The Sheet field suggests assignments of the sheet's family. Briefs take their style line from the destination, so an interface is no longer briefed with textile grain and a contact shadow. Four overflowing labels across three new families were fixed. The ninth, a label in the accepted character turnaround that overflows only at maximum counts, is recorded rather than changed. `test/overflow.test.mjs` now renders all eighteen families at default and maximum counts in Chromium.

### M4 test record

- **Automated (Node):** layout, compose, worker, production, register, families and batch logic; all in the deploy workflow.
- **Simulated device (Chromium emulation):** browser workflow, Assets workspace, library and batch work at iPhone 13 size, every family's text fit, pilots at iPad Pro 11 and phone width. Full suite: `node --test test/*.test.mjs`.
- **Physical device:** none by an agent. M2b and M3 device acceptance stands; the founder tested M4 on iPhone and iPad.
- **Founder acceptance:** accepted. The founder confirmed on December 10, 2026 that iPhone and iPad testing went well and approved M4.

**Limitations.** Perceptual duplicate detection is a heuristic on 64-bit hashes of whole sheets. A library organisation lives on one device until restored from a backup elsewhere. Packages run to 9–15 MB because each page is rendered at 2×. The pilot baseline has no human timing yet.

**Deferred.** Register editing through a reviewable change-set: nothing in M4 needed it, so the register stays read-only in the Studio. Real-art pilot timing. The character turnaround's maximum-count label. The separate Where Wonder Sleeps artwork and production work, now released from its temporary hold.

## M5: optional Sunburst provider

Founder authorization: December 10, 2026 (D-036). ChatGPT's native generator stays the primary tool. Everything in this milestone except the Sunburst section itself works without Sunburst, without an OpenAI key and without paid access. The plain-language walkthrough is in the [Founder’s Guide](guide/founders-guide.md#make-a-generation-package).

### Generation package

The **Generate** tool sits beside Handoff. For the whole sheet, the selected panel or that panel's section, it assembles a package from these parts:

- **Task:** the sheet's identity and register assignment.
- **References:** each one numbered with its role, and sent as an actual image. The images the approved plan names start chosen. Register pointers and related registered art are offered after them, because the plan is the asset-specific authority. The T01 plan, for instance, excludes the older individual T01 sheet that the register still points to.
- **Plan brief:** the approved plan's own image-generation brief, verbatim.
- **Sheet layout:** sections, panel labels and their shapes.
- **Canonical context:** the [generation context](../engine/generation-context.json), a short generation-facing excerpt of the canonical rules with its sources cited. It covers Celestial Folkcraft, the production-aware sheet standard, negative space and articulation, preservation, exclusions and relevant decisions.
- **Palette, materials and proportions:** the sheet's swatches, plus the plan's materials and proportions with custody notes left out.
- **Requirements:** the sheet's construction requirements.
- **Destination notes:** Blender, Meshy and PlayCanvas considerations for 3D, with other notes for 2D, scene and material work.
- **Closing line:** the critical constraints, repeated at the end.

Every part can be read and switched off, and the final prompt can be edited, with the package recording that you did. Edit mode sends a short "change only this" prompt with the artwork as Image 1.

The same package goes either way:

- **By hand:** Copy prompt, References (ZIP), or the Generation package (ZIP) with its README, prompt, `package.json`, numbered references and a plan copy.
- **To Sunburst:** the same prompt and the same images.

Generation waits for an approved plan. The package is also withheld entirely for any assignment under a founder hold in [`holds.json`](holds.json); the browser and the server both read the holds from the published `library/production.json`, and the server refuses if it cannot read them. The Where Wonder Sleeps hold was released on December 10, 2026, so BRD-001 to BRD-003 now generate under their approved plans like any other sheet.

Artwork made elsewhere comes back through **Import artwork**, choosing the tool used. Generated and imported pictures are kept on the device and in backups, in the `generation` library kind. Each carries a record (`wsh-studio-generated-artwork`) with these fields:

- asset, sheet assignment, plan id, revision, status and checksum;
- provider, model and settings;
- the prompt and whether it was edited;
- the references, by path and checksum;
- the repository revision, from `build.json`, written at build;
- estimated and actual cost, request id and ledger key;
- the date, the image checksum and size;
- `review: unreviewed`.

Placing a picture in a panel makes it a project source with that record attached. The panel starts as a draft, and production packages carry the record in `sources/provenance.json`. A panel with approved art is never replaced, and nothing is approved automatically.

### Sunburst

**Routes.** [deploy/sunburst.js](deploy/sunburst.js) adds routes under `/concept-art/studio/api/sunburst/` to the existing Worker. They run only after the same Access JWT check. POSTs also need the Studio's own header and a same-origin page. Every other path stays read-only.

**The key.** The OpenAI key is the Worker secret `OPENAI_API_KEY`. It is used only in the Worker's request to OpenAI. Error text from OpenAI is scrubbed of anything shaped like a key before it reaches the browser.

**Endpoints.** A text-only generation goes to `images/generations` as JSON. References and edits go to `images/edits` as multipart `image[]`, with the artwork first for an edit. The model is `gpt-image-2.6-sunburst`, with `n: 1`, PNG output, and quality and complexity as chosen.

**Defaults:**

- Quality High and Complexity High.
- Size 2048 × 1152 when the target is near 16:9. Otherwise the target's own shape at a 2048 long edge: 2048 × 1360 for the 3:2 sheets.
- 2048 × 1152 and cheaper fixed sizes stay on offer.

**Labels and the values sent:**

| Label | Value sent |
| --- | --- |
| Quality: Low, Medium, High, Extra High, Maximum | `low`, `medium`, `high`, `xhigh`, `max` |
| Complexity: Low, Medium, High | `low`, `medium`, `high` |

**Budget ledger.** The ledger is one SQLite-backed Durable Object, `SunburstLedger`, which the Workers Free plan allows; nothing else was provisioned. Every request works like this:

1. The browser shows an estimate covering prompt text, images in and picture out.
2. The founder confirms that amount explicitly. The confirmation also shows what the budget leaves afterwards.
3. The server recomputes the estimate and refuses if it rose.
4. The server reserves the estimate against the $2.00 budget (`SUNBURST_BUDGET_USD`) and sends exactly one request. Only one request can run at a time, and a reused request key is refused.

**Settlement:**

| Outcome | How it is counted |
| --- | --- |
| Finished | Settled from the `usage` OpenAI returns, priced at the published rates |
| Clear refusal (4xx) | Released, nothing counted |
| Server error, timeout, cut-off answer, or a reservation silent for six minutes | Unconfirmed: counted at the estimate until the founder reconciles it from the OpenAI usage page |

**No retries.** Nothing retries automatically, and nothing runs in the background.

**Recovery.** The Worker keeps the finished response until the device confirms it has the image, so a dropped page can use *Check for a result*.

**What the budget is not.** The Studio budget is the Studio's own limit, not an OpenAI account limit, and the Studio says so wherever it shows money.

**Estimates.** Per-image token counts for this model are not published. Until real usage is measured, each estimate is an upper bound:

- Picture out: the previous model's published High rate (4,160 tokens per 1024 × 1024), scaled by area. Extra High and Maximum are assumed at 2× and 3× High.
- Images in: 6,500 tokens per image.
- Prompt text: one token per three characters.
- All of these get 25 % headroom.

After a real generation, the largest measured rate plus 15 % replaces each assumption.

At the defaults, a whole-sheet request with four references estimates at about $0.70. That is two generations within the budget before any measurement.

**Turning it off.** *Turn Sunburst off* applies to every device. Requests stop, and history, artwork, plans and templates stay. The package and import keep working.

**Without the key.** If the key is removed, or on the local server, Sunburst reports itself unavailable and nothing else changes.

### M5 test record

**Automated (Node):** [test/sunburst.test.mjs](test/sunburst.test.mjs), 21 tests:

- labels, defaults, sizes and estimates;
- actual cost and calibration;
- request construction;
- validation;
- Access on every route, plus the header and origin checks;
- the read-only remainder;
- behaviour without a key;
- a full generation with stored result and acknowledgement;
- references and edits;
- duplicate and concurrent refusals, budget and stale-confirmation refusals;
- refusals that release, and server errors and network failures counted until reconciled, with no retry;
- the stale reservation;
- turning Sunburst off, founder holds read from the published index (refusing when unreadable) and the plan gate;
- a scan showing the key never appears in any response.

**Automated (Node):** [test/generation.test.mjs](test/generation.test.mjs), 8 tests: brief extraction, reference order, selective assembly, panel targets, the gates, edit packages, the artwork record and the context file's sources.

Both files run in the deploy workflow. OpenAI is mocked in every test.

**Simulated device (Chromium):** [test/generate.test.mjs](test/generate.test.mjs) at iPhone 13 and iPad Pro 11 sizes, against a mocked API:

- the package without the hosted API, with its ZIP contents checked;
- inspecting and changing the context and the references;
- disabled and enabled states;
- estimate, tooltip, cancel, confirm and the running-request lock;
- the stored record, placement as a draft, and the approved panel left unreplaced;
- ChatGPT import and edit mode;
- an error shown with no retry;
- the hold;
- no key configured;
- no horizontal overflow and no page errors.

**Not tested:** a real OpenAI request (by instruction: no credit was spent), a real iPhone or iPad, and real Worker CPU time on a multi-megabyte image. The full suite is 201 of 201. `test/assets.test.mjs` was brought in line with the founder's release of the Where Wonder Sleeps hold: it now checks the released state, and checks hold behaviour against a synthetic hold served in place of the real index.

**Limitations.**

- The cost estimate rests on assumed token counts until the first real generation.
- Quality `xhigh` and `max` and the `complexity` field are documented for this model, but the API reference is inconsistent about `xhigh` and `max`. A refusal of either is released at no cost.
- The Workers Free plan allows 10 ms of CPU per request, and waiting on OpenAI does not count. Reading a multi-megabyte form and response is mostly native work, but it has not been measured on Cloudflare.
- If the page closes while Sunburst works, the Worker keeps going only for the platform's grace period. Past that, the request is counted at the estimate and *Check for a result* may find nothing.
- Reconciling against OpenAI's own usage records is manual, because the Costs API needs an admin key the Studio does not have.

## G4: built-in Help and the Founder's Guide

Founder assignment G4, December 10, 2026 ([D-037](../../design/decisions.md#d-037--concept-art-studio-g4-built-in-help-and-the-single-source-founders-guide)). G1 (`8fa99b7`) and G2 with the preliminary G3 guide (`4fd9709`) were accepted. G4 brings the guide up to date with M5 and puts it inside the Studio.

- **Guide.** [founders-guide.md](guide/founders-guide.md) is the single source, second edition. It now covers Generate, Sunburst, the released hold and a start-to-finish path. The [quick reference](guide/quick-reference.md) and the technical, workflow and troubleshooting references were updated where M5 changed a control. [contextual-help.md](guide/contextual-help.md) holds the short notes beside controls.
- **Help.** `src/help.js` and `src/help.css`: a **Help** button in the top bar of every workspace, plus the `?` key, opens a drawer (full screen below 900 px). It offers three ways in, Quick help, walkthroughs, the detailed references, search, Go there links, screenshots with numbered markers and Downloads. Closing it returns to the same sheet. `src/guide-parse.js` reads the Markdown for Help and the PDF builder alike.
- **Notes beside controls.** A small `?` sits at the plan status, plan buttons, holds, prerequisites, import, crop, batch fill, batch packaging, review, readiness, Generate's gate, Sunburst, export, the project file and backup. Faded buttons with a `data-why` explain themselves when tapped.
- **Pictures.** [capture-screenshots.mjs](guide/tools/capture-screenshots.mjs) re-captures all 63 screenshots (31 iPad and iPhone pairs, one iPad portrait) at 2×, writes [annotations.json](guide/screenshots/annotations.json) and the [screenshot index](guide/screenshot-index.md), and compresses to 256 colours. Sunburst calls are answered locally.
- **PDFs.** [build-pdfs.mjs](guide/tools/build-pdfs.mjs) writes [founders-guide.pdf](guide/downloads/founders-guide.pdf), an illustrated, tagged, bookmarked Letter PDF with clickable contents, and the one-page [quick-reference.pdf](guide/downloads/quick-reference.pdf). It records both, with the hashes of their sources, in [edition.json](guide/edition.json).
- **Offline.** The guide's text, Help and the edition record are in the shell (cache `wsh-studio-v10`). **Help → Downloads and offline → Keep Help available offline** saves the screenshots and PDFs too.
- **Maintenance.** [Keeping the guide current](guide/MAINTAINING.md).

Unchanged: M1–M5 behaviour, the Worker, Access, the deployment workflow, storage formats and every hold and approval. One existing control was made legible: the Library's **Cancel** button while choosing artwork for a panel had near-invisible text.

### G4 test record

- `node --test test/*.test.mjs`: 212 tests. New: `test/guide.test.mjs` (single-source consistency: task shape, links, notes, Go there targets, screenshots and markers, PDF currency, offline shell) and `test/help.test.mjs` (Chromium at 1280 × 800, iPad 1194 × 834 and iPhone 13: faded-tab reason, open and close keep the sheet byte-identical, the three ways in, search, every task page, Go there, the guided path, every Help page, both PDFs served, offline status, markers and simulated-device captions, `?` notes, the `?` key).
- `node validate.mjs`, `node tools/build-library.mjs --check`, `node tools/build-site.mjs`.
- Simulated viewports in local Chromium only. The founder's own iPad and iPhone are the acceptance devices.
- **Founder acceptance, December 10, 2026:** the founder confirmed that all seven acceptance checks passed on their iPad and iPhone: Help open and close keeps the sheet, the three ways in and search, Go there and the small ? notes, the faded-tab reason, both PDFs, offline Help, and private sign-in with existing work unchanged. G4 is accepted.

## G5: artwork names and reference selection

Founder assignment G5, December 11, 2026 ([D-038](../../design/decisions.md#d-038--concept-art-studio-g5-artwork-names-reference-selection-and-plan-link-integrity)), prompted by real BOT-023 production: 28 similar mushroom pictures appeared as blank thumbnails all called "ChatGPT (by hand) 2026-12-10".

**Root causes.** The reference list built thumbnails only for library items, so sheet sources and imported or generated pictures showed blanks. Names came from the provider and date. The list was rebuilt only when the project changed, so a new import or placement did not appear until reopening. Placing a picture named its source after the provider. Changing references silently threw away an edited prompt. **Handoff → Link** accepted any plan and kept the sheet's old assignment, so a sheet could carry another asset's plan. The library index on main was stale after the BOT-023 plan landed, which failed two existing tests.

- **Names** (`src/artwork-names.js`). Every picture has a display name, kept apart from its original filename, stable `sha:` identity, record, placements and reviews. Import suggests `BOT-023 — Front` from the chosen panel. **Rename** changes only the name. Older items without a name are recovered, without migration, from a panel they sit in, the intended panel, a meaningful filename or record title, or a stable `BOT-023 · ChatGPT 2026-12-10 22:53 · #1a2b3c4d` fallback. Duplicate names get a short hash. Save uses a sanitized name with the right extension.
- **References** (`src/generation.js`, `src/generate-view.js`). One deduplicated list by identity across plan references, the sheet, this asset's other artwork and related registered art, each with a real preview (data URL, blob or repository path, cached small), name, page, section, panels, picture and panel reviews, role and the number it is sent as. Search; filters for this sheet, each page, this asset and all; a large preview that never changes the selection; a numbered send order with ↑ ↓ ✕ that works by touch. New imports are never chosen automatically. The same numbers drive the prompt, both ZIPs and Sunburst; in Edit mode Image 1 is the artwork. A picture whose bytes no longer match is refused, never substituted. **Preview unavailable** offers **Try again**.
- **Live sync.** Generate re-reads the sheet and library on every change (import, generate, place, rename, remove, panel, review, plan link, library, restore, undo) and keeps the selection, order and settings. A chosen picture that disappears is named in an alert and blocks copy, both ZIPs and Sunburst. An edited prompt is kept; when the references change after it, Generate blocks and offers **Update the reference lines in my prompt**.
- **Collection.** Cards lead with the name; tool, model, panels, date, size and filename follow. Search and filters (this sheet, placed, not placed, this asset, every sheet), **Rename**, and the existing Place, Save, Record and Remove. The picture's own review stays apart from each panel's review.
- **Plan links** (`src/plan-link.js`, `deploy/sunburst.js`). Handoff offers only compatible plans (same assignment, same asset, its collection, or any plan for an unassigned sheet), grouped approved, proposed and superseded with revision and status. Others can be listed but not linked. An existing mismatch is reported on open, restore, Handoff, readiness and Generate with **Unlink**, and blocks the package and Sunburst. The Worker refuses a submission whose plan is published for another assignment.
- **Guide.** Third edition: new tasks [Link the sheet’s plan](guide/founders-guide.md#link-the-sheets-plan) and [Name, find and choose artwork](guide/founders-guide.md#name-find-and-choose-artwork), revised generation steps, quick fixes, references, two contextual notes, eight new screenshots from a synthetic BOT-023 sheet, rebuilt PDFs. Shell cache `wsh-studio-v11`.

Unchanged: storage formats (all additions are optional fields), the Worker's Access gate, the deployment workflow's private target, the Sunburst budget and ledger, every hold, approval and accepted artwork, and the playable game.

### G5 test record

- `node --test test/*.test.mjs`: 224 tests, all passing. New: `test/g5.test.mjs` (names, recovery, distinct names, filenames, placements, candidate dedupe and groups, numbering, edited prompt reconcile, missing references, plan compatibility, link refusal, mismatch, server refusal) and `test/references.test.mjs` (Chromium, iPad Pro 11 and iPhone 13, on `test/fixtures/bot023-fixture.mjs`, a synthetic two-page BOT-023 sheet with 28 drawn pictures, 8 of them legacy unnamed imports: names and real previews, preview without selection change, no overflow, live import, order through search, filter and placement, numbering identical in prompt, references ZIP, package ZIP and a mocked Sunburst request, Edit numbering, rename keeping bytes, placement, crop, review and record, stale prompt and missing reference blocks, backup round trip, undo, plan-link refusal, mismatch report and correction).
- `node validate.mjs`, `node tools/build-library.mjs --check`, `node tools/build-site.mjs`.
- No Sunburst request was sent; no artwork was generated. Simulated viewports in local Chromium only. The founder's own iPad and iPhone are the acceptance devices; G5 is not accepted until the founder confirms it.

## M6 Stage 2: the shared workspace

Founder assignment, December 11, 2026 ([D-043](../../design/decisions.md#d-043--concept-art-studio-m6-stage-2-the-shared-workspace)). Drafts travel privately between the founder's signed-in devices, and drafts an agent composes appear in **Projects** by themselves. The Studio stays local-first: every change is saved on the device exactly as before, and the workspace is a second place drafts go to.

- **Server** (`deploy/workspace.js`, routes under `api/workspace/`). Two SQLite-backed Durable Object classes, available on the Workers Free plan: `WorkspaceIndex` (projects, immutable revisions, blob records, quota, request receipts) and `WorkspaceShard` (picture bytes in 1 MiB parts, sixteen objects by the first hex digit of the hash, so none nears the free plan's 1 GB per object). `WORKSPACE_LIMIT_BYTES` caps the whole workspace at 4 GB, inside the free 5 GB. Unfinished uploads are released after 24 hours.
- **Projects travel as manifests** (`src/workspace-core.js`). A manifest is the ordinary project with each supplied picture's bytes taken out and stored once by SHA-256. Repository artwork keeps its path and placeholder drawings stay inline. Opening rebuilds the same self-contained project, key for key, so local drafts, project files and backups are unchanged. Only PNG, JPEG, WebP, GIF, AVIF and HEIC are stored, never SVG. Every part and every whole picture is checked against its hash on the way in, and again by the reader on the way out.
- **Nothing is overwritten.** A writer names the revision it started from. If the shared copy moved meanwhile, the server answers with a conflict and stores nothing. The Studio then keeps both: the shared revision becomes the draft, and this device's edits become a separate draft marked **Your edits, kept beside a change made elsewhere**. There is no timestamp-wins merge. A repeated request (same request id) returns its first answer. History keeps every revision; **Make this the newest** adds an old one again as a new revision.
- **Sync in the Studio** (`src/workspace.js`, `src/workspace-client.js`). A draft is shared about eight seconds after edits settle, on leaving the sheet, and when the page is hidden. Projects, start-up, reconnecting and returning to the page catch up: drafts already on the device move forward unless they hold unsent edits. Each device records its place per draft in a new IndexedDB store, `sync` (database version 3). That record never travels in backups or project files. **Share drafts from this device automatically** turns sending off per device. The shared trash keeps drafts on devices; **Delete forever** removes the shared copy and only the bytes no other project uses.
- **Who may do what** (`deploy/worker.js`). A founder sign-in reaches everything, as before. An Access service token reaches only `api/workspace/`, and only when its client id is listed in `STUDIO_AGENT_CLIENT_IDS`. Any other service token is locked out. An agent can add new projects only. It cannot add revisions to an existing project, restore, trash or delete, and it cannot set reviews, locks or review-log entries. It may carry the founder's over unchanged from a shared revision it names as its base, and the server compares them field for field. Changes need `X-Studio-Request: 1` and same-origin browser headers. Downloads are `application/octet-stream` attachments.
- **Not switched on, not shown.** Without the two bindings, or on `serve.mjs`, the start-up question gets a quiet `{"available": false}` and the Studio looks and behaves exactly as before.
- **Agents.** `studio-agent` gains `publish`, `pull`, `status` and `run --publish` ([studio-agent/README.md](../../studio-agent/README.md#shared-workspace-delivery)).
- **Guide.** The switch-devices task, two contextual notes, the quick reference and troubleshooting describe the shared workspace. PDFs rebuilt. Shell cache `wsh-studio-v12`.

**Switching it on** (needs founder authorization: it deploys and creates storage). Deploying this Worker creates the two Durable Object classes through the `v2-shared-workspace` migration; there is nothing to create by hand. To let an agent deliver: create an Access service token, add a Service Auth policy for it to the Studio's Access application, and put its client id in `STUDIO_AGENT_CLIENT_IDS` as `<client id>:Claude Code`. The client secret is never stored here. Removing the id locks that agent out at once.

### M6 Stage 2 test record

- `node --test test/*.test.mjs`: 259 tests, all passing. New: `test/workspace.test.mjs` (21: roles, agent scope, locked service tokens, quiet answer when off, same-origin rule, multi-part round trip, single storage, inert downloads, damaged parts, wrong hashes, SVG and HTML refused, missing parts, size and quota limits, expiry, publish and reopen, request ids, conflicts, history and restore, trash and delete forever with shared bytes kept, manifest checks, agent delivery, agent limits, reviews and locks with and without a base) and `test/workspace-e2e.test.mjs` (14 checks in the real Workers runtime: workerd through Miniflare, SQLite-backed objects persisted to disk, the Studio in Chromium as an iPad Pro 11 and an iPhone 13). The e2e test covers: agent delivery into Projects marked as the agent's, byte-for-byte opening, sharing between the devices, a conflict kept as two drafts, offline then reconnect, catching up, history and restore, trash and delete forever, a 60 MB picture byte for byte (0.9 s up and 0.4 s down locally), survival across a runtime restart, and no page errors. It runs when `WSH_MINIFLARE` points at an installed Miniflare. Miniflare is not a dependency; without it the test skips and says so.
- `node --test studio-agent/test/*.test.mjs`: 30 tests, all passing, including `studio-agent/test/workspace.test.mjs` (CLI delivery behind a stand-in for Access).
- Not tested: the hosted Studio, real Cloudflare Access with a service token, real iOS Safari, and real artwork. The workspace is not deployed.

## M6 Studio Bridge: panel guides

Founder decision [D-044](../../design/decisions.md), December 11, 2026, with the [v1.2 plan](../../research/studio-bridge-v1.2-plan.docx) and the [technical review](../../research/studio-bridge-v1.1-review.md). The Studio becomes a production guide before generation: an approved plan arrives as a prepared sheet that knows what every panel needs, writes every prompt and takes the pictures back.

- **Panel guides** (`src/panel-guide.js`; contract in the [Concept Engine README](../engine/README.md#panel-guides)). A guide sits beside its plan or is pasted from any chat. The checker names every problem in plain words against the real sheet. The library indexes each guide with its plan.
- **Prepare.** **New sheet for this plan** prepares from the plan's guide: layout, captions, notes, swatches, and the plan's required panels (`production.guide`). Without a guide the old inheritance still applies. The hardcoded COL-008 branch is gone; `projects/COL-008-overview-r01.json` stays as it was.
- **The generation order** (Artwork tool, nothing selected): the production state (Needs guidance, Generation ready, Artwork in progress, Review ready, over the existing readiness record), the generator, **Copy all prompts in order**, **Import in order**, and every picture with its canvas, what it waits for and whether it is placed. Shared pictures (plates) are used only where every panel keeps full export sharpness on the chosen generator; otherwise the panels are made one by one and the Studio says why. Where even a single picture cannot reach full sharpness (COL-008's tall transitions on ChatGPT, about 96%), the order says so.
- **The panel card** (a picture panel selected): purpose, picture number and canvas, references to attach, the plan passage, the prompt, **Copy prompt** and **Add artwork here**. A plate picture added to any of its panels is split into all of them.
- **Placing pictures.** Import in order fills the next pictures still waiting, in the order the files were chosen. A confirmation screen shows each file with its destination first. Everything placed is one undo; locked and approved panels keep their art; placed art is a draft.
- **Drawn panels.** A ruler or a plain "none" panel is drawn by the compositor from the guide and needs no artwork.
- **Asking a chat.** Plans → **Copy guide request** copies the rules, the sheet's panels and the plan text for any chat; **Paste a panel guide** starts a sheet from its reply. On an open sheet linked to a plan, the same paste attaches a guide without touching artwork or locked text.
- **Agents.** `studio-agent context` reports the guide and generation order; `scaffold` and `compose` prepare from the guide (`studio-agent/lib/context.mjs`).
- **Pilots.** COL-008 (22 panels: 15 ChatGPT pictures, two drawn panels) and T01 (33 panels: 18 ChatGPT pictures, every panel at full sharpness). A third plan is the founder's test of the paste route with a fresh chat.
- **Guide.** Fourth edition: the create-the-sheet task follows the guide-first routine, Quick Reference and a new contextual note match, PDFs rebuilt. Shell cache `wsh-studio-v13` lists the two new modules.

### Studio Bridge test record

Focused, per the proportionate-testing direction:

- `node --test test/panel-guide.test.mjs test/production.test.mjs`, `test/compose.test.mjs` and `test/guide.test.mjs` (the modules changed), all passing; `node validate.mjs`; `studio-agent/test/agent.test.mjs`, all passing after the scaffold records its layout.
- One local Chromium pass: COL-008 prepared from its guide shows Generation ready and 15 pictures, the ruler and the "none" panel drawn, Copy all prompts in order, the card for RAKING LIGHT, and a synthetic 1536 × 1024 plate confirmed and split into RAKING LIGHT and NEUTRAL LIGHT in one undo, with no page errors.
- Deployed December 11, 2026 (`d38fe7d`); the deploy workflow's checks passed. Not yet tested by hand: the hosted Studio on real iPhone and iPad, a real ChatGPT conversation, real artwork. Nothing generated.

### Studio Bridge founder acceptance and the clipboard fix

**Founder-confirmed passes,** December 11, 2026, on the founder's iPhone in Safari against the deployed Studio (`d38fe7d`): COL-008 prepared automatically; asset-specific captions, layout, specifications and placeholders; Generation ready; panel guidance; customized, copyable prompts; cross-panel consistency and sequencing; automatic splitting of a combined picture; Import in order; Undo after an import. Accepted for that scope; no repeat testing is needed.

**Defect found in the same test:** **Copy guide request** always showed "Copy failed" on the iPhone and copied nothing, on every plan, while **Copy prompt** worked. Cause, from the code: the request awaited the library, the sheet layout and the plan text (both fetched fresh) before writing to the clipboard. WebKit allows a clipboard write only while the tap is being handled, so by then both `navigator.clipboard.writeText` and the `execCommand('copy')` fallback were refused. Copy prompt builds its text synchronously inside the tap, which is why it worked. **Copy generation brief** had the same latent pattern when the library was not yet loaded.

**Correction:**
- `src/clipboard.js` copies ready text before any await, and hands text still being fetched to the clipboard inside the tap as a `ClipboardItem` holding a promise, which WebKit accepts and fills when the text arrives.
- The guide request is built once per plan and starts building when a plan opens, so it is normally ready before the tap.
- `src/text-viewer.js` adds **View guide request** (Plans, and the Artwork guide box): the whole request in a phone-sized sheet, selectable, with **Copy all**, **Select all** and **Save or share as a file**.
- Every Copy button now goes through one `copyText`. If a device refuses, the full text opens in that viewer by itself instead of a "copy it by hand" message. Copy generation brief uses the same route.
- Shell cache `wsh-studio-v14`.

**Focused evidence:**
- `test/clipboard.test.mjs`, five tests against a stand-in for WebKit's tap rule. It reproduces the old failure, then checks ready text, fetched text through a ClipboardItem, refusal with the full text returned, and a failed fetch.
- `test/panel-guide.test.mjs` checks the request is complete: the whole plan text, every panel and text field, the schema and the rules.
- `test/clipboard.test.mjs` and `test/panel-guide.test.mjs`: 18 tests, all passing.
- One local Chromium pass, as an iPhone 13 for the refused case. With the clipboard allowed, the copied request was 14,363 characters with BRD-001's whole plan, and Copy prompt still worked. With every clipboard route refused, the viewer opened by itself with the identical text, Copy all selected the whole text, View guide request showed the same, and Save produced `BRD-001-wordmark-r01-guide-request.txt`. No page errors.
- Emulation is not Safari: the founder verifies the fix on the iPhone. Deployed December 11, 2026 (`99bc550`).

**Founder-confirmed: the clipboard fix and the paste route,** December 11, 2026, on the founder's iPhone in Safari against the deployed Studio (`99bc550`), with screenshots as supplementary evidence. The founder reported: “Works successfully!”

- **Copy guide request** showed "Guide request copied", so Safari accepted the direct copy and the fallback viewer was not needed. **View guide request** also opened the full request (14,184 characters, BRD-002) with Copy all, Select all and Save or share as a file.
- **Third asset:** BRD-002-atmosphere-transition-r01 (Where Wonder Sleeps, atmosphere and opening transition), a plan with no guide in the repository. The request went into a fresh chat, and its reply went into **Paste a panel guide**. **New sheet from this guide** opened a prepared two-page BRD-002 sheet: the plan's captions and layout (static baseline, lantern low and high, six atmospheric layers and states, the eight-colour provisional D-031 palette, readability and atmospheric light), placeholders, and a generation order with ChatGPT canvases.
- The sheet reads **Needs guidance**, as designed. The chat left one item open instead of inventing it: the plan does not name the accepted opening-scene artwork, camera, toy arrangement or source layers that the baseline must match. The founder clarified that this scene is a new build, not missing art. It is BRD-002's own master vignette, planned in `BRD-002-bedroom-composition-r01`. The blueprint describes it in `design/title-screen.md` §7–8 under the shared BRD-002 code rather than its own ID. In the blueprint's order, wordmark and master vignette come first, modular layers next, then this atmosphere sheet. Its accepted master becomes the static baseline's reference. The static baseline is noted as about 73% sharp at 1536 × 1024.

Accepted for that scope: the clipboard defect is closed and the M6 Studio Bridge paste route is founder-confirmed. The BRD-002 guide lives on the founder's device; it is not a repository sidecar.

### Sunburst uses the panel guide

Founder request, December 11, 2026: the founder could not find the prompt Sunburst sends, and approved closing the gap where Sunburst ignored the panel guide.

- **Guided prompt.** In Generate, when For is a single panel that has generated or plate guidance, the package starts from that panel's guide prompt (`soloPanelPrompt` in `src/panel-guide.js`), followed by the numbered references actually sent. Sunburst sends each request on its own. Its version therefore asks it to follow the matching pictures where they are among the references, rather than "earlier in this conversation". It leaves out the ChatGPT attachment list and gives the panel's shape instead of a fixed canvas. A plate panel made on its own keeps its plate's subject, purpose and matches, and matches its plate partners. The whole sheet, a section, a drawn panel and every edit keep the plan-built prompt. ChatGPT prompts are unchanged.
- **Finding the prompt.** The Sunburst card now says which prompt it sends: the panel guide's for a named panel, one built from the plan, or the founder's edit. **See or change the prompt** opens the Prompt box, which is now labelled as used by Copy prompt and Sunburst. On a guided sheet without a guided panel chosen, it tells the founder how to choose one.
- **Guide.** Sunburst task step 1 updated; PDFs rebuilt. Shell cache `wsh-studio-v15`.
- **Tests (focused):** `test/panel-guide.test.mjs` (a new test: a guided plate panel, the whole sheet, a drawn panel, an edit and the unchanged ChatGPT prompt), `test/generation.test.mjs`, `test/generate.test.mjs` (Chromium, iPhone 13: the card's prompt line and the button that opens the Prompt box) and `test/guide.test.mjs`: 36 tests, all passing. No Sunburst request sent. The founder's own iPhone remains the acceptance device.

### Prompt refinement pass

Founder request, December 11, 2026: review every prompt the Studio produces for copies, errors and inconsistency between routes, and improve them.

- **Corpus.** `node tools/prompt-corpus.mjs out.txt` renders every route for every plan in the library: Generate for the whole sheet, a selected panel, a section and an edit; Copy generation brief; each guided ChatGPT picture; the guided Sunburst panel; the guide request. Before and after (99 prompts, 11 plans) are in [research/studio-prompt-refinement](../../research/studio-prompt-refinement/).
- **Selected panel or section without a guide** asked for the whole sheet. The plan's sheet brief led, the sheet standard and "every panel labelled" followed, and nothing said what the panel shows. Now the task asks for panel pictures only. The panels are listed with their captions and what they show: the guide's subject, or the plan passage for their section, stated once when several panels share it. The plan brief stays as labelled context, and the sheet standard is left out. The whole-sheet prompt is unchanged in shape.
- **Contradictions removed** from the shared wording (`concept-art/engine/generation-context.json`): the Folkcraft paragraph asked for labels and repeated the avoid list; the avoid list allowed "requested labels" and forbade dramatic lighting even in light panels. Labels now live only in the sheet standard. Every panel prompt states the no-text rule once (`NO_TEXT`).
- **Style lines** (`BRIEF_STYLE`) no longer carry their own text rule. The material style no longer forces flat, even light on panels that exist to show a form, an angle, a cutaway or a light.
- **Identity matching** ("match the approved identity reference exactly") is used only when a reference image goes with the prompt. Otherwise a shorter rule says not to redesign or add.
- **Smaller fixes:** the generic negative-space rule about limbs and hinges goes only to 3D sheets (the plan's own requirements still go everywhere); a plan requirement that only repeats the scale text is not printed twice; swatch names read as words (Midnight indigo, not MIDNIGHT INDIGO); Copy generation brief names each panel's caption and the guide's subject.
- **Unchanged:** approved plan text, panel guides, the ChatGPT order and matching, Sunburst behaviour.
- **Tests (focused):** `test/generation.test.mjs` (now checks the reported case), `test/panel-guide.test.mjs`, `test/production.test.mjs`, `test/batch.test.mjs`, `test/g5.test.mjs`, `test/generate.test.mjs` (Chromium), `studio-agent/test/agent.test.mjs`: all passing. Shell cache `wsh-studio-v16`. No generation.

## Experience Design (D-048)

Founder assignment, December 11, 2026 ([D-047](../../design/decisions.md#d-047--experience-design-workspace-and-guide-first-stopping-point), [handoff](../../design/experience-design-studio-handoff.md)). The founder authorized deployment.

- **Five families** on a new home shelf, "Experience design": `brand-identity@1`, `illustration-master@1`, `component-library@1`, `responsive-screens@1`, `motion-storyboard@1`. The six BRD purposes route to them in `PURPOSE_LAYOUTS`; earlier families and existing sheets are untouched. The layouts are generated data; the screen panels and the bedroom master keep their true ratios at the default arrangement.
- **Compiler** (`src/layout.js`), additive: a repeat may set `span`, and a panel or repeat may set `lettering: true`, copied onto its image slot.
- **Lettering exception** (`src/panel-guide.js`, `src/production.js`, `src/generation.js`): optional guide field `lettering` on lettering panels only, validated word for word against the plan entry. When the guide has lettering, the plan's full Markdown is fetched as well. Prompt routes (guided picture, Sunburst, Generate panels and sheet, Copy generation brief) quote the text exactly; every other picture keeps `NO_TEXT`. The avoid list now reads "invented characters and logos", so an approved wordmark is not forbidden as a logo.
- **Guide request** marks lettering, diagrams and optional sections and pages, lists the hide controls and recommends supplied artwork for vector, diagram and dimensioned UI panels.
- **Contracts**: `node tools/guide-contracts.mjs` writes the six exact guide requests and structured contracts to [design/experience-design/guide-contracts](../../design/experience-design/guide-contracts/); `--check` reports drift. Production methods and limitations: [Experience Design](../../design/experience-design/README.md).
- **Tests (focused):**
  - New: `test/experience-design.test.mjs`.
  - Changed modules: `layout`, `families`, `panel-guide`, `generation`, `production`, `batch`, `g5`, `register`, `sunburst`.
  - Chromium: `test/overflow.test.mjs` (all 24 families clean at default and maximum counts) and one smoke pass preparing all six BRD sheets and a pasted lettered guide.
  - Shell cache `wsh-studio-v17`. No generation, no guide authoring.

## Continuation record

- **Last completed checkpoint:** G5, artwork names, reference selection and plan-link integrity, with the third edition of the Founder's Guide, on top of G4 and M5. Revision: recorded as `studioRevision` in [guide/edition.json](guide/edition.json).
- **Tests:**
  - `node --test test/*.test.mjs`
  - `node validate.mjs`
  - `node tools/build-library.mjs --check`
  - `node tools/build-site.mjs`
- **Rule:** never send a real Sunburst request from an agent session.
- **Guide:** change the Markdown in `guide/`, then follow [Keeping the guide current](guide/MAINTAINING.md). `test/guide.test.mjs` fails until the PDFs are rebuilt.
- **G4:** accepted by the founder on December 10, 2026, after all seven acceptance checks passed on their iPad and iPhone.
- **G5:** implemented, integrated and deployed on December 11, 2026; awaiting the founder's check on iPad and iPhone (open BOT-023, import and name a picture, choose and reorder references, preview, rename, and confirm Handoff offers only BOT-023's plan).
- **M6 Stage 2:** the shared workspace is live on the hosted Studio (a read-only status check on December 11, 2026 answered available, with agent delivery enabled).
- **M6 Studio Bridge:** panel guides, deployed on December 11, 2026 with the founder's authorization (merge `d38fe7d`; the deploy workflow passed). Founder-confirmed on iPhone for preparation, prompts, splitting and import (see the acceptance record above). The clipboard fix (merge `99bc550`) and the third-asset paste route, BRD-002 through a fresh chat, were founder-confirmed on iPhone on December 11, 2026. The Studio Bridge is accepted for its tested scope. The BRD-002 atmosphere sheet follows the bedroom-composition master in the blueprint's order and uses it as its reference.
- **Experience Design (D-048):** families, lettering exception and guide contracts implemented and deployed on December 11, 2026. The six BRD guides are next; ChatGPT authors them from the contracts, then they are integrated as `concept-art/engine/plans/BRD-*-r01.guide.json` ([steps](../../design/experience-design/README.md#5-integrating-the-six-guides)). Stop before artwork generation.
- **Next:** the founder's G5 device check. Still open from M5: the founder's first paid generation, which is the M5 acceptance test. The steps are in the [Founder’s Guide](guide/founders-guide.md#your-first-sunburst-generation). After it, check the ledger's measured usage against the estimate and record it here.
- **Holds:** none in force. The Where Wonder Sleeps hold was released on December 10, 2026; its approved plans resume at 04B, first BRD-001-wordmark-r01, under the normal gates.
