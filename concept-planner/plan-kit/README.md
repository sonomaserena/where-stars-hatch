# Plan kit

The scripts for finishing a Concept Engine plan once its Markdown is written: they read the sheet family, build the panel guide and structured brief from the plan, run the Studio's own checks, and file the plan in the asset register. The plan rules themselves are in [the engine README](../../concept-art/engine/README.md); the skill that teaches the whole method is `concept-plan-writer` in The Skill House. Nothing here approves a plan, generates art or spends anything.

Everything goes through one command, run from anywhere:

```
node concept-planner/plan-kit/kit.mjs family FAMILY [--counts k=n,...] [--hide-pages a,b] [--hide-sections a,b]
node concept-planner/plan-kit/kit.mjs guide PLAN_ID
node concept-planner/plan-kit/kit.mjs check PLAN_ID
node concept-planner/plan-kit/kit.mjs register PLAN_ID [ENTRY_ID]
node concept-planner/plan-kit/kit.mjs finish PLAN_ID [ENTRY_ID]
node concept-planner/plan-kit/kit.mjs config-from-guide PLAN_ID
```

- **family** prints a sheet family's pages (which can be hidden), optional sections, repeating counts with their limits, and every picture panel id with its role, so the plan's arrangement can name real panels. A count whose section isn't optional can't be hidden: `architecture-documentation@1`'s seasons, for instance, go down to one but never away. Pass the counts and hidden pages you intend, to see the panels you'll actually have.
- **guide** reads the plan's `Exact Studio arrangement` bullets, `Palette` table and `Open items`, merges them with `configs/PLAN_ID.json`, and writes `PLAN_ID.guide.json` with the plan's current SHA-256, plus `PLAN_ID.json` (the brief) when the config has one. Run it again after every edit to the plan's Markdown.
- **check** runs the Studio checker against the compiled sheet, compiles the brief, confirms every pinned reference exists at its commit, and confirms the Studio library indexes the plan as approved with a matching checksum and the sheet comes out `generation-ready`. It exits 1 on any failure.
- **register** adds the plan's `.md` to its assignment's `planPaths` in `design/asset-register.json` (the entry id defaults to the plan id without `-rNN`), keeping the file's formatting and refusing any other change. The register lists only the Markdown; the Studio finds the brief and guide beside it.
- **finish** does guide, check and register, then rebuilds the Studio library index and runs `concept-art/studio/test/layout.test.mjs`. New artwork also needs `python3 concept-art/studio/tools/build-thumbs.py`. The commit is yours.
- **config-from-guide** writes a config that reproduces an existing guide, for revising an older plan.

`render_model_views.py` is separate: Blender clay renders of a GLB from four sides, used for the hatchling model views.

## Panel bullets

The guide's panels come from the plan, one bullet per picture panel, each on one line:

```
- **Front** (generate; `identity.turnaround.front`): The fox Budling sitting, facing straight on, …
- **Open front** (supplied; `identity.clearance.open-front`): Front outline in an open pose, …
- **Floor plan** (supplied, wide; `elevations.plan.floor-plan`): …     words after a comma are ignored
- **Height ruler** (drawn ruler; `identity.scale.lineup`): …             drawn ruler | drawn none
- **Spring** (plate seasons; `states.seasons.season-1`): …               cells of one shared picture; needs config.groups.seasons.subject
- **Unused** (hidden; `identity.details.detail-3`): …                    only for panels the sheet doesn't require
- **Production notes** (`variations.production-notes.text`): …           no mode: fills a text field
```

The label becomes the caption and the purpose; the text after the colon becomes the subject. A bullet that looks like a panel but doesn't parse is an error, not silently skipped. Notes like `- **Materials**: eight swatches, §5.` are ignored.

## Configs

`configs/PLAN_ID.json` holds what the plan doesn't say panel by panel. [CH-34-turnaround-r01.json](configs/CH-34-turnaround-r01.json) is the worked example; it rebuilds the committed guide and brief byte for byte.

| Field | What it is |
| --- | --- |
| `plan`, `family` | The plan id and family key, e.g. `character-turnaround@1` |
| `layout` | `counts`, `hiddenPages`, `hiddenSections`, `rowWeights`, as `family` reported them |
| `consistency` | The one paragraph every generated panel shares; also the brief's `identity` unless `brief.identity` is set |
| `references` | `{id, path, role, required}` for every image a panel may cite |
| `defaults` | Per mode: `references`, `exclude`, and for `generate` a `match` anchor (every other generated panel matches it) |
| `panels` | Per-panel overrides of any guide field; `null` removes a field |
| `text` | Sheet text fields: title, kicker, sidebar texts, notes |
| `swatches` | Omit (or `"palette"`) to take the plan's palette table in order; the table must have exactly `layout.counts.materials` rows. Or give the swatches explicitly |
| `open` | Omit to take the plan's Open items (`Blocking:` items block generation), or give them explicitly |
| `from` | The plan passage panels cite; defaults to `CODE-purpose plan §4` |
| `groups` | `{subject, purpose}` for each plate group |
| `brief` | The brief's fields. `references` lists source paths, pinned to `sourceCommit` (a full id, or a short one present in this clone) |

## Tests

`node --test concept-planner/plan-kit/test/*.test.mjs`. Besides the unit cases, it rebuilds every committed guide whose plan uses panel bullets (36 across seven families when written) and every saved config, byte for byte.
