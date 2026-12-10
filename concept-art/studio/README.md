# Where Stars Hatch — Concept Art Studio

Status: founder-approved plan, December 10, 2026. M1 complete. The standardized template system (D-024), the workspace (M2a) and the mobile workspace (M2b) are implemented. The Studio is hosted privately on Cloudflare behind Access (D-025), and the founder confirmed successful iPad and iPhone functional testing on December 10, 2026; see [M2b: mobile workspace and private hosting](#m2b-mobile-workspace-and-private-hosting). The founder approved the full proposal and clarified that this is exclusively a separate internal creative application, with no player-facing features or game runtime integration. See [D-023](../../design/decisions.md#d-023--internal-concept-art-studio) and [D-024](../../design/decisions.md#d-024--concept-art-studio-standardized-templates-and-workspace-architecture).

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

**Roadmap status, December 10, 2026.** The founder reaffirmed that the Studio is a comprehensive production workspace, with templates as one supporting part. The original milestone text above stands as approved; this is where each part has reached.

| Milestone | Status |
| --- | --- |
| M1 compositor | Complete and tested |
| Template system | Complete for four families; more families wait for production need (D-024) |
| M2a workspace core | Complete and tested locally: projects, autosave drafts, named revisions, locks, asset library, plan viewer, page tabs, layout controls, placeholder testing, installable offline shell |
| M2b usable Studio | Built and privately hosted: artwork-first layout, drag and pinch editing, crop editor, undo and redo, whole-device backup and restore, iOS share-sheet export. Founder-confirmed functional pass on both iPhone and iPad (December 10, 2026); accepted for reported test scope |
| M3 integration | Partly started: plans, briefs and coverage are visible read-only. Handoff packages, PDF and a Foundry test remain |
| M4 expansion | Deferred until needed |

| Module | Where it stands |
| --- | --- |
| 1. Asset Library | Registered artwork with checksums, thumbnails, folders, search and plan links; Foundry links not yet |
| 2. Concept Planner | Read-only plans with status, category coverage and copyable briefs; a new sheet can start from a plan |
| 3. Sheet Composer | Full: slots, layers, pages, layout controls, imports, library art, placeholders, exports |
| 4. Art Direction | Shared design tokens, bundled fonts, vector ornaments, four template families |
| 5. Revisions and approval | Per-slot history and restore, named project revisions, slot locks, separate plan, output and technical status text; no approval is ever automatic |
| 6. Production Handoff | Provenance in every export; packaged handoff waits for M3 |

## Immediate handoff

Next writer: M2b founder functional testing passed; M3 production handoff is the recommended next assignment when directed by the founder. Do not repeat accepted device tests. Read AGENTS.md, governance/branches.md and this README first. Run the tests before and after any change. Deployment, spending and game integration stay out of scope until the founder authorizes them separately.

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
| `templates/*.layout.json` | Four layouts: environment tree, ground cover, resident or companion, prop or object |
| `src/placeholders.js` | Placeholder art (tree, tuft, figure, object, diagram, detail), marked PLACEHOLDER, with known ground lines |
| `previews/*.png`, `tools/preview-blank.mjs` | Blank renders of every page, and the script that makes them |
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
- Revisions are kept per device. Nothing syncs between devices; move work with project files.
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
- Each device keeps its own drafts. Nothing syncs, so move work with backup or project files.
- Pinch on artwork scales it around the panel's own anchor, not exactly under the fingers.
- The phone sheet canvas is small in portrait because sheets are landscape; turn the phone or zoom in.
