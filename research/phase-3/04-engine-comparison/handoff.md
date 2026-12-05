# Engine comparison handoff

**Written:** December 5, 2026, by Claude Code, after publishing the P3-04B jog. Branch `claude/hopeful-hamilton-7ljqh5`, started from `claude/relaxed-allen-okxr81` at `c0bbdb2`; read the branch head, which includes this file.

## Where things stand

- **P3-04A, planet doll test:** accepted by the founder after three iPhone runs. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames). Babylon.js ran at 39.8–47.1 fps with 0.4–4.9% slow frames, and readied the doll faster every run. Record: [P3-04A](P3-04A-planet-doll.md).
- **P3-04C, Busy planet stress test:** complete. The founder ran it once per engine, PlayCanvas first, and reported "Done". PlayCanvas: 39.4 fps, 3.5% slow frames, worst frame 82 ms. Babylon.js: 35.1 fps, 13.0% slow frames, worst frame 142 ms. Babylon.js prepared the three dolls about 1.2 s faster. Asked afterwards, the founder found walking easier in Babylon.js but wasn't sure it was smoother. Nothing stuttered or reloaded, and the phone got warm. The engines move the doll at the same speed (code inspection). A shared defect, which left the legs at half pace after a gentle first push, was fixed on December 5. Record: [P3-04C](P3-04C-busy-planet.md).
- **Standing ordering:** PlayCanvas lead, Babylon.js alternate. This was briefly set to equals on December 5 and restored after the founder's clarification; see P3-04C. This is a research ordering only: no engine is selected, and Gate 2 stays open.
- **P3-04B, the jog:** authorized by the founder on December 5 and published for their check. Authored in Blender on a fresh copy of the master; planted feet hold within 3.3 mm at 2.0 m/s; spliced into a copy of the frozen doll with every existing byte unchanged; in the page, Walk at a gentle push and Jog at a firm one, a lap in about 22 s. Record, hashes and limits: [P3-04B](P3-04B-jog.md).
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796450907-ce21`, build `planet-784ff7c7e3` (the jog), page SHA-256 `6a649f67…a0fd`, 14,669,489 bytes. The menu leads with the jog in both engines, PlayCanvas first, and keeps Busy planet below it. The feel questions are at the top of the results card.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Not authorized:** production slimming (issue #7), engine selection, spending, deployment, and merging to main without the founder saying so.

## Next task

Wait for the founder's jog run. They were asked to jog a lap in each engine and say whether the pace feels right, whether his feet look planted, and whether the walk–jog change looks smooth. Record their answers and any results cards in [P3-04B](P3-04B-jog.md). If the pace is off, adjust `JOG_SPEED` and the jog's playback rate together in `shared/planet.js` (they must stay tied, or the feet slide); that needs no new Blender work. The assignment's single corrective pass is spent, so a different gait character would be a new assignment.

For any later comparison page: time free play as well as the scripted test, keep the feel questions on the results card, and repeat them in the message announcing the test.

The busy test suggests the doll's weight, not the engine, is what keeps three dolls well under 60 fps. If the founder later authorizes slimming (issue #7), the Busy planet variant is the ready-made before-and-after measure.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010). That folder holds the frozen doll, its light copy, the Blender master and its two source masters, and the P3-04B jog candidates (master, game file and light copy), with their hashes. `build.mjs` reads the jog light copy from there. Verify the hashes before building, and never overwrite those files.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from the head of the branch named at the top of this file.
