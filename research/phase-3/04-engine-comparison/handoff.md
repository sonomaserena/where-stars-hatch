# Engine comparison handoff

**Written:** December 5, 2026, by Claude Code, after closing P3-04D. Branch `claude/hopeful-hamilton-7ljqh5`, started from `claude/relaxed-allen-okxr81` at `c0bbdb2`. Read the branch head, which includes this file, and start any new session's branch from it. The branch is 24 commits ahead of `main` and has not been merged; merging needs the founder's say-so.

## Where things stand

Every round of the engine comparison is closed. Each record has its evidence, hashes and limits.

- **P3-04A, planet doll test:** accepted. The same doll on the same walkable planet in PlayCanvas and Babylon.js, run three times on iPhone. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames), and Babylon.js readied the doll faster. [Record](P3-04A-planet-doll.md).
- **P3-04C, Busy planet:** complete. Twice the trees and two more wandering dolls, 716k triangles. PlayCanvas 39.4 fps with 3.5% slow frames, Babylon.js 35.1 fps with 13.0%. This pointed at the doll's weight. [Record](P3-04C-busy-planet.md).
- **P3-04B, the jog:** accepted. A light, springy jog authored for the doll, with feet planted at 2.0 m/s. The founder found the pace about right, the feet planted and the walk–jog change smooth. [Record](P3-04B-jog.md).
- **P3-04D, a slimmer doll (issue #7):** accepted as the test doll. A half-weight version (101,974 triangles against 195,675), with the face kept at full detail and clips, rig and textures unchanged. The founder saw no difference. Three slimmer dolls on the Busy planet ran at 55.9 fps in PlayCanvas (0.0% slow frames) and 47.4 fps in Babylon.js (0.1%). That's not a same-session before-and-after, but the gain is large and consistent in both engines. [Record](P3-04D-slimmer-doll.md).
- **What the comparison has shown.** PlayCanvas gave steadier frames in every round. Babylon.js prepared the doll faster in every round. Both looked and felt fine to the founder, and neither had errors. The doll's weight mattered more than the engine. The standing research ordering is PlayCanvas lead, Babylon.js alternate. No engine is selected, and Gate 2 stays open.
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796457311-57ea`, build `planet-ae9e333378`, 16,254,438 bytes, 523 KB under the host's 16 MiB page limit. It carries both dolls (slimmer and as now), both engines, the Busy and plain planets, and the jog.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Not authorized:** engine selection, production use of any doll candidate, production texture budgets (issue #7 stays open for those), spending, deployment, and merging to `main`.

## Next task

Write the Gate 2 engine-comparison closeout, then bring the founder one consolidated decision.

1. **Closeout.** Add `research/phase-3/04-engine-comparison/closeout.md`: a short consolidated assessment of P3-04A–D. Cover what was compared, the phone results side by side, what the founder saw and felt, what was measured against what was inferred, the negative results, and the remaining measurement gaps. Those gaps include no same-build before-and-after for the slimmer doll, one phone only with its thermal state uncontrolled, and Godot Web not in this pair. Link the records rather than repeating them. Update `research/phase-3/README.md` to point at it.
2. **Decision for the founder.** Ask in plain words, with a recommendation and a default, in one message:
   - **Engine:** recommend PlayCanvas as the engine for the next prototype stage, with Babylon.js kept as the fallback. The reasons are its steadier frames in every round, its clean results with three dolls, and nothing the founder disliked. Default if they don't decide: keep PlayCanvas as the research lead without formally selecting it. This is the founder's call, as engine selection is a gate decision.
   - **Merge:** recommend merging this branch into `main`, so the jog, the slimmer doll, the records and the test page source are the project's baseline. Default: leave it on the branch.
3. Record what they decide in [design/decisions.md](../../../design/decisions.md) or the closeout, as fits, and update this handoff.

For any later comparison page: use the slimmer doll (`h-doll-slim-half-light.glb`) as the test doll, time free play as well as the scripted test, keep the feel questions on the results card, and repeat them in the message announcing the test. The page is near its size limit; a third doll needs different packing.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010), with their hashes:

- the frozen doll and its light copy;
- the Blender master and its two source masters;
- the jog candidates and the half-weight candidates (master, game file and light copy each).

`build.mjs` reads the two light copies from there and refuses a file whose hash differs. Never overwrite these files: a changed file is a new candidate with a new name. The recorded export ([slim/h_export.py](../../../experiments/phase-3/gate-2/planet-doll/slim/h_export.py)) reproduces the frozen doll byte for byte from its master, which makes it a reliable way to produce new candidates.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, not report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes and gate decisions, each with a recommendation and a default.
- **Founder tests.** Put the questions on the results card and in the announcing message. Ask for every results card in a multi-run test; in P3-04D only the slimmer-doll cards came back.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. The commit trailer is the `Claude-Session` line only. Push only to the session's designated branch.
