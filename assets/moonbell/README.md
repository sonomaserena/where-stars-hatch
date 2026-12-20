# Moonbell pilot (BOT-020)

One animated Moonbell, built in Blender from a script and tested in an isolated PlayCanvas preview. It is a pilot for the reference-to-Blender, key-pose workflow, built to the [species study](../../concept-art/environment/BOT-020-species-study-r01.png). It is not in the game, it has not been tested on a phone, and it waits for Serena's review. It changes no approval record and no art queue.

![Concept beside render](evidence/concept-vs-render.png)

## How it opens

Each flower head is a cup made of two felt halves that meet along a stitched seam, with an ivory pearl resting inside. Closed, the halves rise to a pointed bud. Open, they form a crescent bowl whose rim dips at the front and back and climbs into curled horns at the sides. The cup is one parametric surface, sampled at six openings: closed, 25 %, 50 %, 75 %, open and a 5 % overshoot. The half-open sample is the mesh itself; the other five are morph targets, and the animation blends two neighbours at a time. Bones carry the rest: two per stem, a head lift, and three sepals per head that relax outward as the cup widens.

The clips are Opening (4.25 s: the bud swells, the tip parts, the horns rise and curl, a touch past and back), Closing (5 s) and Sway (a 6 s loop). The second head opens a quarter-second behind the first. Light off switches off only the pearl's emission and leaves the open shape untouched.

## Files

| File | What it is |
| --- | --- |
| `build_moonbell.py` | The builder. Writes the three checkpoint masters. |
| `moonbell-01-geometry.blend` | Checkpoint: parts, rig, weights, closed pose, flat colours. |
| `moonbell-02-animation.blend` | Checkpoint: adds the opening morphs and the three clips. |
| `moonbell-03-materials.blend` | Master: adds felt nap, sheen and pearl glow. |
| `moonbell.glb` | Raw runtime export, made from the master in memory (the master is never saved by export). |
| `moonbell-packed.glb` | Packed for the phone with `game/tools/pack-model.mjs` (D-063). |
| `check_clearance.py` | Pose-clearance gate: every frame of every clip, every pair that must never touch, every contact that must hold. |
| `check_packed.mjs` | Checks what packing does to morph weights and morph normals. |
| `export_glb.py`, `render_views.py`, `inspect_glb.mjs`, `compare_concept.py` | Export, fixed-framing stills, GLB summary, concept comparison. |
| `preview/` | Isolated PlayCanvas preview (`preview.html`) and its headless runner. |
| `record.json` | Asset Foundry record: gates, hashes, repairs, measurements. |
| `evidence/` | Everything the checks and renders produced. |

## Reproduce

From the repository root, with Blender 4.3, `npm ci` run in `game/`, Playwright with Chromium, and ffmpeg:

```sh
bash assets/moonbell/reproduce.sh          # everything, about 2 1/2 minutes
bash assets/moonbell/reproduce.sh --quick  # masters, GLBs and checks only
```

To look at it by hand, serve the repository root (`python3 -m http.server`) and open `/assets/moonbell/preview/preview.html?glb=/assets/moonbell/moonbell-packed.glb`. The buttons play the clips and switch light and glow.

## What was checked, and how

- **Clearance**: [clearance.json](evidence/clearance.json). 369 frames, every frame, 0 failures. Smallest gaps: seam 2.7 mm, sepal to cup 4.5 mm, pearl to felt 8.6 mm, head to head 50.5 mm.
- **Foundry checks**: [inspect-blend.json](evidence/inspect-blend.json) finds all 27 parts and 13 bones with no errors. `validate.mjs glb` passes for [raw](evidence/validate-raw.json) and [packed](evidence/validate-packed.json). Neither is a full glTF validation; no glTF Validator is installed here.
- **Packing**: [check-packed.json](evidence/check-packed.json). Morph weights stay inside 0..1 in every clip, and packed normals stay within 6.8° of raw with any target fully on.
- **Raw against packed in PlayCanvas**: [raw-vs-packed.jpg](evidence/preview/raw-vs-packed.jpg). Eight poses differ by 88 to 112 clearly different pixels out of 230,400.
- **Light off**: [glow.png](evidence/preview/glow.png). The silhouette changes by 0 pixels; the colour change stays inside a box around the pearls.
- **Phone scale**: [phone.png](evidence/preview/phone.png), [phone-silhouette.png](evidence/preview/phone-silhouette.png), [phone-dusk.png](evidence/preview/phone-dusk.png). Garden camera on a 780 × 1688 frame beside the resident doll.
- **Motion**: [opening.mp4](evidence/preview/opening.mp4), [closing.mp4](evidence/preview/closing.mp4), at dusk, 24 fps.
- **Repeat build**: a second build reproduces both GLBs byte for byte. The .blend files differ only because Blender stamps each save.

All PlayCanvas results come from headless Chromium with SwiftShader software WebGL. That is emulation. Nothing here has run on a phone.

## Assumptions and deliberate choices

- **Scale.** 1.30 design units to the metre, so the closed plant stands about half a metre. The sheet's resident-scale panel sets the plant beside a childlike figure, while the game's resident is a different doll. Where it should sit against the resident is Serena's call.
- **Felt from vertex colour.** The felt is vertex colour with a seeded nap noise, plus the game's sheen. There are no texture maps yet.
- **Morphs for the cup, bones for everything else.** Three bone-based attempts failed (see the record). One surface bending from bud to crescent needs morphs.
- **Half-open morph base.** The packer clips morph normal changes at ±1, and the cup turns through about 130° as it opens. Measured from a half-open base, every target stays close enough to pack cleanly.
- **Budget.** 12,194 triangles and 13 joints for a single hero plant: 177 KB packed, 120 KB gzipped.

## Known gaps

- Against the concept, the leaf rosette is sparser and paler than the sheet's dark olive cluster. The felt reads smooth, with no visible fibre, and the cup rims lack the sheet's scalloped, stitched edge.
- At dusk the pearl glow is gentle. It has not been tied to the game's `glow` value, which drives lanterns.
- Not placed in the garden, not tested on a phone, no seasonal variants, no colony or instancing plan.
- Packed normals are up to about 7° off at a few vertices near the horn tips when fully open. The difference is visible only in a pixel diff.

## Reusable for the next flower

- `check_clearance.py`: swap the part names and pair lists.
- `check_packed.mjs`, for any morph-animated GLB, unchanged. Both packer clamps are silent, and both cost a repair here.
- The preview runner and `preview.html`: raw against packed, light off, phone frame and films in one command.
- The pattern: sample a parametric shape at several openings as morphs, put the base mid-range, keep weights in 0..1, and use bones only for rigid parts.
- The sepal probe idea: before trusting a rotation's sign, measure one tip's distance from the axis at two poses.
