# Where Stars Hatch knowledge library

Use this index to locate the current source, test or design record for a question. Start with the [field guide](snapshot/GUIDE.md) or open [Review.html](snapshot/Review.html) locally for offline search. No server or game installation is needed.

The initial edition preserves the reviewed files from [598befb](https://github.com/sonomaserena/where-stars-hatch/tree/598befb43bd12ac754ae72f76279b3b19ac3abab). Its review notes and verification describe that pre-integration snapshot. For the exact indexed revision of any edition, read `commit` in [knowledge.json](snapshot/knowledge.json). A later library commit will have a different ID.

## Finding evidence

| Question | Where to look |
|---|---|
| Which code handles an encounter? | [Play](snapshot/GUIDE.md#play) and the [runtime map](snapshot/GUIDE.md#runtime-map) connect rules to modules and tests. |
| Which asset reaches the player? | [Asset atlas](snapshot/ASSETS.md) separates references, editable masters and packed payloads. Check the current build file for changes. |
| Which D-number applies? | [Decision index](snapshot/DECISIONS.md) distinguishes project decisions from playable-slice history. |
| What needs editorial review? | [Compiler review](snapshot/compiler/REVIEW.md) lists extraction gaps. Flags do not establish game defects or asset approvals. |

For AI collaborators, read only the relevant entries. Use `topics[].paths` and `topics[].records` to reach source files and identities. Join `files[path].resource_id` to `resources[].id` in the [registry](snapshot/compiler/registry.json). Sheet subjects refer to Visual IDs. Use `imports` and `imported_by` for direct dependencies, including tests. These static links can omit dynamic loading. Verify against the current working tree, latest applicable founder decisions and active instructions before acting.

```sh
jq '.files["game/src/core/growth.js"].imported_by' knowledge/snapshot/knowledge.json
jq '.records["Visual/CH-34"]' knowledge/snapshot/knowledge.json
```

## Refresh on demand

From a clean, full checkout at the commit to index, use Python 3.11+ with the [pinned compiler](https://github.com/sonomaserena/Repository-Compiler/tree/80c9ac6bb2c29acea4520a40b78c0da47023b678) and its requirements. One-time setup for a new sibling checkout and isolated Python environment follows.

```sh
git clone https://github.com/sonomaserena/Repository-Compiler.git ../Repository-Compiler
git -C ../Repository-Compiler checkout --detach 80c9ac6bb2c29acea4520a40b78c0da47023b678
python3 -m venv ../wsh-library-env
../wsh-library-env/bin/python -m pip install -r ../Repository-Compiler/requirements.txt
```

Run the following from the game repository root. Omit `--apply` for a dry run. Use `--compiler PATH` if the compiler checkout is elsewhere.

```sh
../wsh-library-env/bin/python knowledge/refresh.py --apply
git status --short -- knowledge/snapshot
git diff --stat -- knowledge/snapshot
```

The command compiles and checks an external candidate, validates file hashes and references, then replaces only `knowledge/snapshot/` when requested. It never commits, pushes or deploys. Check the viewer, changed references and review queue before committing the entire snapshot, including both hidden manifests. The guide's editorial text carries forward and needs human review when behavior changes. Changed fingerprints invalidate compiler descriptions. A changed set of build payloads requires reviewing the asset mapping in [refresh.py](refresh.py).

The outer manifest lists all generated files. Repository Compiler keeps them in its raw inventory as generated paths and skips them during discovery. The game index excludes the entire `knowledge/` directory. Keep the library outside game and Studio build inputs. Library-only changes need no runtime deployment.
