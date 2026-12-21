# Muse rig test 01: rig sheets and a Blender kit from the motion clips

21 December 2026 · Founder's experiment, files stored unchanged · Reference only, not an adopted rig

Serena asked Muse to work out, from its own two motion clips and the approved concept sheets, what rigs and joints Bramble (CH-21) and the axolotl hatchling (CH-07) would need. Muse returned two rig sheets and a Blender kit. Both files are stored here exactly as delivered. Checksums are in [SHA256SUMS.txt](SHA256SUMS.txt).

- [felt-character-rig-sheets.pdf](felt-character-rig-sheets.pdf): one page per character. Each has a skeleton overlaid on the front and side views of the concept sheet, plus a table of joints B00–B09 (Bramble) and A00–A09 (axolotl), each with where it sits on the sheet, how it is built, and the motion it allows.
- [felt-rig-blender-kit.zip](felt-rig-blender-kit.zip): `create_felt_rigs.py`, a joint list for each character (53 and 52 bones), a table of shape keys and drivers, and a README.

Muse labels the rigs itself as inferred, not taken from any real armature, with bone positions estimated from sheet proportions because no mesh exists yet.

## What Claude Code checked, December 21

- **Script safety, by reading it.** The script imports only `bpy` and `json`, writes no files and makes no network calls.
- **It builds.** Run headless in Blender 4.3.2 from a factory-default scene, it made both armatures without errors. Bramble has 53 bones, 40 of them deforming. The axolotl has 52 bones, 37 deforming.
- **The IK works.** A test moved each IK target 5 cm, and every chain end followed it to within 1 mm. That covers four limb chains on each character and the axolotl's five-bone tail.
- **What isn't there.** There are no meshes and no skin weights. The "lag" Muse describes for gills, cap and tail tips is written into the notes but not built into the rig, except one 0.7 copy-rotation on Bramble's beard. Lag still has to be animated, or driven by the game.

## Against the game's existing models

- **Axolotl.** Muse gives each side three gill frills, each a two-bone chain whose tip "lags most". The game's hatchling model already has that structure: three frills a side, with chains of three, three and two bones. The game moved only the root bone of each frill (`creatures.js`, `sway`), so the tips never lagged. Building the fix showed one limit: on each side, the top two frills bend along their length, but the lowest frill moves as one piece, because its end bone carries no felt. The follow-through was built on December 21 (see the proposal's pilot step 1). It isn't known whether Muse read the model file. Its sources cite only concept-sheet panels.
- **Bramble.** There is no model yet, so the kit is a real head start: separate control and deform bones, IK limbs, a socket for the wood, face drivers, and apron, cap and beard bones. The test doll, which already plays Idle, Walk, Greeting and Sit, uses a 16-bone skeleton (`Root`, `Pelvis`, `Spine`, `Head`, arms and legs). If residents are to share those clips, Bramble's deform skeleton should keep the doll's 16 bones under the doll's names. Muse's extra bones would hang beneath them. That is a recommendation, not a recorded decision.

See [the Animation Workshop proposal](../../../research/animation-workshop.md) for how this fits.
