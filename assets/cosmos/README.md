# Cosmos trial (BOT-018), Operation Bootstrap asset 02

The second asset of the trial. Its purpose is to measure how much of the [Moonbell pilot](../moonbell/README.md) carries over to a different flower. It was built to the approved [Cosmos species study](../../concept-art/environment/BOT-018-species-study-r01.png) (SHA-256 `d343ef3a…f699`; the register approves it for appearance only). It is not in the game, it has not been tested on a phone, and it waits for Serena's review. It changes no approval record and no art queue.

![Concept beside render](evidence/concept-vs-render.png)

The design follows the plan's growth stages. A small closed bud, held in a green collar of six bracts, opens into eight broad, shallow peach rays with notched tips around a golden disc. A tall main flower faces the viewer, a smaller one leans out on a side branch, and threadlike fronds rise from the crown. The odd rays overlap their neighbours from above. As the flower opens, the bracts fold back beneath it.

## Reproduce

From the repository root: `bash assets/cosmos/reproduce.sh` (about 2 minutes), or `--quick` to skip the stills and the preview. The requirements are the same as for the Moonbell.

## Results (one final pass)

- **Clearance**: [clearance.json](evidence/clearance.json). 369 frames, every frame, 0 failures. Smallest gaps: neighbouring rays 0.4 mm, disc to rays 1.9 mm, bracts to rays 8.8 mm.
- **Packing**: [check-packed.json](evidence/check-packed.json). Weights stay in 0..1; packed normals are within 4.7° of raw.
- **Foundry checks**: `validate.mjs glb` passes for raw and packed, and `inspect_blend` finds all 33 parts and 19 bones with no errors.
- **Raw against packed in PlayCanvas**: 130 to 165 clearly different pixels out of 230,400 across eight poses.
- **Repeat build**: both GLBs reproduce byte for byte.
- **Phone frame**: [phone.png](evidence/preview/phone.png). Garden camera beside the resident doll. Films: [opening.mp4](evidence/preview/opening.mp4) and [closing.mp4](evidence/preview/closing.mp4).

All PlayCanvas results are emulation (SwiftShader). Nothing here has run on a phone. The Cosmos doesn't glow, so the glow test doesn't apply, and its zero difference proves nothing.

**Size**: 11,744 triangles, 19 joints. The packed file is 166 KB (102 KB gzipped).

## Reused and new

**Reused unchanged**: `check_packed.mjs`, `inspect_glb.mjs`, the PlayCanvas preview and its runner (renamed only), `render_views.py`, `export_glb.py`, `reproduce.sh`, `compare_concept.py` (concept path only), and the Foundry validators. From the builder, everything outside the flower head: the mesh helpers, the stem and trunk tubes, the soil, the rig, the skinning, the per-frame clip baking, the NLA export, the felt materials and the morph scheme (mid-range base, weights held in 0..1, 1.05 overshoot).

**Adapted**: the clearance gate. Only the size of the vertex groups changed, so its test that the two Moonbell halves never meet now checks that neighbouring rays never cross.

**New**: the ray wheel, the bracts, the disc and the fronds (about 150 lines). The new parts keep the Moonbell's internal names (Cup, Pearl, Sepal) so the shared tools fit without changes.

## Known gaps

- In the Blender stills the rays read paler and creamier than the concept's salmon peach. In the game's afternoon light they read peach, and at dusk rose.
- The rays are plain felt, without the concept's embroidered lines. The disc is a smooth dome, without florets.
- The fronds are sparser and straighter than the concept's dense, finely branched threads.
- The ray overlap is tight at 0.4 mm. It passes the gate, but it has no margin.
- There is no spent stage, no seasons, no device test and no placement in the game. Scale follows the Moonbell's assumption (1.30 design units to the metre), so the main flower stands about 0.45 m. That is still Serena's call.
