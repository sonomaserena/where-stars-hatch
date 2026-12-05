# Engine comparison handoff

**Written:** December 5, 2026, by Claude Code, after publishing the P3-04D slimmer-doll comparison. Branch `claude/hopeful-hamilton-7ljqh5`, started from `claude/relaxed-allen-okxr81` at `c0bbdb2`; read the branch head, which includes this file.

## Where things stand

- **P3-04A, planet doll test:** accepted by the founder after three iPhone runs. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames). Babylon.js ran at 39.8–47.1 fps with 0.4–4.9% slow frames, and readied the doll faster every run. Record: [P3-04A](P3-04A-planet-doll.md).
- **P3-04C, Busy planet stress test:** complete. The founder ran it once per engine, PlayCanvas first, and reported "Done". PlayCanvas: 39.4 fps, 3.5% slow frames, worst frame 82 ms. Babylon.js: 35.1 fps, 13.0% slow frames, worst frame 142 ms. Babylon.js prepared the three dolls about 1.2 s faster. Asked afterwards, the founder found walking easier in Babylon.js but wasn't sure it was smoother. Nothing stuttered or reloaded, and the phone got warm. The engines move the doll at the same speed (code inspection). A shared defect, which left the legs at half pace after a gentle first push, was fixed on December 5. Record: [P3-04C](P3-04C-busy-planet.md).
- **Standing ordering:** PlayCanvas lead, Babylon.js alternate. This was briefly set to equals on December 5 and restored after the founder's clarification; see P3-04C. This is a research ordering only: no engine is selected, and Gate 2 stays open.
- **P3-04B, the jog:** authorized and accepted by the founder on December 5 (pace about right, feet planted, walk–jog change smooth; PlayCanvas 48.2 fps, Babylon.js 37.2 fps). Authored in Blender on a fresh copy of the master; planted feet hold within 3.3 mm at 2.0 m/s; spliced into a copy of the frozen doll with every existing byte unchanged; in the page, Walk at a gentle push and Jog at a firm one, a lap in about 22 s. Record, hashes and limits: [P3-04B](P3-04B-jog.md).
- **P3-04D, a slimmer doll (issue #7):** taken up at the founder's "Go" after the jog. A half-weight candidate (101,974 triangles) that looks the same as the doll as now in renders; a third-weight candidate set aside. Both the slimmer doll and the doll as now are on the page for a before-and-after Busy planet run. Record: [P3-04D](P3-04D-slimmer-doll.md).
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796457311-57ea`, build `planet-ae9e333378`, page SHA-256 `6d837490…c3b4`, 16,254,438 bytes (523 KB under the host's limit). The menu offers the Busy planet with the slimmer doll and with the doll as now in both engines, plus a one-doll pair. The questions are at the top of the results card. The founder's jog run used `1796450907-ce21`, build `planet-784ff7c7e3`.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Not authorized:** production slimming (issue #7), engine selection, spending, deployment, and merging to main without the founder saying so.

## Next task

Wait for the founder's four runs (PlayCanvas slimmer, PlayCanvas as now, Babylon.js slimmer, Babylon.js as now). Record their results cards and answers in [P3-04D](P3-04D-slimmer-doll.md): whether the slimmer doll looks any different and where, which felt smoother, and anything else. If they see no difference and the slimmer doll runs better, recommend it as the test doll for later comparisons, still not a production asset. If they see a difference, find where and stop; a new attempt needs its own plan. The page is near its size limit, so a third doll in it would need a different packing.

For any later comparison page: time free play as well as the scripted test, keep the feel questions on the results card, and repeat them in the message announcing the test.

The busy test suggests the doll's weight, not the engine, is what keeps three dolls well under 60 fps. If the founder later authorizes slimming (issue #7), the Busy planet variant is the ready-made before-and-after measure.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010). That folder holds the frozen doll, its light copy, the Blender master and its two source masters, the P3-04B jog candidates and the P3-04D half-weight candidates (master, game file and light copy each), with their hashes. `build.mjs` reads both light copies from there. Verify the hashes before building, and never overwrite those files.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from the head of the branch named at the top of this file.
