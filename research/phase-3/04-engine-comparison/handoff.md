# Engine comparison handoff

**Written:** December 4, 2026, by Claude Code, after recording the founder's Busy planet run. Branch `claude/hopeful-hamilton-7ljqh5`, started from `claude/relaxed-allen-okxr81` at `c0bbdb2`; read the branch head, which includes this file.

## Where things stand

- **P3-04A, planet doll test:** accepted by the founder after three iPhone runs. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames). Babylon.js ran at 39.8–47.1 fps with 0.4–4.9% slow frames, and readied the doll faster every run. Record: [P3-04A](P3-04A-planet-doll.md).
- **P3-04C, Busy planet stress test:** complete. The founder ran it once per engine, PlayCanvas first, and reported "Done". PlayCanvas: 39.4 fps, 3.5% slow frames, worst frame 82 ms. Babylon.js: 35.1 fps, 13.0% slow frames, worst frame 142 ms. Babylon.js prepared the three dolls about 1.2 s faster. Asked afterwards, the founder found Babylon.js smoother, against the measurements. Nothing stuttered or reloaded, and the phone got warm. Record: [P3-04C](P3-04C-busy-planet.md).
- **Standing ordering:** since December 5, both engines are in contention as equals. PlayCanvas leads on measured frame delivery, and Babylon.js on the founder's feel under load and on preparation time. No engine is selected, and Gate 2 stays open.
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796412686-928d`, build `planet-0e9d43c690`, page SHA-256 `42ca0e4d…bf3e9`, 14,651,520 bytes. The menu offers Busy planet and the baseline planet, each in both engines.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Held for the founder's go-ahead:** the jog cycle, [P3-04B](P3-04B-jog-assignment.md). The founder said on December 4 that it stays on hold until they say go.
- **Not authorized:** production slimming (issue #7), engine selection, spending, deployment, and merging to main without the founder saying so.

## Next task

For any later comparison page, make three changes: time free play as well as the scripted test, put the feel questions on the results card, and repeat the questions in the message announcing the test. The founder never saw the P3-04C questions until asked in chat.

Nothing in the engine comparison is queued. Wait for the founder. When they say go on the jog cycle, follow [P3-04B](P3-04B-jog-assignment.md). The busy test suggests the doll's weight, not the engine, is what keeps three dolls well under 60 fps. If the founder later authorizes slimming (issue #7), the Busy planet variant is the ready-made before-and-after measure.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010). That folder holds the frozen doll, the light test copy, the Blender master and its two source masters, with their hashes. `build.mjs` reads the light copy from there. Verify the hashes before building, and never overwrite those files.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from the head of the branch named at the top of this file.
