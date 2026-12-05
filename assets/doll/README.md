# The doll

The test doll and the masters it was made from. They are kept here so every session has them (decision [D-010](../../design/decisions.md)). Never overwrite one of these files: a changed file is a new candidate with a new name and hash.

| File | Bytes | SHA-256 | What it is |
| --- | ---: | --- | --- |
| `h-dressed-finished.blend` | 70,735,089 | `f25134095fd8c9d60cc3085062749fffe9af76712f1c1703bbfe69c1edf8ace6` | Blender master of the dressed doll after the P3-03H finishing pass. Source of `h-doll.glb`. |
| `h-doll.glb` | 49,905,296 | `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5` | The frozen game file, exported from the master. |
| `h-doll-light.glb` | 13,235,220 | `08640765996d3462f6846490160b2ece0e426124ce14df460d8d0489bfa1ace0` | Light test copy for phones (D-007), made by [light-doll.py](../../experiments/phase-3/gate-2/planet-doll/light-doll.py). |
| `h-dressed-jog.blend` | 71,354,225 | `2ee96bddc46bab491abc9009312e84cbaaf673773aff2ce0ffa5ad7838c432ae` | P3-04B candidate master: a fresh copy of `h-dressed-finished.blend` with the Jog clip added. Nothing else changed. |
| `h-doll-jog.glb` | 49,954,748 | `dfce9343f318a879f98e94c48d51bafc7f90731b9dbec7ef1a7df65aa20a3277` | P3-04B candidate game file: `h-doll.glb` with the Jog animation spliced in; every existing byte unchanged ([record](../../research/phase-3/04-engine-comparison/P3-04B-jog.md)). A test candidate, not accepted for production. |
| `h-doll-jog-light.glb` | 13,284,672 | `160df0303c09aae9e3d39cb296f4d92ec20b574a77d0c5af50ef1d566ad5f010` | Light phone copy of `h-doll-jog.glb`, made by light-doll.py. The planet test page uses this one. |
| `hybrid-body.blend` | 42,434,633 | `10df3621727eeb5f22df69df33835935d50728818d1098cb52c9842b3c843422` | Regenerated P3-03G integrated body master, the base of the dressed doll. |
| `facial-study.blend` | 75,288,879 | `a3ecf08f63f5507cd2837982a556aa911a0d214e6aaeb3df0b0d202f7fbd564a` | Regenerated P3-03G facial study, the source of the doll's face. |

The doll derives from Astral Bloom `363728d` `felt-doll-master-textured.glb`, a Meshy-generated model. The rebuild recipes are in the [P3-03G regeneration record](https://github.com/sonomaserena/where-stars-hatch/blob/957ae89/research/phase-3/03-assets/P3-03G-claude-regeneration-recovery.md) and the [P3-03H scripts](https://github.com/sonomaserena/where-stars-hatch/blob/afa3fa55ca4a89baa06f2aaf6b7cbdb8a8e26af0/experiments/phase-3/gate-2/modular-appearance/claude/README.md). Intermediate working copies from P3-03H (`h-dressed.blend`, `h-dressed-sit-refined.blend`, `h-dressed-trousers.blend`) are superseded by the finished master and not kept.
