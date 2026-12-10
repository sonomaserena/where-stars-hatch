# Where Stars Hatch — Concept Art Studio

Status: founder-approved plan, December 10, 2026. Implementation and deployment not yet verified or undertaken. The founder approved the full proposal and clarified that this is exclusively a separate internal creative application, with no player-facing features or game runtime integration. See [D-023](../../design/decisions.md#d-023--internal-concept-art-studio).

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
