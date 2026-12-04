# Engine comparison handoff

**Written:** December 4, 2026, by Claude Code, after publishing the Busy planet stress test. Branch `claude/hopeful-hamilton-7ljqh5`, started from `claude/relaxed-allen-okxr81` at `c0bbdb2`; read the branch head, which includes this file.

## Where things stand

- **P3-04A, planet doll test:** accepted by the founder after three iPhone runs. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames). Babylon.js ran at 39.8–47.1 fps with 0.4–4.9% slow frames, and readied the doll faster every run. PlayCanvas is the lead candidate and Babylon.js the alternate. That is a research ordering only: no engine is selected, and Gate 2 stays open. Record: [P3-04A](P3-04A-planet-doll.md).
- **P3-04C, Busy planet stress test:** built, checked locally in headless Chromium and published. It awaits the founder's iPhone runs, PlayCanvas first. Record: [P3-04C](P3-04C-busy-planet.md).
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796412686-928d`, build `planet-0e9d43c690`, page SHA-256 `42ca0e4d…bf3e9`, 14,651,520 bytes. The menu offers Busy planet and the baseline planet, each in both engines.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Held for the founder's go-ahead:** the jog cycle, [P3-04B](P3-04B-jog-assignment.md). The founder said on December 4 that it stays on hold until they say go.
- **Not authorized:** production slimming (issue #7), engine selection, spending, deployment, and merging to main without the founder saying so.

## Next task: record the founder's Busy planet results

- When the founder sends the copied results cards, add them to P3-04C as tables, one per run, with running order, times and build, as in P3-04A. Keep their own words as founder-confirmed observations, apart from the numbers.
- Compare against the baseline runs in P3-04A: did the PlayCanvas lead widen, hold or close under load? Say what the evidence supports and no more; thermal state is uncontrolled.
- Update the P3-04C status line, the phase README and this handoff. If the founder judges the test done, record their acceptance in their words.
- If something fails on the phone, the page shows the error on its loading panel. Fix it in the shared code where possible, rebuild, republish the same artifact and say what changed.
- After that the default is to wait: P3-04B needs the founder's go, and nothing else in the comparison is queued.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010). That folder holds the frozen doll, the light test copy, the Blender master and its two source masters, with their hashes. `build.mjs` reads the light copy from there. Verify the hashes before building, and never overwrite those files.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from the head of the branch named at the top of this file.
