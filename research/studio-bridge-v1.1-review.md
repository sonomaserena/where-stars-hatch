# Universal Studio Bridge v1.1 · pre-implementation technical review

**December 11, 2026 · technical review only.** Assessed against main at `fc842b4a5ab9dbb45ba410d0c48d420d45c17d0c`. Nothing was implemented, deployed, generated or spent. This record is for founder review; it authorizes nothing.

**Evidence.** Code and records read at that commit: `AGENTS.md`, `governance/branches.md`, `design/decisions.md` (D-035 to D-043), the [Studio README](../concept-art/studio/README.md), [studio-agent](../studio-agent/README.md), the [M6 interoperability record](studio-m6-agent-interoperability.md), the [Concept Engine](../concept-art/engine/README.md), the approved [COL-008 plan](../concept-art/engine/plans/COL-008-overview-r01.md) and the Studio and agent source. Measured in this session: Studio tests 245 pass and 1 skipped (the Miniflare end-to-end test); agent tests 13 of 13; `governance/check.py` agrees with the branch register; `studio-agent context COL-008-overview-r01` lists the sheet's 22 image panels with their shapes and minimum pixel sizes; one read-only `GET api/workspace/status` on the hosted Studio returned HTTP 200, `available: true`, role `agent`, actor `Claude Code`, 4 projects and 49 MB of the 4 GB limit. Not tested: physical iPhone or iPad, the founder's ChatGPT and Claude accounts, or current vendor connector entitlements.

## 1. Executive assessment

The product direction is right, and v1.1's central change is the right one: the sheet should be a working instruction set before any picture exists, with each panel knowing what belongs in it and how to ask for it.

The implementation plan, though, is written as if the bridge still has to be built, and most of it already exists. The shared workspace the spec treats as a prerequisite is deployed and answering agent requests. The Studio already writes a copyable brief for any single panel, with its shape and the pixel size it needs. M5's generation package already targets one panel or one section. The editor already imports a picture straight into the selected panel, splits a plate into several panels, and reads readiness. The CLI already composes all eighteen families from a job file and checks the result in a real browser.

What is genuinely missing is narrow: **there is no place for asset-specific, per-panel generation guidance to live.** Today a panel's prompt is either generic, assembled from section-level plan fields, or written by hand. COL-008 shows the second case plainly. Someone built its prepared sheet as a repository project, and the Studio opens it through a hard-coded `if (planId === 'COL-008-overview-r01')` branch in `app.js`. That is the manual work the founder wants gone, and it does not scale past one sheet.

My central recommendation is to give that guidance a home beside the approved plan, in Git, as a small structured **panel guide** file. The ordinary chat that already writes and saves plans through the GitHub connector writes the guide in the same conversation. A commit under `concept-art/` already redeploys the private Studio and rebuilds its library, so the guide reaches the founder's iPhone and iPad with no new service, credential or endpoint. In the Studio, **Prepare from approved plan** compiles the guide into an editable sheet, and each panel's prompt is assembled deterministically from the guide's words plus the facts only the Studio knows: geometry, generator canvas, palette and shared canonical rules.

That route delivers ordinary-chat interoperability inside M6-A, at zero cost, without waiting for a private API, OAuth or MCP. Those become optional later layers, to be built only if the pilot shows a manual step they would remove. On that basis I recommend reordering and shrinking the milestones (section 6) and amending the spec in eleven places (section 9).

## 2. Existing functionality and opportunities for reuse

| Capability the spec asks for | What already exists | Where |
|---|---|---|
| Resolve approved plan, assignment, family, holds | Plan index with status and checksums, register assignment, layout family, holds, prerequisites; refuses held sheets | `library/production.json`, `production.js`, `plan-link.js`, `holds.js`, `studio-agent context` |
| Start a sheet from a plan | `inheritFromPlan`: identity, plan link, title, sidebar excerpts, swatches, proposed requirements | `production.js`, `app.js` `newSheetForPlan` |
| Per-panel prompt with shape and pixels | `panelBrief` (one panel, a group or a section), `allBriefs` for every empty panel, Copy brief | `production.js`, `batch.js` |
| Full generation package | Plan brief verbatim, layout, canonical context, palette, references in a numbered order, per panel or section, Copy prompt and ZIP | `generation.js` (M5), `engine/generation-context.json` |
| Return art to the same slot | Import image into the selected panel; choose from library; batch fill in order; split a plate by grid | editor in `app.js`, `batch.js` |
| Provenance of returned art | Generated-artwork record with prompt, references, plan and checksum; import records intended panels | `generation.js` `artworkRecord` |
| Readiness and blockers | `readinessReview` with counts, blockers and checks | `production.js` |
| Layout flexibility | Per-family counts, hidden sections and pages, row weights | `layout.js` `layoutControls` |
| Structured job, validation, refusals | Agent job v1: unknown fields refused, approvals refused, protected panels kept, child drafts | `studio-agent/lib/job.mjs`, `compose.mjs` |
| Browser checks | Text overflow, checksums, round trip, emulated iPhone and iPad, exports | `studio-agent/lib/inspect.mjs`; the Studio's own checks on open |
| Shared drafts and agent delivery | Deployed and live: immutable revisions, conflict-safe, idempotent, agent may add new drafts only | `deploy/workspace.js`, `studio-agent publish` |
| Founder approval gates | Reviews, locks and approvals are human-only, enforced in the Worker | `deploy/worker.js`, `workspace-core.js` |

Three of these deserve emphasis because the spec plans to rebuild them. `panelBrief` is already the per-slot prompt, lacking only asset-specific words. Grid splitting of a plate is already the strongest consistency tool the Studio has (section 5). And M6 Stage 2 is not "to complete or reconcile": the branch register records it as deployed on December 11, and the live status call confirms it, agent token included. The Studio README's continuation record still says it is not on main, which is stale and should be corrected at the next Studio change.

## 3. Strengths of the proposal

The spec keeps intelligence and authority in the right places. Chat models interpret plans; deterministic software compiles, validates and renders; the founder alone approves. It forbids embedded inference, a second model subscription and agent approval endpoints, and it insists that missing art stays an honest placeholder and that unchecked composition is labelled as such. Those are the same lines the Studio and agent already hold, and the spec carries them forward faithfully.

It is right to separate plan approval, generation readiness, artwork approval and production clearance, and right that readiness grants no spending. Its required slot record is a good list: purpose, traceability, geometry, a standalone prompt, references, dependencies and later artwork provenance. The insistence on stable slot IDs, pinned plan revisions and refusing stale input is correct. And it asks for measurement (founder interactions, prompt corrections, misassigned images) rather than promising speed. Founder-facing efficiency should be judged that way.

## 4. Weaknesses, risks and missing considerations

**It rebuilds the bridge that exists.** M6-C opens with reconciling a deployment that is live, and the build sequence puts a typed-command layer, private API and ten tools ahead of the outcome the founder needs. Each layer is maintenance. The M6 research record estimated 2 to 6 hours a month for sync and connector upkeep alone, before any OAuth gateway.

**It ignores the channel the founder already uses.** Plans reach main today from chat: COL-008 r01's own record says it was planned in chat, saved with the compiler not run and verified by reading it back from main. Which chat client wrote it is not recorded, so both clients' write access should be confirmed in the pilot. A guide is another small text file of the same kind. The spec's portable paste and MCP routes solve a delivery problem this channel already solves for any chat with the connector.

**It places prompt authorship after approval without saying how that fits the gate.** If a chat writes 22 new prompts after the plan is approved, that is a new creative layer no one has reviewed. The Engine already has the right rule: a generation agent "may clarify wording and organize the visual prompt without altering approved artistic choices, panel coverage or production constraints." The guide should be held to exactly that, with each panel citing the plan passage it comes from. For new plans, the guide should be written with the plan and approved together.

**It asks the model to decide panel sizes.** A chat cannot know a panel's box, and should not try. Geometry, aspect ratio and minimum pixels come from the compiled layout, and the Studio already computes them. The model should write what needs judgment: what the panel shows, why, and what it must match.

**It assumes the generator can produce any shape.** ChatGPT and Sunburst produce a handful of fixed canvases: square, 3:2, 2:3 and 16:9. COL-008's transition panels are tall 1:2.73 strips needing 586 × 1,598 px for 3× export. The tallest canvas, 1,024 × 1,536, cropped to that shape yields 563 × 1,536, about 96 % of the target. Nothing in the spec chooses the canvas, tells the generator where to keep the subject inside it, or reports when the target is out of reach. The compiler should do all three and report "about 2.9× export" rather than block.

**It treats the template's flags as the plan's requirements.** The surface-study family marks STATE 2–4 and TRANSITION 2–6 optional, while COL-008's approved plan requires all four states and all six transitions. A guide must record plan-required status per panel, or the readiness gate will pass a sheet that is missing approved coverage.

**It assumes every panel is an image prompt.** COL-008 has 22 image panels. The RULER is a scale diagram the Studio could draw exactly; EMISSIVE is, by the plan's own words, "none" for every textile. Generating pictures of a ruler and of nothing wastes the founder's image allowance and invites invented detail. Panels need a mode: generate, part of a plate, drawn or supplied by hand, or hidden.

**It relies on dependency chains for consistency.** "The Side view must use the same specimen as the Front" is hard to achieve across separate generations, and harder on a phone where re-attaching earlier images is fiddly. The more reliable tool is to generate matched panels together as one plate and split it, which the Studio already does. RAKING and NEUTRAL LIGHT are the same samples with only the light changed: one 3:2 plate split in two gives 768 × 845 px per panel against 561 × 618 needed. The five map diagrams on one 16:9 plate give 409 × 589 each against 403 × 579. The four states in a row on a 16:9 plate reach about 93 % of their 3× target. By this estimate, plates plus two drawn panels cut COL-008 from 22 generations to about 13, with better matching. The trade-off is resolution, which the compiler should report per panel.

**One portable format for preparation and artwork return does not suit ordinary chats.** An ordinary chat cannot know the checksums or library IDs of images the founder saved to Photos; those images enter through the Studio, which is where they acquire identity. Job-based artwork return makes sense for coding agents, which already have it in agent job v1. For chats, return should happen in the Studio.

**The case for MCP and a private API is weaker than the spec assumes, for now.** Claude chat does not generate images, so a Claude connector's main value would be writing drafts, which a guide commit already does. Whether a ChatGPT Plus app can take a generated image's original bytes, write to a private service, and do so on mobile all remain unverified, as the M6 record says. Hosted clients cannot send Cloudflare Access service-token headers, so the spec's own design needs an OAuth front door: new attack surface on a private, founder-only service. None of that is a reason never to build it. It is a reason not to build it before the cheaper path has been measured.

**Gaps the spec does not cover.** What happens to a guide when its plan is revised (it must pin the plan's checksum and go stale, not silently apply). Recording which prompt, at which revision, produced each returned picture (`artworkRecord` has a prompt field; the slot path should fill it). Prompt length on a phone: M5 packages may reach 32,000 characters, while a per-panel prompt should be compact enough to paste into ChatGPT on an iPhone, which in practice means a few thousand characters at most. Image allowances on a ChatGPT subscription, which plates also relieve. The fate of the hand-built COL-008 project and the hard-coded branch. Deploy coupling: every guide commit redeploys the Studio, which is acceptable but means a malformed guide must produce a visible finding, not a failed deploy.

**Smaller points.** The new state model duplicates `readinessReview`; it should be a view over it, with the founder-facing names the spec proposes. "Flexible sections and panel geometry" is open-ended; the Studio's real controls are counts, hidden sections and pages, and row weights, and free-form geometry would be a template-engine project. Where a family does not fit a plan, that should become a template revision request. Exit gate B bundles chat output, device import, generation, return and invalid-job tests into one gate, so a single failure stalls everything; the gates should follow the smaller steps below.

## 5. Recommended improvements, with rationale

**A panel guide beside the plan.** Add a sidecar file, `concept-art/engine/plans/CODE-purpose-rNN.guide.json`, that pins its plan by ID and checksum, names the family and its layout options, and gives each panel its caption, sublabel, plan-required status, purpose, the plan passage it comes from, its mode, the asset-specific subject text, what it must match, its references and its place in the generation order. Text slots and swatches can come from the plan as `inheritFromPlan` already does, overridden only where the guide says so. Keeping it separate leaves the approved plan file and its approval commit untouched, and keeping it in Git makes it canonical, versioned and readable from any chat with the connector. A COL-008 panel might read:

```json
"surface.light.raking": {
  "label": "RAKING LIGHT", "required": true, "mode": "plate", "group": "light-pair",
  "purpose": "Show stitch, loop, twist and nap relief under low-angle light.",
  "from": "Plan §3, page 1: RAKING LIGHT and NEUTRAL LIGHT",
  "subject": "The same seven samples in plan order, light from the upper left at a low angle so relief casts soft shadows.",
  "match": "surface.repeat.flat"
}
```

**Compile prompts in the Studio.** A pure function beside `panelBrief` builds each copyable prompt from the guide's subject, the match instruction ("use the samples from the FLAT REPEAT picture earlier in this conversation; attach it if starting a new chat"), the chosen canvas and framing, the destination style line already in `BRIEF_STYLE`, the palette, the shared canonical context and the exclusions. Because it is a pure function, the browser, the CLI and any later MCP use the same output. Shared rules stay in one place, `generation-context.json`, instead of being copied into 22 prompts that drift.

**Plates and panel modes as first-class.** A guide group names its panels, its grid and one prompt; the compiler picks the canvas and reports the pixels each panel will get; the founder imports one picture and the existing grid split fills the group. Drawn panels carry a note and no prompt, and do not block generation readiness.

**Return in place.** The panel card that shows purpose and Copy prompt also offers **Add artwork here**, which is the editor's existing Import image. In the ordinary flow (copy, generate, save, add), the panel is known, so no mapping is needed. AI mapping becomes the bulk fallback, already served by the agent's intake.

**One ordered manifest.** "Copy all prompts in order" gives the founder one document to work through in a single ChatGPT conversation, plates first, so later panels can point back to earlier pictures in the same conversation. That is how consistency is practically maintained on a phone.

**Paste as the universal fallback.** A **Paste a panel guide** box in the Studio accepts the same JSON for any chat without repository access, runs the same validator, and saves a local draft. That is the whole of M6-B for ordinary chats: one format, two ways in.

**Reuse readiness.** Add a guide dimension to `readinessReview` (guide present and current, every plan-required panel covered, no unresolved facts) and present the spec's states as labels over it. Text fit is already checked when the sheet opens on the device.

**Retire the one-off.** Generalize `newSheetForPlan` to use a plan's guide, falling back to today's inheritance when none exists, and remove the hard-coded COL-008 branch. The prepared COL-008 project stays in the repository as evidence.

**Let coding agents share it.** `studio-agent scaffold` reads the guide, so a coding agent's job starts with the guide's captions and expectations. That keeps one guide format, with the agent job still the format for placing artwork.

**Defer the service layer until it earns its place.** After the guide pilot, list the founder's remaining manual steps. Build a private API and MCP only against a named step, Claude's remote connector first if any, read and new-draft scope only, behind the OAuth arrangement the spec describes, and reviewed before exposure.

## 6. Recommended implementation sequence

1. **Guide and compile.** Guide schema and validator; compile function; Prepare from approved plan uses it; the library build indexes guides and reports findings without failing the deploy; panel card with purpose, prompt, references, order, Copy prompt and Add artwork here; Copy all prompts in order; plates and modes; the hard-coded branch removed. Pilot guides for COL-008 and for T01-species-turnaround-r01 (approved, environment-tree family, no artwork yet), checked first for any conflicting active assignment. Help and the Founder's Guide updated together, as G4 requires. This changes `concept-art/`, so integrating it deploys the Studio and needs the founder's deployment authorization.
2. **Founder pilot on device.** In a fresh ordinary chat: "Write the panel guide for COL-008 from its approved plan." The chat commits the guide; the Studio redeploys; the founder taps Prepare, copies a prompt, generates in ChatGPT, saves, and adds the picture to the same panel, on iPhone and iPad. Do the same from the other chat client. Measure founder touches, corrections and repeat work against the spec's efficiency targets.
3. **Paste fallback and agent scaffold.** Paste a panel guide; `scaffold` reads guides. Small, and justified even if step 2 passes on both clients, because it covers other LLMs.
4. **Artwork return refinements.** Prompt revision recorded with each returned picture; plate import directly from a guide group; guide revisions that touch a filled panel reopen only that panel's checks.
5. **Several sheets.** Because guides are per plan, "Prepare every sheet with a current guide" in Assets covers most of M6-F, with each draft saved separately.
6. **Direct connectors, only if step 2 leaves a named manual step.** Private read and new-draft API over the existing workspace, then one hosted client at a time, each with its own pass/fail record, as the spec's M6-C and M6-D describe.

## 7. The smallest viable implementation

Step 1 alone, roughly: the guide schema and validator, one compile function, the generalized Prepare, the panel card with Copy prompt beside the existing Import image, the ordered manifest, and a hand-written COL-008 guide derived strictly from the approved plan. All of it reuses `inheritFromPlan`, `panelBrief`, the layout compiler, the grid split and readiness. There is no new service, storage, dependency or credential, and nothing touches approvals. My estimate is two to four engineering days including tests and the guide update; that is an estimate, not a commitment.

The founder's routine then becomes: ask the chat for the guide (or approve a new plan that already has one); open Projects or Assets and tap Prepare; work down the panels, copying each prompt into ChatGPT and adding each picture back to the panel it came from; review. Template formatting, caption writing and prompt drafting leave the founder's hands, which is the relief the spec is after. Saving each picture from ChatGPT and adding it to its panel remains a manual step until a later stage proves a direct transfer works.

## 8. Essential, beneficial and unnecessary

**Essential.** A durable per-panel guide pinned to the approved plan. Deterministic prompt compilation using Studio geometry and canonical context. Plan-required status per panel. Panel modes, including plates. Copy prompt and add artwork from the same panel card, usable on a phone. A generation-ready check built on readiness. Reading the guide from Git so ordinary chats can deliver it. Every existing safeguard: holds, the plan gate, human-only approval, protected panels, honest placeholders.

**Beneficial.** The paste fallback. The ordered prompt manifest. Scaffolding agent jobs from guides. Prompt provenance on returned art. Batch Prepare across sheets. Writing guides together with new plans so they are approved at once. Template revisions where a family does not fit a plan.

**Unnecessary now.** Reconciling Stage 2, which is done. A ten-tool command surface before there is a caller for it. One portable format carrying artwork back from ordinary chats. AI mapping of artwork in the routine flow. Free-form panel geometry. A separate production state machine. A private API, OAuth gateway and MCP adapters ahead of a measured need. Each may become worthwhile; none should precede the guide pilot.

## 9. Proposed amendments to v1.1

1. **Spec 02, Scope and baseline:** record that M6 Stage 2 is deployed and serving agent requests (verified December 11, 2026) and is a foundation, not a prerequisite.
2. **Spec architecture page, One engine, multiple interfaces:** add the GitHub connector as the first bridge for ordinary chats; the panel guide in Git is the domain contract's first carrier; private API and MCP are later adapters of the same contract.
3. **Spec 03, Delivery priorities:** reorder as guide and compile (with chat delivery through Git), founder device pilot, paste fallback, artwork return refinements, several sheets, then direct connectors only on measured need.
4. **M6-A:** replace "compile an asset-specific layout" and "determine panel sizes" with "compile the guide against the family's existing layout options; geometry, canvas and pixel figures come from the Studio." Retire the hard-coded COL-008 branch.
5. **Required slot record:** add plan-required status independent of the template, panel mode (generate, plate, drawn, hidden), plate group, plan passage cited, chosen generator canvas and achievable export scale.
6. **Authority:** guides may organize and clarify only, under the Engine's generation-agent clause; anything that changes approved content needs a plan revision. New plans should include their guide at approval.
7. **Consistency:** prefer plates for matched panels and a single generation conversation per sheet; use explicit reference dependencies where plates cannot apply.
8. **M6-B:** narrow to the panel guide with two ways in, Git and paste; artwork return from ordinary chats happens in the Studio; agent job v1 remains the artwork format for coding agents.
9. **Production state model:** define the four states as labels over `readinessReview`, not a separate model.
10. **M6-C and M6-D:** make them conditional on step 2's findings, with any build starting read-only plus new drafts, one client at a time.
11. **Exit gates:** split gate A into "guide compiles to a generation-ready sheet" (no device) and "founder device pilot" (physical iPhone and iPad, both chat clients); fold the rest of gate B into the paste step.

## Next decision

The founder's decision is whether to adopt the guide-first route and these amendments. If approved, the next action is step 1, whose integration deploys the Studio and so needs the founder's deployment authorization under the existing gate. No other approval, spending or credential is needed for it.
