# Fox Budling, revision 1: CH-34's head (D-038)

December 9, 2026. Branch `claude/fox-budling-concept-redesign-ak2d1i`, from `claude/hatchling-to-budling-kmcarq` at `c4add4a`. The founder found that the Fox Budling from the [pilot](fox-budling-pilot.md) didn't follow CH-34, because it wore the hatchling's head. This revision rebuilds everything above the shoulders from the sheet and keeps the tail. **Status:** round 1 of at most 2, shown to the founder, awaiting their yes. Gate D waits on it.

![CH-34, the current fox and the revised fox](fox-revision/1-ch34-current-revised.png)

## What changed

- **Head.** The Meshy draft's own head (task `01a25a05`, made from CH-34's four views, 20 credits spent under D-036) replaces the hatchling's. It has CH-34's cheek tufts, large cupped ears, forehead tuft and ruff. The draft was lopsided, so the fox's left half is kept and mirrored. The left half was chosen over the right from clay renders of both, for its fuller tufts and properly cupped ears. Its carved eyes and mouth are smoothed out (volume-preserving Laplacian, 30 passes, under a soft mask that protects the nose, tufts and ears), because the game pins on its own face.
- **Bud remnants.** The draft's wing buds trailed back behind the cheeks, past the first cutter, and left a thin ribbon on each side. A second cutter at (±0.5, 0.88, −0.45) takes them off.
- **Felt (`game/src/core/creatures.js`).** It uses CH-34's palette:
  - Ember rims, #B86B39, over the whole ear.
  - Cream, #F4DFC0, inside an inset oval on each cup's front face.
  - Cream on the lower face, from just under the eyes into the tufts' undersides.
  - A cream ruff from chin to a point between the front legs.
  - Cocoa, #79513C, on all four feet.
  - The nose stays painted.

  Two new mask kinds made the ears possible: `dot`, which sets a smoothstep across a tilted plane and tells a cup's front from its back, and `'ax'` on an ellipsoid, which mirrors it to both ears.
- **Face.** The eyes are at (±0.25, 1.30), level with the top of the nose. The blush is at (±0.44, 1.19), and the mouth at y 1.22. These were measured against CH-34's front view at 177.5 sheet pixels per model unit, ear tips to floor.
- **Scale.** Still 0.775 m floor to ear tips, 1.25 times the hatchling. CH-34's growth-line silhouettes measure about 1.28 by height, labelled 125%.
- **Unchanged.** The brush tail, body, shoulders, joint layout, buds, triangle budget and the game's movement.

## Outputs

| Output | Path | SHA-256 | Size |
| --- | --- | --- | --- |
| Runtime model | `assets/budlings/budling-fox.glb` | `704fe1afa7044411d4e7225cdaa61a4aa7a5ac2653722f217c7f6a948bd42997` | 482,352 bytes (315,625 gzipped) |
| Editable master | `assets/budlings/fox/budling-fox.blend` | `655afc98d74a436517843d3b50d69919a4440b55e77f2f1635bd5292d1398c75` | 4,068,698 bytes |
| Build report | `assets/budlings/fox/budling-fox.json` | `a0ea8fd1644ac05a8f57d6d169d9633ef86f76ee1ff7d33ab36220dc5977546d` | |
| Build script | `assets/budlings/fox/scripts/build_budling.py` | `6b09dc16bbbdfbf46fd50b7db256400610f596e41c3c3ba3180c530f748d6390` | |
| Preview baker | `assets/budlings/fox/scripts/preview.mjs` | `3d7184ebded7b5b8782e1c50587f8635a67f0c9302e2acedf384f788d47ef538` | |
| Pose list | `assets/budlings/fox/scripts/poses.json` | `b144e5f52ec69856cdce06c23157ae173a27648698f7120b54815d394acb1d24` | from the game's `creaturePose` |

The model has 16,000 triangles, 7,994 vertices, one closed piece and no open edges. Rebuild it with:

`blender -b --factory-startup -P assets/budlings/fox/scripts/build_budling.py -- assets/budlings/fox/meshy/01a25a05/model.glb <out dir> --keep=L`

Two builds gave byte-identical GLBs and reports. The input is the draft as delivered, `bebc1ea7…0f05`. Tools: Blender 4.3.2, Node 22.23.5. **Credits spent this revision: none.**

## Checks

- **Beside CH-34.** The comparison above renders each fox with the game's own felt, face and buds baked in by `preview.mjs`, family colours, Cycles, Blender's Standard view. The studio light and white floor make both foxes read paler than the sheet's painted felt, but the hex values are the sheet's.
- **In the game.** The founder menu's "See the fox budling" ran in headless Chromium at 390×844 with a sample garden ([full](fox-revision/2-in-game-full-390x844.png), [face](fox-revision/3-in-game-face-390x844.png), [back](fox-revision/4-in-game-back-390x844.png)), with no page errors. The garden's tints, crescent, freckles and Venus ornaments all land. The ornaments sit on the cream cups. This was software rendering, not a phone.
- **Movement** ([poses](fox-revision/5-poses.png)). Ten poses from the game's own `creaturePose` render in clay with no tearing:
  - rest
  - head turned
  - sleepy
  - trotting
  - ears flicked
  - wagging left and right
  - curled
  - short
  - sweeping

  The ear flick moves only felt above y 1.69, at most 0.071 units. The head turn moves nothing behind z −0.31, so the brush stays put.
- **Tests.** 108 of 108 pass. The fox budling test now checks CH-34's features directly: ember at the ear tips, cream in the cups, cocoa at the front paws, a cream ruff, apricot on the crown, eyes level with the nose and the blush further out. It also checks that the ear bones move nothing below y 1.55, that the brush is unchanged, and that the scale is 1.25.

## Negative results

- **Raw mirroring wasn't enough.** Both halves kept a bud ribbon behind the cheeks (fixed by the second cutter).
- **The first ear colouring failed.** A plane and a band of height gave cream only at the top of each cup and no visible rim. An inset oval per ear was needed, which is why ellipsoids now mirror.
- **The cream climbed too high at first.** With the face cream ending at y 1.27, the eyes sat in a pale mask, unlike CH-34. Ending it at 1.16–1.25 puts the eyes in apricot.
- **Blender's default view transform washed out every colour.** Comparisons with a sheet need `--standard`.
- **EEVEE won't run in this container** (no libEGL). Every render is Cycles on the CPU.

## Round 2: the wing buds (December 9, 2026)

**Founder's note on round 1:** "The fox budling mostly checks out. One issue is its wing buds, they do not match the concept sheet and the budling's fur juts through them." The model is unchanged (`704fe1af…bd42997`). Only the buds, which the game builds in code, were redone. Comparison: [6-round2-wing-buds.png](fox-revision/6-round2-wing-buds.png). In game: [7-in-game-back-round2-390x844.png](fox-revision/7-in-game-back-round2-390x844.png).

- **What CH-34 shows.** Each bud is a small folded wing of plump almond feathers, edged and veined in gold. From the side it is an almond of stacked feathers pointing back and a little up. From behind, the feathers fan outward from the top of the back, wider than the tail.
- **What round 1 had.** One upright petal per side, a hatchling-era shape, set on the felt's own normal. Where the felt is tufted, it tipped into the fur.
- **What it is now.** `budMesh(colour, side)` in `game/src/core/props.js` builds four almond feathers per side, nearly parallel (`BUD_FEATHERS`: 1.36–1.9 rad from straight down, 0.46–0.72 long), each with a deeper edge and a gold vein that curls at its end. The feathers stay in the companion's two colours, softened toward cream. `prepareCreature` takes only the root from the felt (a ray from behind and above, lifted 0.03 off the surface). It faces the bud straight back, so tufts can't tip it. `budRest(side, lift)` swings it 0.8 rad back-and-out and tips it 0.18 off the back. The happy flutter (`lift` 0–0.15, in `drawBuds`) only opens it outward.
- **Measured: no felt through the buds.** `assets/budlings/fox/scripts/bud_clearance.py` counts bud vertices inside the posed felt. The result is 0 of 1,856 in all ten `poses.json` poses, at rest (swing 0.8), mid-flutter (0.72) and full flutter (0.65). The stand-in grown bunny, bear and axolotl (hatchling models, until Gate D) also measure 0 at rest. The closest bud vertex sits about 0.025 units off the fox's felt.
- **Checks.** 108 of 108 tests pass, and `npm run build` succeeds. The in-game preview at 390×844 shows the buds in the companion's colours, with no page errors.

**Negative results from the round.** These were measured on rest, head-turned and asleep, before the full ten poses:

- **The same fan, tuned.** Feathers drooping 0.8–1.57 rad from straight down kept 48–264 vertices in the back and the brush's root, however the root and tilt were tuned.
- **Lying flat.** Tipping the fan almost flat (tilt −1.4 to −1.6) reached 0, but the wings became shelves, unlike the sheet.
- **A wide fan.** A fan spread 0.9 rad read as a scallop shell from the side. Feathers half as wide as long looked like paddles.
- **The flutter.** The old flutter swung both ways. Its backward half pressed the buds into the tail (62 vertices).
- **Larger feathers.** At the first swing (1.0 rad), 20% larger feathers caught the tail by 2–6 vertices. Opening them to 0.8 cleared it.

**What still differs from CH-34.** The buds root a little lower on the back than the sheet's, because the head overhangs the spot just under it. A root there buried the feathers in the felt's groove. A higher root would need a felt bed shaped in the build, which would be a new model. The sheet's feathers also carry carved filigree that the game's flat felt doesn't (D-039).

## Open

- **Accepted.** The founder checked the fox in game after round 2 (deploy run 48434153455, commit `009bd16`) and said it looks good, on December 10, 2026. Gate D, the bunny, bear and axolotl, is next. Each gets buds fitted and measured with `bud_clearance.py`.
- **The join.** The faint fold where the brush meets the rump, noted in the pilot, is unchanged, because the tail was to be kept.
- **Felt texture.** CH-34's felt is a deeper, more saturated ember-apricot with visible fibre. The game's felt is flat vertex colour on every companion. The founder has directed a later game-wide move to textured materials (D-039, [game design](../../design/game-design.md) section 10), so it is not part of this revision.
- **Device performance** on the founder's iPhone is unmeasured. The triangle budget and file size match the pilot's.
