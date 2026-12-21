# Plan kit (working scripts, not yet a tool)

These are the scripts Claude Code used on 2026-12-20 and 2026-12-21 to write the cottage plans and the companion redraw plans (CH-04 to CH-09, CH-28 to CH-35). They were saved here from a session scratchpad so the next session can turn them into a proper skill. They work, but they are rough. Several have hard-coded paths and plan IDs, and they all expect to run from the repository root.

- `make_turnaround.py <config.py>`: writes a plan's brief (`.json`) and panel guide (`.guide.json`) from its Markdown plan, for `character-turnaround@1`. It parses the panel bullets in "### 4. Exact Studio arrangement" with `^- \*\*(.+?)\*\* \((supplied|generate)(?:, wide)?; `([^`]+)`\): (.+)$`. The configs in `examples/c0*.py` and `examples/c34.py` show its inputs.
- `check_guide.mjs`: runs the Studio's own guide checker on one plan. It is hard-coded to `FUR-012-correspondence-r01` and `object-turnaround`; copy it and swap the plan ID and family with sed. Expect `validate { errors: [], warnings: [] }` and `generation-ready`.
- `register_plan.py <entryId> <planId> <referencePath>`: adds `planPaths` to an asset-register entry right after its `referencePaths`. For entries without `referencePaths`, the session inserted after `"status"` by hand.
- `render_model_views.py`: Blender (Cycles, CPU) clay renders of a GLB from four sides, used for the hatchling model views.
- `examples/`: the generators for the expression sheets (`expression-sheet@1`, cloned from the approved CH-04 r02 guide) and system studies (`system-study@1`), and the turnaround configs.

After any change to a plan's Markdown, regenerate its guide, because `planSha256` must match. When new artwork or plans land, rebuild the Studio library (`node concept-art/studio/tools/build-library.mjs`, plus `python3 concept-art/studio/tools/build-thumbs.py` for new images), or `concept-art/studio/test/layout.test.mjs` fails.
