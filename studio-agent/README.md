# Studio agent

The Studio agent turns a batch of founder-supplied artwork into a finished, editable Concept Art Studio sheet. It is the same tool for Codex and Claude Code: a Node command line that drives the Studio's own modules, so every sheet it makes uses the Studio's templates, typography, design tokens, validation, provenance and production package. The deliverable is one project file, `<id>.wsh-studio.json`, which the founder opens in the Studio with **Projects → Open a project file** and edits there like any other draft.

It works for all 18 template families. Nothing in it knows about a particular asset: what a sheet needs comes from the approved plan, the register and the family, and what goes where is written in a job file. BOT-023 is the first real sheet ([job](jobs/BOT-023-species-study-r01.job.json)).

Composing makes no network requests, spends nothing and deploys nothing. Only the shared-workspace commands below talk to the network, and then only to the founder's own Studio. It lives outside `concept-art/` on purpose: nothing here triggers the Studio or game deploy workflows. Decisions: [D-041](../design/decisions.md), and [D-043](../design/decisions.md) for delivery into Projects.

## What it will not do

- **Approve anything.** Every panel arrives as an unreviewed draft. Reviews, approvals, locks and readiness status belong to the founder in the Studio; a job that tries to set them is refused.
- **Invent content.** A missing picture stays an honest placeholder, and the report names what is needed. Captions and notes come from the plan or the job, never from guesswork.
- **Alter artwork.** Supplied files are embedded byte for byte with their SHA-256. Crops and placement are non-destructive project settings the founder can change.
- **Touch protected work.** Locked panels and approved panels are left alone when continuing from an earlier project; the result is a new child draft, never an overwrite.
- **Work without an approved basis.** A hold refuses the sheet; a plan that is not approved is composed with a warning the report repeats; a plan that does not match the sheet is refused.

## The workflow

1. **Know the sheet.** `node studio-agent/cli.mjs context <plan | assignment | code>` prints the plan and its status, the register assignment, holds, the standards to read, and every panel with its shape and the source size that keeps it sharp. Read the plan itself and the listed standards before going on.
2. **Look at the batch.** `node studio-agent/cli.mjs intake <folder | file.zip> --out <dir>` checks every file, refuses anything that is not a PNG, JPEG or WebP, finds duplicates, finds where each picture's subject sits, and draws numbered contact sheets (`intake/contact-NN.png`). **Open the contact sheets and look.** Mapping pictures to panels is visual judgment; filenames only help.
3. **Write the job.** Start from `scaffold <sheet> --intake <batch> --out job.json` or an existing job. Assign each picture to its panel, write the expectations from the plan, set captions where the plan gives them. Leave a panel's `art` at `null` when nothing in the batch fits.
4. **Run it.** `node studio-agent/cli.mjs run job.json --devices` analyses the batch, composes, opens the result in the Studio in Chromium as the founder would, measures every text box, verifies every source, checks the file reopens unchanged, opens it on emulated iPhone and iPad screens, and writes previews.
5. **Inspect and correct.** Read `report.md`, then open `previews/<page>.png` and `previews/<page>-panels.png` and look at every panel: is it the right picture, cropped sensibly, at a consistent scale, with nothing clipped? Fix the job and run again until the composition is right and the browser check passes. Add `--exports --package` on the last run to prove the Studio's own exports work.
6. **Deliver** the project file, with the report, to the founder. The founder looks at the pages and decides.
7. **Once she approves the sheet,** never ask her to approve its panels too (D-110). Write her words, the date and the shared project's id in the plan's review record, then run `node concept-art/studio/tools/record-approval.mjs PROJECT.wsh-studio.json` with the project she was shown. The Studio then counts every panel as approved. It refuses a project she didn't approve.

**Plans with a panel guide** ([D-044](../concept-art/engine/README.md#panel-guides)). `context` adds a `guide` section: each panel's mode, purpose and subject, and the generation order with canvases and plates. `scaffold` lays the sheet out as the guide does and fills each panel's `expect` from it, and `compose` prepares the sheet from the guide, so captions, notes, drawn panels and every prompt match what the founder sees in the Studio. A plate picture goes to each of its panels as a crop, as usual.

When artwork is missing, deliver anyway if the founder wants to see progress: the project opens with labelled placeholders, and the report's **Artwork still needed** table gives each missing panel's page, caption, shape, minimum size and what the plan expects. When more pictures arrive, add them to the batch and the job and run again; to continue from the founder's edited project, set `"base"` to that file and the result is a child draft that keeps their protected panels.

## Commands

| Command | What it does | Writes |
| --- | --- | --- |
| `context <sheet>` | Everything a sheet needs, as JSON | stdout or `--out` |
| `scaffold <sheet> [--intake PATH]` | A starting job with every panel listed and pictures pre-mapped only where a filename names exactly one panel | stdout or `--out` |
| `intake <batch> [--out DIR] [--no-browser]` | Inventory, refusals, duplicates, subject boxes, contact sheets | `intake.json`, `contact-NN.png` |
| `validate <job> [--intake PATH]` | Checks the job against its format, the family and the batch without composing | nothing |
| `compose <job> [--intake PATH] [--out DIR]` | Composition and static checks only, no browser | project, `findings.json`, `report.md` |
| `inspect <project> [--out DIR] [--exports] [--package] [--devices]` | Opens any project file in the Studio and reports what it sees | `findings.json`, `report.md` for agent-made projects, previews, exports |
| `run <job> [...]` | intake analysis + compose + inspect: the normal path | all of the above |

`<sheet>` is a plan id (`BOT-023-species-study-r01`), a register assignment (`BOT-023-species-study`) or an asset code. Output goes to `studio-agent/out/<project-id>/` unless `--out` says otherwise. `--actor NAME` (or `STUDIO_AGENT_ACTOR`) records which agent composed the sheet. `--layout JSON` gives `context` the job's layout options.

Exit codes: **0** done (the report says whether the sheet is complete); **1** refused, with the reasons on stderr and nothing written; **2** failure of the tool or the environment.

The `run` output folder holds `<id>.wsh-studio.json` (the deliverable), `report.md`, `findings.json` (machine-readable: verdict, missing panels, per-panel crop and fill, overflow with sizes, readiness, device checks), `intake/` and `previews/`, and with `--exports --package` an `exports/` folder with the 2× PNG pages, the PDF and the Studio's production ZIP.

## The job file

A job is JSON with `"format": "wsh-studio-agent-job"` and `"version": 1`. Unknown fields are refused, so a typo cannot silently do nothing.

```json
{
  "format": "wsh-studio-agent-job", "version": 1,
  "title": "What this run is",
  "plan": "BOT-023-species-study-r01",
  "assignment": "BOT-023-species-study",
  "family": "botanical-study@1",
  "base": "earlier-project.wsh-studio.json",
  "intake": "path/to/batch-folder-or.zip",
  "layout": { "hiddenSections": [], "hiddenPages": [], "counts": {}, "rowWeights": {} },
  "hiddenLayers": [],
  "artwork": [ { "id": "front", "file": "front-view.png", "name": "Front view", "origin": "founder batch 2026-12-12", "note": "" } ],
  "panels": {
    "species.turnaround.front": {
      "art": "front", "crop": "content", "pad": 0.06, "fit": "contain", "align": "center",
      "groundY": "content-bottom", "zoom": 1, "offset": { "x": 0, "y": 0 }, "feather": 0,
      "scaleGroup": "turnaround", "label": "FRONT", "sublabel": "0°", "expect": "What the plan asks for here"
    }
  },
  "text": { "footer.status": "BOT-023 · R01 · DRAFT FOR FOUNDER REVIEW" },
  "swatches": "plan",
  "notes": "Why the job is the way it is"
}
```

Paths are relative to the job file. `plan` or `assignment` identifies the sheet; `family` is needed only to override the register's choice (it warns). `base` continues from an earlier project as a child draft. `projectId` is optional; by default every run gets a fresh id, `<assignment>-agent-<date>-<time>`, because the Studio keeps drafts by id and a reused id would replace the founder's draft on import.

**Panels** are keyed by slot id (from `context`). `art` names an artwork id or is `null` for still missing. `crop` is `"full"`, `"content"` (the subject's box from intake analysis, plus `pad` as a fraction, default 0.04), a rectangle `{ "x", "y", "w", "h" }` in source pixels, or `{ "grid": { "rows", "cols", "cell", "trim", "gap" } }` for one cell of a contact sheet or grid. `groundY` is a 0–1 fraction or `"content-bottom"` to stand the subject on the panel's ground line. `scaleGroup` gives every panel in the group the same magnification, so a turnaround's views stay the same size. `hidden: true` hides an optional panel. `label` and `sublabel` set the caption slots. `expect` is what the panel should show; it travels into the report and the project record.

**Text** sets any text slot by id. **Swatches** is `"plan"` to use the plan's palette, or `{ "<slot>": { "name", "hex", "valueSource" } }`. A swatch name may use `\n` for two lines. **Layout** takes the family's own layout options; `context` lists them.

## Environment and intake

Node 22 or later. The browser half (intake analysis, inspection, previews, exports, device emulation) needs Playwright with Chromium, which both Codex and Claude Code cloud environments provide. Without it, `run --no-browser` still composes and checks statically, and the report marks the visual check **pending**: that is not a pass, and a sheet with a pending visual check is not delivered as finished.

The command refuses to run when the Studio's library index is stale against the canonical plans and register. Rebuilding it rewrites files under `concept-art/`, which deploy the Studio when pushed to main, so do it locally and never commit it without deployment authorization.

The batch can be a folder or a ZIP in the workspace: uploaded to the session, unpacked from a download the founder points to, or placed on a working branch. Keep batches in `studio-agent/intake/` (ignored by Git) or outside the repository. Limits: 64 MB a file, 1.5 GB a batch, 400 files, 80 megapixels and 16,384 pixels a side. SVG, HTML, HEIC and AVIF are refused; a HEIC from an iPhone needs exporting as JPEG or PNG first.

## Delivery

The project file embeds every picture, so it is large: 21 panels of real painted artwork come to roughly 70–180 MB. Measured on 2026-12-11 with incompressible synthetic pictures: a 96 MB project opened, verified and reopened unchanged in 3.2 s in desktop Chromium, and a 179 MB project in 5.4 s; both also opened on iPhone 13 and iPad Pro 11 emulation. Emulation runs with desktop memory, so a real iPhone or iPad may behave differently with the largest files; that has not been tested.

Deliver the file however the session can: as a download from the session, an upload to the founder's chosen storage, or on a working branch. Files over 100 MB cannot go into Git. Where the Studio's shared workspace is switched on, publish the draft instead: it then appears by itself in Projects on every device.

## Shared workspace delivery

```sh
export STUDIO_WORKSPACE_URL=https://<studio address>/concept-art/studio/
export CF_ACCESS_CLIENT_ID=… CF_ACCESS_CLIENT_SECRET=…   # the Access service token, from a secret store
node studio-agent/cli.mjs status                      # who you are to the Studio, and the space used
node studio-agent/cli.mjs run JOB.json --publish      # compose, check, and deliver into Projects
node studio-agent/cli.mjs publish PROJECT.json        # deliver a project file already made
node studio-agent/cli.mjs pull <project id> [--rev N] # a shared project as a project file, to continue from
```

A published draft lands in **Projects → Shared workspace** on the founder's iPhone and iPad, marked **From Claude Code** (or whatever label the founder gave the token). Pictures travel once each, are checked by SHA-256 on the way in and on the way out, and reopen byte for byte.

What an agent may do is narrow, and the server enforces it, not this tool. An agent can deliver new drafts only. It cannot change, restore, trash or delete an existing project; publish under a new id instead (composing does). It cannot add reviews, approvals, locks or review-log entries. A draft continued from the founder's sheet may carry the founder's reviews and locks only unchanged: `pull` the shared revision, compose from it as the job's `base`, and publish with `--base <id>@<revision>`. The server compares them with that revision field for field.

Credentials: the token is the founder's to create (Cloudflare Access → service token), and its client id must be listed in the Studio's `STUDIO_AGENT_CLIENT_IDS`. Keep the secret in an environment variable or a secret store, never in a file here. Where the session's network proxy injects the token, leave both variables unset. In a proxied environment run Node with `NODE_USE_ENV_PROXY=1`. Refusals exit 1 and send nothing further.

## Tests

```sh
node --test studio-agent/test/agent.test.mjs     # composition, refusals, protections, all 23 families (Node only)
node --test studio-agent/test/browser.test.mjs   # the Studio in Chromium: six families, intake analysis, overflow,
                                                 # incomplete sheet, devices, exports and package, a >50 MB project
node --test studio-agent/test/workspace.test.mjs # publish, pull, status and refusals against the Studio's Worker
```

The tests use synthetic pictures that say SYN on them; no concept art is involved.

## Limits and manual steps

- Mapping pictures to panels needs an agent that can look at the contact sheets; filenames rarely settle it.
- Whether the composed sheet is good is visual judgment. The tool measures overflow, clipping, under-filled panels and source resolution, and draws the previews; the agent must look at them.
- Without the shared workspace, the founder imports the file by hand (Projects → Open a project file). Either way the founder reviews every panel in the Studio. The agent cannot approve.
- Text widths are measured in Chromium. Safari's font rendering may differ slightly; the Studio's own check runs again on the founder's device when the sheet opens.
- Physical iPhone and iPad import of very large files is untested.
- Plans that give their panel arrangement as a table (BOT-023 does) still need an agent to read it and write the expectations; the tool does not parse plan prose.
- An empty panel's placeholder shows the family's generic wording (for example "Detail · BUD & BLOOM"), even when the job or the founder has given the panel a different caption ("BUTTON & MATURE CAP"). The wording is part of the Studio's template code, not the project, so the agent cannot change it; the same happens when a panel is renamed by hand. Fixing it is a small Studio change that would deploy the Studio, so it waits for authorization.
