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

## The private doll files: check first

Everything the page needs is built from a private, non-Git copy of the doll. In the session that wrote this, the files lay in `/home/user/wsh-private-rebuild/`, inside a temporary container. Independent retention was never verified. **A new session will almost certainly not have them.** Check first, and don't assume.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `h-doll.glb` (frozen test doll) | 49,905,296 | `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5` |
| `h-doll-light.glb` (D-007 test copy) | 13,235,220 | `08640765996d3462f6846490160b2ece0e426124ce14df460d8d0489bfa1ace0` |
| `h-dressed-finished.blend` (source of `h-doll.glb`) | 70,735,089 | `f25134095fd8c9d60cc3085062749fffe9af76712f1c1703bbfe69c1edf8ace6` |

If they're missing, rebuild them from public inputs with the recorded recipes. The founder accepts this route.

1. **P3-03G masters.** Use Astral Bloom `363728d` `felt-doll-master-textured.glb` (SHA-256 `bae4560b…`) and the unmodified recipes at Where Stars Hatch `d066753`. The full order and the expected measurements are in [P3-03G regeneration record](https://github.com/sonomaserena/where-stars-hatch/blob/957ae89/research/phase-3/03-assets/P3-03G-claude-regeneration-recovery.md). Use Blender 4.3.2. SciPy goes in a scratch `--target` directory only.
2. **The dressed doll.** Run steps 1, 2 and 5–8 of the [P3-03H scripts](https://github.com/sonomaserena/where-stars-hatch/blob/afa3fa55ca4a89baa06f2aaf6b7cbdb8a8e26af0/experiments/phase-3/gate-2/modular-appearance/claude/README.md) on branch `research/p3-03h-modular-appearance` at `afa3fa5`, in the order listed. Use the recorded settings and the recorded reports.
3. **Compare.** Compare the result against the recorded measurements:
   - triangle and byte breakdown (`glb-weight.json`)
   - clip inventory
   - motion checks

   Expect different bytes from a different build. Record the rebuilt files as a **regenerated candidate** with their new hashes, and say so in the report.
4. **The light copy.** Make it with `light-doll.py`. Its frozen-hash check, and the hash check in `build.mjs`, may change only to the recorded regenerated candidate, with the change explained in the README and P3-04A.

The rebuild should take about half an hour of mostly unattended machine time. The P3-03G regeneration took about 6 minutes, and the recorded P3-03H steps ran for a few minutes each. Do it once, before P3-04C, and only if the files are missing. Private files never go into Git.

## Rules that keep biting

- **Writing to the founder.** Conversational prose, no report style. Use they/them for the founder; the founder calls the doll "he". No menus of options: decide routine matters and record them. Escalate only spending, irreversible, privacy or identity changes, each with a recommendation and a default.
- **What counts as evidence.** The founder's word that a test passed is acceptance for that scope. Keep measured, observed, inferred and untested apart.
- **Commits.** No model names in commits or files. Push only to the session's designated branch. Start it from `claude/relaxed-allen-okxr81` at its head.
