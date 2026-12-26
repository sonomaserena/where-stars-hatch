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
| `h-dressed-slim-half.blend` | 59,288,005 | `2e8076f774ae9a5b85319e70c88956bc3160427887d803f124c0d4d9f4a51e93` | Issue #7 half-weight candidate master: `h-dressed-jog.blend` thinned by edge collapse, face protected ([P3-04D](../../research/phase-3/04-engine-comparison/P3-04D-slimmer-doll.md)). |
| `h-doll-slim-half.glb` | 46,247,088 | `e49837c7211149278c9af7ea0ed30fd03206dba9db6c913c2aee6e6d328560fc` | Half-weight candidate game file: the candidate's meshes in a copy of `h-doll-jog.glb`; clips, rig and images byte-identical. 101,974 triangles. A test candidate, not accepted for production. |
| `h-doll-slim-half-light.glb` | 9,577,028 | `f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2` | Light phone copy of `h-doll-slim-half.glb`, made by light-doll.py. Carried by the planet test page beside `h-doll-jog-light.glb`. |
| `h-doll-slim-half-light-packed.glb` | 5,489,860 | `b2e1a09db6d3a84800d3ed2f4e80418d1457624b0e2d72c5e6847a83b8fe59f9` | The game's doll from D-063 to D-126: `h-doll-slim-half-light.glb` with the Walk clip's forward travel baked out, packed by `game/tools/pack-model.mjs --walk-in-place` (reproduces these bytes). [Trial record](../../research/asset-delivery/README.md). |
| `h-doll-dressed-r04.glb` | 3,816,468 | `a602a452a860c7903d92ca29ddf6c0aa57c5776763c8bb117599cec654fcc473` | The game's doll since D-126: the packed doll with a second set of coordinates for the cloths, made by `game/tools/dress-doll.mjs`. Same 101,974 triangles, bones and seven movements. |
| `doll-face.png` | 105,978 | `4c1949c8c0a8809cdd7017de14db8187797a03ef22b904f66fac7cd72c74807d` | Where the eyes, brows, smile and blush go. The cloth's shader draws them as thread. Painted in the look-dev room. |
| `hybrid-body.blend` | 42,434,633 | `10df3621727eeb5f22df69df33835935d50728818d1098cb52c9842b3c843422` | Regenerated P3-03G integrated body master, the base of the dressed doll. |
| `plain-doll-views.png` | 1,398,334 | `39dcf4bea6e9e63004a8557fd360249de46523dfeb80430b7d53c79d509ce01c` | Picture of the plain doll, with no hair or clothes: front, three-quarter, side and back. Rendered from `hybrid-body.blend` on December 22, 2026; the master is unchanged. For reference only. |
| `facial-study.blend` | 75,288,879 | `a3ecf08f63f5507cd2837982a556aa911a0d214e6aaeb3df0b0d202f7fbd564a` | Regenerated P3-03G facial study, the source of the doll's face. |

![The plain doll from the front, three-quarter, side and back](plain-doll-views.png)

The doll derives from Astral Bloom `363728d` `felt-doll-master-textured.glb`, a Meshy-generated model. The rebuild recipes are in the [P3-03G regeneration record](https://github.com/sonomaserena/where-stars-hatch/blob/957ae89/research/phase-3/03-assets/P3-03G-claude-regeneration-recovery.md) and the [P3-03H scripts](https://github.com/sonomaserena/where-stars-hatch/blob/afa3fa55ca4a89baa06f2aaf6b7cbdb8a8e26af0/experiments/phase-3/gate-2/modular-appearance/claude/README.md). Intermediate working copies from P3-03H (`h-dressed.blend`, `h-dressed-sit-refined.blend`, `h-dressed-trousers.blend`) are superseded by the finished master and not kept.

### r04 texture comparison

In a hosted test build, add `?doll=astc` to the game URL (or `&doll=astc` after an existing query). Remove it and reload for the approved original. Keep the same lighting and pose. Check the cream sweater stitching and blue trouser ribs close up and at walking distance. The separate sewn face mask stays unchanged. The original Deep skin map is replaced by that mask once the player is dressed.

![Original on the left and decoded ASTC on the right, from top to bottom Deep skin, knit and corduroy](astc-comparison.png)

These are native-size crops of the colour maps before shading. Rebuild with `python game/tools/doll-astc.py` from the repository root (pass an existing output folder for decoded comparisons). Each .astc4 file contains twelve 4×4 sRGB ASTC levels, largest first, with no header. The hosted build verifies hashes in game/build.mjs.

Three 2048-square RGBA8 chains occupy 67,108,860 bytes versus 16,777,296 bytes for ASTC. This estimates GPU texture storage only. The trial adds about 6.9 MiB of network traffic on a cold load because the GLB still carries the JPEG fallback. Unsupported devices use the originals. Check for three doll ASTC asset requests in the network log and no fallback warnings before judging the trial. Player builds omit the trial files.
