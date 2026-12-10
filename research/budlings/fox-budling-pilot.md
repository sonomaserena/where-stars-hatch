# Fox Budling pilot (Gates A and B)

December 9, 2026. Branch `claude/hatchling-to-budling-kmcarq`. This record covers the Gate A preflight and the Gate B Fox Budling pilot under the [hybrid asset plan](../hybrid-asset-production-plan.md), authorized by [D-035](../../design/decisions.md). The route decision is D-036. **Status:** superseded above the shoulders by [revision 1](fox-budling-revision.md) (D-038), after the founder found the fox didn't follow CH-34. The model, master and checksums below are the pilot's and are no longer current. The route, spend, Gate A facts and negative results still stand.

## What was made

The Fox Budling is one skinned model in the hatchlings' own form, made in three parts:

- **The head** is the fox hatchling's own head, cut at its narrowest neck, so the face cannot drift. The ears are grown by 15%.
- **The body** is a 20-credit Meshy draft made from the four CH-34 views. Above the shoulders it is reshaped, the draft's wing buds are cut away and the shoulders laid smooth beneath them, because the game grows its own buds in each person's colour.
- **The tail** is a brush built in Blender where the draft had a round puff. It has the draft's felt grain pressed into it and a cream point, the hatchling's tail grown into CH-34's plume.

The three are fused into one felt surface with a voxel remesh, reduced to the hatchlings' 16,000-triangle budget, rigged and exported. These parts are rigged:

- the root, chest and head
- both ears, which tilt from halfway up
- three tail bones
- two front legs

The game paints the felt from the pair's genetics, as it does every hatchling. There is no baked texture.

| Output | Path | SHA-256 | Size |
| --- | --- | --- | --- |
| Runtime model | `assets/budlings/budling-fox.glb` | `ae740535e50bea8a6aa3236b15cef443855f6a6f970ab67b5d2c828ae23dac8b` | 482,256 bytes (323,608 gzipped) |
| Editable master | `assets/budlings/fox/budling-fox.blend` | `f802ecc2c772fcd0fde2982135e8481a279c3a00247bb0708de556c2c5ed7ff5` | 4,218,672 bytes |
| Build report | `assets/budlings/fox/budling-fox.json` | `dec6b7222c7636e7a7d5ca7a7ef40c11f9d2c1fb0c386ad848f7c368286542b8` | sizes, joints, weights, shapes |
| Build script | `assets/budlings/fox/scripts/build_budling.py` | `2f283423ec6f813b4ed16086bf511b5114ada79c1edae33793fe86ed7bb5522d` | |

The model has 16,000 triangles and 7,992 vertices. It stands 2.155 units tall in its own units, which the game draws at 0.775 m, 1.25 times the hatchling. The game fetches it only for a fox at the Budling stage.

Rebuild it with:

`blender -b --factory-startup -P assets/budlings/fox/scripts/build_budling.py -- assets/hatchlings/hatchling-fox.glb assets/budlings/fox/meshy/01a25a05/model.glb <out dir>`

The build is deterministic: two builds of the final model gave byte-identical GLBs and reports. `--tail=draft` keeps the draft's puff, and `--body=soft` builds the whole body in Blender, for the comparisons below.

## Inputs

| Input | SHA-256 |
| --- | --- |
| `assets/hatchlings/hatchling-fox.glb` (accepted hatchling, unchanged) | `9dfa2054433dd27fefa92ceb7bf864305ed26fdbd8e6f6db8246ace9cb8c232d` |
| `concept-art/companions/CH-34-fox-budling.png` (the project's own concept sheet) | `2e75d3eb2bc7718e0be60d8bfb8ae76b20038885f628bfb7281a1bd374310987` |
| `assets/budlings/fox/reference/CH-34-*.png`, four crops, recorded in `crops.json` | front `ea7606fc…`, three-quarter `76620ba4…`, side `f04bbb34…`, back `354eb669…` |
| `assets/budlings/fox/meshy/01a25a05/model.glb` (the Meshy draft as delivered) | `bebc1ea78233daf53da0c127aa1f964f135cfb3f67bb0645c363f9c991dd0f05` |

## Gate A facts (this session's container, December 9)

- Blender 4.3.2, build hash `32f5fdce0a0a`, at `/usr/local/bin/blender`.
- Python: Blender's embedded Python is 3.11.9, the standalone Python is 3.13.18, and Node is 22.23.5. No frozen fixtures were regenerated.
- Meshy: an API key was in this session's environment. It was used only in request headers and never printed, logged or committed. A free balance read confirmed it worked.
- Rights: the inputs are the project's own concept art and its own accepted hatchling. The Meshy output is the project's to use under its Meshy account. No third-party assets went in.
- Privacy: nothing went to Meshy but the four concept crops. No player data and no births.

## Credits

| Task | Type and settings | Credits | Result |
| --- | --- | --- | --- |
| `01a25a05-6a62-7117-933a-a05ae5b87b8e` | multi-image-to-3d, meshy-7.5, the four CH-34 crops, untextured, remeshed to 16,000 triangles | **20** | Succeeded in 33 seconds. A grown fox body with standing front legs, toes, haunches, a chest ruff and felt grain. It also had wing buds fused to its shoulders and a round puff for a tail. |

**Total spend: 20 credits.** The account balance read 845 before the task and 825 afterwards. Nothing else was charged: Meshy's texturing and rigging were not used. Balance and status reads are free. The task's record and previews are in `assets/budlings/fox/meshy/01a25a05/`.

## The route, and why

Three candidates were built from the same hatchling head and compared ([3-routes](fox-pilot/3-routes-puff-brush-blender-only.png)):

1. **The Meshy draft as it came, with its puff.** It had the best anatomy of the three, but a pom-pom tail. The fox hatchling has a brush, so the tail broke family continuity, and it doesn't match CH-34's plume.
2. **Blender only (`--body=soft`), at no cost.** It builds in about two minutes and reads as a fox from a distance, with an S-curved brush closer to the concept than the draft's puff. But the body has no paws or toes and no ruff, the legs melt into the belly, and the felt has no grain. Its anatomical development is too weak for D-028.
3. **The hybrid, which was chosen.** It keeps the draft's body, cut and smoothed in Blender, with a Blender brush where the puff was. It costs 20 credits, and all the cleanup is free and repeatable.

Meshy's texture wasn't wanted, because the game paints each companion from its pair's genetics and a baked texture would freeze one pair's colours. Meshy's rigging wasn't wanted either, because the game's creatures need their own joint layout (translation-only joints, a tail chain, ear tips that tilt) and Blender builds that for nothing.

Session time from the Meshy task to the final model was about five hours, across roughly fifteen builds. That's the agent's time, not measured human hours.

## D-028 tests

**Silhouette without accessories.** The buds are built in code and aren't part of the model. In flat silhouette beside the hatchling ([1-silhouettes](fox-pilot/1-silhouettes-hatchling-and-budling.png)), the budling reads as the same fox grown:

- taller ears
- a longer chest with a ruff
- front legs standing apart, with paws
- haunches
- a brush that rests on the floor and lifts to a point

It is immediately a fox from every side.

**Family continuity and genetics.** The face is the hatchling's own geometry. A test holds the eyes and mouth within 0.03 units of the hatchling's, once the head's lift is allowed for. Everything below carries over through the same code as the hatchlings, and a test checks the short tail:

- the felt zones: muzzle, inner ears, nose and tail tip
- the pair's tints, markings and Venus ornaments
- the tail traits: short, curl and sweep

The tail tip is cream, like the hatchling's, and a test checks it ([2-felt](fox-pilot/2-felt-hatchling-and-budling.png)). The [founder preview](fox-pilot/9-founder-preview-390x844.png) shows a bear garden's colours, crescent, ear marks and freckles on the fox budling.

**Movement.** The game's own pose math was applied to the model outside the game ([5-poses](fox-pilot/5-poses.png)):

- turning the head
- sleepy, with the head bowed, ears drooping and tail settling
- trotting on the front legs
- wagging both ways at the game's strongest wiggle
- curling
- the short nub
- the wide sweep

None of them tears the felt, and turning the head leaves the tail where it is. The budling takes half the hatchling's curl (`bones.curl` 0.5), because its plume already rises.

**On a phone.** The whole growth flow ran in headless Chromium at 390×844, 375×667 and 844×390 ([6](fox-pilot/6-in-game-390x844.png), [7](fox-pilot/7-in-game-375x667.png), [8](fox-pilot/8-in-game-844x390.png)), with no page errors. It covers:

- the sleepy walk home and being tucked in
- waking bigger
- turning to find both buds
- the doorframe mark
- both Bond Book portraits
- carrying the apple in its mouth

These were software-rendered checks, not a phone. Frame time, memory and heat on the founder's iPhone are not measured.

## Negative results and fixes

- **Remeshing the hatchling head straight from its file shattered it.** glTF splits vertices along texture seams, so a voxel remesh saw a heap of loose pieces. Gluing the seams first (merging vertices within 1e-5) gave a closed surface. The same gluing showed the Meshy draft is closed too, which corrects the earlier reading that it was open. The first soft-body build failed for the same reason before the fix.
- **Cutting the neck by deleting faces** left open edges, and the remesh turned the body to wisps. Boolean cuts keep it closed.
- **Two boolean cuts in a row emptied the draft's body.** Its felt overlaps itself where the leaves and tufts lie on it. All the cutters are now joined first, then the body is cut once, with self-intersection and hole-tolerant solving on.
- **Blender's automatic (heat) weights found no solution on this felt.** The weights are computed instead: distance to each bone, kept to its part by soft edges, then smoothed over 48 passes. The ear tips copy the hatchling's own weights.
- **Hard-edged weights tore in poses.** That was fixed by the soft edges and the smoothing.
- **The draft's puff tail broke continuity.** It was replaced by the brush.
- **The first brush was too long and flat, and left a sliver of the puff at its root.** The fix was a broad root that covers the cut, and a steeper plume.
- **The first brush's point took the head's weights**, because it rises to neck height, so it swung whenever the head turned. Everything behind the rump is now kept off the head.
- **The full curl drove the plume into the back of the head.** The budling now takes half the curl.
- **At the moment the buds are announced, the brush hid them from behind.** The brush was narrowed side to side, as in CH-34's back view, and the buds were set further out on the shoulder blades. Both now show as the budling turns.

## Open, and for the founder

- **Founder's look.** On iPhone, through the founder menu's "See the fox budling". The founder's companion may be another family (their first, Rimi, is a bear, which would grow with the stand-in), so the preview is how they see this model.
- **Device performance.** On the founder's iPhone this is unmeasured. The model matches the hatchlings' triangle budget, and only one creature model is loaded at a time.
- **The join.** A faint fold remains where the brush's root meets the rump. It shows in close renders but isn't visible at game distance.
- **Gate D.** It waits on the founder. On this evidence the same recipe would serve the other three families: the family's hatchling head, one 20-credit draft from its Budling sheet, then cleanup in Blender. That's about 60 credits for the bunny, bear and axolotl. The axolotl will need its gill veils kept separate from the back fins, as the plan asks.
