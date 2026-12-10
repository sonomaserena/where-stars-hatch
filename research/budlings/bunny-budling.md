# Bunny Budling: built from CH-28 (D-040)

December 10, 2026. Branch `claude/fox-budling-concept-redesign-ak2d1i`, from `35c0f7f` (the founder's acceptance of the Fox Budling). Gate D's first family: the founder asked for the budlings one at a time, the bunny first, each shown beside its sheet and the current stand-in before the next is begun. **Status:** accepted. The founder approved the Bunny Budling on December 10, 2026, in round 1 ("cute", "looks good and is approved"). They asked to hold the remaining budlings for now, so the bear (CH-30) and axolotl (CH-32) are not started.

![CH-28, the live stand-in and the new Bunny Budling](bunny/1-ch28-standin-new.png)

## Route

The recipe is the fox's (D-038): a Meshy draft from the family's own Budling sheet, mirrored and cleaned in Blender, then rigged with weights written by the script, because heat weighting fails on this felt.

- **References.** CH-28 (SHA-256 `e3df8b9d…24e6a9`) cut into its four views, each with a 12 px border band filled with the sheet's parchment to drop neighbouring figures and labels, then upscaled 2.5 times with Lanczos. Boxes and hashes are in `assets/budlings/bunny/reference/crops.json`.
- **Meshy.** One multi-image-to-3D task, `01a25d62-dd20-74b3-ba07-e2d1af6c5c38`: meshy-7.5, untextured, remeshed to 16k triangles, finished in about 24 s. **Spend: 20 credits, balance 825 before and 805 after** (D-035). The delivered model is `assets/budlings/bunny/meshy/01a25d62/model.glb`, SHA-256 `dfa89e5b…900b069`. The draft got CH-28 right at the first try: lop ears hanging free beside the body, two petal buds at the nape, the pom-pom, paws and carved stitch seams, in one closed piece.
- **Build** (`assets/budlings/bunny/scripts/build_budling.py`, Blender 4.3.2, `--factory-startup`). Scale 1.1, left half mirrored, voxel remesh at 0.009, Laplacian smoothing over the face (protecting the nose and the ears) so the game's own face can pin on, then decimation to 16,000 triangles. Two builds gave identical bytes.
- **Rig.** root, chest, head, ear.L/ear.R (children of the head, from where each flap leaves the cheek to its tip), bud.L/bud.R (children of the chest), tail1, tail2 and two front legs. The flaps' inner edges are fused to the cheeks from y 1.0 to 1.25, as on the sheet, so each flap is found below y 1.1 and swings from there.

## What is new to this family

- **The buds stay the felt's own.** Three attempts to cut the draft's petals off and grow code buds in their place failed: ellipsoid cutters left a bolster at the nape, a box cut left wedges and a ledge, and rounded cutters left hollow petal shells. The draft's petals already match CH-28's shape and place exactly, and felt cannot poke through a bud that is felt. So they stay, painted lavender (#C9B3DC) and peach (#F3BF98), each leaning 60% toward one of the pair's colours, with their own bones for a breath-lift and a happy flutter. `spec.bud: null` tells the game to add no code buds.
- **Cupped pink ears.** A new felt mask, `['n', …]`, reads which way the felt faces (from the model's normals), so only the inside of each hanging cup is pink.
- **CH-28's eyes.** The sheet's eyes are taller ovals, so `face.eye` scales the eye pieces (1.08 wide, 1.25 tall). The face is placed by CH-28's front view at 163 sheet pixels per unit: eyes at (±0.26, 1.46), blush (±0.40, 1.25), nose (0, 1.33).
- **Palette.** The felt stays the hatchling's cream (#F2E7D5) and pink (#E9AAA9). CH-28 is only slightly warmer than CH-06, the hatchling's sheet, and the game already turns CH-06's tone into that cream, so the same reading keeps the family continuous. In play, the garden's genetics tint it anyway.
- **Ear swing has a limit.** A flap hanging beside the body meets the shoulder if it swings too far in. `bones.earIn: 0.2` caps the inward swing, and the cap tightens by 2.2 times the head's tilt toward that shoulder, because a tilting head drops the flap as well as turning it. Other families are unaffected.
- **The founder menu** now has a "See the … budling" button for every budling made, fox and bunny, each hidden once the player's own companion has grown into it.

## Evidence

- **Clearance** (`assets/budlings/fox/scripts/part_clearance.py`, new; it counts triangles of a moving part crossing the still felt, and was validated on deliberately bad poses at 163 and 32 crossings). Twelve poses from the game's own `creaturePose` (`bunny/scripts/poses.json`): rest, head turned, sleepy, trot, wag both ways, ears flicked, curl, short tail, ears fully in, ears fully out, buds at the top of the flutter. **0 crossings for ear.L, ear.R, bud.L and bud.R in all twelve.** Before the cap, ear.R crossed in three poses (108, 61 and 31 triangles). A sweep of the cap's worst cases (head tilt 0.03 to 0.15, head turned −0.2, 0 and 0.2, ear at its cap) also gave 0 in 48 checks, as did the game's furthest head turns, and a 0.45 turn beyond the game's range.
- **Poses rendered** ([poses](bunny/2-poses.png)): no tearing. Where the head turns, the carved stitch seams on the ear cups catch the light, and a shadowed crevice shows where a flap's inner edge passes the shoulder. Both are faint at the game's own limits (head turn 0.2) and only strong at 0.45.
- **In game** ([full, face and back at 390 × 844](bunny/3-in-game-390x844.png)), through the founder menu, in the test garden's colours, with no console errors.
- **Tests.** 109 pass, including a new bunny test: the file's hash and bounds, the 1.25 scale, no code buds, face placement, cream outside and pink inside each ear, lavender and peach buds, which felt each ear and bud bone moves, and the ear cap held at every frame of sleep, wiggle and trot over 8 s.

## Outputs

| File | SHA-256 |
| --- | --- |
| `assets/budlings/budling-bunny.glb` (482,560 bytes, 16,000 triangles, 7,996 vertices) | `a491d8746e62bd8248a916880c3cfc8662ff8740cf36a45b16be1d1c19186cd3` |
| `assets/budlings/bunny/budling-bunny.blend` (master) and `budling-bunny.json` (build report) | |

## Known limits

- The felt is flat colour without fibre, as for every model until D-039's texture pass.
- The petal buds are smoother and rounder than CH-28's veined leaves, because the draft's petals were smoothed with the felt. Painted veins would need D-039's textures.
- Side on, CH-28 shows the pink inside the near ear. Our flap hangs flatter, so its cream outside faces the viewer.

## Next

None for the bunny. The bear (CH-30) and axolotl (CH-32) wait until the founder asks for them; the recipe and its spend (about 20 credits each) are unchanged.
