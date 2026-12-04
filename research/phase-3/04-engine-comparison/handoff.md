# Engine comparison handoff

**Written:** December 4, 2026, by Claude Code, at the close of the planet doll session. Branch `claude/relaxed-allen-okxr81`; read the branch head, which includes this file.

## Where things stand

- **P3-04A, planet doll test:** accepted by the founder after three iPhone runs. PlayCanvas was steadier every run (51.5–54.1 fps, 0.1% slow frames). Babylon.js ran at 39.8–47.1 fps with 0.4–4.9% slow frames, and readied the doll faster every run. PlayCanvas is the lead candidate and Babylon.js the alternate. That is a research ordering only: no engine is selected, and Gate 2 stays open. Record: [P3-04A](P3-04A-planet-doll.md).
- **Private test page:** artifact slug `8315fdc5-e859-4836-b599-aeb4f0ecf52b` (<https://claude.ai/artifact/HBrDxkhA4sDxmf67K1MQCJ>), owner-only, live version `1796394870-6fa3`, build `planet-83c6eff0e2`.
- **Design notes in force:** D-008 (pace, art reference, hatchlings, cottage interior) and D-009 (soothing ambient music) in [design/decisions.md](../../../design/decisions.md).
- **Held for the founder's go-ahead:** the jog cycle, [P3-04B](P3-04B-jog-assignment.md).
- **Not authorized:** production slimming (issue #7), engine selection, spending, deployment, and merging to main without the founder saying so.

## Next task: P3-04C, the busy-planet stress test

This is the default next step, already announced to the founder. It needs nothing from them until it's ready to test.

- Add a **Busy planet** variant to the existing test page, beside the current one, so the baseline stays comparable. The menu offers both engines in both variants.
- In the variant:
  - The groves are about twice as dense. Draw the extra trees and bushes from the same seeded builder, kept off paths and places.
  - Two more copies of the doll wander the planet on their own looping routes, with phase-offset Walk and Idle. They are instanced from the one embedded doll, so the page doesn't grow.
- Keep everything else matched across engines: lights, camera, the 30-second test and the results card. The card names the variant and adds triangle count.
- Stay inside one self-contained page of up to 16 MiB. iPhone browsers refuse a private page's separate files (HTTP 403; see P3-04A).
- Republish the same artifact as a new version. Check it locally in headless Chromium, and in the artifact viewer emulation where it helps.
- Then ask the founder to run Busy planet in both engines, PlayCanvas first, then repeat with Babylon.js first if they're willing. Record the results in a new P3-04C file, and update the phase README status line.

## The doll files

They are in the repository, in [assets/doll](../../../assets/doll/README.md) (D-010). That folder holds the frozen doll, the light test copy, the Blender master and its two source masters, with their hashes. `build.mjs` reads the light copy from there. Verify the hashes before building, and never overwrite those files.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from `claude/relaxed-allen-okxr81` at its head.
